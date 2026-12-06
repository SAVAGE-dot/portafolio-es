"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  arkReducer,
  initialArkState,
  type ArkAction,
  type ArkState,
} from "./ark-content";

type ArkSimValue = {
  state: ArkState;
  dispatch: Dispatch<ArkAction>;
  /** Whether events are generated on a timer. */
  auto: boolean;
  setAuto: (auto: boolean) => void;
  /** True when the visitor asked the system for reduced motion. */
  reducedMotion: boolean;
};

const ArkSimContext = createContext<ArkSimValue | null>(null);

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useReducedMotionPreference() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => true,
  );
}

/**
 * Shared state for the threat map, the terminal and the dashboard. It is a
 * local simulation: a timer feeds the reducer fake events, and it stays
 * stopped until the visitor asks for it when reduced motion is preferred.
 */
export function ArkSimProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(arkReducer, initialArkState);
  const reducedMotion = useReducedMotionPreference();
  const [choice, setChoice] = useState<boolean | null>(null);
  const auto = choice ?? !reducedMotion;

  useEffect(() => {
    if (!auto) {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        dispatch({ type: "simulate" });
      }
    }, 2600);
    return () => window.clearInterval(timer);
  }, [auto]);

  const setAuto = useCallback((value: boolean) => setChoice(value), []);
  const value = useMemo(
    () => ({ state, dispatch, auto, setAuto, reducedMotion }),
    [state, auto, setAuto, reducedMotion],
  );

  return (
    <ArkSimContext.Provider value={value}>{children}</ArkSimContext.Provider>
  );
}

export function useArkSim() {
  const value = useContext(ArkSimContext);
  if (!value) {
    throw new Error("useArkSim must be used inside ArkSimProvider");
  }
  return value;
}
