"use client";

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileDown,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  Type,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ArticleWithMeta } from "@/lib/content";
import { formatIndianDate } from "@/lib/constants";
import {
  clippingJpgUrl,
  editionPdfUrl,
  epubUrl,
  mediaUrl,
  pagePdfUrl,
} from "@/lib/urls";
import { ArticlePhotoGallery } from "./ArticlePhotoGallery";
import { ShareToolbar } from "./ShareToolbar";

export interface ViewerPage {
  id: number;
  pageNumber: number;
  sectionLabel: string;
  imageWidthPx: number;
  imageHeightPx: number;
  thumbKey: string;
  mediumKey: string;
  fullKey: string;
  fallbackJpegKey?: string | null;
  avifKey?: string | null;
  footerQuote: string | null;
  footerQuoteColor: string;
}

interface EpaperViewerProps {
  editionDate: string;
  dayOfWeek: string;
  bureau: string;
  priceText: string;
  rniNumber: string;
  pages: ViewerPage[];
  articles: ArticleWithMeta[];
  initialPageNumber?: number;
  initialArticleSlug?: string | null;
  siteUrl: string;
}

export function EpaperViewer({
  editionDate,
  dayOfWeek,
  bureau,
  priceText,
  rniNumber,
  pages,
  articles,
  initialPageNumber = 1,
  initialArticleSlug = null,
  siteUrl,
}: EpaperViewerProps) {
  const [currentPageNum, setCurrentPageNum] = useState(() => {
    const valid = pages.some((p) => p.pageNumber === initialPageNumber);
    return valid ? initialPageNumber : pages[0]?.pageNumber ?? 1;
  });

  const [hoveredArticleId, setHoveredArticleId] = useState<number | null>(null);
  const [activeArticle, setActiveArticle] = useState<ArticleWithMeta | null>(
    () => {
      if (!initialArticleSlug) return null;
      return articles.find((a) => a.slug === initialArticleSlug) ?? null;
    }
  );
  const [modalTab, setModalTab] = useState<"clip" | "text">("clip");

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHotspots, setShowHotspots] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const touchSwipeRef = useRef<{ x: number; y: number } | null>(null);
  const pinchDistRef = useRef<number | null>(null);

  const currentPage = useMemo(
    () => pages.find((p) => p.pageNumber === currentPageNum) ?? pages[0],
    [pages, currentPageNum]
  );

  const pagePdfHref = currentPage
    ? pagePdfUrl(editionDate, currentPage.pageNumber)
    : null;
  const fullPdfHref = editionPdfUrl(editionDate);

  const pageArticles = useMemo(
    () =>
      articles.filter((a) => a.pageNumber === currentPage?.pageNumber),
    [articles, currentPage]
  );

  const syncUrl = useCallback(
    (pageNum: number, articleSlug?: string | null) => {
      if (typeof window === "undefined") return;
      const targetPath = articleSlug
        ? `/epaper/${editionDate}/page/${pageNum}/article/${articleSlug}`
        : `/epaper/${editionDate}/page/${pageNum}`;
      if (window.location.pathname !== targetPath) {
        window.history.replaceState(null, "", targetPath);
      }
    },
    [editionDate]
  );

  const goToPage = useCallback(
    (pageNum: number) => {
      const clamped = Math.max(1, Math.min(pages.length, pageNum));
      setCurrentPageNum(clamped);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      syncUrl(clamped, null);
    },
    [pages.length, syncUrl]
  );

  const openArticle = useCallback(
    (article: ArticleWithMeta) => {
      setActiveArticle(article);
      if (article.pageNumber !== currentPageNum) {
        setCurrentPageNum(article.pageNumber);
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      syncUrl(article.pageNumber, article.slug);
    },
    [currentPageNum, syncUrl]
  );

  const closeArticle = useCallback(() => {
    setActiveArticle(null);
    syncUrl(currentPageNum, null);
  }, [currentPageNum, syncUrl]);

  // Open/close native <dialog> when activeArticle changes
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeArticle) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeArticle]);

  // Safari fallback for closedby="any" light-dismiss + native close sync
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setActiveArticle(null);
      syncUrl(currentPageNum, null);
    };

    dialog.addEventListener("close", handleClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [currentPageNum, syncUrl]);

  // Keyboard navigation: Left/Right arrows for pages (or prev/next article when modal open)
  const activeArticleIndex = activeArticle
    ? articles.findIndex((a) => a.id === activeArticle.id)
    : -1;

  const navigateArticle = useCallback(
    (delta: number) => {
      if (activeArticleIndex < 0) return;
      const nextIdx = activeArticleIndex + delta;
      if (nextIdx >= 0 && nextIdx < articles.length) {
        openArticle(articles[nextIdx]);
      }
    },
    [activeArticleIndex, articles, openArticle]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (activeArticle) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          navigateArticle(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          navigateArticle(1);
        }
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPage(currentPageNum - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToPage(currentPageNum + 1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom((z) => Math.min(3, Number((z + 0.35).toFixed(2))));
      } else if (e.key === "-") {
        e.preventDefault();
        setZoom((z) => {
          const next = Math.max(1, Number((z - 0.35).toFixed(2)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArticle, currentPageNum, goToPage, navigateArticle]);

  // Fullscreen listener
  useEffect(() => {
    const onFs = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  async function toggleFullscreen() {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await stageRef.current.requestFullscreen();
    }
  }

  // Wheel zoom (Ctrl/Meta + wheel, or direct zoom when >1x)
  function handleWheel(e: React.WheelEvent) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.2 : -0.2;
      setZoom((z) => {
        const next = Math.max(1, Math.min(3.2, Number((z + delta).toFixed(2))));
        if (next === 1) setPan({ x: 0, y: 0 });
        return next;
      });
    }
  }

  // Pointer drag pan when zoomed
  function handlePointerDown(e: React.PointerEvent) {
    if (zoom <= 1) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.px + dx, y: dragStartRef.current.py + dy });
  }

  function handlePointerUp() {
    setIsDragging(false);
    dragStartRef.current = null;
  }

  // Mobile swipe & pinch-to-zoom
  function handleTouchStart(e: React.TouchEvent) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
      touchSwipeRef.current = null;
    } else if (e.touches.length === 1 && zoom === 1) {
      touchSwipeRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (e.touches.length === 2 && pinchDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchDistRef.current;
      pinchDistRef.current = dist;
      setZoom((z) => {
        const next = Math.max(1, Math.min(3.2, Number((z * ratio).toFixed(2))));
        if (next === 1) setPan({ x: 0, y: 0 });
        return next;
      });
    }
  }

  function handleTouchEnd(e: React.TouchEvent) {
    pinchDistRef.current = null;
    if (zoom === 1 && touchSwipeRef.current && e.changedTouches.length === 1) {
      const dx = e.changedTouches[0].clientX - touchSwipeRef.current.x;
      const dy = e.changedTouches[0].clientY - touchSwipeRef.current.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) goToPage(currentPageNum + 1);
        else goToPage(currentPageNum - 1);
      }
    }
    touchSwipeRef.current = null;
  }

  if (!currentPage) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center">
        <p className="text-muted">No pages found for this edition.</p>
      </div>
    );
  }

  const formattedDate = formatIndianDate(editionDate);
  const articleShareUrl = activeArticle
    ? `${siteUrl}/epaper/${editionDate}/page/${activeArticle.pageNumber}/article/${activeArticle.slug}`
    : `${siteUrl}/epaper/${editionDate}/page/${currentPage.pageNumber}`;

  return (
    <div
      ref={stageRef}
      className={`flex flex-col bg-surface/60 ${
        isFullscreen ? "h-screen w-screen overflow-hidden" : "min-h-[82dvh]"
      }`}
    >
      {/* E-Paper Control Bar */}
      <div className="sticky top-0 z-20 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
          {/* Edition info & Page nav */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToPage(currentPageNum - 1)}
              disabled={currentPageNum <= 1}
              aria-label="Previous page"
              className="touch-target inline-flex items-center justify-center rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-40 hover:bg-paper"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline ml-0.5">Prev</span>
            </button>

            <div className="text-xs sm:text-sm font-medium text-ink px-1">
              <span className="font-bold text-crimson">
                Page {currentPage.pageNumber}
              </span>
              <span className="text-muted"> / {pages.length}</span>
              <span className="hidden md:inline text-muted ml-2">
                • {currentPage.sectionLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => goToPage(currentPageNum + 1)}
              disabled={currentPageNum >= pages.length}
              aria-label="Next page"
              className="touch-target inline-flex items-center justify-center rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-40 hover:bg-paper"
            >
              <span className="hidden sm:inline mr-0.5">Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Zoom, Reading Mode & PDF Downloads */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              aria-pressed={showHotspots}
              className={`touch-target rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                showHotspots
                  ? "border-ink bg-ink text-paper"
                  : "border-rule bg-surface text-ink hover:bg-paper"
              }`}
            >
              {showHotspots ? "Hide Highlights" : "Highlight Stories"}
            </button>

            <div className="inline-flex items-center rounded border border-rule bg-surface">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => {
                    const next = Math.max(1, Number((z - 0.35).toFixed(2)));
                    if (next === 1) setPan({ x: 0, y: 0 });
                    return next;
                  })
                }
                aria-label="Zoom out"
                className="touch-target px-2 py-1.5 text-ink hover:bg-paper rounded-l"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="px-1.5 text-[11px] font-semibold tabular-nums text-muted">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(3.2, Number((z + 0.35).toFixed(2))))
                }
                aria-label="Zoom in"
                className="touch-target px-2 py-1.5 text-ink hover:bg-paper"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="touch-target px-2 py-1.5 text-crimson hover:bg-paper rounded-r border-l border-rule"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="touch-target hidden sm:inline-flex items-center justify-center rounded border border-rule bg-surface px-2.5 py-1.5 text-ink hover:bg-paper"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              href={`/epaper/${editionDate}/read`}
              className="touch-target inline-flex items-center gap-1 rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper"
            >
              <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              <span className="hidden md:inline">Reading Mode</span>
            </Link>

            {pagePdfHref && (
              <a
                href={pagePdfHref}
                className="touch-target inline-flex items-center gap-1 rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">Page PDF</span>
              </a>
            )}

            {fullPdfHref && (
              <a
                href={fullPdfHref}
                className="touch-target inline-flex items-center gap-1 rounded bg-ink px-2.5 py-1.5 text-xs font-semibold text-paper hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Full PDF</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Broadsheet Canvas + Sidebar */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-2 py-4 sm:px-4 lg:flex-row">
        {/* Interactive Page Replica */}
        <div className="flex-1 min-w-0 flex flex-col items-center">
          <div className="mb-3 flex w-full max-w-[820px] items-center justify-between text-xs sm:text-sm text-muted px-1">
            <span>
              {formattedDate} ({dayOfWeek}) • {bureau}
            </span>
            <span>
              Click any story to read or clip
            </span>
          </div>

          <div
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`relative w-full max-w-[820px] overflow-hidden rounded border border-rule bg-white shadow-xl ${
              zoom > 1 ? "cursor-grab active:cursor-grabbing touch-none" : "touch-pan-y"
            }`}
          >
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center top",
                transition: isDragging ? "none" : "transform 160ms ease-out",
              }}
              className="relative w-full select-none"
            >
              <picture>
                {currentPage.avifKey && (
                  <source
                    srcSet={mediaUrl(currentPage.avifKey)}
                    type="image/avif"
                  />
                )}
                <source
                  srcSet={mediaUrl(currentPage.fullKey)}
                  type="image/webp"
                />
                <img
                  src={mediaUrl(
                    currentPage.fallbackJpegKey || currentPage.fullKey
                  )}
                  alt={`The Kurnool Herald ${formattedDate} Page ${currentPage.pageNumber} — ${currentPage.sectionLabel}`}
                  width={currentPage.imageWidthPx}
                  height={currentPage.imageHeightPx}
                  fetchPriority={currentPage.pageNumber === 1 ? "high" : undefined}
                  draggable={false}
                  className="block w-full h-auto"
                />
              </picture>

              {/* Clickable Article Regions Overlay */}
              <div
                aria-label="Clickable articles on this page"
                className="absolute inset-0"
              >
                {pageArticles.map((article) =>
                  article.regions.map((reg, rIdx) => {
                    const isHovered = hoveredArticleId === article.id;
                    const isSelected = activeArticle?.id === article.id;
                    return (
                      <button
                        key={`${article.id}-${reg.id}`}
                        type="button"
                        onClick={() => openArticle(article)}
                        onMouseEnter={() => setHoveredArticleId(article.id)}
                        onMouseLeave={() => setHoveredArticleId(null)}
                        onFocus={() => setHoveredArticleId(article.id)}
                        onBlur={() => setHoveredArticleId(null)}
                        aria-label={`Read article: ${article.headline}`}
                        style={{
                          left: `${reg.x * 100}%`,
                          top: `${reg.y * 100}%`,
                          width: `${reg.width * 100}%`,
                          height: `${reg.height * 100}%`,
                        }}
                        className={`group absolute cursor-pointer rounded-[3px] text-left transition-all duration-150 focus-visible:z-20 ${
                          isSelected
                            ? "bg-crimson/15 z-10"
                            : isHovered
                              ? "bg-black/10 z-10"
                              : showHotspots
                                ? "bg-black/[0.06]"
                                : "bg-transparent"
                        }`}
                      >
                        {rIdx === 0 && (isHovered || isSelected) && (
                          <span className="pointer-events-none absolute bottom-2 left-2 right-2 inline-flex max-w-full items-center gap-1.5 rounded-md bg-zinc-900/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
                            <span className="line-clamp-2">{article.headline}</span>
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Page Footer Quote */}
          {currentPage.footerQuote && (
            <p
              className="mt-3 max-w-2xl text-center font-serif text-xs sm:text-sm italic"
              style={{ color: currentPage.footerQuoteColor || "#C8103E" }}
            >
              “{currentPage.footerQuote}”
            </p>
          )}
        </div>

        {/* Thumbnail Strip & Quick Story Index */}
        <aside className="w-full lg:w-76 shrink-0 space-y-6">
          <div className="rounded-xl bg-paper p-4 shadow-sm border border-rule/70">
            <h2 className="font-serif text-base font-bold text-ink">
              Pages in Issue
            </h2>
            <div className="mt-3 grid grid-cols-4 gap-2.5 lg:grid-cols-2">
              {pages.map((p) => {
                const active = p.pageNumber === currentPage.pageNumber;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goToPage(p.pageNumber)}
                    aria-current={active ? "page" : undefined}
                    className={`group flex flex-col overflow-hidden rounded-md border text-left transition ${
                      active
                        ? "border-crimson ring-2 ring-crimson/30"
                        : "border-rule hover:border-ink"
                    }`}
                  >
                    <img
                      src={mediaUrl(p.thumbKey)}
                      alt={`Page ${p.pageNumber}`}
                      loading="lazy"
                      className="w-full h-auto object-cover"
                    />
                    <span
                      className={`px-2 py-1 text-xs font-semibold ${
                        active ? "bg-crimson text-white" : "bg-surface text-ink"
                      }`}
                    >
                      Page {p.pageNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-paper p-4 shadow-sm border border-rule/70">
            <h2 className="font-serif text-base font-bold text-ink border-b border-rule pb-2">
              Stories on Page {currentPage.pageNumber}
            </h2>
            <ul className="mt-2 divide-y divide-rule">
              {pageArticles.map((article) => (
                <li key={article.id} className="py-2.5 first:pt-1 last:pb-0">
                  <button
                    type="button"
                    onClick={() => openArticle(article)}
                    onMouseEnter={() => setHoveredArticleId(article.id)}
                    onMouseLeave={() => setHoveredArticleId(null)}
                    className="w-full text-left group"
                  >
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: article.sectionAccent }}
                    >
                      {article.sectionName}
                    </span>
                    <p className="mt-0.5 font-serif text-base font-bold leading-snug text-ink group-hover:text-crimson">
                      {article.headline}
                    </p>
                    {article.byline && (
                      <p className="text-xs text-muted mt-0.5">
                        {article.byline}
                      </p>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-1 text-sm text-muted space-y-1.5">
            <p className="text-xs font-semibold text-muted">RNI: {rniNumber}</p>
            <p>
              <a
                href={epubUrl(editionDate)}
                download={`kurnool-herald-${editionDate}.epub`}
                className="font-semibold text-crimson hover:underline"
              >
                Download Edition as .epub →
              </a>
            </p>
          </div>
        </aside>
      </div>

      {/* Accessible Native <dialog> Pop-Up for Selected Article */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="epaper-article-dialog-title"
        className="herald-dialog m-auto w-[min(96vw,880px)] max-h-[92dvh] rounded-xl border border-rule bg-paper p-0 text-ink shadow-2xl phone:m-0 phone:h-dvh phone:max-h-none phone:w-full phone:max-w-none phone:rounded-none phone:border-0"
      >
        {activeArticle && (
          <>
            {/* Dialog Header */}
            <div className="flex items-start justify-between gap-3 border-b border-rule bg-surface/80 px-4 py-3 sm:px-6 phone:py-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs phone:gap-x-1.5 phone:gap-y-0.5">
                  <span
                    className="rounded px-2 py-0.5 font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: activeArticle.sectionAccent }}
                  >
                    {activeArticle.sectionName}
                  </span>
                  <span className="text-muted">
                    {formattedDate} • Page {activeArticle.pageNumber}
                  </span>
                  {activeArticle.byline && (
                    <span className="font-medium text-ink">
                      • {activeArticle.byline}
                    </span>
                  )}
                </div>
                <h1
                  id="epaper-article-dialog-title"
                  className="mt-1.5 font-serif text-lg sm:text-2xl font-bold leading-tight text-ink phone:mt-1 phone:line-clamp-3 phone:text-base phone:leading-snug"
                >
                  {activeArticle.headline}
                </h1>
              </div>

              <button
                type="button"
                onClick={closeArticle}
                aria-label="Close article dialog"
                className="touch-target shrink-0 rounded-md border border-rule bg-paper p-2 text-ink hover:bg-surface"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Clip / Text Mode Toggle & Edition Article Nav */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper px-4 py-2 sm:px-6 phone:flex-nowrap phone:py-1.5">
              <div
                role="tablist"
                aria-label="Article view mode"
                className="inline-flex rounded-md border border-rule bg-surface p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalTab === "clip"}
                  onClick={() => setModalTab("clip")}
                  className={`touch-target inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition ${
                    modalTab === "clip"
                      ? "bg-ink text-paper shadow-sm"
                      : "bg-paper text-ink hover:bg-surface"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clip</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalTab === "text"}
                  onClick={() => setModalTab("text")}
                  className={`touch-target inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition ${
                    modalTab === "text"
                      ? "bg-ink text-paper shadow-sm"
                      : "bg-paper text-ink hover:bg-surface"
                  }`}
                >
                  <Type className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Text</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigateArticle(-1)}
                  disabled={activeArticleIndex <= 0}
                  aria-label="Previous story"
                  className="touch-target inline-flex items-center justify-center gap-1 rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-40 hover:bg-paper"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="phone:hidden">Prev Story</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateArticle(1)}
                  disabled={activeArticleIndex >= articles.length - 1}
                  aria-label="Next story"
                  className="touch-target inline-flex items-center justify-center gap-1 rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-40 hover:bg-paper"
                >
                  <span className="phone:hidden">Next Story</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <Link
                  href={`/article/${editionDate}/${activeArticle.slug}`}
                  aria-label="Open article page"
                  className="touch-target inline-flex items-center justify-center gap-1 rounded border border-rule bg-surface px-2.5 py-1.5 text-xs font-medium text-crimson hover:bg-paper"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="phone:hidden">Article Page</span>
                </Link>
              </div>
            </div>

            {/* Scrollable Body — basis auto (not flex-1's 0%) so it keeps its height
                in an auto-height dialog; keyed so each story starts at the top */}
            <div
              key={`${activeArticle.slug}-${modalTab}`}
              className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 phone:px-3 phone:py-3"
            >
              {modalTab === "clip" ? (
                <div className="flex flex-col items-center phone:block">
                  <img
                    key={`${editionDate}-${activeArticle.slug}`}
                    src={clippingJpgUrl(editionDate, activeArticle.slug)}
                    alt={`Newspaper clipping for ${activeArticle.headline}`}
                    className="max-w-full h-auto rounded-lg border border-rule shadow-md bg-white phone:mx-auto phone:block phone:rounded-md phone:shadow-sm"
                  />
                </div>
              ) : (
                <article className="article-prose mx-auto max-w-[65ch] space-y-4 py-2 font-serif text-base sm:text-lg leading-relaxed text-ink">
                  <ArticlePhotoGallery
                    imageKeys={activeArticle.imageKeys}
                    headline={activeArticle.headline}
                    compact
                  />
                  {activeArticle.body
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((para, idx) => (
                      <p
                        key={idx}
                        className={idx === 0 ? "herald-dropcap" : undefined}
                      >
                        {para}
                      </p>
                    ))}
                </article>
              )}

              {/* Phones: social icons sit after the story so the footer stays one row */}
              <div className="mt-4 hidden justify-center border-t border-rule pt-3 phone:flex">
                <ShareToolbar
                  editionDate={editionDate}
                  slug={activeArticle.slug}
                  headline={activeArticle.headline}
                  shareUrl={articleShareUrl}
                  parts="social"
                />
              </div>
            </div>

            {/* Footer Download & Share Toolbar */}
            <div className="border-t border-rule bg-surface/80 px-4 py-3 sm:px-6 phone:py-2">
              <div className="phone:hidden">
                <ShareToolbar
                  editionDate={editionDate}
                  slug={activeArticle.slug}
                  headline={activeArticle.headline}
                  shareUrl={articleShareUrl}
                />
              </div>
              <div className="hidden phone:block">
                <ShareToolbar
                  editionDate={editionDate}
                  slug={activeArticle.slug}
                  headline={activeArticle.headline}
                  shareUrl={articleShareUrl}
                  compact
                  parts="primary"
                />
              </div>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
