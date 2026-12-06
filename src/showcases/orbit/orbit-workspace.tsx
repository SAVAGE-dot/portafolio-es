"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  orbitActivity,
  orbitDays,
  orbitPeople,
  orbitRanges,
  orbitStatuses,
  orbitTasks,
  orbitTasksDone,
  type OrbitRange,
  type OrbitStatusFilter,
  type OrbitTaskId,
} from "./orbit-content";
import styles from "./orbit.module.css";

const RING = 2 * Math.PI * 34;

/**
 * Interactive bento preview of a workspace: tasks with a progress ring, an
 * activity chart with a range switch and a team filter. All data is sample
 * data held in the browser.
 */
export function OrbitWorkspace() {
  const t = useTranslations("Orbit.workspace");
  const [done, setDone] = useState<readonly OrbitTaskId[]>(orbitTasksDone);
  const [range, setRange] = useState<OrbitRange>("week");
  const [status, setStatus] = useState<OrbitStatusFilter>("all");

  const percent = Math.round((done.length / orbitTasks.length) * 100);
  const series = orbitActivity[range];
  const peak = Math.max(...series);
  const total = series.reduce((sum, value) => sum + value, 0);
  const people = orbitPeople.filter(
    (person) => status === "all" || person.status === status,
  );

  function toggle(id: OrbitTaskId) {
    setDone((value) =>
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    );
  }

  return (
    <div className={styles.workspace} data-workspace>
      <section
        className={`${styles.tile} ${styles.tasks}`}
        aria-labelledby="orbit-tasks-title"
      >
        <header className={styles.tileHead}>
          <h3 id="orbit-tasks-title" className={styles.tileTitle}>
            {t("tasks.title")}
          </h3>
          <div className={styles.ring} data-ring>
            <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
              <circle cx="40" cy="40" r="34" className={styles.ringTrack} />
              <circle
                cx="40"
                cy="40"
                r="34"
                className={styles.ringValue}
                strokeDasharray={RING}
                strokeDashoffset={RING * (1 - percent / 100)}
              />
            </svg>
            <span data-progress>{percent}%</span>
          </div>
        </header>
        <ul className={styles.taskList}>
          {orbitTasks.map((id) => (
            <li key={id}>
              <label className={styles.task}>
                <input
                  type="checkbox"
                  checked={done.includes(id)}
                  onChange={() => toggle(id)}
                />
                <span>{t(`tasks.items.${id}`)}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className={styles.tileNote} aria-live="polite">
          {t("tasks.status", { done: done.length, total: orbitTasks.length })}
        </p>
      </section>

      <section
        className={`${styles.tile} ${styles.activity}`}
        aria-labelledby="orbit-activity-title"
      >
        <header className={styles.tileHead}>
          <h3 id="orbit-activity-title" className={styles.tileTitle}>
            {t("activity.title")}
          </h3>
          <div
            role="group"
            aria-label={t("activity.rangeLabel")}
            className={styles.segment}
          >
            {orbitRanges.map((entry) => (
              <button
                key={entry}
                type="button"
                aria-pressed={range === entry}
                onClick={() => setRange(entry)}
              >
                {t(`activity.ranges.${entry}`)}
              </button>
            ))}
          </div>
        </header>
        <ol className={styles.bars} data-bars={range}>
          {series.map((value, index) => (
            <li key={`${range}-${index}`} data-bar={value}>
              <span
                className={styles.bar}
                style={{ height: `${(value / peak) * 100}%` }}
                data-peak={value === peak ? "" : undefined}
              />
              <span className={styles.barLabel}>
                <span className={styles.srOnly}>{value}</span>
                <span aria-hidden="true">
                  {range === "week"
                    ? t(`activity.days.${orbitDays[index] ?? "d1"}`)
                    : 1 + index * 4}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <p className={styles.tileNote} aria-live="polite">
          {t("activity.total", { total })}
        </p>
      </section>

      <section
        className={`${styles.tile} ${styles.team}`}
        aria-labelledby="orbit-team-title"
      >
        <header className={styles.tileHead}>
          <h3 id="orbit-team-title" className={styles.tileTitle}>
            {t("team.title")}
          </h3>
        </header>
        <div
          role="group"
          aria-label={t("team.filterLabel")}
          className={styles.chips}
        >
          {orbitStatuses.map((entry) => (
            <button
              key={entry}
              type="button"
              aria-pressed={status === entry}
              onClick={() => setStatus(entry)}
            >
              {t(`team.filters.${entry}`)}
            </button>
          ))}
        </div>
        <ul className={styles.people} data-people>
          {people.map((person) => (
            <li key={person.id} data-person={person.id}>
              <span
                className={styles.avatar}
                data-status={person.status}
                aria-hidden="true"
              >
                {t(`team.people.${person.id}`).slice(0, 1)}
              </span>
              <span>
                <span className={styles.personName}>
                  {t(`team.people.${person.id}`)}
                </span>
                <span className={styles.personRole}>
                  {t(`team.roles.${person.role}`)} ·{" "}
                  {t(`team.filters.${person.status}`)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className={styles.sampleNote}>{t("sampleNote")}</p>
    </div>
  );
}
