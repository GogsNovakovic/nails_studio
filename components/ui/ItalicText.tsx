/**
 * Renders a heading text with its one italic word (DS §4.2, brief §2 item 2):
 * the first match of `italic` in `text` is wrapped in `<em>`, which inherits
 * the heading's colour and switches to Bodoni Moda Italic. Content stores the
 * word as a separate field, so no component splits strings by hand.
 *
 * Throws when the word is not in the text, so a copy edit that drops it fails
 * the static build instead of shipping a heading without its accent.
 */
export function ItalicText({ text, italic }: { text: string; italic: string }) {
  const at = italic === "" ? -1 : text.indexOf(italic);
  if (at === -1) {
    throw new Error(`ItalicText: "${italic}" is not in "${text}"`);
  }
  return (
    <>
      {text.slice(0, at)}
      <em>{italic}</em>
      {text.slice(at + italic.length)}
    </>
  );
}
