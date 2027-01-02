"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  readLook,
  readTone,
  writeLook,
  type LookIds,
  type PickKey,
} from "@/lib/look-url";

/**
 * ShadeProvider (F10.7, F10.8, F10.11; Tech §2, §6; PRD §10, 24 Dec, J3 to
 * J5, 30 Dec, J24): the one place that holds the look and the skin tone.
 * `LookButton`, `NailHand`, `LookSummary` and the 3D bottle read them through
 * `useLook`.
 *
 * The URL is the store. `useSyncExternalStore` reads the query string, with
 * an empty server snapshot, so hydration matches the static HTML (always the
 * default look) and the look then follows the URL, Back and Forward included.
 * `pick` writes it with `history.replaceState`: all three params, the
 * section's hash, every other param kept, no history entry and no scroll.
 * It passes the current history state on, so the Next router takes it for its
 * own write. With a null state the router writes the URL a second time, and
 * Safari allows only 100 writes in a short window: about 50 quick picks then
 * threw inside the router and took the whole page down. After a plain hash
 * link the state is null, so the first pick there still goes through the
 * router, which sets the state again; later picks write once.
 *
 * The skin tone is optional: it enters the URL with the first tone pick, and a
 * link that has a valid one keeps it, so a link without it never changes. A
 * tone pick is not a look pick: `picks` stays, so no brush starts and nothing
 * is announced.
 *
 * The ids and labels arrive as props, so no `content/` module enters client JS.
 */

export type LookLabelOptions = {
  readonly [K in PickKey]: readonly {
    readonly id: string;
    readonly label: string;
  }[];
};

type LookContext = {
  look: LookIds & { readonly tone: string };
  /** False in the static HTML and while it hydrates: the URL is not read yet. */
  ready: boolean;
  options: LookLabelOptions;
  /**
   * The visitor's look picks so far: 0 for the look the page opened with, which is
   * neither announced (J4) nor animated.
   */
  picks: number;
  pick: (key: PickKey, id: string) => void;
};

const Context = createContext<LookContext | null>(null);

export function useLook(): LookContext {
  const context = useContext(Context);
  if (!context) throw new Error("useLook needs a ShadeProvider");
  return context;
}

/** `replaceState` fires no event, so a pick tells the store itself. */
const listeners = new Set<() => void>();

/** A pick the browser refused to write; the look still changes. */
let unsaved: string | null = null;
/** The URL's query string when that write failed. */
let unsavedAt = "";

function getSearch() {
  return unsaved ?? window.location.search;
}

function subscribe(onChange: () => void) {
  function onPopState() {
    // Hash links fire popstate too; only a new query string is a new look.
    if (window.location.search !== unsavedAt) unsaved = null;
    onChange();
  }
  listeners.add(onChange);
  window.addEventListener("popstate", onPopState);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onPopState);
  };
}

type ShadeProviderProps = {
  /** Every allowed id with its display label, in card order. */
  options: LookLabelOptions;
  defaultLook: LookIds;
  defaultTone: string;
  /** The section's id, written as the hash, so a shared link opens on it. */
  sectionId: string;
  children: ReactNode;
};

export function ShadeProvider({
  options,
  defaultLook,
  defaultTone,
  sectionId,
  children,
}: ShadeProviderProps) {
  const [picks, setPicks] = useState(0);
  const search = useSyncExternalStore(subscribe, getSearch, () => null);
  /** The tone is `undefined` while the URL has no valid one. */
  const read = (from: string) => ({
    ...readLook<LookIds>(from, options, defaultLook),
    tone: readTone(from, options.tone),
  });
  const look = read(search ?? "");

  function pick(key: PickKey, id: string) {
    const { history, location } = window;
    // From the store, not from `look`: two picks can land before a render.
    const next = { ...read(getSearch()), [key]: id };
    const query = `?${writeLook(next, location.search)}`;
    const hash = `#${sectionId}`;
    unsaved = null;
    if (query + hash !== location.search + location.hash) {
      try {
        history.replaceState(history.state, "", query + hash);
      } catch {
        unsaved = query;
        unsavedAt = location.search;
      }
    }
    if (key !== "tone") setPicks((count) => count + 1);
    listeners.forEach((listener) => listener());
  }

  return (
    <Context
      value={{
        look: { ...look, tone: look.tone ?? defaultTone },
        ready: search !== null,
        options,
        picks,
        pick,
      }}
    >
      {children}
    </Context>
  );
}
