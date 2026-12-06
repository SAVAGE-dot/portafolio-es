import { useCallback, useSyncExternalStore } from "react";

export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
export const finePointerQuery = "(hover: hover) and (pointer: fine)";

/** Media query state that matches the server render until hydration ends. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (callback: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", callback);
      return () => media.removeEventListener("change", callback);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion() {
  return useMediaQuery(reducedMotionQuery);
}

/**
 * Scroll progress through the hero, written by the scroll scene and read by
 * the Engineering Core frame loop. Mutated in place so scrolling never
 * triggers a React render.
 */
export type CoreScroll = {
  progress: number;
};
