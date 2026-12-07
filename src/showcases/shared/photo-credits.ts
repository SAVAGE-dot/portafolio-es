/** A CC0 photograph from Wikimedia Commons, shown with its credit. */
export type ShowcasePhoto = {
  src: string;
  width: number;
  height: number;
  /** Author as given on the Commons page. */
  credit: string;
  /** Commons file page. */
  page: string;
};

export const cc0Url = "https://creativecommons.org/publicdomain/zero/1.0/";
