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
 * The query string (no "?") for a look: always all three params (D8b). Other
 * params in `search` are kept, in place; a repeated look param is written once.
 */
export function writeLook(look: LookIds, search = ""): string {
  const params = new URLSearchParams(search);
  for (const key of LOOK_KEYS) params.set(key, look[key]);
  return params.toString();
}
