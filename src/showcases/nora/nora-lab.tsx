"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { NoraVessel } from "./nora-art";
import {
  buildRoutine,
  getNoraProduct,
  noraFocus,
  noraMoment,
  noraProducts,
  noraQuestions,
  noraSizes,
  noraSkin,
  noraSteps,
  type NoraProductId,
  type NoraSize,
  type NoraStep,
} from "./nora-content";
import styles from "./nora.module.css";

type TrayEntry = { id: NoraProductId; size: NoraSize };
type Filter = "all" | NoraStep;

const filters: readonly Filter[] = ["all", ...noraSteps];

type NoraLabProps = {
  /** The ingredients chapter, rendered between the shelf and the tray. */
  children: ReactNode;
};

/**
 * Ritual finder, shelf, and tray share one state: what a visitor adds on the
 * shelf or from the finder shows up in the tray. Nothing is bought or sent.
 */
export function NoraLab({ children }: NoraLabProps) {
  const t = useTranslations("Nora");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [stage, setStage] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<NoraProductId>("alba");
  const [sizes, setSizes] = useState<Partial<Record<NoraProductId, NoraSize>>>(
    {},
  );
  const [tray, setTray] = useState<readonly TrayEntry[]>([]);
  const legend = useRef<HTMLHeadingElement>(null);
  const firstStage = useRef(true);

  useEffect(() => {
    if (firstStage.current) {
      firstStage.current = false;
      return;
    }
    legend.current?.focus();
  }, [stage]);

  const total = noraQuestions.length;
  const question = stage < total ? noraQuestions[stage] : null;
  const skin = noraSkin.find((entry) => entry === answers.skin);
  const focus = noraFocus.find((entry) => entry === answers.focus);
  const moment = noraMoment.find((entry) => entry === answers.moment);
  const routine =
    skin && focus && moment ? buildRoutine({ skin, focus, moment }) : null;
  const answered = question ? Boolean(answers[question.id]) : true;

  const visibleProducts = noraProducts.filter(
    (product) => filter === "all" || product.step === filter,
  );
  const current = visibleProducts.find((product) => product.id === selected);
  const detail = current ?? visibleProducts[0];
  const detailSize = detail ? (sizes[detail.id] ?? noraSizes[0]) : noraSizes[0];
  const inTray = (id: NoraProductId) => tray.some((entry) => entry.id === id);

  function setTrayEntry(id: NoraProductId, size: NoraSize) {
    setTray((entries) =>
      entries.some((entry) => entry.id === id)
        ? entries.map((entry) => (entry.id === id ? { id, size } : entry))
        : [...entries, { id, size }],
    );
  }

  function toggleTray(id: NoraProductId) {
    setTray((entries) =>
      entries.some((entry) => entry.id === id)
        ? entries.filter((entry) => entry.id !== id)
        : [...entries, { id, size: sizes[id] ?? noraSizes[0] }],
    );
  }

  function addRoutine() {
    if (!routine) {
      return;
    }
    for (const id of routine) {
      if (!inTray(id)) {
        setTrayEntry(id, sizes[id] ?? noraSizes[0]);
      }
    }
  }

  function restart() {
    setAnswers({});
    setStage(0);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (answered) {
      setStage((value) => value + 1);
    }
  }

  return (
    <>
      <section
        id="ritual"
        className={styles.section}
        aria-labelledby="nora-ritual-title"
      >
        <div className={styles.narrow}>
          <header className={styles.sectionHead} data-reveal>
            <p className={styles.label}>01 · {t("ritual.label")}</p>
            <h2 id="nora-ritual-title" className={styles.h2}>
              {t("ritual.title")}
            </h2>
            <p className={styles.lede}>{t("ritual.intro")}</p>
          </header>

          <div className={styles.quiz} data-quiz data-reveal>
            {question ? (
              <form onSubmit={onSubmit}>
                <p className={styles.progress} aria-live="polite">
                  {t("ritual.progress", { current: stage + 1, total })}
                </p>
                <div className={styles.progressBar} aria-hidden="true">
                  <span style={{ width: `${((stage + 1) / total) * 100}%` }} />
                </div>
                <fieldset className={styles.fieldset}>
                  <legend>
                    <h3
                      ref={legend}
                      tabIndex={-1}
                      className={styles.question}
                      data-question={question.id}
                    >
                      {t(`ritual.questions.${question.id}`)}
                    </h3>
                  </legend>
                  <div className={styles.options}>
                    {question.options.map((option) => (
                      <label key={option} className={styles.option}>
                        <input
                          type="radio"
                          name={`nora-${question.id}`}
                          value={option}
                          checked={answers[question.id] === option}
                          onChange={() =>
                            setAnswers((value) => ({
                              ...value,
                              [question.id]: option,
                            }))
                          }
                          className={styles.srOnly}
                        />
                        <span className={styles.optionBody}>
                          <span>{t(`ritual.options.${option}.name`)}</span>
                          <span className={styles.optionHint}>
                            {t(`ritual.options.${option}.hint`)}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className={styles.quizActions}>
                  <button
                    type="button"
                    className={styles.buttonGhost}
                    disabled={stage === 0}
                    onClick={() => setStage((value) => value - 1)}
                  >
                    {t("ritual.back")}
                  </button>
                  <button
                    type="submit"
                    className={styles.button}
                    disabled={!answered}
                  >
                    {stage === total - 1
                      ? t("ritual.seeRoutine")
                      : t("ritual.next")}
                  </button>
                </div>
              </form>
            ) : routine && moment ? (
              <div data-routine>
                <h3
                  ref={legend}
                  tabIndex={-1}
                  className={styles.question}
                  data-question="result"
                >
                  {t(`ritual.result.title.${moment}`)}
                </h3>
                <p className={styles.lede}>{t("ritual.result.intro")}</p>
                <ol className={styles.routine}>
                  {routine.map((id, position) => {
                    const product = getNoraProduct(id);
                    return (
                      <li key={id} data-routine-step={product.step}>
                        <NoraVessel
                          kind={product.kind}
                          tone={product.tone}
                          className={styles.routineVessel}
                        />
                        <div>
                          <p className={styles.label}>
                            {String(position + 1).padStart(2, "0")} ·{" "}
                            {t(`steps.${product.step}`)}
                          </p>
                          <p className={styles.productName}>
                            {t(`products.${id}.name`)}
                          </p>
                          <p className={styles.note}>
                            {t(`products.${id}.texture`)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <div className={styles.quizActions}>
                  <button
                    type="button"
                    className={styles.button}
                    onClick={addRoutine}
                  >
                    {t("ritual.result.addAll")}
                  </button>
                  <button
                    type="button"
                    className={styles.buttonGhost}
                    onClick={restart}
                  >
                    {t("ritual.result.restart")}
                  </button>
                </div>
              </div>
            ) : null}
            <p className={styles.note}>{t("ritual.disclaimer")}</p>
          </div>
        </div>
      </section>

      <section
        id="shelf"
        className={`${styles.section} ${styles.tinted}`}
        aria-labelledby="nora-shelf-title"
      >
        <div className={styles.wide}>
          <header className={styles.sectionHead} data-reveal>
            <p className={styles.label}>02 · {t("shelf.label")}</p>
            <h2 id="nora-shelf-title" className={styles.h2}>
              {t("shelf.title")}
            </h2>
            <p className={styles.lede}>{t("shelf.intro")}</p>
          </header>

          <div
            role="group"
            aria-label={t("shelf.filterLabel")}
            className={styles.filters}
          >
            {filters.map((key) => (
              <button
                key={key}
                type="button"
                className={styles.chip}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {key === "all" ? t("shelf.all") : t(`steps.${key}`)}
              </button>
            ))}
          </div>

          <ul className={styles.shelf} data-shelf>
            {visibleProducts.map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  className={styles.shelfItem}
                  aria-pressed={detail?.id === product.id}
                  data-product={product.id}
                  onClick={() => setSelected(product.id)}
                >
                  <span className={styles.arch}>
                    <NoraVessel
                      kind={product.kind}
                      tone={product.tone}
                      className={styles.shelfVessel}
                    />
                  </span>
                  <span className={styles.label}>
                    {t(`steps.${product.step}`)}
                  </span>
                  <span className={styles.productName}>
                    {t(`products.${product.id}.name`)}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {detail ? (
            <article
              className={styles.detail}
              aria-labelledby="nora-detail-title"
              data-detail={detail.id}
              aria-live="polite"
            >
              <div className={styles.detailArt}>
                <NoraVessel
                  kind={detail.kind}
                  tone={detail.tone}
                  className={styles.detailVessel}
                />
              </div>
              <div className={styles.detailBody}>
                <p className={styles.label}>
                  {t(`steps.${detail.step}`)} · {t("shelf.selected")}
                </p>
                <h3 id="nora-detail-title" className={styles.h3}>
                  {t(`products.${detail.id}.name`)}
                </h3>
                <p>{t(`products.${detail.id}.note`)}</p>
                <p className={styles.note}>
                  {t("shelf.texture")}: {t(`products.${detail.id}.texture`)}
                </p>
                <fieldset className={styles.sizes}>
                  <legend className={styles.label}>
                    {t("shelf.sizeLabel")}
                  </legend>
                  {noraSizes.map((size) => (
                    <label key={size} className={styles.size}>
                      <input
                        type="radio"
                        name={`nora-size-${detail.id}`}
                        checked={detailSize === size}
                        onChange={() => {
                          setSizes((value) => ({
                            ...value,
                            [detail.id]: size,
                          }));
                          if (inTray(detail.id)) {
                            setTrayEntry(detail.id, size);
                          }
                        }}
                        className={styles.srOnly}
                      />
                      <span>{t("shelf.size", { ml: size })}</span>
                    </label>
                  ))}
                </fieldset>
                <button
                  type="button"
                  className={styles.button}
                  aria-pressed={inTray(detail.id)}
                  onClick={() => toggleTray(detail.id)}
                >
                  {inTray(detail.id) ? t("shelf.remove") : t("shelf.add")}
                </button>
              </div>
            </article>
          ) : null}
        </div>
      </section>

      {children}

      <section
        id="tray"
        className={styles.section}
        aria-labelledby="nora-tray-title"
      >
        <div className={styles.narrow}>
          <header className={styles.sectionHead} data-reveal>
            <p className={styles.label}>04 · {t("tray.label")}</p>
            <h2 id="nora-tray-title" className={styles.h2}>
              {t("tray.title")}
            </h2>
            <p className={styles.lede}>{t("tray.intro")}</p>
          </header>
          <div className={styles.tray} data-tray data-reveal>
            {tray.length === 0 ? (
              <p className={styles.empty} data-tray-empty>
                {t("tray.empty")}
              </p>
            ) : (
              <>
                <ul className={styles.trayList}>
                  {tray.map((entry) => {
                    const product = getNoraProduct(entry.id);
                    return (
                      <li key={entry.id} data-tray-item={entry.id}>
                        <NoraVessel
                          kind={product.kind}
                          tone={product.tone}
                          className={styles.trayVessel}
                        />
                        <div>
                          <p className={styles.label}>
                            {t(`steps.${product.step}`)}
                          </p>
                          <p className={styles.productName}>
                            {t(`products.${entry.id}.name`)}
                          </p>
                          <p className={styles.note}>
                            {t("shelf.size", { ml: entry.size })}
                          </p>
                        </div>
                        <button
                          type="button"
                          className={styles.linkButton}
                          onClick={() =>
                            setTray((entries) =>
                              entries.filter((item) => item.id !== entry.id),
                            )
                          }
                        >
                          {t("tray.remove")}
                          <span className={styles.srOnly}>
                            {" "}
                            · {t(`products.${entry.id}.name`)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  className={styles.buttonGhost}
                  onClick={() => setTray([])}
                >
                  {t("tray.clear")}
                </button>
              </>
            )}
            <p className={styles.trayNote}>{t("tray.note")}</p>
          </div>
        </div>
      </section>

      {tray.length > 0 ? (
        <a href="#tray" className={styles.pill} data-tray-pill>
          {t("tray.pill", { count: tray.length })}
        </a>
      ) : null}
    </>
  );
}
