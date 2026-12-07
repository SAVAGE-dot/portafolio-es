"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { planRoute, type HubId, type RoutePlan } from "./nexlog-content";

type NexlogContextValue = {
  from: HubId;
  to: HubId;
  setFrom: (hub: HubId) => void;
  setTo: (hub: HubId) => void;
  setRoute: (from: HubId, to: HubId) => void;
  plan: RoutePlan | null;
};

const NexlogContext = createContext<NexlogContextValue | null>(null);

/** Origin and destination shared by the tracker, the map and the quote. */
export function NexlogProvider({ children }: { children: ReactNode }) {
  const [from, setFrom] = useState<HubId>("lima");
  const [to, setTo] = useState<HubId>("cusco");
  const plan = useMemo(() => planRoute(from, to), [from, to]);
  const value = useMemo(
    () => ({
      from,
      to,
      setFrom,
      setTo,
      setRoute: (nextFrom: HubId, nextTo: HubId) => {
        setFrom(nextFrom);
        setTo(nextTo);
      },
      plan,
    }),
    [from, to, plan],
  );

  return (
    <NexlogContext.Provider value={value}>{children}</NexlogContext.Provider>
  );
}

export function useNexlog() {
  const value = useContext(NexlogContext);
  if (!value) {
    throw new Error("useNexlog must be used inside NexlogProvider");
  }
  return value;
}
