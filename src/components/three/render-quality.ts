export type RenderQuality = "high" | "medium" | "low";

export type CoreDetail = {
  dpr: number | [min: number, max: number];
  antialias: boolean;
  frameSegments: number;
  frameSides: number;
  strandSegments: number;
  strandSides: number;
  dialTicks: number;
  particles: number;
  travellingLight: boolean;
  environmentSize: number;
};

export const coreDetail: Record<RenderQuality, CoreDetail> = {
  high: {
    dpr: [1, 1.75],
    antialias: true,
    frameSegments: 72,
    frameSides: 8,
    strandSegments: 200,
    strandSides: 8,
    dialTicks: 120,
    particles: 90,
    travellingLight: true,
    environmentSize: 256,
  },
  medium: {
    dpr: [1, 1.5],
    antialias: true,
    frameSegments: 48,
    frameSides: 6,
    strandSegments: 128,
    strandSides: 6,
    dialTicks: 90,
    particles: 36,
    travellingLight: true,
    environmentSize: 128,
  },
  low: {
    dpr: 1,
    antialias: false,
    frameSegments: 32,
    frameSides: 4,
    strandSegments: 80,
    strandSides: 4,
    dialTicks: 60,
    particles: 0,
    travellingLight: false,
    environmentSize: 0,
  },
};

export function lowerQuality(quality: RenderQuality): RenderQuality | null {
  switch (quality) {
    case "high":
      return "medium";
    case "medium":
      return "low";
    case "low":
      return null;
    default: {
      const exhaustive: never = quality;
      return exhaustive;
    }
  }
}

type WebGLSupport = "none" | "software" | "hardware";

const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function isSoftwareRenderer(context: WebGL2RenderingContext) {
  const info = context.getExtension("WEBGL_debug_renderer_info");
  if (!info) {
    return false;
  }
  return softwareRenderer.test(
    String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)),
  );
}

/**
 * Creates one throwaway context and releases it immediately. The renderer
 * name is only matched against CPU rasterizers; it is never kept or sent.
 */
function probeWebGL(): WebGLSupport {
  const canvas = document.createElement("canvas");
  let support: WebGLSupport = "hardware";
  let context: WebGL2RenderingContext | null = null;

  try {
    context = canvas.getContext("webgl2", {
      failIfMajorPerformanceCaveat: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!context) {
      context = canvas.getContext("webgl2");
      support = context ? "software" : "none";
    } else if (isSoftwareRenderer(context)) {
      support = "software";
    }
  } catch {
    support = "none";
  }

  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return support;
}

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/**
 * Picks the starting profile from capabilities, not from the user agent.
 * `null` keeps the static drawing. The scene can still step down at runtime.
 */
export function detectInitialQuality(
  element: HTMLElement,
): RenderQuality | null {
  const hints = navigator as NavigatorHints;
  if (hints.connection?.saveData) {
    return null;
  }

  const support = probeWebGL();
  if (support === "none") {
    return null;
  }

  const levels: RenderQuality[] = ["high", "medium", "low"];
  let level = support === "software" ? 2 : 0;

  const touchOnly =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-pointer: fine)").matches;
  if (touchOnly) {
    level = Math.max(level, 1);
  }

  const memory = hints.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency || 8;
  if (memory <= 4 || cores <= 4) {
    level = Math.min(level + 1, 2);
  }

  if (element.getBoundingClientRect().width < 260) {
    level = Math.max(level, 1);
  }

  return levels[level] ?? "low";
}
