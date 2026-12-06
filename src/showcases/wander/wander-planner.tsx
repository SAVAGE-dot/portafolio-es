"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  buildItinerary,
  defaultDays,
  maxDays,
  minDays,
  wanderDestinations,
  wanderInterests,
  wanderPaces,
  type WanderInterest,
  type WanderPace,
} from "./wander-content";
import styles from "./wander.module.css";
import { useWanderTrip } from "./wander-trip";

/**
 * Trip planner. It builds a day-by-day draft from destinations, length, pace
 * and interests. It is a sketch only: no prices, no availability, no booking.
 */
export function WanderPlanner() {
  const t = useTranslations("Wander.planner");
  const items = useTranslations("Wander.stage.items");
  const trip = useWanderTrip();
  const [days, setDays] = useState(defaultDays);
  const [pace, setPace] = useState<WanderPace>("balanced");
  const [interests, setInterests] = useState<readonly WanderInterest[]>([
    "nature",
    "photo",
  ]);

  const itinerary = useMemo(
    () =>
      buildItinerary({
        destinations: trip.destinations,
        days,
        pace,
        interests,
      }),
    [trip.destinations, days, pace, interests],
  );

  function toggleInterest(id: WanderInterest) {
    setInterests((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    );
  }

  return (
    <div className={styles.planner} data-planner>
      <div className={styles.plannerControls}>
        <fieldset className={styles.choice}>
          <legend>{t("destinations")}</legend>
          <div>
            {wanderDestinations.map((id) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={trip.has(id)}
                  onChange={() => trip.toggle(id)}
                />
                <span>{items(`${id}.name`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.rangeField}>
          <label htmlFor="wander-days">
            {t("days")}: <output data-days>{days}</output>
          </label>
          <input
            id="wander-days"
            type="range"
            min={minDays}
            max={maxDays}
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          />
        </div>

        <fieldset className={styles.choice}>
          <legend>{t("pace.legend")}</legend>
          <div>
            {wanderPaces.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="wander-pace"
                  checked={pace === id}
                  onChange={() => setPace(id)}
                />
                <span>{t(`pace.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.choice}>
          <legend>{t("interests.legend")}</legend>
          <div>
            {wanderInterests.map((id) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={interests.includes(id)}
                  onChange={() => toggleInterest(id)}
                />
                <span>{t(`interests.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className={styles.itinerary} aria-live="polite">
        <h3>{t("draftTitle")}</h3>
        {itinerary.length === 0 ? (
          <p data-itinerary-empty>{t("empty")}</p>
        ) : (
          <>
            <p className={styles.summary} data-itinerary-summary>
              {t("summary", {
                days,
                places: trip.destinations.length,
                pace: t(`pace.${pace}`),
              })}
            </p>
            <ol data-itinerary>
              {itinerary.map((entry) => (
                <li key={entry.day} data-day={entry.day}>
                  <span className={styles.dayNumber}>
                    {t("day", { number: entry.day })}
                  </span>
                  <div>
                    <p className={styles.dayPlace}>
                      {items(`${entry.destination}.name`)}
                    </p>
                    <ul>
                      {entry.interests.map((interest) => (
                        <li key={interest}>
                          {items(`${entry.destination}.activities.${interest}`)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className={styles.buttonGhost}
              onClick={trip.clear}
            >
              {t("clear")}
            </button>
          </>
        )}
        <p className={styles.note}>{t("note")}</p>
      </div>
    </div>
  );
}
