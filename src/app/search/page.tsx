import type { Metadata } from "next";
import { SearchClient } from "@/components/SearchClient";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatIndianDate } from "@/lib/constants";
import {
  getActiveSections,
  getLatestPublishedEdition,
  getPublishedDates,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Search Archive",
  description:
    "Search across all headlines, articles, and bureaus of The Kurnool Herald.",
  alternates: { canonical: "/search" },
};

export default function SearchPage() {
  const sections = getActiveSections();
  const latest = getLatestPublishedEdition();
  const dates = getPublishedDates();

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

      <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="border-b-2 border-ink pb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-crimson">
            Full-Text Archive Search
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
            Search The Kurnool Herald
          </h1>
        </div>

        <SearchClient sections={sections} dates={dates} />
      </main>

      <SiteFooter />
    </>
  );
}
