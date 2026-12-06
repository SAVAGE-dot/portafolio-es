"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { voltageInterests, type VoltageInterest } from "./voltage-content";
import styles from "./voltage.module.css";

type Draft = { name: string; email: string; interest: VoltageInterest };

const emptyDraft: Draft = { name: "", email: "", interest: "updates" };

/**
 * Demonstration form. It validates and prepares a local summary. Nothing is
 * sent, stored or reserved, and the interface says so.
 */
export function VoltageInterestForm() {
  const t = useTranslations("Voltage.interest");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [summary, setSummary] = useState<Draft | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSummary(draft);
  }

  if (summary) {
    return (
      <div className={styles.formSummary} data-interest-summary role="status">
        <h3 className={styles.h3}>{t("summaryTitle")}</h3>
        <p className={styles.formNote}>{t("summaryNotice")}</p>
        <dl className={styles.summary}>
          <div>
            <dt>{t("name")}</dt>
            <dd>{summary.name}</dd>
          </div>
          <div>
            <dt>{t("email")}</dt>
            <dd>{summary.email}</dd>
          </div>
          <div>
            <dt>{t("topic")}</dt>
            <dd>{t(`topics.${summary.interest}`)}</dd>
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
    <form className={styles.form} onSubmit={onSubmit} data-interest-form>
      <div className={styles.field}>
        <label htmlFor="voltage-name">{t("name")}</label>
        <input
          id="voltage-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="voltage-email">{t("email")}</label>
        <input
          id="voltage-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={draft.email}
          onChange={(event) =>
            setDraft({ ...draft, email: event.target.value })
          }
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="voltage-topic">{t("topic")}</label>
        <select
          id="voltage-topic"
          name="topic"
          value={draft.interest}
          onChange={(event) =>
            setDraft({
              ...draft,
              interest:
                voltageInterests.find(
                  (entry) => entry === event.target.value,
                ) ?? "updates",
            })
          }
        >
          {voltageInterests.map((entry) => (
            <option key={entry} value={entry}>
              {t(`topics.${entry}`)}
            </option>
          ))}
        </select>
      </div>
      <p className={styles.formNote}>{t("demoNotice")}</p>
      <button type="submit" className={styles.button}>
        {t("submit")}
      </button>
    </form>
  );
}
