/**
 * Structural data and the simulated "interpreter" for the AETHER showcase.
 * AETHER is a fictional AI studio. There is no model behind the playground:
 * `interpret` is a small keyword table that turns a prompt into a shape, a
 * palette and an energy level, and the page says so. Sentences live in the
 * `Aether` message namespace.
 */
export const aetherSections = ["playground", "how", "gallery"] as const;
export type AetherSection = (typeof aetherSections)[number];

export const aetherShapes = [
  "sphere",
  "torus",
  "helix",
  "galaxy",
  "lattice",
  "wave",
] as const;
export type AetherShape = (typeof aetherShapes)[number];

export const aetherPalettes = ["aurora", "ember", "tide", "moss"] as const;
export type AetherPalette = (typeof aetherPalettes)[number];

/** Palette colors as hex; the canvas converts them to shader uniforms. */
export const aetherPaletteColors: Record<
  AetherPalette,
  readonly [string, string, string]
> = {
  aurora: ["#8b5cf6", "#67e8f9", "#f472b6"],
  ember: ["#ff4d2e", "#ffb347", "#fff1c2"],
  tide: ["#1d6bff", "#2de2c4", "#d6fbff"],
  moss: ["#35d07f", "#c6f36b", "#effff0"],
};

export type AetherScene = {
  shape: AetherShape;
  palette: AetherPalette;
  /** 0 is calm, 1 is stormy. */
  energy: number;
};

export type AetherReading = AetherScene & {
  /** Keywords that decided the scene; empty when nothing matched. */
  matched: readonly string[];
  /** True when no keyword matched and the scene came from the text itself. */
  improvised: boolean;
};

export const defaultScene: AetherScene = {
  shape: "galaxy",
  palette: "aurora",
  energy: 0.5,
};

type Rule<T extends string> = { value: T; words: readonly string[] };

const shapeRules: readonly Rule<AetherShape>[] = [
  {
    value: "sphere",
    words: [
      "esfera",
      "sphere",
      "planeta",
      "planet",
      "orbe",
      "orb",
      "luna",
      "moon",
      "sol",
      "sun",
    ],
  },
  {
    value: "torus",
    words: [
      "anillo",
      "ring",
      "torus",
      "portal",
      "rosquilla",
      "donut",
      "circulo",
      "circle",
    ],
  },
  {
    value: "helix",
    words: [
      "adn",
      "dna",
      "helice",
      "helix",
      "espiral",
      "spiral",
      "vida",
      "life",
      "gen",
      "gene",
    ],
  },
  {
    value: "galaxy",
    words: [
      "galaxia",
      "galaxy",
      "nebulosa",
      "nebula",
      "universo",
      "universe",
      "estrella",
      "star",
      "cosmos",
      "espacio",
      "space",
    ],
  },
  {
    value: "lattice",
    words: [
      "cubo",
      "cube",
      "ciudad",
      "city",
      "cristal",
      "crystal",
      "datos",
      "data",
      "red",
      "network",
      "malla",
      "grid",
      "chip",
    ],
  },
  {
    value: "wave",
    words: [
      "ola",
      "wave",
      "mar",
      "sea",
      "oceano",
      "ocean",
      "sonido",
      "sound",
      "musica",
      "music",
      "rio",
      "river",
      "viento",
      "wind",
    ],
  },
];

const paletteRules: readonly Rule<AetherPalette>[] = [
  {
    value: "ember",
    words: [
      "fuego",
      "fire",
      "lava",
      "volcan",
      "volcano",
      "calor",
      "heat",
      "sol",
      "sun",
      "brasa",
      "ember",
      "furia",
      "rage",
    ],
  },
  {
    value: "tide",
    words: [
      "mar",
      "sea",
      "oceano",
      "ocean",
      "agua",
      "water",
      "hielo",
      "ice",
      "frio",
      "cold",
      "rio",
      "river",
      "lluvia",
      "rain",
    ],
  },
  {
    value: "moss",
    words: [
      "bosque",
      "forest",
      "selva",
      "jungle",
      "verde",
      "green",
      "planta",
      "plant",
      "vida",
      "life",
      "musgo",
      "moss",
      "hoja",
      "leaf",
    ],
  },
  {
    value: "aurora",
    words: [
      "aurora",
      "noche",
      "night",
      "sueno",
      "dream",
      "violeta",
      "violet",
      "magia",
      "magic",
      "neon",
      "cosmos",
    ],
  },
];

const calmWords = [
  "calma",
  "calm",
  "tranquilo",
  "tranquila",
  "quiet",
  "suave",
  "soft",
  "zen",
  "lento",
  "slow",
  "paz",
  "peace",
];
const stormWords = [
  "caos",
  "chaos",
  "tormenta",
  "storm",
  "energia",
  "energy",
  "rapido",
  "fast",
  "explosion",
  "furia",
  "rage",
  "volcan",
  "volcano",
];

/** Lowercase, strip accents and split into words. */
export function tokenize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function pick<T extends string>(
  rules: readonly Rule<T>[],
  tokens: readonly string[],
) {
  for (const rule of rules) {
    const hit = rule.words.find((word) => tokens.includes(word));
    if (hit) {
      return { value: rule.value, hit };
    }
  }
  return null;
}

function hashText(text: string) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function interpret(prompt: string): AetherReading {
  const tokens = tokenize(prompt);
  const shape = pick(shapeRules, tokens);
  const palette = pick(paletteRules, tokens);
  const calm = tokens.find((token) => calmWords.includes(token));
  const storm = tokens.find((token) => stormWords.includes(token));
  const matched = [shape?.hit, palette?.hit, calm, storm].filter(
    (word): word is string => Boolean(word),
  );
  const seed = hashText(tokens.join(" "));

  return {
    shape: shape?.value ?? aetherShapes[seed % aetherShapes.length],
    palette:
      palette?.value ??
      aetherPalettes[Math.floor(seed / 7) % aetherPalettes.length],
    energy: storm ? 0.95 : calm ? 0.2 : 0.35 + ((seed >>> 3) % 40) / 100,
    matched: [...new Set(matched)],
    improvised: matched.length === 0,
  };
}

/** Prompt ids offered as one-click examples; their text is in messages. */
export const aetherPresets = ["nebula", "planet", "storm", "bloom"] as const;
export type AetherPresetId = (typeof aetherPresets)[number];

/** Ways of working shown in the "how" section. */
export const aetherSteps = ["read", "shape", "render"] as const;

/** Studies shown in the gallery section: ready-made scenes. */
export const aetherStudies: Record<AetherShape, AetherScene> = {
  sphere: { shape: "sphere", palette: "moss", energy: 0.35 },
  torus: { shape: "torus", palette: "aurora", energy: 0.7 },
  helix: { shape: "helix", palette: "ember", energy: 0.5 },
  galaxy: { shape: "galaxy", palette: "tide", energy: 0.45 },
  lattice: { shape: "lattice", palette: "aurora", energy: 0.25 },
  wave: { shape: "wave", palette: "ember", energy: 0.85 },
};
