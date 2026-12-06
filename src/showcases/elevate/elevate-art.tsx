import type { ElevateArea } from "./elevate-content";

/**
 * Original SVG art for ELEVATE: flat stickers in paper, ink, lilac, lime and
 * coral. It imports no stylesheet so the gallery can reuse it. Floating pieces
 * carry `data-float` so the showcase can animate them.
 */
const PAPER = "#FFF8EC";
const INK = "#1B1B2F";
const LILAC = "#B8A1FF";
const LIME = "#D6F36B";
const CORAL = "#FF7A59";

type ArtProps = { className?: string };

function Star({
  x,
  y,
  r,
  fill,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
}) {
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = (index / 16) * Math.PI * 2 - Math.PI / 2;
    const radius = index % 2 === 0 ? r : r * 0.62;
    return `${(x + Math.cos(angle) * radius).toFixed(1)},${(y + Math.sin(angle) * radius).toFixed(1)}`;
  });
  return (
    <polygon
      points={points.join(" ")}
      fill={fill}
      stroke={INK}
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

/** Course illustration, one composition per area. */
export function ElevateCourseArt({
  area,
  className,
}: ArtProps & { area: ElevateArea }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 150"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      {area === "design" ? (
        <>
          <rect width="240" height="150" fill={LILAC} />
          <circle
            cx="86"
            cy="78"
            r="44"
            fill={CORAL}
            stroke={INK}
            strokeWidth="3"
          />
          <rect
            x="104"
            y="40"
            width="80"
            height="80"
            rx="8"
            fill={LIME}
            stroke={INK}
            strokeWidth="3"
            transform="rotate(10 144 80)"
          />
          <path
            d="M150 128l36-64 36 64z"
            fill={PAPER}
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {area === "code" ? (
        <>
          <rect width="240" height="150" fill={LIME} />
          <rect x="30" y="28" width="180" height="96" rx="10" fill={INK} />
          <circle cx="48" cy="44" r="5" fill={CORAL} />
          <circle cx="64" cy="44" r="5" fill={LIME} />
          <circle cx="80" cy="44" r="5" fill={LILAC} />
          <path
            d="M70 76l-18 16 18 16M170 76l18 16-18 16"
            stroke={LIME}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M132 70l-24 44"
            stroke={CORAL}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      ) : null}
      {area === "data" ? (
        <>
          <rect width="240" height="150" fill={CORAL} />
          <g stroke={INK} strokeWidth="3">
            <rect x="34" y="82" width="34" height="52" fill={PAPER} />
            <rect x="82" y="50" width="34" height="84" fill={LILAC} />
            <rect x="130" y="68" width="34" height="66" fill={LIME} />
            <rect x="178" y="30" width="34" height="104" fill={PAPER} />
          </g>
          <path
            d="M28 70L98 38l48 22 70-40"
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {area === "writing" ? (
        <>
          <rect width="240" height="150" fill={PAPER} />
          <path
            d="M40 28h120a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H92l-26 22V94H40a14 14 0 0 1-14-14V42a14 14 0 0 1 14-14z"
            fill={LILAC}
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M46 52h104M46 68h72"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M150 112h50a12 12 0 0 1 12 12v0a12 12 0 0 1-12 12h-14l-18 12v-12h-18a12 12 0 0 1-12-12v0a12 12 0 0 1 12-12z"
            fill={LIME}
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
            transform="translate(-6 -16)"
          />
        </>
      ) : null}
      <rect
        x="1.5"
        y="1.5"
        width="237"
        height="147"
        stroke={INK}
        strokeWidth="3"
      />
    </svg>
  );
}

/** Hero sticker collage, also used as the gallery thumbnail. */
export function ElevateHeroArt({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 300"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="300" fill={PAPER} />
      <circle
        data-float
        cx="320"
        cy="70"
        r="62"
        fill={LILAC}
        stroke={INK}
        strokeWidth="4"
      />
      <g transform="rotate(-8 120 150)">
        <rect
          x="46"
          y="86"
          width="190"
          height="130"
          rx="14"
          fill={LIME}
          stroke={INK}
          strokeWidth="4"
        />
        <rect
          x="64"
          y="104"
          width="154"
          height="50"
          rx="8"
          fill={PAPER}
          stroke={INK}
          strokeWidth="3"
        />
        <path
          d="M76 128h90M76 140h56"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect
          x="64"
          y="168"
          width="154"
          height="14"
          rx="7"
          fill={PAPER}
          stroke={INK}
          strokeWidth="3"
        />
        <rect
          x="64"
          y="168"
          width="96"
          height="14"
          rx="7"
          fill={CORAL}
          stroke={INK}
          strokeWidth="3"
        />
      </g>
      <g data-float>
        <Star x={300} y={196} r={52} fill={CORAL} />
      </g>
      <path
        data-float
        d="M30 40q20-26 40 0t40 0"
        stroke={INK}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M250 262l40-28 40 28"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="124"
        y="262"
        fill={INK}
        fontFamily="sans-serif"
        fontWeight="800"
        fontSize="34"
        letterSpacing="2"
        textAnchor="middle"
      >
        ELEVATE
      </text>
    </svg>
  );
}

/** A loose star used as a decorative sticker in the showcase. */
export function ElevateStar({
  className,
  fill,
}: ArtProps & { fill: "coral" | "lime" | "lilac" }) {
  const color = fill === "coral" ? CORAL : fill === "lime" ? LIME : LILAC;
  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <Star x={60} y={60} r={54} fill={color} />
    </svg>
  );
}

/** Squiggle underline sticker. */
export function ElevateSquiggle({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 30"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 15q19-20 38 0t38 0 38 0 38 0"
        stroke={INK}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
