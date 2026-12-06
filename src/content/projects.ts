import type { ExperienceId } from "@/content/experience";
import type { ImpactMetricId } from "@/content/impact";
import type { AppLocale } from "@/i18n/routing";

export const publicationStates = [
  "draft",
  "case-study",
  "showcase",
  "overview",
] as const;
export type PublicationState = (typeof publicationStates)[number];

export const projectCategories = [
  "enterprise",
  "documents",
  "operations",
  "modernization",
  "commerce",
  "collaboration",
  "support",
  "independent",
  "personal",
] as const;
export type ProjectCategory = (typeof projectCategories)[number];

/** Top-level grouping used by the project index filter. */
export const projectKinds = [
  "professional",
  "independent",
  "personal",
] as const;
export type ProjectKind = (typeof projectKinds)[number];

/**
 * Authorized screenshots only. Galleries stay empty until the owner supplies
 * images cleared of customer, invoice, tax, employee, and production data.
 */
export type ProjectMedia = {
  src: `/projects/${string}`;
  width: number;
  height: number;
  alt: Readonly<Record<AppLocale, string>>;
};

type CaseStudy = {
  slug: ProfessionalSlug;
  name?: undefined;
  publication: "case-study";
  category: Exclude<ProjectCategory, "independent" | "personal">;
  experienceId: ExperienceId;
  showcase: "featured" | "secondary";
  order: number;
  technologies: readonly string[];
  metricIds: readonly ImpactMetricId[];
  media: readonly ProjectMedia[];
  related?: undefined;
  conceptual: true;
};

type PersonalProject = {
  slug: PersonalSlug;
  name: string;
  publication: "overview";
  category: "personal";
  experienceId?: undefined;
  showcase: "secondary";
  order: number;
  technologies?: undefined;
  metricIds?: undefined;
  media?: undefined;
  related?: undefined;
  conceptual?: undefined;
};

/**
 * Products built outside any employer. Names, stacks, and functional domains
 * are owner-supplied. Availability, deployment, users, and results are not.
 */
type IndependentProduct = {
  slug: IndependentSlug;
  name: string;
  publication: "showcase";
  category: "independent";
  experienceId?: undefined;
  showcase: "flagship";
  order: number;
  technologies: readonly string[];
  metricIds?: undefined;
  media: readonly ProjectMedia[];
  related: readonly ProjectSlug[];
  conceptual: true;
};

export type ProfessionalSlug =
  | "enterprise-erp"
  | "document-management"
  | "legacy-modernization"
  | "corporate-intranet"
  | "enterprise-help-desk"
  | "pos-billing"
  | "ecommerce-platforms";

export type IndependentSlug = "kipukitchen" | "khiputicket";
export type PersonalSlug = "zephyra" | "arm";
export type ProjectSlug = ProfessionalSlug | IndependentSlug | PersonalSlug;
export type Project = CaseStudy | IndependentProduct | PersonalProject;

export const projects = [
  {
    slug: "kipukitchen",
    name: "KipuKitchen",
    publication: "showcase",
    category: "independent",
    showcase: "flagship",
    order: 1,
    technologies: ["React", "Laravel", "MySQL", "Flutter", ".NET"],
    media: [],
    related: ["khiputicket", "pos-billing"],
    conceptual: true,
  },
  {
    slug: "khiputicket",
    name: "KhipuTicket",
    publication: "showcase",
    category: "independent",
    showcase: "flagship",
    order: 2,
    technologies: ["React", "Python", "FastAPI", "MySQL"],
    media: [],
    related: ["kipukitchen", "enterprise-help-desk"],
    conceptual: true,
  },
  {
    slug: "enterprise-erp",
    publication: "case-study",
    category: "enterprise",
    experienceId: "castillo-de-chancay",
    showcase: "featured",
    order: 3,
    technologies: ["Python", "React"],
    metricIds: [],
    media: [],
    conceptual: true,
  },
  {
    slug: "document-management",
    publication: "case-study",
    category: "documents",
    experienceId: "peval-group",
    showcase: "featured",
    order: 4,
    technologies: [".NET", "C#", "SQL Server"],
    metricIds: ["critical-records"],
    media: [],
    conceptual: true,
  },
  {
    slug: "legacy-modernization",
    publication: "case-study",
    category: "modernization",
    experienceId: "retail-consulting",
    showcase: "featured",
    order: 5,
    technologies: ["Node.js", "Java"],
    metricIds: ["processing-speed", "concurrent-users"],
    media: [],
    conceptual: true,
  },
  {
    slug: "corporate-intranet",
    publication: "case-study",
    category: "collaboration",
    experienceId: "grupo-kong",
    showcase: "secondary",
    order: 6,
    technologies: ["Laravel", "Vue.js"],
    metricIds: [],
    media: [],
    conceptual: true,
  },
  {
    slug: "enterprise-help-desk",
    publication: "case-study",
    category: "support",
    experienceId: "grupo-kong",
    showcase: "secondary",
    order: 7,
    technologies: ["Laravel", "Vue.js"],
    metricIds: [],
    media: [],
    conceptual: true,
  },
  {
    slug: "pos-billing",
    publication: "case-study",
    category: "operations",
    experienceId: "castillo-de-chancay",
    showcase: "secondary",
    order: 8,
    technologies: ["React"],
    metricIds: [],
    media: [],
    conceptual: true,
  },
  {
    slug: "ecommerce-platforms",
    publication: "case-study",
    category: "commerce",
    experienceId: "grupo-kong",
    showcase: "secondary",
    order: 9,
    technologies: ["PHP", "Laravel", "Docker"],
    metricIds: ["monthly-transactions"],
    media: [],
    conceptual: true,
  },
  {
    slug: "zephyra",
    name: "ZEPHYRA",
    publication: "overview",
    category: "personal",
    showcase: "secondary",
    order: 10,
  },
  {
    slug: "arm",
    name: "ARM",
    publication: "overview",
    category: "personal",
    showcase: "secondary",
    order: 11,
  },
] as const satisfies readonly Project[];

export type ProjectEntry = (typeof projects)[number];

export type CaseStudyEntry = Extract<
  ProjectEntry,
  { publication: "case-study" }
>;
export type IndependentEntry = Extract<
  ProjectEntry,
  { category: "independent" }
>;
export type PersonalEntry = Extract<ProjectEntry, { category: "personal" }>;

export function isCaseStudy(project: ProjectEntry): project is CaseStudyEntry {
  return project.publication === "case-study";
}

export function projectKind(project: ProjectEntry): ProjectKind {
  switch (project.category) {
    case "independent":
      return "independent";
    case "personal":
      return "personal";
    default:
      return "professional";
  }
}

export function projectsOfKind(kind: ProjectKind) {
  return projects.filter((project) => projectKind(project) === kind);
}

export const independentProducts = projects.filter(
  (project): project is IndependentEntry => project.category === "independent",
);

export const personalProjects = projects.filter(
  (project): project is PersonalEntry => project.category === "personal",
);

export const caseStudies = projects.filter(isCaseStudy);

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getCaseStudy(slug: string) {
  const project = getProject(slug);
  if (project?.publication !== "case-study") {
    return undefined;
  }

  return project;
}

export function projectsForExperience(id: ExperienceId) {
  return caseStudies.filter((project) => project.experienceId === id);
}

export function featuredProjects() {
  return caseStudies.filter((project) => project.showcase === "featured");
}

export function secondaryProjects() {
  return projects.filter(
    (project): project is Exclude<ProjectEntry, IndependentEntry> =>
      project.showcase === "secondary",
  );
}

export function nextCaseStudy(slug: ProfessionalSlug) {
  const index = caseStudies.findIndex((project) => project.slug === slug);
  const next = caseStudies[(index + 1) % caseStudies.length];
  if (!next || next.slug === slug) {
    return undefined;
  }

  return next;
}
