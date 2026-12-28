/**
 * All other site copy: brief §5.8, verbatim. Keys mirror the brief
 * (`copy.hero.lead` is brief key `hero.lead`).
 *
 * - No price, time, percentage or phone number is typed into a sentence; copy
 *   uses tokens (`{price:id}`, `{time:id}`, `{offer:id}`, `{phone}`) and runtime
 *   tokens (`{day}`, `{n}`, `{year}`, …) that `lib/fill.ts` fills (brief §2).
 * - Only real lists (nav items, toggles, day and map names, styleguide
 *   sections) are stored as arrays or records; there the brief's "·" is a
 *   separator, not copy. Meta lines keep "·" inside the string:
 *   `services.meta`, `visit.status.*` and `shadeStudio.summary` get the T1.4
 *   helper that renders each "·" as brief §2 item 5 describes; `meta.title*`
 *   keeps "·" as plain text, because a `<title>` cannot hold `aria-hidden` spans.
 * - Stored elsewhere: price tab labels and the Nails note (`content/prices.ts`),
 *   bundle hints and results (`content/offers.ts`), FAQ items (`content/faq.ts`),
 *   reviews (`content/testimonials.ts`), shade, shape and finish labels
 *   (`content/shades.ts`).
 */

/** A heading with its one italic word (brief §2 item 2, DS §4.2). */
export type ItalicText = { readonly text: string; readonly italic: string };

/**
 * Builds an `ItalicText`; `tsc` fails if the italic word is not in the text.
 * The component wraps the first match in `<em>`.
 */
export function em<const T extends string, const I extends string>(
  text: T & `${string}${NoInfer<I>}${string}`,
  italic: I,
): { readonly text: T; readonly italic: I } {
  return { text, italic };
}

/** Page sections in PRD §6 order, with the menu numbers 01 to 09 (brief §1). */
export const sections = [
  { id: "services", number: "01" },
  { id: "prices", number: "02" },
  { id: "offers", number: "03" },
  { id: "gallery", number: "04" },
  { id: "shade-studio", number: "05" },
  { id: "studio", number: "06" },
  { id: "faq", number: "07" },
  { id: "reviews", number: "08" },
  { id: "visit", number: "09" },
] as const satisfies readonly {
  readonly id: string;
  readonly number: string;
}[];

/** Anchor id of a page section, shared by the header, the bottom bar and the sections. */
export type SectionId = (typeof sections)[number]["id"];

/** A call label whose accessible name adds a visually hidden suffix ("Call Nails Studio"). */
type CallLabel = { readonly text: string; readonly hiddenSuffix: string };

/** Header and bottom-bar navigation; ids are section anchors. */
type SectionLink = { readonly label: string; readonly section: SectionId };

const callStudio = {
  text: "Call",
  hiddenSuffix: " Nails Studio",
} as const satisfies CallLabel;

const headerNav = [
  { label: "Services", section: "services" },
  { label: "Prices", section: "prices" },
  { label: "Offers", section: "offers" },
  { label: "Shade studio", section: "shade-studio" },
  { label: "Visit", section: "visit" },
] as const satisfies readonly SectionLink[];

const bottomBarLinks = {
  prices: { label: "Prices", section: "prices" },
  hours: { label: "Hours", section: "visit" },
} as const satisfies Record<"prices" | "hours", SectionLink>;

export const copy = {
  meta: {
    title: "Nails Studio, Balbriggan · Nails, lashes and waxing",
    description:
      "Concept site for a fictional nail, lash and waxing studio in Balbriggan, Co. Dublin. Prices with times, opening hours and a shade studio to try a colour.",
    ogAlt:
      'A magenta nail polish bottle with a blush-pink cap on pink marble, next to the words "Pick a colour, then ring us".',
    titleStyleguide: "Design system · Nails Studio",
    titleCaseStudy: "Case study · Nails Studio",
    title404: "Page not found · Nails Studio",
  },

  global: {
    skipLink: "Skip to content",
    call: "Call",
    callToBook: "Call to book",
  },

  header: {
    logoLabel: "Nails Studio, back to top",
    /** Every route but the home page, where the logo links to `/` (J16). */
    logoLabelAway: "Nails Studio, home",
    navLabel: "Sections",
    nav: headerNav,
    call: callStudio,
  },

  hero: {
    /** Two fixed lines, no full stop; "colour" is the italic word (brief §4.2). */
    headline: {
      lines: ["Pick a colour,", "then ring us"],
      italic: "colour",
    },
    lead: "Nails, feet, lashes and waxing in Balbriggan. Every hand treatment gets a hot towel and hand cream.",
    call: "Call to book",
    seePrices: "See prices",
    posterAlt:
      "A magenta nail polish bottle with a blush-pink cap on pink marble, the brush resting across the open neck with a drop about to fall.",
    pause: "Pause background video",
    play: "Play background video",
  },

  services: {
    eyebrow: "Services",
    heading: em("Hands, feet, lashes and wax", "wax"),
    intro:
      "Four menus, all booked by phone. Choose one to see every price and minute.",
    nails: {
      name: "Nails",
      line: "Shellac, BIAB, acrylic and ombre sets, plus nail art and removals.",
    },
    feet: {
      name: "Feet",
      line: "Mini and spa pedicures, Shellac on toes and a men's deluxe spa pedicure.",
    },
    lashes: {
      name: "Lashes",
      line: "Classic sets through to Mega Volume (20D) extensions.",
    },
    waxing: {
      name: "Waxing",
      line: "Brows, lip, chin, underarms and legs, plus brow and lash tints.",
    },
    /**
     * `fromItem`, `shortestItem` and `longestItem` are derived ids: selectors in
     * `lib/fill.ts` replace them with real item ids per category before filling.
     * Each "·" is `aria-hidden` with a visually hidden comma (brief §2 item 5).
     */
    meta: "From {price:fromItem} · {time:shortestItem} to {time:longestItem}",
    /** Visually hidden; with the name it gives "Nails prices". */
    rowSuffix: "prices",
    /**
     * Row number, `aria-hidden`, shown from 768 px only; `{nn}` is the row's
     * two-digit position, 01 to 04, in Services order (PRD §10, 20 Dec, G3).
     */
    number: "No. {nn}",
  },

  prices: {
    eyebrow: "Prices",
    heading: em("Every price, every minute", "minute"),
    intro:
      "Each time is a typical appointment, so you know how long to plan for.",
    tabsLabel: "Price list",
  },

  offers: {
    eyebrow: "Offers",
    heading: em("Build your bundle", "bundle"),
    intro:
      "Booking more than one thing? Pick what you're having and see what comes off.",
    groupLabel: "What are you booking?",
    toggles: { nails: "Nails", feet: "Feet", lashes: "Lashes" },
    note: "Mention it when you ring. The discount comes off in the salon when you pay.",
    call: "Call to book",
  },

  gallery: {
    eyebrow: "Gallery",
    heading: em("Glitter, leopard and French", "French"),
    intro:
      "Long almond to short round, close up. Open any photo to see it larger.",
  },

  lightbox: {
    label: "Photo viewer",
    close: "Close photo viewer",
    previous: "Previous photo",
    next: "Next photo",
    counter: "{n} of {total}",
  },

  shadeStudio: {
    eyebrow: "Shade studio",
    heading: em("Try it on the hand first", "hand"),
    intro:
      "Pick a shade, a shape and a finish. The hand and the bottle change together, and the page address keeps your look so you can send it to a friend.",
    groupShade: "Shade",
    groupShape: "Shape",
    groupFinish: "Finish",
    dragHint: "Drag to turn the bottle",
    summaryLabel: "Your look",
    /** Each "·" is `aria-hidden` with a visually hidden comma. */
    summary: "{shade} · {shape} · {finish}",
    call: "Call to book this look",
    note: "Colours on screen are a guide, so mention the look when you ring.",
    /** Static fallback image only; the canvas and the SVG hand are `aria-hidden`. */
    bottleAlt: "Nail polish bottle filled with {shade}",
  },

  studio: {
    eyebrow: "The studio",
    heading: em("Hot towel, hand cream, no rush", "rush"),
    p1: "Every hand treatment on the menu includes a hot towel and hand cream, from a {price:nails.file-polish} file and polish to a full ombre set.",
    p2: "Appointments are booked by the minute, so a Shellac Manicure gets its full {time:nails.shellac-manicure} and nobody files your nails with one eye on the clock.",
    p3: "Bring a photo, a colour you saw on a friend in Skerries, or no idea at all. Shape and finish get sorted before any polish goes on.",
    imageCaption: "Brushes, files and cuticle oil at the nail desk",
    imageAlt:
      "A white nail desk with a pot of small white flowers, a cup of nail art brushes and files, and a round bottle of cuticle oil with dried petals, blush chairs soft in the background.",
  },

  faq: {
    eyebrow: "FAQ and aftercare",
    heading: em("Before and after the chair", "chair"),
    intro:
      "Straight answers to what people ask at the desk, from choosing a set to looking after it.",
    /** `{phone}` renders as the `tel:` link. */
    more: "Something else? Ring {phone}.",
  },

  reviews: {
    eyebrow: "Reviews",
    heading: em("Heard at the front desk", "desk"),
    disclosure: "Sample reviews written for this concept site.",
    /** Label of the mobile swipe row. */
    rowLabel: "More reviews",
  },

  visit: {
    eyebrow: "Visit",
    heading: em("Find us in Balbriggan", "Balbriggan"),
    status: {
      /** F6.1. Each "·" is `aria-hidden` with a visually hidden comma. */
      open: "Open now · until {closeTime}",
      /** F6.2. `{day}` is always the weekday name of the next opening. */
      closed: "Closed · opens {day} {openTime}",
      /** Sunday never opens, so it has no entry. */
      dayNames: {
        monday: "Monday",
        tuesday: "Tuesday",
        wednesday: "Wednesday",
        thursday: "Thursday",
        friday: "Friday",
        saturday: "Saturday",
      },
    },
    hoursLabel: "Opening hours",
    /** Row labels, keyed by `HoursGroupId` in `content/studio.ts`. */
    hours: {
      monWed: "Monday to Wednesday",
      thuFri: "Thursday and Friday",
      sat: "Saturday",
      sun: "Sunday",
      closed: "Closed",
    },
    addressLabel: "Address",
    phoneLabel: "Phone",
    note: "Booking is by phone only.",
    call: "Call to book",
    mapLabel:
      "Map of Balbriggan showing the coast, the harbour, the railway line and the Nails Studio pin.",
    mapNames: {
      town: "Balbriggan",
      sea: "Irish Sea",
      harbour: "Harbour",
      railway: "Railway",
      studio: "Nails Studio",
    },
    mapCaption: "Map drawn for this concept. The address is fictional.",
    /** Follows the caption; `link`, a word of `text`, links to `href`. */
    mapCredit: {
      text: "Map data © OpenStreetMap contributors.",
      link: "OpenStreetMap",
      href: "https://www.openstreetmap.org/copyright",
    },
  },

  footer: {
    linksLabel: "Site links",
    designSystem: "Design system",
    caseStudy: "Case study",
    /** Links to `studio.portfolioUrl` (still TODO(link)). */
    portfolio: "Goran's portfolio",
    backToTop: "Back to top",
    /** PRD §6 item 12, verbatim. Stays in the footer (AGENTS hard rule 6). */
    note: "Nails Studio is a fictional brand. Concept site designed and built by Goran as a portfolio project. Names, address, phone numbers and reviews are illustrative.",
    /** `{year}` is filled in at build time. */
    copyright: "© {year} Stokon",
  },

  bottomBar: {
    label: "Quick actions",
    call: callStudio,
    prices: bottomBarLinks.prices,
    hours: bottomBarLinks.hours,
  },

  notFound: {
    meta: "Page not found",
    heading: em("This page has chipped", "chipped"),
    body: "The link is old or mistyped. Prices, opening hours and the phone number are all on the home page.",
    home: "Back to the home page",
    call: "Call to book",
  },

  styleguide: {
    eyebrow: "Design system",
    heading: em("Tokens, type and swatches", "swatches"),
    intro:
      "Every colour, size and component on the Nails Studio site, read straight from the code. No value on this page is typed by hand.",
    sections: [
      "Colour",
      "Polish palette",
      "Typography",
      "Spacing and grid",
      "Shadows and marble",
      "Buttons",
      "Links, tabs and rows",
      "Shade studio controls",
      "Accordion",
      "Icons",
      "Motion",
    ],
    replay: "Replay",
    contrast: "{ratio}:1 on {background}",
  },
} as const;

export type Copy = typeof copy;
