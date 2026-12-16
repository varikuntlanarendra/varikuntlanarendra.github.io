import React from "react";

interface MastheadSvgProps {
  compact?: boolean;
  className?: string;
}

/**
 * High-craft architectural vector emblem of Kurnool's historic Konda Reddy Buruju
 * (circular Deccan stone bastion, stepped rampart, machicolation buttresses, and
 * watchtower turret) with an ink-draw + stone-reveal intro animation.
 */
export function KondaReddyBurujuEmblem({
  compact = false,
  animated = true,
  className = "",
}: {
  compact?: boolean;
  animated?: boolean;
  className?: string;
}) {
  const uid = React.useId().replace(/:/g, "");
  const gradSandstone = `${uid}-sandstone`;
  const gradParapet = `${uid}-parapet`;
  const gradRampart = `${uid}-rampart`;
  const gradTower = `${uid}-tower`;
  const gradHalo = `${uid}-halo`;
  const animRoot = !compact && animated ? "tkh-buruju-animated" : "tkh-buruju-static";

  return (
    <svg
      viewBox="0 0 212 152"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${animRoot} ${className} select-none overflow-visible`}
    >
      <defs>
        {/* Cylindrical Deccan sandstone lighting */}
        <linearGradient id={gradSandstone} x1="18" y1="60" x2="164" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4D2B7" />
          <stop offset="32%" stopColor="#C8B08E" />
          <stop offset="72%" stopColor="#9E8264" />
          <stop offset="100%" stopColor="#6D5742" />
        </linearGradient>

        {/* Subtle sunlit parapet band */}
        <linearGradient id={gradParapet} x1="28" y1="54" x2="156" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECDDC4" />
          <stop offset="50%" stopColor="#CEB796" />
          <stop offset="100%" stopColor="#856C52" />
        </linearGradient>

        {/* Right outer stepped rampart */}
        <linearGradient id={gradRampart} x1="158" y1="96" x2="192" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#AD9173" />
          <stop offset="100%" stopColor="#6B5540" />
        </linearGradient>

        {/* Slender watchtower column */}
        <linearGradient id={gradTower} x1="73" y1="26" x2="87" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EFE0C6" />
          <stop offset="55%" stopColor="#CBB390" />
          <stop offset="100%" stopColor="#8C7156" />
        </linearGradient>

        {/* Subtle crimson horizon glow behind watchtower */}
        <radialGradient id={gradHalo} cx="80" cy="54" r="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ED164D" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#ED164D" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ED164D" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Layer 1: Subtle Heraldic Sun-Crest Arch behind the Bastion */}
      <g className="tkh-buruju-crest">
        <circle cx="80" cy="56" r="46" fill={`url(#${gradHalo})`} />
        <path
          d="M 40 60 A 44 44 0 0 1 124 60"
          stroke="var(--brand-crimson)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeDasharray="3 4"
          opacity="0.72"
        />
        <path
          d="M 52 58 A 32 32 0 0 1 112 58"
          stroke="var(--brand-crimson)"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>

      {/* Layer 2: Watchtower Minaret & Herald Pennant */}
      <g className="tkh-buruju-spire">
        {/* Tower Shaft */}
        <path
          d="M 74.5 61 L 76.5 29 L 83.5 29 L 85.5 61 Z"
          fill={`url(#${gradTower})`}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Vertical shaft highlight */}
        <path d="M 78.2 31 L 77.6 58" stroke="#FAF2E4" strokeWidth="1" opacity="0.55" />
        {/* Tiered Cornice Collar */}
        <path
          d="M 72.5 29 H 87.5 L 86 25.5 H 74 Z"
          fill="#DECAB0"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Dome Cupola */}
        <path
          d="M 74.5 25.5 C 74.5 20.5 77 18.5 80 18.5 C 83 18.5 85.5 20.5 85.5 25.5 Z"
          fill="#C5AC89"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        {/* Spire Finial & Subtle Crimson Pennant */}
        <path
          d="M 80 18.5 V 9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="80" cy="8.5" r="1.4" fill="var(--brand-crimson)" />
        <path
          className="tkh-pennant-wave"
          d="M 80.5 9.8 Q 88 8.2 94.5 11.2 Q 87.5 13.8 80.5 13.4 Z"
          fill="var(--brand-crimson)"
        />
      </g>

      {/* Layer 3: Right Stepped Outer Rampart Wing (Konda Reddy Fort terrace) */}
      <g className="tkh-buruju-fill">
        <path
          d="M 157 96 L 185 101 L 192 126 Q 175 129 159 127 Z"
          fill={`url(#${gradRampart})`}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Rampart stone step courses */}
        <path d="M 161 108 Q 174 109.5 187 110" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M 160 117 Q 175 118.5 189 118.5" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.45" />
        {/* Top terrace step parapet */}
        <path d="M 160 96.5 H 167 V 99 H 174 V 100.5 H 184" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Layer 4: Semicircular Main Bastion Drum (Fills + Cylindrical Ashlar Courses) */}
      <g className="tkh-buruju-fill">
        {/* Main Drum Body */}
        <path
          d="M 22 126 L 30 68 Q 92 52 154 68 L 162 126 Q 92 136 22 126 Z"
          fill={`url(#${gradSandstone})`}
        />

        {/* Upper Corbelled Parapet Collar */}
        <path
          d="M 30 68 Q 92 52 154 68 L 155 76 Q 92 61 29 76 Z"
          fill={`url(#${gradParapet})`}
        />

        {/* 7 Closed Crenellated Merlons along curved skyline */}
        <path
          d="M 32 67.5 V 61.5 H 42 V 66 Z
             M 49 64.5 V 58.2 H 60 V 62.8 Z
             M 67 61.8 V 55.6 H 79 V 60.6 Z
             M 86 60.4 V 54.4 H 98 V 60.4 Z
             M 105 60.8 V 55.6 H 117 V 62 Z
             M 124 62.8 V 58.2 H 135 V 64.6 Z
             M 142 65.8 V 61.5 H 152 V 67.5 Z"
          fill="#DECBB0"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />

        {/* 4 Signature Projecting Stone Machicolation Buttresses + Embrasures */}
        {[
          { x: 46, y: 69 },
          { x: 74, y: 65.5 },
          { x: 108, y: 65.5 },
          { x: 134, y: 69 },
        ].map(({ x, y }) => (
          <g key={x}>
            <rect
              x={x - 3.2}
              y={y}
              width="6.4"
              height="15"
              rx="0.8"
              fill="#8B7056"
              stroke="currentColor"
              strokeWidth="1.15"
            />
            <rect x={x - 1.6} y={y + 8.5} width="3.2" height="4.2" rx="0.5" fill="#18181B" opacity="0.85" />
          </g>
        ))}

        {/* Arrow Slits between Buttress Piers */}
        {[
          { x: 37, y: 74 },
          { x: 60, y: 71 },
          { x: 91, y: 70 },
          { x: 121, y: 71.5 },
          { x: 145, y: 74.5 },
        ].map(({ x, y }) => (
          <rect
            key={x}
            x={x - 1}
            y={y}
            width="2"
            height="7.5"
            rx="0.6"
            fill="#18181B"
            opacity="0.78"
          />
        ))}

        {/* Curved Cylindrical Masonry Stone Courses */}
        <path d="M 27 86 Q 92 74 157 86" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.42" />
        <path d="M 25 100 Q 92 89 159 100" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.42" />
        <path d="M 23.5 114 Q 92 104 160.5 114" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.42" />

        {/* Subtle Ashlar Block Mortar Ticks */}
        <path
          d="M 52 83 V 95 M 84 79 V 91 M 116 80 V 92 M 142 84 V 96
             M 38 97 V 109 M 68 93 V 105 M 102 92 V 104 M 131 95 V 107
             M 52 110 V 124 M 88 106 V 120 M 120 108 V 122 M 145 112 V 125"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeOpacity="0.28"
        />

        {/* Grounded Bastion Portal Arch */}
        <path
          d="M 83 129 V 117 A 6 6 0 0 1 95 117 V 129 Z"
          fill="#27201B"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </g>

      {/* Layer 5: Architectural Ink Contour (Animated Stroke Draw-In) */}
      <g className="tkh-buruju-ink">
        <path
          className="tkh-draw-drum"
          d="M 22 126 L 30 68 Q 92 52 154 68 L 162 126 Q 92 136 22 126 Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          className="tkh-draw-details"
          d="M 29 76 Q 92 61 155 76"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Ground Anchor Horizon Line */}
        <path
          className="tkh-draw-ground"
          d="M 8 128 Q 92 137 202 128"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Renders the original Kurnool Herald broadsheet masthead photo (Old English Text MT
 * lettering + authentic Konda Reddy Buruju photograph) flanked by the two traditional
 * print header side portraits in light and dark variants.
 */
export function MastheadWordmark({ compact = false, className = "" }: MastheadSvgProps) {
  const logoSizeClass = compact
    ? "h-7 sm:h-8 w-auto object-contain"
    : "h-9 sm:h-16 md:h-20 lg:h-24 w-auto object-contain";
  const sideSizeClass = compact
    ? "h-8 sm:h-9 w-auto object-contain shrink-0"
    : "h-11 sm:h-20 md:h-24 lg:h-28 w-auto object-contain shrink-0";

  return (
    <span
      className={`inline-flex items-center justify-center ${
        compact ? "gap-2" : "gap-2 sm:gap-4 md:gap-6"
      } ${className}`}
      aria-label="The Kurnool Herald — an English Daily"
    >
      <img
        src="/images/masthead-side-left.png"
        alt=""
        width={219}
        height={280}
        className={sideSizeClass}
      />
      <img
        src="/images/masthead-light.png"
        alt="The Kurnool Herald — an English Daily"
        width={1500}
        height={260}
        className={`masthead-img-light ${logoSizeClass}`}
      />
      <img
        src="/images/masthead-dark.png"
        alt="The Kurnool Herald — an English Daily"
        width={1500}
        height={260}
        className={`masthead-img-dark ${logoSizeClass}`}
      />
      <img
        src="/images/masthead-side-right.png"
        alt=""
        width={220}
        height={280}
        className={sideSizeClass}
      />
    </span>
  );
}
