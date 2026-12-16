import { BookOpen, Download, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArchiveCalendar } from "@/components/ArchiveCalendar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatIndianDate } from "@/lib/constants";
import {
  getActiveSections,
  getEditionBundle,
  getPublishedEditions,
} from "@/lib/content";
import { editionPdfUrl, epubUrl, mediaUrl } from "@/lib/urls";

export const metadata: Metadata = {
  title: "Edition Archive",
  description:
    "Browse past editions of The Kurnool Herald by date, read the interactive e-paper, or download offline .epub editions.",
  alternates: { canonical: "/archive" },
};

export default function ArchivePage() {
  const sections = getActiveSections();
  const editions = getPublishedEditions();
  const latest = editions[0];

  const editionsWithFront = editions.map((ed) => {
    const bundle = getEditionBundle(ed.editionDate);
    const p1 = bundle?.pages.find((p) => p.pageNumber === 1);
    return {
      edition: ed,
      mediumKey: p1?.mediumKey ?? p1?.thumbKey ?? null,
      articleCount: bundle?.articles.length ?? 0,
    };
  });

  return (
    <>
      <SiteHeader
        editionLabel={
          latest
            ? `${formatIndianDate(latest.editionDate)} — ${latest.dayOfWeek} | ${latest.bureau}`
            : undefined
        }
        activeNav="section"
        sections={sections}
        latestEditionDate={latest?.editionDate}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="border-b-2 border-ink pb-5">
          <p className="text-sm font-bold uppercase tracking-widest text-crimson">
            Digital Newsstand
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-ink">
            Edition Archive
          </h1>
          <p className="mt-2 text-base text-muted">
            Select a highlighted date from the calendar or browse our past issues below.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-6">
            <ArchiveCalendar editions={editions} />
          </div>

          <div className="lg:col-span-8 space-y-8">
            {editionsWithFront.map(({ edition, mediumKey, articleCount }) => {
              const [yr, mo, dayNum] = edition.editionDate.split("-");
              const monthYear = new Date(
                Date.UTC(Number(yr), Number(mo) - 1, Number(dayNum))
              ).toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              });
              const fullDate = formatIndianDate(edition.editionDate);
              return (
                <article
                  key={edition.id}
                  className="group flex flex-col sm:flex-row gap-6 border-b border-rule pb-8 last:border-b-0"
                >
                  {mediumKey && (
                    <Link
                      href={`/epaper/${edition.editionDate}`}
                      className="w-36 sm:w-44 shrink-0 overflow-hidden rounded-lg border border-rule bg-white shadow-md transition group-hover:shadow-xl self-start"
                    >
                      <img
                        src={mediaUrl(mediumKey)}
                        alt={`Front page ${edition.editionDate}`}
                        loading="lazy"
                        className="w-full h-auto"
                      />
                    </Link>
                  )}

                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-serif text-4xl font-bold text-crimson leading-none">
                          {Number(dayNum)}
                        </span>
                        <div>
                          <h2 className="font-serif text-2xl font-bold text-ink group-hover:text-crimson transition">
                            <Link
                              href={`/epaper/${edition.editionDate}`}
                              aria-label={fullDate}
                            >
                              {monthYear}
                            </Link>
                          </h2>
                          <p className="text-sm font-medium text-muted">
                            {edition.dayOfWeek} • {edition.bureau} Edition
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-base text-muted">
                        {edition.pageCount} Broadsheet Pages • {articleCount} interactive
                        stories ready to read, clip, and share.
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2.5">
                      <Link
                        href={`/epaper/${edition.editionDate}`}
                        className="touch-target inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                      >
                        <Newspaper className="h-4 w-4" aria-hidden="true" />
                        <span>Open E-Paper</span>
                      </Link>
                      <Link
                        href={`/epaper/${edition.editionDate}/read`}
                        className="touch-target inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
                      >
                        <BookOpen className="h-4 w-4 text-ink" aria-hidden="true" />
                        <span>Reading Mode</span>
                      </Link>
                      {editionPdfUrl(edition.editionDate) ? (
                        <a
                          href={editionPdfUrl(edition.editionDate)!}
                          className="touch-target inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          <span>Full PDF</span>
                        </a>
                      ) : (
                        <a
                          href={epubUrl(edition.editionDate)}
                          download={`kurnool-herald-${edition.editionDate}.epub`}
                          className="touch-target inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          <span>EPUB</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
