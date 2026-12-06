"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { AurenAtelierArt } from "./auren-art";
import {
  atelierHours,
  aurenMaterials,
  formatHour,
  sunState,
  type AurenMaterialId,
} from "./auren-content";
import styles from "./auren.module.css";

export function AurenAtelier() {
  const t = useTranslations("Auren.atelier");
  const rangeId = useId();
  const [hour, setHour] = useState<number>(atelierHours.initial);
  const [material, setMaterial] = useState<AurenMaterialId>("travertine");
  const sun = sunState(hour);
  const time = formatHour(hour);

  return (
    <div className={styles.atelier}>
      <figure className={styles.atelierFigure} data-atelier-figure>
        <AurenAtelierArt
          hour={hour}
          material={material}
          className={styles.atelierArt}
        />
        <figcaption className={styles.atelierCaption}>
          {t("caption", { material: t(`materials.${material}.name`), time })}
        </figcaption>
      </figure>

      <div className={styles.controls}>
        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>{t("materialLegend")}</legend>
          <div className={styles.swatches}>
            {aurenMaterials.map((entry) => (
              <label key={entry.id} className={styles.swatch}>
                <input
                  type="radio"
                  name="auren-material"
                  value={entry.id}
                  checked={material === entry.id}
                  onChange={() => setMaterial(entry.id)}
                  className={styles.srOnly}
                />
                <span
                  className={styles.swatchChip}
                  style={{ background: entry.wall }}
                  aria-hidden="true"
                />
                <span>{t(`materials.${entry.id}.name`)}</span>
              </label>
            ))}
          </div>
          <p className={styles.controlNote}>
            {t(`materials.${material}.note`)}
          </p>
        </fieldset>

        <div className={styles.fieldset}>
          <label htmlFor={rangeId} className={styles.label}>
            {t("hourLabel")}
          </label>
          <div className={styles.rangeRow}>
            <input
              id={rangeId}
              type="range"
              min={atelierHours.min}
              max={atelierHours.max}
              step={1}
              value={hour}
              aria-valuetext={time}
              onChange={(event) => setHour(Number(event.target.value))}
              className={styles.range}
            />
            <output htmlFor={rangeId} className={styles.hourOutput}>
              {time}
            </output>
          </div>
          <p className={styles.controlNote} role="status">
            {t(`light.${sun.level}`)}
          </p>
        </div>

        <p className={styles.disclaimer}>{t("disclaimer")}</p>
      </div>
    </div>
  );
}
