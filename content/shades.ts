/**
 * Polish palette, shapes, finishes and finish presets: DS §3.2 and §3.3,
 * with labels from brief §5.4.
 * This file and the tokens in `app/globals.css` are the only places that hold
 * colour values; components, the SVG hand and the 3D scene only read them.
 */

export type Hex = `#${string}`;

export type Shade = {
  /** URL value (`?shade=teal-cat-eye`), validated by `lib/look.ts`. */
  readonly id: string;
  /** Card number, shown as "No. {nn}" (`shadeNumber`). */
  readonly no: string;
  /** Display name, sentence case (DS §3.2). */
  readonly name: string;
  readonly hex: Hex;
  readonly metalness: number;
  readonly roughness: number;
  /** Cat-eye light band colour (DS §3.2). */
  readonly catEyeBand: Hex;
  /** Chrome gradient stops: hex mixed 65% towards cream-100 / 45% towards ink-900. */
  readonly chrome: { readonly highlight: Hex; readonly shadow: Hex };
  /** Cuticle colour of an ombre shade; the nail fades from it to `hex` at the tip. */
  readonly gradientFrom?: Hex;
};

/** Card order, No. 01 to No. 10 (DS §3.2). */
export const shades = [
  {
    id: "blush-nude",
    no: "01",
    name: "Blush nude",
    hex: "#E7B9AE",
    metalness: 0,
    roughness: 0.22,
    catEyeBand: "#F7E3DC",
    chrome: { highlight: "#F1DAD4", shadow: "#92736F" },
  },
  {
    // Matches the hero bottle polish.
    id: "magenta",
    no: "02",
    name: "Magenta",
    hex: "#940A4B",
    metalness: 0,
    roughness: 0.18,
    catEyeBand: "#E0508E",
    chrome: { highlight: "#D49CB1", shadow: "#651339" },
  },
  {
    id: "cherry",
    no: "03",
    name: "Cherry",
    hex: "#7A1020",
    metalness: 0,
    roughness: 0.16,
    catEyeBand: "#C83A4A",
    chrome: { highlight: "#CB9EA2", shadow: "#561621" },
  },
  {
    id: "teal-cat-eye",
    no: "04",
    name: "Teal cat-eye",
    hex: "#0F4A52",
    metalness: 0.35,
    roughness: 0.3,
    catEyeBand: "#48C2B8",
    chrome: { highlight: "#A5B3B4", shadow: "#1C363C" },
  },
  {
    // Blue-black, never pure black.
    id: "midnight-black",
    no: "05",
    name: "Midnight black",
    hex: "#16121B",
    metalness: 0,
    roughness: 0.12,
    catEyeBand: "#8C93A8",
    chrome: { highlight: "#A89FA0", shadow: "#1F171E" },
  },
  {
    id: "chrome-silver",
    no: "06",
    name: "Chrome silver",
    hex: "#C8CCD3",
    metalness: 1,
    roughness: 0.08,
    catEyeBand: "#F3F4F7",
    chrome: { highlight: "#E6E0E1", shadow: "#817D83" },
  },
  {
    id: "neon-pink",
    no: "07",
    name: "Neon pink",
    hex: "#F2409E",
    metalness: 0,
    roughness: 0.24,
    catEyeBand: "#FF9ACB",
    chrome: { highlight: "#F5AFCE", shadow: "#983066" },
  },
  {
    id: "peach-ombre",
    no: "08",
    name: "Peach ombre",
    hex: "#F8A86E",
    metalness: 0,
    roughness: 0.22,
    catEyeBand: "#FFD3B0",
    chrome: { highlight: "#F7D4BD", shadow: "#9C694C" },
    gradientFrom: "#F3D5C8",
  },
  {
    id: "lilac-french",
    no: "09",
    name: "Lilac French",
    hex: "#B993D6",
    metalness: 0,
    roughness: 0.2,
    catEyeBand: "#E2CCF2",
    chrome: { highlight: "#E1CCE2", shadow: "#795E85" },
  },
  {
    id: "sky-french",
    no: "10",
    name: "Sky French",
    hex: "#9FCBEA",
    metalness: 0,
    roughness: 0.2,
    catEyeBand: "#D6ECFA",
    chrome: { highlight: "#D8E0E9", shadow: "#6B7D90" },
  },
] as const satisfies readonly Shade[];

export type ShadeId = (typeof shades)[number]["id"];

/** Shape buttons (DS §7.9), URL values and labels. */
export const shapes = [
  { id: "almond", label: "Almond" },
  { id: "coffin", label: "Coffin" },
  { id: "square", label: "Square" },
] as const satisfies readonly { readonly id: string; readonly label: string }[];

export type ShapeId = (typeof shapes)[number]["id"];

/** Finish picker (DS §7.10), URL values and labels. */
export const finishes = [
  { id: "gloss", label: "Gloss" },
  { id: "chrome", label: "Chrome" },
  { id: "cat-eye", label: "Cat-eye" },
  { id: "french", label: "French" },
] as const satisfies readonly { readonly id: string; readonly label: string }[];

export type FinishId = (typeof finishes)[number]["id"];

export type Look = {
  readonly shade: ShadeId;
  readonly shape: ShapeId;
  readonly finish: FinishId;
};

/** Default look (Goran, 11 Dec), shown as "Magenta · Almond · Gloss". Invalid query values fall back to it. */
export const defaultLook = {
  shade: "magenta",
  shape: "almond",
  finish: "gloss",
} as const satisfies Look;

/** Swatch number label (`shades.number`), `aria-hidden`; `{nn}` is the shade's `no`. */
export const shadeNumber = "No. {nn}";

/** Nail bed colour under any French tip (sheer nude, DS §3.2). */
export const frenchBase = "#F2D6CE" satisfies Hex;

/**
 * 3D polish material per finish (DS §3.3). A value left out means the shade's
 * own value. `sheenColor: "catEyeBand"` reads the shade's `catEyeBand`.
 */
export type FinishMaterial = {
  readonly metalness?: number;
  readonly roughness?: number;
  readonly clearcoat: number;
  readonly clearcoatRoughness?: number;
  readonly sheen?: number;
  readonly sheenColor?: "catEyeBand";
};

const glossMaterial = {
  clearcoat: 1,
  clearcoatRoughness: 0.05,
} as const satisfies FinishMaterial;

export const finishMaterials = {
  gloss: glossMaterial,
  chrome: { metalness: 1, roughness: 0.08, clearcoat: 0.6 },
  "cat-eye": {
    metalness: 0.45,
    roughness: 0.3,
    clearcoat: 1,
    sheen: 1,
    sheenColor: "catEyeBand",
  },
  // Polish in a bottle has no French: the bottle shows `hex` with gloss values.
  french: glossMaterial,
} as const satisfies Record<FinishId, FinishMaterial>;

/**
 * SVG hand finish recipes (DS §3.3), as shares of the nail length. Colours
 * come from the shade (and the cream-100 token for the gloss highlight); none
 * are set here.
 * - cat-eye: the band is 18% of the nail length, angled 20°, and rests 40% from the tip;
 *   it fades in and out across its thickness (`bandStops`, J11);
 * - french: the smile curve sits at 72% of the nail length, measured from the cuticle.
 */
type HandFinishShapes = {
  readonly gloss: { readonly highlightOpacity: number };
  readonly chrome: {
    readonly stops: readonly {
      readonly offset: number;
      readonly colour: "highlight" | "hex" | "shadow";
    }[];
  };
  readonly "cat-eye": {
    readonly bandLength: number;
    readonly bandAngleDeg: number;
    readonly restFromTip: number;
    readonly bandStops: readonly {
      readonly offset: number;
      readonly opacity: number;
    }[];
  };
  readonly french: { readonly smileFromCuticle: number };
};

/** One exact recipe shape per finish id; a finish without a shape fails `tsc`. */
export type HandFinishes = {
  readonly [F in FinishId]: HandFinishShapes[F];
};

export const handFinishes = {
  gloss: { highlightOpacity: 0.6 },
  chrome: {
    stops: [
      { offset: 0, colour: "highlight" },
      { offset: 0.35, colour: "hex" },
      { offset: 0.7, colour: "shadow" },
      { offset: 1, colour: "highlight" },
    ],
  },
  "cat-eye": {
    bandLength: 0.18,
    bandAngleDeg: 20,
    restFromTip: 0.4,
    bandStops: [
      { offset: 0, opacity: 0 },
      { offset: 1 / 3, opacity: 1 },
      { offset: 2 / 3, opacity: 1 },
      { offset: 1, opacity: 0 },
    ],
  },
  french: { smileFromCuticle: 0.72 },
} as const satisfies HandFinishes;
