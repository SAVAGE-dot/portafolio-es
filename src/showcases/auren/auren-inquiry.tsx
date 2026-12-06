"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { aurenTypologies, type AurenTypology } from "./auren-content";
import styles from "./auren.module.css";

type Draft = {
  name: string;
  email: string;
  type: AurenTypology;
  message: string;
};

const emptyDraft: Draft = {
  name: "",
  email: "",
  type: "residential",
  message: "",
};

/**
 * Demonstration form. It validates and prepares a local summary. Nothing is
 * sent, stored, or confirmed, and the interface says so.
 */
export function AurenInquiry() {
  const t = useTranslations("Auren.contact");
  const typologies = useTranslations("Auren.projects.typologies");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [summary, setSummary] = useState<Draft | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSummary(draft);
  }

  if (summary) {
    return (
      <div className={styles.summary} data-inquiry-summary role="status">
        <h3 className={styles.summaryTitle}>{t("summaryTitle")}</h3>
        <p className={styles.summaryNotice}>{t("summaryNotice")}</p>
        <dl className={styles.facts}>
          <div>
            <dt>{t("name")}</dt>
            <dd>{summary.name}</dd>
          </div>
          <div>
            <dt>{t("email")}</dt>
            <dd>{summary.email}</dd>
          </div>
          <div>
            <dt>{t("type")}</dt>
            <dd>{typologies(summary.type)}</dd>
          </div>
          <div>
            <dt>{t("message")}</dt>
            <dd>{summary.message}</dd>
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
    <form className={styles.form} onSubmit={onSubmit} data-inquiry-form>
      <div className={styles.field}>
        <label htmlFor="auren-name">{t("name")}</label>
        <input
          id="auren-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="auren-email">{t("email")}</label>
        <input
          id="auren-email"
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
        <label htmlFor="auren-type">{t("type")}</label>
        <select
          id="auren-type"
          name="type"
          value={draft.type}
          onChange={(event) =>
            setDraft({
              ...draft,
              type:
                aurenTypologies.find((entry) => entry === event.target.value) ??
                "residential",
            })
          }
        >
          {aurenTypologies.map((entry) => (
            <option key={entry} value={entry}>
              {typologies(entry)}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="auren-message">{t("message")}</label>
        <textarea
          id="auren-message"
          name="message"
          rows={4}
          required
          value={draft.message}
          onChange={(event) =>
            setDraft({ ...draft, message: event.target.value })
          }
        />
      </div>
      <p className={styles.formNote}>{t("demoNotice")}</p>
      <button type="submit" className={styles.button}>
        {t("submit")}
      </button>
    </form>
  );
}
