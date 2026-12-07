"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { hasWebGL2 } from "../shared/webgl";
import { AetherGlyph, AetherHeroArt } from "./aether-art";
import {
  aetherPaletteColors,
  aetherPalettes,
  aetherPresets,
  aetherShapes,
  aetherStudies,
  defaultScene,
  interpret,
  type AetherReading,
  type AetherScene,
  type AetherShape,
} from "./aether-content";
import styles from "./aether.module.css";

const AetherCanvas = dynamic(
  () => import("./aether-canvas").then((module) => module.AetherCanvas),
  { ssr: false },
);

type AetherContextValue = {
  scene: AetherScene;
  prompt: string;
  reading: AetherReading | null;
  setPrompt: (prompt: string) => void;
  applyPrompt: (prompt: string) => void;
  applyScene: (scene: AetherScene) => void;
  patchScene: (patch: Partial<AetherScene>) => void;
};

const AetherContext = createContext<AetherContextValue | null>(null);

export function AetherProvider({ children }: { children: ReactNode }) {
  const [scene, setScene] = useState<AetherScene>(defaultScene);
  const [prompt, setPrompt] = useState("");
  const [reading, setReading] = useState<AetherReading | null>(null);

  const applyPrompt = useCallback((text: string) => {
    const result = interpret(text);
    setPrompt(text);
    setReading(result);
    setScene({
      shape: result.shape,
      palette: result.palette,
      energy: result.energy,
    });
  }, []);

  const applyScene = useCallback((next: AetherScene) => {
    setScene(next);
    setReading(null);
  }, []);

  const patchScene = useCallback((patch: Partial<AetherScene>) => {
    setScene((current) => ({ ...current, ...patch }));
    setReading(null);
  }, []);

  const value = useMemo(
    () => ({
      scene,
      prompt,
      reading,
      setPrompt,
      applyPrompt,
      applyScene,
      patchScene,
    }),
    [scene, prompt, reading, applyPrompt, applyScene, patchScene],
  );

  return (
    <AetherContext.Provider value={value}>{children}</AetherContext.Provider>
  );
}

function useAether() {
  const value = useContext(AetherContext);
  if (!value) {
    throw new Error("useAether must be used inside AetherProvider");
  }
  return value;
}

function noopSubscribe() {
  return () => {};
}

function useMediaQuery(query: string, server: boolean) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

export function AetherPlayground() {
  const t = useTranslations("Aether.playground");
  const { scene, prompt, reading, setPrompt, applyPrompt, patchScene } =
    useAether();
  const still = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const compact = useMediaQuery("(max-width: 700px)", true);
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailed(true), []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (prompt.trim()) {
      applyPrompt(prompt);
    }
  };

  // Without WebGL the poster stays and the three.js chunk is never fetched.
  const webgl = useSyncExternalStore(noopSubscribe, hasWebGL2, () => true);
  const showCanvas = webgl && !failed;
  return (
    <div className={styles.playground}>
      <div className={styles.stageWrap}>
        <div
          ref={stageRef}
          className={styles.stage}
          role="img"
          aria-label={t("stage.label", {
            shape: t(`shapes.${scene.shape}`),
            palette: t(`palettes.${scene.palette}`),
          })}
        >
          <div className={styles.poster} data-ready={ready && showCanvas}>
            <AetherHeroArt className={styles.posterArt} />
          </div>
          {showCanvas ? (
            <div className={styles.canvasBox} data-ready={ready}>
              <AetherCanvas
                scene={scene}
                count={compact ? 6500 : 14000}
                still={still}
                visible={visible}
                onReady={onReady}
                onFailure={onFailure}
              />
            </div>
          ) : null}
        </div>
        {!showCanvas ? (
          <p className={styles.fallback}>{t("stage.fallback")}</p>
        ) : null}
        <p className={styles.stageHint}>{t("stage.hint")}</p>
      </div>

      <div className={styles.console}>
        <form className={styles.promptForm} onSubmit={onSubmit}>
          <label htmlFor="aether-prompt">{t("form.label")}</label>
          <div>
            <input
              id="aether-prompt"
              name="prompt"
              type="text"
              value={prompt}
              maxLength={120}
              placeholder={t("form.placeholder")}
              autoComplete="off"
              onChange={(event) => setPrompt(event.target.value)}
            />
            <button type="submit" disabled={!prompt.trim()}>
              {t("form.submit")}
            </button>
          </div>
        </form>

        <ul className={styles.presets} aria-label={t("presets.label")}>
          {aetherPresets.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => applyPrompt(t(`presets.${id}.prompt`))}
              >
                {t(`presets.${id}.label`)}
              </button>
            </li>
          ))}
        </ul>

        <div className={styles.reading} aria-live="polite">
          <p className={styles.readingTitle}>{t("reading.title")}</p>
          <p>
            {t("reading.scene", {
              shape: t(`shapes.${scene.shape}`),
              palette: t(`palettes.${scene.palette}`),
              energy: Math.round(scene.energy * 100),
            })}
          </p>
          {reading ? (
            <p className={styles.muted}>
              {reading.improvised
                ? t("reading.improvised")
                : t("reading.matched", { words: reading.matched.join(", ") })}
            </p>
          ) : (
            <p className={styles.muted}>{t("reading.idle")}</p>
          )}
        </div>

        <div className={styles.controls}>
          <fieldset>
            <legend>{t("controls.shape")}</legend>
            <div className={styles.choices}>
              {aetherShapes.map((shape) => (
                <label key={shape}>
                  <input
                    type="radio"
                    name="aether-shape"
                    value={shape}
                    checked={scene.shape === shape}
                    onChange={() => patchScene({ shape })}
                  />
                  <span>{t(`shapes.${shape}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("controls.palette")}</legend>
            <div className={styles.choices}>
              {aetherPalettes.map((palette) => (
                <label key={palette}>
                  <input
                    type="radio"
                    name="aether-palette"
                    value={palette}
                    checked={scene.palette === palette}
                    onChange={() => patchScene({ palette })}
                  />
                  <span>
                    <i
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(90deg, ${aetherPaletteColors[palette][0]}, ${aetherPaletteColors[palette][1]})`,
                      }}
                    />
                    {t(`palettes.${palette}`)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={styles.energy}>
            <label htmlFor="aether-energy">
              {t("controls.energy", { value: Math.round(scene.energy * 100) })}
            </label>
            <input
              id="aether-energy"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(scene.energy * 100)}
              onChange={(event) =>
                patchScene({ energy: Number(event.target.value) / 100 })
              }
            />
          </div>
        </div>
        <p className={styles.notice}>{t("notice")}</p>
      </div>
    </div>
  );
}

export function AetherStudies() {
  const t = useTranslations("Aether.studies");
  const p = useTranslations("Aether.playground");
  const { scene, applyScene } = useAether();

  const load = (shape: AetherShape) => {
    applyScene(aetherStudies[shape]);
    const target = document.getElementById("playground");
    if (target) {
      const calm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    }
  };

  return (
    <ul className={styles.studies}>
      {aetherShapes.map((shape) => {
        const study = aetherStudies[shape];
        const active =
          scene.shape === shape &&
          scene.palette === study.palette &&
          scene.energy === study.energy;
        return (
          <li key={shape} data-reveal>
            <AetherGlyph
              shape={shape}
              palette={study.palette}
              className={styles.glyph}
            />
            <div>
              <h3>{t(`${shape}.name`)}</h3>
              <p>{t(`${shape}.body`)}</p>
              <p className={styles.studyMeta}>
                {p(`palettes.${study.palette}`)} ·{" "}
                {Math.round(study.energy * 100)}%
              </p>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => load(shape)}
              >
                {active ? t("loaded") : t("load")}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
