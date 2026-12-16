/**
 * Shade studio look in the URL (F10.7, F10.8; Tech §6; DS §3.2 URL enums).
 *
 * - `parseLook` validates each param on its own against `content/shades.ts`
 *   (exact, case-sensitive) and falls back to `defaultLook` for that field
 *   only, silently (D8a). A repeated param uses its first value.
 * - `serializeLook` always writes all three params, without "?" (D8b).
 */

import {
  defaultLook,
  finishes,
  shades,
  shapes,
  type FinishId,
  type Look,
  type ShadeId,
  type ShapeId,
} from "@/content/shades";

/** Display labels of a look, the runtime map for `shadeStudio.summary`. */
export type LookLabels = {
  readonly shade: string;
  readonly shape: string;
  readonly finish: string;
};

function pick<Id extends string>(
  options: readonly { readonly id: Id }[],
  value: string | null,
  fallback: Id,
): Id {
  const match = options.find((option) => option.id === value);
  return match === undefined ? fallback : match.id;
}

/** Reads `shade`, `shape` and `finish` from a query string ("?" optional) or `URLSearchParams`. */
export function parseLook(search: string | URLSearchParams): Look {
  const params =
    typeof search === "string" ? new URLSearchParams(search) : search;
  return {
    shade: pick<ShadeId>(shades, params.get("shade"), defaultLook.shade),
    shape: pick<ShapeId>(shapes, params.get("shape"), defaultLook.shape),
    finish: pick<FinishId>(finishes, params.get("finish"), defaultLook.finish),
  };
}

/** "shade=…&shape=…&finish=…", always all three, in that order. */
export function serializeLook(look: Look): string {
  return new URLSearchParams([
    ["shade", look.shade],
    ["shape", look.shape],
    ["finish", look.finish],
  ]).toString();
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
