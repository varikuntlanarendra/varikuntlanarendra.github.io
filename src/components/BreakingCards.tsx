import { ArrowRight, Clock, PlayCircle } from "lucide-react";
import Link from "next/link";
import {
  type BreakingArticle,
  breakingHref,
  breakingThumb,
  formatIst,
} from "@/lib/breaking";

function excerpt(body: string, max: number): string {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat;
}

/** The big featured story at the top of a section page. */
export function BreakingLead({ article }: { article: BreakingArticle }) {
  const href = breakingHref(article);
  const thumb = breakingThumb(article);
  return (
    <article className="rounded-xl border-l-4 border-[#C8103E] bg-surface/70 p-6 sm:p-8 grid gap-6 lg:grid-cols-12 items-center">
      <div className={thumb ? "lg:col-span-7" : "lg:col-span-12"}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="rounded bg-[#C8103E] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
            Breaking News
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-crimson">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <time dateTime={article.updatedAt}>Updated: {formatIst(article.updatedAt)}</time>
          </span>
        </div>
        <h2 className="mt-3 font-serif text-2xl sm:text-4xl font-bold leading-tight text-ink">
          <Link href={href} className="hover:text-crimson">
            {article.headline}
          </Link>
        </h2>
        {(article.byline || article.place) && (
          <p className="mt-2 text-sm font-medium text-ink">
            {[article.byline, article.place].filter(Boolean).join(" • ")}
          </p>
        )}
        <p className="mt-3 font-serif text-base sm:text-lg leading-relaxed text-muted max-w-[65ch]">
          {excerpt(article.body, 320)}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-ink hover:text-crimson hover:underline"
          >
            <span>Read Full Story</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {article.youtubeId && (
            <Link href={href} className="inline-flex items-center gap-1.5 text-crimson hover:underline">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              <span>Watch Video</span>
            </Link>
          )}
        </div>
      </div>
      {thumb && (
        <Link
          href={href}
          className="lg:col-span-5 block overflow-hidden rounded-lg border border-rule"
        >
          <img src={thumb} alt={article.headline} className="w-full h-56 sm:h-64 object-cover" />
        </Link>
      )}
    </article>
  );
}

/** A normal row in the section's story list. */
export function BreakingRow({ article }: { article: BreakingArticle }) {
  const href = breakingHref(article);
  const thumb = breakingThumb(article);
  return (
    <article className="border-b border-rule py-5 flex gap-4 justify-between items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-crimson">Breaking</span>
          <time dateTime={article.updatedAt} className="font-medium text-ink">
            • {formatIst(article.updatedAt)}
          </time>
        </div>
        <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold leading-snug text-ink">
          <Link href={href} className="hover:text-crimson">
            {article.headline}
          </Link>
        </h3>
        <p className="mt-2 text-base leading-relaxed text-muted line-clamp-3">
          {excerpt(article.body, 200)}
        </p>
        <div className="mt-3 text-sm font-semibold">
          <Link href={href} className="text-ink hover:text-crimson hover:underline">
            Read →
          </Link>
        </div>
      </div>
      {thumb && (
        <Link
          href={href}
          className="w-24 sm:w-32 shrink-0 overflow-hidden rounded-md border border-rule mt-1"
        >
          <img
            src={thumb}
            alt={article.headline}
            loading="lazy"
            className="w-full h-24 sm:h-28 object-cover"
          />
        </Link>
      )}
    </article>
  );
}
