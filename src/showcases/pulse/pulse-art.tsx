/**
 * Gallery art for PULSE: a raw poster with an acid ground, hard offset blocks
 * and clipped capitals. Inline styles and SVG only; no stylesheet import.
 */
export function PulseHeroArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="300" fill="#d7ff1f" />
      <g transform="rotate(-6 200 150)">
        <rect x="-20" y="196" width="460" height="46" fill="#0a0a0a" />
        <text
          x="0"
          y="228"
          fill="#d7ff1f"
          fontFamily="Impact, 'Arial Narrow', sans-serif"
          fontSize="26"
          letterSpacing="3"
        >
          NO FILTER ✦ 3 DAYS ✦ 3 STAGES ✦ NO FILTER ✦ 3 DAYS ✦ 3 STAGES ✦
        </text>
      </g>
      <rect x="46" y="40" width="250" height="132" fill="#ff2e93" />
      <rect
        x="36"
        y="30"
        width="250"
        height="132"
        fill="#f4f4ee"
        stroke="#0a0a0a"
        strokeWidth="6"
      />
      <text
        x="48"
        y="140"
        fill="#0a0a0a"
        fontFamily="Impact, 'Arial Narrow', sans-serif"
        fontSize="124"
        textLength="228"
        lengthAdjust="spacingAndGlyphs"
      >
        PULSE
      </text>
      <circle
        cx="322"
        cy="84"
        r="44"
        fill="#2b3bff"
        stroke="#0a0a0a"
        strokeWidth="6"
      />
      <path
        d="M290 84h14l8-22 12 44 10-28 6 6h14"
        fill="none"
        stroke="#f4f4ee"
        strokeWidth="6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x="296" y="252" width="84" height="26" fill="#0a0a0a" />
      <rect
        x="20"
        y="254"
        width="48"
        height="24"
        fill="#ff2e93"
        stroke="#0a0a0a"
        strokeWidth="4"
      />
      <rect
        x="74"
        y="254"
        width="48"
        height="24"
        fill="#2b3bff"
        stroke="#0a0a0a"
        strokeWidth="4"
      />
      <rect
        x="128"
        y="254"
        width="48"
        height="24"
        fill="#f4f4ee"
        stroke="#0a0a0a"
        strokeWidth="4"
      />
    </svg>
  );
}
