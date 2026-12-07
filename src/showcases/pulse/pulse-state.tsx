"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type PulseContextValue = {
  plan: readonly string[];
  toggle: (id: string) => void;
  clear: () => void;
};

const PulseContext = createContext<PulseContextValue | null>(null);

/** The visitor's picks from the schedule, shared with the ticket section. */
export function PulseProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<readonly string[]>([]);
  const toggle = useCallback(
    (id: string) =>
      setPlan((current) =>
        current.includes(id)
          ? current.filter((entry) => entry !== id)
          : [...current, id],
      ),
    [],
  );
  const clear = useCallback(() => setPlan([]), []);
  const value = useMemo(() => ({ plan, toggle, clear }), [plan, toggle, clear]);

  return (
    <PulseContext.Provider value={value}>{children}</PulseContext.Provider>
  );
}

export function usePulsePlan() {
  const value = useContext(PulseContext);
  if (!value) {
    throw new Error("usePulsePlan must be used inside PulseProvider");
  }
  return value;
}
