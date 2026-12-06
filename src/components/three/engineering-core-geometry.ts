import {
  BufferAttribute,
  BufferGeometry,
  DodecahedronGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  PlaneGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  coreForm,
  layerY,
  squirclePoint,
  strandPoint,
} from "@/features/hero/engineering-core-form";
import type { CoreDetail } from "./render-quality";

type Sweep = {
  segments: number;
  sides: number;
  closed: boolean;
  /** Superellipse exponent of the cross-section. 2 is round, higher is boxier. */
  exponent: number;
  point: (t: number, out: Vector3) => void;
  /** Direction of the thin cross-section axis before orthogonalization. */
  thinAxis: (t: number, point: Vector3, out: Vector3) => void;
  halfWidth: (t: number) => number;
  halfThickness: (t: number) => number;
};

const delta = 1e-4;

/**
 * Sweeps a superellipse cross-section along a parametric path. The frame is
 * (tangent, thin axis, wide axis) with thin × wide = tangent, so triangles wind
 * counter-clockwise from outside and normals are analytic.
 */
function sweepGeometry(sweep: Sweep) {
  const { segments, sides, closed, exponent } = sweep;
  const rings = closed ? segments : segments + 1;
  const positions = new Float32Array(rings * sides * 3);
  const normals = new Float32Array(rings * sides * 3);

  const power = 2 / exponent;
  const normalPower = 2 - power;
  const profile = Array.from({ length: sides }, (_, side) => {
    const angle = (side / sides) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: Math.sign(cos) * Math.abs(cos) ** power,
      y: Math.sign(sin) * Math.abs(sin) ** power,
      nx: Math.sign(cos) * Math.abs(cos) ** normalPower,
      ny: Math.sign(sin) * Math.abs(sin) ** normalPower,
    };
  });

  const point = new Vector3();
  const ahead = new Vector3();
  const behind = new Vector3();
  const tangent = new Vector3();
  const thin = new Vector3();
  const wide = new Vector3();
  const normal = new Vector3();

  for (let ring = 0; ring < rings; ring += 1) {
    const t = ring / segments;
    sweep.point(t, point);
    sweep.point(closed ? (t + delta) % 1 : Math.min(t + delta, 1), ahead);
    sweep.point(closed ? (t - delta + 1) % 1 : Math.max(t - delta, 0), behind);
    tangent.subVectors(ahead, behind).normalize();

    sweep.thinAxis(t, point, thin);
    thin.addScaledVector(tangent, -thin.dot(tangent)).normalize();
    wide.crossVectors(tangent, thin);

    const halfThickness = Math.max(sweep.halfThickness(t), 1e-5);
    const halfWidth = Math.max(sweep.halfWidth(t), 1e-5);

    for (let side = 0; side < sides; side += 1) {
      const entry = profile[side];
      const offset = (ring * sides + side) * 3;
      positions[offset] =
        point.x +
        thin.x * entry.x * halfThickness +
        wide.x * entry.y * halfWidth;
      positions[offset + 1] =
        point.y +
        thin.y * entry.x * halfThickness +
        wide.y * entry.y * halfWidth;
      positions[offset + 2] =
        point.z +
        thin.z * entry.x * halfThickness +
        wide.z * entry.y * halfWidth;

      normal
        .copy(thin)
        .multiplyScalar(entry.nx / halfThickness)
        .addScaledVector(wide, entry.ny / halfWidth)
        .normalize();
      normals[offset] = normal.x;
      normals[offset + 1] = normal.y;
      normals[offset + 2] = normal.z;
    }
  }

  const spans = closed ? rings : rings - 1;
  const indices: number[] = [];
  for (let ring = 0; ring < spans; ring += 1) {
    const next = (ring + 1) % rings;
    for (let side = 0; side < sides; side += 1) {
      const around = (side + 1) % sides;
      const a = ring * sides + side;
      const b = ring * sides + around;
      const c = next * sides + side;
      const d = next * sides + around;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

const up = new Vector3(0, 1, 0);

function taper(t: number, edge: number) {
  const reach = Math.min(t, 1 - t) / edge;
  return reach >= 1 ? 1 : Math.sin((Math.min(reach, 1) * Math.PI) / 2) ** 0.6;
}

/** One squircle floor plate of unit radius. Instances scale and rotate it. */
export function createFrameGeometry(detail: CoreDetail, accent: boolean) {
  return sweepGeometry({
    segments: detail.frameSegments,
    sides: detail.frameSides,
    closed: true,
    exponent: 7,
    point: (t, out) => {
      const [x, z] = squirclePoint(t * Math.PI * 2);
      out.set(x, 0, z);
    },
    thinAxis: (_t, _point, out) => {
      out.copy(up);
    },
    halfWidth: () =>
      accent ? coreForm.accentHalfWidth : coreForm.frameHalfWidth,
    halfThickness: () =>
      accent ? coreForm.accentHalfThickness : coreForm.frameHalfThickness,
  });
}

/** Four helical ribbons that run through every plate corner, merged into one draw call. */
export function createStrandGeometry(detail: CoreDetail) {
  const reach = coreForm.strandReach;
  const strands = Array.from({ length: coreForm.strands }, (_, strand) =>
    sweepGeometry({
      segments: detail.strandSegments,
      sides: detail.strandSides,
      closed: false,
      exponent: 6,
      point: (t, out) => {
        const [x, y, z] = strandPoint(strand, -reach + t * reach * 2);
        out.set(x, y, z);
      },
      thinAxis: (_t, point, out) => {
        out.set(point.x, 0, point.z);
      },
      halfWidth: (t) => coreForm.strandHalfWidth * taper(t, 0.07),
      halfThickness: (t) => coreForm.strandHalfThickness * taper(t, 0.07),
    }),
  );
  const merged = mergeGeometries(strands);
  for (const strand of strands) {
    strand.dispose();
  }
  return merged;
}

export function createSpineGeometry(detail: CoreDetail) {
  const length = coreForm.spineHalfLength;
  return sweepGeometry({
    segments: Math.max(24, Math.round(detail.strandSegments / 4)),
    sides: 10,
    closed: false,
    exponent: 2,
    point: (t, out) => {
      out.set(0, -length + t * length * 2, 0);
    },
    thinAxis: (_t, _point, out) => {
      out.set(1, 0, 0);
    },
    halfWidth: (t) => 0.012 * taper(t, 0.12),
    halfThickness: (t) => 0.012 * taper(t, 0.12),
  });
}

export function createKernelGeometry() {
  const geometry = new IcosahedronGeometry(coreForm.kernelRadius, 0);
  geometry.scale(1, 1.32, 1);
  geometry.computeVertexNormals();
  return geometry;
}

export function createCageGeometry() {
  const solid = new DodecahedronGeometry(coreForm.kernelRadius * 1.72, 0);
  solid.scale(1, 1.18, 1);
  const edges = new EdgesGeometry(solid);
  solid.dispose();
  return edges;
}

/** Measurement dial under the structure: one hairline circle and radial ticks. */
export function createDialGeometry(detail: CoreDetail) {
  const { dialRadius } = coreForm;
  const ticks = detail.dialTicks;
  const circle = 192;
  const vertices: number[] = [];

  for (let index = 0; index < circle; index += 1) {
    const a = (index / circle) * Math.PI * 2;
    const b = ((index + 1) / circle) * Math.PI * 2;
    vertices.push(
      Math.cos(a) * dialRadius,
      0,
      Math.sin(a) * dialRadius,
      Math.cos(b) * dialRadius,
      0,
      Math.sin(b) * dialRadius,
    );
  }

  for (let index = 0; index < ticks; index += 1) {
    const angle = (index / ticks) * Math.PI * 2;
    const length = index % 10 === 0 ? 0.11 : index % 5 === 0 ? 0.065 : 0.035;
    const inner = dialRadius - length;
    vertices.push(
      Math.cos(angle) * inner,
      0,
      Math.sin(angle) * inner,
      Math.cos(angle) * dialRadius,
      0,
      Math.sin(angle) * dialRadius,
    );
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  return geometry;
}

export function createHaloGeometry() {
  const geometry = new PlaneGeometry(5.2, 5.2);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic dust in a cylindrical shell around the structure. */
export function createParticleGeometry(count: number) {
  const random = seeded(0x5e2026);
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 1.55 + random() * 0.75;
    positions[index * 3] = Math.cos(angle) * radius;
    positions[index * 3 + 1] = layerY(random() * 2.3 - 1.15);
    positions[index * 3 + 2] = Math.sin(angle) * radius;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  return geometry;
}
