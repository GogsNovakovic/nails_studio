"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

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
 * turn, so every pick starts a new brush stroke. A skin tone is not counted.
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

/** One tone's photo: the browser takes the file of the frame on show, lazily. */
function Photo({
  tone,
  onLoaded,
  onCovered,
}: {
  tone: string;
  onLoaded?: () => void;
  onCovered?: () => void;
}) {
  /** Its own, as turning the phone makes each photo load its other file. */
  const [frame, setFrame] = useState<string>();
  const file = `/images/hand-${tone}-`;
  return (
    <picture
      data-photo={frame}
      onAnimationEnd={onCovered}
      className="peer invisible max-md:data-[photo=tall]:visible md:data-[photo=wide]:visible noscript:visible"
    >
      <source
        media="(width < 48rem)"
        srcSet={`${file}mobile.avif`}
        width={516}
        height={660}
      />
      <img
        src={`${file}desktop.avif`}
        alt=""
        width={1380}
        height={800}
        loading="lazy"
        decoding="async"
        onLoad={({ currentTarget: img }) =>
          img.decode().then(
            () => {
              // A tone that was left before it arrived is gone again.
              if (!img.isConnected) return;
              setFrame(img.naturalWidth > img.naturalHeight ? "wide" : "tall");
              onLoaded?.();
            },
            () => {},
          )
        }
        className="absolute top-0 left-0 h-full w-auto max-w-none"
      />
    </picture>
  );
}

/**
 * The photo of the hand in the chosen skin tone, under the nails (F10.11; DS
 * §3.3; Tech §6; PRD §10, 30 Dec, J24). `HandArt` renders it with the two nail
 * drawings as siblings after it.
 *
 * - Nothing is requested before the URL is read, so a shared link loads its own
 *   tone only and never shows Medium first. Without JS the `<noscript>` photo
 *   shows.
 * - `data-photo` says that a photo is loaded and decoded, and for which frame:
 *   "wide" or "tall". Only then, and only in that frame, it and the nails show
 *   (the `peer` styles in `HandArt`). A photo that fails shows no nails.
 * - A new tone goes on top and fades in over the old one, which stays until the
 *   fade ends (`app/globals.css`; with reduced motion it is covered at once).
 *   The last pick is always the one on top, also when it is a tone that was
 *   still below.
 */
export function HandPhoto() {
  const { look, ready } = useLook();
  const { tone } = look;
  /** Loaded tones, bottom to top; more than one only in a fade. */
  const [loaded, setLoaded] = useState<readonly string[]>([]);

  const drawn = [...loaded.filter((id) => id !== tone), tone];
  // A tone picked again while it is still below moves to the top.
  if (loaded.slice(0, -1).includes(tone)) setLoaded(drawn);

  return (
    <>
      <noscript>
        <Photo tone={tone} />
      </noscript>
      {ready &&
        drawn.map((id) => (
          <Photo
            key={id}
            tone={id}
            onLoaded={() => setLoaded((ids) => [...new Set([...ids, id])])}
            // It covers the ones below it, and the chosen tone is never below.
            // The chosen one does not ask the list: a pick overtakes a fade
            // that ended just before it, which can leave its tone out.
            onCovered={() =>
              setLoaded((ids) =>
                id === tone ? [id] : ids.slice(ids.indexOf(id)),
              )
            }
          />
        ))}
    </>
  );
}
