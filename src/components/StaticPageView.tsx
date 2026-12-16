import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import {
  getActiveSections,
  getLatestPublishedEdition,
  getStaticPageBySlug,
} from "@/lib/content";
import { formatIndianDate } from "@/lib/constants";

interface StaticPageViewProps {
  slug: string;
  fallbackTitle: string;
}

export function StaticPageView({ slug, fallbackTitle }: StaticPageViewProps) {
  const sections = getActiveSections();
  const latest = getLatestPublishedEdition();
  const page = getStaticPageBySlug(slug);

  const title = page?.title || fallbackTitle;
  const blocks = (page?.bodyMarkdown || "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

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
      <main id="main-content" className="mx-auto w-full max-w-4xl px-4 py-10">
        <div className="border-b-2 border-ink pb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-crimson">
            The Kurnool Herald
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-ink">
            {title}
          </h1>
          {page?.subtitle && (
            <p className="mt-2 text-base text-muted">{page.subtitle}</p>
          )}
        </div>

        <div className="mt-8 space-y-5 font-serif text-base sm:text-lg leading-relaxed text-ink max-w-[65ch]">
          {blocks.map((block, idx) => {
            if (block.startsWith("## ")) {
              return (
                <h2
                  key={idx}
                  className="pt-4 font-serif text-2xl font-bold text-ink"
                >
                  {block.replace(/^##\s+/, "")}
                </h2>
              );
            }
            if (block.startsWith("- ")) {
              const items = block
                .split("\n")
                .map((l) => l.replace(/^-\s+/, "").trim())
                .filter(Boolean);
              return (
                <ul key={idx} className="list-disc pl-6 space-y-1.5 font-sans text-sm sm:text-base">
                  {items.map((it, i) => (
                    <li key={i}>{it}</li>
                  ))}
                </ul>
              );
            }
            return <p key={idx}>{block}</p>;
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
