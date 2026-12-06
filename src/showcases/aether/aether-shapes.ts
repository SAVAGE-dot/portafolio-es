import type { AetherShape } from "./aether-content";

/**
 * Pure generators of particle target positions (xyz triplets). They are
 * deterministic, so a shape always looks the same, and they touch no browser
 * API, so they can be reasoned about and reused anywhere.
 */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GOLDEN = 0.6180339887498949;

function sphere(count: number, random: () => number) {
  const out = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = index * Math.PI * (3 - Math.sqrt(5));
    const radius = 1.5 + (random() - 0.5) * 0.08;
    out[index * 3] = Math.cos(theta) * ring * radius;
    out[index * 3 + 1] = y * radius;
    out[index * 3 + 2] = Math.sin(theta) * ring * radius;
  }
  return out;
}

function torus(count: number, random: () => number) {
  const out = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const u = ((index * GOLDEN) % 1) * Math.PI * 2;
    const v = ((index * GOLDEN * GOLDEN * 3) % 1) * Math.PI * 2;
    const tube = 0.52 + (random() - 0.5) * 0.06;
    const ring = 1.25 + tube * Math.cos(v);
    out[index * 3] = Math.cos(u) * ring;
    out[index * 3 + 1] = tube * Math.sin(v);
    out[index * 3 + 2] = Math.sin(u) * ring;
  }
  return out;
}

function helix(count: number, random: () => number) {
  const out = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const progress = index / count;
    const strand = index % 3;
    const angle = progress * Math.PI * 9 + (strand === 1 ? Math.PI : 0);
    const radius =
      strand === 2 ? random() * 0.75 : 0.75 + (random() - 0.5) * 0.08;
    const rung =
      strand === 2 ? angle - ((angle % Math.PI) - Math.PI / 2) : angle;
    out[index * 3] = Math.cos(rung) * radius;
    out[index * 3 + 1] = (progress - 0.5) * 3.6;
    out[index * 3 + 2] = Math.sin(rung) * radius;
  }
  return out;
}

function galaxy(count: number, random: () => number) {
  const out = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const arm = index % 3;
    const radius = Math.pow(random(), 0.62) * 2;
    const spin = radius * 2.7 + (arm * Math.PI * 2) / 3;
    const scatter = (random() - 0.5) * 0.45 * (0.35 + radius * 0.3);
    out[index * 3] = Math.cos(spin) * radius + scatter;
    out[index * 3 + 1] = (random() - 0.5) * 0.22 * (1.4 - radius * 0.5);
    out[index * 3 + 2] = Math.sin(spin) * radius + (random() - 0.5) * 0.3;
  }
  return out;
}

function lattice(count: number, random: () => number) {
  const out = new Float32Array(count * 3);
  const step = 0.3;
  for (let index = 0; index < count; index += 1) {
    const face = index % 6;
    const axis = Math.floor(face / 2);
    const side = face % 2 === 0 ? 1 : -1;
    const a = Math.round(((random() * 2 - 1) * 1.2) / step) * step;
    const b = Math.round(((random() * 2 - 1) * 1.2) / step) * step;
    const point = [a, b, side * 1.2];
    const order = [
      [0, 1, 2],
      [2, 0, 1],
      [1, 2, 0],
    ][axis];
    out[index * 3] = point[order[0]] + (random() - 0.5) * 0.02;
    out[index * 3 + 1] = point[order[1]] + (random() - 0.5) * 0.02;
    out[index * 3 + 2] = point[order[2]] + (random() - 0.5) * 0.02;
  }
  return out;
}

function wave(count: number, random: () => number) {
  const out = new Float32Array(count * 3);
  const side = Math.ceil(Math.sqrt(count));
  for (let index = 0; index < count; index += 1) {
    const column = index % side;
    const row = Math.floor(index / side);
    const x = (column / (side - 1) - 0.5) * 4.2 + (random() - 0.5) * 0.02;
    const z = (row / (side - 1) - 0.5) * 4.2 + (random() - 0.5) * 0.02;
    out[index * 3] = x;
    out[index * 3 + 1] =
      Math.sin(x * 1.9) * Math.cos(z * 1.6) * 0.5 - Math.hypot(x, z) * 0.06;
    out[index * 3 + 2] = z;
  }
  return out;
}

const builders: Record<
  AetherShape,
  (count: number, random: () => number) => Float32Array
> = { sphere, torus, helix, galaxy, lattice, wave };

export function buildTargets(shape: AetherShape, count: number) {
  const seed = 1013 + shape.length * 977;
  return builders[shape](count, mulberry32(seed));
}

/** Per-particle random values in [0, 1), stable for a given count. */
export function buildRandoms(count: number) {
  const random = mulberry32(7771);
  const out = new Float32Array(count);
  for (let index = 0; index < count; index += 1) {
    out[index] = random();
  }
  return out;
}
