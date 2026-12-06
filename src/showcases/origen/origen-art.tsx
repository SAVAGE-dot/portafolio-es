import { useId } from "react";
import {
  origenBaseColor,
  origenFoamColor,
  origenSizeSpec,
  type OrigenCustomDrink,
} from "./origen-content";

/**
 * Original SVG art for ORIGEN. It imports no stylesheet so the gallery can
 * reuse it. Steam wisps carry `data-steam` and the badge ring `data-spin` so
 * the showcase can animate them.
 */
const CREAM = "#F3E6C9";
const ESPRESSO = "#2B1A12";
const BRICK = "#B8432A";
const MUSTARD = "#E0A93B";
const TEAL = "#2F6F66";

type ArtProps = { className?: string };

function rays(count: number, inner: number, outer: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const spread = (Math.PI * 2) / count / 2.6;
    const point = (radius: number, offset: number) => {
      const x = 200 + Math.cos(angle + offset) * radius;
      const y = 150 + Math.sin(angle + offset) * radius;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    };
    return `${point(inner, -spread)} ${point(outer, -spread)} ${point(outer, spread)} ${point(inner, spread)}`;
  });
}

const sunburst = rays(24, 20, 340);

type CupProps = {
  className?: string;
  drink?: Pick<OrigenCustomDrink, "base" | "milk" | "size" | "temp" | "extras">;
};

/** The mug used on the hero and in the drink builder. */
export function OrigenCup({ className, drink }: CupProps) {
  const base = drink?.base ?? "flatwhite";
  const milk = drink?.milk ?? "oat";
  const size = drink?.size ?? "m";
  const iced = drink?.temp === "iced";
  const extras = drink?.extras ?? [];
  const scale = origenSizeSpec[size].scale;
  const liquid = origenBaseColor[base];
  const foam = origenFoamColor[milk];

  return (
    <svg
      className={className}
      viewBox="0 0 260 270"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx="128"
        cy="246"
        rx="86"
        ry="9"
        fill={ESPRESSO}
        opacity="0.18"
      />
      <ellipse cx="128" cy="236" rx="96" ry="12" fill={MUSTARD} />
      <ellipse
        cx="128"
        cy="233"
        rx="96"
        ry="12"
        fill={CREAM}
        stroke={ESPRESSO}
        strokeWidth="3"
      />
      <g
        transform={`translate(128 232) scale(1 ${scale}) translate(-128 -232)`}
      >
        <path
          d="M180 150c34-6 46 6 42 24-4 20-30 30-52 28"
          stroke={ESPRESSO}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M180 150c34-6 46 6 42 24-4 20-30 30-52 28"
          stroke={BRICK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M60 100h136v78c0 42-30 56-68 56s-68-14-68-56z"
          fill={TEAL}
          stroke={ESPRESSO}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M60 150h136" stroke={CREAM} strokeWidth="5" opacity="0.8" />
        <path d="M60 164h136" stroke={MUSTARD} strokeWidth="3" />
        <ellipse
          cx="128"
          cy="100"
          rx="68"
          ry="13"
          fill={CREAM}
          stroke={ESPRESSO}
          strokeWidth="4"
        />
        <ellipse cx="128" cy="101" rx="58" ry="9.5" fill={liquid} />
        {milk !== "none" ? (
          <ellipse cx="128" cy="100" rx="46" ry="7" fill={foam} />
        ) : null}
        {extras.includes("shot") ? (
          <ellipse
            cx="128"
            cy="101"
            rx="58"
            ry="9.5"
            stroke={ESPRESSO}
            strokeWidth="3"
          />
        ) : null}
        {extras.includes("caramel") ? (
          <path
            d="M96 100c10-5 16 5 26 0s16 4 30-1"
            stroke={MUSTARD}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : null}
        {extras.includes("cinnamon")
          ? [104, 118, 132, 146, 124, 140].map((x, index) => (
              <circle
                key={x + index}
                cx={x}
                cy={97 + (index % 3) * 3}
                r="1.6"
                fill="#7A3E1F"
              />
            ))
          : null}
        {extras.includes("vanilla")
          ? [110, 128, 148].map((x) => (
              <rect
                key={x}
                x={x}
                y="99"
                width="5"
                height="1.8"
                rx="0.9"
                fill={ESPRESSO}
                opacity="0.7"
              />
            ))
          : null}
        {iced
          ? [
              [100, 88],
              [124, 84],
              [148, 90],
            ].map(([x, y]) => (
              <rect
                key={x}
                x={x}
                y={y}
                width="22"
                height="22"
                rx="5"
                fill="#FFFFFF"
                fillOpacity="0.5"
                stroke="#FFFFFF"
                strokeOpacity="0.8"
                strokeWidth="2"
                transform={`rotate(${x % 3 === 0 ? 12 : -10} ${x + 11} ${y + 11})`}
              />
            ))
          : null}
      </g>
      {!iced ? (
        <g
          stroke={ESPRESSO}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.55"
        >
          <path data-steam d="M100 66c-12-12 12-20 0-34" />
          <path data-steam d="M130 62c-12-12 12-20 0-36" />
          <path data-steam d="M160 66c-12-12 12-20 0-34" />
        </g>
      ) : null}
    </svg>
  );
}

/** Round ribbon of words that turns slowly. The text path ids stay unique. */
export function OrigenBadge({
  className,
  words,
}: ArtProps & { words: string }) {
  const id = `badge-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path id={id} d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" />
      </defs>
      <circle
        cx="100"
        cy="100"
        r="96"
        fill={MUSTARD}
        stroke={ESPRESSO}
        strokeWidth="3"
      />
      <circle
        cx="100"
        cy="100"
        r="52"
        fill={CREAM}
        stroke={ESPRESSO}
        strokeWidth="3"
      />
      <g data-spin>
        <text
          fill={ESPRESSO}
          fontSize="15"
          fontWeight="700"
          letterSpacing="4.2"
        >
          <textPath href={`#${id}`}>{words}</textPath>
        </text>
      </g>
      <path
        d="M78 108h44v8c0 12-9 20-22 20s-22-8-22-20zM122 112h6c6 0 8 8 2 10l-8 2"
        fill={BRICK}
        stroke={ESPRESSO}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M92 94c-6-6 6-10 0-16M106 94c-6-6 6-10 0-16"
        stroke={ESPRESSO}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/** Gallery thumbnail: sunburst, awning and mug. */
export function OrigenHeroArt({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 300"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="300" fill={CREAM} />
      <g fill={MUSTARD} opacity="0.55">
        {sunburst.map((points) => (
          <polygon key={points} points={points} />
        ))}
      </g>
      {Array.from({ length: 10 }, (_, index) => (
        <path
          key={index}
          d={`M${index * 40} 0h40v26a20 20 0 0 1-40 0z`}
          fill={index % 2 === 0 ? BRICK : CREAM}
          stroke={ESPRESSO}
          strokeWidth="2.5"
        />
      ))}
      <circle cx="200" cy="160" r="96" fill={TEAL} opacity="0.92" />
      <circle cx="200" cy="160" r="96" stroke={ESPRESSO} strokeWidth="3" />
      <svg x="110" y="62" width="180" height="195" viewBox="0 0 260 270">
        <OrigenCupInner />
      </svg>
      <text
        x="200"
        y="288"
        textAnchor="middle"
        fill={ESPRESSO}
        fontFamily="serif"
        fontSize="22"
        letterSpacing="9"
      >
        ORIGEN
      </text>
    </svg>
  );
}

/** Cup contents without the outer svg, for nesting inside the thumbnail. */
function OrigenCupInner() {
  return (
    <>
      <ellipse cx="128" cy="236" rx="96" ry="12" fill={MUSTARD} />
      <ellipse
        cx="128"
        cy="233"
        rx="96"
        ry="12"
        fill={CREAM}
        stroke={ESPRESSO}
        strokeWidth="3"
      />
      <path
        d="M180 150c34-6 46 6 42 24-4 20-30 30-52 28"
        stroke={BRICK}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M60 100h136v78c0 42-30 56-68 56s-68-14-68-56z"
        fill={CREAM}
        stroke={ESPRESSO}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M60 150h136" stroke={BRICK} strokeWidth="6" />
      <ellipse
        cx="128"
        cy="100"
        rx="68"
        ry="13"
        fill={CREAM}
        stroke={ESPRESSO}
        strokeWidth="4"
      />
      <ellipse cx="128" cy="101" rx="58" ry="9.5" fill="#7B4A2B" />
      <ellipse cx="128" cy="100" rx="46" ry="7" fill="#E6CFA3" />
      <g stroke={ESPRESSO} strokeWidth="4" strokeLinecap="round" opacity="0.6">
        <path d="M100 66c-12-12 12-20 0-34" />
        <path d="M130 62c-12-12 12-20 0-36" />
        <path d="M160 66c-12-12 12-20 0-34" />
      </g>
    </>
  );
}
