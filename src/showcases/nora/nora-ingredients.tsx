"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type KeyboardEvent } from "react";
import { useHydrated } from "../shared/use-hydrated";
import { NoraIngredientArt } from "./nora-art";
import { noraIngredients, type NoraIngredientId } from "./nora-content";
import styles from "./nora.module.css";

export function NoraIngredients() {
  const t = useTranslations("Nora.ingredients");
  const hydrated = useHydrated();
  const [active, setActive] = useState<NoraIngredientId>("white-tea");
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = noraIngredients.indexOf(active);
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % noraIngredients.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + noraIngredients.length) % noraIngredients.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = noraIngredients.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const id = noraIngredients[next];
    setActive(id);
    tabs.current[id]?.focus();
  }

  return (
    <div className={styles.ingredients}>
      <div
        role="tablist"
        aria-label={t("tablist")}
        aria-orientation="vertical"
        className={styles.tabList}
        onKeyDown={onKeyDown}
      >
        {noraIngredients.map((id) => (
          <button
            key={id}
            ref={(node) => {
              tabs.current[id] = node;
            }}
            type="button"
            role="tab"
            id={`nora-tab-${id}`}
            aria-selected={active === id}
            aria-controls={`nora-panel-${id}`}
            tabIndex={active === id ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(id)}
          >
            <span className={styles.tabIndex} aria-hidden="true">
              {String(noraIngredients.indexOf(id) + 1).padStart(2, "0")}
            </span>
            {t(`items.${id}.name`)}
          </button>
        ))}
      </div>
      {noraIngredients.map((id) => (
        <div
          key={id}
          role="tabpanel"
          id={`nora-panel-${id}`}
          aria-labelledby={`nora-tab-${id}`}
          hidden={hydrated && active !== id}
          className={styles.tabPanel}
          data-ingredient={id}
        >
          <div className={styles.ingredientArt}>
            <NoraIngredientArt id={id} className={styles.fill} />
          </div>
          <div className={styles.ingredientCopy}>
            <p className={styles.label}>{t("origin")}</p>
            <h3 className={styles.h3}>{t(`items.${id}.name`)}</h3>
            <p>{t(`items.${id}.body`)}</p>
            <p className={styles.note}>{t(`items.${id}.feel`)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
