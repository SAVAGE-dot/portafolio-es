"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { useCoreScroll } from "@/components/motion/motion-provider";
import {
  finePointerQuery,
  useMediaQuery,
  useReducedMotion,
} from "@/components/motion/motion-preferences";
import type { CoreTheme } from "@/components/three/engineering-core-materials";
import type {
  CoreStats,
  PointerTarget,
} from "@/components/three/engineering-core-scene";
import {
  detectInitialQuality,
  lowerQuality,
  type RenderQuality,
} from "@/components/three/render-quality";

const EngineeringCoreCanvas = dynamic(
  () =>
    import("@/components/three/engineering-core-canvas").then(
      (module) => module.EngineeringCoreCanvas,
    ),
  { ssr: false },
);

type CoreQuality = RenderQuality | "static";

type EngineeringCoreProps = {
  fallback: ReactNode;
  pauseLabel: string;
  resumeLabel: string;
  className?: string;
};

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function readTheme(): CoreTheme {
  return document.documentElement.classList.contains("light")
    ? "light"
    : "dark";
}

function useDocumentTheme() {
  return useSyncExternalStore(
    subscribeTheme,
    readTheme,
    (): CoreTheme => "dark",
  );
}

function subscribeNothing() {
  return () => {};
}

function useDebugFlag() {
  return useSyncExternalStore(
    subscribeNothing,
    () =>
      process.env.NODE_ENV === "development" &&
      new URLSearchParams(window.location.search).has("core-debug"),
    () => false,
  );
}

function clampUnit(value: number) {
  return Math.max(-1, Math.min(1, value));
}

function isWebGLQuality(quality: CoreQuality | null): quality is RenderQuality {
  return quality === "high" || quality === "medium" || quality === "low";
}

export function EngineeringCore({
  fallback,
  pauseLabel,
  resumeLabel,
  className = "",
}: EngineeringCoreProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<PointerTarget>({ x: 0, y: 0, active: false });
  const statsRef = useRef<CoreStats | null>(null);
  const [quality, setQuality] = useState<CoreQuality | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery(finePointerQuery);
  const scrollRef = useCoreScroll();
  const theme = useDocumentTheme();
  const debug = useDebugFlag();

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    let idle = 0;
    let timer = 0;
    const decide = () => {
      setQuality(detectInitialQuality(node) ?? "static");
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return;
        }
        observer.disconnect();
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(decide, { timeout: 1200 });
        } else {
          timer = window.setTimeout(decide, 200);
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (idle) {
        window.cancelIdleCallback(idle);
      }
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) {
      return;
    }

    let intersecting = false;
    function commit() {
      setVisible(intersecting && !document.hidden);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry?.isIntersecting ?? false;
        commit();
      },
      { threshold: 0 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", commit);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", commit);
      setVisible(false);
    };
  }, [reducedMotion]);

  const webgl = isWebGLQuality(quality);
  const animating = webgl && ready && !reducedMotion && !paused;
  const interactive = animating && finePointer;

  useEffect(() => {
    const hero = ref.current?.closest<HTMLElement>("[data-hero]");
    const target = pointerRef.current;
    if (!interactive || !hero) {
      target.active = false;
      return;
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }
      const rect = hero.getBoundingClientRect();
      target.x = clampUnit(((event.clientX - rect.left) / rect.width) * 2 - 1);
      target.y = clampUnit(((event.clientY - rect.top) / rect.height) * 2 - 1);
      target.active = true;
    };
    const leave = () => {
      target.active = false;
    };

    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      target.active = false;
    };
  }, [interactive]);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFailure = useCallback(() => setQuality("static"), []);
  const handleSlow = useCallback((severe: boolean) => {
    setQuality((current) => {
      if (!isWebGLQuality(current)) {
        return current;
      }
      if (severe) {
        return current === "low" ? "static" : "low";
      }
      return lowerQuality(current) ?? "static";
    });
  }, []);

  const frameloop =
    reducedMotion || paused ? "demand" : visible ? "always" : "never";
  const motion = reducedMotion ? "reduced" : paused ? "paused" : "full";

  return (
    <div className={`relative ${className}`}>
      <div
        ref={ref}
        data-engineering-core
        data-visible={visible ? "true" : "false"}
        data-render-mode={webgl && ready ? "webgl" : "fallback"}
        data-quality={quality ?? "pending"}
        data-motion={motion}
        aria-hidden="true"
        className="engineering-core pointer-events-none relative aspect-square w-full"
      >
        <div
          className={`core-layer absolute inset-0 ${webgl && ready ? "opacity-0" : "opacity-100"}`}
        >
          {fallback}
        </div>
        {webgl ? (
          <div
            className={`core-layer absolute inset-0 ${ready ? "opacity-100" : "opacity-0"}`}
          >
            <EngineeringCoreCanvas
              quality={quality}
              theme={theme}
              motion={motion}
              frameloop={frameloop}
              pointerRef={pointerRef}
              scrollRef={scrollRef ?? undefined}
              statsRef={debug ? statsRef : undefined}
              onReady={handleReady}
              onSlow={handleSlow}
              onFailure={handleFailure}
            />
          </div>
        ) : null}
        <span className="core-mark top-0 left-0 border-t border-l" />
        <span className="core-mark top-0 right-0 border-t border-r" />
        <span className="core-mark bottom-0 left-0 border-b border-l" />
        <span className="core-mark right-0 bottom-0 border-r border-b" />
        <span className="absolute top-3 left-4 font-mono text-[0.625rem] tracking-[0.14em] text-muted">
          CORE
        </span>
        <span className="absolute bottom-3 left-4 font-mono text-[0.625rem] tracking-[0.08em] text-muted">
          01
        </span>
      </div>
      {webgl && ready && !reducedMotion ? (
        <button
          type="button"
          onClick={() => setPaused((current) => !current)}
          className="absolute right-0 bottom-0 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 font-mono text-label text-muted uppercase hover:text-foreground"
        >
          <MotionIcon paused={paused} />
          <span className="sr-only lg:not-sr-only">
            {paused ? resumeLabel : pauseLabel}
          </span>
        </button>
      ) : null}
      {debug ? (
        <CoreDebugPanel
          statsRef={statsRef}
          quality={quality}
          mode={webgl && ready ? "webgl" : "fallback"}
          frameloop={frameloop}
        />
      ) : null}
    </div>
  );
}

function MotionIcon({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" fill="none">
      {paused ? (
        <path d="M5 3.5v9l7-4.5-7-4.5Z" fill="currentColor" />
      ) : (
        <path
          d="M5.5 3.5v9M10.5 3.5v9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

type CoreDebugPanelProps = {
  statsRef: RefObject<CoreStats | null>;
  quality: CoreQuality | null;
  mode: string;
  frameloop: string;
};

/** Development-only readout, enabled with `?core-debug`. */
function CoreDebugPanel({
  statsRef,
  quality,
  mode,
  frameloop,
}: CoreDebugPanelProps) {
  const output = useRef<HTMLPreElement>(null);

  useEffect(() => {
    statsRef.current = { fps: 60, calls: 0, triangles: 0, dpr: 1 };
    const timer = window.setInterval(() => {
      const current = statsRef.current;
      if (!output.current || !current) {
        return;
      }
      output.current.textContent = [
        `mode      ${mode}`,
        `quality   ${quality ?? "pending"}`,
        `loop      ${frameloop}`,
        `fps       ${current.fps.toFixed(0)}`,
        `calls     ${current.calls}`,
        `triangles ${current.triangles}`,
        `dpr       ${current.dpr.toFixed(2)}`,
      ].join("\n");
    }, 500);
    return () => window.clearInterval(timer);
  }, [statsRef, quality, mode, frameloop]);

  return (
    <pre
      ref={output}
      aria-hidden="true"
      className="absolute top-0 right-0 rounded-sm bg-surface/90 p-2 font-mono text-[0.625rem] leading-4 text-muted"
    />
  );
}
