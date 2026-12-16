import React from "react";
import { mediaUrl } from "@/lib/urls";

interface ArticlePhotoGalleryProps {
  imageKeys: string[];
  headline: string;
  caption?: string;
  priority?: boolean;
  compact?: boolean;
}

/**
 * Renders one or more extracted print photos cleanly — single hero figure for
 * 1 photo, a balanced 2-column grid for 2/4 photos, or lead + grid for 3/5+.
 */
export function ArticlePhotoGallery({
  imageKeys,
  headline,
  caption,
  priority = false,
  compact = false,
}: ArticlePhotoGalleryProps) {
  if (imageKeys.length === 0) return null;

  if (imageKeys.length === 1) {
    return (
      <figure className="mt-6 overflow-hidden rounded-lg border border-rule bg-surface">
        <img
          src={mediaUrl(imageKeys[0])}
          alt={headline}
          fetchPriority={priority ? "high" : undefined}
          className={`w-full object-cover ${compact ? "max-h-[340px]" : "max-h-[480px]"}`}
        />
        {caption && (
          <figcaption className="px-4 py-2 text-xs text-muted">{caption}</figcaption>
        )}
      </figure>
    );
  }

  const hasOddHero = imageKeys.length === 3 || imageKeys.length >= 5;
  const heroKey = hasOddHero ? imageKeys[0] : null;
  const gridKeys = hasOddHero ? imageKeys.slice(1) : imageKeys;

  return (
    <figure className="mt-6 overflow-hidden rounded-lg border border-rule bg-surface p-2 sm:p-3 space-y-2.5">
      {heroKey && (
        <div className="overflow-hidden rounded border border-rule/70 bg-paper">
          <img
            src={mediaUrl(heroKey)}
            alt={`${headline} — photo 1`}
            fetchPriority={priority ? "high" : undefined}
            className={`w-full object-cover ${compact ? "max-h-[300px]" : "max-h-[420px]"}`}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {gridKeys.map((key, idx) => {
          const photoNum = heroKey ? idx + 2 : idx + 1;
          return (
            <div
              key={key}
              className="overflow-hidden rounded border border-rule/70 bg-paper"
            >
              <img
                src={mediaUrl(key)}
                alt={`${headline} — photo ${photoNum}`}
                fetchPriority={priority && idx === 0 && !heroKey ? "high" : undefined}
                loading={priority && idx === 0 ? undefined : "lazy"}
                className={`w-full object-cover ${
                  compact ? "h-48 sm:h-52" : "h-56 sm:h-64"
                }`}
              />
            </div>
          );
        })}
      </div>

      {caption && (
        <figcaption className="px-1 pt-0.5 text-xs text-muted">
          {caption} ({imageKeys.length} photos)
        </figcaption>
      )}
    </figure>
  );
}
