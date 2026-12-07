"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial,
} from "three";
import {
  aetherPaletteColors,
  type AetherScene,
  type AetherShape,
} from "./aether-content";
import { buildRandoms, buildTargets } from "./aether-shapes";

export type AetherCanvasProps = {
  scene: AetherScene;
  /** Number of particles. Fixed for the lifetime of the canvas. */
  count: number;
  /** Reduced motion: no continuous loop, morphs are instant. */
  still: boolean;
  /** False while the canvas is off screen, so it stops rendering. */
  visible: boolean;
  onReady: () => void;
  onFailure: () => void;
};

const MORPH_SECONDS = 1.8;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMix;
  uniform float uEnergy;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerStrength;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aRand;
  varying float vRand;
  varying float vGlow;

  mat2 rot(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float t = clamp((uMix - aRand * 0.35) / 0.65, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aFrom, aTo, t);

    float travel = sin(t * 3.14159265);
    p += normalize(p + vec3(0.001)) * travel * 0.7 * (aRand - 0.35);

    float w = uTime * (0.4 + uEnergy * 1.6);
    float amp = 0.015 + uEnergy * 0.09;
    p += vec3(
      sin(w + aRand * 40.0 + p.y * 2.0),
      cos(w * 1.1 + aRand * 31.0 + p.z * 2.0),
      sin(w * 0.9 + aRand * 17.0 + p.x * 2.0)
    ) * amp;

    p.xz = rot(uTime * (0.08 + uEnergy * 0.22)) * p.xz;
    p.yz = rot(0.5) * p.yz;

    vec2 d = p.xy - uPointer;
    float f = exp(-dot(d, d) * 2.2) * uPointerStrength;
    p.xy += normalize(d + vec2(0.0001)) * f * 0.55;
    p.z += f * 0.35;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.55 + aRand * 0.9) * (8.0 / -mv.z);
    vRand = aRand;
    vGlow = f + travel * 0.6;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying float vRand;
  varying float vGlow;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) {
      discard;
    }
    float alpha = smoothstep(0.5, 0.0, d);
    alpha *= alpha;
    vec3 color = mix(uColorA, uColorB, vRand);
    color = mix(color, uColorC, clamp(vGlow * 1.2 + step(0.93, vRand) * 0.8, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha * 0.92);
    #include <colorspace_fragment>
  }
`;

/** Decorative rendering never surfaces an error to visitors. */
class RenderBoundary extends Component<
  { onFailure: () => void; children: ReactNode },
  { failed: boolean }
> {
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

function paletteColors(scene: AetherScene) {
  return aetherPaletteColors[scene.palette].map((hex) => new Color(hex));
}

type StepInput = {
  delta: number;
  still: boolean;
  pixelRatio: number;
  pointerX: number;
  pointerY: number;
  strengthTarget: number;
  mix: number;
  energy: number;
  colors: Color[];
};

/**
 * Advances the shader uniforms for one frame and returns the new morph mix.
 * Kept outside the component: the material belongs to the renderer, not to
 * React state, and its uniforms are updated imperatively every frame.
 */
function stepUniforms(material: ShaderMaterial, input: StepInput) {
  const { uniforms } = material;
  const { delta, still, colors } = input;
  let mix = input.mix;
  uniforms.uPixelRatio.value = input.pixelRatio;

  if (!still) {
    uniforms.uTime.value += delta;
    mix = Math.min(1, mix + delta / MORPH_SECONDS);
    const pointer = uniforms.uPointer.value as [number, number];
    pointer[0] += (input.pointerX - pointer[0]) * 0.18;
    pointer[1] += (input.pointerY - pointer[1]) * 0.18;
    uniforms.uPointerStrength.value +=
      (input.strengthTarget - uniforms.uPointerStrength.value) * 0.1;
  }
  uniforms.uMix.value = mix;

  const ease = still ? 1 : 1 - Math.exp(-3 * delta);
  uniforms.uEnergy.value +=
    (input.energy - (uniforms.uEnergy.value as number)) * ease;
  (uniforms.uColorA.value as Color).lerp(colors[0], ease);
  (uniforms.uColorB.value as Color).lerp(colors[1], ease);
  (uniforms.uColorC.value as Color).lerp(colors[2], ease);
  return mix;
}

function Particles({
  scene,
  count,
  still,
}: Pick<AetherCanvasProps, "scene" | "count" | "still">) {
  const [initialShape] = useState<AetherShape>(scene.shape);
  const shapeRef = useRef<AetherShape>(initialShape);
  const mixRef = useRef(1);
  const strengthTarget = useRef(0);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  const geometry = useMemo(() => {
    const initial = buildTargets(initialShape, count);
    const built = new BufferGeometry();
    built.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(count * 3), 3),
    );
    built.setAttribute("aFrom", new BufferAttribute(initial.slice(), 3));
    built.setAttribute("aTo", new BufferAttribute(initial, 3));
    built.setAttribute("aRand", new BufferAttribute(buildRandoms(count), 1));
    return built;
  }, [count, initialShape]);

  const material = useMemo(() => {
    const [a, b, c] = paletteColors({
      shape: initialShape,
      palette: "aurora",
      energy: 0.5,
    });
    return new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMix: { value: 1 },
        uEnergy: { value: 0.5 },
        uSize: { value: 2.3 },
        uPixelRatio: { value: 1 },
        uPointer: { value: [0, 0] },
        uPointerStrength: { value: 0 },
        uColorA: { value: a },
        uColorB: { value: b },
        uColorC: { value: c },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
  }, [initialShape]);

  const targetColors = useMemo(() => paletteColors(scene), [scene]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useEffect(() => {
    if (scene.shape === shapeRef.current) {
      return;
    }
    const from = geometry.getAttribute("aFrom") as BufferAttribute;
    const to = geometry.getAttribute("aTo") as BufferAttribute;
    const rand = geometry.getAttribute("aRand") as BufferAttribute;
    // Freeze whatever the particles currently show as the new starting point.
    const progress = mixRef.current;
    for (let index = 0; index < count; index += 1) {
      const raw = Math.min(
        1,
        Math.max(0, (progress - rand.getX(index) * 0.35) / 0.65),
      );
      const eased = raw * raw * (3 - 2 * raw);
      for (let axis = 0; axis < 3; axis += 1) {
        const start = from.array[index * 3 + axis];
        const end = to.array[index * 3 + axis];
        from.array[index * 3 + axis] = start + (end - start) * eased;
      }
    }
    to.array.set(buildTargets(scene.shape, count));
    from.needsUpdate = true;
    to.needsUpdate = true;
    shapeRef.current = scene.shape;
    mixRef.current = still ? 1 : 0;
    if (still) {
      from.array.set(to.array);
    }
    invalidate();
  }, [scene.shape, geometry, count, still, invalidate]);

  useEffect(() => {
    invalidate();
  }, [scene, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const enter = () => {
      strengthTarget.current = 1;
    };
    const leave = () => {
      strengthTarget.current = 0;
    };
    canvas.addEventListener("pointermove", enter);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    return () => {
      canvas.removeEventListener("pointermove", enter);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, [gl]);

  useFrame((state, rawDelta) => {
    mixRef.current = stepUniforms(material, {
      delta: Math.min(rawDelta, 0.05),
      still,
      pixelRatio: state.gl.getPixelRatio(),
      pointerX: state.pointer.x * (state.viewport.width / 2),
      pointerY: state.pointer.y * (state.viewport.height / 2),
      strengthTarget: strengthTarget.current,
      mix: mixRef.current,
      energy: scene.energy,
      colors: targetColors,
    });
  });

  return (
    <points geometry={geometry} material={material} frustumCulled={false} />
  );
}

function ContextWatch({ onFailure }: { onFailure: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [canvas, onFailure]);

  return null;
}

export function AetherCanvas({
  scene,
  count,
  still,
  visible,
  onReady,
  onFailure,
}: AetherCanvasProps) {
  return (
    <RenderBoundary onFailure={onFailure}>
      <Canvas
        frameloop={still ? "demand" : visible ? "always" : "never"}
        dpr={[1, 1.75]}
        resize={{ scroll: false }}
        camera={{ fov: 50, position: [0, 0, 5.6], near: 0.1, far: 30 }}
        gl={{ antialias: false, alpha: true, powerPreference: "default" }}
        style={{ touchAction: "pan-y" }}
        onCreated={onReady}
      >
        <ContextWatch onFailure={onFailure} />
        <Particles scene={scene} count={count} still={still} />
      </Canvas>
    </RenderBoundary>
  );
}
