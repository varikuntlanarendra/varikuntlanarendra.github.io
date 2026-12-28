import { ArrowRight, BookOpen, Calendar, Download, Newspaper } from "lucide-react";
import Link from "next/link";
import { BreakingLead, BreakingRow } from "@/components/BreakingCards";
import { ShowUntil } from "@/components/ShowUntil";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getBreakingArticles, isStillFeatured } from "@/lib/breaking";
import { formatIndianDate } from "@/lib/constants";
import {
  getActiveSections,
  getEditionBundle,
  getLatestPublishedEdition,
  getPublishedEditions,
} from "@/lib/content";
import { editionPdfUrl, mediaUrl } from "@/lib/urls";

export default function HomePage() {
  const sections = getActiveSections();
  const latest = getLatestPublishedEdition();
  const allEditions = getPublishedEditions();
  const breaking = getBreakingArticles().filter(isStillFeatured);
  const bundle = latest ? getEditionBundle(latest.editionDate) : null;

  if (!bundle) {
    return (
      <>
        <SiteHeader sections={sections} />
        <main id="main-content" className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="font-serif text-3xl font-bold text-ink">
            Welcome to The Kurnool Herald
          </h1>
          <p className="mt-3 text-base text-muted">
            Today&apos;s edition will be available here shortly.
          </p>
        </main>
        <SiteFooter />
      </>
    );
  }

  const formattedDate = formatIndianDate(bundle.edition.editionDate);
  const frontPage = bundle.pages.find((p) => p.pageNumber === 1) ?? bundle.pages[0];
  const frontArticles = bundle.articles.filter((a) => a.pageNumber === 1);
  const leadStory =
    frontArticles.find((a) => a.isFeatured) ?? frontArticles[0];
  const secondaryFront = frontArticles.filter((a) => a.id !== leadStory?.id);

  const regionalArticles = bundle.articles.filter(
    (a) => a.sectionSlug === "andhra-pradesh" || a.sectionSlug === "telangana"
  );
  const nationalIntlArticles = bundle.articles.filter(
    (a) => a.sectionSlug === "national" || a.sectionSlug === "international"
  );
  const page4Articles = bundle.articles.filter(
    (a) =>
      a.sectionSlug === "entertainment" ||
      a.sectionSlug === "health" ||
      a.sectionSlug === "business"
  );
  const page4Spotlight = page4Articles[0];
  const page4Rest = page4Articles.slice(1);

  return (
    <>
      <SiteHeader
        editionLabel={`${formattedDate} — ${bundle.edition.dayOfWeek} | ${bundle.edition.bureau}`}
        activeNav="home"
        sections={sections}
        latestEditionDate={bundle.edition.editionDate}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10 space-y-14">
        {/* Current breaking news, above the day's paper until its time is over */}
        {breaking[0] && (
          <ShowUntil until={breaking[0].featuredUntil}>
            <section aria-label="Breaking news">
              <BreakingLead article={breaking[0]} />
              {breaking.length > 1 && (
                <div className="mt-4 grid gap-x-10 sm:grid-cols-2">
                  {breaking.slice(1, 5).map((b) => (
                    <ShowUntil key={b.slug} until={b.featuredUntil}>
                      <BreakingRow article={b} />
                    </ShowUntil>
                  ))}
                </div>
              )}
            </section>
          </ShowUntil>
        )}

        {/* 1. Hero: Asymmetrical Lead Story + Clean Today's E-Paper Replica */}
        <section aria-labelledby="lead-edition-heading">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Lead Story & Highlights (Left 7 cols) */}
            <div className="lg:col-span-7 space-y-8">
              {leadStory && (
                <article>
                  <div className="flex flex-wrap items-center gap-2.5 text-sm">
                    <span className="font-bold uppercase tracking-wider text-crimson">
                      Lead Story
                    </span>
                    <span className="text-rule" aria-hidden="true">•</span>
                    <span className="font-medium text-muted">
                      {formattedDate}
                    </span>
                    {leadStory.byline && (
                      <>
                        <span className="text-rule" aria-hidden="true">•</span>
                        <span className="font-medium text-ink">{leadStory.byline}</span>
                      </>
                    )}
                  </div>

                  <h1
                    id="lead-edition-heading"
                    className="mt-3 font-serif text-[clamp(2rem,3.8vw,3rem)] font-bold leading-[1.1] text-ink"
                  >
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${leadStory.slug}`}
                      className="hover:text-crimson transition"
                    >
                      {leadStory.headline}
                    </Link>
                  </h1>

                  {leadStory.leadImageKey && (
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${leadStory.slug}`}
                      className="mt-4 block overflow-hidden rounded-lg border border-rule"
                    >
                      <img
                        src={mediaUrl(leadStory.leadImageKey)}
                        alt={leadStory.headline}
                        className="w-full max-h-[340px] object-cover"
                      />
                    </Link>
                  )}

                  <p className="mt-4 herald-dropcap font-serif text-base sm:text-lg leading-relaxed text-ink/90 max-w-[62ch]">
                    {leadStory.body.slice(0, 440).trim()}…
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${leadStory.slug}`}
                      className="touch-target inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper shadow-sm transition hover:opacity-90"
                    >
                      <span>Read Full Story</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/epaper/${bundle.edition.editionDate}/page/1/article/${leadStory.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-crimson hover:underline"
                    >
                      <Newspaper className="h-4 w-4" aria-hidden="true" />
                      <span>View Clipping in E-Paper</span>
                    </Link>
                  </div>
                </article>
              )}

              {/* Highlighted Front-Page Dispatches (clean hairline-divided rows, not boxes) */}
              {secondaryFront.length > 0 && (
                <div className="border-t-2 border-ink pt-6">
                  <h2 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">
                    Also on Page 1
                  </h2>
                  <div className="grid gap-6 sm:grid-cols-2">
                    {secondaryFront.map((story, idx) => (
                      <article
                        key={story.id}
                        className="group border-t border-rule pt-4 first:border-t-0 first:pt-0 sm:border-t sm:pt-4"
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-serif text-lg font-bold text-crimson/70 tabular-nums">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            {story.bureau && (
                              <span className="block text-xs font-bold uppercase tracking-wider text-crimson mb-1">
                                TKH {story.bureau}
                              </span>
                            )}
                            <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug text-ink group-hover:text-crimson transition">
                              <Link
                                href={`/article/${bundle.edition.editionDate}/${story.slug}`}
                              >
                                {story.headline}
                              </Link>
                            </h3>
                            <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted line-clamp-2">
                              {story.body.slice(0, 150)}…
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Today's E-Paper Replica Showcase (Right 5 cols — clean elevation, no heavy box clutter) */}
            <aside className="lg:col-span-5 lg:pl-4">
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="font-serif text-xl font-bold text-ink">
                  Today&apos;s E-Paper
                </h2>
                <span className="text-sm font-medium text-crimson">
                  {bundle.pages.length} Pages
                </span>
              </div>

              {frontPage && (
                <Link
                  href={`/epaper/${bundle.edition.editionDate}`}
                  className="group relative block overflow-hidden rounded-lg border border-rule bg-white shadow-xl transition hover:shadow-2xl"
                >
                  <picture>
                    <source
                      srcSet={mediaUrl(frontPage.mediumKey)}
                      type="image/webp"
                    />
                    <img
                      src={mediaUrl(frontPage.fallbackJpegKey || frontPage.mediumKey)}
                      alt={`Front page of The Kurnool Herald for ${formattedDate}`}
                      width={frontPage.imageWidthPx}
                      height={frontPage.imageHeightPx}
                      fetchPriority="high"
                      className="w-full h-auto transition duration-300 group-hover:scale-[1.01]"
                    />
                  </picture>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 text-white">
                    <span className="inline-flex items-center gap-2 rounded-full bg-crimson px-4 py-1.5 text-sm font-semibold shadow">
                      <Newspaper className="h-4 w-4" aria-hidden="true" />
                      <span>Tap to Read &amp; Clip Articles</span>
                    </span>
                  </div>
                </Link>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/epaper/${bundle.edition.editionDate}`}
                  className="touch-target flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-crimson px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  <Newspaper className="h-4 w-4" aria-hidden="true" />
                  <span>Open E-Paper</span>
                </Link>
                <Link
                  href={`/epaper/${bundle.edition.editionDate}/read`}
                  className="touch-target inline-flex items-center justify-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface"
                >
                  <BookOpen className="h-4 w-4 text-ink" aria-hidden="true" />
                  <span>Reading Mode</span>
                </Link>
                {editionPdfUrl(bundle.edition.editionDate) && (
                  <a
                    href={editionPdfUrl(bundle.edition.editionDate)!}
                    aria-label="Download Full Edition PDF"
                    title="Download Full PDF"
                    className="touch-target inline-flex items-center justify-center rounded-full border border-rule bg-paper p-2.5 text-ink hover:bg-surface"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* 2. Thoughtful Editorial Pull-Quote */}
        {frontPage?.footerQuote && (
          <section
            aria-label="Quote of the edition"
            className="rounded-xl bg-surface/70 px-6 py-8 text-center"
          >
            <span
              aria-hidden="true"
              className="block font-serif text-4xl leading-none text-crimson"
            >
              “
            </span>
            <blockquote className="mx-auto max-w-3xl font-serif text-lg sm:text-2xl italic leading-snug text-ink">
              {frontPage.footerQuote}
            </blockquote>
            <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-muted">
              Edition Thought • {formattedDate}
            </p>
          </section>
        )}

        {/* 3. Two-Column Regional & National Desks (Hairline layout with 1 highlighted lead + clean list) */}
        <section aria-label="Regional and national coverage">
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Andhra Pradesh & Telangana */}
            <div>
              <div className="flex items-baseline justify-between border-t-4 border-ink pt-3 pb-4">
                <h2 className="font-serif text-2xl font-bold text-ink">
                  Andhra Pradesh &amp; Telangana
                </h2>
                <div className="flex gap-3 text-sm font-semibold">
                  <Link href="/section/andhra-pradesh" className="text-ink hover:text-crimson hover:underline">
                    AP
                  </Link>
                  <Link href="/section/telangana" className="text-emerald-700 dark:text-emerald-400 hover:underline">
                    Telangana
                  </Link>
                </div>
              </div>

              {regionalArticles[0] && (
                <article className="mb-5 rounded-lg bg-surface/70 p-5">
                  {regionalArticles[0].leadImageKey && (
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${regionalArticles[0].slug}`}
                      className="mb-3 block overflow-hidden rounded-md border border-rule"
                    >
                      <img
                        src={mediaUrl(regionalArticles[0].leadImageKey)}
                        alt={regionalArticles[0].headline}
                        loading="lazy"
                        className="w-full h-44 object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <span style={{ color: regionalArticles[0].sectionAccent }}>
                      {regionalArticles[0].sectionName}
                    </span>
                    {regionalArticles[0].byline && (
                      <span className="text-muted font-medium normal-case">
                        • {regionalArticles[0].byline}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-serif text-xl sm:text-2xl font-bold leading-snug text-ink">
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${regionalArticles[0].slug}`}
                      className="hover:text-crimson"
                    >
                      {regionalArticles[0].headline}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-muted line-clamp-3">
                    {regionalArticles[0].body.slice(0, 210)}…
                  </p>
                </article>
              )}

              <ul className="divide-y divide-rule">
                {regionalArticles.slice(1, 6).map((story) => (
                  <li key={story.id} className="py-3.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span
                        className="uppercase tracking-wider"
                        style={{ color: story.sectionAccent }}
                      >
                        {story.sectionName}
                      </span>
                      {story.byline && (
                        <span className="text-muted font-normal">• {story.byline}</span>
                      )}
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-ink">
                      <Link
                        href={`/article/${bundle.edition.editionDate}/${story.slug}`}
                        className="hover:text-crimson"
                      >
                        {story.headline}
                      </Link>
                    </h3>
                  </li>
                ))}
              </ul>
            </div>

            {/* National & International */}
            <div>
              <div className="flex items-baseline justify-between border-t-4 border-crimson pt-3 pb-4">
                <h2 className="font-serif text-2xl font-bold text-ink">
                  National &amp; International
                </h2>
                <div className="flex gap-3 text-sm font-semibold">
                  <Link href="/section/national" className="text-crimson hover:underline">
                    National
                  </Link>
                  <Link href="/section/international" className="text-ink hover:text-crimson hover:underline">
                    World
                  </Link>
                </div>
              </div>

              {nationalIntlArticles[0] && (
                <article className="mb-5 rounded-lg bg-surface/70 p-5">
                  {nationalIntlArticles[0].leadImageKey && (
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${nationalIntlArticles[0].slug}`}
                      className="mb-3 block overflow-hidden rounded-md border border-rule"
                    >
                      <img
                        src={mediaUrl(nationalIntlArticles[0].leadImageKey)}
                        alt={nationalIntlArticles[0].headline}
                        loading="lazy"
                        className="w-full h-44 object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <span style={{ color: nationalIntlArticles[0].sectionAccent }}>
                      {nationalIntlArticles[0].sectionName}
                    </span>
                    <span className="text-muted font-medium normal-case">
                      • Page {nationalIntlArticles[0].pageNumber}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl sm:text-2xl font-bold leading-snug text-ink">
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${nationalIntlArticles[0].slug}`}
                      className="hover:text-crimson"
                    >
                      {nationalIntlArticles[0].headline}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-muted line-clamp-3">
                    {nationalIntlArticles[0].body.slice(0, 210)}…
                  </p>
                </article>
              )}

              <ul className="divide-y divide-rule">
                {nationalIntlArticles.slice(1, 6).map((story) => (
                  <li key={story.id} className="py-3.5">
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: story.sectionAccent }}
                    >
                      {story.sectionName}
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-ink">
                      <Link
                        href={`/article/${bundle.edition.editionDate}/${story.slug}`}
                        className="hover:text-crimson"
                      >
                        {story.headline}
                      </Link>
                    </h3>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Filmy, Health & Business — Editorial Mosaic (1 Spotlight + Clean Typographic List) */}
        {page4Articles.length > 0 && (
          <section className="border-t-2 border-ink pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
                Filmy, Health &amp; Business
              </h2>
              <div className="flex gap-4 text-sm font-semibold">
                <Link href="/section/entertainment" className="text-purple-700 dark:text-purple-400 hover:underline">
                  Entertainment
                </Link>
                <Link href="/section/health" className="text-emerald-700 dark:text-emerald-400 hover:underline">
                  Health
                </Link>
                <Link href="/section/business" className="text-amber-700 dark:text-amber-400 hover:underline">
                  Business
                </Link>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 items-start">
              {page4Spotlight && (
                <article className="lg:col-span-5 rounded-xl bg-surface/70 p-6">
                  {page4Spotlight.leadImageKey && (
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${page4Spotlight.slug}`}
                      className="mb-4 block overflow-hidden rounded-lg border border-rule"
                    >
                      <img
                        src={mediaUrl(page4Spotlight.leadImageKey)}
                        alt={page4Spotlight.headline}
                        loading="lazy"
                        className="w-full h-48 object-cover"
                      />
                    </Link>
                  )}
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: page4Spotlight.sectionAccent }}
                  >
                    Spotlight • {page4Spotlight.sectionName}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-bold leading-snug text-ink">
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${page4Spotlight.slug}`}
                      className="hover:text-crimson"
                    >
                      {page4Spotlight.headline}
                    </Link>
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-muted">
                    {page4Spotlight.body.slice(0, 260)}…
                  </p>
                  <div className="mt-4 flex items-center gap-4 text-sm font-semibold">
                    <Link
                      href={`/article/${bundle.edition.editionDate}/${page4Spotlight.slug}`}
                      className="text-ink hover:text-crimson hover:underline"
                    >
                      Read Story →
                    </Link>
                    <Link
                      href={`/epaper/${bundle.edition.editionDate}/page/${page4Spotlight.pageNumber}/article/${page4Spotlight.slug}`}
                      className="text-crimson hover:underline"
                    >
                      E-Paper Clip
                    </Link>
                  </div>
                </article>
              )}

              <div className="lg:col-span-7 grid gap-x-8 divide-y divide-rule sm:grid-cols-2 sm:divide-y-0">
                {page4Rest.map((story) => (
                  <article
                    key={story.id}
                    className="py-4 sm:border-b sm:border-rule sm:py-4"
                  >
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: story.sectionAccent }}
                    >
                      {story.sectionName}
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-ink">
                      <Link
                        href={`/article/${bundle.edition.editionDate}/${story.slug}`}
                        className="hover:text-crimson"
                      >
                        {story.headline}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted line-clamp-2">
                      {story.body.slice(0, 130)}…
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Recent Editions Shelf */}
        <section className="border-t border-rule pt-8">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-serif text-2xl font-bold text-ink">
              Recent Editions
            </h2>
            <Link
              href="/archive"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-crimson hover:underline"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Browse Full Archive</span>
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {allEditions.slice(0, 4).map((ed) => (
              <Link
                key={ed.id}
                href={`/epaper/${ed.editionDate}`}
                className="group flex items-center justify-between rounded-lg bg-surface/60 px-5 py-4 transition hover:bg-surface"
              >
                <div>
                  <p className="font-serif text-lg font-bold text-ink group-hover:text-crimson">
                    {formatIndianDate(ed.editionDate)}
                  </p>
                  <p className="text-sm text-muted">
                    {ed.dayOfWeek} • {ed.pageCount} Pages
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-muted group-hover:text-crimson transition"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
