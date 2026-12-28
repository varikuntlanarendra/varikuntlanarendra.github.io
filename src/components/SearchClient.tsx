"use client";

import { Newspaper, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatIndianDate } from "@/lib/constants";

interface SearchIndexEntry {
  id: number;
  /** Web-only breaking story, not in the e-paper. */
  breaking?: boolean;
  editionDate: string;
  dayOfWeek: string;
  pageNumber: number;
  sectionSlug: string;
  sectionName: string;
  sectionAccent: string;
  slug: string;
  headline: string;
  byline: string | null;
  bureau: string | null;
  dateline: string | null;
  bodyExcerpt: string;
  searchBody: string;
}

interface SearchClientProps {
  sections: Array<{ slug: string; name: string }>;
  dates: string[];
}

export function SearchClient({ sections, dates }: SearchClientProps) {
  const [items, setItems] = useState<SearchIndexEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [query, setQuery] = useState("");
  const [section, setSection] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      setQuery(sp.get("q") || "");
      setSection(sp.get("section") || "");
      setDate(sp.get("date") || "");
    }

    fetch("/data/search-index.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load search index");
        return res.json() as Promise<SearchIndexEntry[]>;
      })
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => {
        setLoadError(true);
        setLoading(false);
      });
  }, []);

  const results = useMemo(() => {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return items
      .filter((item) => {
        if (section && item.sectionSlug !== section) return false;
        if (date && item.editionDate !== date) return false;
        if (terms.length === 0) return true;
        const haystack = [
          item.headline,
          item.searchBody,
          item.byline || "",
          item.bureau || "",
          item.dateline || "",
          item.sectionName,
        ]
          .join(" ")
          .toLowerCase();
        return terms.every((t) => haystack.includes(t));
      })
      .slice(0, 60);
  }, [items, query, section, date]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (section) sp.set("section", section);
    if (date) sp.set("date", date);
    const qs = sp.toString();
    const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", target);
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-3 rounded-xl bg-surface/80 p-4 border border-rule/70 sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <label
            htmlFor="q"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
          >
            Keywords
          </label>
          <input
            id="q"
            name="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kurnool, irrigation, sports, cinema…"
            className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="section"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
          >
            Section
          </label>
          <select
            id="section"
            name="section"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink"
          >
            <option value="">All sections</option>
            {sections.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="date"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
          >
            Edition Date
          </label>
          <select
            id="date"
            name="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink"
          >
            <option value="">Any date</option>
            {dates.map((d) => (
              <option key={d} value={d}>
                {formatIndianDate(d)}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 flex flex-col justify-end">
          <button
            type="submit"
            className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-crimson px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search</span>
          </button>
        </div>
      </form>

      <div className="mt-8">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted">
            Loading archive search index…
          </p>
        ) : loadError ? (
          <div className="rounded-xl bg-surface/60 p-8 text-center">
            <p className="font-serif text-lg text-ink">
              Unable to load the search index right now.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold text-muted mb-4">
              Showing {results.length} matching{" "}
              {results.length === 1 ? "article" : "articles"}
              {query.trim() ? ` for “${query.trim()}”` : ""}
            </p>

            {results.length === 0 ? (
              <div className="rounded-xl bg-surface/60 p-10 text-center">
                <p className="font-serif text-xl text-ink">
                  No matching stories found.
                </p>
                <p className="mt-2 text-sm text-muted">
                  Try broader keywords or clear the section/date filters.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-rule border-t border-rule">
                {results.map((r) => (
                  <li key={r.id} className="py-5">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm">
                      <span
                        className="font-bold uppercase tracking-wider"
                        style={{ color: r.sectionAccent }}
                      >
                        {r.sectionName}
                      </span>
                      <span className="text-muted">
                        • {formatIndianDate(r.editionDate)}
                      </span>
                      {r.byline && (
                        <span className="text-ink font-medium">
                          • {r.byline}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-serif text-2xl font-bold text-ink">
                      <Link
                        href={`/article/${r.editionDate}/${r.slug}`}
                        className="hover:text-crimson"
                      >
                        {r.headline}
                      </Link>
                    </h2>
                    <p className="mt-2 text-base text-muted line-clamp-3 max-w-[65ch]">
                      {r.bodyExcerpt}…
                    </p>
                    <div className="mt-3 flex gap-5 text-sm font-semibold">
                      <Link
                        href={`/article/${r.editionDate}/${r.slug}`}
                        className="text-ink hover:text-crimson hover:underline"
                      >
                        Read Full Story →
                      </Link>
                      {!r.breaking && (
                        <Link
                          href={`/epaper/${r.editionDate}/page/${r.pageNumber}/article/${r.slug}`}
                          className="inline-flex items-center gap-1.5 text-crimson hover:underline"
                        >
                          <Newspaper className="h-4 w-4" aria-hidden="true" />
                          <span>View in E-Paper</span>
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
}
