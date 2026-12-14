/**
 * FAQ and aftercare: brief §5.5, verbatim (F13; 8 questions).
 * Prices, times and percentages are tokens filled by `lib/fill.ts`.
 * The `FAQPage` JSON-LD uses these with tokens resolved (brief §5.9).
 */

export type FaqId =
  | "biab-gel-acrylic"
  | "manicure-lasts"
  | "remove-gel"
  | "lash-care"
  | "book"
  | "mens-pedicure"
  | "lash-time"
  | "bundle";

export type FaqItem = {
  readonly id: FaqId;
  readonly question: string;
  readonly answer: string;
};

export const faqs = [
  {
    id: "biab-gel-acrylic",
    question: "BIAB, gel or acrylic: which is right for me?",
    answer:
      "BIAB is a builder gel brushed over your own nails, so it suits short or soft nails you want to grow. A BIAB Full Set is {price:nails.biab-full-set} and takes {time:nails.biab-full-set}. Shellac is a thin gel colour on your natural nail, from {price:nails.shellac-polish}. Acrylic adds length and a sharper shape like coffin or square, from {price:nails.acrylic-full-set-normal} for a full set. Not sure? Describe your nails when you ring and we'll suggest one.",
  },
  {
    id: "manicure-lasts",
    question: "How long does a manicure last?",
    answer:
      "Regular polish usually looks fresh for about a week. Shellac and BIAB usually last two to three weeks, depending on how hard your hands work. A drop of cuticle oil each evening helps either way.",
  },
  {
    id: "remove-gel",
    question: "How do I remove gel at home without damage?",
    answer:
      "Never peel or pick it off, because the gel lifts a layer of your nail with it. File the shine off the top coat, soak a cotton pad in acetone for each nail, wrap it in foil and wait 10 to 15 minutes. The gel should then lift with a gentle push from an orange stick; if it doesn't, soak again rather than scrape. Finish with hand cream. Or leave it to us: Gel / Acrylic Removal is {price:nails.removal} and takes {time:nails.removal}.",
  },
  {
    id: "lash-care",
    question: "How should I care for lash extensions?",
    answer:
      "Keep them dry for the first 24 hours. After that, wash them daily with water and an oil-free cleanser, then brush them through with a clean spoolie. Skip oil-based make-up remover and mascara, and try not to sleep face down. Don't pull at loose lashes; they shed along with your natural ones.",
  },
  {
    id: "book",
    question: "Do I need to book?",
    answer:
      "Yes, please ring first. Every appointment is booked by phone so your treatment gets its full time, from {time:waxing.lip-wax} for a lip wax to {time:lashes.mega-20d} for Mega Volume lashes.",
  },
  {
    id: "mens-pedicure",
    question: "Do you do men's pedicures?",
    answer:
      "Yes. The Men's Deluxe Spa Pedicure is {price:feet.mens-deluxe-spa-pedicure} and takes {time:feet.mens-deluxe-spa-pedicure}. Every other pedicure on the Feet menu is open to everyone too, from a {price:feet.file-polish} file and polish.",
  },
  {
    // "either Russian Volume set" uses the 10D token because 10D and 14D take
    // the same time (PRD §2.1). If those times ever differ, name both (brief §8).
    id: "lash-time",
    question: "How long will my lash appointment take?",
    answer:
      "Classic Lashes take {time:lashes.classic}, Volume Lashes (6D) {time:lashes.volume-6d}, either Russian Volume set {time:lashes.russian-10d}, and Mega Volume (20D) {time:lashes.mega-20d}. You lie back with your eyes closed the whole time, so there's no need to bring anything to read.",
  },
  {
    id: "bundle",
    question: "When does the bundle discount apply?",
    answer:
      "Book nails with feet for {offer:nails-feet}% off, nails with lashes for {offer:nails-lashes}% off, or all three for {offer:all-three}% off. Feet and lashes together have no discount on their own. Mention the bundle when you ring; the discount comes off in the salon when you pay.",
  },
] as const satisfies readonly FaqItem[];
