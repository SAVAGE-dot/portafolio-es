"use client";

import { useTranslations } from "next-intl";
import {
  courseDone,
  elevateLessons,
  elevateMilestones,
  milestoneReached,
  pathPercent,
} from "./elevate-content";
import { useElevatePath } from "./elevate-path";
import styles from "./elevate.module.css";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Progress panel for the learning path: a ring, milestones and a checklist per
 * course. Everything is a view of the local state and says it is not saved.
 */
export function ElevateProgress() {
  const t = useTranslations("Elevate.path");
  const catalog = useTranslations("Elevate.catalog.items");
  const { path, done, toggleLesson, reset } = useElevatePath();
  const percent = pathPercent(path, done);

  const next = path
    .map((course) => ({
      course,
      lesson: elevateLessons.find((lesson) => !done.has(`${course}:${lesson}`)),
    }))
    .find((entry) => entry.lesson !== undefined);

  return (
    <div className={styles.progress} data-progress>
      <div className={styles.summaryCard}>
        <div className={styles.ring}>
          <svg viewBox="0 0 130 130" aria-hidden="true" focusable="false">
            <circle cx="65" cy="65" r={RADIUS} className={styles.ringTrack} />
            <circle
              cx="65"
              cy="65"
              r={RADIUS}
              className={styles.ringFill}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
              transform="rotate(-90 65 65)"
            />
          </svg>
          <p
            className={styles.percent}
            role="progressbar"
            aria-label={t("overall")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            data-percent
          >
            {percent}%
          </p>
        </div>

        <ul className={styles.milestones}>
          {elevateMilestones.map((id) => {
            const reached = milestoneReached(id, path, done);
            return (
              <li key={id} data-milestone={id} data-reached={reached}>
                <span aria-hidden="true">{reached ? "★" : "☆"}</span>
                <span>
                  {t(`milestones.${id}`)}
                  <span className={styles.srOnly}>
                    {reached ? t("reached") : t("locked")}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>

        {next && next.lesson ? (
          <div className={styles.nextUp} data-next>
            <p className={styles.nextLabel}>{t("next")}</p>
            <p>
              {catalog(`${next.course}.lessons.${next.lesson}`)}
              <span> · {catalog(`${next.course}.title`)}</span>
            </p>
            <button
              type="button"
              className={styles.button}
              onClick={() =>
                next.lesson && toggleLesson(next.course, next.lesson)
              }
            >
              {t("complete")}
            </button>
          </div>
        ) : null}
      </div>

      <div className={styles.pathList}>
        {path.length === 0 ? (
          <p className={styles.empty} data-path-empty>
            {t("empty")}
          </p>
        ) : (
          <>
            <ul>
              {path.map((course) => {
                const finished = courseDone(course, done);
                return (
                  <li key={course} data-path-course={course}>
                    <div className={styles.pathHead}>
                      <h3>{catalog(`${course}.title`)}</h3>
                      <span data-course-progress>
                        {t("lessonsDone", {
                          done: finished,
                          total: elevateLessons.length,
                        })}
                      </span>
                    </div>
                    <div className={styles.bar} aria-hidden="true">
                      <span
                        style={{
                          width: `${(finished / elevateLessons.length) * 100}%`,
                        }}
                      />
                    </div>
                    <ul className={styles.lessons}>
                      {elevateLessons.map((lesson) => (
                        <li key={lesson}>
                          <label>
                            <input
                              type="checkbox"
                              checked={done.has(`${course}:${lesson}`)}
                              onChange={() => toggleLesson(course, lesson)}
                            />
                            <span>
                              {catalog(`${course}.lessons.${lesson}`)}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              className={styles.buttonGhost}
              onClick={reset}
            >
              {t("reset")}
            </button>
          </>
        )}
        <p className={styles.note}>{t("note")}</p>
      </div>
    </div>
  );
}
