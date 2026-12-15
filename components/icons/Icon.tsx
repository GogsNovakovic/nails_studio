import type { CSSProperties, ReactNode } from "react";

/**
 * Shared base for the hand-drawn icon set (AGENTS "SVG icons", Tech §5, DS §8.1).
 *
 * No "use client" and no hooks: the icons render as static markup from Server
 * Components and can also be imported by a client component (they then ship in
 * that component's chunk, so import them by file path, never through a barrel).
 *
 * Size: set the custom property `--icon` on the icon or an ancestor to a unitless
 * number, the size in CSS px (32, never 32px: a unit breaks the calc below), for
 * example with a Tailwind arbitrary property and breakpoint variants. Never use
 * `size-*`: width, height and stroke width all come from `--icon`, so the line stays
 * 1.25 px at every size without `vector-effect` (which breaks `pathLength` draw-on).
 *
 * One stroke per path: every `IconPath` is a single subpath (one M). Browsers restart
 * the dash pattern at each subpath, so only then does `stroke-dashoffset` 0.5 draw
 * exactly half a path, and the per-path stagger follows the pen order (document order).
 *
 * Rest state: every icon is fully drawn, in the static HTML, for no-JS and reduced
 * motion. Contract for T4.1: the hidden draw-on state (dasharray and dashoffset) goes
 * only on a class that DrawOnView adds after hydration, inside
 * `@media (prefers-reduced-motion: no-preference)`. Never key it on `data-animated`:
 * that attribute is already in the static HTML, so it would hide icons without JS.
 * Transform lengths on the `data-part` groups are viewBox units (1 unit = --icon/48 px).
 */

export type IconProps = {
  className?: string;
  /** Opt in to T4.1 draw-on and the hover micro-motion. Defaults to true. */
  animated?: boolean;
};

/** The line width in px at any size: 1.25 px = 60 / 48 viewBox units. */
const sizeStyle: CSSProperties = {
  width: "calc(var(--icon, 24) * 1px)",
  height: "calc(var(--icon, 24) * 1px)",
  strokeWidth: "calc(60px / var(--icon, 24))",
};

type IconBaseProps = IconProps & {
  /** Lower-case icon name, rendered as `data-icon` for T4.1, the preview and tests. */
  name: string;
  /** Optional pose, rendered as `data-variant` (PolishBottle "tipped"). */
  variant?: string;
  children: ReactNode;
};

export function IconBase({
  name,
  variant,
  className,
  animated = true,
  children,
}: IconBaseProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={sizeStyle}
      data-icon={name}
      data-variant={variant}
      data-animated={animated ? "" : undefined}
    >
      {children}
    </svg>
  );
}

type IconPathProps = {
  d: string;
  style?: CSSProperties;
};

/** Every stroke is a `<path>` with `pathLength="1"`, so draw-on is `stroke-dashoffset` 1 → 0. */
export function IconPath({ d, style }: IconPathProps) {
  return <path d={d} pathLength={1} style={style} />;
}

type IconPartProps = {
  /** Moving part for T4.1, rendered as `data-part`. */
  name: string;
  /** Pivot in viewBox units (0 to 48), independent of the rendered size. */
  origin: readonly [number, number];
  /** Hidden at rest (presentation attribute, so any T4.1 CSS rule overrides it). */
  hidden?: boolean;
  children: ReactNode;
};

/** A `<g>` that only sets its pivot. It never carries a transform at rest. */
export function IconPart({ name, origin, hidden, children }: IconPartProps) {
  return (
    <g
      data-part={name}
      opacity={hidden ? 0 : undefined}
      style={{
        transformBox: "view-box",
        transformOrigin: `${origin[0]}px ${origin[1]}px`,
      }}
    >
      {children}
    </g>
  );
}
