/**
 * The data-free core of `lib/look.ts` (Tech §2, §6; PRD §10, 24 Dec, J3, J5).
 *
 * The allowed values and the fallback are passed in, so the Shade studio's
 * client code can read and write the URL without pulling `content/shades.ts`
 * into client JS. Keep this module free of imports.
 */

/** The three URL params, in the order they are written. */
export const LOOK_KEYS = ["shade", "shape", "finish"] as const;

export type LookKey = (typeof LOOK_KEYS)[number];

/** What a picker sets: the look, or the skin tone of the hand (J24). */
export type PickKey = LookKey | "tone";

/** A look as ids: one value per param. */
export type LookIds = Readonly<Record<LookKey, string>>;

/** The allowed values per param; `L` keeps the id unions of the caller. */
export type LookOptions<L extends LookIds = LookIds> = {
  readonly [K in LookKey]: readonly { readonly id: L[K] }[];
};

/**
 * Reads a look from a query string ("?" optional) or `URLSearchParams`. Each
 * param is matched on its own (exact, case-sensitive) and falls back for that
 * field only, silently (F10.8, D8a). A repeated param uses its first value.
 */
export function readLook<L extends LookIds>(
  search: string | URLSearchParams,
  options: LookOptions<L>,
  fallback: L,
): L {
  const params = new URLSearchParams(search);
  const pick = <K extends LookKey>(key: K): L[K] => {
    const value = params.get(key);
    return options[key].find(({ id }) => id === value)?.id ?? fallback[key];
  };
  return {
    ...fallback,
    shade: pick("shade"),
    shape: pick("shape"),
    finish: pick("finish"),
  };
}

/**
 * The skin tone in a query string, or `undefined` when it is absent or not in
 * `tones` (F10.8; J24). It is no part of the look: only the hand shows it.
 */
export function readTone<T extends string>(
  search: string | URLSearchParams,
  tones: readonly { readonly id: T }[],
): T | undefined {
  const value = new URLSearchParams(search).get("tone");
  return tones.find(({ id }) => id === value)?.id;
}

/**
 * The query string (no "?") for a look: always all three params (D8b), then
 * the tone if there is one (J24); without one no `tone` is left in it. Other
 * params in `search` are kept, in place; a repeated look param is written once.
 */
export function writeLook(
  look: LookIds & { readonly tone?: string },
  search = "",
): string {
  const params = new URLSearchParams(search);
  for (const key of LOOK_KEYS) params.set(key, look[key]);
  if (look.tone) params.set("tone", look.tone);
  else params.delete("tone");
  return params.toString();
}
