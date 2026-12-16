import { ArrowLeft, BookDown, Newspaper } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticlePhotoGallery } from "@/components/ArticlePhotoGallery";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatIndianDate } from "@/lib/constants";
import {
  getActiveSections,
  getEditionBundle,
  getPublishedDates,
} from "@/lib/content";
import { epubUrl } from "@/lib/urls";

export function generateStaticParams() {
  return getPublishedDates().map((editionDate) => ({ editionDate }));
}

export default async function EditionReadingModePage({
  params,
}: {
  params: Promise<{ editionDate: string }>;
}) {
  const { editionDate } = await params;
  const bundle = getEditionBundle(editionDate);
  if (!bundle) notFound();

  const sections = getActiveSections();
  const formattedDate = formatIndianDate(editionDate);

  return (
    <>
      <SiteHeader
        editionLabel={`${formattedDate} — Reading Mode`}
        activeNav="epaper"
        sections={sections}
        latestEditionDate={editionDate}
      />
      <main id="main-content" className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-crimson">
              Full Edition Reading Mode
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              {formattedDate} ({bundle.edition.dayOfWeek})
            </h1>
            <p className="text-xs text-muted mt-1">
              {bundle.articles.length} articles across {bundle.pages.length} pages •{" "}
              {bundle.edition.bureau}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/epaper/${editionDate}`}
              className="touch-target inline-flex items-center gap-1.5 rounded-md border border-rule bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-paper"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Replica View</span>
            </Link>
            <a
              href={epubUrl(editionDate)}
              download={`kurnool-herald-${editionDate}.epub`}
              className="touch-target inline-flex items-center gap-1.5 rounded-md bg-crimson px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              <BookDown className="h-4 w-4" aria-hidden="true" />
              <span>Export .epub</span>
            </a>
          </div>
        </div>

        {/* Jump Links by Page */}
        <nav
          aria-label="Edition pages"
          className="mt-4 flex flex-wrap gap-2 border-b border-rule pb-4"
        >
          {bundle.pages.map((p) => (
            <a
              key={p.id}
              href={`#page-${p.pageNumber}`}
              className="rounded-full border border-rule bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-crimson hover:text-crimson"
            >
              Page {p.pageNumber}: {p.sectionLabel}
            </a>
          ))}
        </nav>

        {/* Reflowed Pages and Articles */}
        <div className="mt-8 space-y-12">
          {bundle.pages.map((page) => {
            const pageStories = bundle.articles.filter(
              (a) => a.pageNumber === page.pageNumber
            );
            return (
              <section
                key={page.id}
                id={`page-${page.pageNumber}`}
                className="scroll-mt-16"
              >
                <div className="flex items-center justify-between border-b border-ink pb-2 mb-6">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    <span className="text-crimson mr-2">Page {page.pageNumber}</span>
                    <span>{page.sectionLabel}</span>
                  </h2>
                  <Link
                    href={`/epaper/${editionDate}/page/${page.pageNumber}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-crimson hover:underline"
                  >
                    <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View Print Page</span>
                  </Link>
                </div>

                <div className="space-y-10 divide-y divide-rule">
                  {pageStories.map((story) => (
                    <article
                      key={story.id}
                      className="pt-8 first:pt-0 article-prose max-w-[65ch]"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className="font-bold uppercase tracking-wider"
                          style={{ color: story.sectionAccent }}
                        >
                          {story.sectionName}
                        </span>
                        {story.byline && (
                          <span className="text-muted">• {story.byline}</span>
                        )}
                      </div>

                      <h3 className="mt-1 font-serif text-2xl font-bold leading-snug text-ink">
                        <Link
                          href={`/article/${editionDate}/${story.slug}`}
                          className="hover:text-crimson"
                        >
                          {story.headline}
                        </Link>
                      </h3>

                      <ArticlePhotoGallery
                        imageKeys={story.imageKeys}
                        headline={story.headline}
                        compact
                      />

                      <div className="mt-3 space-y-3 font-serif text-base sm:text-lg leading-relaxed text-ink">
                        {story.body
                          .split(/\n{2,}/)
                          .filter(Boolean)
                          .map((para, idx) => (
                            <p
                              key={idx}
                              className={idx === 0 ? "herald-dropcap" : undefined}
                            >
                              {para}
                            </p>
                          ))}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 text-xs">
                        <Link
                          href={`/epaper/${editionDate}/page/${page.pageNumber}/article/${story.slug}`}
                          className="font-semibold text-crimson hover:underline"
                        >
                          Open Print Clipping →
                        </Link>
                        <Link
                          href={`/article/${editionDate}/${story.slug}`}
                          className="font-medium text-muted hover:text-ink hover:underline"
                        >
                          Permalink &amp; Share
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {page.footerQuote && (
                  <p
                    className="mt-8 border-t border-rule pt-3 text-center font-serif text-sm italic"
                    style={{ color: page.footerQuoteColor || "#C8103E" }}
                  >
                    “{page.footerQuote}”
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
