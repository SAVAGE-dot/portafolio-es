/**
 * Digital Experiences: independent design and development studies. Brands,
 * copy, and projects inside each experience are fictional. No clients,
 * testimonials, results, or certifications are attributed to them.
 *
 * `experiences` lists only what is built. The gallery, the case route, and the
 * showcase route read it, so nothing unbuilt can reach a card or a link.
 * `experienceRoadmap` holds what is planned and is never rendered.
 */
export const portfolioCategories = [
  "enterprise",
  "independent",
  "experiences",
  "engineering",
] as const;
export type PortfolioCategory = (typeof portfolioCategories)[number];

export const industries = [
  "architecture",
  "cosmetics",
  "automotive",
  "saas",
  "agriculture",
  "gastronomy",
  "creative-agency",
  "hospitality",
  "tourism",
  "education",
  "security",
  "photography",
  "ai",
  "logistics",
  "events",
] as const;
export type Industry = (typeof industries)[number];

export const visualStyles = [
  "editorial",
  "minimal",
  "futuristic",
  "cinematic",
  "bento",
  "organic",
  "luxury",
  "brutalist",
  "retro",
  "creative",
  "immersive",
  "industrial",
] as const;
export type VisualStyle = (typeof visualStyles)[number];

export const experiencePhases = [
  "5D.1",
  "5D.2",
  "5D.3",
  "5D.4",
  "5D.5",
] as const;
export type ExperiencePhase = (typeof experiencePhases)[number];

export type ExperienceSlug =
  | "auren"
  | "nora"
  | "voltage"
  | "orbit"
  | "origen"
  | "wander"
  | "elevate"
  | "ark"
  | "monograph"
  | "aether"
  | "nexlog"
  | "pulse";

type Swatch = {
  id: string;
  hex: `#${string}`;
};

type Experience = {
  slug: ExperienceSlug;
  brand: string;
  industry: Industry;
  styles: readonly VisualStyle[];
  phase: ExperiencePhase;
  order: number;
  technologies: readonly string[];
  fonts: { display: string; text: string };
  palette: readonly Swatch[];
  themeColor: `#${string}`;
};

export const experiences = [
  {
    slug: "auren",
    brand: "AUREN",
    industry: "architecture",
    styles: ["editorial"],
    phase: "5D.1",
    order: 1,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG",
      "next/font",
      "IntersectionObserver",
    ],
    fonts: { display: "Instrument Serif", text: "Hanken Grotesk" },
    palette: [
      { id: "paper", hex: "#EFEBE3" },
      { id: "ink", hex: "#16140F" },
      { id: "travertine", hex: "#CBBFA9" },
      { id: "terracotta", hex: "#9A4524" },
      { id: "pine", hex: "#2F3A33" },
    ],
    themeColor: "#EFEBE3",
  },
  {
    slug: "nora",
    brand: "NŌRA",
    industry: "cosmetics",
    styles: ["minimal"],
    phase: "5D.2",
    order: 2,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG",
      "next/font",
      "CSS scroll-driven animation",
    ],
    fonts: { display: "Jost", text: "Cormorant Garamond" },
    palette: [
      { id: "porcelain", hex: "#F7F3EE" },
      { id: "blush", hex: "#E8CFC6" },
      { id: "sage", hex: "#B9C7B0" },
      { id: "sand", hex: "#D9CBB8" },
      { id: "bark", hex: "#4A3F38" },
    ],
    themeColor: "#F7F3EE",
  },
  {
    slug: "voltage",
    brand: "VOLTAGE",
    industry: "automotive",
    styles: ["futuristic", "cinematic"],
    phase: "5D.2",
    order: 3,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "Canvas 2D",
      "SVG",
      "next/font",
      "CSS scroll-driven animation",
    ],
    fonts: { display: "Oxanium", text: "Barlow" },
    palette: [
      { id: "obsidian", hex: "#08090C" },
      { id: "graphite", hex: "#12151B" },
      { id: "frost", hex: "#E8ECF2" },
      { id: "volt", hex: "#C8FF2E" },
      { id: "ember", hex: "#FF5A1F" },
    ],
    themeColor: "#08090C",
  },
  {
    slug: "orbit",
    brand: "ORBIT",
    industry: "saas",
    styles: ["bento"],
    phase: "5D.2",
    order: 4,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG",
      "next/font",
      "Native dialog",
    ],
    fonts: { display: "Bricolage Grotesque", text: "DM Sans" },
    palette: [
      { id: "cloud", hex: "#F4F5FA" },
      { id: "midnight", hex: "#14163A" },
      { id: "iris", hex: "#5B5BF0" },
      { id: "mint", hex: "#7AE2C4" },
      { id: "apricot", hex: "#FFB38A" },
    ],
    themeColor: "#F4F5FA",
  },
  {
    slug: "origen",
    brand: "ORIGEN",
    industry: "gastronomy",
    styles: ["retro"],
    phase: "5D.3",
    order: 5,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG",
      "next/font",
      "React context",
    ],
    fonts: { display: "Abril Fatface", text: "Courier Prime" },
    palette: [
      { id: "cream", hex: "#F3E6C9" },
      { id: "espresso", hex: "#2B1A12" },
      { id: "brick", hex: "#B8432A" },
      { id: "mustard", hex: "#E0A93B" },
      { id: "teal", hex: "#2F6F66" },
    ],
    themeColor: "#F3E6C9",
  },
  {
    slug: "wander",
    brand: "WANDER",
    industry: "tourism",
    styles: ["cinematic"],
    phase: "5D.3",
    order: 6,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG filters",
      "next/font",
      "CSS scroll-driven animation",
    ],
    fonts: { display: "Bodoni Moda", text: "Manrope" },
    palette: [
      { id: "night", hex: "#0B1013" },
      { id: "fog", hex: "#C9D3D6" },
      { id: "amber", hex: "#F2A65A" },
      { id: "glacier", hex: "#6FA8B8" },
      { id: "deepteal", hex: "#12303A" },
    ],
    themeColor: "#0B1013",
  },
  {
    slug: "elevate",
    brand: "ELEVATE",
    industry: "education",
    styles: ["creative"],
    phase: "5D.3",
    order: 7,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG",
      "next/font",
      "React context",
    ],
    fonts: { display: "Unbounded", text: "Lexend" },
    palette: [
      { id: "paperwhite", hex: "#FFF8EC" },
      { id: "inkblue", hex: "#1B1B2F" },
      { id: "lilac", hex: "#B8A1FF" },
      { id: "lime", hex: "#D6F36B" },
      { id: "coral", hex: "#FF7A59" },
    ],
    themeColor: "#FFF8EC",
  },
  {
    slug: "ark",
    brand: "ARK",
    industry: "security",
    styles: ["futuristic"],
    phase: "5D.4",
    order: 8,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "Canvas 2D",
      "React context",
      "next/font",
    ],
    fonts: { display: "Chakra Petch", text: "JetBrains Mono" },
    palette: [
      { id: "voidblack", hex: "#04060C" },
      { id: "panelnavy", hex: "#0B1020" },
      { id: "signal", hex: "#3DF2FF" },
      { id: "alert", hex: "#FF2E63" },
      { id: "warning", hex: "#FFB02E" },
    ],
    themeColor: "#04060C",
  },
  {
    slug: "monograph",
    brand: "MONOGRAPH",
    industry: "photography",
    styles: ["editorial"],
    phase: "5D.4",
    order: 9,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "next/image",
      "next/font",
      "CC0 photography",
    ],
    fonts: { display: "Playfair Display", text: "Inter" },
    palette: [
      { id: "newsprint", hex: "#EDEAE4" },
      { id: "darkroom", hex: "#0F0F10" },
      { id: "ash", hex: "#9A9894" },
      { id: "silver", hex: "#CFCCC6" },
      { id: "vermilion", hex: "#D9381E" },
    ],
    themeColor: "#EDEAE4",
  },
  {
    slug: "aether",
    brand: "AETHER",
    industry: "ai",
    styles: ["futuristic", "immersive"],
    phase: "5D.4",
    order: 10,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "three.js",
      "WebGL",
      "GLSL shaders",
      "next/font",
    ],
    fonts: { display: "Syne", text: "Figtree" },
    palette: [
      { id: "voidviolet", hex: "#07060F" },
      { id: "aurora", hex: "#8B5CF6" },
      { id: "plasma", hex: "#F472B6" },
      { id: "icecyan", hex: "#67E8F9" },
      { id: "mist", hex: "#E7E3FF" },
    ],
    themeColor: "#07060F",
  },
  {
    slug: "nexlog",
    brand: "NEXLOG",
    industry: "logistics",
    styles: ["industrial"],
    phase: "5D.5",
    order: 11,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "SVG",
      "next/image",
      "next/font",
      "CC0 photography",
    ],
    fonts: { display: "Big Shoulders Display", text: "IBM Plex Sans" },
    palette: [
      { id: "asphalt", hex: "#14181C" },
      { id: "steelgrey", hex: "#1E252B" },
      { id: "concretegrey", hex: "#DCD9D1" },
      { id: "safetyorange", hex: "#FF5A1F" },
      { id: "signalyellow", hex: "#FFC20E" },
    ],
    themeColor: "#14181C",
  },
  {
    slug: "pulse",
    brand: "PULSE",
    industry: "events",
    styles: ["brutalist"],
    phase: "5D.5",
    order: 12,
    technologies: [
      "Next.js",
      "TypeScript",
      "CSS Modules",
      "Variable fonts",
      "React context",
      "next/font",
    ],
    fonts: { display: "Archivo", text: "Space Mono" },
    palette: [
      { id: "acid", hex: "#D7FF1F" },
      { id: "hotpink", hex: "#FF2E93" },
      { id: "electricblue", hex: "#2B3BFF" },
      { id: "rawblack", hex: "#0A0A0A" },
      { id: "rawwhite", hex: "#F4F4EE" },
    ],
    themeColor: "#D7FF1F",
  },
] as const satisfies readonly Experience[];
export type ExperienceEntry = (typeof experiences)[number];

type PlannedExperience = {
  slug: string;
  brand: string;
  industry?: Industry;
  styles?: readonly VisualStyle[];
  phase: ExperiencePhase;
};

/** Planned collection, in delivery order. Internal planning only. */
export const experienceRoadmap = [
  {
    slug: "auren",
    brand: "AUREN",
    industry: "architecture",
    styles: ["editorial"],
    phase: "5D.1",
  },
  {
    slug: "nora",
    brand: "NŌRA",
    industry: "cosmetics",
    styles: ["minimal"],
    phase: "5D.2",
  },
  {
    slug: "voltage",
    brand: "VOLTAGE",
    industry: "automotive",
    styles: ["futuristic", "cinematic"],
    phase: "5D.2",
  },
  {
    slug: "orbit",
    brand: "ORBIT",
    industry: "saas",
    styles: ["bento"],
    phase: "5D.2",
  },
  {
    slug: "origen",
    brand: "ORIGEN",
    industry: "gastronomy",
    styles: ["retro"],
    phase: "5D.3",
  },
  {
    slug: "wander",
    brand: "WANDER",
    industry: "tourism",
    styles: ["cinematic"],
    phase: "5D.3",
  },
  {
    slug: "elevate",
    brand: "ELEVATE",
    industry: "education",
    styles: ["creative"],
    phase: "5D.3",
  },
  {
    slug: "ark",
    brand: "ARK",
    industry: "security",
    styles: ["futuristic"],
    phase: "5D.4",
  },
  {
    slug: "monograph",
    brand: "MONOGRAPH",
    industry: "photography",
    styles: ["editorial"],
    phase: "5D.4",
  },
  {
    slug: "aether",
    brand: "AETHER",
    industry: "ai",
    styles: ["futuristic", "immersive"],
    phase: "5D.4",
  },
  {
    slug: "nexlog",
    brand: "NEXLOG",
    industry: "logistics",
    styles: ["industrial"],
    phase: "5D.5",
  },
  {
    slug: "pulse",
    brand: "PULSE",
    industry: "events",
    styles: ["brutalist"],
    phase: "5D.5",
  },
] as const satisfies readonly PlannedExperience[];

export function getExperience(slug: string) {
  return experiences.find((experience) => experience.slug === slug);
}

export function showcasePath(slug: ExperienceSlug) {
  return `/showcase/${slug}` as const;
}

export function experiencesByOrder() {
  return [...experiences].sort((a, b) => a.order - b.order);
}

/** Industries and styles that at least one built experience uses. */
export function availableIndustries() {
  return industries.filter((industry) =>
    experiences.some((experience) => experience.industry === industry),
  );
}

export function availableStyles() {
  return visualStyles.filter((style) =>
    experiences.some((experience) =>
      experience.styles.some((entry) => entry === style),
    ),
  );
}
