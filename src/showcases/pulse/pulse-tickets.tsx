"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import {
  cartTotal,
  emptyCart,
  maxPerTicket,
  pulseTickets,
  shuttlePrice,
  suggest,
  ticketPrice,
  type PulseTicket,
  type TicketCart,
} from "./pulse-content";
import { usePulsePlan } from "./pulse-state";
import styles from "./pulse.module.css";

type Line = PulseTicket | "shuttle";

/**
 * Simulated ticket selection. It adds up a demo summary only: nothing is
 * reserved, held or charged, and the copy says so.
 */
export function PulseTickets() {
  const t = useTranslations("Pulse.tickets");
  const format = useFormatter();
  const { plan } = usePulsePlan();
  const [cart, setCart] = useState<TicketCart>(emptyCart);

  const money = (value: number) =>
    format.number(value, {
      style: "currency",
      currency: "PEN",
      maximumFractionDigits: 0,
    });

  const change = (line: Line, delta: number) =>
    setCart((current) => ({
      ...current,
      [line]: Math.min(maxPerTicket, Math.max(0, current[line] + delta)),
    }));

  const total = cartTotal(cart);
  const people = cart.day + cart.weekend + cart.front;
  const suggestion = suggest(plan);
  const lines: { id: Line; price: number }[] = [
    ...pulseTickets.map((id) => ({ id, price: ticketPrice[id] })),
    { id: "shuttle", price: shuttlePrice },
  ];
  const selected = lines.filter((line) => cart[line.id] > 0);

  return (
    <div className={styles.ticketGrid}>
      <div>
        <ul className={styles.tiers}>
          {lines.map((line) => (
            <li key={line.id} data-tier={line.id}>
              <div>
                <h3>{t(`tiers.${line.id}.name`)}</h3>
                <p>{t(`tiers.${line.id}.note`)}</p>
              </div>
              <p className={styles.tierPrice}>{money(line.price)}</p>
              <div
                className={styles.stepper}
                role="group"
                aria-label={t("quantity", { name: t(`tiers.${line.id}.name`) })}
              >
                <button
                  type="button"
                  aria-label={t("less", { name: t(`tiers.${line.id}.name`) })}
                  disabled={cart[line.id] === 0}
                  onClick={() => change(line.id, -1)}
                >
                  <span aria-hidden="true">−</span>
                </button>
                <output aria-live="polite">{cart[line.id]}</output>
                <button
                  type="button"
                  aria-label={t("more", { name: t(`tiers.${line.id}.name`) })}
                  disabled={cart[line.id] >= maxPerTicket}
                  onClick={() => change(line.id, 1)}
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
        <p className={styles.muted}>{t("rates")}</p>
      </div>

      <aside className={styles.summary} aria-labelledby="pulse-summary-title">
        <h3 id="pulse-summary-title">{t("summary.title")}</h3>
        {selected.length === 0 ? (
          <p>{t("summary.empty")}</p>
        ) : (
          <ul>
            {selected.map((line) => (
              <li key={line.id}>
                <span>
                  {cart[line.id]} × {t(`tiers.${line.id}.name`)}
                </span>
                <strong>{money(cart[line.id] * line.price)}</strong>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.summaryTotal}>
          <span>{t("summary.total")}</span>
          <strong>{money(total)}</strong>
        </p>
        {cart.shuttle > people && people > 0 ? (
          <p role="status" className={styles.muted}>
            {t("summary.shuttleNote")}
          </p>
        ) : null}

        <div className={styles.suggestion} role="status">
          <p>{t("suggest.label")}</p>
          <p>
            {suggestion.kind === "none"
              ? t("suggest.none")
              : suggestion.kind === "single"
                ? t("suggest.single")
                : suggestion.kind === "passes"
                  ? t("suggest.passes", {
                      days: suggestion.days,
                      passes: money(suggestion.passes),
                    })
                  : t("suggest.weekend", {
                      days: suggestion.days,
                      passes: money(suggestion.passes),
                      weekend: money(suggestion.weekend),
                      saving: money(suggestion.saving),
                    })}
          </p>
        </div>

        <p className={styles.stamp}>{t("summary.stamp")}</p>
        <p className={styles.muted}>{t("summary.note")}</p>
      </aside>
    </div>
  );
}
