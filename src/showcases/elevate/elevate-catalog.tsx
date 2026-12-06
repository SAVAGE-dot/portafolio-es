"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useHydrated } from "../shared/use-hydrated";
import { ElevateCourseArt } from "./elevate-art";
import {
  defaultElevateFilter,
  elevateAreas,
  elevateCourses,
  elevateLessons,
  elevateLevels,
  type ElevateFilter,
} from "./elevate-content";
import { useElevatePath } from "./elevate-path";
import styles from "./elevate.module.css";

/**
 * Course catalog with area, level and text filters. Every course is rendered
 * on the server; filtering hides cards once JavaScript runs. Syllabi are
 * native details elements, so they open without scripts.
 */
export function ElevateCatalog() {
  const t = useTranslations("Elevate.catalog");
  const hydrated = useHydrated();
  const searchId = useId();
  const { inPath, toggleCourse } = useElevatePath();
  const [filter, setFilter] = useState<ElevateFilter>(defaultElevateFilter);

  const needle = filter.query.trim().toLowerCase();
  const visible = elevateCourses.filter((course) => {
    if (filter.area !== "all" && course.area !== filter.area) {
      return false;
    }
    if (filter.level !== "all" && course.level !== filter.level) {
      return false;
    }
    return (
      needle === "" ||
      t(`items.${course.id}.title`).toLowerCase().includes(needle)
    );
  });

  return (
    <div className={styles.catalog} data-catalog>
      <div className={styles.filters}>
        <div
          className={styles.filterGroup}
          role="group"
          aria-label={t("areaLabel")}
        >
          {(["all", ...elevateAreas] as const).map((area) => (
            <button
              key={area}
              type="button"
              aria-pressed={filter.area === area}
              data-area={area}
              onClick={() => setFilter({ ...filter, area })}
            >
              {area === "all" ? t("all") : t(`areas.${area}`)}
            </button>
          ))}
        </div>
        <div
          className={styles.filterGroup}
          role="group"
          aria-label={t("levelLabel")}
        >
          {(["all", ...elevateLevels] as const).map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={filter.level === level}
              data-level={level}
              onClick={() => setFilter({ ...filter, level })}
            >
              {level === "all" ? t("all") : t(`levels.${level}`)}
            </button>
          ))}
        </div>
        {hydrated ? (
          <div className={styles.search}>
            <label htmlFor={searchId}>{t("search")}</label>
            <input
              id={searchId}
              type="search"
              value={filter.query}
              placeholder={t("searchPlaceholder")}
              onChange={(event) =>
                setFilter({ ...filter, query: event.target.value })
              }
            />
          </div>
        ) : null}
      </div>

      <p className={styles.count} role="status" data-count>
        {t("count", { count: visible.length })}
      </p>

      <ul className={styles.courses}>
        {elevateCourses.map((course) => (
          <li
            key={course.id}
            className={styles.course}
            data-course={course.id}
            hidden={
              hydrated && !visible.some((entry) => entry.id === course.id)
            }
          >
            <ElevateCourseArt area={course.area} className={styles.courseArt} />
            <div className={styles.courseBody}>
              <p className={styles.courseMeta}>
                <span>{t(`areas.${course.area}`)}</span>
                <span>{t(`levels.${course.level}`)}</span>
                <span>{t("hours", { count: course.hours })}</span>
              </p>
              <h3>{t(`items.${course.id}.title`)}</h3>
              <p>{t(`items.${course.id}.summary`)}</p>
              <details className={styles.syllabus}>
                <summary>{t("syllabus")}</summary>
                <ol>
                  {elevateLessons.map((lesson) => (
                    <li key={lesson}>
                      {t(`items.${course.id}.lessons.${lesson}`)}
                    </li>
                  ))}
                </ol>
              </details>
              {hydrated ? (
                <button
                  type="button"
                  className={styles.button}
                  aria-pressed={inPath(course.id)}
                  onClick={() => toggleCourse(course.id)}
                >
                  {inPath(course.id) ? t("remove") : t("add")}
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {hydrated && visible.length === 0 ? (
        <p className={styles.empty} data-empty>
          {t("empty")}
        </p>
      ) : null}
    </div>
  );
}
