import type { ExperienceId } from "@/content/experience";

export const impactMetrics = [
  {
    id: "critical-records",
    value: "500K+",
    experienceId: "peval-group",
  },
  {
    id: "processing-speed",
    value: "40%",
    experienceId: "retail-consulting",
  },
  {
    id: "concurrent-users",
    value: "10K+",
    experienceId: "retail-consulting",
  },
  {
    id: "monthly-transactions",
    value: "50K+",
    experienceId: "grupo-kong",
  },
] as const satisfies readonly {
  id: string;
  value: string;
  experienceId: ExperienceId;
}[];

export type ImpactMetricId = (typeof impactMetrics)[number]["id"];
