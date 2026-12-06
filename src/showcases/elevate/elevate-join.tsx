"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { elevateJoinAreas, type ElevateArea } from "./elevate-content";
import styles from "./elevate.module.css";

type Draft = { name: string; email: string; area: ElevateArea };

const emptyDraft: Draft = { name: "", email: "", area: "design" };

/**
 * Demonstration sign-up. It prepares a local summary only: nobody is added to
 * a list, nothing is sent or stored, and the interface says so.
 */
export function ElevateJoinForm() {
  const t = useTranslations("Elevate.join");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [summary, setSummary] = useState<Draft | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSummary(draft);
  }

  if (summary) {
    return (
      <div className={styles.formCard} data-join-summary role="status">
        <h3 className={styles.formTitle}>{t("summaryTitle")}</h3>
        <p className={styles.note}>{t("summaryNotice")}</p>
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
            <dt>{t("area")}</dt>
            <dd>{t(`areas.${summary.area}`)}</dd>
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
    <form className={styles.formCard} onSubmit={onSubmit} data-join-form>
      <div className={styles.field}>
        <label htmlFor="elevate-name">{t("name")}</label>
        <input
          id="elevate-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="elevate-email">{t("email")}</label>
        <input
          id="elevate-email"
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
        <label htmlFor="elevate-area">{t("area")}</label>
        <select
          id="elevate-area"
          name="area"
          value={draft.area}
          onChange={(event) =>
            setDraft({
              ...draft,
              area:
                elevateJoinAreas.find(
                  (entry) => entry === event.target.value,
                ) ?? "design",
            })
          }
        >
          {elevateJoinAreas.map((entry) => (
            <option key={entry} value={entry}>
              {t(`areas.${entry}`)}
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
