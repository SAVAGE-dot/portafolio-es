"use client";

import { useTranslations } from "next-intl";
import { useCollapsibleNav } from "../shared/use-collapsible-nav";
import { origenSections } from "./origen-content";
import styles from "./origen.module.css";

const panelId = "origen-nav-panel";

export function OrigenNav() {
  const t = useTranslations("Origen.nav");
  const { collapsible, open, setOpen, toggle, toggleRef } = useCollapsibleNav();

  return (
    <div className={styles.navWrap}>
      <button
        ref={toggleRef}
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls={panelId}
        data-js={collapsible ? "" : undefined}
        onClick={toggle}
      >
        <span className={styles.menuLines} aria-hidden="true" />
        <span className={styles.srOnly}>{open ? t("close") : t("open")}</span>
      </button>
      <nav
        id={panelId}
        aria-label={t("label")}
        className={styles.nav}
        data-collapsible={collapsible}
        data-open={open}
      >
        <ul>
          {origenSections.map((section) => (
            <li key={section}>
              <a href={`#${section}`} onClick={() => setOpen(false)}>
                {t(section)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
