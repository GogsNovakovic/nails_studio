"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

import { useLook } from "@/components/shade/ShadeProvider";

import type { PolishBottleSceneProps } from "./PolishBottleScene";

/**
 * The bottle's niche (T4.4; F10.5, F10.6; Tech §6; PRD §10, 24 Dec, J6 and
 * 28 Dec, J19): decides between the live 3D bottle and its static image.
 *
 * This is the only part of the bottle in the page's first JavaScript, so it
 * stays small: `PolishBottleScene`, and with it three, loads on demand.
 *
 * - Until Shade studio is within 200 px of the viewport, and without JS, only
 *   the empty CSS niche shows; it stays under the canvas and the image.
 * - The image is for reduced motion (also when it is switched on later), no
 *   WebGL 2 or no graphics card behind it (`hasGpu`), a context that did not
 *   come back, a failed download, 2 GB of memory or less, and save-data. Its
 *   alt names the shade; the canvas is `aria-hidden`.
 * - The drag hint shows only next to a live canvas.
 */
type BottleStageProps = {
  /** `{shade}` stands for the shade's name. */
  alt: string;
  hint: string;
  className: string;
  hintClassName: string;
  /** The ledge. */
  children: ReactNode;
};

type Device = Navigator & {
  readonly deviceMemory?: number;
  readonly connection?: { readonly saveData?: boolean };
};

/**
 * WebGL 2 on a graphics card. Without one the browser draws on the processor,
 * and the glass then stalls the whole page for seconds, scrolling included.
 */
function hasGpu() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const card = gl.getParameter(
    debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
  );
  // Browsers allow only a few contexts at a time.
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic/i.test(card);
}

export function BottleStage({
  alt,
  hint,
  className,
  hintClassName,
  children,
}: BottleStageProps) {
  const { look, options } = useLook();
  const niche = useRef<HTMLDivElement>(null);
  /** Nothing yet, the live scene, or `null` for the image. */
  const [Scene, setScene] =
    useState<ComponentType<PolishBottleSceneProps> | null>();
  const [live, setLive] = useState(false);

  function showImage() {
    setScene(null);
    setLive(false);
  }

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion:reduce)");
    const { deviceMemory, connection } = navigator as Device;
    function choose() {
      if (
        still.matches ||
        deviceMemory! <= 2 ||
        connection?.saveData ||
        !hasGpu()
      ) {
        showImage();
      } else {
        import("./PolishBottleScene").then(({ PolishBottleScene }) => {
          if (!still.matches) setScene(() => PolishBottleScene);
        }, showImage);
      }
    }
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          near.disconnect();
          choose();
          still.addEventListener("change", choose);
        }
      },
      { rootMargin: "200px" },
    );
    near.observe(niche.current!.closest("section")!);
    return () => {
      near.disconnect();
      still.removeEventListener("change", choose);
    };
  }, []);

  return (
    <>
      <div ref={niche} data-bottle-niche="" className={className}>
        {children}
        {Scene ? (
          <Scene look={look} onLive={setLive} onFail={showImage} />
        ) : Scene === null ? (
          // eslint-disable-next-line @next/next/no-img-element -- one size, one format, loaded only when needed
          <img
            src={`/images/bottle-${look.shade}-640.avif`}
            alt={alt.replace(
              "{shade}",
              options.shade.find(({ id }) => id === look.shade)!.label,
            )}
            width={640}
            height={800}
            className="absolute inset-0 size-full"
          />
        ) : null}
      </div>
      <div aria-hidden="true" data-drag-hint="" className={hintClassName}>
        {live ? hint : null}
      </div>
    </>
  );
}
