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
] as const;
export type VisualStyle = (typeof visualStyles)[number];

export const experiencePhases = ["5D.1", "5D.2", "5D.3", "5D.4"] as const;
export type ExperiencePhase = (typeof experiencePhases)[number];

export type ExperienceSlug = "auren" | "nora" | "voltage" | "orbit";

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
] as const satisfies readonly Experience[];

export type ExperienceEntry = (typeof experiences)[number];

type PlannedExperience = {
  slug: string;
  brand: string;
  industry: Industry;
  styles: readonly VisualStyle[];
  phase: ExperiencePhase;
};

/** First collection, in delivery order. Internal planning only. */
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
    slug: "terraviva",
    brand: "TERRAVIVA",
    industry: "agriculture",
    styles: ["organic"],
    phase: "5D.3",
  },
  {
    slug: "maison-27",
    brand: "MAISON 27",
    industry: "gastronomy",
    styles: ["editorial", "luxury"],
    phase: "5D.3",
  },
  {
    slug: "kinetic",
    brand: "KINETIC",
    industry: "creative-agency",
    styles: ["brutalist"],
    phase: "5D.3",
  },
  {
    slug: "oasis",
    brand: "OASIS",
    industry: "hospitality",
    styles: ["cinematic", "luxury"],
    phase: "5D.3",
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
