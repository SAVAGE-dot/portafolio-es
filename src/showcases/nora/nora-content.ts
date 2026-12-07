import type { ShowcasePhoto } from "../shared/photo-credits";

/**
 * Structural data for the NŌRA showcase. Sentences live in the `Nora` message
 * namespace. The brand and every product here are fictional.
 */
export const noraSections = ["ritual", "shelf", "ingredients", "tray"] as const;

export const noraSkin = ["dry", "balanced", "oily"] as const;
export const noraFocus = ["hydration", "calm", "glow"] as const;
export const noraMoment = ["morning", "night"] as const;
export type NoraSkin = (typeof noraSkin)[number];
export type NoraFocus = (typeof noraFocus)[number];
export type NoraMoment = (typeof noraMoment)[number];

export const noraQuestions = [
  { id: "skin", options: noraSkin },
  { id: "focus", options: noraFocus },
  { id: "moment", options: noraMoment },
] as const;

export const noraSteps = ["cleanse", "prep", "treat", "seal"] as const;
export type NoraStep = (typeof noraSteps)[number];

export type NoraVesselKind = "tube" | "pump" | "mist" | "dropper" | "jar";

export const noraProducts = [
  { id: "alba", step: "cleanse", kind: "tube", tone: "#E7DCCB" },
  { id: "brote", step: "cleanse", kind: "pump", tone: "#C9D5C1" },
  { id: "rocio", step: "prep", kind: "mist", tone: "#DCE5E4" },
  { id: "luna", step: "treat", kind: "dropper", tone: "#E9D2CB" },
  { id: "sereno", step: "treat", kind: "dropper", tone: "#D5DBCB" },
  { id: "nube", step: "seal", kind: "jar", tone: "#F0E9DF" },
  { id: "velo", step: "seal", kind: "pump", tone: "#E4D5C4" },
] as const satisfies readonly {
  id: string;
  step: NoraStep;
  kind: NoraVesselKind;
  tone: `#${string}`;
}[];
export type NoraProductId = (typeof noraProducts)[number]["id"];

export const noraSizes = [30, 50] as const;
export type NoraSize = (typeof noraSizes)[number];

export const noraIngredients = [
  "white-tea",
  "rice-water",
  "camellia",
  "oat",
  "kaolin",
] as const;
export type NoraIngredientId = (typeof noraIngredients)[number];

export function getNoraProduct(id: NoraProductId) {
  const product = noraProducts.find((entry) => entry.id === id);
  if (!product) {
    throw new Error(`Unknown NŌRA product: ${id}`);
  }
  return product;
}

type Answers = { skin: NoraSkin; focus: NoraFocus; moment: NoraMoment };

/**
 * Deterministic routine from three answers. Skin picks the cleanser and the
 * finishing texture, focus picks the treatment, and the moment decides whether
 * the prep mist is part of it. This is a sensory guide, never skin advice.
 */
export function buildRoutine({
  skin,
  focus,
  moment,
}: Answers): readonly NoraProductId[] {
  const cleanse: NoraProductId = skin === "oily" ? "brote" : "alba";
  const treat: NoraProductId = focus === "glow" ? "luna" : "sereno";
  const seal: NoraProductId = skin === "oily" ? "velo" : "nube";

  return moment === "night"
    ? [cleanse, "rocio", treat, seal]
    : [cleanse, treat, seal];
}

/** CC0 reference photographs of botanicals. They are not NORA products. */
export const noraPhotoIds = ["blossom", "succulent", "cosmos"] as const;
export type NoraPhotoId = (typeof noraPhotoIds)[number];

const commons = "https://commons.wikimedia.org/wiki/File:";

export const noraPhotos: Record<NoraPhotoId, ShowcasePhoto> = {
  blossom: {
    src: "/showcase/nora/blossom.jpg",
    width: 1920,
    height: 1200,
    credit: "Christian Widell",
    page: `${commons}White_flowers_in_close-up_(Unsplash).jpg`,
  },
  succulent: {
    src: "/showcase/nora/succulent.jpg",
    width: 1800,
    height: 1200,
    credit: "Erol Ahmed",
    page: `${commons}Succulent_center_in_macro_(Unsplash).jpg`,
  },
  cosmos: {
    src: "/showcase/nora/cosmos.jpg",
    width: 1920,
    height: 1280,
    credit: "Surachet Khaoropwongchai",
    page: `${commons}Wistful_white_flower_(Unsplash).jpg`,
  },
};
