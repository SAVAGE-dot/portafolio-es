"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { useReducedMotion, type CoreScroll } from "./motion-preferences";

const CoreScrollContext = createContext<RefObject<CoreScroll> | null>(null);

/** Hero scroll progress, or `null` outside a page with a scroll scene. */
export function useCoreScroll() {
  return useContext(CoreScrollContext);
}

type MotionProviderProps = {
  children: ReactNode;
};

/**
 * Owns the homepage scroll scene. GSAP loads in its own chunk after
 * hydration, never under reduced motion, and only on pages that render this
 * provider. Content is complete and visible before the scene arrives.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const coreScrollRef = useRef<CoreScroll>({ progress: 0 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const coreScroll = coreScrollRef.current;
    if (!root || reducedMotion) {
      return;
    }

    let disposed = false;
    let dispose: (() => void) | undefined;
    let cancelMount: (() => void) | undefined;
    import("./scroll-scene")
      .then(({ mountScrollScene }) => {
        if (disposed) {
          return;
        }
        // Mounting in a later task keeps chunk evaluation and trigger setup
        // from adding up to one long task while WebGL is starting.
        const mount = () => {
          cancelMount = undefined;
          if (!disposed) {
            dispose = mountScrollScene(root, coreScroll);
          }
        };
        if (typeof window.requestIdleCallback === "function") {
          const handle = window.requestIdleCallback(mount, { timeout: 1000 });
          cancelMount = () => window.cancelIdleCallback(handle);
        } else {
          const handle = window.setTimeout(mount, 0);
          cancelMount = () => window.clearTimeout(handle);
        }
      })
      .catch(() => {
        // The page is already complete without the scene.
      });

    return () => {
      disposed = true;
      cancelMount?.();
      dispose?.();
      coreScroll.progress = 0;
    };
  }, [reducedMotion]);

  return (
    <CoreScrollContext value={coreScrollRef}>
      <div ref={rootRef} data-motion-root>
        {children}
      </div>
    </CoreScrollContext>
  );
}
