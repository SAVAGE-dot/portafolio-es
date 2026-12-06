"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { useHydrated } from "../shared/use-hydrated";
import { VoltageChapterArt } from "./voltage-art";
import { voltageChapters } from "./voltage-content";
import styles from "./voltage.module.css";

/**
 * Horizontal chapters. The track is a focusable scroll region, so the
 * keyboard scrolls it natively. The arrow buttons only add convenience and
 * appear once JavaScript is running.
 */
export function VoltageChapters() {
  const t = useTranslations("Voltage.chapters");
  const track = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();

  function step(direction: 1 | -1) {
    const element = track.current;
    if (!element) {
      return;
    }
    const card = element.querySelector("li");
    const distance = (card?.getBoundingClientRect().width ?? 320) + 24;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({
      left: direction * distance,
      behavior: calm ? "auto" : "smooth",
    });
  }

  return (
    <div className={styles.chapters}>
      <div className={styles.chapterControls}>
        <p className={styles.hud}>{t("hint")}</p>
        {hydrated ? (
          <div className={styles.arrows}>
            <button
              type="button"
              className={styles.arrow}
              onClick={() => step(-1)}
              aria-label={t("previous")}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className={styles.arrow}
              onClick={() => step(1)}
              aria-label={t("next")}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : null}
      </div>
      <div
        ref={track}
        className={styles.track}
        role="region"
        aria-label={t("label")}
        tabIndex={0}
        data-chapters
      >
        <ul>
          {voltageChapters.map((chapter, index) => (
            <li key={chapter.id} data-chapter={chapter.id}>
              <article className={styles.chapter}>
                <VoltageChapterArt
                  id={chapter.id}
                  className={styles.chapterArt}
                />
                <p className={styles.hud}>
                  {String(index + 1).padStart(2, "0")} ·{" "}
                  {t(`items.${chapter.id}.kicker`)}
                </p>
                <p className={styles.stat}>
                  <span className={styles.statValue}>{chapter.value}</span>
                  <span className={styles.statUnit}>{chapter.unit}</span>
                </p>
                <h3 className={styles.h3}>{t(`items.${chapter.id}.title`)}</h3>
                <p>{t(`items.${chapter.id}.body`)}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.progress} aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
