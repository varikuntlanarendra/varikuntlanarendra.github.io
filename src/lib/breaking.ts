import fs from "node:fs";
import path from "node:path";
import type { TickerItemView } from "@/components/NewsTicker";
import type { SectionItem } from "./content";
import { mediaUrl } from "./urls";

/**
 * Breaking news lives in content/breaking/<slug>.json, outside the daily
 * edition export, so publishing a paper never removes or overwrites it.
 */
export interface BreakingArticle {
  /** Always starts with "breaking-", so it can never clash with a print story. */
  slug: string;
  sectionSlug: string;
  headline: string;
  subhead: string | null;
  byline: string | null;
  place: string | null;
  body: string;
  images: Array<{ key: string; caption: string | null }>;
  /** 1200x630 JPEG used by WhatsApp, Facebook, X and Telegram previews. */
  shareImageKey: string | null;
  youtubeId: string | null;
  tickerText: string | null;
  /** Id of a newsroom ticker line this story takes over from. */
  replacesTickerId: string | null;
  publishedAt: string;
  updatedAt: string;
  featuredUntil: string;
}

const BREAKING_DIR = path.join(process.cwd(), "content", "breaking");

let cached: BreakingArticle[] | null = null;

/** All breaking stories, most recently updated first. */
export function getBreakingArticles(): BreakingArticle[] {
  if (cached) return cached;
  const files = fs.existsSync(BREAKING_DIR)
    ? fs.readdirSync(BREAKING_DIR).filter((f) => f.endsWith(".json"))
    : [];
  cached = files
    .map(
      (f) =>
        JSON.parse(
          fs.readFileSync(path.join(BREAKING_DIR, f), "utf8")
        ) as BreakingArticle
    )
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return cached;
}

export function getBreakingBySection(sectionSlug: string): BreakingArticle[] {
  return getBreakingArticles().filter((a) => a.sectionSlug === sectionSlug);
}

/** Calendar date in India (YYYY-MM-DD) of the first publication. */
export function breakingDate(article: BreakingArticle): string {
  return new Date(article.publishedAt).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
}

export function breakingHref(article: BreakingArticle): string {
  return `/article/${breakingDate(article)}/${article.slug}`;
}

export function getBreakingArticle(
  date: string,
  slug: string
): BreakingArticle | null {
  return (
    getBreakingArticles().find(
      (a) => a.slug === slug && breakingDate(a) === date
    ) ?? null
  );
}

export function isStillFeatured(article: BreakingArticle): boolean {
  return Date.now() < Date.parse(article.featuredUntil);
}

export function breakingThumb(article: BreakingArticle): string | null {
  if (article.images[0]) return mediaUrl(article.images[0].key);
  return article.youtubeId
    ? `https://i.ytimg.com/vi/${article.youtubeId}/hqdefault.jpg`
    : null;
}

export function breakingShareImage(article: BreakingArticle): string | null {
  return article.shareImageKey
    ? mediaUrl(article.shareImageKey)
    : breakingThumb(article);
}

/** For example "28 December 2026, 8:45 AM IST". */
export function formatIst(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
  return `${date}, ${time.replace(/\s/g, " ")} IST`;
}

/** Puts current breaking stories first in the ticker, linked to the full article. */
export function withBreakingTicker(items: TickerItemView[]): TickerItemView[] {
  const all = getBreakingArticles();
  const replaced = new Set(all.map((a) => a.replacesTickerId).filter(Boolean));
  return [
    ...all.filter(isStillFeatured).map((a) => ({
      id: a.slug,
      label: "BREAKING",
      text: a.tickerText || a.headline,
      href: breakingHref(a),
      until: a.featuredUntil,
    })),
    ...items.filter((i) => !replaced.has(i.id)),
  ];
}

export function findSection(
  sections: SectionItem[],
  slug: string
): SectionItem | undefined {
  return sections.find((s) => s.slug === slug);
}
