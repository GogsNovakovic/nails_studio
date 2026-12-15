/**
 * Fictional sample reviews: brief §5.6, PRD §6 item 10.
 * Disclosed in the section (`copy.reviews.disclosure`) and in the footer note.
 * Quotes are stored without quote marks; the component adds the hanging mark.
 * `service` names match the price list (brief §5.6).
 */

export type TestimonialId = "featured" | "lashes" | "feet" | "brows";

export type Testimonial = {
  readonly id: TestimonialId;
  readonly quote: string;
  /** First name and last initial. */
  readonly name: string;
  readonly service: string;
};

export const testimonials = [
  {
    id: "featured",
    quote:
      "I came in with bitten nails a week before my sister's wedding. The French tip was still perfect in every photo.",
    name: "Aoife M.",
    service: "BIAB with French Tip",
  },
  {
    id: "lashes",
    quote:
      "Lying back with my eyes shut for the whole appointment. I nearly fell asleep, and I haven't touched a mascara wand since.",
    name: "Niamh D.",
    service: "Russian Volume (10D)",
  },
  {
    id: "feet",
    quote:
      "My wife booked it for my birthday as a joke. I've rung to book the next one myself.",
    name: "Declan R.",
    service: "Men's Deluxe Spa Pedicure",
  },
  {
    id: "brows",
    quote:
      "Brow wax and tint on my lunch break, and back at my desk with time to spare.",
    name: "Siobhán K.",
    service: "Eyebrow Wax and Eyebrow Tint",
  },
] as const satisfies readonly Testimonial[];
