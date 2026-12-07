/**
 * Structural data and pure logic for the PULSE showcase. PULSE is a fictional
 * festival: the artists, schedule and prices are invented for the demo and the
 * pages say so. Nothing here is a real booking or a real sale. Sentences live
 * in the `Pulse` message namespace.
 */
export const pulseSections = [
  "lineup",
  "schedule",
  "tickets",
  "manifesto",
] as const;
export type PulseSection = (typeof pulseSections)[number];

export const pulseDays = [1, 2, 3] as const;
export type PulseDay = (typeof pulseDays)[number];

export const pulseStages = ["foundry", "basement", "rooftop"] as const;
export type PulseStage = (typeof pulseStages)[number];

export const pulseGenres = [
  "techno",
  "cumbia",
  "punk",
  "electronica",
  "hiphop",
  "folk",
] as const;
export type PulseGenre = (typeof pulseGenres)[number];

export const pulseTiers = ["headliner", "second", "small"] as const;
export type PulseTier = (typeof pulseTiers)[number];

export type PulseArtist = {
  id: string;
  name: string;
  tier: PulseTier;
  genre: PulseGenre;
  day: PulseDay;
  stage: PulseStage;
  /** Start time as "HH:MM". */
  start: string;
  minutes: number;
};

export const pulseArtists: readonly PulseArtist[] = [
  {
    id: "hiedra",
    name: "Hiedra",
    tier: "small",
    genre: "folk",
    day: 1,
    stage: "basement",
    start: "17:00",
    minutes: 45,
  },
  {
    id: "mala-marea",
    name: "Mala Marea",
    tier: "second",
    genre: "punk",
    day: 1,
    stage: "rooftop",
    start: "18:30",
    minutes: 60,
  },
  {
    id: "orquesta-zinc",
    name: "Orquesta Zinc",
    tier: "second",
    genre: "folk",
    day: 1,
    stage: "foundry",
    start: "19:00",
    minutes: 75,
  },
  {
    id: "nimbo-sur",
    name: "Nimbo Sur",
    tier: "headliner",
    genre: "cumbia",
    day: 1,
    stage: "foundry",
    start: "21:30",
    minutes: 90,
  },
  {
    id: "polvora-rosa",
    name: "Pólvora Rosa",
    tier: "small",
    genre: "punk",
    day: 2,
    stage: "rooftop",
    start: "17:30",
    minutes: 50,
  },
  {
    id: "los-hornos",
    name: "Los Hornos",
    tier: "second",
    genre: "hiphop",
    day: 2,
    stage: "basement",
    start: "18:45",
    minutes: 60,
  },
  {
    id: "vera-cruce",
    name: "Vera Cruce",
    tier: "second",
    genre: "folk",
    day: 2,
    stage: "rooftop",
    start: "19:15",
    minutes: 60,
  },
  {
    id: "acido-floral",
    name: "Ácido Floral",
    tier: "headliner",
    genre: "techno",
    day: 2,
    stage: "foundry",
    start: "21:00",
    minutes: 100,
  },
  {
    id: "calle-muda",
    name: "Calle Muda",
    tier: "small",
    genre: "hiphop",
    day: 3,
    stage: "basement",
    start: "16:30",
    minutes: 45,
  },
  {
    id: "quimera-404",
    name: "Quimera 404",
    tier: "small",
    genre: "electronica",
    day: 3,
    stage: "basement",
    start: "18:00",
    minutes: 60,
  },
  {
    id: "dj-parpadeo",
    name: "DJ Parpadeo",
    tier: "second",
    genre: "techno",
    day: 3,
    stage: "rooftop",
    start: "19:00",
    minutes: 90,
  },
  {
    id: "totem-electrico",
    name: "Tótem Eléctrico",
    tier: "headliner",
    genre: "electronica",
    day: 3,
    stage: "foundry",
    start: "20:45",
    minutes: 100,
  },
];

export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function formatTime(total: number) {
  const hours = Math.floor(total / 60) % 24;
  return `${String(hours).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function endTime(artist: PulseArtist) {
  return formatTime(toMinutes(artist.start) + artist.minutes);
}

export function artistById(id: string) {
  return pulseArtists.find((artist) => artist.id === id);
}

/** Pairs of planned sets that overlap on the same day. */
export function findClashes(ids: readonly string[]) {
  const chosen = ids
    .map(artistById)
    .filter((artist): artist is PulseArtist => Boolean(artist));
  const clashes: [PulseArtist, PulseArtist][] = [];
  for (let a = 0; a < chosen.length; a += 1) {
    for (let b = a + 1; b < chosen.length; b += 1) {
      const one = chosen[a];
      const two = chosen[b];
      if (one.day !== two.day) {
        continue;
      }
      const oneStart = toMinutes(one.start);
      const twoStart = toMinutes(two.start);
      if (
        oneStart < twoStart + two.minutes &&
        twoStart < oneStart + one.minutes
      ) {
        clashes.push([one, two]);
      }
    }
  }
  return clashes;
}

export function daysOfPlan(ids: readonly string[]) {
  return pulseDays.filter((day) =>
    ids.some((id) => artistById(id)?.day === day),
  );
}

/* Tickets: demo rates in sol, not a real price list. */
export const pulseTickets = ["day", "weekend", "front"] as const;
export type PulseTicket = (typeof pulseTickets)[number];

export const ticketPrice: Record<PulseTicket, number> = {
  day: 140,
  weekend: 340,
  front: 520,
};

export const shuttlePrice = 25;
export const maxPerTicket = 8;

export type TicketCart = Record<PulseTicket, number> & { shuttle: number };

export const emptyCart: TicketCart = {
  day: 0,
  weekend: 0,
  front: 0,
  shuttle: 0,
};

export function cartTotal(cart: TicketCart) {
  return (
    cart.day * ticketPrice.day +
    cart.weekend * ticketPrice.weekend +
    cart.front * ticketPrice.front +
    cart.shuttle * shuttlePrice
  );
}

export type Suggestion = {
  kind: "none" | "single" | "passes" | "weekend";
  days: number;
  passes: number;
  weekend: number;
  saving: number;
};

/** What the plan suggests: single-day passes or the three-day pass. */
export function suggest(ids: readonly string[]): Suggestion {
  const days = daysOfPlan(ids).length;
  const passes = days * ticketPrice.day;
  if (days === 0) {
    return {
      kind: "none",
      days,
      passes,
      weekend: ticketPrice.weekend,
      saving: 0,
    };
  }
  if (days === 1) {
    return {
      kind: "single",
      days,
      passes,
      weekend: ticketPrice.weekend,
      saving: 0,
    };
  }
  if (passes > ticketPrice.weekend) {
    return {
      kind: "weekend",
      days,
      passes,
      weekend: ticketPrice.weekend,
      saving: passes - ticketPrice.weekend,
    };
  }
  return {
    kind: "passes",
    days,
    passes,
    weekend: ticketPrice.weekend,
    saving: 0,
  };
}

export const pulseManifesto = ["loud", "close", "raw"] as const;
export const pulseMarquee = [
  "days",
  "stages",
  "fictional",
  "noFilter",
] as const;
