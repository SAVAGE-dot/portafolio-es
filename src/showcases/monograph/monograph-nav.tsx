"use client";

import { useTranslations } from "next-intl";
import { useCollapsibleNav } from "../shared/use-collapsible-nav";
import { monographSections } from "./monograph-content";
import styles from "./monograph.module.css";

const panelId = "monograph-nav-panel";

export function MonographNav() {
  const t = useTranslations("Monograph.nav");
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
        <span className={styles.menuLabel}>
          {open ? t("close") : t("open")}
        </span>
      </button>
      <nav
        id={panelId}
        aria-label={t("label")}
        className={styles.nav}
        data-collapsible={collapsible}
        data-open={open}
      >
        <ul>
          {monographSections.map((section) => (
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
