import { createRoot, extend, type ReconcilerRoot } from "@react-three/fiber";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  Color,
  CustomToneMapping,
  DirectionalLight,
  Group,
  HalfFloatType,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  setConsoleFunction,
  ShaderChunk,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";

import type { LookIds } from "@/lib/look-url";

import { DISTANCE, FOV } from "./bottle-geometry";
import type { Tokens } from "./bottle-materials";
import { PolishBottleModel, startSpin } from "./PolishBottleModel";

/**
 * The live canvas of the 3D bottle (T4.4; F10.1, F10.3, F10.5, F10.6; Tech §6;
 * DS §3.1, §3.4; brief §7.3). `BottleStage` loads this module, and with it
 * three and React Three Fiber, only when Shade studio is near the viewport.
 *
 * - It uses R3F's `createRoot` with the five classes the scene needs. The
 *   `<Canvas>` component registers all of three and adds 58 KB gzip.
 * - Nothing draws unless something moves (`demand`), and nothing at all while
 *   the canvas is out of view (`never`), apart from the first frame.
 * - The shaders compile in the background before that first frame, then the
 *   canvas fades in over the CSS niche, which has the same two colours.
 * - A lost WebGL context gets a new canvas once the browser gives it back; if
 *   it does not within `RESTORE_MS`, the static image takes over (`onFail`).
 */
extend({ DirectionalLight, Group, Mesh, MeshBasicMaterial, PlaneGeometry });

/** Fiber 9 still makes a `THREE.Clock`, which three warns about on every page. */
setConsoleFunction((type, message, ...rest) => {
  if (!message.startsWith("THREE.Clock")) console[type](message, ...rest);
});

const RESTORE_MS = 3000;

/** Pixels per CSS px, at least and at most; fiber follows the screen's own. */
const DPR: [number, number] = [1, 1.75];

/** The niche and the ledge stand this far behind the bottle. */
const BACKDROP = 3;
/** DS §3.1: the ledge is the bottom 18% of the niche. */
const LEDGE = 0.18;

const FRAME = 2 * (DISTANCE + BACKDROP) * Math.tan((FOV / 2) * (Math.PI / 180));

/**
 * The studio around the bottle, as glowing panels baked into an environment
 * map (no HDR file): where they stand in degrees (0 is behind the camera),
 * their size, brightness and colour. DS §3.4: cream key from front left, cream
 * from both sides and behind, a low rose fill from below.
 */
const PANELS: readonly (readonly [
  azimuth: number,
  elevation: number,
  width: number,
  height: number,
  power: number,
  colour: "rim" | "fill",
])[] = [
  [-46, 14, 1, 5, 9, "rim"],
  [6, 5, 1.2, 8, 1, "rim"],
  [-98, 5, 1.6, 6, 1.3, "rim"],
  [98, 5, 1.6, 6, 1.3, "rim"],
  [-168, 5, 1.6, 6, 0.6, "rim"],
  [168, 5, 1.6, 6, 0.6, "rim"],
  [0, 88, 5, 2.4, 2.4, "rim"],
  [52, 8, 0.4, 4, 5, "rim"],
  [0, -65, 5, 2, 1.8, "fill"],
];

function studio(gl: WebGLRenderer, tokens: Tokens) {
  const room = new Scene();
  room.background = new Color(tokens.niche);
  for (const [azimuth, elevation, width, height, power, colour] of PANELS) {
    const panel = new Mesh(
      new PlaneGeometry(width, height),
      new MeshBasicMaterial({
        color: new Color(tokens[colour]).multiplyScalar(power),
      }),
    );
    const [a, e] = [azimuth, elevation].map((deg) => (deg * Math.PI) / 180);
    panel.position
      .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
      .multiplyScalar(5);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const generator = new PMREMGenerator(gl);
  const { texture } = generator.fromScene(room);
  generator.dispose();
  return texture;
}

const toneMappingChunk = ShaderChunk.tonemapping_pars_fragment;

/**
 * Colours below 70% stay exactly as they are, so the polish matches its hex;
 * brighter light rolls off to the rim token, never to pure white.
 */
function toneMapTo(token: string) {
  const top = `vec3(${new Color(token).toArray().join(", ")})`;
  ShaderChunk.tonemapping_pars_fragment = toneMappingChunk.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `vec3 CustomToneMapping( vec3 color ) {
      vec3 top = ${top};
      vec3 knee = 0.7 * top;
      return min(color, knee) + (top - knee) * (1.0 - exp((knee - max(color, knee)) / (top - knee)));
    }`,
  );
}

function readTokens(element: Element): Tokens {
  const css = getComputedStyle(element);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return {
    niche: read("--niche"),
    ledge: read("--ledge"),
    rim: read("--bottle-rim"),
    fill: read("--bottle-fill"),
    cap: read("--bottle-cap"),
    shadow: read("--bottle-shadow"),
  };
}

/**
 * Compiles every shader without blocking the page. What the glass refracts is
 * drawn into a linear half-float buffer first, which takes its own shaders.
 */
async function warmUp(
  gl: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera,
) {
  const { toneMapping } = gl;
  const buffer = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  gl.toneMapping = NoToneMapping;
  gl.setRenderTarget(buffer);
  const refracted = gl.compileAsync(scene, camera);
  gl.setRenderTarget(null);
  gl.toneMapping = toneMapping;
  await refracted;
  await gl.compileAsync(scene, camera);
  buffer.dispose();
}

export type PolishBottleSceneProps = {
  look: LookIds;
  /** Whether the bottle is on screen: from its first frame to a lost context. */
  onLive: (live: boolean) => void;
  /** No WebGL, or a context that did not come back. */
  onFail: () => void;
};

type Stage = {
  root: ReconcilerRoot<HTMLCanvasElement>;
  tokens: Tokens;
};

export function PolishBottleScene({
  look,
  onLive,
  onFail,
}: PolishBottleSceneProps) {
  const host = useRef<HTMLSpanElement>(null);
  const stage = useRef<Stage>(null);
  const [attempt, setAttempt] = useState(0);
  const [shown, setShown] = useState(false);

  /** Puts the scene, with the current look, on `stage`. */
  const draw = useEffectEvent(({ root, tokens }: Stage) =>
    root.render(
      <>
        <directionalLight
          position={[-2.2, 2.2, 5]}
          intensity={2.6}
          color={tokens.rim}
        />
        <mesh position-z={-BACKDROP} scale={FRAME * 1.02}>
          <planeGeometry />
          <meshBasicMaterial color={tokens.niche} toneMapped={false} />
        </mesh>
        <mesh
          position={[0, FRAME * (LEDGE - 1), 0.001 - BACKDROP]}
          scale={FRAME}
        >
          <planeGeometry />
          <meshBasicMaterial color={tokens.ledge} toneMapped={false} />
        </mesh>
        <PolishBottleModel look={look} tokens={tokens} />
      </>,
    ),
  );
  const live = useEffectEvent((on: boolean) => {
    setShown(on);
    onLive(on);
  });
  const fail = useEffectEvent(() => onFail());

  useEffect(() => {
    const box = host.current!;
    const tokens = readTokens(box);
    const canvas = document.createElement("canvas");
    canvas.className =
      "block cursor-grab touch-pan-y touch-pinch-zoom select-none data-dragging:cursor-grabbing";
    box.append(canvas);

    const root = createRoot(canvas);
    const camera = new PerspectiveCamera(FOV, 1, 1, 20);
    camera.position.z = DISTANCE;

    let over = false;
    let rescue: number | undefined;
    let view: IntersectionObserver | undefined;
    let resize: ResizeObserver | undefined;

    async function start() {
      await root.configure({
        camera,
        dpr: DPR,
        frameloop: "never",
        gl: { powerPreference: "default" },
        size: {
          width: box.clientWidth,
          height: box.clientHeight,
          top: 0,
          left: 0,
        },
      });
      if (over) return;
      stage.current = { root, tokens };
      const { getState } = draw(stage.current);
      const { gl, scene, advance } = getState();
      toneMapTo(tokens.rim);
      gl.toneMapping = CustomToneMapping;
      scene.environment = studio(gl, tokens);
      await warmUp(gl, scene, camera);
      // Lost on the way: `onLost` and `onRestored` take it from here.
      if (over || gl.getContext().isContextLost()) return;
      advance(performance.now());
      live(true);

      view = new IntersectionObserver((entries) => {
        const visible = entries.at(-1)!.isIntersecting;
        if (visible) startSpin();
        getState().setFrameloop(visible ? "demand" : "never");
      });
      view.observe(canvas);
      resize = new ResizeObserver(() => {
        const { setDpr, setSize } = getState();
        setDpr(DPR);
        setSize(box.clientWidth, box.clientHeight);
        // Sizing a canvas empties it: draw again before the browser paints.
        if (getState().frameloop === "demand") advance(performance.now());
      });
      resize.observe(box);
    }

    function onLost() {
      live(false);
      rescue = window.setTimeout(fail, RESTORE_MS);
    }
    function onRestored() {
      setAttempt((n) => n + 1);
    }
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    start().catch(() => {
      if (!over) fail();
    });

    return () => {
      over = true;
      clearTimeout(rescue);
      view?.disconnect();
      resize?.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      stage.current = null;
      // Frees every geometry, material and texture, then the context itself.
      root.unmount();
      canvas.remove();
    };
  }, [attempt]);

  useEffect(() => {
    if (stage.current) draw(stage.current);
  }, [look.shade, look.finish]);

  return (
    <span
      ref={host}
      aria-hidden="true"
      className={[
        "absolute inset-0 transition-opacity duration-(--duration-reveal) ease-out",
        "[--bottle-cap:var(--color-cap-400)] [--bottle-fill:var(--color-rose-300)]",
        "[--bottle-rim:var(--color-cream-100)] [--bottle-shadow:var(--color-plum-950)]",
        shown ? "" : "opacity-0",
      ].join(" ")}
    />
  );
}
