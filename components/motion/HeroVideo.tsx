"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * The hero video and its pause/play button (F12.1 to F12.3; brief §4.2; DS
 * §7.5, §9; Tech §7; PRD §10, 28 Dec, J20), over the poster `<picture>` of the
 * Server Component `Hero`. It imports only React; labels, icons and the media
 * query arrive as props.
 *
 * - The static HTML holds only the empty wrapper, so the poster stays the LCP
 *   element. Nothing downloads before `play()`: `preload` is "none", and with
 *   reduced motion or save-data there is no `<video>` at all.
 * - The button comes when the video first plays or the browser refuses to
 *   start it (`ready`): only then is there something to control. It stays, and
 *   keeps its focus, while a turned phone changes the file, and goes when no
 *   source can be loaded.
 * - The video is transparent until its first frame plays (`started`), so one
 *   that was refused or cannot load leaves the poster on show.
 * - `playing` is what the button says and what the visitor wants. A press sets
 *   it at once, never an event that may not come: pausing a paused video fires
 *   none. The video itself plays only while the hero is on screen as well; that
 *   pause is not the visitor's, so the button keeps its label.
 * - Turning a phone, or switching reduced motion on or off, chooses again.
 */
type HeroVideoProps = {
  /** Where the mobile file plays: the media query of the mobile poster. */
  mobileMedia: string;
  /** The same crop as the poster's. */
  videoClassName: string;
  buttonClassName: string;
  pauseLabel: string;
  playLabel: string;
  pauseIcon: ReactNode;
  playIcon: ReactNode;
};

type Playback = {
  file?: "mobile" | "desktop";
  ready?: boolean;
  started?: boolean;
  playing: boolean;
};

type Device = Navigator & {
  readonly connection?: { readonly saveData?: boolean };
};

export function HeroVideo({
  mobileMedia,
  videoClassName,
  buttonClassName,
  pauseLabel,
  playLabel,
  pauseIcon,
  playIcon,
}: HeroVideoProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [{ file, ready, started, playing }, setPlayback] = useState<Playback>({
    playing: true,
  });

  const update = useCallback(
    (change: Partial<Playback>) =>
      setPlayback((last) => ({ ...last, ...change })),
    [],
  );
  const play = useCallback(
    () =>
      video.current!.play().catch(({ name }) => {
        // Not when a pause or a missing file cut the start short.
        if (name === "NotAllowedError") update({ ready: true, playing: false });
      }),
    [update],
  );

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion:reduce)");
    const mobile = matchMedia(mobileMedia);

    function choose() {
      const next =
        still.matches || (navigator as Device).connection?.saveData
          ? undefined
          : mobile.matches
            ? "mobile"
            : "desktop";
      setPlayback((last) =>
        last.file === next ? last : { ...last, file: next, started: false },
      );
    }

    const observer = new IntersectionObserver(([entry]) => {
      choose();
      setVisible(entry.isIntersecting);
    });
    observer.observe(root.current!);
    still.addEventListener("change", choose);
    mobile.addEventListener("change", choose);
    return () => {
      observer.disconnect();
      still.removeEventListener("change", choose);
      mobile.removeEventListener("change", choose);
    };
  }, [mobileMedia]);

  useEffect(() => {
    if (!file) return;
    if (!visible || !playing) video.current!.pause();
    else if (video.current!.paused) play();
  }, [file, visible, playing, play]);

  return (
    <div ref={root} data-hero-video="" className="absolute inset-0">
      {file && (
        <video
          key={file}
          ref={video}
          aria-hidden="true"
          muted
          loop
          playsInline
          preload="none"
          // Both events come late: a second press may have changed it again.
          onPlaying={({ currentTarget }) => {
            if (!currentTarget.paused) {
              update({ ready: true, started: true, playing: true });
            }
          }}
          onPause={({ currentTarget }) => {
            if (visible && currentTarget.paused) update({ playing: false });
          }}
          // React passes on the sources' errors; after the first comes the MP4.
          onError={({ target, currentTarget }) => {
            if (target !== currentTarget.firstChild) {
              update({ file: undefined, ready: false });
            }
          }}
          className={[
            videoClassName,
            "transition-opacity duration-(--duration-video) ease-in-out",
            started ? "" : "opacity-0",
          ].join(" ")}
        >
          <source src={`/video/hero-${file}.webm`} type="video/webm" />
          <source src={`/video/hero-${file}.mp4`} type="video/mp4" />
        </video>
      )}
      {file && ready && (
        <button
          type="button"
          aria-label={playing ? pauseLabel : playLabel}
          onClick={() => {
            update({ playing: !playing });
            // In the press itself, so the browser takes it for the visitor's.
            if (!playing && visible) play();
          }}
          className={buttonClassName}
        >
          <span className="grid size-[40px] place-items-center rounded-full bg-page group-hover:bg-secondary-hover group-active:scale-94">
            {playing ? pauseIcon : playIcon}
          </span>
        </button>
      )}
    </div>
  );
}
