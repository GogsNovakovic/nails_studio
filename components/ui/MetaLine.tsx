import { Fragment } from "react";

import { splitMeta } from "@/lib/fill";

type MetaLineProps = {
  /** A filled meta line (`services.meta`, `visit.status.*`, `shadeStudio.summary`). */
  text: string;
  id?: string;
  className?: string;
};

/**
 * A meta line whose " · " separators are visual only (brief §2 item 5): each
 * dot is `aria-hidden` and followed by a visually hidden comma, so a screen
 * reader hears "From €15, 20 min to 90 min" instead of "dot". The text is
 * split by `splitMeta` (lib/fill.ts); the markup lives here because `lib/`
 * is not scanned by Tailwind.
 */
export function MetaLine({ text, id, className }: MetaLineProps) {
  return (
    <span id={id} className={className}>
      {splitMeta(text).map((segment, index) => (
        <Fragment key={index}>
          {index > 0 ? (
            <>
              <span aria-hidden="true"> ·</span>
              <span className="sr-only">,</span>{" "}
            </>
          ) : null}
          {segment}
        </Fragment>
      ))}
    </span>
  );
}
