"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useHydrated } from "../shared/use-hydrated";
import {
  artistById,
  endTime,
  findClashes,
  pulseArtists,
  pulseDays,
  pulseStages,
  toMinutes,
  type PulseArtist,
  type PulseDay,
  type PulseStage,
} from "./pulse-content";
import { usePulsePlan } from "./pulse-state";
import styles from "./pulse.module.css";

type DayFilter = "all" | PulseDay;
type StageFilter = "all" | PulseStage;

const byTime = (a: PulseArtist, b: PulseArtist) =>
  toMinutes(a.start) - toMinutes(b.start);

export function PulseSchedule() {
  const t = useTranslations("Pulse.schedule");
  const hydrated = useHydrated();
  const { plan, toggle, clear } = usePulsePlan();
  const [day, setDay] = useState<DayFilter>("all");
  const [stage, setStage] = useState<StageFilter>("all");

  const clashes = findClashes(plan);
  const clashing = new Set(clashes.flatMap(([a, b]) => [a.id, b.id]));
  const planned = plan
    .map(artistById)
    .filter((artist): artist is PulseArtist => Boolean(artist))
    .sort((a, b) => a.day - b.day || byTime(a, b));

  const days = pulseDays.filter((entry) => day === "all" || entry === day);

  return (
    <div className={styles.scheduleGrid}>
      <div>
        <div className={styles.filters} hidden={!hydrated}>
          <div role="group" aria-label={t("dayLabel")}>
            {(["all", ...pulseDays] as const).map((entry) => (
              <button
                key={entry}
                type="button"
                aria-pressed={day === entry}
                onClick={() => setDay(entry)}
              >
                {entry === "all" ? t("allDays") : t("day", { day: entry })}
              </button>
            ))}
          </div>
          <div role="group" aria-label={t("stageLabel")}>
            {(["all", ...pulseStages] as const).map((entry) => (
              <button
                key={entry}
                type="button"
                aria-pressed={stage === entry}
                data-stage={entry}
                onClick={() => setStage(entry)}
              >
                {entry === "all" ? t("allStages") : t(`stages.${entry}`)}
              </button>
            ))}
          </div>
        </div>

        {days.map((entry) => {
          const slots = pulseArtists
            .filter(
              (artist) =>
                artist.day === entry &&
                (stage === "all" || artist.stage === stage),
            )
            .sort(byTime);
          return (
            <section
              key={entry}
              className={styles.dayBlock}
              aria-labelledby={`pulse-day-${entry}`}
            >
              <h3 id={`pulse-day-${entry}`}>{t("day", { day: entry })}</h3>
              {slots.length === 0 ? (
                <p className={styles.muted}>{t("emptyDay")}</p>
              ) : (
                <ul className={styles.slots}>
                  {slots.map((artist) => {
                    const inPlan = plan.includes(artist.id);
                    return (
                      <li
                        key={artist.id}
                        data-stage={artist.stage}
                        data-clash={clashing.has(artist.id) ? "" : undefined}
                        data-planned={inPlan ? "" : undefined}
                      >
                        <span className={styles.slotTime}>
                          {artist.start}
                          <small>{endTime(artist)}</small>
                        </span>
                        <span className={styles.slotName}>
                          <strong>{artist.name}</strong>
                          <small>
                            {t(`stages.${artist.stage}`)} ·{" "}
                            {t(`genres.${artist.genre}`)}
                          </small>
                        </span>
                        <button
                          type="button"
                          aria-pressed={inPlan}
                          aria-label={t(inPlan ? "remove" : "add", {
                            name: artist.name,
                          })}
                          onClick={() => toggle(artist.id)}
                        >
                          <span aria-hidden="true">{inPlan ? "−" : "+"}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <aside className={styles.plan} aria-labelledby="pulse-plan-title">
        <h3 id="pulse-plan-title">
          {t("plan.title", { count: planned.length })}
        </h3>
        {planned.length === 0 ? (
          <p>{t("plan.empty")}</p>
        ) : (
          <>
            <ol>
              {planned.map((artist) => (
                <li
                  key={artist.id}
                  data-clash={clashing.has(artist.id) ? "" : undefined}
                >
                  <span>
                    {t("plan.when", { day: artist.day, time: artist.start })}
                  </span>
                  <strong>{artist.name}</strong>
                </li>
              ))}
            </ol>
            {clashes.length > 0 ? (
              <div className={styles.clash} role="status">
                <p>{t("plan.clashTitle", { count: clashes.length })}</p>
                <ul>
                  {clashes.map(([a, b]) => (
                    <li key={`${a.id}-${b.id}`}>
                      {t("plan.clash", { first: a.name, second: b.name })}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className={styles.clearNote} role="status">
                {t("plan.noClash")}
              </p>
            )}
            <button type="button" className={styles.planClear} onClick={clear}>
              {t("plan.clear")}
            </button>
          </>
        )}
        <p className={styles.muted}>{t("plan.note")}</p>
      </aside>
    </div>
  );
}
