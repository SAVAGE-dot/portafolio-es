import {
  coreForm,
  isAccentLayer,
  layerPoint,
  layerU,
  layerY,
  projectRestPoint,
  strandPoint,
  type Vec3,
} from "./engineering-core-form";

type Stroke = {
  front: string;
  back: string;
};

function format(value: number) {
  return value.toFixed(1);
}

/** Splits a projected polyline into nearer and farther runs around a pivot depth. */
function trace(
  points: Vec3[],
  pivot: (point: Vec3) => number,
  closed: boolean,
): Stroke {
  const projected = points.map((point) => {
    const view = projectRestPoint(point);
    return {
      at: `${format(view.x)} ${format(view.y)}`,
      near: view.depth < pivot(point),
    };
  });
  const runs = { front: "", back: "" };
  const count = closed ? projected.length : projected.length - 1;
  let previous: keyof Stroke | null = null;

  for (let index = 0; index < count; index += 1) {
    const start = projected[index];
    const end = projected[(index + 1) % projected.length];
    if (!start || !end) {
      continue;
    }
    const side: keyof Stroke = start.near && end.near ? "front" : "back";
    runs[side] += side === previous ? ` ${end.at}` : `M${start.at} ${end.at}`;
    previous = side;
  }

  return runs;
}

function centerDepth(y: number) {
  return projectRestPoint([0, y, 0]).depth;
}

const samples = 36;

const layers = Array.from({ length: coreForm.layers }, (_, index) => {
  const u = layerU(index);
  const points = Array.from({ length: samples }, (_, step) =>
    layerPoint(u, (step / samples) * Math.PI * 2),
  );
  return {
    index,
    accent: isAccentLayer(index),
    stroke: trace(points, () => centerDepth(layerY(u)), true),
  };
});

const strands = Array.from({ length: coreForm.strands }, (_, strand) => {
  const reach = coreForm.strandReach;
  const points = Array.from({ length: 64 }, (_, step) =>
    strandPoint(strand, -reach + (step / 63) * reach * 2),
  );
  return trace(points, (point) => centerDepth(point[1]), false);
});

const dial = trace(
  Array.from({ length: 72 }, (_, step) => {
    const angle = (step / 72) * Math.PI * 2;
    return [
      Math.cos(angle) * coreForm.dialRadius,
      coreForm.dialY,
      Math.sin(angle) * coreForm.dialRadius,
    ] as const;
  }),
  () => centerDepth(coreForm.dialY),
  true,
);

const spineTop = projectRestPoint([0, coreForm.spineHalfLength, 0]);
const spineBottom = projectRestPoint([0, -coreForm.spineHalfLength, 0]);
const kernel = projectRestPoint([0, 0, 0]);
const halo = projectRestPoint([0, coreForm.dialY, 0]);

export function EngineeringCoreFallback() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-core-fallback
    >
      <defs>
        <radialGradient id="engineering-core-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx={format(halo.x)}
        cy={format(halo.y)}
        rx="150"
        ry="34"
        fill="url(#engineering-core-halo)"
      />
      <g
        className="text-foreground"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      >
        <path d={dial.back} strokeOpacity="0.14" />
        <path d={dial.front} strokeOpacity="0.3" />
        {layers.map((layer) => (
          <g
            key={layer.index}
            strokeWidth={layer.accent ? 1.8 : 1.05}
            strokeOpacity={layer.accent ? 1 : 0.85}
          >
            <path d={layer.stroke.back} opacity="0.16" />
            <path d={layer.stroke.front} opacity={layer.accent ? 0.72 : 0.42} />
          </g>
        ))}
      </g>
      <g
        className="text-foreground"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      >
        {strands.map((strand, index) => (
          <g key={index}>
            <path d={strand.back} strokeOpacity="0.2" />
            <path d={strand.front} strokeOpacity="0.78" />
          </g>
        ))}
      </g>
      <line
        x1={format(spineTop.x)}
        y1={format(spineTop.y)}
        x2={format(spineBottom.x)}
        y2={format(spineBottom.y)}
        className="text-accent light:text-primary"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.85"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M${format(kernel.x)} ${format(kernel.y - 15)}L${format(kernel.x + 10)} ${format(kernel.y)}L${format(kernel.x)} ${format(kernel.y + 15)}L${format(kernel.x - 10)} ${format(kernel.y)}Z`}
        className="text-primary"
        fill="currentColor"
        fillOpacity="0.55"
        stroke="currentColor"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
