import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  Color,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PlaneGeometry,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  type PMREMGenerator,
  type WebGLRenderTarget,
} from "three";

export type CoreTheme = "dark" | "light";

type Surface = {
  color: string;
  metalness: number;
  roughness: number;
  envMapIntensity: number;
  emissive?: string;
  emissiveIntensity?: number;
};

type Palette = {
  frame: Surface;
  accent: Surface;
  strand: Surface;
  kernel: Surface;
  spine: { color: string; intensity: number };
  cage: { color: string; opacity: number };
  dial: { color: string; opacity: number };
  halo: { color: string; opacity: number; additive: boolean };
  particles: { color: string; opacity: number };
  layerFade: { end: number; center: number };
  lights: {
    ambient: number;
    key: { color: string; intensity: number };
    cyan: { color: string; intensity: number };
    violet: { color: string; intensity: number };
    travelling: { color: string; intensity: number };
  };
};

export const corePalettes: Record<CoreTheme, Palette> = {
  dark: {
    frame: {
      color: "#9ca1ae",
      metalness: 1,
      roughness: 0.29,
      envMapIntensity: 1.15,
    },
    accent: {
      color: "#e6e8ee",
      metalness: 1,
      roughness: 0.14,
      envMapIntensity: 1.25,
    },
    strand: {
      color: "#d6d9e1",
      metalness: 1,
      roughness: 0.16,
      envMapIntensity: 1.2,
    },
    kernel: {
      color: "#4a4560",
      metalness: 1,
      roughness: 0.12,
      envMapIntensity: 1.2,
      emissive: "#8b5cf6",
      emissiveIntensity: 0.16,
    },
    spine: { color: "#22d3ee", intensity: 0.85 },
    cage: { color: "#a78bfa", opacity: 0.5 },
    dial: { color: "#a1a1aa", opacity: 0.3 },
    halo: { color: "#8b5cf6", opacity: 0.13, additive: true },
    particles: { color: "#d4d4d8", opacity: 0.34 },
    layerFade: { end: 0.46, center: 1 },
    lights: {
      ambient: 0.06,
      key: { color: "#f4f4f5", intensity: 2.2 },
      cyan: { color: "#22d3ee", intensity: 0.8 },
      violet: { color: "#8b5cf6", intensity: 1.3 },
      travelling: { color: "#a5f3fc", intensity: 1.6 },
    },
  },
  light: {
    frame: {
      color: "#b8bcc8",
      metalness: 0.62,
      roughness: 0.3,
      envMapIntensity: 1,
    },
    accent: {
      color: "#3f3f46",
      metalness: 0.85,
      roughness: 0.28,
      envMapIntensity: 1,
    },
    strand: {
      color: "#27272a",
      metalness: 0.9,
      roughness: 0.24,
      envMapIntensity: 1,
    },
    kernel: {
      color: "#1f1b2e",
      metalness: 1,
      roughness: 0.16,
      envMapIntensity: 1.1,
      emissive: "#6d28d9",
      emissiveIntensity: 0.3,
    },
    spine: { color: "#6d28d9", intensity: 1.1 },
    cage: { color: "#6d28d9", opacity: 0.6 },
    dial: { color: "#3f3f46", opacity: 0.38 },
    halo: { color: "#18181b", opacity: 0.12, additive: false },
    particles: { color: "#52525b", opacity: 0.2 },
    layerFade: { end: 1, center: 0.82 },
    lights: {
      ambient: 0.25,
      key: { color: "#ffffff", intensity: 1.6 },
      cyan: { color: "#0e7490", intensity: 2.2 },
      violet: { color: "#6d28d9", intensity: 2.4 },
      travelling: { color: "#7c3aed", intensity: 1.4 },
    },
  },
};

export type CoreMaterials = {
  frame: MeshStandardMaterial;
  accent: MeshStandardMaterial;
  strand: MeshStandardMaterial;
  kernel: MeshStandardMaterial;
  spine: MeshBasicMaterial;
  cage: LineBasicMaterial;
  dial: LineBasicMaterial;
  halo: ShaderMaterial;
  particles: PointsMaterial;
};

const haloVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const haloFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float distance = length(vUv - 0.5) * 2.0;
    float falloff = pow(clamp(1.0 - distance, 0.0, 1.0), 2.4);
    gl_FragColor = vec4(uColor, falloff * uOpacity);
    #include <colorspace_fragment>
  }
`;

export function createCoreMaterials(): CoreMaterials {
  return {
    frame: new MeshStandardMaterial(),
    accent: new MeshStandardMaterial(),
    strand: new MeshStandardMaterial(),
    kernel: new MeshStandardMaterial({ flatShading: true }),
    spine: new MeshBasicMaterial({ toneMapped: false }),
    cage: new LineBasicMaterial({ transparent: true, depthWrite: false }),
    dial: new LineBasicMaterial({ transparent: true, depthWrite: false }),
    halo: new ShaderMaterial({
      vertexShader: haloVertex,
      fragmentShader: haloFragment,
      uniforms: {
        uColor: { value: new Color() },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    }),
    particles: new PointsMaterial({
      size: 0.02,
      sizeAttenuation: true,
      transparent: true,
      depthWrite: false,
    }),
  };
}

function applySurface(
  material: MeshStandardMaterial,
  surface: Surface,
  reflections: boolean,
) {
  material.color.set(surface.color);
  // Metal without an environment map only shows its rim lights and reads as
  // black, so the reflection-free profile shades it as satin instead.
  material.metalness = reflections
    ? surface.metalness
    : surface.metalness * 0.2;
  material.roughness = reflections
    ? surface.roughness
    : Math.max(surface.roughness, 0.5);
  material.envMapIntensity = surface.envMapIntensity;
  material.emissive.set(surface.emissive ?? "#000000");
  material.emissiveIntensity = surface.emissiveIntensity ?? 0;
}

/** Retints the shared materials in place. Theme changes never recompile shaders. */
export function applyCorePalette(
  materials: CoreMaterials,
  theme: CoreTheme,
  reflections: boolean,
) {
  const palette = corePalettes[theme];
  applySurface(materials.frame, palette.frame, reflections);
  applySurface(materials.accent, palette.accent, reflections);
  applySurface(materials.strand, palette.strand, reflections);
  applySurface(materials.kernel, palette.kernel, reflections);
  materials.spine.color
    .set(palette.spine.color)
    .multiplyScalar(palette.spine.intensity);
  materials.cage.color.set(palette.cage.color);
  materials.cage.opacity = palette.cage.opacity;
  materials.dial.color.set(palette.dial.color);
  materials.dial.opacity = palette.dial.opacity;
  materials.halo.uniforms.uColor.value.set(palette.halo.color);
  materials.halo.uniforms.uOpacity.value = palette.halo.opacity;
  materials.halo.blending = palette.halo.additive
    ? AdditiveBlending
    : NormalBlending;
  materials.particles.color.set(palette.particles.color);
  materials.particles.opacity = palette.particles.opacity;
}

export function disposeCoreMaterials(materials: CoreMaterials) {
  for (const material of Object.values(materials)) {
    material.dispose();
  }
}

type Softbox = {
  size: [width: number, height: number];
  position: [x: number, y: number, z: number];
  color: string;
  intensity: number;
};

const studio: Record<CoreTheme, { backdrop: string; panels: Softbox[] }> = {
  dark: {
    backdrop: "#07080c",
    panels: [
      {
        size: [6, 3.2],
        position: [3.2, 4.2, 4.6],
        color: "#ffffff",
        intensity: 3,
      },
      { size: [9, 3], position: [0, 7.5, 1], color: "#e4e4e7", intensity: 2 },
      {
        size: [0.7, 7],
        position: [-6.5, 0.5, -1.5],
        color: "#22d3ee",
        intensity: 0.7,
      },
      {
        size: [0.9, 7],
        position: [6.5, -0.2, -2],
        color: "#8b5cf6",
        intensity: 1.1,
      },
      {
        size: [5, 0.6],
        position: [-2, -1.2, 6.5],
        color: "#d4d4d8",
        intensity: 0.9,
      },
      {
        size: [2.4, 5],
        position: [-5, 1, 4],
        color: "#a1a1aa",
        intensity: 0.7,
      },
      {
        size: [10, 5],
        position: [0, 0.5, 8.5],
        color: "#71717a",
        intensity: 0.8,
      },
      {
        size: [13, 3.2],
        position: [0, 3.4, -8],
        color: "#d4d4d8",
        intensity: 1.25,
      },
    ],
  },
  light: {
    backdrop: "#d9dce4",
    panels: [
      { size: [7, 4], position: [3, 4.5, 5], color: "#ffffff", intensity: 3 },
      {
        size: [10, 2],
        position: [0, 7.5, 0],
        color: "#ffffff",
        intensity: 1.8,
      },
      {
        size: [1.2, 7],
        position: [-6.5, 0.5, -1.5],
        color: "#0e7490",
        intensity: 1.2,
      },
      {
        size: [1.2, 7],
        position: [6.5, -0.2, -2],
        color: "#6d28d9",
        intensity: 1.2,
      },
      { size: [9, 3], position: [0, -6.5, 0], color: "#3f3f46", intensity: 1 },
      {
        size: [3, 6],
        position: [-5.5, 0, 4.5],
        color: "#52525b",
        intensity: 1,
      },
    ],
  },
};

/**
 * Bakes a small studio of emissive softboxes into a prefiltered environment.
 * It replaces an HDRI download and gives metal something to reflect.
 */
export function createStudioEnvironment(
  generator: PMREMGenerator,
  theme: CoreTheme,
  size: number,
): WebGLRenderTarget {
  const setup = studio[theme];
  const scene = new Scene();
  const disposables: Array<{ dispose: () => void }> = [];

  const roomGeometry = new BoxGeometry(18, 18, 18);
  const roomMaterial = new MeshBasicMaterial({
    color: setup.backdrop,
    side: BackSide,
  });
  scene.add(new Mesh(roomGeometry, roomMaterial));
  disposables.push(roomGeometry, roomMaterial);

  const panelGeometry = new PlaneGeometry(1, 1);
  disposables.push(panelGeometry);
  for (const panel of setup.panels) {
    const material = new MeshBasicMaterial();
    material.color.set(panel.color).multiplyScalar(panel.intensity);
    const mesh = new Mesh(panelGeometry, material);
    mesh.scale.set(panel.size[0], panel.size[1], 1);
    mesh.position.set(...panel.position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
    disposables.push(material);
  }

  const target = generator.fromScene(scene, 0.035, 0.1, 100, { size });
  for (const item of disposables) {
    item.dispose();
  }
  return target;
}

export function layerFade(theme: CoreTheme, u: number) {
  const { end, center } = corePalettes[theme].layerFade;
  const reach = Math.abs(u) ** 2.2;
  return center + (end - center) * reach;
}
