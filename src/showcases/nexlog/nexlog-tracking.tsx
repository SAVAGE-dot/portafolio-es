"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import {
  findShipment,
  hubName,
  shipmentSteps,
  shipments,
  stepMoments,
  stepPlace,
  type Shipment,
} from "./nexlog-content";
import { useNexlog } from "./nexlog-state";
import styles from "./nexlog.module.css";

type Result = { code: string; shipment: Shipment | null };

export function NexlogTracking() {
  const t = useTranslations("Nexlog.track");
  const { setRoute } = useNexlog();
  const inputId = useId();
  // Opens on the first sample so the waybill and timeline are visible at once.
  const [value, setValue] = useState(shipments[0].code);
  const [result, setResult] = useState<Result | null>({
    code: shipments[0].code,
    shipment: shipments[0],
  });

  const lookup = (raw: string) => {
    const shipment = findShipment(raw);
    setResult({ code: raw.trim().toUpperCase(), shipment });
    if (shipment) {
      setRoute(shipment.from, shipment.to);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (value.trim()) {
      lookup(value);
    }
  };

  const shipment = result?.shipment ?? null;

  return (
    <div className={styles.trackGrid}>
      <div className={styles.waybill}>
        <form onSubmit={onSubmit}>
          <label htmlFor={inputId}>{t("form.label")}</label>
          <div className={styles.trackField}>
            <input
              id={inputId}
              name="code"
              type="text"
              value={value}
              maxLength={12}
              placeholder={t("form.placeholder")}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              onChange={(event) => setValue(event.target.value)}
            />
            <button type="submit" disabled={!value.trim()}>
              {t("form.submit")}
            </button>
          </div>
          <p className={styles.fieldHint}>{t("form.hint")}</p>
        </form>
        <div className={styles.samples}>
          <p>{t("samples.label")}</p>
          <ul>
            {shipments.map((entry) => (
              <li key={entry.code}>
                <button
                  type="button"
                  onClick={() => {
                    setValue(entry.code);
                    lookup(entry.code);
                  }}
                >
                  <span>{entry.code}</span>
                  <small>
                    {hubName(entry.from)} → {hubName(entry.to)}
                  </small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.trackResult} aria-live="polite">
        {!result ? (
          <p className={styles.trackEmpty}>{t("empty")}</p>
        ) : !shipment ? (
          <p className={styles.trackEmpty} data-tone="error">
            {t("notFound", { code: result.code })}
          </p>
        ) : (
          <>
            <header className={styles.trackHead}>
              <p className={styles.trackCode}>{shipment.code}</p>
              <p>
                {hubName(shipment.from)} → {hubName(shipment.to)} ·{" "}
                {t(`service.${shipment.service}`)}
              </p>
              <p className={styles.trackState}>
                {shipment.reached === shipmentSteps.length - 1
                  ? t("state.delivered")
                  : t("state.latest", {
                      step: t(`steps.${shipmentSteps[shipment.reached]}`),
                    })}
              </p>
              <progress
                max={shipmentSteps.length - 1}
                value={shipment.reached}
                aria-label={t("progress")}
              />
            </header>
            <ol className={styles.timeline}>
              {shipmentSteps.map((step, index) => {
                const state =
                  index < shipment.reached
                    ? "done"
                    : index === shipment.reached
                      ? "current"
                      : "pending";
                const moment = stepMoments[index];
                return (
                  <li key={step} data-state={state}>
                    <span className={styles.timelineTime}>
                      {state === "pending"
                        ? t("pending")
                        : t("when", { day: moment.day, time: moment.time })}
                    </span>
                    <span className={styles.timelineDot} aria-hidden="true" />
                    <div>
                      <h3>{t(`steps.${step}`)}</h3>
                      <p>{hubName(stepPlace(shipment, step))}</p>
                    </div>
                    <span className={styles.srOnly}>
                      {t(`stateLabel.${state}`)}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className={styles.fieldHint}>{t("mapNote")}</p>
          </>
        )}
      </div>
    </div>
  );
}
