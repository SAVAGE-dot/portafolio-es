"use client";

import { useSyncExternalStore } from "react";

function subscribeNever() {
  return () => {};
}

/**
 * False on the server and while hydrating, true afterwards. Interactive
 * widgets use it to hide alternatives only once JavaScript can reveal them.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}
