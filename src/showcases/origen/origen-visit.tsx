"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import {
  origenParties,
  origenSlots,
  type OrigenParty,
  type OrigenSlot,
} from "./origen-content";
import styles from "./origen.module.css";

type Draft = { name: string; party: OrigenParty; slot: OrigenSlot };

const emptyDraft: Draft = { name: "", party: "small", slot: "morning" };

/**
 * Demonstration table request. It prepares a local draft only: nothing is
 * reserved, sent or stored, and the interface says so.
 */
export function OrigenVisitForm() {
  const t = useTranslations("Origen.visit.form");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [summary, setSummary] = useState<Draft | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSummary(draft);
  }

  if (summary) {
    return (
      <div className={styles.ticket} data-visit-summary role="status">
        <h3 className={styles.ticketTitle}>{t("summaryTitle")}</h3>
        <p className={styles.note}>{t("summaryNotice")}</p>
        <dl className={styles.facts}>
          <div>
            <dt>{t("name")}</dt>
            <dd>{summary.name}</dd>
          </div>
          <div>
            <dt>{t("party")}</dt>
            <dd>{t(`parties.${summary.party}`)}</dd>
          </div>
          <div>
            <dt>{t("slot")}</dt>
            <dd>{t(`slots.${summary.slot}`)}</dd>
          </div>
        </dl>
        <button
          type="button"
          className={styles.buttonGhost}
          onClick={() => setSummary(null)}
        >
          {t("edit")}
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} data-visit-form>
      <div className={styles.field}>
        <label htmlFor="origen-name">{t("name")}</label>
        <input
          id="origen-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="origen-party">{t("party")}</label>
        <select
          id="origen-party"
          name="party"
          value={draft.party}
          onChange={(event) =>
            setDraft({
              ...draft,
              party:
                origenParties.find((entry) => entry === event.target.value) ??
                "small",
            })
          }
        >
          {origenParties.map((entry) => (
            <option key={entry} value={entry}>
              {t(`parties.${entry}`)}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="origen-slot">{t("slot")}</label>
        <select
          id="origen-slot"
          name="slot"
          value={draft.slot}
          onChange={(event) =>
            setDraft({
              ...draft,
              slot:
                origenSlots.find((entry) => entry === event.target.value) ??
                "morning",
            })
          }
        >
          {origenSlots.map((entry) => (
            <option key={entry} value={entry}>
              {t(`slots.${entry}`)}
            </option>
          ))}
        </select>
      </div>
      <p className={styles.note}>{t("demoNotice")}</p>
      <button type="submit" className={styles.button}>
        {t("submit")}
      </button>
    </form>
  );
}
