"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { useHydrated } from "../shared/use-hydrated";
import { ORBIT_BILLING_EVENT, type OrbitCycle } from "./orbit-content";
import styles from "./orbit.module.css";

type Command =
  | {
      id: "features" | "pricing" | "faq" | "contact";
      kind: "go";
      target: string;
    }
  | { id: "monthly" | "annual"; kind: "billing"; target: OrbitCycle };

const commands: readonly Command[] = [
  { id: "features", kind: "go", target: "#features" },
  { id: "pricing", kind: "go", target: "#pricing" },
  { id: "faq", kind: "go", target: "#faq" },
  { id: "contact", kind: "go", target: "#contact" },
  { id: "monthly", kind: "billing", target: "monthly" },
  { id: "annual", kind: "billing", target: "annual" },
];

function plain(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Command palette in a native modal dialog. Ctrl or Cmd plus K opens it, the
 * arrow keys move, Enter runs and Escape closes it. It only navigates the page
 * and switches the demo billing cycle.
 */
export function OrbitPalette() {
  const t = useTranslations("Orbit.palette");
  const hydrated = useHydrated();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  const results = commands.filter((command) =>
    plain(t(`commands.${command.id}`)).includes(plain(query.trim())),
  );
  const index = Math.min(active, Math.max(0, results.length - 1));

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current && !dialog.current.open) {
          dialog.current.showModal();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function run(command: Command) {
    dialog.current?.close();
    if (command.kind === "billing") {
      window.dispatchEvent(
        new CustomEvent<OrbitCycle>(ORBIT_BILLING_EVENT, {
          detail: command.target,
        }),
      );
      window.location.hash = "#pricing";
    } else {
      window.location.hash = command.target;
    }
  }

  function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(Math.min(results.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(Math.max(0, index - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const command = results[index];
      if (command) {
        run(command);
      }
    }
  }

  function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      event.currentTarget.close();
    }
  }

  return (
    <>
      {hydrated ? (
        <button
          type="button"
          className={styles.paletteButton}
          onClick={() => dialog.current?.showModal()}
          data-palette-open
        >
          <span>{t("open")}</span>
          <kbd aria-hidden="true">Ctrl K</kbd>
        </button>
      ) : null}
      <dialog
        ref={dialog}
        className={styles.palette}
        aria-label={t("label")}
        onClick={onBackdrop}
        onClose={() => {
          setQuery("");
          setActive(0);
        }}
        data-palette
      >
        <div className={styles.paletteBody}>
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={
              results[index] ? `${listId}-${results[index].id}` : undefined
            }
            aria-label={t("search")}
            placeholder={t("placeholder")}
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            className={styles.paletteInput}
          />
          <ul
            id={listId}
            role="listbox"
            aria-label={t("results")}
            className={styles.paletteList}
          >
            {results.map((command, position) => (
              <li
                key={command.id}
                id={`${listId}-${command.id}`}
                role="option"
                aria-selected={position === index}
                data-command={command.id}
                onClick={() => run(command)}
                onMouseMove={() => setActive(position)}
              >
                <span>{t(`commands.${command.id}`)}</span>
                <span className={styles.paletteKind}>
                  {t(`kinds.${command.kind}`)}
                </span>
              </li>
            ))}
          </ul>
          {results.length === 0 ? (
            <p className={styles.paletteEmpty} role="status">
              {t("empty")}
            </p>
          ) : null}
          <p className={styles.paletteHint}>{t("hint")}</p>
        </div>
      </dialog>
    </>
  );
}
