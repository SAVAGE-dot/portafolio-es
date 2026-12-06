"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useHydrated } from "../shared/use-hydrated";
import {
  origenCategories,
  origenMenu,
  type OrigenCategory,
} from "./origen-content";
import { useOrigenOrder } from "./origen-order";
import styles from "./origen.module.css";

/**
 * Interactive carta. Every category is rendered; once JavaScript runs only the
 * chosen one stays visible. Adding an item only touches the local slip.
 */
export function OrigenMenu() {
  const t = useTranslations("Origen.menu");
  const hydrated = useHydrated();
  const { addMenu } = useOrigenOrder();
  const [category, setCategory] = useState<OrigenCategory>("coffee");
  const [flash, setFlash] = useState<string | null>(null);

  return (
    <div className={styles.carta} data-menu>
      <div className={styles.cartaTabs} role="group" aria-label={t("tabs")}>
        {origenCategories.map((entry) => (
          <button
            key={entry}
            type="button"
            aria-pressed={entry === category}
            data-category={entry}
            onClick={() => setCategory(entry)}
          >
            {t(`categories.${entry}`)}
          </button>
        ))}
      </div>

      {origenCategories.map((entry) => (
        <section
          key={entry}
          className={styles.cartaGroup}
          hidden={hydrated && entry !== category}
          aria-label={t(`categories.${entry}`)}
          data-group={entry}
        >
          <h3 className={styles.cartaHeading}>{t(`categories.${entry}`)}</h3>
          <ul>
            {origenMenu
              .filter((item) => item.category === entry)
              .map((item) => (
                <li key={item.id} className={styles.dish} data-dish={item.id}>
                  <div className={styles.dishHead}>
                    <h4>{t(`items.${item.id}.name`)}</h4>
                    <span className={styles.leader} aria-hidden="true" />
                    <span className={styles.serving}>
                      {t(`serving.${item.serving}`)}
                    </span>
                  </div>
                  <p>{t(`items.${item.id}.note`)}</p>
                  <div className={styles.dishFoot}>
                    {"strength" in item ? (
                      <span
                        className={styles.strength}
                        role="img"
                        aria-label={t("strength", { level: item.strength })}
                      >
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <i key={dot} data-on={dot <= item.strength} />
                        ))}
                      </span>
                    ) : (
                      <span />
                    )}
                    {hydrated ? (
                      <button
                        type="button"
                        className={styles.addButton}
                        onClick={() => {
                          addMenu(item.id);
                          setFlash(item.id);
                        }}
                      >
                        {flash === item.id ? t("added") : t("add")}
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
