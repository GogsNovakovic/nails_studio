/**
 * Shade studio look in the URL (F10.7, F10.8; Tech §6; DS §3.2 URL enums).
 *
 * - `parseLook` validates each param on its own against `content/shades.ts`
 *   (exact, case-sensitive) and falls back to `defaultLook` for that field
 *   only, silently (D8a). A repeated param uses its first value.
 * - `serializeLook` always writes all three params, without "?" (D8b), and the
 *   skin tone only when it gets one (J24).
 * - `parseTone` reads the optional `tone`; absent or invalid is `defaultTone`.
 *
 * The parsing and writing live in the data-free `lib/look-url.ts`, which is
 * what client code imports (PRD §10, 24 Dec, J3). This module adds the content.
 */

import {
  defaultLook,
  defaultTone,
  finishes,
  shades,
  shapes,
  tones,
  type Look,
  type ToneId,
} from "@/content/shades";

import { readLook, readTone, writeLook } from "./look-url";

/** Display labels of a look, the runtime map for `shadeStudio.summary`. */
export type LookLabels = {
  readonly shade: string;
  readonly shape: string;
  readonly finish: string;
};

/** Reads `shade`, `shape` and `finish` from a query string ("?" optional) or `URLSearchParams`. */
export function parseLook(search: string | URLSearchParams): Look {
  return readLook<Look>(
    search,
    { shade: shades, shape: shapes, finish: finishes },
    defaultLook,
  );
}

/** The skin tone a query string shows (F10.8, F10.11). */
export function parseTone(search: string | URLSearchParams): ToneId {
  return readTone(search, tones) ?? defaultTone;
}

/** "shade=…&shape=…&finish=…", always all three, in that order, then a given tone. */
export function serializeLook(look: Look, tone?: ToneId): string {
  return writeLook({ ...look, tone });
}

function labelOf<T extends { readonly id: string }>(
  options: readonly T[],
  id: string,
  read: (option: T) => string,
): string {
  const match = options.find((option) => option.id === id);
  if (match === undefined) {
    throw new Error(`Unknown look value "${id}"`);
  }
  return read(match);
}

/** "Teal cat-eye", "Almond", "Gloss": fill `{shade} · {shape} · {finish}` with these. */
export function lookLabels(look: Look): LookLabels {
  return {
    shade: labelOf(shades, look.shade, (shade) => shade.name),
    shape: labelOf(shapes, look.shape, (shape) => shape.label),
    finish: labelOf(finishes, look.finish, (finish) => finish.label),
  };
}
