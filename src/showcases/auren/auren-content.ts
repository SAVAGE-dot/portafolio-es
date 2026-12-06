/**
 * Structural data for the AUREN showcase. Sentences live in the `Auren`
 * message namespace. The studio and every project here are fictional.
 */
export const aurenTypologies = ["residential", "cultural", "work"] as const;
export type AurenTypology = (typeof aurenTypologies)[number];

export const aurenProjects = [
  { id: "casa-lomas", typology: "residential" },
  { id: "patio-seis", typology: "residential" },
  { id: "pabellon-aire", typology: "cultural" },
  { id: "archivo-sur", typology: "cultural" },
  { id: "taller-cobre", typology: "work" },
  { id: "torre-fina", typology: "work" },
] as const satisfies readonly { id: string; typology: AurenTypology }[];
export type AurenProjectId = (typeof aurenProjects)[number]["id"];

export const aurenMaterials = [
  { id: "travertine", wall: "#CBBFA9", deep: "#A89B82" },
  { id: "concrete", wall: "#A5A39B", deep: "#7F7D76" },
  { id: "oak", wall: "#B98C57", deep: "#8C6639" },
  { id: "bronze", wall: "#7C5B3A", deep: "#4F3A25" },
] as const satisfies readonly { id: string; wall: string; deep: string }[];
export type AurenMaterialId = (typeof aurenMaterials)[number]["id"];

export const aurenProcessSteps = [
  "site",
  "volume",
  "material",
  "detail",
] as const;

export const aurenSections = [
  "projects",
  "atelier",
  "process",
  "contact",
] as const;
export type AurenSection = (typeof aurenSections)[number];

export const atelierHours = { min: 6, max: 18, initial: 10 } as const;

export function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

type Rgb = readonly [number, number, number];

const skyStops: readonly { hour: number; color: Rgb }[] = [
  { hour: 6, color: [242, 201, 160] },
  { hour: 9, color: [233, 222, 196] },
  { hour: 12, color: [214, 228, 234] },
  { hour: 15, color: [233, 223, 201] },
  { hour: 18, color: [231, 168, 119] },
];

function toHex(value: number) {
  return Math.round(value).toString(16).padStart(2, "0");
}

export function skyColor(hour: number) {
  const clamped = Math.min(Math.max(hour, atelierHours.min), atelierHours.max);
  const upperIndex = skyStops.findIndex((stop) => stop.hour >= clamped);
  const upper = skyStops[Math.max(upperIndex, 1)];
  const lower = skyStops[Math.max(upperIndex, 1) - 1];
  if (!upper || !lower) {
    return "#EFEBE3";
  }
  const span = upper.hour - lower.hour;
  const mix = (clamped - lower.hour) / span;
  const [r, g, b] = lower.color.map(
    (channel, index) =>
      channel + ((upper.color[index] ?? channel) - channel) * mix,
  );
  return `#${toHex(r ?? 0)}${toHex(g ?? 0)}${toHex(b ?? 0)}`;
}

/** Sun position and shadow geometry for the schematic facade study. */
export function sunState(hour: number) {
  const t = (hour - atelierHours.min) / (atelierHours.max - atelierHours.min);
  const elevation = Math.sin(Math.PI * t);
  return {
    x: 70 + t * 500,
    y: 300 - elevation * 230,
    elevation,
    shadowShift: (0.5 - t) * 220,
    slabShadow: 8 + (1 - elevation) * 34,
    level:
      elevation < 0.45
        ? ("low" as const)
        : elevation < 0.85
          ? ("mid" as const)
          : ("high" as const),
  };
}
