import { useId } from "react";
import {
  aurenMaterials,
  skyColor,
  sunState,
  type AurenMaterialId,
  type AurenProjectId,
} from "./auren-content";

/**
 * Original SVG compositions for AUREN. Pure and decorative: the callers
 * label the figure. Colors are literal because the gallery thumbnail renders
 * them outside the AUREN stylesheet.
 */
const INK = "#16140F";
const PAPER = "#EFEBE3";
const TRAVERTINE = "#CBBFA9";
const SAND = "#E3D9C6";
const GROUND = "#D3C7B0";
const PINE = "#2F3A33";
const TERRACOTTA = "#9A4524";
const GOLD = "#D9A066";

type ArtProps = {
  className?: string;
};

function safeId(raw: string) {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export function AurenHeroArt({ className = "" }: ArtProps) {
  const id = safeId(useId());
  const baseWindows = [0, 1, 2, 3, 4];

  return (
    <svg
      viewBox="0 0 560 700"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9D3B2" />
          <stop offset="0.7" stopColor="#F3EBDD" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#F2C58D" />
          <stop offset="1" stopColor={GOLD} />
        </radialGradient>
      </defs>
      <rect width="560" height="700" fill={`url(#${id}-sky)`} />
      <g data-layer="sun">
        <circle cx="402" cy="190" r="104" fill={GOLD} opacity="0.16" />
        <circle cx="402" cy="190" r="70" fill={`url(#${id}-sun)`} />
      </g>
      <path
        d="M0 486 C110 452 214 474 326 456 S500 450 560 466 V570 H0Z"
        fill="#DDD2BD"
      />
      <rect y="560" width="560" height="140" fill={GROUND} />
      <g data-layer="building">
        <rect x="60" y="440" width="440" height="120" fill="#B9B2A3" />
        <rect x="120" y="320" width="320" height="112" fill={TRAVERTINE} />
        <rect x="180" y="230" width="200" height="82" fill={PINE} />
        <g fill={INK} opacity="0.16">
          <rect x="60" y="442" width="440" height="24" />
          <rect x="120" y="322" width="320" height="20" />
          <rect x="180" y="232" width="200" height="14" />
        </g>
        <g fill={INK}>
          <rect x="40" y="432" width="480" height="10" />
          <rect x="100" y="312" width="360" height="10" />
          <rect x="160" y="222" width="240" height="10" />
        </g>
        <g fill={INK} opacity="0.88">
          {baseWindows.map((index) =>
            index === 2 ? null : (
              <rect
                key={index}
                x={86 + index * 84}
                y={470}
                width="22"
                height="82"
              />
            ),
          )}
          <rect x="140" y="348" width="280" height="42" />
        </g>
        <rect x="248" y="470" width="30" height="90" fill={TERRACOTTA} />
        <g stroke={PAPER} strokeWidth="2" opacity="0.7">
          <path d="M210 348 V390 M280 348 V390 M350 348 V390" />
        </g>
        <g fill="#E3A06A" opacity="0.9">
          <rect x="204" y="252" width="14" height="46" />
          <rect x="260" y="252" width="14" height="46" />
          <rect x="316" y="252" width="14" height="46" />
        </g>
      </g>
      <polygon
        points="60,560 500,560 600,610 160,610"
        fill={INK}
        opacity="0.13"
      />
      <g>
        <rect x="36" y="520" width="4" height="42" fill={INK} opacity="0.7" />
        <circle cx="38" cy="508" r="30" fill={PINE} opacity="0.88" />
      </g>
      <path
        d="M0 612 H560 M0 640 H560 M0 668 H560"
        stroke={INK}
        strokeWidth="1"
        opacity="0.12"
      />
      <path
        d="M24 24 H64 M24 24 V64 M536 24 H496 M536 24 V64 M24 676 H64 M24 676 V636 M536 676 H496 M536 676 V636"
        stroke={INK}
        strokeWidth="1"
        opacity="0.55"
      />
    </svg>
  );
}

export function AurenProjectArt({
  variant,
  className = "",
}: ArtProps & { variant: AurenProjectId }) {
  const id = safeId(useId());

  return (
    <svg
      viewBox="0 0 400 300"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="300" fill={SAND} />
      <ProjectShapes variant={variant} id={id} />
    </svg>
  );
}

function ProjectShapes({
  variant,
  id,
}: {
  variant: AurenProjectId;
  id: string;
}) {
  switch (variant) {
    case "casa-lomas":
      return (
        <>
          <circle cx="330" cy="62" r="30" fill={GOLD} opacity="0.85" />
          <g>
            <rect x="30" y="186" width="132" height="80" fill={TRAVERTINE} />
            <rect x="140" y="146" width="132" height="120" fill={PINE} />
            <rect x="250" y="104" width="124" height="160" fill={TRAVERTINE} />
            <g fill={INK}>
              <rect x="24" y="180" width="144" height="6" />
              <rect x="134" y="140" width="144" height="6" />
              <rect x="244" y="98" width="136" height="6" />
            </g>
            <g fill={INK} opacity="0.85">
              <rect x="46" y="204" width="14" height="36" />
              <rect x="78" y="204" width="14" height="36" />
              <rect x="158" y="164" width="60" height="26" />
              <rect x="268" y="124" width="14" height="40" />
              <rect x="300" y="124" width="14" height="40" />
            </g>
          </g>
          <path d="M0 252 L400 196 V300 H0Z" fill={GROUND} />
          <path d="M0 252 L400 196" stroke={INK} strokeWidth="1.5" />
        </>
      );
    case "patio-seis":
      return (
        <>
          <rect
            x="90"
            y="30"
            width="220"
            height="240"
            fill={TRAVERTINE}
            stroke={INK}
            strokeWidth="2"
          />
          <rect
            x="140"
            y="80"
            width="120"
            height="140"
            fill={SAND}
            stroke={INK}
            strokeWidth="2"
          />
          <path
            d="M90 110 H140 M90 190 H140 M260 110 H310 M260 190 H310 M175 30 V80 M225 220 V270"
            stroke={INK}
            strokeWidth="1.5"
          />
          <circle
            cx="200"
            cy="150"
            r="30"
            fill="none"
            stroke={INK}
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <circle cx="200" cy="150" r="18" fill={PINE} />
          <rect
            x="268"
            y="160"
            width="32"
            height="32"
            fill={TERRACOTTA}
            opacity="0.85"
          />
          <path
            d="M60 30 H72 M60 270 H72 M328 30 H340 M328 270 H340"
            stroke={INK}
            strokeWidth="1.5"
          />
        </>
      );
    case "pabellon-aire": {
      const arches = [0, 1, 2, 3, 4];
      return (
        <>
          <defs>
            <linearGradient id={`${id}-glow`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F2C58D" />
              <stop offset="1" stopColor={SAND} />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${id}-glow)`} />
          <rect x="40" y="112" width="320" height="130" fill={TRAVERTINE} />
          <rect x="30" y="240" width="340" height="16" fill={INK} />
          <rect x="30" y="104" width="340" height="8" fill={INK} />
          {arches.map((index) => {
            const x = 52 + index * 62;
            return (
              <g key={index}>
                <path
                  d={`M${x} 240 V164 A25 25 0 0 1 ${x + 50} 164 V240 Z`}
                  fill={PINE}
                  opacity="0.92"
                />
                <path
                  d={`M${x + 34} 240 V170 A13 13 0 0 1 ${x + 50} 170 V240 Z`}
                  fill={INK}
                  opacity="0.45"
                />
              </g>
            );
          })}
          <rect y="256" width="400" height="44" fill={GROUND} />
        </>
      );
    }
    case "archivo-sur": {
      const ribs = [0.2, 0.4, 0.6, 0.8];
      return (
        <>
          <path d="M30 244 V166 Q200 20 370 166 V244 Z" fill={TRAVERTINE} />
          {ribs.map((rib) => (
            <path
              key={rib}
              d={`M${30 + rib * 70} 244 V${166 - rib * 20} Q200 ${52 + rib * 60} ${370 - rib * 70} ${166 - rib * 20} V244`}
              fill="none"
              stroke={INK}
              strokeWidth="1"
              opacity="0.35"
            />
          ))}
          <path
            d="M70 130 Q200 40 330 130"
            fill="none"
            stroke={GOLD}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect x="30" y="236" width="340" height="12" fill={INK} />
          <rect x="176" y="190" width="48" height="46" fill={TERRACOTTA} />
          <rect
            x="86"
            y="196"
            width="58"
            height="22"
            fill={INK}
            opacity="0.85"
          />
          <rect
            x="256"
            y="196"
            width="58"
            height="22"
            fill={INK}
            opacity="0.85"
          />
          <rect y="248" width="400" height="52" fill={GROUND} />
        </>
      );
    }
    case "taller-cobre": {
      const teeth = [0, 1, 2, 3];
      return (
        <>
          <rect x="40" y="170" width="320" height="76" fill={TRAVERTINE} />
          {teeth.map((index) => {
            const x = 40 + index * 80;
            return (
              <g key={index}>
                <polygon
                  points={`${x},170 ${x + 80},126 ${x + 80},170`}
                  fill="#B7683F"
                />
                <rect x={x + 74} y="126" width="6" height="44" fill="#DDE7EA" />
              </g>
            );
          })}
          <g fill={INK} opacity="0.85">
            <rect x="62" y="194" width="34" height="38" />
            <rect x="142" y="194" width="34" height="38" />
            <rect x="222" y="194" width="34" height="38" />
            <rect x="302" y="194" width="34" height="38" />
          </g>
          <rect x="30" y="244" width="340" height="8" fill={INK} />
          <rect y="252" width="400" height="48" fill={GROUND} />
          <circle cx="340" cy="60" r="26" fill={GOLD} opacity="0.8" />
        </>
      );
    }
    case "torre-fina": {
      const fins = Array.from({ length: 13 }, (_, index) => index);
      const floors = Array.from({ length: 9 }, (_, index) => index);
      return (
        <>
          <defs>
            <linearGradient id={`${id}-glow`} x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor={GOLD} stopOpacity="0.75" />
              <stop offset="0.6" stopColor={GOLD} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="30" y="160" width="70" height="110" fill="#D9CDB6" />
          <rect x="300" y="130" width="70" height="140" fill="#D9CDB6" />
          <rect x="150" y="24" width="100" height="246" fill={PINE} />
          {fins.map((index) => (
            <rect
              key={index}
              x={152 + index * 7.4}
              y="24"
              width="2"
              height="246"
              fill={PAPER}
              opacity="0.45"
            />
          ))}
          {floors.map((index) => (
            <rect
              key={index}
              x="150"
              y={50 + index * 24}
              width="100"
              height="2"
              fill={INK}
              opacity="0.5"
            />
          ))}
          <rect width="400" height="300" fill={`url(#${id}-glow)`} />
          <rect y="268" width="400" height="32" fill={GROUND} />
        </>
      );
    }
    default: {
      const unhandled: never = variant;
      return unhandled;
    }
  }
}

type AtelierArtProps = {
  hour: number;
  material: AurenMaterialId;
  className?: string;
};

const arcPoints = Array.from({ length: 25 }, (_, step) => {
  const hour = 6 + (step / 24) * 12;
  const sun = sunState(hour);
  return `${step === 0 ? "M" : "L"}${sun.x.toFixed(1)} ${sun.y.toFixed(1)}`;
}).join(" ");

export function AurenAtelierArt({
  hour,
  material,
  className = "",
}: AtelierArtProps) {
  const sun = sunState(hour);
  const tone =
    aurenMaterials.find((entry) => entry.id === material) ?? aurenMaterials[0];
  const shadowShift = sun.shadowShift * 1.1;
  const wash = 0.08 + sun.elevation * 0.22;

  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect
        width="640"
        height="340"
        data-tint
        style={{ fill: skyColor(hour) }}
      />
      <path
        d={arcPoints}
        fill="none"
        stroke={INK}
        strokeWidth="1"
        strokeDasharray="2 6"
        opacity="0.4"
      />
      <g data-sun style={{ transform: `translate(${sun.x}px, ${sun.y}px)` }}>
        <circle r="64" fill={GOLD} opacity={0.14 + sun.elevation * 0.1} />
        <circle r="30" fill="#F2C58D" />
      </g>
      <rect y="340" width="640" height="80" fill={GROUND} />
      <polygon
        points={`90,340 390,340 ${390 + shadowShift},378 ${90 + shadowShift},378`}
        fill={INK}
        opacity={0.1 + (1 - sun.elevation) * 0.14}
      />
      <g data-wall>
        <rect
          x="90"
          y="250"
          width="300"
          height="90"
          data-tint
          style={{ fill: tone.wall }}
        />
        <rect
          x="150"
          y="170"
          width="220"
          height="80"
          data-tint
          style={{ fill: tone.wall }}
        />
        <rect
          x="250"
          y="100"
          width="120"
          height="70"
          data-tint
          style={{ fill: tone.deep }}
        />
      </g>
      <g fill="#FFE3A8" opacity={wash}>
        <rect x="90" y="250" width="300" height="90" />
        <rect x="150" y="170" width="220" height="80" />
        <rect x="250" y="100" width="120" height="70" />
      </g>
      <g fill={INK} opacity={0.12 + (1 - sun.elevation) * 0.2}>
        <rect x="90" y="250" width="300" height={sun.slabShadow} />
        <rect x="150" y="170" width="220" height={sun.slabShadow * 0.8} />
        <rect x="250" y="100" width="120" height={sun.slabShadow * 0.6} />
      </g>
      <g fill={INK} opacity="0.86">
        {[0, 1, 2, 3].map((index) => (
          <rect
            key={index}
            x={114 + index * 70}
            y={278}
            width="24"
            height="58"
          />
        ))}
        <rect x="168" y="196" width="184" height="32" />
        {[0, 1, 2].map((index) => (
          <rect
            key={index}
            x={270 + index * 34}
            y={122}
            width="14"
            height="36"
          />
        ))}
      </g>
      <g fill={INK}>
        <rect x="74" y="242" width="332" height="8" />
        <rect x="134" y="162" width="252" height="8" />
        <rect x="234" y="92" width="152" height="8" />
      </g>
      <rect x="196" y="298" width="30" height="42" fill={TERRACOTTA} />
      <path
        d="M0 340 H640 M0 372 H640 M0 404 H640"
        stroke={INK}
        strokeWidth="1"
        opacity="0.12"
      />
      <g>
        <rect x="520" y="296" width="4" height="46" fill={INK} opacity="0.7" />
        <circle cx="522" cy="282" r="34" fill={PINE} opacity="0.9" />
      </g>
    </svg>
  );
}
