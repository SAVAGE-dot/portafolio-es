"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  ORBIT_BILLING_EVENT,
  orbitCycles,
  orbitPlans,
  orbitPrice,
  type OrbitCycle,
  type OrbitPlanId,
} from "./orbit-content";
import styles from "./orbit.module.css";

/**
 * Demo pricing with a billing switch. Prices are fictional. Choosing a plan
 * only marks it on the page: nothing is created, charged or sent.
 */
export function OrbitPricing() {
  const t = useTranslations("Orbit.pricing");
  const [cycle, setCycle] = useState<OrbitCycle>("monthly");
  const [chosen, setChosen] = useState<OrbitPlanId | null>(null);

  useEffect(() => {
    function onBilling(event: Event) {
      if (!(event instanceof CustomEvent)) {
        return;
      }
      const next = orbitCycles.find((entry) => entry === event.detail);
      if (next) {
        setCycle(next);
      }
    }
    window.addEventListener(ORBIT_BILLING_EVENT, onBilling);
    return () => window.removeEventListener(ORBIT_BILLING_EVENT, onBilling);
  }, []);

  const annual = cycle === "annual";

  return (
    <div className={styles.pricing} data-pricing data-cycle={cycle}>
      <div className={styles.cycle}>
        <span aria-hidden="true" data-active={!annual}>
          {t("monthly")}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label={t("switchLabel")}
          className={styles.switch}
          onClick={() => setCycle(annual ? "monthly" : "annual")}
        >
          <span aria-hidden="true" />
        </button>
        <span aria-hidden="true" data-active={annual}>
          {t("annual")}
          <small>{t("saving")}</small>
        </span>
      </div>

      <ul className={styles.plans}>
        {orbitPlans.map((plan) => {
          const price = orbitPrice(plan.monthly, cycle);
          const selected = chosen === plan.id;
          return (
            <li
              key={plan.id}
              className={styles.plan}
              data-plan={plan.id}
              data-featured={plan.featured ? "" : undefined}
            >
              {plan.featured ? (
                <p className={styles.badge}>{t("popular")}</p>
              ) : null}
              <h3 className={styles.planName}>{t(`plans.${plan.id}.name`)}</h3>
              <p>{t(`plans.${plan.id}.tagline`)}</p>
              <p className={styles.price}>
                <span data-price>${price}</span>
                <span className={styles.perSeat}>
                  {plan.monthly === 0 ? t("free") : t("perSeat")}
                </span>
              </p>
              <ul className={styles.perks}>
                <li>{t(`plans.${plan.id}.feature1`)}</li>
                <li>{t(`plans.${plan.id}.feature2`)}</li>
                <li>{t(`plans.${plan.id}.feature3`)}</li>
              </ul>
              <button
                type="button"
                className={styles.button}
                aria-pressed={selected}
                onClick={() => setChosen(selected ? null : plan.id)}
              >
                {selected ? t("chosen") : t("choose")}
                <span className={styles.srOnly}>
                  {" "}
                  · {t(`plans.${plan.id}.name`)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className={styles.pricingNote} role="status" data-pricing-note>
        {chosen
          ? t("chosenNote", { plan: t(`plans.${chosen}.name`) })
          : t("note")}
      </p>
    </div>
  );
}
