"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  Color,
  Group,
  Mesh,
  PMREMGenerator,
  type Material,
  type MeshPhysicalMaterial,
  type Object3D,
  type Scene,
  type Texture,
} from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { VoltageWheel } from "./voltage-content";

const MODEL_URL = "/showcase/voltage/v-one.glb";

export type VoltageCar3DProps = {
  /** Body colour as a hex string. */
  paint: string;
  wheel: VoltageWheel;
  lights: boolean;
  /** Reduced motion: no turntable, frames are drawn only on change. */
  still: boolean;
  /** False while the stage is off screen, so nothing renders. */
  visible: boolean;
  onReady: () => void;
  onFailure: () => void;
};

type Surfaces = Map<string, MeshPhysicalMaterial>;

/** Kept outside the component: the scene belongs to the renderer, not to React state. */
function setEnvironment(scene: Scene, texture: Texture | null) {
  scene.environment = texture;
  scene.environmentIntensity = 0.85;
}

function disposeObject(root: Object3D) {
  root.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }
    child.geometry.dispose();
    const list: Material[] = Array.isArray(child.material)
      ? child.material
      : [child.material];
    for (const material of list) {
      for (const value of Object.values(material)) {
        if (value && typeof value === "object" && "isTexture" in value) {
          (value as { dispose: () => void }).dispose();
        }
      }
      material.dispose();
    }
  });
}

/** A soft elliptical shadow so the car sits on the stage. */
function useShadowTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 128);
      gradient.addColorStop(0, "rgba(0,0,0,0.9)");
      gradient.addColorStop(0.55, "rgba(0,0,0,0.45)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
    }
    return new CanvasTexture(canvas);
  }, []);
}

function Car({
  paint,
  wheel,
  lights,
  still,
  onReady,
  onFailure,
}: Omit<VoltageCar3DProps, "visible">) {
  const turntable = useRef<Group>(null);
  const surfaces = useRef<Surfaces>(new Map());
  const loaded = useRef(false);
  const yaw = useRef(-0.7);
  const dragging = useRef(false);
  const { gl, scene, camera, invalidate } = useThree();
  const shadow = useShadowTexture();

  // Image-based lighting from a neutral studio room.
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const target = generator.fromScene(new RoomEnvironment(), 0.04);
    setEnvironment(scene, target.texture);
    invalidate();
    return () => {
      setEnvironment(scene, null);
      target.dispose();
      generator.dispose();
    };
  }, [gl, scene, invalidate]);

  useEffect(() => {
    camera.lookAt(0, 0.5, 0);
  }, [camera]);

  // Drag to turn the car.
  useEffect(() => {
    const element = gl.domElement;
    let lastX = 0;
    const down = (event: PointerEvent) => {
      dragging.current = true;
      lastX = event.clientX;
      element.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!dragging.current) {
        return;
      }
      yaw.current += (event.clientX - lastX) * 0.008;
      lastX = event.clientX;
      invalidate();
    };
    const up = (event: PointerEvent) => {
      dragging.current = false;
      if (element.hasPointerCapture(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate]);

  const applyLook = useCallback(() => {
    const map = surfaces.current;
    const body = new Color(paint);
    const accent = body.clone().multiplyScalar(0.62);
    const first = map.get("Paint 1 Carmine");
    const second = map.get("Paint 2 Carmine");
    if (first) {
      first.map = null;
      first.color.copy(body);
      first.needsUpdate = true;
    }
    if (second) {
      second.map = null;
      second.color.copy(accent);
      second.needsUpdate = true;
    }
    for (const name of ["Rim1", "Rim2"]) {
      const rim = map.get(name);
      if (!rim) {
        continue;
      }
      if (wheel === "aero") {
        rim.color.set("#1a1d22");
        rim.metalness = 0.85;
        rim.roughness = 0.38;
      } else {
        rim.color.set("#d3d8e0");
        rim.metalness = 1;
        rim.roughness = 0.14;
      }
      rim.needsUpdate = true;
    }
    const glow = lights ? 1 : 0;
    const head = map.get("Headlight");
    if (head) {
      head.emissive.set("#fff6dc");
      head.emissiveIntensity = glow * 4;
    }
    for (const name of ["Brakelight", "Signallight"]) {
      const lamp = map.get(name);
      if (lamp) {
        lamp.emissive.set(name === "Brakelight" ? "#ff1d1d" : "#ff8a1d");
        lamp.emissiveIntensity = glow * 2.4;
      }
    }
    invalidate();
  }, [paint, wheel, lights, invalidate]);

  const applyRef = useRef(applyLook);
  useEffect(() => {
    applyRef.current = applyLook;
    if (loaded.current) {
      applyLook();
    }
  }, [applyLook]);

  useEffect(() => {
    let cancelled = false;
    let model: Object3D | null = null;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (cancelled) {
          disposeObject(gltf.scene);
          return;
        }
        model = gltf.scene;
        model.position.set(0, 0, -0.24);
        model.traverse((child) => {
          if (!(child instanceof Mesh)) {
            return;
          }
          const list: Material[] = Array.isArray(child.material)
            ? child.material
            : [child.material];
          for (const material of list) {
            if (material.name) {
              surfaces.current.set(
                material.name,
                material as MeshPhysicalMaterial,
              );
            }
          }
        });
        turntable.current?.add(model);
        loaded.current = true;
        applyRef.current();
        onReady();
      },
      undefined,
      () => {
        if (!cancelled) {
          onFailure();
        }
      },
    );
    const map = surfaces.current;
    return () => {
      cancelled = true;
      loaded.current = false;
      map.clear();
      if (model) {
        model.parent?.remove(model);
        disposeObject(model);
      }
    };
    // The model loads once; later props are applied by the effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    if (!turntable.current) {
      return;
    }
    if (!still && !dragging.current) {
      yaw.current += delta * 0.28;
    }
    turntable.current.rotation.y = yaw.current;
  });

  return (
    <>
      <directionalLight position={[3.5, 5, 4]} intensity={1.6} />
      <directionalLight
        position={[-4, 2.5, -3.5]}
        intensity={1.1}
        color="#c8ff3d"
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[7.2, 4]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <group ref={turntable} />
    </>
  );
}

export default function VoltageCar3D({
  visible,
  still,
  ...rest
}: VoltageCar3DProps) {
  return (
    <Canvas
      frameloop={!visible ? "never" : still ? "demand" : "always"}
      dpr={[1, 1.75]}
      camera={{ position: [4.5, 1.4, 5.3], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <Car still={still} {...rest} />
    </Canvas>
  );
}
