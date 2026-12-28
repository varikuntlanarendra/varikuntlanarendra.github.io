import { ArrowRight, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { BreakingLead, BreakingRow } from "@/components/BreakingCards";
import { ShowUntil } from "@/components/ShowUntil";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  breakingDate,
  getBreakingBySection,
  isStillFeatured,
} from "@/lib/breaking";
import { formatIndianDate } from "@/lib/constants";
import {
  type ArticleWithMeta,
  getActiveSections,
  getArticlesBySection,
  getLatestPublishedEdition,
} from "@/lib/content";
import { mediaUrl } from "@/lib/urls";

export function generateStaticParams() {
  return getActiveSections().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getArticlesBySection(slug, 1);
  if (!data) return { title: "Section Not Found" };
  return {
    title: data.section.name,
    description:
      data.section.description ||
      `Latest ${data.section.name} news from The Kurnool Herald.`,
    alternates: { canonical: `/section/${slug}` },
  };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getArticlesBySection(slug, 50);
  if (!data) notFound();

  const sections = getActiveSections();
  const latest = getLatestPublishedEdition();
  const lead = data.articles[0];

  // Current breaking news is the featured story. Without any, or once its time
  // is over, the latest print story is featured as usual.
  const breaking = getBreakingBySection(slug);
  const featured = breaking.find(isStillFeatured);

  // Everything else, newest day first, breaking news above print stories.
  const rows = [
    ...breaking.map((b) => ({ date: breakingDate(b), breaking: b, story: null })),
    ...data.articles.map((s) => ({ date: s.editionDate, breaking: null, story: s })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const printLead = lead ? (
      <article className="rounded-xl bg-surface/70 p-6 sm:p-8 grid gap-6 lg:grid-cols-12 items-center">
        <div className={lead.leadImageKey ? "lg:col-span-7" : "lg:col-span-12"}>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <span
              className="font-bold uppercase tracking-wider"
              style={{ color: data.section.accentColor }}
            >
              Featured • {formatIndianDate(lead.editionDate)}
            </span>
            {lead.byline && (
              <span className="font-medium text-ink">• {lead.byline}</span>
            )}
          </div>
          <h2 className="mt-2 font-serif text-2xl sm:text-4xl font-bold leading-tight text-ink">
            <Link
              href={`/article/${lead.editionDate}/${lead.slug}`}
              className="hover:text-crimson"
            >
              {lead.headline}
            </Link>
          </h2>
          <p className="mt-3 font-serif text-base sm:text-lg leading-relaxed text-muted max-w-[65ch]">
            {lead.body.slice(0, 320)}…
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold">
            <Link
              href={`/article/${lead.editionDate}/${lead.slug}`}
              className="inline-flex items-center gap-1.5 text-ink hover:text-crimson hover:underline"
            >
              <span>Read Full Story</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={`/epaper/${lead.editionDate}/page/${lead.pageNumber}/article/${lead.slug}`}
              className="inline-flex items-center gap-1.5 text-crimson hover:underline"
            >
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              <span>View in E-Paper</span>
            </Link>
          </div>
        </div>
        {lead.leadImageKey && (
          <Link
            href={`/article/${lead.editionDate}/${lead.slug}`}
            className="lg:col-span-5 block overflow-hidden rounded-lg border border-rule"
          >
            <img
              src={mediaUrl(lead.leadImageKey)}
              alt={lead.headline}
              className="w-full h-56 sm:h-64 object-cover"
            />
          </Link>
        )}
      </article>
  ) : null;

  return (
    <>
      <SiteHeader
        editionLabel={
          latest
            ? `${formatIndianDate(latest.editionDate)} — ${latest.dayOfWeek} | ${latest.bureau}`
            : undefined
        }
        activeSectionSlug={slug}
        sections={sections}
        latestEditionDate={latest?.editionDate}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div
          className="border-t-4 pt-4 pb-6"
          style={{ borderTopColor: data.section.accentColor }}
        >
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            {data.section.name}
          </h1>
          {data.section.description && (
            <p className="mt-2 text-base text-muted max-w-2xl">
              {data.section.description}
            </p>
          )}
        </div>

        {rows.length === 0 ? (
          <p className="py-12 text-center text-base text-muted">
            No published stories in this section yet.
          </p>
        ) : (
          <div className="space-y-10">
            {/* Highlighted Lead Story in Section */}
            {featured ? (
              <ShowUntil
                until={featured.featuredUntil}
                fallback={printLead}
              >
                <BreakingLead article={featured} />
              </ShowUntil>
            ) : (
              printLead
            )}

            {/* Clean Hairline-Separated Two-Column Story List */}
            {rows.length > 1 && (
              <div className="grid gap-x-10 gap-y-2 sm:grid-cols-2 border-t border-rule pt-4">
                {rows.map(({ breaking: b, story }) => {
                  const row = b ? <BreakingRow article={b} /> : <PrintRow story={story} />;
                  const key = b ? b.slug : story.id;
                  // The featured story is left out of the list, and comes back
                  // to it when it hands the top spot to the print lead.
                  if (b && b === featured) {
                    return (
                      <ShowUntil key={key} until={b.featuredUntil} fallback={row}>
                        {null}
                      </ShowUntil>
                    );
                  }
                  if (story && story === lead) {
                    return featured ? (
                      <ShowUntil key={key} until={featured.featuredUntil}>
                        {row}
                      </ShowUntil>
                    ) : null;
                  }
                  return <Fragment key={key}>{row}</Fragment>;
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </>
  );
}

function PrintRow({ story }: { story: ArticleWithMeta }) {
  return (
    <article
      className="border-b border-rule py-5 flex gap-4 justify-between items-start"
    >
      <div className="min-w-0 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span className="font-medium text-ink">
              {formatIndianDate(story.editionDate)}
            </span>
            {story.bureau && (
              <span className="font-semibold text-crimson">
                • TKH {story.bureau}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold leading-snug text-ink">
            <Link
              href={`/article/${story.editionDate}/${story.slug}`}
              className="hover:text-crimson"
            >
              {story.headline}
            </Link>
          </h3>

          <p className="mt-2 text-base leading-relaxed text-muted line-clamp-3">
            {story.body.slice(0, 200)}…
          </p>
        </div>

        <div className="mt-3 flex items-center gap-4 text-sm font-semibold">
          <Link
            href={`/article/${story.editionDate}/${story.slug}`}
            className="text-ink hover:text-crimson hover:underline"
          >
            Read →
          </Link>
          <Link
            href={`/epaper/${story.editionDate}/page/${story.pageNumber}/article/${story.slug}`}
            className="text-muted hover:text-crimson"
          >
            Page {story.pageNumber} E-Paper
          </Link>
        </div>
      </div>

      {story.leadImageKey && (
        <Link
          href={`/article/${story.editionDate}/${story.slug}`}
          className="w-24 sm:w-32 shrink-0 overflow-hidden rounded-md border border-rule mt-1"
        >
          <img
            src={mediaUrl(story.leadImageKey)}
            alt={story.headline}
            loading="lazy"
            className="w-full h-24 sm:h-28 object-cover"
          />
        </Link>
      )}
    </article>
  );
}
