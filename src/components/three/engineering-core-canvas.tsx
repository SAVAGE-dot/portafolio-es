"use client";

import { Canvas, useThree } from "@react-three/fiber";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { NeutralToneMapping } from "three";
import type { CoreScroll } from "@/components/motion/motion-preferences";
import { coreCamera } from "@/features/hero/engineering-core-form";
import type { CoreTheme } from "./engineering-core-materials";
import {
  EngineeringCoreScene,
  type CoreMotion,
  type CoreStats,
  type PointerTarget,
} from "./engineering-core-scene";
import { coreDetail, type RenderQuality } from "./render-quality";

export type EngineeringCoreCanvasProps = {
  quality: RenderQuality;
  theme: CoreTheme;
  motion: CoreMotion;
  frameloop: "always" | "demand" | "never";
  pointerRef: RefObject<PointerTarget>;
  scrollRef?: RefObject<CoreScroll>;
  statsRef?: RefObject<CoreStats | null>;
  onReady: () => void;
  onSlow: (severe: boolean) => void;
  onFailure: () => void;
};

type BoundaryProps = {
  onFailure: () => void;
  children: ReactNode;
};

/** Decorative rendering never surfaces an error to visitors. */
class RenderBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function ContextWatch({
  onFailure,
  frameloop,
  theme,
}: {
  onFailure: () => void;
  frameloop: EngineeringCoreCanvasProps["frameloop"];
  theme: CoreTheme;
}) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [canvas, onFailure]);

  useEffect(() => {
    if (frameloop !== "never") {
      invalidate();
    }
  }, [frameloop, theme, invalidate]);

  return null;
}

export function EngineeringCoreCanvas({
  quality,
  theme,
  motion,
  frameloop,
  pointerRef,
  scrollRef,
  statsRef,
  onReady,
  onSlow,
  onFailure,
}: EngineeringCoreCanvasProps) {
  const detail = coreDetail[quality];
  const [antialias] = useState(detail.antialias);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const handleLoss = useCallback(() => {
    if (mounted.current) {
      onFailure();
    }
  }, [onFailure]);

  return (
    <RenderBoundary onFailure={onFailure}>
      <Canvas
        frameloop={frameloop}
        dpr={detail.dpr}
        resize={{ scroll: false }}
        camera={{
          fov: coreCamera.fov,
          position: [...coreCamera.position],
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias,
          alpha: true,
          powerPreference: "default",
          toneMapping: NeutralToneMapping,
        }}
        style={{ pointerEvents: "none" }}
      >
        <ContextWatch
          onFailure={handleLoss}
          frameloop={frameloop}
          theme={theme}
        />
        <EngineeringCoreScene
          key={quality}
          detail={detail}
          theme={theme}
          motion={motion}
          pointerRef={pointerRef}
          scrollRef={scrollRef}
          statsRef={statsRef}
          onReady={onReady}
          onSlow={onSlow}
        />
      </Canvas>
    </RenderBoundary>
  );
}
