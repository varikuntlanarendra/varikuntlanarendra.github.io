import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EpaperViewer } from "@/components/EpaperViewer";
import { formatIndianDate, getSiteUrl, PUBLICATION } from "@/lib/constants";
import {
  getActiveSections,
  getAllEpaperArticleParams,
  getEditionBundle,
} from "@/lib/content";
import { clippingJpgUrl } from "@/lib/urls";

export function generateStaticParams() {
  return getAllEpaperArticleParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ editionDate: string; pageNum: string; slug: string }>;
}): Promise<Metadata> {
  const { editionDate, pageNum, slug } = await params;
  const bundle = getEditionBundle(editionDate);
  if (!bundle) return { title: "Article Not Found" };

  const article = bundle.articles.find((a) => a.slug === slug);
  if (!article) return { title: "Article Not Found" };

  const siteUrl = getSiteUrl();
  const clippingUrl = `${siteUrl}${clippingJpgUrl(editionDate, slug)}`;
  const formatted = formatIndianDate(editionDate);
  const excerpt = article.body.slice(0, 160).replace(/\s+/g, " ").trim() + "…";

  return {
    title: `${article.headline} — E-Paper`,
    description: excerpt,
    alternates: {
      canonical: `/article/${editionDate}/${slug}`,
    },
    openGraph: {
      type: "article",
      title: article.headline,
      description: `${formatted} • Page ${pageNum} • ${PUBLICATION.name}`,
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

export default async function EpaperDeepLinkArticlePage({
  params,
}: {
  params: Promise<{ editionDate: string; pageNum: string; slug: string }>;
}) {
  const { editionDate, pageNum, slug } = await params;
  const bundle = getEditionBundle(editionDate);
  if (!bundle) notFound();

  const article = bundle.articles.find((a) => a.slug === slug);
  if (!article) notFound();

  const pageNumber = Number(pageNum) || article.pageNumber;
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
          initialArticleSlug={slug}
          siteUrl={getSiteUrl()}
        />
      </main>
      <SiteFooter />
    </>
  );
}
