"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { VoltageCar } from "./voltage-art";
import {
  getFinish,
  voltageFinishes,
  voltageWheels,
  type VoltageFinish,
  type VoltageWheel,
} from "./voltage-content";
import styles from "./voltage.module.css";

/**
 * Finish, wheel and lights for the V-One concept. The range shown is an
 * illustrative number for the fictional car, not a measurement.
 */
export function VoltageConfigurator() {
  const t = useTranslations("Voltage.configure");
  const [finish, setFinish] = useState<VoltageFinish>("ember");
  const [wheel, setWheel] = useState<VoltageWheel>("turbine");
  const [lights, setLights] = useState(false);
  const range = voltageWheels.find((entry) => entry.id === wheel)?.range ?? 0;
  const current = getFinish(finish);

  return (
    <div className={styles.configurator} data-configurator>
      <div
        className={styles.stage}
        data-finish={finish}
        data-wheel={wheel}
        data-lights={lights ? "on" : "off"}
      >
        <VoltageCar wheel={wheel} className={styles.stageCar} />
        <p className={styles.stageTag} aria-hidden="true">
          V-ONE · {t(`finishes.${finish}`)}
        </p>
      </div>

      <div className={styles.controls}>
        <fieldset className={styles.fieldset}>
          <legend className={styles.hud}>{t("finishLegend")}</legend>
          <div className={styles.swatches}>
            {voltageFinishes.map((entry) => (
              <label key={entry.id} className={styles.swatch}>
                <input
                  type="radio"
                  name="voltage-finish"
                  value={entry.id}
                  checked={finish === entry.id}
                  onChange={() => setFinish(entry.id)}
                  className={styles.srOnly}
                />
                <span
                  className={styles.swatchDot}
                  style={{ backgroundColor: entry.hex }}
                  aria-hidden="true"
                />
                <span>{t(`finishes.${entry.id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.hud}>{t("wheelLegend")}</legend>
          <div className={styles.choices}>
            {voltageWheels.map((entry) => (
              <label key={entry.id} className={styles.choice}>
                <input
                  type="radio"
                  name="voltage-wheel"
                  value={entry.id}
                  checked={wheel === entry.id}
                  onChange={() => setWheel(entry.id)}
                  className={styles.srOnly}
                />
                <span className={styles.choiceBody}>
                  <span>{t(`wheels.${entry.id}.name`)}</span>
                  <span className={styles.choiceHint}>
                    {t(`wheels.${entry.id}.hint`)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          className={styles.toggle}
          aria-pressed={lights}
          onClick={() => setLights((value) => !value)}
        >
          {lights ? t("lightsOff") : t("lightsOn")}
        </button>

        <dl className={styles.summary} data-summary aria-live="polite">
          <div>
            <dt>{t("summary.finish")}</dt>
            <dd data-summary-finish>{t(`finishes.${current.id}`)}</dd>
          </div>
          <div>
            <dt>{t("summary.wheels")}</dt>
            <dd data-summary-wheel>{t(`wheels.${wheel}.name`)}</dd>
          </div>
          <div>
            <dt>{t("summary.range")}</dt>
            <dd data-summary-range>
              {range} km <span>{t("summary.illustrative")}</span>
            </dd>
          </div>
        </dl>
        <p className={styles.note}>{t("note")}</p>
      </div>
    </div>
  );
}
