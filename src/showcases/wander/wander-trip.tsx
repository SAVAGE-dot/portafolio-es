"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { wanderDestinations, type WanderDestination } from "./wander-content";

type TripApi = {
  destinations: readonly WanderDestination[];
  has: (id: WanderDestination) => boolean;
  toggle: (id: WanderDestination) => void;
  clear: () => void;
};

const TripContext = createContext<TripApi | null>(null);

export function useWanderTrip() {
  const api = useContext(TripContext);
  if (!api) {
    throw new Error("useWanderTrip needs WanderTripProvider");
  }
  return api;
}

/**
 * Destinations picked in the explorer, shared with the planner. Memory only:
 * nothing is booked or saved.
 */
export function WanderTripProvider({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<readonly WanderDestination[]>([]);

  const toggle = useCallback((id: WanderDestination) => {
    setPicked((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    );
  }, []);
  const clear = useCallback(() => setPicked([]), []);

  const api = useMemo<TripApi>(() => {
    // Keep a stable, catalogue order so the itinerary does not depend on the
    // order in which destinations were clicked.
    const destinations = wanderDestinations.filter((id) => picked.includes(id));
    return {
      destinations,
      has: (id) => destinations.includes(id),
      toggle,
      clear,
    };
  }, [picked, toggle, clear]);

  return <TripContext.Provider value={api}>{children}</TripContext.Provider>;
}
