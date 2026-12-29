import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * Button-styled link (DS §7.1, §7.2). Every Call on the site is a `tel:` link,
 * so T1.5 needs only the link form; a `<button>` variant comes with the first
 * task that needs one.
 *
 * - primary: accent fill, on-accent label (DS §7.1).
 * - secondary: 1 px border-strong outline, fg label; the v1.7 roles
 *   `secondary-hover` on hover and `secondary-pressed` when pressed, blush-100
 *   and blush-300 (DS §7.2). No labelled button sits on plum (DS §7.3).
 * - responsive: secondary below 768 px, primary from 768 px, one link (J14).
 *   The two looks sit in ranges that never overlap, so neither overrides the
 *   other.
 * - standard: 48 px tall, 24 px padding; compact: 44 px tall, 20 px padding.
 *   A label with no room (enlarged text, J1) wraps and the button grows.
 * - icon: an optional 20 px icon left of the label, 8 px gap; pass it sized,
 *   for example `<Phone className="[--icon:20]" />`.
 *
 * Focus uses the global outline (DS §7.12). Hover applies under
 * `(hover: hover)` only (Tailwind 4 default). The pressed scale takes 120 ms,
 * set on `data-button` in `app/globals.css`.
 */

type ButtonLinkProps = Omit<ComponentPropsWithoutRef<"a">, "className"> & {
  href: string;
  variant?: keyof typeof VARIANTS;
  size?: "standard" | "compact";
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

const BASE =
  "inline-flex shrink-0 items-center justify-center max-w-full gap-2 rounded-xs py-2 text-center text-button active:scale-98";

const SIZES = {
  standard: "min-h-12 px-6",
  compact: "min-h-11 px-5",
} as const;

const VARIANTS = {
  primary:
    "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed",
  secondary:
    "border border-border-strong text-fg hover:bg-secondary-hover active:bg-secondary-pressed",
  responsive: [
    "max-md:border max-md:border-border-strong max-md:text-fg",
    "max-md:hover:bg-secondary-hover max-md:active:bg-secondary-pressed",
    "md:bg-accent md:text-on-accent md:hover:bg-accent-hover md:active:bg-accent-pressed",
  ].join(" "),
} as const;

export function ButtonLink({
  href,
  variant = "primary",
  size = "standard",
  icon,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a
      {...rest}
      href={href}
      data-button={variant}
      className={[BASE, SIZES[size], VARIANTS[variant], className]
        .filter(Boolean)
        .join(" ")}
    >
      {icon}
      <span>{children}</span>
    </a>
  );
}
