"use client";

import type { PointerEvent, ReactNode } from "react";
import styles from "./orbit.module.css";

type OrbitSpotlightProps = { children: ReactNode };

/**
 * Feeds the pointer position to CSS so each bento tile can draw a soft glow
 * that follows the cursor. The effect is purely decorative: without a fine
 * pointer or with reduced motion the glow stays hidden.
 */
export function OrbitSpotlight({ children }: OrbitSpotlightProps) {
  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") {
      return;
    }
    const grid = event.currentTarget;
    for (const tile of grid.querySelectorAll<HTMLElement>("[data-tile]")) {
      const box = tile.getBoundingClientRect();
      tile.style.setProperty("--x", `${event.clientX - box.left}px`);
      tile.style.setProperty("--y", `${event.clientY - box.top}px`);
    }
  }

  return (
    <div className={styles.bento} onPointerMove={onMove} data-bento>
      {children}
    </div>
  );
}
