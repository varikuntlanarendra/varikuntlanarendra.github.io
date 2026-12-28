import fs from "node:fs";
import path from "node:path";
import { breakingDate, getBreakingArticles } from "./breaking";
import type { TickerItemView } from "@/components/NewsTicker";

export interface SectionItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  displayOrder: number;
}

export interface StaticPageItem {
  slug: string;
  title: string;
  subtitle: string | null;
  bodyMarkdown: string;
  updatedAt: string;
}

export interface FooterQuoteItem {
  id: number;
  quoteText: string;
  author: string | null;
  accentColor: string;
}

export interface SiteData {
  siteUrl: string;
  latestEditionDate: string | null;
  exportedAt: string;
  sections: SectionItem[];
  staticPages: StaticPageItem[];
  footerQuotes: FooterQuoteItem[];
  tickerItems: TickerItemView[];
}

export interface EditionSummary {
  id: number;
  slug: string;
  editionDate: string;
  dayOfWeek: string;
  title: string;
  bureau: string;
  priceText: string;
  pageCount: number;
  rniNumber: string;
  contactEmail: string;
  publishedAt: string | null;
  updatedAt: string;
  frontPageMediumKey: string | null;
  frontPageThumbKey: string | null;
  articleCount: number;
  hasEpub: boolean;
}

export interface EditionMeta {
  id: number;
  slug: string;
  editionDate: string;
  dayOfWeek: string;
  title: string;
  bureau: string;
  priceText: string;
  pageCount: number;
  rniNumber: string;
  contactEmail: string;
  publishedAt: string | null;
  updatedAt: string;
}

export interface PageItem {
  id: number;
  editionId: number;
  pageNumber: number;
  sectionLabel: string;
  widthPt: number;
  heightPt: number;
  imageWidthPx: number;
  imageHeightPx: number;
  thumbKey: string;
  mediumKey: string;
  fullKey: string;
  fallbackJpegKey?: string | null;
  avifKey?: string | null;
  footerQuote: string | null;
  footerQuoteColor: string;
}

export interface ArticleRegion {
  id: number;
  pageId: number;
  x: number;
  y: number;
  width: number;
  height: number;
  regionType: string;
}

export interface ArticleWithMeta {
  id: number;
  editionId: number;
  editionDate: string;
  dayOfWeek: string;
  pageId: number;
  pageNumber: number;
  sectionId: number;
  sectionSlug: string;
  sectionName: string;
  sectionAccent: string;
  slug: string;
  headline: string;
  subhead: string | null;
  leadPhrase: string | null;
  leadPhraseColor: string;
  byline: string | null;
  bureau: string | null;
  dateline: string | null;
  body: string;
  leadImageKey: string | null;
  imageKeys: string[];
  sortOrder: number;
  isFeatured: number;
  publishedAt: string | null;
  regions: ArticleRegion[];
}

export interface EditionBundle {
  edition: EditionMeta;
  pages: PageItem[];
  articles: ArticleWithMeta[];
}

const CONTENT_DIR = path.join(process.cwd(), "content");

let cachedSiteData: SiteData | null = null;
let cachedEditions: EditionSummary[] | null = null;
const cachedBundles = new Map<string, EditionBundle | null>();

function readJson<T>(filePath: string): T | null {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getSiteData(): SiteData {
  if (cachedSiteData) return cachedSiteData;
  const loaded = readJson<SiteData>(path.join(CONTENT_DIR, "site.json"));
  if (!loaded) {
    throw new Error("Missing exported content/site.json. Run export:static first.");
  }
  cachedSiteData = loaded;
  return loaded;
}

export function getPublishedEditions(): EditionSummary[] {
  if (cachedEditions) return cachedEditions;
  const loaded = readJson<EditionSummary[]>(path.join(CONTENT_DIR, "editions.json"));
  cachedEditions = loaded ?? [];
  return cachedEditions;
}

export function getLatestPublishedEdition(): EditionSummary | null {
  const editions = getPublishedEditions();
  return editions[0] ?? null;
}

export function getPublishedDates(): string[] {
  return getPublishedEditions().map((e) => e.editionDate);
}

export function getEditionBundle(editionDate: string): EditionBundle | null {
  if (cachedBundles.has(editionDate)) {
    return cachedBundles.get(editionDate) ?? null;
  }
  const bundle = readJson<EditionBundle>(
    path.join(CONTENT_DIR, "editions", `${editionDate}.json`)
  );
  cachedBundles.set(editionDate, bundle);
  return bundle;
}

export function getActiveSections(): SectionItem[] {
  return getSiteData().sections;
}

export function getStaticPageBySlug(slug: string): StaticPageItem | null {
  return getSiteData().staticPages.find((p) => p.slug === slug) ?? null;
}

export function getActiveFooterQuotes(): FooterQuoteItem[] {
  return getSiteData().footerQuotes;
}

export function getLiveTickerItems(): TickerItemView[] {
  return getSiteData().tickerItems;
}

export function getArticlesBySection(
  sectionSlug: string,
  limit = 60
): { section: SectionItem; articles: ArticleWithMeta[] } | null {
  const section = getActiveSections().find((s) => s.slug === sectionSlug);
  if (!section) return null;

  const editions = getPublishedEditions();
  const matched: ArticleWithMeta[] = [];
  for (const ed of editions) {
    const bundle = getEditionBundle(ed.editionDate);
    if (!bundle) continue;
    for (const art of bundle.articles) {
      if (art.sectionSlug === sectionSlug) {
        matched.push(art);
        if (matched.length >= limit) {
          return { section, articles: matched };
        }
      }
    }
  }
  return { section, articles: matched };
}

export function getArticleDetail(editionDate: string, slug: string) {
  const bundle = getEditionBundle(editionDate);
  if (!bundle) return null;
  const article = bundle.articles.find((a) => a.slug === slug);
  if (!article) return null;

  const related = bundle.articles
    .filter((a) => a.id !== article.id)
    .sort((a, b) => {
      const aSame = a.sectionSlug === article.sectionSlug ? 0 : 1;
      const bSame = b.sectionSlug === article.sectionSlug ? 0 : 1;
      if (aSame !== bSame) return aSame - bSame;
      return a.pageNumber - b.pageNumber || a.sortOrder - b.sortOrder;
    })
    .slice(0, 6);

  return { edition: bundle.edition, bundle, article, related };
}

export function getAllArticleParams(): Array<{ editionDate: string; slug: string }> {
  const params: Array<{ editionDate: string; slug: string }> = [];
  for (const ed of getPublishedEditions()) {
    const bundle = getEditionBundle(ed.editionDate);
    if (!bundle) continue;
    for (const art of bundle.articles) {
      params.push({ editionDate: ed.editionDate, slug: art.slug });
    }
  }
  for (const b of getBreakingArticles()) {
    params.push({ editionDate: breakingDate(b), slug: b.slug });
  }
  return params;
}

export function getAllEpaperPageParams(): Array<{
  editionDate: string;
  pageNum: string;
}> {
  const params: Array<{ editionDate: string; pageNum: string }> = [];
  for (const ed of getPublishedEditions()) {
    const bundle = getEditionBundle(ed.editionDate);
    if (!bundle) continue;
    for (const p of bundle.pages) {
      params.push({ editionDate: ed.editionDate, pageNum: String(p.pageNumber) });
    }
  }
  return params;
}

export function getAllEpaperArticleParams(): Array<{
  editionDate: string;
  pageNum: string;
  slug: string;
}> {
  const params: Array<{ editionDate: string; pageNum: string; slug: string }> =
    [];
  for (const ed of getPublishedEditions()) {
    const bundle = getEditionBundle(ed.editionDate);
    if (!bundle) continue;
    for (const art of bundle.articles) {
      params.push({
        editionDate: ed.editionDate,
        pageNum: String(art.pageNumber),
        slug: art.slug,
      });
    }
  }
  return params;
}
