"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { orbitTeamSizes, type OrbitTeamSize } from "./orbit-content";
import styles from "./orbit.module.css";

type Draft = { name: string; email: string; size: OrbitTeamSize };

const emptyDraft: Draft = { name: "", email: "", size: "small" };

/**
 * Demonstration form. It validates and prepares a local summary. Nothing is
 * sent, stored or created, and the interface says so.
 */
export function OrbitContactForm() {
  const t = useTranslations("Orbit.contact");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [summary, setSummary] = useState<Draft | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSummary(draft);
  }

  if (summary) {
    return (
      <div className={styles.formSummary} data-contact-summary role="status">
        <h3 className={styles.planName}>{t("summaryTitle")}</h3>
        <p className={styles.formNote}>{t("summaryNotice")}</p>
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
            <dt>{t("size")}</dt>
            <dd>{t(`sizes.${summary.size}`)}</dd>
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
    <form className={styles.form} onSubmit={onSubmit} data-contact-form>
      <div className={styles.field}>
        <label htmlFor="orbit-name">{t("name")}</label>
        <input
          id="orbit-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="orbit-email">{t("email")}</label>
        <input
          id="orbit-email"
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
        <label htmlFor="orbit-size">{t("size")}</label>
        <select
          id="orbit-size"
          name="size"
          value={draft.size}
          onChange={(event) =>
            setDraft({
              ...draft,
              size:
                orbitTeamSizes.find((entry) => entry === event.target.value) ??
                "small",
            })
          }
        >
          {orbitTeamSizes.map((entry) => (
            <option key={entry} value={entry}>
              {t(`sizes.${entry}`)}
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
