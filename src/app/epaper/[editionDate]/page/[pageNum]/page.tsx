import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EpaperViewer } from "@/components/EpaperViewer";
import { formatIndianDate, getSiteUrl, PUBLICATION } from "@/lib/constants";
import {
  getActiveSections,
  getAllEpaperPageParams,
  getEditionBundle,
} from "@/lib/content";
import { mediaUrl } from "@/lib/urls";

export function generateStaticParams() {
  return getAllEpaperPageParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ editionDate: string; pageNum: string }>;
}): Promise<Metadata> {
  const { editionDate, pageNum } = await params;
  const bundle = getEditionBundle(editionDate);
  if (!bundle) return { title: "Edition Not Found" };
  const pageNumber = Number(pageNum) || 1;
  const page = bundle.pages.find((p) => p.pageNumber === pageNumber);
  const formatted = formatIndianDate(editionDate);

  return {
    title: `Page ${pageNumber} — E-Paper (${formatted})`,
    description: `${PUBLICATION.name} ${formatted}, Page ${pageNumber} (${page?.sectionLabel || ""}).`,
    alternates: {
      canonical: `/epaper/${editionDate}/page/${pageNumber}`,
    },
    openGraph: {
      title: `${PUBLICATION.name} — ${formatted} (Page ${pageNumber})`,
      images: page
        ? [
            {
              url: `${getSiteUrl()}${mediaUrl(
                page.fallbackJpegKey || page.mediumKey
              )}`,
            },
          ]
        : undefined,
    },
  };
}

export default async function EpaperPageNumRoute({
  params,
}: {
  params: Promise<{ editionDate: string; pageNum: string }>;
}) {
  const { editionDate, pageNum } = await params;
  const bundle = getEditionBundle(editionDate);
  if (!bundle) notFound();

  const pageNumber = Number(pageNum);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > bundle.pages.length) {
    notFound();
  }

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
          initialPageNumber={pageNumber}
          siteUrl={getSiteUrl()}
        />
      </main>
      <SiteFooter />
    </>
  );
}
