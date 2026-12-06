import { arkNodes } from "./ark-content";

/**
 * Original SVG art for ARK: the hexagonal threat map frozen in a moment, with
 * two attack arcs. It imports no stylesheet so the gallery can reuse it.
 */
const VOID = "#04060C";
const PANEL = "#0B1020";
const SIGNAL = "#3DF2FF";
const ALERT = "#FF2E63";
const WARNING = "#FFB02E";
const STEEL = "#5B6B8C";

const CRIT = new Set(["N14", "N30"]);
const WARN = new Set(["N05", "N09", "N23", "N36"]);

type ArkArtProps = { className?: string };

function hexPoints(cx: number, cy: number, radius: number) {
  return Array.from({ length: 6 }, (_, corner) => {
    const angle = (Math.PI / 3) * corner + Math.PI / 6;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

export function ArkHeroArt({ className }: ArkArtProps) {
  const scale = 172;
  const place = (id: string) => {
    const node = arkNodes.find((entry) => entry.id === id);
    return node
      ? { x: 200 + node.x * scale, y: 150 + node.y * scale }
      : { x: 200, y: 150 };
  };
  const crit = place("N14");
  const crit2 = place("N30");

  return (
    <svg
      className={className}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="300" fill={VOID} />
      <rect width="400" height="300" fill={PANEL} opacity="0.5" />
      {[0.34, 0.67, 0.98].map((ratio) => (
        <circle
          key={ratio}
          cx="200"
          cy="150"
          r={ratio * 150}
          stroke={STEEL}
          strokeOpacity="0.35"
        />
      ))}
      <path d="M200 0v300M0 150h400" stroke={STEEL} strokeOpacity="0.3" />
      {arkNodes.map((node) => {
        const { x, y } = place(node.id);
        const color = CRIT.has(node.id)
          ? ALERT
          : WARN.has(node.id)
            ? WARNING
            : SIGNAL;
        const flagged = color !== SIGNAL;
        return (
          <polygon
            key={node.id}
            points={hexPoints(x, y, 24)}
            fill={color}
            fillOpacity={flagged ? 0.32 : 0.1}
            stroke={color}
            strokeOpacity={flagged ? 1 : 0.65}
            strokeWidth={flagged ? 2 : 1}
          />
        );
      })}
      <path
        d={`M20 70 Q ${(20 + crit.x) / 2 + 20} ${(70 + crit.y) / 2 + 30} ${crit.x} ${crit.y}`}
        stroke={ALERT}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="14 7"
      />
      <path
        d={`M385 240 Q ${(385 + crit2.x) / 2} ${(240 + crit2.y) / 2 - 20} ${crit2.x} ${crit2.y}`}
        stroke={WARNING}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="10 8"
      />
      <circle
        cx={crit.x}
        cy={crit.y}
        r="36"
        stroke={ALERT}
        strokeOpacity="0.7"
      />
      <path
        d="M14 34V14h20M366 14h20v20M386 266v20h-20M34 286H14v-20"
        stroke={SIGNAL}
        strokeWidth="2"
      />
    </svg>
  );
}
