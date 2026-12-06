"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { OrigenCup } from "./origen-art";
import {
  defaultOrigenDrink,
  origenBases,
  origenExtras,
  origenMilks,
  origenSizeSpec,
  origenSizes,
  origenTemps,
  type OrigenCustomDrink,
  type OrigenExtra,
} from "./origen-content";
import { useOrigenOrder } from "./origen-order";
import styles from "./origen.module.css";

/** Live drink builder: every choice redraws the cup and the written recipe. */
export function OrigenBuilder() {
  const t = useTranslations("Origen.builder");
  const { addCustom } = useOrigenOrder();
  const [drink, setDrink] = useState<OrigenCustomDrink>(defaultOrigenDrink);
  const [added, setAdded] = useState(false);

  function update(next: Partial<OrigenCustomDrink>) {
    setDrink((current) => ({ ...current, ...next }));
    setAdded(false);
  }

  function toggleExtra(extra: OrigenExtra) {
    update({
      extras: drink.extras.includes(extra)
        ? drink.extras.filter((entry) => entry !== extra)
        : [...drink.extras, extra],
    });
  }

  const recipe = [
    t(`base.${drink.base}`),
    `${origenSizeSpec[drink.size].ml} ${t("ml")}`,
    t(`milk.${drink.milk}`),
    t(`temp.${drink.temp}`),
    ...drink.extras.map((extra) => t(`extras.${extra}`)),
  ].join(" · ");

  return (
    <div className={styles.builder} data-builder>
      <div className={styles.cupStage} data-drink-base={drink.base}>
        <OrigenCup className={styles.cup} drink={drink} />
        <p className={styles.recipe} data-recipe aria-live="polite">
          {recipe}
        </p>
      </div>

      <div className={styles.controls}>
        <fieldset className={styles.choice}>
          <legend>{t("base.legend")}</legend>
          <div>
            {origenBases.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="origen-base"
                  checked={drink.base === id}
                  onChange={() => update({ base: id })}
                />
                <span>{t(`base.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.choice}>
          <legend>{t("size.legend")}</legend>
          <div>
            {origenSizes.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="origen-size"
                  checked={drink.size === id}
                  onChange={() => update({ size: id })}
                />
                <span>{t(`size.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.choice}>
          <legend>{t("milk.legend")}</legend>
          <div>
            {origenMilks.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="origen-milk"
                  checked={drink.milk === id}
                  onChange={() => update({ milk: id })}
                />
                <span>{t(`milk.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.choice}>
          <legend>{t("temp.legend")}</legend>
          <div>
            {origenTemps.map((id) => (
              <label key={id}>
                <input
                  type="radio"
                  name="origen-temp"
                  checked={drink.temp === id}
                  onChange={() => update({ temp: id })}
                />
                <span>{t(`temp.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.choice}>
          <legend>{t("extras.legend")}</legend>
          <div>
            {origenExtras.map((id) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={drink.extras.includes(id)}
                  onChange={() => toggleExtra(id)}
                />
                <span>{t(`extras.${id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.builderActions}>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              addCustom(drink);
              setAdded(true);
            }}
          >
            {added ? t("added") : t("add")}
          </button>
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={() => update(defaultOrigenDrink)}
          >
            {t("reset")}
          </button>
        </div>
        <p className={styles.note}>{t("note")}</p>
      </div>
    </div>
  );
}
