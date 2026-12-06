import { useId } from "react";
import {
  aetherPaletteColors,
  type AetherPalette,
  type AetherShape,
} from "./aether-content";
import { buildRandoms, buildTargets } from "./aether-shapes";

/**
 * Static renderings of AETHER's own particle shapes: the same generators the
 * WebGL canvas uses, projected to 2D. It imports no stylesheet so the gallery
 * can reuse it, and it doubles as the fallback when WebGL is unavailable.
 */
const VOID = "#07060F";
const TILT_COS = 0.88;
const TILT_SIN = 0.48;

type DotsProps = {
  shape: AetherShape;
  palette: AetherPalette;
  count: number;
  /** Half-size of the drawing area in viewBox units. */
  scale: number;
  cx: number;
  cy: number;
  maxRadius: number;
};

function Dots({ shape, palette, count, scale, cx, cy, maxRadius }: DotsProps) {
  const targets = buildTargets(shape, count);
  const randoms = buildRandoms(count);
  const [a, b, c] = aetherPaletteColors[palette];

  return (
    <g>
      {Array.from({ length: count }, (_, index) => {
        const x = targets[index * 3];
        const y = targets[index * 3 + 1];
        const z = targets[index * 3 + 2];
        const depth = z * TILT_COS + y * TILT_SIN;
        const sy = y * TILT_COS - z * TILT_SIN;
        const random = randoms[index];
        const fill = random > 0.94 ? c : random > 0.45 ? b : a;
        return (
          <circle
            key={index}
            cx={(cx + x * scale).toFixed(1)}
            cy={(cy + sy * scale).toFixed(1)}
            r={(
              maxRadius *
              (0.35 + random * 0.65) *
              (0.85 + depth * 0.08)
            ).toFixed(2)}
            fill={fill}
            fillOpacity={0.45 + random * 0.5}
          />
        );
      })}
    </g>
  );
}

type AetherArtProps = { className?: string };

export function AetherHeroArt({ className }: AetherArtProps) {
  const glow = `aether-glow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <svg
      className={className}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={glow} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#8B5CF6" stopOpacity="0.38" />
          <stop offset="0.6" stopColor="#8B5CF6" stopOpacity="0.06" />
          <stop offset="1" stopColor={VOID} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={VOID} />
      <rect width="400" height="300" fill={`url(#${glow})`} />
      <Dots
        shape="galaxy"
        palette="aurora"
        count={900}
        scale={92}
        cx={200}
        cy={150}
        maxRadius={1.7}
      />
    </svg>
  );
}

type AetherGlyphProps = {
  shape: AetherShape;
  palette: AetherPalette;
  className?: string;
};

export function AetherGlyph({ shape, palette, className }: AetherGlyphProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="200" height="200" fill={VOID} />
      <Dots
        shape={shape}
        palette={palette}
        count={420}
        scale={46}
        cx={100}
        cy={100}
        maxRadius={1.8}
      />
    </svg>
  );
}
