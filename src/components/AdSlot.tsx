interface AdSlotProps {
  slotName: string;
  className?: string;
}

/**
 * Cleanly isolated optional sponsorship hook.
 * Disabled by default so the publication remains uncluttered unless explicitly enabled.
 */
export function AdSlot({ slotName, className = "" }: AdSlotProps) {
  if (process.env.NEXT_PUBLIC_ENABLE_ADS !== "true") {
    return null;
  }

  return (
    <aside
      aria-label={`Sponsorship: ${slotName}`}
      data-ad-slot={slotName}
      className={`border-y border-rule py-4 text-center text-sm text-muted ${className}`}
    >
      <span className="block text-xs font-medium uppercase tracking-widest text-muted">
        Sponsored
      </span>
      <p className="mt-1">
        Partner with The Kurnool Herald.{" "}
        <a href="/advertise" className="font-semibold text-crimson hover:underline">
          Advertise with us
        </a>
      </p>
    </aside>
  );
}
