"use client";

import type { ReactNode } from "react";

import type { PickKey } from "@/lib/look-url";

import { useLook } from "./ShadeProvider";

/**
 * One option of a Shade studio picker (F10.4; DS §7.8 to §7.10): a real
 * `<button aria-pressed>` around server-rendered content. The four pickers
 * share it; their styles come from `aria-pressed` alone, through
 * `aria-pressed:` on the button and `group-aria-pressed:` on its content.
 *
 * Motion and test hook: `data-look-option`, the id of the option.
 */
type LookButtonProps = {
  group: PickKey;
  value: string;
  className?: string;
  children: ReactNode;
};

export function LookButton({
  group,
  value,
  className,
  children,
}: LookButtonProps) {
  const { look, pick } = useLook();
  return (
    <button
      type="button"
      aria-pressed={look[group] === value}
      data-look-option={value}
      onClick={() => pick(group, value)}
      className={className}
    >
      {children}
    </button>
  );
}

/** The label of a group's selected option, as plain text. */
export function SelectedLabel({ group }: { group: PickKey }) {
  const { look, options } = useLook();
  return options[group].find(({ id }) => id === look[group])!.label;
}
