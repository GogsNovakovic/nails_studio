/**
 * Eyebrow line of a section heading block (brief §4, DS §4.3, §5.2, §6):
 * the section number (Meta), a drawn 24 px rule and the label (Eyebrow), in
 * `--color-fg-muted`, 12 px apart (PRD §10, 20 Dec, G5).
 *
 * Below 768 px the number sits in the 28 px hanging number column and the
 * rule starts 12 px after it (DS §5.2); from 768 px it is inline. The number
 * and the rule are decorative (`aria-hidden`); the label is read.
 */
export function Eyebrow({
  number,
  label,
}: {
  /** Two-digit section number from `content/copy.ts` `sections`. */
  number: string;
  label: string;
}) {
  return (
    <p className="flex items-center text-fg-muted">
      <span
        aria-hidden="true"
        className="mr-3 shrink-0 text-meta uppercase lining-nums tabular-nums max-md:w-7"
      >
        {number}
      </span>
      <span aria-hidden="true" className="mr-3 h-px w-6 shrink-0 bg-fg-muted" />
      <span className="text-eyebrow uppercase">{label}</span>
    </p>
  );
}
