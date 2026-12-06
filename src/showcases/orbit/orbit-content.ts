/**
 * Structural data for the ORBIT showcase. Sentences live in the `Orbit`
 * message namespace. ORBIT is a fictional product: the plans, prices, team
 * and activity numbers below are sample data for a demo, never real figures.
 */
export const orbitSections = ["features", "pricing", "faq", "contact"] as const;
export type OrbitSection = (typeof orbitSections)[number];

export const orbitFeatures = [
  "plan",
  "automate",
  "report",
  "roles",
  "connect",
] as const;
export type OrbitFeatureId = (typeof orbitFeatures)[number];

export const orbitTasks = ["brief", "review", "launch", "retro"] as const;
export type OrbitTaskId = (typeof orbitTasks)[number];
export const orbitTasksDone: readonly OrbitTaskId[] = ["brief", "review"];

export const orbitRanges = ["week", "month"] as const;
export type OrbitRange = (typeof orbitRanges)[number];

/** Illustrative sample series. Seven buckets per range. */
export const orbitActivity: Record<OrbitRange, readonly number[]> = {
  week: [6, 9, 7, 12, 10, 4, 3],
  month: [8, 10, 9, 11, 13, 12, 14],
};

export const orbitDays = ["d1", "d2", "d3", "d4", "d5", "d6", "d7"] as const;

export const orbitPeople = [
  { id: "ada", status: "online", role: "design" },
  { id: "bruno", status: "away", role: "engineering" },
  { id: "carla", status: "online", role: "operations" },
  { id: "dani", status: "away", role: "support" },
  { id: "eli", status: "online", role: "engineering" },
] as const;
export type OrbitPersonId = (typeof orbitPeople)[number]["id"];

export const orbitStatuses = ["all", "online", "away"] as const;
export type OrbitStatusFilter = (typeof orbitStatuses)[number];

export const orbitPlans = [
  { id: "starter", monthly: 0, featured: false },
  { id: "team", monthly: 12, featured: true },
  { id: "business", monthly: 30, featured: false },
] as const;
export type OrbitPlanId = (typeof orbitPlans)[number]["id"];

export const orbitCycles = ["monthly", "annual"] as const;
export type OrbitCycle = (typeof orbitCycles)[number];

/** Demo pricing: the annual cycle shows ten months' worth per year. */
export function orbitPrice(monthly: number, cycle: OrbitCycle) {
  return cycle === "annual" ? Math.round((monthly * 10) / 12) : monthly;
}

export const orbitFaq = ["what", "data", "pricing", "team"] as const;

export const orbitTeamSizes = ["solo", "small", "medium"] as const;
export type OrbitTeamSize = (typeof orbitTeamSizes)[number];

/** Event used by the command palette to switch the billing cycle. */
export const ORBIT_BILLING_EVENT = "orbit:billing";
