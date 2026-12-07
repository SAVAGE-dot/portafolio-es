import type { ShowcasePhoto } from "../shared/photo-credits";

/**
 * Structural data for the ORIGEN showcase. Sentences live in the `Origen`
 * message namespace. ORIGEN is a fictional café: nothing here is a real menu,
 * and no prices are shown because nothing can be ordered.
 */
export const origenSections = ["menu", "builder", "story", "visit"] as const;
export type OrigenSection = (typeof origenSections)[number];

export const origenCategories = ["coffee", "tea", "bakery"] as const;
export type OrigenCategory = (typeof origenCategories)[number];

type MenuItem = {
  id:
    | "espresso"
    | "cortado"
    | "flatwhite"
    | "affogato"
    | "chai"
    | "earl"
    | "matcha"
    | "croissant"
    | "cinnamon"
    | "alfajor"
    | "toast";
  category: OrigenCategory;
  /** 1 to 5 strength dots, drinks only. */
  strength?: 1 | 2 | 3 | 4 | 5;
  serving: "hot" | "cold" | "either";
};

export const origenMenu = [
  { id: "espresso", category: "coffee", strength: 5, serving: "hot" },
  { id: "cortado", category: "coffee", strength: 4, serving: "hot" },
  { id: "flatwhite", category: "coffee", strength: 3, serving: "either" },
  { id: "affogato", category: "coffee", strength: 3, serving: "cold" },
  { id: "chai", category: "tea", strength: 2, serving: "either" },
  { id: "earl", category: "tea", strength: 2, serving: "hot" },
  { id: "matcha", category: "tea", strength: 3, serving: "either" },
  { id: "croissant", category: "bakery", serving: "hot" },
  { id: "cinnamon", category: "bakery", serving: "hot" },
  { id: "alfajor", category: "bakery", serving: "cold" },
  { id: "toast", category: "bakery", serving: "hot" },
] as const satisfies readonly MenuItem[];
export type OrigenMenuId = (typeof origenMenu)[number]["id"];

export const origenBases = [
  "espresso",
  "flatwhite",
  "coldbrew",
  "chai",
] as const;
export type OrigenBase = (typeof origenBases)[number];

/** Liquid colour per base, used by the cup illustration. */
export const origenBaseColor: Record<OrigenBase, string> = {
  espresso: "#2E1A10",
  flatwhite: "#7B4A2B",
  coldbrew: "#3B2417",
  chai: "#A5693A",
};

export const origenSizes = ["s", "m", "l"] as const;
export type OrigenSize = (typeof origenSizes)[number];
/** Cup height factor and the millilitres printed on the label. */
export const origenSizeSpec: Record<OrigenSize, { scale: number; ml: number }> =
  {
    s: { scale: 0.82, ml: 180 },
    m: { scale: 1, ml: 240 },
    l: { scale: 1.16, ml: 360 },
  };

export const origenMilks = ["whole", "oat", "almond", "none"] as const;
export type OrigenMilk = (typeof origenMilks)[number];
export const origenFoamColor: Record<OrigenMilk, string> = {
  whole: "#F4E7CE",
  oat: "#E6CFA3",
  almond: "#E9D7B8",
  none: "#C9A074",
};

export const origenExtras = ["vanilla", "cinnamon", "shot", "caramel"] as const;
export type OrigenExtra = (typeof origenExtras)[number];

export const origenTemps = ["hot", "iced"] as const;
export type OrigenTemp = (typeof origenTemps)[number];

export const origenRules = ["grind", "mugs", "slow"] as const;
export type OrigenRule = (typeof origenRules)[number];

export const origenSlots = ["morning", "noon", "afternoon"] as const;
export type OrigenSlot = (typeof origenSlots)[number];

export const origenParties = ["one", "small", "large"] as const;
export type OrigenParty = (typeof origenParties)[number];

export const origenHours = ["weekdays", "saturday", "sunday"] as const;
export type OrigenHoursId = (typeof origenHours)[number];

export const origenTicker = ["grind", "roast", "pour", "sip", "stay"] as const;

export type OrigenCustomDrink = {
  base: OrigenBase;
  size: OrigenSize;
  milk: OrigenMilk;
  temp: OrigenTemp;
  extras: readonly OrigenExtra[];
};

export const defaultOrigenDrink: OrigenCustomDrink = {
  base: "flatwhite",
  size: "m",
  milk: "oat",
  temp: "hot",
  extras: [],
};

export type OrigenSlipEntry =
  | { key: number; kind: "menu"; id: OrigenMenuId }
  | { key: number; kind: "custom"; drink: OrigenCustomDrink };

/** CC0 reference photographs of coffee. They are not ORIGEN's own. */
export const origenPhotoIds = ["cup", "green", "latte"] as const;
export type OrigenPhotoId = (typeof origenPhotoIds)[number];

const commons = "https://commons.wikimedia.org/wiki/File:";

export const origenPhotos: Record<OrigenPhotoId, ShowcasePhoto> = {
  cup: {
    src: "/showcase/origen/cup.jpg",
    width: 1920,
    height: 1280,
    credit: "Ross Parmly",
    page: `${commons}Black_coffee_cup_(Unsplash).jpg`,
  },
  green: {
    src: "/showcase/origen/green.jpg",
    width: 1920,
    height: 1280,
    credit: "Clem Onojeghuo",
    page: `${commons}Frothy_coffee_in_a_green_cup_(Unsplash).jpg`,
  },
  latte: {
    src: "/showcase/origen/latte.jpg",
    width: 1920,
    height: 1280,
    credit: "Nathan Dumlao",
    page: `${commons}Coffee_and_Friends_(Unsplash).jpg`,
  },
};
