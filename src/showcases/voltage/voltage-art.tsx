import { useId } from "react";
import type { VoltageChapterId, VoltageWheel } from "./voltage-content";

/**
 * Original SVG art for VOLTAGE. It imports no stylesheet so the gallery can
 * reuse it. The body color comes from the `--car-body` custom property, and
 * the wheels carry `data-spin` so the showcase can rotate them.
 */
const VOLT = "#C8FF2E";
const FROST = "#E8ECF2";
const STEEL = "#8B94A3";

function round(value: number) {
  return Math.round(value * 100) / 100;
}

type WheelProps = { kind: VoltageWheel; cx: number; cy: number };

function Wheel({ kind, cx, cy }: WheelProps) {
  const angles = Array.from({ length: kind === "turbine" ? 10 : 14 }, (_, i) =>
    kind === "turbine"
      ? (i * 36 * Math.PI) / 180
      : (i * (360 / 14) * Math.PI) / 180,
  );
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r="62" fill="#07080B" />
      <circle r="52" fill="#0D0F13" />
      <g data-spin>
        {kind === "turbine" ? (
          <>
            <circle r="39" fill="#C4CBD6" />
            {angles.map((angle) => (
              <line
                key={angle}
                x1={round(Math.cos(angle) * 9)}
                y1={round(Math.sin(angle) * 9)}
                x2={round(Math.cos(angle) * 37)}
                y2={round(Math.sin(angle) * 37)}
                stroke="#1A1D22"
                strokeWidth="6"
              />
            ))}
            <circle r="9" fill="#1A1D22" />
          </>
        ) : (
          <>
            <circle r="39" fill="#1B1E24" />
            {angles.map((angle) => (
              <line
                key={angle}
                x1={round(Math.cos(angle) * 17)}
                y1={round(Math.sin(angle) * 17)}
                x2={round(Math.cos(angle) * 33)}
                y2={round(Math.sin(angle) * 33)}
                stroke={STEEL}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
            <circle r="7" fill="#323842" />
          </>
        )}
        <circle r="39" fill="none" stroke={VOLT} strokeWidth="2" />
      </g>
    </g>
  );
}

type VoltageCarProps = {
  className?: string;
  wheel?: VoltageWheel;
  x?: number;
  y?: number;
  width?: number;
};

/** Side view of the V-One concept coupe. Purely illustrative. */
export function VoltageCar({
  className,
  wheel = "turbine",
  x,
  y,
  width,
}: VoltageCarProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      className={className}
      x={x}
      y={y}
      width={width}
      viewBox="0 0 840 300"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1B222C" />
          <stop offset="1" stopColor="#07090C" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={VOLT} stopOpacity="0.55" />
          <stop offset="1" stopColor={VOLT} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="410"
        cy="268"
        rx="380"
        ry="16"
        fill={`url(#${uid}-shadow)`}
      />
      <path
        data-part="beam"
        d="M752 180 L840 140 L840 222 Z"
        fill={`url(#${uid}-beam)`}
        opacity="0"
      />
      <path
        d="M52 222 C48 194 64 178 104 172 L236 156 C296 120 366 92 446 90 C520 90 584 120 636 148 L722 166 C754 172 770 188 770 222 Z"
        fill="var(--car-body, #E0481D)"
      />
      <path
        d="M52 222 C48 194 64 178 104 172 L236 156 C296 120 366 92 446 90 C520 90 584 120 636 148 L722 166 C754 172 770 188 770 222 Z"
        fill={`url(#${uid}-sheen)`}
      />
      <path
        d="M262 154 C312 124 374 106 442 105 C496 105 546 126 588 148 Z"
        fill={`url(#${uid}-glass)`}
      />
      <path
        d="M112 192 L742 200"
        stroke="#fff"
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path
        d="M402 152 L394 216"
        stroke="#000"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      <path
        data-part="headlight"
        d="M706 176 L756 188"
        stroke={VOLT}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M58 200 L92 186"
        stroke="#FF4D2E"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Wheel kind={wheel} cx={206} cy={216} />
      <Wheel kind={wheel} cx={632} cy={216} />
    </svg>
  );
}

type VoltageHeroArtProps = { className?: string };

/** Gallery thumbnail: the coupe over flowing lines. */
export function VoltageHeroArt({ className }: VoltageHeroArtProps) {
  const lines = [60, 100, 140, 180, 220];
  return (
    <svg
      className={className}
      viewBox="0 0 640 480"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="vh-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B0D12" />
          <stop offset="1" stopColor="#171B23" />
        </linearGradient>
        <linearGradient id="vh-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={VOLT} stopOpacity="0" />
          <stop offset="0.6" stopColor={VOLT} stopOpacity="0.85" />
          <stop offset="1" stopColor={VOLT} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#vh-bg)" />
      {lines.map((y, index) => (
        <path
          key={y}
          d={`M0 ${y} C 200 ${y}, 260 ${y - 36 - index * 3}, 340 ${y - 36 - index * 3} S 520 ${y}, 640 ${y}`}
          stroke="url(#vh-line)"
          strokeWidth={index % 2 === 0 ? 2 : 1}
          opacity={0.9 - index * 0.12}
        />
      ))}
      <rect y="372" width="640" height="108" fill="#0A0C10" />
      <path d="M0 372 H640" stroke={FROST} strokeOpacity="0.14" />
      <VoltageCar x={20} y={150} width={600} />
      <text
        x="32"
        y="48"
        fill={FROST}
        fontSize="18"
        letterSpacing="8"
        fontFamily="system-ui, sans-serif"
        opacity="0.8"
      >
        VOLTAGE
      </text>
    </svg>
  );
}

type VoltageChapterArtProps = { id: VoltageChapterId; className?: string };

/** Line illustration for each chapter card. */
export function VoltageChapterArt({ id, className }: VoltageChapterArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {chapterShapes(id)}
    </svg>
  );
}

function chapterShapes(id: VoltageChapterId) {
  switch (id) {
    case "aero":
      return (
        <>
          {[40, 66, 92, 118, 144].map((y, index) => (
            <path
              key={y}
              d={`M8 ${y} C 90 ${y}, 120 ${y - 28 + index * 4}, 170 ${y - 28 + index * 4} S 250 ${y}, 312 ${y}`}
              stroke={VOLT}
              strokeWidth={index === 2 ? 2.5 : 1.5}
              strokeOpacity={0.9 - index * 0.13}
            />
          ))}
          <path
            d="M80 168 C 110 130, 150 118, 190 118 C 230 118, 256 140, 272 168 Z"
            fill={FROST}
            fillOpacity="0.1"
            stroke={FROST}
            strokeOpacity="0.5"
          />
        </>
      );
    case "power":
      return (
        <>
          <circle
            cx="160"
            cy="100"
            r="68"
            stroke={FROST}
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <circle
            cx="160"
            cy="100"
            r="50"
            stroke={VOLT}
            strokeOpacity="0.5"
            strokeDasharray="4 8"
          />
          <path d="M170 52 L134 108 H158 L148 150 L188 90 H164 Z" fill={VOLT} />
        </>
      );
    case "cabin":
      return (
        <>
          <rect
            x="52"
            y="38"
            width="216"
            height="70"
            rx="12"
            stroke={FROST}
            strokeOpacity="0.4"
          />
          <path
            d="M72 88 H120 L140 62 L168 96 L192 70 H248"
            stroke={VOLT}
            strokeWidth="2"
          />
          <circle
            cx="160"
            cy="154"
            r="30"
            stroke={FROST}
            strokeOpacity="0.5"
            strokeWidth="3"
          />
          <path
            d="M130 154 H190 M160 154 V182"
            stroke={FROST}
            strokeOpacity="0.5"
            strokeWidth="3"
          />
        </>
      );
    case "range":
      return (
        <>
          <path
            d="M60 150 A 100 100 0 0 1 260 150"
            stroke={FROST}
            strokeOpacity="0.25"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M60 150 A 100 100 0 0 1 218 70"
            stroke={VOLT}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="160" cy="150" r="8" fill={FROST} />
          <path
            d="M160 150 L210 92"
            stroke={FROST}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      );
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}
