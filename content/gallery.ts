/**
 * Gallery plates: brief §5.7 (captions and alt text, verbatim), §4.6 (order),
 * §6 (ratios and art direction); PRD §10, 22 Dec, Z1.
 *
 * The files are written by `pnpm images` (`scripts/optimize-images.mjs`, the
 * crop table) into `public/images/`; sources, authors and licences are in
 * `docs/image-credits.md` (F5.4, N6).
 *
 * Order is G1 to G8: DOM, tab and lightbox order (brief §4.6).
 * `image` is the default source (the desktop ratio); `mobile` is the
 * art-directed 4:5 source used below 768 px where the subject would be cut
 * (brief §6: G2, G3, G4, G6). Plates without `mobile` use `image` at every
 * size. Widths follow Tech §7; a width wider than the crop does not exist
 * (G6 has no 1920), and every `mobile` source stops at 1200 px (Tech §7;
 * PRD §10, 22 Dec, Z5).
 */

export type GalleryId = "g1" | "g2" | "g3" | "g4" | "g5" | "g6" | "g7" | "g8";

export type ImageFormat = "avif" | "webp";

/** Aspect ratio as brief §6 writes it. */
export type ImageRatio = "4:5" | "3:2";

export type ImageSource = {
  readonly ratio: ImageRatio;
  /** Intrinsic size of the largest file, for the `width` and `height` attributes. */
  readonly width: number;
  readonly height: number;
  /** Every file of this source, smallest first, each as wide as its `w` descriptor. */
  readonly srcSet: Readonly<Record<ImageFormat, string>>;
};

export type GalleryImage = {
  readonly id: GalleryId;
  readonly caption: string;
  readonly alt: string;
  readonly image: ImageSource;
  readonly mobile?: ImageSource;
};

const WIDTHS = [480, 768, 1200, 1920] as const;

/** Art-directed `-mobile` sources stop at 1200 px (Z5). */
const MOBILE_WIDTHS = [480, 768, 1200] as const;

/** One source: `public/images/{name}-{width}.{avif,webp}` at `widths`. */
function source(
  name: string,
  ratio: ImageRatio,
  widths: readonly number[] = WIDTHS,
): ImageSource {
  const [rw, rh] = ratio.split(":").map(Number);
  const width = Math.max(...widths);
  const set = (format: ImageFormat) =>
    widths.map((w) => `/images/${name}-${w}.${format} ${w}w`).join(", ");
  return {
    ratio,
    width,
    height: Math.round((width * rh) / rw),
    srcSet: { avif: set("avif"), webp: set("webp") },
  };
}

export const gallery = [
  {
    id: "g1",
    caption: "Teal gloss with a pink accent, coffin",
    alt: "Coffin nails in glossy teal with a fine glitter fade at the tips, one nail pink with a painted teal leaf and one with pale silver flecks.",
    image: source("g1", "4:5"),
  },
  {
    id: "g2",
    caption: "Silver glitter and gloss black, almond",
    alt: "Almond nails alternating glossy black and silver glitter, on two hands folded over pale linen.",
    image: source("g2", "3:2"),
    mobile: source("g2-mobile", "4:5", MOBILE_WIDTHS),
  },
  {
    id: "g3",
    caption: "Red French and cherry gloss, almond",
    alt: "Almond nails on a sheer nude base, two with thin red French tips and two in glossy cherry red, the hand resting in folds of gold satin.",
    image: source("g3", "3:2"),
    mobile: source("g3-mobile", "4:5", MOBILE_WIDTHS),
  },
  {
    id: "g4",
    caption: "Cobalt French, short round",
    alt: "Short rounded nails on a sheer nude base with bright cobalt blue French tips, on two hands resting side by side.",
    image: source("g4", "3:2"),
    mobile: source("g4-mobile", "4:5", MOBILE_WIDTHS),
  },
  {
    id: "g5",
    caption: "Lilac gloss, short oval",
    alt: "Short oval nails in glossy lilac, the hand curled over the cuff of a pale blue cable-knit sleeve.",
    image: source("g5", "4:5"),
  },
  {
    id: "g6",
    caption: "Pink and milky white ombre, square",
    alt: "Square nails fading from soft pink to milky white at the tips, fine white and gold leaves painted on one hand.",
    // The original is 1849 px wide: no 1920 px files.
    image: source("g6", "3:2", [480, 768, 1200]),
    mobile: source("g6-mobile", "4:5", MOBILE_WIDTHS),
  },
  {
    id: "g7",
    caption: "Leopard print and gloss black, long almond",
    alt: "Almond nails in glossy black, two of them with dark leopard print on a nude base.",
    image: source("g7", "4:5"),
  },
  {
    id: "g8",
    caption: "Magenta, pink and nude, almond",
    alt: "Almond nails on a hand laid flat on white, glossy magenta on the middle finger, shimmering orchid and pink either side, pale nude on the thumb and little finger.",
    image: source("g8", "4:5"),
  },
] as const satisfies readonly GalleryImage[];

/**
 * The studio plate (brief §4.8, §6; T3.1, Z1): 4:5 from 768 px, the
 * art-directed 3:2 `mobile` source below. Its caption and alt text are
 * `studio.imageCaption` and `studio.imageAlt` in `content/copy.ts`.
 */
export const studioPlate = {
  image: source("studio", "4:5"),
  mobile: source("studio-mobile", "3:2", MOBILE_WIDTHS),
} as const satisfies Pick<GalleryImage, "image" | "mobile">;
