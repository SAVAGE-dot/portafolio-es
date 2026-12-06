"use client";

import { useTranslations } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  OrigenCustomDrink,
  OrigenMenuId,
  OrigenSlipEntry,
} from "./origen-content";
import styles from "./origen.module.css";

type OrderApi = {
  entries: readonly OrigenSlipEntry[];
  addMenu: (id: OrigenMenuId) => void;
  addCustom: (drink: OrigenCustomDrink) => void;
  remove: (key: number) => void;
  clear: () => void;
};

const OrderContext = createContext<OrderApi | null>(null);

export function useOrigenOrder() {
  const api = useContext(OrderContext);
  if (!api) {
    throw new Error("useOrigenOrder needs OrigenOrderProvider");
  }
  return api;
}

/**
 * Local slip shared by the menu and the drink builder. It lives only in
 * memory: nothing is ordered, sent or saved, and the interface says so.
 */
export function OrigenOrderProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<readonly OrigenSlipEntry[]>([]);
  const [counter, setCounter] = useState(1);

  const addMenu = useCallback(
    (id: OrigenMenuId) => {
      setEntries((current) => [...current, { key: counter, kind: "menu", id }]);
      setCounter((value) => value + 1);
    },
    [counter],
  );
  const addCustom = useCallback(
    (drink: OrigenCustomDrink) => {
      setEntries((current) => [
        ...current,
        { key: counter, kind: "custom", drink },
      ]);
      setCounter((value) => value + 1);
    },
    [counter],
  );
  const remove = useCallback((key: number) => {
    setEntries((current) => current.filter((entry) => entry.key !== key));
  }, []);
  const clear = useCallback(() => setEntries([]), []);

  const api = useMemo(
    () => ({ entries, addMenu, addCustom, remove, clear }),
    [entries, addMenu, addCustom, remove, clear],
  );

  return <OrderContext.Provider value={api}>{children}</OrderContext.Provider>;
}

/** Fixed ticket at the bottom: a native details element, closed by default. */
export function OrigenSlip() {
  const t = useTranslations("Origen");
  const { entries, remove, clear } = useOrigenOrder();

  return (
    <details className={styles.slip} data-slip>
      <summary>
        <span className={styles.slipTitle}>{t("slip.label")}</span>
        <span className={styles.slipCount} data-slip-count>
          {t("slip.count", { count: entries.length })}
        </span>
      </summary>
      <div className={styles.slipBody}>
        {entries.length === 0 ? (
          <p data-slip-empty>{t("slip.empty")}</p>
        ) : (
          <ul>
            {entries.map((entry) => (
              <li key={entry.key} data-slip-item>
                <span>
                  {entry.kind === "menu"
                    ? t(`menu.items.${entry.id}.name`)
                    : [
                        t(`builder.base.${entry.drink.base}`),
                        t(`builder.size.${entry.drink.size}`),
                        t(`builder.milk.${entry.drink.milk}`),
                        t(`builder.temp.${entry.drink.temp}`),
                        ...entry.drink.extras.map((extra) =>
                          t(`builder.extras.${extra}`),
                        ),
                      ].join(" · ")}
                </span>
                <button type="button" onClick={() => remove(entry.key)}>
                  {t("slip.remove")}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.slipNote}>{t("slip.note")}</p>
        {entries.length > 0 ? (
          <button type="button" className={styles.slipClear} onClick={clear}>
            {t("slip.clear")}
          </button>
        ) : null}
      </div>
    </details>
  );
}
