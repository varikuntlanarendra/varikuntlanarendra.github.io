import { ArrowLeft, Calendar, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticlePhotoGallery } from "@/components/ArticlePhotoGallery";
import { BreakingArticleView } from "@/components/BreakingArticleView";
import { ShareToolbar } from "@/components/ShareToolbar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  breakingHref,
  breakingShareImage,
  findSection,
  getBreakingArticle,
} from "@/lib/breaking";
import { formatIndianDate, getSiteUrl, PUBLICATION } from "@/lib/constants";
import {
  getActiveSections,
  getAllArticleParams,
  getArticleDetail,
} from "@/lib/content";
import { clippingJpgUrl, mediaUrl } from "@/lib/urls";

export function generateStaticParams() {
  return getAllArticleParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ editionDate: string; slug: string }>;
}): Promise<Metadata> {
  const { editionDate, slug } = await params;
  const breaking = getBreakingArticle(editionDate, slug);
  if (breaking) {
    const summary =
      breaking.subhead || breaking.body.slice(0, 170).replace(/\s+/g, " ").trim() + "…";
    const image = breakingShareImage(breaking);
    return {
      title: breaking.headline,
      description: summary,
      alternates: { canonical: breakingHref(breaking) },
      openGraph: {
        type: "article",
        title: breaking.headline,
        description: summary,
        url: breakingHref(breaking),
        siteName: PUBLICATION.name,
        publishedTime: breaking.publishedAt,
        modifiedTime: breaking.updatedAt,
        section: findSection(getActiveSections(), breaking.sectionSlug)?.name,
        authors: breaking.byline ? [breaking.byline] : undefined,
        images: image ? [{ url: image, alt: breaking.headline }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: breaking.headline,
        description: summary,
        images: image ? [image] : undefined,
      },
    };
  }

  const detail = getArticleDetail(editionDate, slug);
  if (!detail) return { title: "Article Not Found" };

  const { article, edition } = detail;
  const siteUrl = getSiteUrl();
  const clippingUrl = `${siteUrl}${clippingJpgUrl(editionDate, slug)}`;
  const excerpt = article.body.slice(0, 170).replace(/\s+/g, " ").trim() + "…";

  return {
    title: article.headline,
    description: excerpt,
    alternates: {
      canonical: `/article/${editionDate}/${slug}`,
    },
    openGraph: {
      type: "article",
      title: article.headline,
      description: `${formatIndianDate(editionDate)} • Page ${article.pageNumber} • ${PUBLICATION.name}`,
      publishedTime: edition.publishedAt || `${editionDate}T06:00:00+05:30`,
      section: article.sectionName,
      authors: article.byline ? [article.byline] : undefined,
      images: [
        {
          url: clippingUrl,
          width: 1200,
          alt: `Branded newspaper clipping: ${article.headline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.headline,
      description: excerpt,
      images: [clippingUrl],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ editionDate: string; slug: string }>;
}) {
  const { editionDate, slug } = await params;
  const breaking = getBreakingArticle(editionDate, slug);
  if (breaking) return <BreakingArticleView article={breaking} />;

  const detail = getArticleDetail(editionDate, slug);
  if (!detail) notFound();

  const { edition, article, related } = detail;
  const sections = getActiveSections();
  const formattedDate = formatIndianDate(editionDate);
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/article/${editionDate}/${slug}`;
  const clippingUrl = clippingJpgUrl(editionDate, slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    datePublished: edition.publishedAt || `${editionDate}T06:00:00+05:30`,
    dateModified: edition.updatedAt,
    articleSection: article.sectionName,
    inLanguage: "en-IN",
    mainEntityOfPage: articleUrl,
    image:
      article.imageKeys.length > 0
        ? [
            ...article.imageKeys.map((k) => `${siteUrl}${mediaUrl(k)}`),
            `${siteUrl}${clippingUrl}`,
          ]
        : [`${siteUrl}${clippingUrl}`],
    author: article.byline
      ? [{ "@type": "Person", name: article.byline }]
      : [{ "@type": "Organization", name: PUBLICATION.name }],
    publisher: {
      "@type": "NewsMediaOrganization",
      name: PUBLICATION.name,
      url: siteUrl,
    },
  };

  const paragraphs = article.body.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <SiteHeader
        editionLabel={`${formattedDate} — ${edition.dayOfWeek} | ${edition.bureau}`}
        activeSectionSlug={article.sectionSlug}
        sections={sections}
        latestEditionDate={edition.editionDate}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        {/* Clean Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link href="/" className="hover:text-ink inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/section/${article.sectionSlug}`}
            className="font-semibold hover:underline"
            style={{ color: article.sectionAccent }}
          >
            {article.sectionName}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{formattedDate}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-12 items-start">
          {/* Article Reading Column */}
          <article className="lg:col-span-8">
            <header className="border-b border-rule pb-6">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <Link
                  href={`/section/${article.sectionSlug}`}
                  className="font-bold uppercase tracking-wider"
                  style={{ color: article.sectionAccent }}
                >
                  {article.sectionName}
                </Link>
                {article.bureau && (
                  <span className="font-semibold text-crimson">
                    • {article.bureau} Bureau
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  {formattedDate} ({edition.dayOfWeek})
                </span>
              </div>

              <h1 className="mt-3 font-serif text-[clamp(1.9rem,3.8vw,2.9rem)] font-bold leading-[1.12] text-ink">
                {article.headline}
              </h1>

              {article.subhead && (
                <p className="mt-3 font-serif text-xl text-muted">{article.subhead}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm">
                  <p className="font-semibold text-ink">
                    {article.byline || "The Kurnool Herald Staff"}
                  </p>
                  <p className="text-muted">
                    Page {article.pageNumber}
                    {article.dateline ? ` • ${article.dateline}` : ""}
                  </p>
                </div>

                <Link
                  href={`/epaper/${editionDate}/page/${article.pageNumber}/article/${article.slug}`}
                  className="touch-target inline-flex items-center gap-2 rounded-full border border-crimson bg-crimson/10 px-4 py-2 text-sm font-semibold text-crimson hover:bg-crimson hover:text-white transition"
                >
                  <Newspaper className="h-4 w-4" aria-hidden="true" />
                  <span>View in E-Paper</span>
                </Link>
              </div>
            </header>

            {/* Lead & Story Photos */}
            <ArticlePhotoGallery
              imageKeys={article.imageKeys}
              headline={article.headline}
              caption={`Published in The Kurnool Herald • ${formattedDate}, Page ${article.pageNumber}`}
              priority
            />

            {/* Generous Serif Reading Prose */}
            <div className="article-prose mt-7 max-w-[65ch] space-y-5 font-serif text-[1.125rem] sm:text-[1.2rem] leading-[1.75] text-ink">
              {paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={idx === 0 ? "herald-dropcap" : undefined}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Clean Share & Clipping Bar */}
            <section
              aria-labelledby="share-clipping-heading"
              className="mt-10 border-t-2 border-ink pt-6"
            >
              <h2
                id="share-clipping-heading"
                className="font-serif text-lg font-bold text-ink mb-4"
              >
                Clip &amp; Share this Story
              </h2>
              <ShareToolbar
                editionDate={editionDate}
                slug={article.slug}
                headline={article.headline}
                shareUrl={articleUrl}
              />
            </section>
          </article>

          {/* Clean Editorial Sidebar (Zero Ad Clutter) */}
          <aside className="lg:col-span-4 space-y-8 lg:border-l lg:border-rule lg:pl-8">
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="font-serif text-lg font-bold text-ink">
                  Print Clipping
                </h2>
                <Link
                  href={`/epaper/${editionDate}/page/${article.pageNumber}/article/${article.slug}`}
                  className="text-sm font-semibold text-crimson hover:underline"
                >
                  Open Interactive →
                </Link>
              </div>
              <a
                href={clippingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-lg border border-rule bg-white shadow-md transition hover:shadow-lg"
              >
                <img
                  src={clippingUrl}
                  alt={`Branded print clipping of ${article.headline}`}
                  loading="lazy"
                  className="w-full h-auto"
                />
              </a>
            </div>

            {related.length > 0 && (
              <div>
                <h2 className="font-serif text-lg font-bold text-ink border-t-2 border-ink pt-3 pb-2">
                  More from this Edition
                </h2>
                <ul className="divide-y divide-rule">
                  {related.map((rel) => (
                    <li key={rel.id} className="py-3.5">
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: rel.sectionAccent }}
                      >
                        {rel.sectionName}
                      </span>
                      <h3 className="mt-1 font-serif text-base font-bold leading-snug text-ink">
                        <Link
                          href={`/article/${editionDate}/${rel.slug}`}
                          className="hover:text-crimson"
                        >
                          {rel.headline}
                        </Link>
                      </h3>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
