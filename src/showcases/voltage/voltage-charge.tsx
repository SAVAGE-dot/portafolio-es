"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  estimateCharge,
  voltageChargers,
  type VoltageCharger,
} from "./voltage-content";
import styles from "./voltage.module.css";

const STEP = 5;

/**
 * Charge simulator with fictional numbers: a 100 kWh pack, 90% efficiency and
 * constant power. It is a way to play with the idea, not a real estimate.
 */
export function VoltageCharge() {
  const t = useTranslations("Voltage.charge");
  const [from, setFrom] = useState(10);
  const [to, setTo] = useState(80);
  const [charger, setCharger] = useState<VoltageCharger>("fast");
  const kw = voltageChargers.find((entry) => entry.id === charger)?.kw ?? 150;
  const estimate = estimateCharge({ from, to, kw });
  const hours = Math.floor(estimate.minutes / 60);
  const minutes = estimate.minutes % 60;

  function changeFrom(value: number) {
    const next = Math.min(value, 100 - STEP);
    setFrom(next);
    if (to <= next) {
      setTo(next + STEP);
    }
  }

  function changeTo(value: number) {
    const next = Math.max(value, STEP);
    setTo(next);
    if (from >= next) {
      setFrom(next - STEP);
    }
  }

  return (
    <div className={styles.charge} data-charge>
      <div className={styles.chargeInputs}>
        <div className={styles.slider}>
          <label htmlFor="voltage-from">
            {t("from")} <output htmlFor="voltage-from">{from}%</output>
          </label>
          <input
            id="voltage-from"
            type="range"
            min={0}
            max={100 - STEP}
            step={STEP}
            value={from}
            onChange={(event) => changeFrom(Number(event.target.value))}
          />
        </div>
        <div className={styles.slider}>
          <label htmlFor="voltage-to">
            {t("to")} <output htmlFor="voltage-to">{to}%</output>
          </label>
          <input
            id="voltage-to"
            type="range"
            min={STEP}
            max={100}
            step={STEP}
            value={to}
            onChange={(event) => changeTo(Number(event.target.value))}
          />
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={styles.hud}>{t("chargerLegend")}</legend>
          <div className={styles.choices}>
            {voltageChargers.map((entry) => (
              <label key={entry.id} className={styles.choice}>
                <input
                  type="radio"
                  name="voltage-charger"
                  value={entry.id}
                  checked={charger === entry.id}
                  onChange={() => setCharger(entry.id)}
                  className={styles.srOnly}
                />
                <span className={styles.choiceBody}>
                  <span>{t(`chargers.${entry.id}`)}</span>
                  <span className={styles.choiceHint}>{entry.kw} kW</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className={styles.readout} aria-live="polite">
        <div className={styles.battery} aria-hidden="true">
          <span style={{ left: `${from}%`, width: `${to - from}%` }} />
        </div>
        <p className={styles.hud}>{t("resultLabel")}</p>
        <p className={styles.time} data-charge-time>
          {hours > 0
            ? t("hoursMinutes", { hours, minutes })
            : t("minutesOnly", { minutes })}
        </p>
        <dl className={styles.summary}>
          <div>
            <dt>{t("energy")}</dt>
            <dd data-charge-energy>{estimate.kwh} kWh</dd>
          </div>
          <div>
            <dt>{t("gained")}</dt>
            <dd data-charge-range>{estimate.km} km</dd>
          </div>
        </dl>
        <p className={styles.note}>{t("assumptions")}</p>
      </div>
    </div>
  );
}
