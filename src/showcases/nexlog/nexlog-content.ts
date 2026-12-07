/**
 * Structural data and pure logic for the NEXLOG showcase. NEXLOG is a fictional
 * logistics company. Hubs, routes, transit times, shipments and rates are
 * sample data invented for the demo, and the pages say so. The photographs are
 * real third-party images released under CC0 1.0 and hosted on Wikimedia
 * Commons. Sentences live in the `Nexlog` message namespace.
 */
export const nexlogSections = [
  "track",
  "network",
  "quote",
  "services",
  "credits",
] as const;
export type NexlogSection = (typeof nexlogSections)[number];

/* Photographs */
export const nexlogPhotoIds = [
  "port",
  "aerial",
  "pattern",
  "crates",
  "cargo",
  "highway",
] as const;
export type NexlogPhotoId = (typeof nexlogPhotoIds)[number];

export type NexlogPhoto = {
  id: NexlogPhotoId;
  src: string;
  width: number;
  height: number;
  credit: string;
  page: string;
};

const BASE = "/showcase/nexlog";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const nexlogPhotos: readonly NexlogPhoto[] = [
  {
    id: "port",
    src: `${BASE}/port.jpg`,
    width: 2000,
    height: 1333,
    credit: "Igor Ovsyannykov (igorovsyannykov)",
    page: `${COMMONS}Shipping_containers_in_a_port_(Unsplash).jpg`,
  },
  {
    id: "aerial",
    src: `${BASE}/aerial.jpg`,
    width: 1800,
    height: 1200,
    credit: "chuttersnap (chuttersnap)",
    page: `${COMMONS}Container_terminal_from_above_(Unsplash).jpg`,
  },
  {
    id: "pattern",
    src: `${BASE}/pattern.jpg`,
    width: 1600,
    height: 1157,
    credit: "Guillaume Bolduc (guibolduc)",
    page: `${COMMONS}Shipping_container_pattern_(Unsplash).jpg`,
  },
  {
    id: "crates",
    src: `${BASE}/crates.jpg`,
    width: 1600,
    height: 1043,
    credit: "frank mckenna (frankiefoto)",
    page: `${COMMONS}Crates_(Unsplash).jpg`,
  },
  {
    id: "cargo",
    src: `${BASE}/cargo.jpg`,
    width: 1800,
    height: 1200,
    credit: "chuttersnap (chuttersnap)",
    page: `${COMMONS}Large_cargo_port_(Unsplash).jpg`,
  },
  {
    id: "highway",
    src: `${BASE}/highway.jpg`,
    width: 1800,
    height: 1200,
    credit: "Robson Hatsukami Morgan (robsonhmorgan)",
    page: `${COMMONS}Highway_395,_Indio,_United_States_(Unsplash).jpg`,
  },
];

export const nexlogLicenseUrl =
  "https://creativecommons.org/publicdomain/zero/1.0/";

export function nexlogPhoto(id: NexlogPhotoId) {
  const photo = nexlogPhotos.find((entry) => entry.id === id);
  if (!photo) {
    throw new Error(`Unknown NEXLOG photo: ${id}`);
  }
  return photo;
}

/* Network */
export const hubIds = [
  "iquitos",
  "piura",
  "trujillo",
  "pucallpa",
  "lima",
  "huancayo",
  "cusco",
  "arequipa",
  "tacna",
] as const;
export type HubId = (typeof hubIds)[number];

export type Hub = {
  id: HubId;
  name: string;
  /** Schematic position in [0, 1]; roughly north-west to south-east. */
  x: number;
  y: number;
};

export const hubs: readonly Hub[] = [
  { id: "iquitos", name: "Iquitos", x: 0.66, y: 0.05 },
  { id: "piura", name: "Piura", x: 0.05, y: 0.15 },
  { id: "trujillo", name: "Trujillo", x: 0.18, y: 0.33 },
  { id: "pucallpa", name: "Pucallpa", x: 0.56, y: 0.35 },
  { id: "lima", name: "Lima", x: 0.34, y: 0.57 },
  { id: "huancayo", name: "Huancayo", x: 0.5, y: 0.58 },
  { id: "cusco", name: "Cusco", x: 0.76, y: 0.67 },
  { id: "arequipa", name: "Arequipa", x: 0.8, y: 0.85 },
  { id: "tacna", name: "Tacna", x: 0.9, y: 0.95 },
];

export function hubName(id: HubId) {
  return hubs.find((hub) => hub.id === id)?.name ?? id;
}

export type RouteMode = "road" | "air";

export type RouteEdge = {
  from: HubId;
  to: HubId;
  mode: RouteMode;
  /** Sample transit time in hours. */
  hours: number;
};

export const routeEdges: readonly RouteEdge[] = [
  { from: "piura", to: "trujillo", mode: "road", hours: 8 },
  { from: "trujillo", to: "lima", mode: "road", hours: 9 },
  { from: "piura", to: "lima", mode: "air", hours: 3 },
  { from: "lima", to: "huancayo", mode: "road", hours: 7 },
  { from: "lima", to: "arequipa", mode: "road", hours: 16 },
  { from: "lima", to: "cusco", mode: "air", hours: 3 },
  { from: "lima", to: "iquitos", mode: "air", hours: 4 },
  { from: "huancayo", to: "pucallpa", mode: "road", hours: 11 },
  { from: "huancayo", to: "cusco", mode: "road", hours: 10 },
  { from: "pucallpa", to: "iquitos", mode: "air", hours: 5 },
  { from: "cusco", to: "arequipa", mode: "road", hours: 9 },
  { from: "arequipa", to: "tacna", mode: "road", hours: 6 },
];

export type RoutePlan = {
  path: readonly HubId[];
  legs: readonly RouteEdge[];
  hours: number;
  airLegs: number;
};

/** Shortest route by sample transit time (Dijkstra). Null if unreachable. */
export function planRoute(from: HubId, to: HubId): RoutePlan | null {
  const distance = new Map<HubId, number>(hubIds.map((id) => [id, Infinity]));
  const previous = new Map<HubId, { hub: HubId; edge: RouteEdge }>();
  const pending = new Set<HubId>(hubIds);
  distance.set(from, 0);

  while (pending.size > 0) {
    let current: HubId | null = null;
    for (const id of pending) {
      if (
        current === null ||
        (distance.get(id) ?? Infinity) < (distance.get(current) ?? Infinity)
      ) {
        current = id;
      }
    }
    if (current === null || (distance.get(current) ?? Infinity) === Infinity) {
      break;
    }
    pending.delete(current);
    for (const edge of routeEdges) {
      const next =
        edge.from === current
          ? edge.to
          : edge.to === current
            ? edge.from
            : null;
      if (next && pending.has(next)) {
        const candidate = (distance.get(current) ?? 0) + edge.hours;
        if (candidate < (distance.get(next) ?? Infinity)) {
          distance.set(next, candidate);
          previous.set(next, { hub: current, edge });
        }
      }
    }
  }

  if ((distance.get(to) ?? Infinity) === Infinity) {
    return null;
  }
  const path: HubId[] = [to];
  const legs: RouteEdge[] = [];
  let cursor = to;
  while (cursor !== from) {
    const step = previous.get(cursor);
    if (!step) {
      return null;
    }
    legs.unshift(step.edge);
    path.unshift(step.hub);
    cursor = step.hub;
  }
  return {
    path,
    legs,
    hours: distance.get(to) ?? 0,
    airLegs: legs.filter((leg) => leg.mode === "air").length,
  };
}

export function edgeInPlan(plan: RoutePlan | null, edge: RouteEdge) {
  return Boolean(plan?.legs.includes(edge));
}

/* Shipments */
export const shipmentSteps = [
  "registered",
  "pickup",
  "originHub",
  "transit",
  "destHub",
  "outForDelivery",
  "delivered",
] as const;
export type ShipmentStep = (typeof shipmentSteps)[number];

export type Shipment = {
  code: string;
  from: HubId;
  to: HubId;
  service: NexlogService;
  /** Index in `shipmentSteps` of the last step reached. */
  reached: number;
};

/** Sample moments for each step: day of the shipment and local time. */
export const stepMoments: readonly { day: number; time: string }[] = [
  { day: 1, time: "08:10" },
  { day: 1, time: "11:40" },
  { day: 1, time: "15:25" },
  { day: 2, time: "06:05" },
  { day: 3, time: "09:30" },
  { day: 3, time: "13:00" },
  { day: 3, time: "16:45" },
];

export const shipments: readonly Shipment[] = [
  {
    code: "NX-48201",
    from: "lima",
    to: "cusco",
    service: "express",
    reached: 6,
  },
  {
    code: "NX-48202",
    from: "trujillo",
    to: "arequipa",
    service: "standard",
    reached: 3,
  },
  {
    code: "NX-48203",
    from: "piura",
    to: "tacna",
    service: "economy",
    reached: 1,
  },
];

export function findShipment(raw: string) {
  const code = raw.trim().toUpperCase();
  return shipments.find((shipment) => shipment.code === code) ?? null;
}

/** Hub where a step takes place for a given shipment. */
export function stepPlace(shipment: Shipment, step: ShipmentStep): HubId {
  switch (step) {
    case "registered":
    case "pickup":
    case "originHub":
      return shipment.from;
    case "transit": {
      const plan = planRoute(shipment.from, shipment.to);
      const path = plan?.path ?? [shipment.from, shipment.to];
      return path[Math.floor(path.length / 2)] ?? shipment.from;
    }
    default:
      return shipment.to;
  }
}

/* Quote simulator */
export const nexlogServices = ["economy", "standard", "express"] as const;
export type NexlogService = (typeof nexlogServices)[number];

export const parcelSizes = ["small", "medium", "large", "pallet"] as const;
export type ParcelSize = (typeof parcelSizes)[number];

const serviceRates: Record<
  NexlogService,
  { base: number; perKg: number; speed: number; handling: number }
> = {
  economy: { base: 12, perKg: 0.6, speed: 1.8, handling: 24 },
  standard: { base: 18, perKg: 0.9, speed: 1.3, handling: 12 },
  express: { base: 30, perKg: 1.5, speed: 0.9, handling: 6 },
};

const sizeFactor: Record<ParcelSize, number> = {
  small: 1,
  medium: 1.4,
  large: 2.1,
  pallet: 4.5,
};

export type QuoteInput = {
  plan: RoutePlan;
  kg: number;
  service: NexlogService;
  size: ParcelSize;
  fragile: boolean;
  pickup: boolean;
};

export type QuoteResult = {
  total: number;
  lines: {
    id: "base" | "weight" | "air" | "fragile" | "pickup";
    amount: number;
  }[];
  transitHours: number;
  days: number;
};

/** Illustrative price in sol. Demo rates, not a real tariff. */
export function quote({
  plan,
  kg,
  service,
  size,
  fragile,
  pickup,
}: QuoteInput): QuoteResult {
  const rate = serviceRates[service];
  const factor = sizeFactor[size];
  const base = rate.base * factor;
  const weight = kg * rate.perKg * (plan.hours / 10) * factor;
  const air = plan.airLegs * 8;
  const subtotal = base + weight + air;
  const fragileFee = fragile ? subtotal * 0.1 : 0;
  const pickupFee = pickup ? 12 : 0;
  const transitHours = Math.round(plan.hours * rate.speed + rate.handling);
  return {
    total: subtotal + fragileFee + pickupFee,
    lines: [
      { id: "base" as const, amount: base },
      { id: "weight" as const, amount: weight },
      ...(air > 0 ? [{ id: "air" as const, amount: air }] : []),
      ...(fragile ? [{ id: "fragile" as const, amount: fragileFee }] : []),
      ...(pickup ? [{ id: "pickup" as const, amount: pickupFee }] : []),
    ],
    transitHours,
    days: Math.max(1, Math.ceil(transitHours / 24)),
  };
}

export const nexlogServiceCards = ["road", "port", "storage"] as const;
export const nexlogServicePhotos: Record<
  (typeof nexlogServiceCards)[number],
  NexlogPhotoId
> = { road: "highway", port: "cargo", storage: "crates" };
