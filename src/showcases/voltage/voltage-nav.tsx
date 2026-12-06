"use client";

import { useTranslations } from "next-intl";
import { useCollapsibleNav } from "../shared/use-collapsible-nav";
import { voltageSections } from "./voltage-content";
import styles from "./voltage.module.css";

const panelId = "voltage-nav-panel";

export function VoltageNav() {
  const t = useTranslations("Voltage.nav");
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
        <span className={styles.menuBars} aria-hidden="true" />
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
          {voltageSections.map((section, index) => (
            <li key={section}>
              <a href={`#${section}`} onClick={() => setOpen(false)}>
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {t(section)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
