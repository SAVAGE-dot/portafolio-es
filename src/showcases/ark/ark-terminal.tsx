"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  arkCommands,
  arkNodeIds,
  countStatus,
  formatClock,
  healthyPercent,
  parseNodeId,
} from "./ark-content";
import { useArkSim } from "./ark-sim";
import styles from "./ark.module.css";

type Line = { id: number; kind: "in" | "out" | "err"; text: string };

export function ArkTerminal() {
  const t = useTranslations("Ark.terminal");
  const { state, dispatch } = useArkSim();
  const [lines, setLines] = useState<Line[]>(() => [
    { id: 0, kind: "out", text: t("welcome") },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const nextId = useRef(1);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) {
      log.scrollTop = log.scrollHeight;
    }
  }, [lines]);

  const run = (raw: string) => {
    const typed = raw.trim();
    if (!typed) {
      return;
    }
    const [command, argument] = typed.split(/\s+/);
    const name = command.toLowerCase();
    const add = (kind: Line["kind"], text: string): Line => ({
      id: nextId.current++,
      kind,
      text,
    });
    const echo = add("in", typed);
    setHistory((past) => [...past, typed]);
    setCursor(null);

    if (name === "clear") {
      setLines([]);
      return;
    }

    let reply: Line;
    switch (name) {
      case "help":
        reply = add("out", t("out.help"));
        break;
      case "status":
        reply = add(
          "out",
          t("out.status", {
            healthy: healthyPercent(state.status),
            ok: countStatus(state.status, "ok"),
            warn: countStatus(state.status, "warn"),
            crit: countStatus(state.status, "crit"),
            isolated: countStatus(state.status, "isolated"),
            blocked: state.blocked,
          }),
        );
        break;
      case "scan": {
        const flagged = arkNodeIds.filter(
          (id) => (state.status[id] ?? "ok") !== "ok",
        );
        reply = add(
          "out",
          flagged.length === 0
            ? t("out.scanClean")
            : t("out.scanFound", {
                count: flagged.length,
                nodes: flagged.join(", "),
              }),
        );
        break;
      }
      case "threats":
        reply = add(
          "out",
          state.events.length === 0
            ? t("out.threatsNone")
            : state.events
                .slice(0, 5)
                .map(
                  (event) =>
                    `${formatClock(event.at)}  ${t(`threat.${event.type}`)} > ${event.node}  [${t(`severity.${event.severity}`)}]`,
                )
                .join("\n"),
        );
        break;
      case "isolate":
      case "restore": {
        if (!argument) {
          reply = add("err", t("out.missingNode", { command: name }));
          break;
        }
        const node = parseNodeId(argument);
        if (!node) {
          reply = add("err", t("out.unknownNode", { node: argument }));
          break;
        }
        const isolated = state.status[node] === "isolated";
        if (name === "isolate") {
          if (isolated) {
            reply = add("err", t("out.alreadyIsolated", { node }));
          } else {
            dispatch({ type: "isolate", node });
            reply = add("out", t("out.isolated", { node }));
          }
        } else if (!isolated) {
          reply = add("err", t("out.notIsolated", { node }));
        } else {
          dispatch({ type: "restore", node });
          reply = add("out", t("out.restored", { node }));
        }
        break;
      }
      default:
        reply = add("err", t("out.unknown", { command: command }));
    }
    setLines((past) => [...past, echo, reply].slice(-60));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(value);
    setValue("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }
    event.preventDefault();
    if (history.length === 0) {
      return;
    }
    const last = history.length - 1;
    const next =
      event.key === "ArrowUp"
        ? Math.max(0, (cursor ?? history.length) - 1)
        : cursor === null || cursor >= last
          ? null
          : cursor + 1;
    setCursor(next);
    setValue(next === null ? "" : history[next]);
  };

  return (
    <div className={styles.terminal}>
      <div className={styles.terminalBar} aria-hidden="true">
        <span />
        <span />
        <span />
        <p>{t("barTitle")}</p>
      </div>
      <div
        ref={logRef}
        className={styles.terminalLog}
        role="log"
        aria-label={t("logLabel")}
        tabIndex={0}
      >
        {lines.map((line) => (
          <p key={line.id} data-kind={line.kind}>
            {line.kind === "in" ? <span aria-hidden="true">$ </span> : null}
            {line.text}
          </p>
        ))}
      </div>
      <form className={styles.terminalForm} onSubmit={onSubmit}>
        <label htmlFor="ark-command">
          <span className={styles.srOnly}>{t("inputLabel")}</span>
          <span aria-hidden="true">$</span>
        </label>
        <input
          id="ark-command"
          name="command"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t("placeholder")}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
        />
        <button type="submit">{t("run")}</button>
      </form>
      <ul className={styles.quick} aria-label={t("quickLabel")}>
        {arkCommands.map((command) => (
          <li key={command}>
            <button type="button" onClick={() => run(command)}>
              {command}
            </button>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => run("isolate N09")}>
            isolate N09
          </button>
        </li>
      </ul>
    </div>
  );
}
