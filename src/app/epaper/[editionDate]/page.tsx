import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EpaperViewer } from "@/components/EpaperViewer";
import { formatIndianDate, getSiteUrl, PUBLICATION } from "@/lib/constants";
import {
  getActiveSections,
  getEditionBundle,
  getPublishedDates,
} from "@/lib/content";
import { mediaUrl } from "@/lib/urls";

export function generateStaticParams() {
  return getPublishedDates().map((editionDate) => ({ editionDate }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ editionDate: string }>;
}): Promise<Metadata> {
  const { editionDate } = await params;
  const bundle = getEditionBundle(editionDate);
  if (!bundle) return { title: "Edition Not Found" };

  const formatted = formatIndianDate(editionDate);
  const page1 = bundle.pages[0];
  const ogImg = page1
    ? `${getSiteUrl()}${mediaUrl(page1.fallbackJpegKey || page1.mediumKey)}`
    : undefined;

  return {
    title: `E-Paper — ${formatted}`,
    description: `Read The Kurnool Herald e-paper edition for ${formatted} (${bundle.edition.dayOfWeek}). Click any article to read, clip, or share.`,
    alternates: {
      canonical: `/epaper/${editionDate}`,
    },
    openGraph: {
      title: `${PUBLICATION.name} E-Paper — ${formatted}`,
      description: `Interactive 4-page digital edition for ${formatted}.`,
      images: ogImg ? [{ url: ogImg }] : undefined,
    },
  };
}

export default async function EpaperEditionPage({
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
        editionLabel={`${formattedDate} — ${bundle.edition.dayOfWeek} | ${bundle.edition.bureau}`}
        activeNav="epaper"
        sections={sections}
        latestEditionDate={editionDate}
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
