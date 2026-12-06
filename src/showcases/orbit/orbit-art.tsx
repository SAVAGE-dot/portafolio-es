import type { OrbitFeatureId } from "./orbit-content";

/**
 * Original SVG art for ORBIT. It imports no stylesheet so the gallery can
 * reuse it. Rotating parts carry `data-orbit` so the showcase can animate them.
 */
const MIDNIGHT = "#14163A";
const IRIS = "#5B5BF0";
const MINT = "#7AE2C4";
const APRICOT = "#FFB38A";
const CLOUD = "#F4F5FA";

type MarkProps = { className?: string };

/** Planet and orbit ring: the product mark. */
export function OrbitMark({ className }: MarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="16" cy="16" r="7" fill={IRIS} />
      <ellipse
        cx="16"
        cy="16"
        rx="14"
        ry="5.5"
        transform="rotate(-24 16 16)"
        stroke={MIDNIGHT}
        strokeWidth="2"
      />
      <circle cx="27.4" cy="10" r="2.4" fill={MINT} />
    </svg>
  );
}

type HeroArtProps = { className?: string };

/** Gallery thumbnail: a bento composition. */
export function OrbitHeroArt({ className }: HeroArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 640 480"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="640" height="480" fill={CLOUD} />
      <rect x="32" y="32" width="352" height="224" rx="28" fill="#fff" />
      <rect x="56" y="56" width="120" height="14" rx="7" fill={MIDNIGHT} />
      <rect x="56" y="84" width="200" height="10" rx="5" fill="#C9CCE2" />
      {[0, 1, 2, 3, 4, 5, 6].map((index) => (
        <rect
          key={index}
          x={64 + index * 44}
          y={228 - [60, 92, 74, 120, 100, 48, 40][index]}
          width="26"
          height={[60, 92, 74, 120, 100, 48, 40][index]}
          rx="8"
          fill={index === 3 ? IRIS : "#D9DBF8"}
        />
      ))}
      <rect x="408" y="32" width="200" height="224" rx="28" fill={MIDNIGHT} />
      <circle cx="508" cy="124" r="52" stroke="#2D3068" strokeWidth="14" />
      <path
        d="M508 72 A52 52 0 1 1 456 124"
        stroke={MINT}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <rect x="448" y="204" width="120" height="12" rx="6" fill="#2D3068" />
      <rect x="32" y="280" width="200" height="168" rx="28" fill={APRICOT} />
      <circle cx="132" cy="364" r="34" fill="#fff" fillOpacity="0.55" />
      <rect x="256" y="280" width="352" height="80" rx="28" fill="#fff" />
      <circle cx="304" cy="320" r="18" fill={IRIS} />
      <circle cx="344" cy="320" r="18" fill={MINT} />
      <circle cx="384" cy="320" r="18" fill={APRICOT} />
      <rect x="256" y="376" width="352" height="72" rx="28" fill={IRIS} />
      <rect
        x="288"
        y="404"
        width="160"
        height="14"
        rx="7"
        fill="#fff"
        fillOpacity="0.8"
      />
    </svg>
  );
}

type FeatureArtProps = { id: OrbitFeatureId; className?: string };

/** Small illustration for each feature tile. */
export function OrbitFeatureArt({ id, className }: FeatureArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {featureShapes(id)}
    </svg>
  );
}

function featureShapes(id: OrbitFeatureId) {
  switch (id) {
    case "plan":
      return (
        <>
          {[0, 1, 2].map((column) => (
            <g key={column} transform={`translate(${16 + column * 88} 14)`}>
              <rect
                width="80"
                height="132"
                rx="14"
                fill="#fff"
                fillOpacity="0.7"
              />
              <rect
                x="10"
                y="12"
                width="40"
                height="8"
                rx="4"
                fill={MIDNIGHT}
              />
              {Array.from({ length: 3 - column + 1 }, (_, row) => (
                <rect
                  key={row}
                  x="10"
                  y={32 + row * 30}
                  width="60"
                  height="22"
                  rx="8"
                  fill={[IRIS, MINT, APRICOT][(row + column) % 3]}
                  fillOpacity="0.85"
                />
              ))}
            </g>
          ))}
        </>
      );
    case "automate":
      return (
        <>
          <circle cx="60" cy="80" r="22" fill={IRIS} />
          <circle cx="220" cy="80" r="22" fill={MINT} />
          <path
            d="M82 80 H198"
            stroke={MIDNIGHT}
            strokeWidth="3"
            strokeDasharray="2 8"
            strokeLinecap="round"
          />
          <path
            d="M150 62 L132 84 H148 L142 102 L166 76 H150 Z"
            fill={MIDNIGHT}
          />
        </>
      );
    case "report":
      return (
        <>
          {[40, 70, 52, 96, 120].map((height, index) => (
            <rect
              key={index}
              x={28 + index * 48}
              y={140 - height}
              width="30"
              height={height}
              rx="9"
              fill={index === 4 ? IRIS : "#C9CCF5"}
              fillOpacity={index === 4 ? 1 : 0.9}
            />
          ))}
        </>
      );
    case "roles":
      return (
        <>
          {[IRIS, MINT, APRICOT, MIDNIGHT].map((color, index) => (
            <circle
              key={color}
              cx={70 + index * 46}
              cy="76"
              r="30"
              fill={color}
              stroke={CLOUD}
              strokeWidth="5"
            />
          ))}
        </>
      );
    case "connect":
      return (
        <>
          <circle cx="140" cy="80" r="22" fill={IRIS} />
          <circle cx="140" cy="80" r="62" stroke="#8F94E6" strokeWidth="2" />
          <g data-orbit>
            <circle cx="202" cy="80" r="9" fill={MINT} />
            <circle cx="78" cy="80" r="9" fill={APRICOT} />
          </g>
        </>
      );
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}
