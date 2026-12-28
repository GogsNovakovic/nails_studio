import { BufferGeometry, Float32BufferAttribute } from "three";

/**
 * The bottle's shapes (F10.10; Tech §6; PRD §10, 28 Dec, J19), matched to
 * `public/video/hero-desktop-poster.jpg`: square glass body with rounded
 * vertical edges and a thick clear base, polish as a smaller volume inside, a
 * short threaded neck, a tall cylindrical cap.
 *
 * Every part is one profile of rings, listed from the bottom up. A ring is a
 * superellipse: exponent 2 is a circle (cap, neck), 8 a square with rounded
 * corners (the glass body), so the body runs into the neck without a seam.
 * The body is 1 wide and stands on y 0.
 */
type Ring = readonly [half: number, exponent: number, y: number];

/** Points around a ring: enough for a clean cap edge at 640 px. */
const AROUND = 160;

/** The bottle's full height. */
export const HEIGHT = 2.205;

/** The camera: a long lens at this distance, straight at the bottle's middle. */
export const FOV = 22;
export const DISTANCE = 7.5;

/** Pose at rest and in the static images: turn and tilt of the bottle, in radians. */
export const REST = { yaw: 0.25, tilt: 0.13 };

/** Seen from a little above, the foot looks lower: this centres the outline. */
export const LIFT = 0.05;

/** The straight glass wall: half its width and the exponent of its outline. */
const WALL = { half: 0.5, exponent: 8 };

/** Point `i` of a ring, as x and z. */
function around(i: number, half: number, exponent: number): number[] {
  const angle = (i / AROUND) * Math.PI * 2;
  return [Math.cos(angle), Math.sin(angle)].map(
    (v) => half * Math.sign(v) * Math.abs(v) ** (2 / exponent),
  );
}

/**
 * Where the glass wall ends on screen, left and right, when the bottle is
 * turned by `yaw`: x and z of the two outermost points, for the rim light.
 */
export function outline(yaw: number): number[] {
  const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
  let left = [0, 0];
  let right = [0, 0];
  for (let i = 0; i < AROUND; i++) {
    const [px, pz] = around(i, WALL.half, WALL.exponent);
    const [x, z] = [px * cos + pz * sin, pz * cos - px * sin];
    if (x / (DISTANCE - z) < left[0] / (DISTANCE - left[1])) left = [x, z];
    if (x / (DISTANCE - z) > right[0] / (DISTANCE - right[1])) right = [x, z];
  }
  return [...left, ...right];
}

/** A quarter turn, or part of one; 0° points outwards, 90° up. */
function arc(
  half: number,
  y: number,
  radius: number,
  from: number,
  to: number,
  exponent: number,
  steps = 10,
): Ring[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [
      half + radius * Math.cos(angle),
      exponent,
      y + radius * Math.sin(angle),
    ];
  });
}

/** Two threads show between the collar and the cap, the third is under it. */
const threads = [1.225, 1.285, 1.345].flatMap((y) =>
  [0, 0.3, 0.75, 1, 0.75, 0.3, 0].map((bulge, i): Ring => [
    0.208 + 0.03 * bulge,
    2,
    y + i * 0.0075,
  ]),
);

export const glassRings: readonly Ring[] = [
  [0, 3, 0.045],
  [0.26, 4, 0.045],
  [0.34, 6, 0.02],
  ...arc(0.4, 0.02, 0.02, -120, -90, 8, 2),
  ...arc(0.44, 0.06, 0.06, -90, 0, 8),
  ...arc(0.4, 1.02, 0.1, 0, 82, 8),
  [0.34, 6, 1.135],
  [0.3, 3.4, 1.145],
  ...arc(0.275, 1.168, 0.02, -60, 90, 2.4),
  [0.235, 2, 1.192],
  [0.212, 2, 1.2],
  ...threads,
  [0.2, 2, 1.42],
];

export const polishRings: readonly Ring[] = [
  [0, 4, 0.18],
  [0.16, 4, 0.18],
  ...arc(0.195, 0.32, 0.14, -90, -8, 4.6, 16),
  [0.354, 4.8, 0.5],
  [0.373, 5, 0.68],
  [0.386, 5.2, 0.86],
  ...arc(0.3, 0.96, 0.09, 2, 84, 5.2, 12),
  [0.25, 4, 1.062],
  [0.2, 2.6, 1.075],
  [0.172, 2, 1.12],
  [0.17, 2, 1.42],
];

/** Measured on the hero poster: 1.27 to 1.3 times as tall as it is wide. */
export const capRings: readonly Ring[] = [
  [0, 2, 1.32],
  [0.33, 2, 1.32],
  ...arc(0.333, 1.332, 0.012, -90, 0, 2, 4),
  ...arc(0.3, HEIGHT - 0.045, 0.045, 0, 90, 2),
  [0, 2, HEIGHT],
];

/** Contact shadow on the ledge, from its soft edge to the middle. */
const shadowRings: readonly Ring[] = [0.82, 0.68, 0.58, 0.5, 0.42, 0].map(
  (half) => [half, 3.6, 0.001],
);
/** How dark each of those rings is, 0 to 1. */
const shadowDepth = [0, 0.16, 0.48, 0.9, 1, 1];

/** A closed surface through `rings`. */
export function loft(rings: readonly Ring[]): BufferGeometry {
  const position: number[] = [];
  const index: number[] = [];
  rings.forEach(([half, exponent, y], row) => {
    for (let i = 0; i < AROUND; i++) {
      const [x, z] = around(i, half, exponent);
      position.push(x, y, z);
      if (row > 0) {
        const a = row * AROUND + i;
        const b = row * AROUND + ((i + 1) % AROUND);
        index.push(a, b, a - AROUND, b, b - AROUND, a - AROUND);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The contact shadow, its depth as grey vertex colours: 0 is no shadow. */
export function shadowDisc(): BufferGeometry {
  const geometry = loft(shadowRings);
  geometry.setAttribute(
    "color",
    new Float32BufferAttribute(
      shadowDepth.flatMap((depth) => Array(AROUND * 3).fill(depth)),
      3,
    ),
  );
  return geometry;
}
