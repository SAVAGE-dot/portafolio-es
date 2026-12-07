"use client";

import { useTranslations } from "next-intl";
import { Fragment, useId, useState, type KeyboardEvent } from "react";
import {
  edgeInPlan,
  hubIds,
  hubName,
  hubs,
  routeEdges,
  type Hub,
  type HubId,
} from "./nexlog-content";
import { useNexlog } from "./nexlog-state";
import styles from "./nexlog.module.css";

const W = 420;
const H = 560;
const place = (hub: Hub) => ({ x: 34 + hub.x * 352, y: 30 + hub.y * 500 });
const byId = new Map(hubs.map((hub) => [hub.id, hub]));

function position(id: HubId) {
  const hub = byId.get(id);
  return hub ? place(hub) : { x: 0, y: 0 };
}

export function NexlogRoutes() {
  const t = useTranslations("Nexlog.network");
  const { from, to, setFrom, setTo, plan } = useNexlog();
  const fromId = useId();
  const toId = useId();
  const [picking, setPicking] = useState<"from" | "to">("to");

  const pick = (id: HubId) => {
    if (picking === "from") {
      setFrom(id);
      setPicking("to");
    } else {
      setTo(id);
      setPicking("from");
    }
  };

  const onKey = (event: KeyboardEvent<SVGGElement>, id: HubId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(id);
    }
  };

  return (
    <div className={styles.mapGrid}>
      <div className={styles.mapCard}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={styles.mapSvg}
          role="group"
          aria-label={t("mapLabel")}
        >
          <defs>
            <pattern
              id="nexlog-dots"
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1.5" cy="1.5" r="1" className={styles.mapDot} />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#nexlog-dots)" />
          {routeEdges.map((edge) => {
            const a = position(edge.from);
            const b = position(edge.to);
            const active = edgeInPlan(plan, edge);
            const bend = edge.mode === "air" ? 38 : 0;
            const mx = (a.x + b.x) / 2 + bend;
            const my = (a.y + b.y) / 2 - bend;
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`}
                className={styles.mapEdge}
                data-mode={edge.mode}
                data-active={active}
              />
            );
          })}
          {hubs.map((hub) => {
            const { x, y } = place(hub);
            const role =
              hub.id === from ? "from" : hub.id === to ? "to" : undefined;
            const onPath = plan?.path.includes(hub.id);
            return (
              <Fragment key={hub.id}>
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={t("hubLabel", { name: hub.name })}
                  aria-pressed={Boolean(role)}
                  className={styles.mapHub}
                  data-role={role}
                  data-path={onPath ? "" : undefined}
                  onClick={() => pick(hub.id)}
                  onKeyDown={(event) => onKey(event, hub.id)}
                >
                  <rect x={x - 11} y={y - 11} width="22" height="22" />
                  <rect
                    className={styles.mapFocus}
                    x={x - 17}
                    y={y - 17}
                    width="34"
                    height="34"
                  />
                  <text
                    x={x + (hub.x > 0.7 ? -18 : 18)}
                    y={y + 4}
                    textAnchor={hub.x > 0.7 ? "end" : "start"}
                    className={styles.mapName}
                  >
                    {hub.name}
                  </text>
                </g>
                {/* The A/B badge sits outside the button so its visible text is only the hub name. */}
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  className={styles.mapBadge}
                  aria-hidden="true"
                >
                  {role === "from" ? "A" : role === "to" ? "B" : ""}
                </text>
              </Fragment>
            );
          })}
        </svg>
        <ul className={styles.mapKey} aria-hidden="true">
          <li data-mode="road">{t("road")}</li>
          <li data-mode="air">{t("air")}</li>
        </ul>
      </div>

      <div className={styles.planner}>
        <div className={styles.plannerFields}>
          <div>
            <label htmlFor={fromId}>{t("from")}</label>
            <select
              id={fromId}
              value={from}
              onChange={(event) => setFrom(event.target.value as HubId)}
            >
              {hubIds.map((id) => (
                <option key={id} value={id}>
                  {hubName(id)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={toId}>{t("to")}</label>
            <select
              id={toId}
              value={to}
              onChange={(event) => setTo(event.target.value as HubId)}
            >
              {hubIds.map((id) => (
                <option key={id} value={id}>
                  {hubName(id)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className={styles.fieldHint}>
          {t("pickHint", { target: t(picking === "from" ? "from" : "to") })}
        </p>

        <div className={styles.planResult} aria-live="polite">
          {from === to ? (
            <p>{t("sameHub")}</p>
          ) : !plan ? (
            <p>{t("noRoute")}</p>
          ) : (
            <>
              <p className={styles.planTotal}>
                {t("total", {
                  hours: plan.hours,
                  days: Math.max(1, Math.ceil(plan.hours / 24)),
                })}
              </p>
              <ol className={styles.legs}>
                {plan.legs.map((leg, index) => (
                  <li key={`${leg.from}-${leg.to}`} data-mode={leg.mode}>
                    <span>
                      {hubName(plan.path[index])} →{" "}
                      {hubName(plan.path[index + 1])}
                    </span>
                    <small>
                      {t(leg.mode)} · {t("hours", { hours: leg.hours })}
                    </small>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
        <p className={styles.fieldHint}>{t("sample")}</p>

        <details className={styles.routeTable}>
          <summary>{t("allRoutes")}</summary>
          <ul>
            {routeEdges.map((edge) => (
              <li key={`${edge.from}-${edge.to}`}>
                {hubName(edge.from)} ↔ {hubName(edge.to)} · {t(edge.mode)} ·{" "}
                {t("hours", { hours: edge.hours })}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
