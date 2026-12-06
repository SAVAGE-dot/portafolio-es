export const services = [
  { id: "full-stack" },
  { id: "enterprise" },
  { id: "apis" },
  { id: "modernization" },
  { id: "performance" },
  { id: "consulting" },
] as const;

export type ServiceId = (typeof services)[number]["id"];
