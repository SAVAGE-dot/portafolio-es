/**
 * Functional scope declared by the owner. Lists keep the owner's original
 * order so numbering stays stable; groups only regroup them for reading.
 * Every domain id must appear in exactly one group.
 */
export type DomainGroup<Group extends string, Domain extends string> = {
  readonly id: Group;
  readonly domains: readonly Domain[];
};

export function domainNumber(list: readonly string[], id: string) {
  return String(list.indexOf(id) + 1).padStart(2, "0");
}

export const kipuKitchenStack = [
  { layer: "web", technologies: ["React"] },
  { layer: "backend", technologies: ["PHP", "Laravel"] },
  { layer: "database", technologies: ["MySQL"] },
  { layer: "mobile", technologies: ["Flutter"] },
  { layer: "desktop", technologies: [".NET"] },
  { layer: "invoicing", technologies: ["SUNAT"] },
  { layer: "payments", technologies: ["Niubiz · sandbox"] },
] as const;

export const kipuKitchenPlatforms = [
  { id: "web", technology: "React" },
  { id: "mobile", technology: "Flutter" },
  { id: "desktop", technology: ".NET" },
] as const;

const kipuKitchenGroupList = [
  {
    id: "operations",
    domains: [
      "dashboard",
      "liveOverview",
      "tables",
      "tableOrders",
      "takeaway",
      "menu",
      "dayNightMenus",
      "kitchen",
      "dishReady",
      "cashRegister",
      "cashClosing",
      "sales",
      "reservations",
    ],
  },
  {
    id: "purchasing",
    domains: [
      "purchases",
      "purchaseOrders",
      "suppliers",
      "ingredients",
      "waste",
      "assets",
      "expenses",
    ],
  },
  {
    id: "reporting",
    domains: [
      "generalReports",
      "customReports",
      "attendanceReports",
      "purchaseProjections",
      "historicalComparison",
    ],
  },
  {
    id: "people",
    domains: [
      "attendance",
      "timeClock",
      "shifts",
      "humanResources",
      "accounts",
    ],
  },
  {
    id: "administration",
    domains: [
      "settings",
      "sunat",
      "creditNotes",
      "promotions",
      "menuSchedules",
      "loyalty",
      "niubiz",
    ],
  },
  {
    id: "security",
    domains: [
      "authentication",
      "permissions",
      "auditLogs",
      "allowedNetworks",
      "videoSurveillance",
      "trustedDevices",
    ],
  },
  {
    id: "mobile",
    domains: [
      "mobileOrders",
      "mobileKitchen",
      "delivery",
      "mobileAttendance",
      "mobileInventory",
      "mobileReports",
      "mobileLoyalty",
      "sunatQueue",
      "qrPayments",
      "appLock",
    ],
  },
] as const;

export type KipuKitchenGroup = (typeof kipuKitchenGroupList)[number]["id"];
export type KipuKitchenDomain =
  (typeof kipuKitchenGroupList)[number]["domains"][number];
export const kipuKitchenGroups: readonly DomainGroup<
  KipuKitchenGroup,
  KipuKitchenDomain
>[] = kipuKitchenGroupList;

export const khipuTicketStack = [
  { layer: "frontend", technologies: ["React"] },
  { layer: "backend", technologies: ["Python", "FastAPI"] },
  { layer: "database", technologies: ["MySQL"] },
] as const;

export const khipuTicketDomains = [
  "incidents",
  "requests",
  "problems",
  "changes",
  "releases",
  "cmdb",
  "assets",
  "selfService",
  "knowledge",
  "serviceLevels",
  "analytics",
  "automation",
  "events",
  "availability",
  "capacity",
  "continuity",
  "finance",
  "suppliers",
  "portfolio",
  "demand",
  "security",
  "grc",
  "identity",
  "projects",
  "experience",
  "rbac",
  "audit",
] as const;
export type KhipuTicketDomain = (typeof khipuTicketDomains)[number];

const khipuTicketAreaList = [
  {
    id: "service",
    domains: [
      "incidents",
      "requests",
      "problems",
      "changes",
      "releases",
      "selfService",
      "knowledge",
      "serviceLevels",
    ],
  },
  { id: "configuration", domains: ["cmdb", "assets"] },
  {
    id: "operations",
    domains: ["events", "availability", "capacity", "continuity"],
  },
  {
    id: "governance",
    domains: ["security", "grc", "identity", "rbac", "audit"],
  },
  {
    id: "business",
    domains: ["finance", "suppliers", "portfolio", "demand", "projects"],
  },
  { id: "intelligence", domains: ["analytics", "automation", "experience"] },
] as const satisfies readonly DomainGroup<string, KhipuTicketDomain>[];

export type KhipuTicketArea = (typeof khipuTicketAreaList)[number]["id"];
export const khipuTicketAreas: readonly DomainGroup<
  KhipuTicketArea,
  KhipuTicketDomain
>[] = khipuTicketAreaList;

export const intranetDomains = [
  "news",
  "directory",
  "documents",
  "knowledge",
  "workspaces",
  "calendar",
  "announcements",
  "culture",
  "surveys",
  "onboarding",
  "rooms",
  "selfService",
  "launcher",
  "search",
  "tasks",
  "analytics",
  "administration",
] as const;
export type IntranetDomain = (typeof intranetDomains)[number];

const intranetGroupList = [
  {
    id: "communication",
    domains: ["news", "announcements", "culture", "surveys"],
  },
  { id: "knowledge", domains: ["documents", "knowledge", "search"] },
  {
    id: "collaboration",
    domains: ["workspaces", "calendar", "rooms", "tasks"],
  },
  { id: "people", domains: ["directory", "onboarding", "selfService"] },
  { id: "platform", domains: ["launcher", "analytics", "administration"] },
] as const satisfies readonly DomainGroup<string, IntranetDomain>[];

export type IntranetGroup = (typeof intranetGroupList)[number]["id"];
export const intranetGroups: readonly DomainGroup<
  IntranetGroup,
  IntranetDomain
>[] = intranetGroupList;

export const helpDeskDomains = [
  "inbox",
  "omnichannel",
  "routing",
  "serviceLevels",
  "selfService",
  "knowledge",
  "liveChat",
  "automation",
  "customers",
  "satisfaction",
  "collision",
  "timeTracking",
  "reporting",
  "integrations",
  "administration",
] as const;
export type HelpDeskDomain = (typeof helpDeskDomains)[number];

const helpDeskGroupList = [
  {
    id: "tickets",
    domains: ["inbox", "omnichannel", "routing", "collision", "timeTracking"],
  },
  { id: "service", domains: ["serviceLevels", "administration"] },
  {
    id: "selfService",
    domains: ["selfService", "knowledge", "liveChat", "automation"],
  },
  { id: "customers", domains: ["customers", "satisfaction"] },
  { id: "insights", domains: ["reporting", "integrations"] },
] as const satisfies readonly DomainGroup<string, HelpDeskDomain>[];

export type HelpDeskGroup = (typeof helpDeskGroupList)[number]["id"];
export const helpDeskGroups: readonly DomainGroup<
  HelpDeskGroup,
  HelpDeskDomain
>[] = helpDeskGroupList;
