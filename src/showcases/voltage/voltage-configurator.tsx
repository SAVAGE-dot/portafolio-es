"use client";

import { useTranslations } from "next-intl";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { VoltageCar } from "./voltage-art";
import {
  getFinish,
  voltageFinishes,
  voltageModelCredit,
  voltageWheels,
  type VoltageFinish,
  type VoltageWheel,
} from "./voltage-content";
import styles from "./voltage.module.css";

/** The 3D model is a separate chunk, fetched only when the stage is near. */
const VoltageCar3D = lazy(() => import("./voltage-car-3d"));

const reducedQuery = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function canUseWebGL() {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (connection?.saveData) {
    return false;
  }
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * Finish, wheel and lights for the V-One concept. The range shown is an
 * illustrative number for the fictional car, not a measurement. The SVG car is
 * the base; a glTF model takes over when WebGL is available and the stage
 * is close to the viewport.
 */
export function VoltageConfigurator() {
  const t = useTranslations("Voltage.configure");
  const [finish, setFinish] = useState<VoltageFinish>("ember");
  const [wheel, setWheel] = useState<VoltageWheel>("turbine");
  const [lights, setLights] = useState(false);
  const range = voltageWheels.find((entry) => entry.id === wheel)?.range ?? 0;
  const current = getFinish(finish);

  const stageRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const still = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !canUseWebGL()) {
      return;
    }
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    const viewObserver = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    nearObserver.observe(stage);
    viewObserver.observe(stage);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  const show3D = ready && !failed;

  return (
    <div className={styles.configurator} data-configurator>
      <div
        ref={stageRef}
        className={styles.stage}
        data-finish={finish}
        data-wheel={wheel}
        data-lights={lights ? "on" : "off"}
        data-3d={show3D ? "on" : "off"}
      >
        <VoltageCar wheel={wheel} className={styles.stageCar} />
        {near && !failed ? (
          <div className={styles.stage3d} aria-hidden="true">
            <Suspense fallback={null}>
              <VoltageCar3D
                paint={current.hex}
                wheel={wheel}
                lights={lights}
                still={still}
                visible={visible}
                onReady={() => setReady(true)}
                onFailure={() => setFailed(true)}
              />
            </Suspense>
          </div>
        ) : null}
        <p className={styles.stageTag} aria-hidden="true">
          V-ONE · {t(`finishes.${finish}`)}
        </p>
      </div>

      <div className={styles.controls}>
        <fieldset className={styles.fieldset}>
          <legend className={styles.hud}>{t("finishLegend")}</legend>
          <div className={styles.swatches}>
            {voltageFinishes.map((entry) => (
              <label key={entry.id} className={styles.swatch}>
                <input
                  type="radio"
                  name="voltage-finish"
                  value={entry.id}
                  checked={finish === entry.id}
                  onChange={() => setFinish(entry.id)}
                  className={styles.srOnly}
                />
                <span
                  className={styles.swatchDot}
                  style={{ backgroundColor: entry.hex }}
                  aria-hidden="true"
                />
                <span>{t(`finishes.${entry.id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.hud}>{t("wheelLegend")}</legend>
          <div className={styles.choices}>
            {voltageWheels.map((entry) => (
              <label key={entry.id} className={styles.choice}>
                <input
                  type="radio"
                  name="voltage-wheel"
                  value={entry.id}
                  checked={wheel === entry.id}
                  onChange={() => setWheel(entry.id)}
                  className={styles.srOnly}
                />
                <span className={styles.choiceBody}>
                  <span>{t(`wheels.${entry.id}.name`)}</span>
                  <span className={styles.choiceHint}>
                    {t(`wheels.${entry.id}.hint`)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          className={styles.toggle}
          aria-pressed={lights}
          onClick={() => setLights((value) => !value)}
        >
          {lights ? t("lightsOff") : t("lightsOn")}
        </button>

        <dl className={styles.summary} data-summary aria-live="polite">
          <div>
            <dt>{t("summary.finish")}</dt>
            <dd data-summary-finish>{t(`finishes.${current.id}`)}</dd>
          </div>
          <div>
            <dt>{t("summary.wheels")}</dt>
            <dd data-summary-wheel>{t(`wheels.${wheel}.name`)}</dd>
          </div>
          <div>
            <dt>{t("summary.range")}</dt>
            <dd data-summary-range>
              {range} km <span>{t("summary.illustrative")}</span>
            </dd>
          </div>
        </dl>
        <p className={styles.note}>{t("note")}</p>
        <p className={styles.note}>
          {t.rich("credit", {
            license: (chunks) => (
              <a
                href={voltageModelCredit.license}
                target="_blank"
                rel="noopener noreferrer"
              >
                {chunks}
              </a>
            ),
            source: (chunks) => (
              <a
                href={voltageModelCredit.source}
                target="_blank"
                rel="noopener noreferrer"
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      </div>
    </div>
  );
}
