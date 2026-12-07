"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import styles from "./pulse.module.css";

type PulseWordProps = { word: string };

/**
 * Decorative kinetic headline. Each letter is a variable-font glyph whose
 * width and weight swell as the pointer approaches. Without a pointer, or
 * with reduced motion, CSS takes over (a slow wave, or still). The brand name
 * is exposed once elsewhere, so this is hidden from assistive technology.
 */
export function PulseWord({ word }: PulseWordProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  const onMove = (event: PointerEvent<HTMLParagraphElement>) => {
    const root = ref.current;
    if (!root) {
      return;
    }
    root.setAttribute("data-live", "");
    const reach = Math.max(root.getBoundingClientRect().width * 0.45, 160);
    for (const letter of Array.from(root.children) as HTMLElement[]) {
      const box = letter.getBoundingClientRect();
      const distance = Math.hypot(
        event.clientX - (box.left + box.width / 2),
        event.clientY - (box.top + box.height / 2),
      );
      const closeness = Math.max(0, 1 - distance / reach);
      letter.style.setProperty("--k", closeness.toFixed(3));
    }
  };

  const onLeave = () => {
    const root = ref.current;
    if (!root) {
      return;
    }
    root.removeAttribute("data-live");
    for (const letter of Array.from(root.children) as HTMLElement[]) {
      letter.style.removeProperty("--k");
    }
  };

  return (
    <p
      ref={ref}
      className={styles.word}
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {Array.from(word).map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className={styles.letter}
          style={{ "--i": index } as CSSProperties}
        >
          {letter}
        </span>
      ))}
    </p>
  );
}
