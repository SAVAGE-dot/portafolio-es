"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useId, useState } from "react";
import {
  hubIds,
  hubName,
  nexlogServices,
  parcelSizes,
  quote,
  type HubId,
  type NexlogService,
  type ParcelSize,
} from "./nexlog-content";
import { useNexlog } from "./nexlog-state";
import styles from "./nexlog.module.css";

export function NexlogQuote() {
  const t = useTranslations("Nexlog.quote");
  const format = useFormatter();
  const { from, to, setFrom, setTo, plan } = useNexlog();
  const ids = { from: useId(), to: useId(), size: useId(), weight: useId() };
  const [service, setService] = useState<NexlogService>("standard");
  const [size, setSize] = useState<ParcelSize>("medium");
  const [kg, setKg] = useState(25);
  const [fragile, setFragile] = useState(false);
  const [pickup, setPickup] = useState(false);

  const money = (value: number) =>
    format.number(value, { style: "currency", currency: "PEN" });
  const result =
    plan && from !== to
      ? quote({ plan, kg, service, size, fragile, pickup })
      : null;

  return (
    <div className={styles.quoteGrid}>
      <form className={styles.quoteForm} onSubmit={(e) => e.preventDefault()}>
        <div className={styles.plannerFields}>
          <div>
            <label htmlFor={ids.from}>{t("from")}</label>
            <select
              id={ids.from}
              value={from}
              onChange={(event) => setFrom(event.target.value as HubId)}
            >
              {hubIds.map((id) => (
                <option key={id} value={id}>
                  {hubName(id)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.to}>{t("to")}</label>
            <select
              id={ids.to}
              value={to}
              onChange={(event) => setTo(event.target.value as HubId)}
            >
              {hubIds.map((id) => (
                <option key={id} value={id}>
                  {hubName(id)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend>{t("service")}</legend>
          <div className={styles.serviceChoices}>
            {nexlogServices.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="nexlog-service"
                  value={id}
                  checked={service === id}
                  onChange={() => setService(id)}
                />
                <span>
                  <strong>{t(`services.${id}.name`)}</strong>
                  <small>{t(`services.${id}.note`)}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.plannerFields}>
          <div>
            <label htmlFor={ids.size}>{t("size")}</label>
            <select
              id={ids.size}
              value={size}
              onChange={(event) => setSize(event.target.value as ParcelSize)}
            >
              {parcelSizes.map((id) => (
                <option key={id} value={id}>
                  {t(`sizes.${id}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.weight}>{t("weight", { kg })}</label>
            <input
              id={ids.weight}
              type="range"
              min={1}
              max={300}
              step={1}
              value={kg}
              onChange={(event) => setKg(Number(event.target.value))}
            />
          </div>
        </div>

        <div className={styles.extras}>
          <label>
            <input
              type="checkbox"
              checked={fragile}
              onChange={(event) => setFragile(event.target.checked)}
            />
            <span>{t("fragile")}</span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={pickup}
              onChange={(event) => setPickup(event.target.checked)}
            />
            <span>{t("pickup")}</span>
          </label>
        </div>
      </form>

      <section
        className={styles.receipt}
        aria-labelledby="nexlog-receipt-title"
        aria-live="polite"
      >
        <p className={styles.stamp} aria-hidden="true">
          {t("stamp")}
        </p>
        <h3 id="nexlog-receipt-title">{t("receipt.title")}</h3>
        <p className={styles.receiptRoute}>
          {hubName(from)} → {hubName(to)}
        </p>
        {result ? (
          <>
            <dl>
              {result.lines.map((line) => (
                <div key={line.id}>
                  <dt>{t(`lines.${line.id}`)}</dt>
                  <dd>{money(line.amount)}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.receiptTotal}>
              <span>{t("receipt.total")}</span>
              <strong>{money(result.total)}</strong>
            </p>
            <p className={styles.receiptEta}>
              {t("receipt.eta", {
                hours: result.transitHours,
                days: result.days,
              })}
            </p>
          </>
        ) : (
          <p className={styles.receiptEmpty}>{t("receipt.empty")}</p>
        )}
        <p className={styles.receiptNote}>{t("receipt.note")}</p>
      </section>
    </div>
  );
}
