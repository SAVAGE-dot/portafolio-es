"use client";

import { useTranslations } from "next-intl";
import {
  arkThreats,
  countStatus,
  formatClock,
  healthyPercent,
} from "./ark-content";
import { useArkSim } from "./ark-sim";
import styles from "./ark.module.css";

const CHART_W = 240;
const CHART_H = 70;

export function ArkDashboard() {
  const t = useTranslations("Ark.dashboard");
  const { state, dispatch, auto, setAuto, reducedMotion } = useArkSim();
  const peak = Math.max(...state.series, 1);
  const step = CHART_W / (state.series.length - 1);
  const points = state.series.map(
    (value, index) =>
      `${(index * step).toFixed(1)},${(CHART_H - 4 - (value / peak) * (CHART_H - 12)).toFixed(1)}`,
  );
  const line = points.join(" ");
  const area = `0,${CHART_H} ${line} ${CHART_W},${CHART_H}`;
  const totalThreats = arkThreats.reduce(
    (sum, type) => sum + state.byType[type],
    0,
  );
  const crit = countStatus(state.status, "crit");

  return (
    <div className={styles.dash}>
      <div className={styles.dashBar}>
        <button
          type="button"
          className={styles.ghost}
          onClick={() => dispatch({ type: "simulate" })}
        >
          {t("simulate")}
        </button>
        <label className={styles.switch}>
          <input
            type="checkbox"
            checked={auto}
            onChange={(event) => setAuto(event.target.checked)}
          />
          <span>{t("auto")}</span>
        </label>
        {reducedMotion ? (
          <p className={styles.muted}>{t("reducedNote")}</p>
        ) : null}
      </div>

      <ul className={styles.kpis}>
        <li>
          <span>{t("kpi.blocked")}</span>
          <strong>{state.blocked}</strong>
        </li>
        <li data-tone={crit > 0 ? "alert" : undefined}>
          <span>{t("kpi.critical")}</span>
          <strong>{crit}</strong>
        </li>
        <li>
          <span>{t("kpi.healthy")}</span>
          <strong>{healthyPercent(state.status)}%</strong>
        </li>
        <li>
          <span>{t("kpi.isolated")}</span>
          <strong>{countStatus(state.status, "isolated")}</strong>
        </li>
      </ul>

      <div className={styles.dashGrid}>
        <section className={styles.panel} aria-labelledby="ark-load-title">
          <h3 id="ark-load-title">{t("load.title")}</h3>
          <svg
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            className={styles.chart}
            role="img"
            aria-label={t("load.label", { peak })}
            preserveAspectRatio="none"
          >
            <polygon points={area} className={styles.chartArea} />
            <polyline points={line} className={styles.chartLine} />
          </svg>
          <p className={styles.muted}>{t("load.note")}</p>
        </section>

        <section className={styles.panel} aria-labelledby="ark-type-title">
          <h3 id="ark-type-title">{t("types.title")}</h3>
          <ul className={styles.bars}>
            {arkThreats.map((type) => {
              const share = Math.round(
                (state.byType[type] / totalThreats) * 100,
              );
              return (
                <li key={type}>
                  <span>{t(`types.${type}`)}</span>
                  <span className={styles.barTrack}>
                    <span style={{ width: `${share}%` }} data-type={type} />
                  </span>
                  <strong>{state.byType[type]}</strong>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          className={`${styles.panel} ${styles.feed}`}
          aria-labelledby="ark-feed-title"
        >
          <h3 id="ark-feed-title">{t("feed.title")}</h3>
          {state.events.length === 0 ? (
            <p className={styles.muted}>{t("feed.empty")}</p>
          ) : (
            <ol>
              {state.events.slice(0, 6).map((event) => (
                <li key={event.id} data-severity={event.severity}>
                  <time>{formatClock(event.at)}</time>
                  <span>{t(`types.${event.type}`)}</span>
                  <span>{event.node}</span>
                  <strong>{t(`feed.severity.${event.severity}`)}</strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
