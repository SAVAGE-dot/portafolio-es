export const experience = [
  {
    id: "castillo-de-chancay",
    organization: "Castillo de Chancay",
    roleId: "techLead",
    start: "2026-08",
    end: "2026-10",
    additionalTechnologies: [],
  },
  {
    id: "retail-consulting",
    organization: "Software Consultant — Retail and Shopping Centers",
    roleId: "leadFullStack",
    start: "2025-12",
    end: "2026-07",
    additionalTechnologies: ["Android"],
  },
  {
    id: "peval-group",
    organization: "Peval Group",
    roleId: "dotnetBackend",
    start: "2025-09",
    end: "2025-11",
    additionalTechnologies: [],
  },
  {
    id: "grupo-kong",
    organization: "Grupo Kong",
    roleId: "fullStack",
    start: "2022-12",
    end: "2025-06",
    additionalTechnologies: [],
  },
] as const;

export type ExperienceId = (typeof experience)[number]["id"];
export type RoleId = (typeof experience)[number]["roleId"];

export function getExperience(id: ExperienceId) {
  const entry = experience.find((item) => item.id === id);
  if (!entry) {
    throw new Error(`Unknown experience: ${id}`);
  }

  return entry;
}
