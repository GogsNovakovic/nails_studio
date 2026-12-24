/**
 * `/case-study` copy and measurements: brief §5.10, verbatim, in F14.1 order.
 * Written in Goran's first person.
 *
 * Every `{cs.*}` token is a runtime token filled from `measurements` below.
 * Each value is measured in T5.4 and stored with the date it was measured
 * (F14.2). Until then every value is `null`.
 */

import { em } from "./copy";

export type CaseStudyToken =
  | "cs.year"
  | "cs.measuredOn"
  | "cs.measuredWith"
  | "cs.lh.performance"
  | "cs.lh.accessibility"
  | "cs.lh.bestPractices"
  | "cs.lh.seo"
  | "cs.lcp"
  | "cs.cls"
  | "cs.jsInitial"
  | "cs.js3d"
  | "cs.lottieKb"
  | "cs.videoDesktopMb"
  | "cs.videoMobileMb"
  | "cs.axeViolations";

export type Measurement = {
  /** The measured value, `null` until T5.4. */
  readonly value: number | string | null;
  /** ISO date of the measurement, `null` until T5.4. */
  readonly measuredOn: string | null;
};

const notMeasured = {
  value: null,
  measuredOn: null,
} as const satisfies Measurement;

/** Keyed by the token name used in the copy (`{cs.lh.performance}`). */
export const measurements: Readonly<Record<CaseStudyToken, Measurement>> = {
  "cs.year": notMeasured,
  "cs.measuredOn": notMeasured,
  "cs.measuredWith": notMeasured,
  "cs.lh.performance": notMeasured,
  "cs.lh.accessibility": notMeasured,
  "cs.lh.bestPractices": notMeasured,
  "cs.lh.seo": notMeasured,
  "cs.lcp": notMeasured,
  "cs.cls": notMeasured,
  "cs.jsInitial": notMeasured,
  "cs.js3d": notMeasured,
  "cs.lottieKb": notMeasured,
  "cs.videoDesktopMb": notMeasured,
  "cs.videoMobileMb": notMeasured,
  "cs.axeViolations": notMeasured,
};

export const caseStudy = {
  eyebrow: "Case study",
  heading: em("A salon site built around the phone", "phone"),
  intro:
    "Nails Studio is a fictional nail, lash and waxing studio in Balbriggan, Co. Dublin. I designed and built its one-page site to answer three questions fast, on a phone: what does it cost, how long does it take, and when can I ring.",
  meta: {
    role: "Role: design and build",
    stack: "Stack: Next.js static export, Tailwind CSS, Three.js, Lottie",
    year: "Year: {cs.year}",
  },
  brief: {
    heading: "The brief",
    body: "Visitors arrive from Google Maps or Instagram, almost always on a phone. They want the price, the minutes and the hours, then they call. There is no online booking, so every part of the page leads to one action: a phone call.",
  },
  constraints: {
    heading: "Constraints",
    body: "No server, no backend and no cookies: the whole site is static files. The name, address, phone number and reviews are invented. The services and prices are modelled on a real local menu, and the times are typical estimates. Accessibility had to meet WCAG 2.2 AA, and the Lighthouse targets were set before any code was written.",
  },
  research: {
    heading: "Research and references",
    body: "Three layouts from the Lanotte salon theme gave me patterns, not looks: small eyebrow labels, a price list with dot leaders, a masonry gallery and a video hero. Six reference photos set the shapes and finishes (almond, coffin, chrome, cat-eye, French, ombre). They were used for style only and are not published.",
  },
  direction: {
    heading: "Design direction",
    body: "Two directions went to review. Menu Card treats the page like the printed price menu on a front desk; Almond frames everything in nail shapes. Menu Card won, because it gives the video, the scroll line and the 3D bottle a calm page to stand out on, and it puts the minutes next to every price.",
  },
  decisions: {
    heading: "Key decisions",
    stack:
      "Stack. A Next.js static export with Server Components by default; only the interactive parts run in the browser.",
    video:
      "Video hero, real 3D later. The hero is a short AI-generated video loop over a poster image, so the first thing to load is a picture. Real-time 3D lives only in Shade studio and downloads when that section comes near.",
    shadeStudio:
      "Shade studio. One state drives the hand, the bottle and the summary line, and the look is kept in the page address so it can be shared. Dark polishes disappear on plum and pale ones on blush, so the bottle stands in a dark niche with a light edge, and every nail and swatch has a dark outline.",
  },
  results: {
    heading: "Accessibility and performance",
    intro:
      "Measured on {cs.measuredOn} with {cs.measuredWith}, on the live site.",
    /** One result per entry; the brief separates them with "·". */
    rows: [
      "Lighthouse mobile, Performance: {cs.lh.performance}",
      "Accessibility: {cs.lh.accessibility}",
      "Best Practices: {cs.lh.bestPractices}",
      "SEO: {cs.lh.seo}",
      "Largest Contentful Paint: {cs.lcp} s",
      "Cumulative Layout Shift: {cs.cls}",
      "Initial JavaScript: {cs.jsInitial} KB gzip",
      "3D chunk: {cs.js3d} KB gzip",
      "Lottie file: {cs.lottieKb} KB",
      "Hero video: {cs.videoDesktopMb} MB desktop, {cs.videoMobileMb} MB mobile",
      "Axe violations: {cs.axeViolations}",
    ],
  },
  next: {
    heading: "What I would do next",
    body: "If the studio were real, the first job would be photographing its own work to replace the licensed and generated gallery. Next, an Irish-language version of the menu. Online booking would come last, and only if the phone stopped keeping up.",
  },
} as const;
