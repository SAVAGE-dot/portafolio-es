"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { AurenProjectArt } from "./auren-art";
import {
  aurenProjects,
  aurenTypologies,
  type AurenProjectId,
  type AurenTypology,
} from "./auren-content";
import styles from "./auren.module.css";

type Filter = "all" | AurenTypology;

const filters: readonly Filter[] = ["all", ...aurenTypologies];

export function AurenExplorer() {
  const t = useTranslations("Auren.projects");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<AurenProjectId>("casa-lomas");

  const visible = aurenProjects.filter(
    (project) => filter === "all" || project.typology === filter,
  );
  const current =
    visible.find((project) => project.id === selected) ?? visible[0];

  return (
    <div className={styles.explorer}>
      <div
        role="group"
        aria-label={t("filterLabel")}
        className={styles.filters}
      >
        {filters.map((key) => (
          <button
            key={key}
            type="button"
            className={styles.chip}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {key === "all" ? t("all") : t(`typologies.${key}`)}
          </button>
        ))}
      </div>

      <ul className={styles.projectGrid} data-project-grid>
        {visible.map((project) => (
          <li key={project.id}>
            <button
              type="button"
              className={styles.projectCard}
              aria-pressed={current?.id === project.id}
              data-project={project.id}
              onClick={() => setSelected(project.id)}
            >
              <span className={styles.projectArt}>
                <AurenProjectArt variant={project.id} />
              </span>
              <span className={styles.projectMeta}>
                <span className={styles.label}>
                  {t(`typologies.${project.typology}`)}
                </span>
                <span className={styles.projectName}>
                  {t(`items.${project.id}.name`)}
                </span>
                <span className={styles.projectSummary}>
                  {t(`items.${project.id}.summary`)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {current ? (
        <article
          className={styles.detail}
          aria-labelledby="auren-detail-title"
          aria-live="polite"
          data-project-detail={current.id}
        >
          <div className={styles.detailArt}>
            <AurenProjectArt variant={current.id} />
          </div>
          <div className={styles.detailBody}>
            <p className={styles.label}>{t("selected")}</p>
            <h3 id="auren-detail-title" className={styles.detailTitle}>
              {t(`items.${current.id}.name`)}
            </h3>
            <p className={styles.concept}>{t("concept")}</p>
            <dl className={styles.facts}>
              <div>
                <dt>{t("programTitle")}</dt>
                <dd>{t(`items.${current.id}.program`)}</dd>
              </div>
              <div>
                <dt>{t("materialsTitle")}</dt>
                <dd>{t(`items.${current.id}.materials`)}</dd>
              </div>
              <div>
                <dt>{t("lightTitle")}</dt>
                <dd>{t(`items.${current.id}.light`)}</dd>
              </div>
            </dl>
          </div>
        </article>
      ) : null}
    </div>
  );
}
