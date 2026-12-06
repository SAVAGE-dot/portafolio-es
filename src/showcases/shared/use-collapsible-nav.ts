"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

function subscribeNever() {
  return () => {};
}

type CollapsibleNav = {
  /** False on the server and while hydrating, true once JavaScript runs. */
  collapsible: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
};

/**
 * Behavior of a small-screen menu: it only collapses once JavaScript is
 * running, so the links never disappear, and Escape closes it and returns
 * focus to its button. Markup and styling stay with each brand.
 */
export function useCollapsibleNav(): CollapsibleNav {
  const collapsible = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return {
    collapsible,
    open,
    setOpen,
    toggle: () => setOpen((value) => !value),
    toggleRef,
  };
}
