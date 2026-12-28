import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group } from "three";

import type { LookIds } from "@/lib/look-url";

import {
  capRings,
  glassRings,
  HEIGHT,
  LIFT,
  loft,
  polishRings,
  REST,
  shadowDisc,
} from "./bottle-geometry";
import {
  capMaterial,
  glassMaterial,
  innerGlassMaterial,
  paintOf,
  polishMaterial,
  shadowMaterial,
  type Paint,
  type Tokens,
} from "./bottle-materials";

/** `--duration-swatch`: the new colour is on well inside 500 ms (F10.1). */
const PAINT_MS = 400;

/** How far a drag can tip the bottle: from eye level to a little from above. */
const TILT = { min: 0.02, max: 0.36 };
/** A drag across the whole niche is half a turn. */
const TURN_PER_WIDTH = Math.PI;
/** The bottle follows the finger with this lag, so a quick drag stays smooth. */
const FOLLOW_MS = 70;

/**
 * The automatic turn (N3; brief §7.3): a quarter turn within 5 s, once per
 * page view, so its start lives outside the component. The body is square:
 * the turn begins and ends on the same picture.
 */
const SPIN_MS = 4500;
const SPIN_ANGLE = Math.PI / 2;
let spinStart: number | undefined;
let spinDone = false;

/** Starts the turn when the bottle first comes into view; later calls do nothing. */
export function startSpin() {
  spinStart ??= performance.now();
}

/** Slow at both ends. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** What is left of the automatic turn. */
function spinOffset(now: number) {
  if (spinDone || spinStart === undefined) return 0;
  const t = (now - spinStart) / SPIN_MS;
  if (t >= 1) spinDone = true;
  return t < 1 ? SPIN_ANGLE * (ease(Math.max(t, 0)) - 1) : 0;
}

type PolishBottleModelProps = {
  look: LookIds;
  tokens: Tokens;
};

export function PolishBottleModel({ look, tokens }: PolishBottleModelProps) {
  const canvas = useThree(({ gl }) => gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const bottle = useRef<Group>(null);

  const parts = useMemo(() => {
    const polish = polishMaterial(tokens);
    return {
      shadow: { geometry: shadowDisc(), material: shadowMaterial(tokens) },
      polish: { geometry: loft(polishRings), ...polish },
      glass: {
        geometry: loft(glassRings),
        ...glassMaterial(tokens, polish.catEye),
      },
      inner: innerGlassMaterial(tokens, polish.material.color),
      cap: { geometry: loft(capRings), material: capMaterial(tokens) },
    };
  }, [tokens]);

  /** The paint on the bottle now, and the one it is changing to. */
  const paint = useRef<{ now: Paint; from: Paint; to: Paint; start: number }>(
    null,
  );
  const { shade, finish } = look;
  useEffect(() => {
    const to = paintOf({ shade, finish });
    const now = paint.current?.now ?? to;
    paint.current = { now, from: now, to, start: performance.now() };
    parts.polish.paint(now);
    invalidate();
  }, [shade, finish, parts, invalidate]);

  /** Where the drag wants the bottle, and where it is. */
  const turn = useRef({ yaw: 0, tilt: 0, atYaw: 0, atTilt: 0, last: 0 });
  useEffect(() => {
    const state = turn.current;
    let pointer: number | undefined;
    let turning = false;
    let [x, y] = [0, 0];

    function onDown(event: PointerEvent) {
      if (pointer !== undefined || event.button !== 0) return;
      pointer = event.pointerId;
      turning = event.pointerType !== "touch";
      [x, y] = [event.clientX, event.clientY];
      canvas.setPointerCapture(pointer);
      canvas.dataset.dragging = "";
    }
    function onMove(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      const [dx, dy] = [event.clientX - x, event.clientY - y];
      // A finger only turns the bottle, sideways: up and down is the page's
      // scroll, whose first move still arrives here.
      turning ||= Math.abs(dx) > Math.abs(dy);
      if (!turning) return;
      if (!spinDone) {
        // The visitor takes over: the automatic turn ends where it is.
        state.yaw += spinOffset(performance.now());
        state.atYaw = state.yaw;
        spinDone = true;
      }
      const { width } = canvas.getBoundingClientRect();
      const scale = TURN_PER_WIDTH / width;
      state.yaw += dx * scale;
      if (event.pointerType !== "touch") {
        state.tilt = Math.min(
          TILT.max - REST.tilt,
          Math.max(TILT.min - REST.tilt, state.tilt + (dy * scale) / 4),
        );
      }
      [x, y] = [event.clientX, event.clientY];
      invalidate();
    }
    function onEnd(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      delete canvas.dataset.dragging;
    }

    const listeners = {
      pointerdown: onDown,
      pointermove: onMove,
      pointerup: onEnd,
      pointercancel: onEnd,
    };
    const each = Object.entries(listeners) as [
      keyof typeof listeners,
      (event: PointerEvent) => void,
    ][];
    each.forEach(([type, fn]) => canvas.addEventListener(type, fn));
    return () =>
      each.forEach(([type, fn]) => canvas.removeEventListener(type, fn));
  }, [canvas, invalidate]);

  /** Runs once per drawn frame and asks for the next only while things move. */
  useFrame(({ gl, viewport }) => {
    // Strong refraction at the corners enlarges what is behind the glass, so
    // that picture is drawn finer than the canvas: 2.5 pixels per CSS px. The
    // ratio changes with browser zoom and from one screen to another.
    gl.transmissionResolutionScale = 2.5 / viewport.dpr;

    const now = performance.now();
    let moving = false;

    const change = paint.current;
    if (change && change.now !== change.to) {
      const t = Math.min(1, (now - change.start) / PAINT_MS);
      const mix = ease(t);
      change.now =
        t < 1
          ? change.to.map(
              (to, i) => change.from[i] + (to - change.from[i]) * mix,
            )
          : change.to;
      parts.polish.paint(change.now);
      moving ||= t < 1;
    }

    const state = turn.current;
    const follow = 1 - Math.exp((state.last - now) / FOLLOW_MS);
    state.last = now;
    for (const [at, to] of [
      ["atYaw", "yaw"],
      ["atTilt", "tilt"],
    ] as const) {
      const gap = state[to] - state[at];
      const near = Math.abs(gap) < 0.001;
      state[at] = near ? state[to] : state[at] + gap * follow;
      moving ||= !near;
    }

    const spin = spinOffset(now);
    moving ||= !spinDone && spinStart !== undefined;
    const yaw = REST.yaw + state.atYaw + spin;
    const tilt = REST.tilt + state.atTilt;
    bottle.current?.rotation.set(tilt, yaw, 0);
    parts.glass.follow(yaw, tilt, viewport.height / canvas.height);
    if (moving) invalidate();
  });

  // All parts are opaque to three, so the glass refracts every one of them;
  // `renderOrder` puts the two blended ones after what they blend with.
  return (
    <group ref={bottle} position-y={LIFT}>
      <group position-y={-HEIGHT / 2}>
        <mesh {...parts.shadow} renderOrder={1} />
        <mesh
          geometry={parts.polish.geometry}
          material={parts.polish.material}
          renderOrder={2}
        />
        <mesh
          geometry={parts.glass.geometry}
          material={parts.inner}
          renderOrder={3}
        />
        <mesh {...parts.cap} />
        <mesh geometry={parts.glass.geometry} material={parts.glass.material} />
      </group>
    </group>
  );
}
