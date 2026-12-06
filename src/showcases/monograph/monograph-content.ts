/**
 * Structural data for the MONOGRAPH showcase. The photographs are real
 * third-party images released under CC0 1.0 (public domain dedication) and
 * hosted on Wikimedia Commons; each credit below comes from the Commons file
 * page. MONOGRAPH itself is a fictional publication. Titles, alt text and
 * captions live in the `Monograph` message namespace.
 */
export const monographSections = ["series", "gallery", "credits"] as const;
export type MonographSection = (typeof monographSections)[number];

export const monographSeries = ["mass", "void", "edge"] as const;
export type MonographSeries = (typeof monographSeries)[number];

export const monographPhotoIds = [
  "slab",
  "rough",
  "dunes",
  "sand",
  "ridge",
  "docks",
  "forest",
  "sea",
] as const;
export type MonographPhotoId = (typeof monographPhotoIds)[number];

export type MonographPhoto = {
  id: MonographPhotoId;
  series: MonographSeries;
  src: string;
  width: number;
  height: number;
  /** Photographer as credited on the Commons file page. */
  credit: string;
  /** Wikimedia Commons file page, where the CC0 license is stated. */
  page: string;
};

const BASE = "/showcase/monograph";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const monographPhotos: readonly MonographPhoto[] = [
  {
    id: "slab",
    series: "mass",
    src: `${BASE}/slab.jpg`,
    width: 1800,
    height: 1200,
    credit: "Samuel Zeller (samuelzeller)",
    page: `${COMMONS}Concrete_slab_architecture_(Unsplash).jpg`,
  },
  {
    id: "rough",
    series: "mass",
    src: `${BASE}/rough.jpg`,
    width: 1200,
    height: 1713,
    credit: "Joel Filipe (joelfilip)",
    page: `${COMMONS}Rough_concrete_building_(Unsplash).jpg`,
  },
  {
    id: "dunes",
    series: "void",
    src: `${BASE}/dunes.jpg`,
    width: 1200,
    height: 1800,
    credit: "adrian (aows)",
    page: `${COMMONS}Death_Dunes_(Unsplash).jpg`,
  },
  {
    id: "sand",
    series: "void",
    src: `${BASE}/sand.jpg`,
    width: 1800,
    height: 1013,
    credit: "Joe Mania (joemania)",
    page: `${COMMONS}Desert_Dunes_(Unsplash).jpg`,
  },
  {
    id: "ridge",
    series: "void",
    src: `${BASE}/ridge.jpg`,
    width: 1800,
    height: 1197,
    credit: "Cosmic Timetraveler (atw)",
    page: `${COMMONS}Fog-shrouded_mountain_ridge_(Unsplash).jpg`,
  },
  {
    id: "docks",
    series: "edge",
    src: `${BASE}/docks.jpg`,
    width: 1800,
    height: 1245,
    credit: "Zoltan Kovacs (kovacsz1)",
    page: `${COMMONS}City_from_docks_at_night_(Unsplash).jpg`,
  },
  {
    id: "forest",
    series: "edge",
    src: `${BASE}/forest.jpg`,
    width: 1800,
    height: 1200,
    credit: "Ervins Ellins (freakart)",
    page: `${COMMONS}Black_and_white_conifer_forest_(Unsplash).jpg`,
  },
  {
    id: "sea",
    series: "edge",
    src: `${BASE}/sea.jpg`,
    width: 1800,
    height: 1200,
    credit: "Aleks Dahlberg (aleksdahlberg)",
    page: `${COMMONS}Ocean_waves_on_overcast_day_(Unsplash).jpg`,
  },
];

export const monographLicenseUrl =
  "https://creativecommons.org/publicdomain/zero/1.0/";

export function photoById(id: MonographPhotoId) {
  const photo = monographPhotos.find((entry) => entry.id === id);
  if (!photo) {
    throw new Error(`Unknown MONOGRAPH photo: ${id}`);
  }
  return photo;
}

export function photosOfSeries(series: MonographSeries) {
  return monographPhotos.filter((photo) => photo.series === series);
}
