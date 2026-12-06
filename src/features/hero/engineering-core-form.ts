export type Vec3 = readonly [x: number, y: number, z: number];

export const coreForm = {
  layers: 26,
  accentEvery: 5,
  height: 2.5,
  twist: Math.PI * 0.86,
  waist: 0.52,
  top: 1,
  bottom: 0.84,
  profile: 2.1,
  squircle: 5.5,
  frameHalfWidth: 0.066,
  frameHalfThickness: 0.017,
  accentHalfWidth: 0.11,
  accentHalfThickness: 0.027,
  strands: 4,
  strandReach: 1.09,
  strandHalfWidth: 0.04,
  strandHalfThickness: 0.014,
  spineHalfLength: 1.4,
  kernelRadius: 0.2,
  dialRadius: 1.42,
  dialY: -1.62,
  restYaw: -0.38,
} as const;

export const coreCamera = {
  fov: 30,
  position: [0, 2.15, 8.1] as Vec3,
  target: [0, -0.2, 0] as Vec3,
} as const;

export const cornerRadius = 2 ** (-1 / coreForm.squircle) * Math.SQRT2;

export function layerU(index: number) {
  return (index / (coreForm.layers - 1)) * 2 - 1;
}

export function isAccentLayer(index: number) {
  return index % coreForm.accentEvery === 0;
}

export function envelope(u: number) {
  const { waist, top, bottom, profile } = coreForm;
  const reach = Math.min(Math.abs(u), 1) ** profile;
  return waist + ((u >= 0 ? top : bottom) - waist) * reach;
}

export function layerY(u: number) {
  return (u * coreForm.height) / 2;
}

export function layerTwist(u: number) {
  return (coreForm.twist * u) / 2;
}

export function squirclePoint(angle: number): [x: number, z: number] {
  const exponent = 2 / coreForm.squircle;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [
    Math.sign(cos) * Math.abs(cos) ** exponent,
    Math.sign(sin) * Math.abs(sin) ** exponent,
  ];
}

/** Matches `Object3D.rotation.y`, so SVG and WebGL share one orientation. */
export function rotateY(x: number, z: number, angle: number): [number, number] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x * cos + z * sin, -x * sin + z * cos];
}

export function layerPoint(u: number, angle: number): Vec3 {
  const [localX, localZ] = squirclePoint(angle);
  const scale = envelope(u);
  const [x, z] = rotateY(localX * scale, localZ * scale, layerTwist(u));
  return [x, layerY(u), z];
}

export function strandPoint(strand: number, u: number): Vec3 {
  const angle = Math.PI / 4 + (strand * Math.PI) / 2 - layerTwist(u);
  const radius = envelope(u) * cornerRadius;
  return [radius * Math.cos(angle), layerY(u), radius * Math.sin(angle)];
}

type Projection = {
  x: number;
  y: number;
  depth: number;
};

/** Perspective projection of the rest pose into a square 0–400 view box. */
export function projectRestPoint(
  point: Vec3,
  yaw = coreForm.restYaw,
): Projection {
  const [px, pz] = rotateY(point[0], point[2], yaw);
  const [cx, cy, cz] = coreCamera.position;
  const [tx, ty, tz] = coreCamera.target;

  const fx = tx - cx;
  const fy = ty - cy;
  const fz = tz - cz;
  const fl = Math.hypot(fx, fy, fz);
  const forward = [fx / fl, fy / fl, fz / fl] as const;
  const rl = Math.hypot(forward[2], forward[0]);
  const right = [-forward[2] / rl, 0, forward[0] / rl] as const;
  const up = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ] as const;

  const dx = px - cx;
  const dy = point[1] - cy;
  const dz = pz - cz;
  const depth = dx * forward[0] + dy * forward[1] + dz * forward[2];
  const xc = dx * right[0] + dy * right[1] + dz * right[2];
  const yc = dx * up[0] + dy * up[1] + dz * up[2];
  const focal = 1 / Math.tan((coreCamera.fov * Math.PI) / 360);

  return {
    x: 200 + (xc / depth) * focal * 200,
    y: 200 - (yc / depth) * focal * 200,
    depth,
  };
}
