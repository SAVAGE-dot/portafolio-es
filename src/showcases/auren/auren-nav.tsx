"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { aurenSections } from "./auren-content";
import styles from "./auren.module.css";

const panelId = "auren-nav-panel";

function subscribeNever() {
  return () => {};
}

export function AurenNav() {
  const t = useTranslations("Auren.nav");
  // False on the server and during hydration, true afterwards: the menu only
  // collapses once JavaScript is running, so the links never disappear.
  const collapsible = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={toggle}
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls={panelId}
        data-js={collapsible ? "" : undefined}
        onClick={() => setOpen((value) => !value)}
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
          {aurenSections.map((section) => (
            <li key={section}>
              <a href={`#${section}`} onClick={() => setOpen(false)}>
                {t(section)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
