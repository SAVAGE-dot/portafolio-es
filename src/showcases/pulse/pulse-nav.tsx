"use client";

import { useTranslations } from "next-intl";
import { useCollapsibleNav } from "../shared/use-collapsible-nav";
import { pulseSections } from "./pulse-content";
import styles from "./pulse.module.css";

const panelId = "pulse-nav-panel";

export function PulseNav() {
  const t = useTranslations("Pulse.nav");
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
        {open ? t("close") : t("open")}
      </button>
      <nav
        id={panelId}
        aria-label={t("label")}
        className={styles.nav}
        data-collapsible={collapsible}
        data-open={open}
      >
        <ul>
          {pulseSections.map((section) => (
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
