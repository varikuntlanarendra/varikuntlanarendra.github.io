import Link from "next/link";
import { Calendar, Newspaper, Search } from "lucide-react";
import { PUBLICATION } from "@/lib/constants";
import { withBreakingTicker } from "@/lib/breaking";
import { getLiveTickerItems } from "@/lib/content";
import { MastheadWordmark } from "./MastheadSvg";
import { NewsTicker } from "./NewsTicker";
import { ThemeToggle } from "./ThemeToggle";

interface SiteHeaderProps {
  editionLabel?: string;
  activeSectionSlug?: string;
  activeNav?: "home" | "epaper" | "section";
  sections?: Array<{ slug: string; name: string }>;
  latestEditionDate?: string | null;
  showTicker?: boolean;
}

export function SiteHeader({
  editionLabel,
  activeSectionSlug,
  activeNav,
  sections = [],
  showTicker = activeNav !== "epaper",
}: SiteHeaderProps) {
  const isTodayActive = activeNav ? activeNav === "home" : !activeSectionSlug;
  const isEpaperActive = activeNav === "epaper";
  const ticker = showTicker ? withBreakingTicker(getLiveTickerItems()) : [];

  return (
    <header className="bg-paper">
      {/* Clean Top Utility Strip */}
      <div className="border-b border-rule bg-surface/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm text-muted">
          <span className="font-medium text-ink truncate">
            {editionLabel || `${PUBLICATION.city}, ${PUBLICATION.state}`}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/epaper"
              className="inline-flex items-center gap-1.5 rounded-full bg-crimson px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
              <span>E-Paper</span>
            </Link>
            <Link
              href="/archive"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-surface"
            >
              <Calendar className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
              <span>Archive</span>
            </Link>
            <Link
              href="/search"
              aria-label="Search articles"
              title="Search"
              className="touch-target inline-flex items-center justify-center rounded-full border border-rule bg-paper p-2 text-ink transition hover:bg-surface"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Centered Broadsheet Masthead with Breathing Room */}
      <div className="mx-auto max-w-6xl px-4 py-5 sm:py-7 text-center">
        <Link href="/" className="inline-block focus-visible:rounded">
          <MastheadWordmark />
        </Link>
      </div>

      {/* Section Navigation */}
      <nav
        aria-label="Primary sections"
        className="border-t-2 border-ink border-b border-rule bg-paper"
      >
        <div className="mx-auto max-w-6xl px-4">
          <ul className="no-scrollbar flex items-center gap-1 overflow-x-auto py-2 text-sm font-medium whitespace-nowrap">
            <li>
              <Link
                href="/"
                className={`inline-block rounded-full px-3.5 py-1.5 transition ${
                  isTodayActive
                    ? "bg-ink text-paper font-semibold"
                    : "text-ink hover:bg-surface"
                }`}
              >
                Today
              </Link>
            </li>
            <li>
              <Link
                href="/epaper"
                className={`inline-block rounded-full px-3.5 py-1.5 font-semibold transition ${
                  isEpaperActive
                    ? "bg-crimson text-white"
                    : "text-crimson hover:bg-surface"
                }`}
              >
                E-Paper
              </Link>
            </li>
            {sections.map((sec) => {
              const active = activeSectionSlug === sec.slug;
              return (
                <li key={sec.slug}>
                  <Link
                    href={`/section/${sec.slug}`}
                    className={`inline-block rounded-full px-3.5 py-1.5 transition ${
                      active
                        ? "bg-ink text-paper font-semibold"
                        : "text-ink hover:bg-surface"
                    }`}
                  >
                    {sec.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {showTicker && <NewsTicker items={ticker} />}
    </header>
  );
}
