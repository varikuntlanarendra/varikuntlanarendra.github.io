"use client";

import { Pause, Play, Radio } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export interface TickerItemView {
  id: string;
  label: string;
  text: string;
  href: string;
  /** ISO time after which the item leaves the ticker. */
  until?: string;
}

export function NewsTicker({ items: allItems }: { items: TickerItemView[] }) {
  const [paused, setPaused] = useState(false);

  const [items, setItems] = useState(allItems);

  // The site is static, so drop breaking news that has run its time.
  useEffect(() => {
    setItems(allItems.filter((i) => !i.until || Date.now() < Date.parse(i.until)));
  }, [allItems]);

  if (items.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Latest headlines ticker"
      className="border-b border-rule bg-surface/80"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-crimson px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
          <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
          <span>Latest</span>
        </span>

        <div className="relative flex-1 overflow-hidden">
          <div
            className={`ticker-track flex w-max items-center gap-8 text-sm ${
              paused ? "ticker-paused" : ""
            }`}
          >
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1 || undefined}
                className="flex shrink-0 items-center gap-8"
              >
                {items.map((item) => (
                  <Link
                    key={`${dupIdx}-${item.id}`}
                    href={item.href}
                    tabIndex={dupIdx === 1 ? -1 : undefined}
                    className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-ink hover:text-crimson transition"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-crimson">
                      {item.label}:
                    </span>
                    <span>{item.text}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Resume headline ticker" : "Pause headline ticker"}
          title={paused ? "Resume ticker" : "Pause ticker"}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-rule bg-paper text-ink hover:bg-surface"
        >
          {paused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
