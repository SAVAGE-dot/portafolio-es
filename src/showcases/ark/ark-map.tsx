"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  arkLinks,
  arkNodes,
  countStatus,
  type ArkNodeStatus,
  type ArkState,
} from "./ark-content";
import { useArkSim } from "./ark-sim";
import styles from "./ark.module.css";

type Arc = {
  node: string;
  angle: number;
  born: number;
  high: boolean;
};

type Colors = {
  signal: string;
  alert: string;
  warning: string;
  steel: string;
};

const nodeById = new Map(arkNodes.map((node) => [node.id, node]));
const MARGIN = 0.92;
const SPACING = (Math.sqrt(3) / 5.8) * MARGIN;
const ARC_MS = 1100;
const IMPACT_MS = 700;

function readColors(element: HTMLElement): Colors {
  const style = getComputedStyle(element);
  const read = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback;
  return {
    signal: read("--signal", "#3df2ff"),
    alert: read("--alert", "#ff2e63"),
    warning: read("--warning", "#ffb02e"),
    steel: read("--steel", "#5b6b8c"),
  };
}

function statusColor(status: ArkNodeStatus, colors: Colors) {
  switch (status) {
    case "ok":
      return colors.signal;
    case "warn":
      return colors.warning;
    case "crit":
      return colors.alert;
    case "isolated":
      return colors.steel;
  }
}

function hexPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  ctx.beginPath();
  for (let corner = 0; corner < 6; corner += 1) {
    const angle = (Math.PI / 3) * corner + Math.PI / 6;
    const px = x + radius * Math.cos(angle);
    const py = y + radius * Math.sin(angle);
    if (corner === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  size: number,
  now: number,
  state: ArkState,
  arcs: Arc[],
  colors: Colors,
  animate: boolean,
) {
  const half = size / 2;
  const scale = half * MARGIN;
  const hexRadius = ((SPACING * half) / Math.sqrt(3)) * 0.8;
  const place = (id: string) => {
    const node = nodeById.get(id);
    return node
      ? { x: half + node.x * scale, y: half + node.y * scale }
      : { x: half, y: half };
  };

  ctx.clearRect(0, 0, size, size);

  // Radar rings and the sweep.
  ctx.lineWidth = 1;
  ctx.strokeStyle = colors.steel;
  ctx.globalAlpha = 0.28;
  for (const ratio of [0.34, 0.67, 0.98]) {
    ctx.beginPath();
    ctx.arc(half, half, half * ratio, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(half, 2);
  ctx.lineTo(half, size - 2);
  ctx.moveTo(2, half);
  ctx.lineTo(size - 2, half);
  ctx.stroke();

  if (animate) {
    const sweep = ((now / 5200) % 1) * Math.PI * 2;
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = colors.signal;
    ctx.beginPath();
    ctx.moveTo(half, half);
    ctx.arc(half, half, half * 0.98, sweep - 0.55, sweep);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = colors.signal;
    ctx.beginPath();
    ctx.moveTo(half, half);
    ctx.lineTo(
      half + Math.cos(sweep) * half * 0.98,
      half + Math.sin(sweep) * half * 0.98,
    );
    ctx.stroke();
  }

  // Links.
  ctx.globalAlpha = 0.34;
  ctx.strokeStyle = colors.steel;
  ctx.lineWidth = 1;
  for (const [from, to] of arkLinks) {
    const a = place(from);
    const b = place(to);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Nodes.
  for (const node of arkNodes) {
    const status = state.status[node.id] ?? "ok";
    const color = statusColor(status, colors);
    const { x, y } = place(node.id);
    const pulse =
      animate && status === "crit" ? 0.5 + 0.5 * Math.sin(now / 240) : 0;

    ctx.setLineDash(status === "isolated" ? [3, 3] : []);
    hexPath(ctx, x, y, hexRadius);
    ctx.globalAlpha = status === "isolated" ? 0.1 : 0.2 + pulse * 0.3;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.globalAlpha = status === "ok" ? 0.7 : 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = status === "ok" ? 1 : 1.6;
    ctx.stroke();
    ctx.setLineDash([]);

    if (state.selected === node.id) {
      hexPath(ctx, x, y, hexRadius * 1.28);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  // Attack arcs and their impact rings.
  if (animate) {
    for (const arc of arcs) {
      const age = now - arc.born;
      const target = place(arc.node);
      const origin = {
        x: half + Math.cos(arc.angle) * half * 0.98,
        y: half + Math.sin(arc.angle) * half * 0.98,
      };
      const control = {
        x: half + (origin.x + target.x - 2 * half) * 0.18,
        y: half + (origin.y + target.y - 2 * half) * 0.18,
      };
      const at = (t: number) => ({
        x:
          (1 - t) * (1 - t) * origin.x +
          2 * (1 - t) * t * control.x +
          t * t * target.x,
        y:
          (1 - t) * (1 - t) * origin.y +
          2 * (1 - t) * t * control.y +
          t * t * target.y,
      });
      const color = arc.high ? colors.alert : colors.warning;

      if (age < ARC_MS) {
        const head = age / ARC_MS;
        const tail = Math.max(0, head - 0.34);
        ctx.beginPath();
        for (let step = 0; step <= 14; step += 1) {
          const point = at(tail + ((head - tail) * step) / 14);
          if (step === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        }
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        const tip = at(head);
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        const progress = (age - ARC_MS) / IMPACT_MS;
        if (progress < 1) {
          ctx.beginPath();
          ctx.arc(
            target.x,
            target.y,
            hexRadius * (0.8 + progress * 2.4),
            0,
            Math.PI * 2,
          );
          ctx.globalAlpha = (1 - progress) * 0.85;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }
  }
  ctx.globalAlpha = 1;
}

export function ArkMap() {
  const t = useTranslations("Ark.map");
  const { state, dispatch, reducedMotion } = useArkSim();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arcsRef = useRef<Arc[]>([]);
  const [size, setSize] = useState(0);
  const latest = state.events[0];

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      setSize(Math.floor(width));
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!latest || reducedMotion) {
      return;
    }
    arcsRef.current.push({
      node: latest.node,
      angle: (latest.id * 2.399963) % (Math.PI * 2),
      born: performance.now(),
      high: latest.severity === "high",
    });
  }, [latest, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size < 120) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const colors = readColors(canvas);
    const animate = !reducedMotion;
    let frame = 0;

    const render = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      arcsRef.current = arcsRef.current.filter(
        (arc) => now - arc.born < ARC_MS + IMPACT_MS,
      );
      drawScene(ctx, size, now, state, arcsRef.current, colors, animate);
      if (animate) {
        frame = requestAnimationFrame(render);
      }
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [size, state, reducedMotion]);

  const onPick = (event: ReactMouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const half = rect.width / 2;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const reach = ((SPACING * half) / Math.sqrt(3)) * 1.25;
    let found: string | null = null;
    let best = reach;
    for (const node of arkNodes) {
      const distance = Math.hypot(
        half + node.x * half * MARGIN - x,
        half + node.y * half * MARGIN - y,
      );
      if (distance < best) {
        best = distance;
        found = node.id;
      }
    }
    dispatch({ type: "select", node: found });
  };

  const ok = countStatus(state.status, "ok");
  const warn = countStatus(state.status, "warn");
  const crit = countStatus(state.status, "crit");
  const isolated = countStatus(state.status, "isolated");
  const selected = state.selected ? nodeById.get(state.selected) : null;
  const selectedStatus = selected ? (state.status[selected.id] ?? "ok") : "ok";

  return (
    <div className={styles.mapLayout}>
      <div className={styles.mapStage} ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className={styles.mapCanvas}
          role="img"
          aria-label={t("canvasLabel", { ok, warn, crit, isolated })}
          onClick={onPick}
        />
        <p className={styles.mapHint}>{t("hint")}</p>
      </div>

      <div className={styles.mapSide}>
        <ul className={styles.legend} aria-label={t("legend.label")}>
          {(["ok", "warn", "crit", "isolated"] as const).map((status) => (
            <li key={status} data-status={status}>
              <span aria-hidden="true" />
              {t(`legend.${status}`)}
              <strong>{countStatus(state.status, status)}</strong>
            </li>
          ))}
        </ul>

        <section className={styles.nodeCard} aria-labelledby="ark-node-title">
          <h3 id="ark-node-title">{t("node.title")}</h3>
          {selected ? (
            <>
              <p className={styles.nodeId}>{selected.id}</p>
              <dl>
                <div>
                  <dt>{t("node.ring")}</dt>
                  <dd>{t(`rings.${selected.ring}`)}</dd>
                </div>
                <div>
                  <dt>{t("node.status")}</dt>
                  <dd data-status={selectedStatus}>
                    {t(`legend.${selectedStatus}`)}
                  </dd>
                </div>
              </dl>
              <div className={styles.nodeActions}>
                {selectedStatus === "isolated" ? (
                  <button
                    type="button"
                    className={styles.ghost}
                    onClick={() =>
                      dispatch({ type: "restore", node: selected.id })
                    }
                  >
                    {t("node.restore")}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.danger}
                    onClick={() =>
                      dispatch({ type: "isolate", node: selected.id })
                    }
                  >
                    {t("node.isolate")}
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className={styles.muted}>{t("node.none")}</p>
          )}
        </section>

        <details className={styles.nodeList}>
          <summary>{t("list.summary")}</summary>
          <ul>
            {arkNodes.map((node) => {
              const status = state.status[node.id] ?? "ok";
              return (
                <li key={node.id}>
                  <button
                    type="button"
                    data-status={status}
                    aria-pressed={state.selected === node.id}
                    onClick={() => dispatch({ type: "select", node: node.id })}
                  >
                    <span>{node.id}</span>
                    <span>{t(`legend.${status}`)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      </div>
    </div>
  );
}
