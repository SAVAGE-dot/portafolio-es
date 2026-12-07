"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type PointerEvent } from "react";
import {
  wanderDestinations,
  wanderTimes,
  type WanderDestination,
  type WanderTime,
} from "./wander-content";
import { WanderPhoto } from "./wander-photo";
import styles from "./wander.module.css";
import { useWanderTrip } from "./wander-trip";

const highlights = ["one", "two", "three"] as const;

/**
 * Immersive destination explorer: a full scene, a time-of-day control and
 * pointer parallax. Choosing a destination only adds it to the local trip.
 */
export function WanderStage() {
  const t = useTranslations("Wander.stage");
  const trip = useWanderTrip();
  const [dest, setDest] = useState<WanderDestination>("bruma");
  const [time, setTime] = useState<WanderTime>("dusk");
  const stageRef = useRef<HTMLDivElement>(null);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const stage = stageRef.current;
    if (!stage || event.pointerType !== "mouse") {
      return;
    }
    const box = stage.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - 0.5) * 2;
    const y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    stage.style.setProperty("--px", x.toFixed(3));
    stage.style.setProperty("--py", y.toFixed(3));
  }

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-stage
      data-dest={dest}
      data-time={time}
      onPointerMove={onPointerMove}
    >
      <WanderPhoto
        key={dest}
        id={dest}
        className={styles.stageScene}
        sizes="100vw"
      />
      <div className={styles.stageShade} aria-hidden="true" />

      <div className={styles.stageUi}>
        <div
          className={styles.destList}
          role="group"
          aria-label={t("destinations")}
        >
          {wanderDestinations.map((id, index) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === dest}
              data-destination={id}
              onClick={() => setDest(id)}
            >
              <span className={styles.destIndex}>0{index + 1}</span>
              <span className={styles.destName}>{t(`items.${id}.name`)}</span>
              <span className={styles.destTag}>{t(`items.${id}.tagline`)}</span>
            </button>
          ))}
        </div>

        <div className={styles.caption} aria-live="polite">
          <h3 data-stage-title>{t(`items.${dest}.name`)}</h3>
          <p>{t(`items.${dest}.description`)}</p>
          <ul className={styles.highlights}>
            {highlights.map((key) => (
              <li key={key}>{t(`items.${dest}.highlights.${key}`)}</li>
            ))}
          </ul>
          <div className={styles.captionActions}>
            <button
              type="button"
              className={styles.button}
              aria-pressed={trip.has(dest)}
              data-trip-toggle
              onClick={() => trip.toggle(dest)}
            >
              {trip.has(dest) ? t("remove") : t("add")}
            </button>
            <a className={styles.buttonGhost} href="#planner">
              {t("plan")}
            </a>
          </div>
        </div>

        <fieldset className={styles.times}>
          <legend>{t("time.legend")}</legend>
          <div>
            {wanderTimes.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="wander-time"
                  checked={time === id}
                  onChange={() => setTime(id)}
                />
                <span>{t(`time.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
