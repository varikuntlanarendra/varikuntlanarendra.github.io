import { ArrowLeft, Clock, ExternalLink, MapPin } from "lucide-react";
import Link from "next/link";
import { ShareToolbar } from "@/components/ShareToolbar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  type BreakingArticle,
  breakingHref,
  breakingShareImage,
  breakingDate,
  findSection,
  formatIst,
  getBreakingArticles,
} from "@/lib/breaking";
import { formatIndianDate, getSiteUrl, PUBLICATION } from "@/lib/constants";
import {
  getActiveSections,
  getArticlesBySection,
  getLatestPublishedEdition,
} from "@/lib/content";
import { mediaUrl } from "@/lib/urls";

function absolute(siteUrl: string, url: string): string {
  return url.startsWith("http") ? url : `${siteUrl}${url}`;
}

function Photo({
  image,
  headline,
  lead = false,
}: {
  image: BreakingArticle["images"][number];
  headline: string;
  lead?: boolean;
}) {
  return (
    <figure className="overflow-hidden rounded-lg border border-rule bg-surface">
      <img
        src={mediaUrl(image.key)}
        alt={image.caption || headline}
        fetchPriority={lead ? "high" : undefined}
        loading={lead ? undefined : "lazy"}
        className="mx-auto h-auto max-h-[560px] w-full object-contain"
      />
      {image.caption && (
        <figcaption className="px-4 py-2 text-sm text-muted">{image.caption}</figcaption>
      )}
    </figure>
  );
}

export function BreakingArticleView({ article }: { article: BreakingArticle }) {
  const sections = getActiveSections();
  const section = findSection(sections, article.sectionSlug);
  const sectionName = section?.name ?? "Breaking News";
  const latest = getLatestPublishedEdition();
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}${breakingHref(article)}/`;
  const shareImage = breakingShareImage(article);
  const wasUpdated = article.updatedAt !== article.publishedAt;
  const paragraphs = article.body.split(/\n{2,}/).filter(Boolean);
  const [leadPhoto, ...morePhotos] = article.images;

  const moreBreaking = getBreakingArticles()
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);
  const moreStories = getArticlesBySection(article.sectionSlug, 6)?.articles ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    articleSection: sectionName,
    inLanguage: "en-IN",
    mainEntityOfPage: articleUrl,
    image: shareImage ? [absolute(siteUrl, shareImage)] : undefined,
    author: article.byline
      ? [{ "@type": "Person", name: article.byline }]
      : [{ "@type": "Organization", name: PUBLICATION.name }],
    publisher: { "@type": "NewsMediaOrganization", name: PUBLICATION.name, url: siteUrl },
    video: article.youtubeId
      ? {
          "@type": "VideoObject",
          name: article.headline,
          description: article.subhead || article.headline,
          thumbnailUrl: `https://i.ytimg.com/vi/${article.youtubeId}/hqdefault.jpg`,
          uploadDate: article.publishedAt,
          embedUrl: `https://www.youtube-nocookie.com/embed/${article.youtubeId}`,
        }
      : undefined,
  };

  const renderParagraph = (para: string, idx: number) => (
    <p key={idx} className={idx === 0 ? "herald-dropcap" : undefined}>
      {para}
    </p>
  );
  const proseClass =
    "article-prose mt-7 max-w-[65ch] space-y-5 font-serif text-[1.125rem] sm:text-[1.2rem] leading-[1.75] text-ink";

  return (
    <>
      <SiteHeader
        editionLabel={
          latest
            ? `${formatIndianDate(latest.editionDate)} — ${latest.dayOfWeek} | ${latest.bureau}`
            : undefined
        }
        activeSectionSlug={article.sectionSlug}
        sections={sections}
        latestEditionDate={latest?.editionDate}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link href="/" className="hover:text-ink inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/section/${article.sectionSlug}`} className="font-semibold text-ink hover:underline">
            {sectionName}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{formatIndianDate(breakingDate(article))}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-12 items-start">
          <article className="min-w-0 lg:col-span-8">
            <header className="border-b border-rule pb-6">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="rounded bg-[#C8103E] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  Breaking News
                </span>
                <span className="font-bold uppercase tracking-wider text-ink">{sectionName}</span>
                {article.place && (
                  <span className="inline-flex items-center gap-1 text-muted">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {article.place}
                  </span>
                )}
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
                  <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-crimson">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <time dateTime={article.updatedAt}>Updated: {formatIst(article.updatedAt)}</time>
                  </p>
                  {wasUpdated && (
                    <p className="mt-0.5 text-muted">
                      <time dateTime={article.publishedAt}>
                        First published: {formatIst(article.publishedAt)}
                      </time>
                    </p>
                  )}
                </div>
                <ShareToolbar
                  slug={article.slug}
                  headline={article.headline}
                  shareUrl={articleUrl}
                  parts="social"
                />
              </div>
            </header>

            {leadPhoto && (
              <div className="mt-6">
                <Photo image={leadPhoto} headline={article.headline} lead />
              </div>
            )}

            <div className={proseClass}>{paragraphs.slice(0, 2).map(renderParagraph)}</div>

            {article.youtubeId && (
              <figure className="mt-8">
                <div className="aspect-video overflow-hidden rounded-lg border border-rule bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${article.youtubeId}?rel=0`}
                    title={`Video: ${article.headline}`}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
                <figcaption className="mt-2 text-sm">
                  <a
                    href={`https://www.youtube.com/watch?v=${article.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-crimson hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Watch on YouTube
                  </a>
                </figcaption>
              </figure>
            )}

            {paragraphs.length > 2 && (
              <div className={proseClass}>
                {paragraphs.slice(2).map((p, i) => renderParagraph(p, i + 2))}
              </div>
            )}

            {morePhotos.length > 0 && (
              <div className={`mt-8 grid gap-4 ${morePhotos.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {morePhotos.map((img) => (
                  <Photo key={img.key} image={img} headline={article.headline} />
                ))}
              </div>
            )}

            <section aria-labelledby="share-heading" className="mt-10 border-t-2 border-ink pt-6">
              <h2 id="share-heading" className="font-serif text-lg font-bold text-ink mb-4">
                Share this Story
              </h2>
              <ShareToolbar
                slug={article.slug}
                headline={article.headline}
                shareUrl={articleUrl}
              />
            </section>
          </article>

          <aside className="lg:col-span-4 space-y-8 lg:border-l lg:border-rule lg:pl-8">
            {moreBreaking.length > 0 && (
              <div>
                <h2 className="font-serif text-lg font-bold text-ink border-t-2 border-crimson pt-3 pb-2">
                  More Breaking News
                </h2>
                <ul className="divide-y divide-rule">
                  {moreBreaking.map((b) => (
                    <li key={b.slug} className="py-3.5">
                      <h3 className="font-serif text-base font-bold leading-snug text-ink">
                        <Link href={breakingHref(b)} className="hover:text-crimson">
                          {b.headline}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-muted">{formatIst(b.updatedAt)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {moreStories.length > 0 && (
              <div>
                <h2 className="font-serif text-lg font-bold text-ink border-t-2 border-ink pt-3 pb-2">
                  More from {sectionName}
                </h2>
                <ul className="divide-y divide-rule">
                  {moreStories.map((s) => (
                    <li key={s.id} className="py-3.5">
                      <h3 className="font-serif text-base font-bold leading-snug text-ink">
                        <Link href={`/article/${s.editionDate}/${s.slug}`} className="hover:text-crimson">
                          {s.headline}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-muted">{formatIndianDate(s.editionDate)}</p>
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
