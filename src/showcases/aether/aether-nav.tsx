"use client";

import { useTranslations } from "next-intl";
import { useCollapsibleNav } from "../shared/use-collapsible-nav";
import { aetherSections } from "./aether-content";
import styles from "./aether.module.css";

const panelId = "aether-nav-panel";

export function AetherNav() {
  const t = useTranslations("Aether.nav");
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
          {aetherSections.map((section) => (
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
