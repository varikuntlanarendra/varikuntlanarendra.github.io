"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface EditionCalendarItem {
  id: number;
  editionDate: string;
  dayOfWeek: string;
  pageCount: number;
  bureau: string;
}

export function ArchiveCalendar({
  editions,
}: {
  editions: EditionCalendarItem[];
}) {
  const editionMap = useMemo(() => {
    const m = new Map<string, EditionCalendarItem>();
    for (const e of editions) m.set(e.editionDate, e);
    return m;
  }, [editions]);

  const initialDate = editions[0]?.editionDate ?? "2026-05-26";
  const [initY, initM] = initialDate.split("-").map(Number);

  const [year, setYear] = useState(initY || 2026);
  const [month, setMonth] = useState((initM || 5) - 1);

  const monthName = new Date(Date.UTC(year, month, 1)).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric", timeZone: "UTC" }
  );

  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  return (
    <div className="rounded-2xl bg-surface/70 p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink shadow-sm transition hover:bg-ink hover:text-paper"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <h2 className="font-serif text-xl font-bold text-ink">{monthName}</h2>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink shadow-sm transition hover:bg-ink hover:text-paper"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wider text-muted mb-3">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-2 gap-x-1 place-items-center">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className="h-10 w-10" />;
          const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const ed = editionMap.get(iso);

          if (ed) {
            return (
              <Link
                key={iso}
                href={`/epaper/${iso}`}
                title={`Open ${iso} edition (${ed.dayOfWeek})`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-crimson text-sm font-bold text-white shadow-sm transition hover:scale-105 hover:bg-ink hover:text-paper"
              >
                {day}
              </Link>
            );
          }

          return (
            <span
              key={iso}
              className="flex h-10 w-10 items-center justify-center rounded-full text-sm text-muted/60"
            >
              {day}
            </span>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 border-t border-rule pt-4 text-xs text-muted">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-crimson" />
        <span>Highlighted dates have published e-paper editions</span>
      </div>
    </div>
  );
}
