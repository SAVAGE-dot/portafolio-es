import { useId } from "react";
import type { NoraIngredientId, NoraVesselKind } from "./nora-content";

/**
 * Original SVG still lifes for NŌRA. Decorative: callers label the figure.
 * Colors are literal because the gallery thumbnail renders them outside the
 * NŌRA stylesheet.
 */
const BARK = "#4A3F38";
const PORCELAIN = "#F7F3EE";
const BLUSH = "#E8CFC6";
const SAGE = "#B9C7B0";
const SAND = "#D9CBB8";

type ArtProps = { className?: string };

function safeId(raw: string) {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

type VesselProps = {
  kind: NoraVesselKind;
  tone: string;
  x?: number;
  y?: number;
  width?: number;
  className?: string;
};

function VesselShapes({ kind, tone }: { kind: NoraVesselKind; tone: string }) {
  switch (kind) {
    case "tube":
      return (
        <>
          <rect x="38" y="52" width="44" height="124" rx="10" fill={tone} />
          <rect x="44" y="30" width="32" height="26" rx="6" fill={BARK} />
          <rect
            x="46"
            y="68"
            width="6"
            height="92"
            rx="3"
            fill="#FFFFFF"
            opacity="0.5"
          />
          <rect
            x="58"
            y="108"
            width="16"
            height="2"
            fill={BARK}
            opacity="0.5"
          />
          <rect
            x="58"
            y="116"
            width="10"
            height="2"
            fill={BARK}
            opacity="0.5"
          />
        </>
      );
    case "pump":
      return (
        <>
          <rect x="30" y="76" width="60" height="100" rx="14" fill={tone} />
          <rect x="52" y="56" width="16" height="22" fill={BARK} />
          <rect x="40" y="40" width="40" height="10" rx="5" fill={BARK} />
          <rect x="74" y="40" width="22" height="6" rx="3" fill={BARK} />
          <rect
            x="38"
            y="90"
            width="7"
            height="76"
            rx="3.5"
            fill="#FFFFFF"
            opacity="0.5"
          />
          <rect
            x="52"
            y="124"
            width="26"
            height="2"
            fill={BARK}
            opacity="0.5"
          />
        </>
      );
    case "mist":
      return (
        <>
          <rect x="42" y="64" width="36" height="112" rx="16" fill={tone} />
          <rect x="52" y="44" width="16" height="22" rx="3" fill={BARK} />
          <rect x="48" y="28" width="24" height="18" rx="5" fill={BARK} />
          <rect
            x="48"
            y="80"
            width="6"
            height="84"
            rx="3"
            fill="#FFFFFF"
            opacity="0.5"
          />
          <g
            stroke={BARK}
            strokeWidth="1.5"
            opacity="0.4"
            strokeLinecap="round"
          >
            <path d="M80 34 L96 28 M82 40 L100 40 M80 46 L96 52" />
          </g>
        </>
      );
    case "dropper":
      return (
        <>
          <rect x="36" y="82" width="48" height="94" rx="12" fill={tone} />
          <rect x="44" y="68" width="32" height="16" rx="3" fill={BARK} />
          <rect x="52" y="30" width="16" height="40" rx="8" fill={BARK} />
          <rect
            x="43"
            y="94"
            width="6"
            height="70"
            rx="3"
            fill="#FFFFFF"
            opacity="0.5"
          />
          <circle
            cx="62"
            cy="130"
            r="9"
            fill="none"
            stroke={BARK}
            strokeWidth="1.2"
            opacity="0.5"
          />
        </>
      );
    case "jar":
      return (
        <>
          <rect x="18" y="104" width="84" height="72" rx="16" fill={tone} />
          <rect x="14" y="82" width="92" height="26" rx="8" fill={BARK} />
          <rect
            x="28"
            y="118"
            width="7"
            height="46"
            rx="3.5"
            fill="#FFFFFF"
            opacity="0.5"
          />
          <rect
            x="52"
            y="136"
            width="30"
            height="2"
            fill={BARK}
            opacity="0.5"
          />
        </>
      );
    default: {
      const unhandled: never = kind;
      return unhandled;
    }
  }
}

/** A product vessel. Nested `svg` so it can be placed inside larger scenes. */
export function NoraVessel({
  kind,
  tone,
  x,
  y,
  width,
  className = "",
}: VesselProps) {
  return (
    <svg
      viewBox="0 0 120 200"
      className={className}
      x={x}
      y={y}
      width={width}
      height={width === undefined ? undefined : width * (200 / 120)}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="60" cy="182" rx="38" ry="6" fill={BARK} opacity="0.12" />
      <VesselShapes kind={kind} tone={tone} />
    </svg>
  );
}

export function NoraHeroArt({ className = "" }: ArtProps) {
  const id = safeId(useId());

  return (
    <svg
      viewBox="0 0 520 640"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`${id}-arch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BLUSH} />
          <stop offset="1" stopColor="#F3E6DD" />
        </linearGradient>
        <radialGradient id={`${id}-orb`}>
          <stop offset="0" stopColor="#FBF1E6" />
          <stop offset="1" stopColor={SAND} />
        </radialGradient>
      </defs>
      <rect width="520" height="640" fill={PORCELAIN} />
      <path
        d="M70 600 V250 A190 190 0 0 1 450 250 V600Z"
        fill={`url(#${id}-arch)`}
      />
      <path
        d="M104 600 V258 A156 156 0 0 1 416 258 V600Z"
        fill="none"
        stroke={BARK}
        strokeWidth="1"
        opacity="0.25"
      />
      <g data-layer="orb">
        <circle cx="330" cy="190" r="62" fill={`url(#${id}-orb)`} />
        <circle
          cx="330"
          cy="190"
          r="88"
          fill="none"
          stroke={BARK}
          strokeWidth="1"
          opacity="0.18"
        />
      </g>
      <circle cx="132" cy="150" r="14" fill={SAGE} opacity="0.85" />
      <circle cx="404" cy="372" r="8" fill={SAGE} />
      <rect y="520" width="520" height="120" fill="#EFE6DA" />
      <ellipse cx="260" cy="522" rx="200" ry="14" fill={BARK} opacity="0.08" />
      <NoraVessel kind="jar" tone="#F0E9DF" x={92} y={376} width={120} />
      <NoraVessel kind="dropper" tone="#E9D2CB" x={214} y={262} width={132} />
      <NoraVessel kind="pump" tone="#C9D5C1" x={330} y={352} width={124} />
      <path
        d="M24 24 H56 M24 24 V56 M496 24 H464 M496 24 V56"
        stroke={BARK}
        strokeWidth="1"
        opacity="0.4"
        fill="none"
      />
    </svg>
  );
}

export function NoraIngredientArt({
  id,
  className = "",
}: ArtProps & { id: NoraIngredientId }) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="400" fill="#F1E9DE" />
      <IngredientShapes id={id} />
    </svg>
  );
}

function IngredientShapes({ id }: { id: NoraIngredientId }) {
  switch (id) {
    case "white-tea":
      return (
        <>
          <circle cx="200" cy="200" r="150" fill="#DDE5D4" />
          <path
            d="M200 70 C300 150 300 250 200 330 C100 250 100 150 200 70Z"
            fill={SAGE}
          />
          <path d="M200 70 V330" stroke={BARK} strokeWidth="2" opacity="0.4" />
          <path
            d="M200 150 L252 120 M200 200 L262 168 M200 250 L252 222 M200 150 L148 120 M200 200 L138 168 M200 250 L148 222"
            stroke={BARK}
            strokeWidth="1.5"
            opacity="0.35"
          />
        </>
      );
    case "rice-water":
      return (
        <>
          <circle cx="200" cy="200" r="150" fill="#EFE7D8" />
          {Array.from({ length: 28 }, (_, index) => {
            const angle = index * 2.4;
            const radius = 18 + index * 4.6;
            return (
              <ellipse
                key={index}
                cx={200 + Math.cos(angle) * radius}
                cy={200 + Math.sin(angle) * radius}
                rx="9"
                ry="4.5"
                transform={`rotate(${(angle * 180) / Math.PI} ${200 + Math.cos(angle) * radius} ${200 + Math.sin(angle) * radius})`}
                fill={index % 3 === 0 ? SAND : "#FFFFFF"}
              />
            );
          })}
        </>
      );
    case "camellia":
      return (
        <>
          <circle cx="200" cy="200" r="150" fill="#F2DDD6" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx="200"
              cy="140"
              rx="46"
              ry="70"
              fill={BLUSH}
              stroke="#D9AFA3"
              strokeWidth="1.5"
              transform={`rotate(${angle} 200 200)`}
            />
          ))}
          <circle cx="200" cy="200" r="26" fill="#E3B88E" />
        </>
      );
    case "oat":
      return (
        <>
          <circle cx="200" cy="200" r="150" fill="#EBDFC8" />
          <path d="M200 340 V110" stroke={BARK} strokeWidth="2" opacity="0.5" />
          {[0, 1, 2, 3, 4].map((step) => (
            <g key={step}>
              <ellipse
                cx="176"
                cy={150 + step * 36}
                rx="16"
                ry="30"
                transform={`rotate(-28 176 ${150 + step * 36})`}
                fill={SAND}
              />
              <ellipse
                cx="224"
                cy={166 + step * 36}
                rx="16"
                ry="30"
                transform={`rotate(28 224 ${166 + step * 36})`}
                fill="#E3D2B2"
              />
            </g>
          ))}
        </>
      );
    case "kaolin":
      return (
        <>
          <circle cx="200" cy="200" r="150" fill="#F6F1EA" />
          <circle cx="170" cy="190" r="88" fill="#FFFFFF" opacity="0.9" />
          <circle cx="240" cy="220" r="72" fill="#E9E2D6" />
          <circle cx="200" cy="130" r="40" fill="#D9CFC0" />
        </>
      );
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}
