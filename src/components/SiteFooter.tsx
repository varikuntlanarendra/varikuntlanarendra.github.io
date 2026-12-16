import Link from "next/link";
import { getSiteUrl, PUBLICATION } from "@/lib/constants";
import { MastheadWordmark } from "./MastheadSvg";

export function SiteFooter() {
  const siteUrl = getSiteUrl();
  const siteDomain = siteUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return (
    <footer className="mt-auto border-t-2 border-ink bg-surface/60 text-ink">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <MastheadWordmark compact />
            <p className="mt-3 text-sm leading-relaxed text-muted">
              An English daily published from Kurnool, Andhra Pradesh — covering
              Kurnool, Nandyal, Andhra Pradesh, Telangana, national, international,
              cinema, health, and business news.
            </p>
            <p className="mt-2.5 text-sm text-muted">
              RNI No: <span className="font-semibold text-ink">{PUBLICATION.rniNumber}</span>
            </p>
            <p className="mt-1 text-sm text-muted">
              Web:{" "}
              <a
                href={siteUrl}
                className="font-medium text-ink hover:text-crimson hover:underline"
              >
                {siteDomain}
              </a>
            </p>
          </div>

          <div>
            <h2 className="font-serif text-base font-bold text-ink">
              Editions &amp; Archive
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/epaper" className="text-muted hover:text-ink hover:underline">
                  Interactive E-Paper Viewer
                </Link>
              </li>
              <li>
                <Link href="/archive" className="text-muted hover:text-ink hover:underline">
                  Past Editions Archive
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-muted hover:text-ink hover:underline">
                  Search News Archive
                </Link>
              </li>
              <li>
                <Link href="/rss.xml" className="text-muted hover:text-ink hover:underline">
                  RSS Feed
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-base font-bold text-ink">
              Publication
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-muted hover:text-ink hover:underline">
                  About The Kurnool Herald
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted hover:text-ink hover:underline">
                  Contact &amp; Bureaus
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="text-muted hover:text-ink hover:underline">
                  Advertise With Us
                </Link>
              </li>
              <li>
                <Link href="/editorial-rni" className="text-muted hover:text-ink hover:underline">
                  Editorial &amp; RNI Details
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted hover:text-ink hover:underline">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-rule pt-5 text-center">
          <p className="font-serif text-xs sm:text-sm leading-relaxed text-crimson">
            {PUBLICATION.imprint}
          </p>
        </div>
      </div>
    </footer>
  );
}
