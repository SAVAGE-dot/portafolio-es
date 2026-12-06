"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";
import {
  Color,
  MeshStandardMaterial,
  Object3D,
  PMREMGenerator,
  type DirectionalLight,
  type Group,
  type InstancedMesh,
  type LineSegments,
  type Mesh,
  type PointLight,
  type WebGLRenderTarget,
} from "three";
import {
  coreCamera,
  coreForm,
  envelope,
  isAccentLayer,
  layerTwist,
  layerU,
  layerY,
} from "@/features/hero/engineering-core-form";
import {
  createCageGeometry,
  createDialGeometry,
  createFrameGeometry,
  createHaloGeometry,
  createKernelGeometry,
  createParticleGeometry,
  createSpineGeometry,
  createStrandGeometry,
} from "./engineering-core-geometry";
import {
  applyCorePalette,
  corePalettes,
  createCoreMaterials,
  createStudioEnvironment,
  disposeCoreMaterials,
  layerFade,
  type CoreTheme,
} from "./engineering-core-materials";
import type { CoreScroll } from "@/components/motion/motion-preferences";
import type { CoreDetail } from "./render-quality";

export type CoreMotion = "full" | "paused" | "reduced";

export type PointerTarget = {
  x: number;
  y: number;
  active: boolean;
};

export type CoreStats = {
  fps: number;
  calls: number;
  triangles: number;
  dpr: number;
};

type EngineeringCoreSceneProps = {
  detail: CoreDetail;
  theme: CoreTheme;
  motion: CoreMotion;
  pointerRef: RefObject<PointerTarget>;
  scrollRef?: RefObject<CoreScroll>;
  statsRef?: RefObject<CoreStats | null>;
  onReady: () => void;
  onSlow: (severe: boolean) => void;
};

type EnvironmentCache = {
  generator: PMREMGenerator;
  targets: Map<CoreTheme, WebGLRenderTarget>;
};

const layerIndices = Array.from(
  { length: coreForm.layers },
  (_, index) => index,
);
const plainLayers = layerIndices.filter((index) => !isAccentLayer(index));
const accentLayers = layerIndices.filter(isAccentLayer);

const ambientYawSpeed = 0.07;
/** Hero scroll progress 0→1 turns, tilts, and recedes the sculpture. */
const scrollYaw = 0.9;
const scrollPitch = 0.2;
const scrollSink = 0.32;
const scrollShrink = 0.14;
const scrollDolly = 1.1;
const scrollDrop = 0.35;
const maxDelta = 1 / 20;
const warmupFrames = 20;
const sampleFrames = 60;
const slowFrame = 1 / 30;
const severeFrame = 1 / 15;

export function EngineeringCoreScene({
  detail,
  theme,
  motion,
  pointerRef,
  scrollRef,
  statsRef,
  onReady,
  onSlow,
}: EngineeringCoreSceneProps) {
  const get = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);

  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const compiled = useRef(false);
  const core = useRef<Group>(null);
  const dial = useRef<LineSegments>(null);
  const plain = useRef<InstancedMesh>(null);
  const accent = useRef<InstancedMesh>(null);
  const travelling = useRef<PointLight>(null);
  const key = useRef<DirectionalLight>(null);
  const cyan = useRef<DirectionalLight>(null);
  const violet = useRef<DirectionalLight>(null);
  const kernelRef = useRef<Mesh>(null);

  const geometry = useMemo(
    () => ({
      frame: createFrameGeometry(detail, false),
      accent: createFrameGeometry(detail, true),
      strands: createStrandGeometry(detail),
      spine: createSpineGeometry(detail),
      kernel: createKernelGeometry(),
      cage: createCageGeometry(),
      dial: createDialGeometry(detail),
      halo: createHaloGeometry(),
      particles:
        detail.particles > 0 ? createParticleGeometry(detail.particles) : null,
    }),
    [detail],
  );
  const materials = useMemo(() => createCoreMaterials(), []);

  useEffect(
    () => () => {
      for (const item of Object.values(geometry)) {
        item?.dispose();
      }
    },
    [geometry],
  );

  useEffect(() => () => disposeCoreMaterials(materials), [materials]);

  useLayoutEffect(() => {
    get().camera.lookAt(...coreCamera.target);
  }, [get]);

  const environments = useRef<EnvironmentCache | null>(null);

  useLayoutEffect(() => {
    const { gl, scene } = get();
    if (detail.environmentSize === 0) {
      scene.environment = null;
      return;
    }
    environments.current ??= {
      generator: new PMREMGenerator(gl),
      targets: new Map(),
    };
    const { generator, targets } = environments.current;
    let target = targets.get(theme);
    if (!target) {
      target = createStudioEnvironment(
        generator,
        theme,
        detail.environmentSize,
      );
      targets.set(theme, target);
    }
    scene.environment = target.texture;
    invalidate();
  }, [get, theme, detail, invalidate]);

  useEffect(
    () => () => {
      const cache = environments.current;
      environments.current = null;
      if (!cache) {
        return;
      }
      const { scene } = get();
      for (const target of cache.targets.values()) {
        if (scene.environment === target.texture) {
          scene.environment = null;
        }
        target.dispose();
      }
      cache.generator.dispose();
    },
    [get],
  );

  useLayoutEffect(() => {
    const dummy = new Object3D();
    const tint = new Color();
    const place = (mesh: InstancedMesh | null, indices: number[]) => {
      if (!mesh) {
        return;
      }
      indices.forEach((layer, instance) => {
        const u = layerU(layer);
        dummy.position.set(0, layerY(u), 0);
        dummy.rotation.set(0, layerTwist(u), 0);
        dummy.scale.setScalar(envelope(u));
        dummy.updateMatrix();
        mesh.setMatrixAt(instance, dummy.matrix);
        mesh.setColorAt(instance, tint.setScalar(layerFade(theme, u)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
      mesh.computeBoundingSphere();
    };
    place(plain.current, plainLayers);
    place(accent.current, accentLayers);

    applyCorePalette(materials, theme, detail.environmentSize > 0);
    const { lights } = corePalettes[theme];
    key.current?.color.set(lights.key.color);
    cyan.current?.color.set(lights.cyan.color);
    violet.current?.color.set(lights.violet.color);
    travelling.current?.color.set(lights.travelling.color);
    if (key.current) key.current.intensity = lights.key.intensity;
    if (cyan.current) cyan.current.intensity = lights.cyan.intensity;
    if (violet.current) violet.current.intensity = lights.violet.intensity;
    if (travelling.current) {
      travelling.current.intensity = lights.travelling.intensity;
    }
    invalidate();
  }, [geometry, materials, theme, detail, invalidate]);

  // Declared after the environment and palette effects so programs compile
  // with their final defines. The body stays hidden until every program is
  // linked; drawing earlier would block the main thread on shader compilation.
  useLayoutEffect(() => {
    const { gl, scene, camera } = get();
    let active = true;
    void gl.compileAsync(scene, camera).then(() => {
      if (!active) {
        return;
      }
      compiled.current = true;
      if (body.current) {
        body.current.visible = true;
      }
      invalidate();
    });
    return () => {
      active = false;
    };
  }, [get, invalidate]);

  const animation = useRef({
    elapsed: 0,
    yaw: 0,
    pitch: 0,
    scroll: 0,
    frames: 0,
    sampled: 0,
    sampleTime: 0,
    measured: false,
    ready: false,
  });

  useFrame((state, rawDelta) => {
    const current = animation.current;
    const delta = Math.min(rawDelta, maxDelta);

    if (!current.ready) {
      if (!compiled.current) {
        return;
      }
      current.ready = true;
      onReady();
    }

    if (motion === "full") {
      current.elapsed += delta;
    }

    const target = pointerRef.current;
    const follow = motion === "full" && target.active;
    const yawTarget = follow ? target.x * 0.34 : 0;
    const pitchTarget = follow ? target.y * 0.12 : 0;
    const ease = motion === "full" ? 1 - Math.exp(-delta * 3.2) : 1;
    current.yaw += (yawTarget - current.yaw) * ease;
    current.pitch += (pitchTarget - current.pitch) * ease;

    // GSAP only writes the target; the frame loop owns every transform.
    // Pausing freezes the scroll pose, reduced motion keeps the rest pose.
    const scrollTarget =
      motion === "full"
        ? (scrollRef?.current.progress ?? 0)
        : motion === "paused"
          ? current.scroll
          : 0;
    const scrollEase = motion === "full" ? 1 - Math.exp(-delta * 6) : 1;
    current.scroll += (scrollTarget - current.scroll) * scrollEase;
    const scroll = current.scroll;

    if (root.current) {
      root.current.rotation.y =
        coreForm.restYaw +
        current.elapsed * ambientYawSpeed +
        current.yaw +
        scroll * scrollYaw;
      root.current.rotation.x = current.pitch + scroll * scrollPitch;
      root.current.position.y = -scroll * scrollSink;
      root.current.scale.setScalar(1 - scroll * scrollShrink);
    }
    state.camera.position.set(
      coreCamera.position[0],
      coreCamera.position[1] - scroll * scrollDrop,
      coreCamera.position[2] + scroll * scrollDolly,
    );
    state.camera.lookAt(...coreCamera.target);
    if (core.current) {
      core.current.rotation.y = -current.elapsed * 0.18;
    }
    if (dial.current) {
      dial.current.rotation.y = -current.elapsed * 0.035;
    }
    if (travelling.current) {
      travelling.current.position.y =
        motion === "reduced" ? 0.35 : Math.sin(current.elapsed * 0.3) * 1.05;
    }
    const kernelMaterial = kernelRef.current?.material;
    if (kernelMaterial instanceof MeshStandardMaterial) {
      const glow = corePalettes[theme].kernel.emissiveIntensity ?? 0;
      kernelMaterial.emissiveIntensity =
        glow * (0.88 + 0.12 * Math.sin(current.elapsed * 0.75));
    }

    if (statsRef?.current) {
      const frameStats = statsRef.current;
      frameStats.fps =
        frameStats.fps * 0.92 + (1 / Math.max(rawDelta, 1e-3)) * 0.08;
      frameStats.calls = state.gl.info.render.calls;
      frameStats.triangles = state.gl.info.render.triangles;
      frameStats.dpr = state.viewport.dpr;
    }

    if (motion !== "full" || current.measured) {
      return;
    }
    current.frames += 1;
    if (current.frames <= warmupFrames) {
      return;
    }
    current.sampled += 1;
    current.sampleTime += rawDelta;
    if (current.sampled >= sampleFrames) {
      current.measured = true;
      const average = current.sampleTime / current.sampled;
      if (average > slowFrame) {
        onSlow(average > severeFrame);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={corePalettes[theme].lights.ambient} />
      <directionalLight ref={key} position={[3.5, 4.5, 5]} />
      <directionalLight ref={cyan} position={[-5, 1.6, -3.5]} />
      <directionalLight ref={violet} position={[5, -0.8, -3]} />
      <group ref={root}>
        {detail.travellingLight ? (
          <pointLight ref={travelling} distance={2.6} decay={2} />
        ) : null}
        <group ref={body} visible={false}>
          <instancedMesh
            ref={plain}
            args={[geometry.frame, materials.frame, plainLayers.length]}
          />
          <instancedMesh
            ref={accent}
            args={[geometry.accent, materials.accent, accentLayers.length]}
          />
          <mesh geometry={geometry.strands} material={materials.strand} />
          <group ref={core}>
            <mesh geometry={geometry.spine} material={materials.spine} />
            <mesh
              ref={kernelRef}
              geometry={geometry.kernel}
              material={materials.kernel}
            />
            <lineSegments geometry={geometry.cage} material={materials.cage} />
          </group>
          <lineSegments
            ref={dial}
            geometry={geometry.dial}
            material={materials.dial}
            position={[0, coreForm.dialY, 0]}
          />
          <mesh
            geometry={geometry.halo}
            material={materials.halo}
            position={[0, coreForm.dialY - 0.01, 0]}
            renderOrder={-1}
          />
          {geometry.particles ? (
            <points
              geometry={geometry.particles}
              material={materials.particles}
            />
          ) : null}
        </group>
      </group>
    </>
  );
}
