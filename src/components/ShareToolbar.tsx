"use client";

import { Check, Download, FileText, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { clippingJpgUrl, clippingPdfUrl } from "@/lib/urls";

interface ShareToolbarProps {
  /** Print edition date. Left out for web-only stories, which have no clipping. */
  editionDate?: string;
  slug: string;
  headline: string;
  shareUrl: string;
  compact?: boolean;
  /** Render only the download/share buttons, only the social icons, or both. */
  parts?: "all" | "primary" | "social";
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.07c-.24.68-1.39 1.3-1.93 1.38-.5.07-1.13.1-1.83-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
    </svg>
  );
}

export function ShareToolbar({
  editionDate,
  slug,
  headline,
  shareUrl,
  compact = false,
  parts = "all",
}: ShareToolbarProps) {
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [sharingImage, setSharingImage] = useState(false);

  const clippingImgUrl = editionDate ? clippingJpgUrl(editionDate, slug) : null;
  const pdfUrl = editionDate ? clippingPdfUrl(editionDate, slug) : null;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${headline} — The Kurnool Herald`);

  async function handleNativeShare() {
    setSharingImage(true);
    setStatusMsg("");
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          const resp = clippingImgUrl ? await fetch(clippingImgUrl) : null;
          if (resp?.ok) {
            const blob = await resp.blob();
            const file = new File(
              [blob],
              `kurnool-herald-${editionDate}-${slug}.jpg`,
              { type: "image/jpeg" }
            );
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: headline,
                text: `${headline} — The Kurnool Herald`,
                url: shareUrl,
                files: [file],
              });
              setStatusMsg("Shared clipping image");
              return;
            }
          }
        } catch {
          // Fallback to URL share
        }

        await navigator.share({
          title: headline,
          text: `${headline} — The Kurnool Herald`,
          url: shareUrl,
        });
        setStatusMsg("Shared link");
      } else {
        await handleCopyLink();
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        await handleCopyLink();
      }
    } finally {
      setSharingImage(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatusMsg("Copied!");
      setTimeout(() => setStatusMsg(""), 2500);
    } catch {
      setStatusMsg("Copy failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Primary Download & Native Share */}
      {parts !== "social" && (
      <div className="flex flex-wrap items-center gap-2">
        {clippingImgUrl && (
          <a
            href={clippingImgUrl}
            download={`kurnool-herald-${editionDate}-${slug}.jpg`}
            className="touch-target inline-flex items-center gap-2 rounded-full bg-crimson px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Clipping</span>
          </a>
        )}

        {!compact && pdfUrl && (
          <a
            href={pdfUrl}
            download={`kurnool-herald-${editionDate}-${slug}.pdf`}
            className="touch-target inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-surface"
          >
            <FileText className="h-4 w-4 text-ink" aria-hidden="true" />
            <span>PDF</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleNativeShare}
          disabled={sharingImage}
          className="touch-target inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:opacity-90 disabled:opacity-60"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{sharingImage ? "Preparing…" : "Share"}</span>
        </button>

        {parts === "primary" && (
          <span aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {statusMsg}
          </span>
        )}
      </div>
      )}

      {/* Consistent Brand-Colored Icon-Only Social Share Buttons */}
      {parts !== "primary" && (
      <div className="flex items-center gap-2">
        <a
          href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          title="Share on WhatsApp"
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition hover:brightness-95"
        >
          <WhatsAppIcon />
        </a>

        <a
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Telegram"
          title="Share on Telegram"
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#229ED9] text-white shadow-sm transition hover:brightness-95"
        >
          <TelegramIcon />
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          title="Share on X"
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#18181B] text-white shadow-sm transition hover:opacity-85 dark:bg-[#27272A]"
        >
          <XIcon />
        </a>

        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          title="Share on Facebook"
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-sm transition hover:brightness-95"
        >
          <FacebookIcon />
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Copy article link"
          title="Copy link"
          className={`touch-target inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
            statusMsg === "Copied!"
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-rule bg-surface text-ink hover:bg-paper"
          }`}
        >
          {statusMsg === "Copied!" ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Link2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <span aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {statusMsg}
        </span>
      </div>
      )}
    </div>
  );
}
