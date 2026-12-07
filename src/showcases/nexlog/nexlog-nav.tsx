"use client";

import { useTranslations } from "next-intl";
import { useCollapsibleNav } from "../shared/use-collapsible-nav";
import { nexlogSections } from "./nexlog-content";
import styles from "./nexlog.module.css";

const panelId = "nexlog-nav-panel";

export function NexlogNav() {
  const t = useTranslations("Nexlog.nav");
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
        <ol>
          {nexlogSections.map((section, index) => (
            <li key={section}>
              <a href={`#${section}`} onClick={() => setOpen(false)}>
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {t(section)}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
