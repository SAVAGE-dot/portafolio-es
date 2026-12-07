"use client";

import { useEffect } from "react";

/**
 * Pointer-driven polish for the portfolio, delegated from one listener:
 *
 * - `[data-magnetic]` buttons lean a few pixels toward the cursor. The easing
 *   comes from the button's own `transition`, so there is no animation loop.
 * - Cards (`.project-card`, `.impact-card`, `[data-spotlight]`) receive the
 *   cursor position as `--px` and `--py` for the light that follows it.
 *
 * It only runs for a fine mouse and never under reduced motion, so touch,
 * pen, keyboard and assistive technology keep the static interface. All
 * visuals live in `src/styles/interactions.css`.
 */
const MAGNETIC = "[data-magnetic]";
const SPOTLIGHT = ".project-card, .impact-card, [data-spotlight]";
const PULL = 0.22;
const LIMIT = 9;

type Sample = {
  x: number;
  y: number;
  card: HTMLElement | null;
  button: HTMLElement | null;
};

function clamp(value: number) {
  return Math.max(-LIMIT, Math.min(LIMIT, value));
}

export function MicroInteractions() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let magnet: HTMLElement | null = null;
    let sample: Sample | null = null;
    let frame = 0;

    function release() {
      if (magnet) {
        magnet.style.removeProperty("transform");
        magnet = null;
      }
    }

    function apply() {
      frame = 0;
      const current = sample;
      if (!current) {
        return;
      }
      if (current.card) {
        const box = current.card.getBoundingClientRect();
        current.card.style.setProperty("--px", `${current.x - box.left}px`);
        current.card.style.setProperty("--py", `${current.y - box.top}px`);
      }
      if (current.button) {
        const box = current.button.getBoundingClientRect();
        const dx = clamp((current.x - (box.left + box.width / 2)) * PULL);
        const dy = clamp((current.y - (box.top + box.height / 2)) * PULL);
        magnet = current.button;
        magnet.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !fine.matches || calm.matches) {
        release();
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest<HTMLElement>(MAGNETIC) ?? null;
      if (magnet && magnet !== button) {
        release();
      }
      sample = {
        x: event.clientX,
        y: event.clientY,
        card: target?.closest<HTMLElement>(SPOTLIGHT) ?? null,
        button,
      };
      if (!frame) {
        frame = requestAnimationFrame(apply);
      }
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    window.addEventListener("blur", release);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("blur", release);
      cancelAnimationFrame(frame);
      release();
    };
  }, []);

  return null;
}
