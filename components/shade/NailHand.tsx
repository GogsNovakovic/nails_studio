"use client";

import type { CSSProperties, ReactNode } from "react";

import { useLook } from "./ShadeProvider";

/**
 * NailHand (F10.1 to F10.3; Tech §2, §6; DS §3.3): paints the look on the
 * server-rendered markup inside it. It only sets `data-shape`, `data-finish`
 * and the shade's CSS variables; `HandArt` and the shape buttons' preview fill
 * (DS §7.9) read them, so it wraps the stage and the pickers. The switches are
 * in `app/globals.css`.
 *
 * `data-turn` drives the look-change motion in `app/globals.css`: "0" until
 * the first pick, so a look from the URL never animates, then "1" and "2" in
 * turn, so every pick starts a new brush stroke.
 */
type NailHandProps = {
  /** CSS variables per shade id (`--nail-color` and the finish colours). */
  colours: Readonly<Record<string, CSSProperties>>;
  className?: string;
  children: ReactNode;
};

export function NailHand({ colours, className, children }: NailHandProps) {
  const { look, picks } = useLook();
  return (
    <div
      data-shape={look.shape}
      data-finish={look.finish}
      data-turn={picks && 2 - (picks & 1)}
      style={colours[look.shade]}
      className={className}
    >
      {children}
    </div>
  );
}
