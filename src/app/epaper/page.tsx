import type { Metadata } from "next";
import Link from "next/link";
import { EpaperViewer } from "@/components/EpaperViewer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatIndianDate, getSiteUrl, PUBLICATION } from "@/lib/constants";
import {
  getActiveSections,
  getEditionBundle,
  getLatestPublishedEdition,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Interactive E-Paper",
  description: `Read the latest digital broadsheet edition of ${PUBLICATION.name}. Click any article to read, clip, or share.`,
  alternates: { canonical: "/epaper" },
};

export default function EpaperIndexPage() {
  const sections = getActiveSections();
  const latest = getLatestPublishedEdition();
  const bundle = latest ? getEditionBundle(latest.editionDate) : null;

  if (!bundle) {
    return (
      <>
        <SiteHeader sections={sections} />
        <main id="main-content" className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="font-serif text-3xl font-bold text-ink">
            Interactive E-Paper
          </h1>
          <p className="mt-3 text-muted">
            Today&apos;s digital edition will be available here shortly.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-crimson px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Front Page
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const formattedDate = formatIndianDate(bundle.edition.editionDate);

  return (
    <>
      <SiteHeader
        editionLabel={`${formattedDate} — ${bundle.edition.dayOfWeek} | ${bundle.edition.bureau}`}
        activeNav="epaper"
        sections={sections}
        latestEditionDate={bundle.edition.editionDate}
      />
      <main id="main-content" className="flex-1">
        <EpaperViewer
          editionDate={bundle.edition.editionDate}
          dayOfWeek={bundle.edition.dayOfWeek}
          bureau={bundle.edition.bureau}
          priceText={bundle.edition.priceText}
          rniNumber={bundle.edition.rniNumber}
          pages={bundle.pages}
          articles={bundle.articles}
          initialPageNumber={1}
          siteUrl={getSiteUrl()}
        />
      </main>
      <SiteFooter />
    </>
  );
}
