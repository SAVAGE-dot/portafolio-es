/**
 * Structural data for the WANDER showcase. Sentences live in the `Wander`
 * message namespace. WANDER is a fictional travel studio: the destinations are
 * invented places drawn as original SVG scenes, not photographs of real ones.
 */
export const wanderSections = ["destinations", "planner", "notes"] as const;
export type WanderSection = (typeof wanderSections)[number];

export const wanderDestinations = ["bruma", "ambar", "faro", "cima"] as const;
export type WanderDestination = (typeof wanderDestinations)[number];

export const wanderTimes = ["dawn", "day", "dusk", "night"] as const;
export type WanderTime = (typeof wanderTimes)[number];

export const wanderInterests = [
  "nature",
  "culture",
  "food",
  "photo",
  "calm",
] as const;
export type WanderInterest = (typeof wanderInterests)[number];

export const wanderPaces = ["relaxed", "balanced", "intense"] as const;
export type WanderPace = (typeof wanderPaces)[number];
/** Activities planned per day for each pace. */
export const wanderPaceLoad: Record<WanderPace, number> = {
  relaxed: 1,
  balanced: 2,
  intense: 3,
};

export const wanderNotes = ["light", "slow", "quiet"] as const;
export type WanderNote = (typeof wanderNotes)[number];

export const minDays = 3;
export const maxDays = 12;
export const defaultDays = 6;

export type WanderDay = {
  day: number;
  destination: WanderDestination;
  interests: readonly WanderInterest[];
};

/**
 * Builds a day-by-day draft. Days are shared between the chosen destinations
 * in order, and each day takes as many interests as the pace allows, cycling
 * through the chosen ones (or all of them when none is chosen).
 */
export function buildItinerary(input: {
  destinations: readonly WanderDestination[];
  days: number;
  pace: WanderPace;
  interests: readonly WanderInterest[];
}): readonly WanderDay[] {
  const { destinations, days, pace } = input;
  if (destinations.length === 0) {
    return [];
  }
  const pool = input.interests.length > 0 ? input.interests : wanderInterests;
  const load = wanderPaceLoad[pace];
  const result: WanderDay[] = [];
  let cursor = 0;

  for (let index = 0; index < days; index += 1) {
    const destination =
      destinations[Math.floor((index * destinations.length) / days)] ??
      destinations[0];
    const picks: WanderInterest[] = [];
    for (let slot = 0; slot < load; slot += 1) {
      picks.push(pool[cursor % pool.length]);
      cursor += 1;
    }
    result.push({
      day: index + 1,
      destination,
      interests: [...new Set(picks)],
    });
  }
  return result;
}
