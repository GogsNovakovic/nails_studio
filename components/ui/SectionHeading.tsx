import type { ItalicText as ItalicCopy } from "@/content/copy";

import { Eyebrow } from "./Eyebrow";
import { ItalicText } from "./ItalicText";

type SectionHeadingProps = {
  /** Id of the `<h2>`, for the section's `aria-labelledby`. */
  titleId: string;
  /** Two-digit section number (`sections` in `content/copy.ts`). */
  number: string;
  eyebrow: string;
  heading: ItalicCopy;
  intro?: string;
  className?: string;
};

/**
 * Heading block of a page section (brief §4): eyebrow line, H2 with its one
 * italic word (DS §4.2), optional intro in Lead. Spacing (PRD §10, 20 Dec,
 * G5): eyebrow to H2 16 px, H2 to intro 24 px. Below 768 px the H2 and intro
 * sit beside the 28 px hanging number column, 12 px after it (DS §5.2).
 * Measures: H2 22ch, intro 46ch (DS §4.1 rule 5). With enlarged text a word
 * wider than the whole line breaks instead of widening the page (J1).
 */
export function SectionHeading({
  titleId,
  number,
  eyebrow,
  heading,
  intro,
  className,
}: SectionHeadingProps) {
  return (
    <div className={["wrap-anywhere", className].filter(Boolean).join(" ")}>
      <Eyebrow number={number} label={eyebrow} />
      <div className="max-md:pl-(--hang)">
        <h2
          id={titleId}
          className="mt-4 max-w-[22ch] font-display text-h2 text-balance"
        >
          <ItalicText text={heading.text} italic={heading.italic} />
        </h2>
        {intro === undefined ? null : (
          <p className="mt-6 max-w-[46ch] text-lead text-pretty">{intro}</p>
        )}
      </div>
    </div>
  );
}
