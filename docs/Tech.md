# Tech: Nails Studio

> Status: **v1.0** (10 Dec 2026). Record exact package versions from `package.json` after `create-next-app`.

## 1. Stack

| Area | Choice | Why |
|---|---|---|
| Framework | **Next.js 16.x, App Router, `output: "export"`** | Familiar, pure static HTML, and React suits the interactive parts (tabs, bundle calculator, lightbox, Shade studio, Lottie). Strong portfolio signal |
| Language | **TypeScript** (strict) | Typed price list, shades and studio data |
| Styling | **Tailwind CSS 4.x**, tokens in `@theme` in `globals.css` | No `tailwind.config.js`, everything in CSS |
| Fonts | `next/font` (self-hosted) | No layout shift, no runtime calls to Google |
| Lottie | **`lottie-web` (light SVG player)**, dynamically imported | Small, `goToAndStop(frame)` for scroll-linked playback |
| 3D | **`three` + `@react-three/fiber`**, Shade studio only, a plain `import()` in an effect, mounted when the section is near the viewport | Real interactive 3D for the portfolio with no impact on LCP |
| Animation | CSS + `IntersectionObserver` + a small `useScrollProgress` hook | Minimal JS. Add `motion` only if something cannot be done cleanly in CSS (ask first) |
| Icons | Custom inline SVG React components | No icon library, full control over animation |
| Images | `sharp` script → AVIF + WebP at several widths, `<picture>` | `next/image` optimisation does not work with static export |
| Video | `scripts/encode-video.sh`: Swift / AVFoundation → MP4 (H.264), Playwright's small `ffmpeg` → WebM (VP9), no audio | Hero loop |
| Tests | **Vitest** for `lib/`, **Playwright** + `@axe-core/playwright` for end-to-end and accessibility, `lighthouse` CLI for audits | Pure logic unit tests; AC verification in a real browser |
| Quality | ESLint, Prettier + `prettier-plugin-tailwindcss`, `next typegen && tsc --noEmit` | |
| Package manager | **pnpm** | |
| Hosting | **Cloudflare** (Workers Static Assets with GitHub integration), free `*.workers.dev` / `*.pages.dev` URL | Cloudflare recommends Workers for new projects; Pages still works for a plain static `out/`. Both free |
| Analytics | **Cloudflare Web Analytics** (cookie-free beacon) | Real visit numbers for the portfolio, no cookie banner |
| CI | GitHub Actions: lint, typecheck, test, build, built-HTML and e2e checks on every PR | |

**Why not Astro?** Astro would ship even less JS and would be a fine choice, but this site has many interactive components and Next.js is already familiar. The speed difference is small as long as everything stays a Server Component except the interactive islands.

## 2. Architecture

Static one-page site plus `/styleguide` and `/case-study`. No API routes, no server, no database. All content lives in `content/`; components only render it.

```
nails-studio/
├─ AGENTS.md               # rules for AI agents (source of truth)
├─ .claude/agents/         # subagent definitions (see docs/agents-playbook.md)
├─ e2e/                    # Playwright tests (qa-engineer)
├─ CLAUDE.md               # contains only: @AGENTS.md
├─ app/
│  ├─ layout.tsx           # <html lang="en">, fonts, metadata, JSON-LD, noindex flag, analytics beacon
│  ├─ page.tsx             # composes sections in order
│  ├─ styleguide/page.tsx  # public design system
│  ├─ case-study/page.tsx  # portfolio case study
│  ├─ not-found.tsx
│  ├─ globals.css          # @import "tailwindcss"; @theme tokens
│  ├─ sitemap.ts
│  ├─ robots.ts
│  └─ favicon.ico         # fallback made from logo-mark.svg; the SVG itself is linked in the metadata
├─ components/
│  ├─ layout/              # Header, MobileActionBar, Footer (T1.5; each page composes them, the root layout keeps only html, body, fonts, metadata and the skip link)
│  ├─ sections/            # Hero, Services, Prices, Offers, Gallery, ShadeStudio, Studio, Faq, Reviews, Visit (with VisitStatus and VisitMap)
│  ├─ shade/               # client: ShadeProvider, LookButton, NailHand, LookSummary; server: HandArt, TonePicker, ShadePicker, ShapePicker, FinishPicker (T2.6, T2.6c)
│  ├─ three/               # BottleStage (small client island in the first JS), PolishBottleScene (lazy), PolishBottleModel, bottle-geometry.ts, bottle-materials.ts (T4.4)
│  ├─ icons/               # Lash, PolishBottle, Foot, Wax, Clock, Pin, Phone, Gift, Sparkle, Heart, Play, Pause, Almond, Coffin, Square (T3.3); Arrow, Close, Chevron (T3.3b); Icon.tsx base, nail-shapes.ts, registry.ts (styleguide and tests only); no index barrel
│  ├─ motion/              # HeroVideo, OnView (T4.1, T4.2); ScrollLottie after launch
│  └─ ui/                  # Button, Container, ItalicText (heading with its one italic word, T2.1), Eyebrow, Tabs, Lightbox, PriceRow, Swatch, Photo (AVIF/WebP <picture>)
├─ content/
│  ├─ studio.ts            # name, address, phone, hours, time zone (Europe/Dublin), portfolio link (no geo: the address is fictional)
│  ├─ prices.ts            # price list by category, with durations (PRD §2.1)
│  ├─ offers.ts            # bundle rules (nails+feet 10, nails+lashes 10, all three 15)
│  ├─ gallery.ts           # images + alt + labels (T3.1)
│  ├─ shades.ts            # polish palette: id, name, hex, metalness, roughness
│  ├─ faq.ts               # questions and answers
│  ├─ testimonials.ts      # fictional sample reviews
│  ├─ case-study.ts        # case study text + measured numbers with dates
│  └─ copy.ts              # all other English copy from design-brief.md, verbatim
├─ lib/
│  ├─ hours.ts             # isOpenNow(now), nextOpening(now), visitStatus(now) → { key, runtime } for fill(copy.visit.status[key], runtime); Europe/Dublin from an injected `now`, no bank holidays
│  ├─ open-hours.ts        # the hours logic without content; the only part the VisitStatus island imports
│  ├─ bundle.ts            # getDiscount(selection) → a discount (offer id, value from content/offers.ts) or a hint; never 0 %; `line` and `hint` are the unfilled `offerCopy` templates, the component fills them
│  ├─ look.ts              # parseLook(search), serializeLook(look), lookLabels(look) (the runtime map for `shadeStudio.summary`)
│  ├─ look-url.ts          # data-free core of look.ts: reads and writes a look against lists passed in, so client code does not pull in content/shades.ts (T2.6)
│  ├─ links.ts             # telHref(), portfolioHref() (null until studio.portfolioUrl is an absolute https URL), sectionHref() (T1.5)
│  ├─ price.ts             # formatPrice(): €25, €1–5 per finger; formatPriceParts() for PriceRow; parseDuration() for "45 min" / "+10 min"; the shared price formatter (DS §7.7), used by fill and PriceRow (T1.4)
│  ├─ fill.ts              # fill(text, runtime?) fills {price:id}, {time:id}, {offer:id}, {phone} from content/ and runtime tokens ({day}, {n}, {total}, {shade}, {value}, {cs.*}, …) from a passed map; token names may contain dots; it throws on an unknown token kind, an unknown content id, a missing runtime key, or a role id (`fromItem`, `shortestItem`, `longestItem`) left unreplaced. Derived ids ("From" price, shortest/longest time) come from exported, tested selector functions in the same file (`standaloneItems`, `fromItem`, `shortestItem`, `longestItem` take a category's items), applied before filling by `withDerivedIds(text, categoryId)`. `fillParts(text, runtime?, { keep })` returns the same result as segments, so a component can wrap a kept token (the `{phone}` in `faq.more`) in a link; `fill` and `fillParts` share one tokenizer. `splitMeta()` splits a filled " · " line into segments; the component renders the dot and the `sr-only` comma
│  └─ schema.ts            # NailSalon + FAQPage JSON-LD from content/
├─ tests/                  # cross-cutting Vitest checks: content vs PRD/DS/brief, icons, client imports (QA, T1.4), with fixtures in tests/fixtures/; lib tests sit next to their module as lib/*.test.ts
├─ public/
│  ├─ images/              # optimised output of the images script
│  ├─ og.jpg               # share image 1200 × 630, generated by `pnpm og`; alt from `copy.meta.ogAlt`
│  ├─ _headers             # Cloudflare security and cache headers
│  ├─ brand/               # logo.svg (badge), logo-wordmark.svg (header), logo-mark.svg (favicon) (T0.5)
│  ├─ video/               # hero-desktop.*, hero-mobile.* (done)
│  └─ lottie/              # polish-trail.json (generated)
├─ assets-src/             # originals (gitignored): hero/, logo/, reference-only/ (NEVER publish)
├─ scripts/
│  ├─ optimize-images.mjs
│  ├─ render-bottle.mjs    # renders public/images/bottle-*-640.avif from the 3D scene
│  ├─ build-lottie.mjs     # generates public/lottie/polish-trail.json
│  └─ encode-video.sh      # the whole original, WebM + MP4 + poster JPG (with encode-video.swift; needs a Mac)
├─ docs/
│  ├─ PRD.md
│  ├─ Tech.md
│  ├─ tasks.md             # task order, each task linked to PRD acceptance criteria
│  ├─ agents-playbook.md   # agent roles, ownership, loop, prompts
│  ├─ ai-prompts.md        # prompts for Higgsfield / Dreamina
│  ├─ design-system.md     # tokens, polish palette, components (T0.3)
│  ├─ design-brief.md      # layout and final copy (T0.4)
│  └─ image-credits.md     # source and licence of every asset
├─ .github/workflows/ci.yml
├─ next.config.ts
└─ package.json
```

### Server vs client components
Everything is a Server Component by default. `"use client"` only for:

- A small island in `components/layout/` for the header (T2.12): it sets `data-scrolled` and the `aria-current` nav item, imports only React and gets ids as props. `Header` itself stays a Server Component, so no copy enters client JS. `MobileActionBar` stays a Server Component: three plain links that never hide (PRD §10, 17 Dec)
- `HeroVideo` (`components/motion/`, T4.2): source choice, fade-in, pause/play; `Hero` itself stays a Server Component and passes labels, icons and the media query as props
- `Tabs` (Prices), `BundleCalculator` (Offers), `Lightbox`. `BundleCalculator` lives in `components/ui/`, imports only React and receives the group label, the three labels and the 8 filled results from the Server Component `Offers`, which calls `getDiscount` and `fill` at build time, so no prices, offers or copy enter client JS (PRD §10, 21 Dec, S1). `Tabs` also selects the tab named by a clicked `a[data-prices-tab]` (the Services rows, T2.2) with one delegated listener, leaving the hash scroll to the browser (PRD §10, 20 Dec, G1). `Tabs` lives in `components/ui/`, imports only React and receives `label`, `idPrefix`, `items` (`id`, `label`, server-rendered `panel`) and `linkAttribute` as props, so prices and copy stay in the HTML and RSC payload, not in client JS; modified clicks and unknown ids are ignored. Without JS, `noscript:` styles (`@media (scripting: none)`) hide the tablist and show every panel with an h3 label (PRD §10, 21 Dec, K1, K8)
- `Lightbox` (Gallery, T2.5) lives in `components/ui/`, imports only React and receives the 8 server-rendered slides, the captions, the filled counters, the labels and the Close and Chevron icons from the Server Component `Gallery`. It is a native `<dialog>` in the static HTML, opened by one delegated listener on the plate links; modified clicks are ignored, and without JS, or before hydration, the links open the image file (PRD §10, 23 Dec, E1 to E13)
  - The slides mount on the first open: until then the HTML holds no lightbox `<img>` (so none is requested) and the counter and caption are empty. After that the inactive slides stay mounted, `hidden` and lazy
  - The counter and caption block is the live region and also the dialog's `aria-describedby`, filled before `showModal()`, so reopening the same photo announces it again
  - The page scroll lock is CSS on `html:has([data-lightbox][open])`. On open the island sets `data-gutter` on the dialog when the page's scrollbar takes space; CSS then keeps that strip reserved (`scrollbar-gutter: stable`) and paints it in the scrim's colour, because the dialog cannot cover it
  - `touch-action` is `pan-y pinch-zoom`, so a sideways swipe changes the photo; while `visualViewport.scale` is above 1.01 it is `auto`, so a zoomed photo pans in every direction and never swipes
  - It adds no history entry: Back does not close it (E13)
- `VisitStatus` (Open now, T2.10) lives in `components/sections/`, imports only React and `lib/open-hours.ts` and receives both status lines of every day as rendered props
- `ShadeProvider`, `LookButton` (one `aria-pressed` button, used by all four pickers), `NailHand` (a wrapper that sets `data-shape`, `data-finish` and the shade's CSS variables), `LookSummary`, all in `components/shade/`. They import only React, each other and `lib/look-url.ts`; ids, labels and shade values arrive as props. `HandPhoto` (the photo and its loading, in `NailHand.tsx`) and `SelectedLabel` (in `LookButton.tsx`) are client code too. `HandArt`, `TonePicker`, `ShadePicker`, `ShapePicker`, `FinishPicker` and `components/ui/Swatch` are Server Components (PRD §10, 24 Dec, J3)
- `BottleStage` (`components/three/`, T4.4): decides between the 3D bottle and its static image and loads `PolishBottleScene` on demand; imports only React and `ShadeProvider`, copy arrives as props
- `OnView` (`components/motion/`, T4.1): one island that draws nothing; it sets `data-motion` on `[data-reveal]` blocks and icons. All motion is CSS in `app/globals.css`. `ScrollLottie` comes after launch

The FAQ accordion uses native `<details>` and stays a Server Component.

## 3. Key configuration

### next.config.ts
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  experimental: { agentFeedback: true },
  // Tailwind 4 runs through Turbopack; there is no PostCSS config.
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
```
`cacheComponents` and `partialPrefetching` stay off: the Next.js 16 static-exports guide requires both disabled with `output: "export"`. `next start` does not work with a static export, so there is no `start` script; use `pnpm preview`.

### Tokens
The final values live in `docs/design-system.md` §1 (colour), §4 (type), §5–6 (spacing, radii, shadows) and §8.2 (motion). `globals.css` copies them 1:1 into `@theme`; that doc wins over anything here. Excerpt:
```css
@import "tailwindcss";

@theme {
  --color-porcelain-50: #faf6f3; /* page background, never pure #fff */
  --color-ink-900: #2b1d22;      /* text, never pure #000 */
  --color-stone-500: #675b5e;    /* warm grey from "STUDIO" in the logo */
  --color-magenta-600: #a3245a;  /* accents, links and CTA only */
  --color-plum-950: #2a1420;     /* lightbox */
}

/* next/font variables live on <html>, so the font tokens are inline (DS §1.4) */
@theme inline {
  --font-display: var(--font-bodoni), "Bodoni 72", Didot, Georgia, serif;
  --font-body: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
}
```
Responsive values (for example the header height) go in `:root` with media queries, not in `@theme`.

Tailwind scans only the folders that hold class names: `@import "tailwindcss" source(none);` followed by `@source` for `app` and `components`, and `@source not` for `components/icons` (icons carry no Tailwind classes, Tech §5). `content/` and `lib/` are not scanned, because they never hold class names and their words ("fixed", "grid", "ring", "hidden") would become unused CSS. Words in `docs/`, `.claude/` or the README never become CSS either. A new folder with class names must be added there. Tailwind's default colour, radius, shadow (including inset, drop and text shadows), text-size and ease themes are reset to `initial`. Hand-written CSS reads semantic roles with `--theme(--color-x inline)` or the private `--x`, never `var(--color-x)` (DS §1.4). `[data-surface="plum"]` paints its own background and text colour in the base layer.

### Environment variables
| Variable | Default | Use |
|---|---|---|
| `NEXT_PUBLIC_INDEXABLE` | `false` | When not `true`, `layout.tsx` sets `robots: { index: false }`. `robots.ts` allows crawling either way, so `noindex` and the share image can be read (J18), and names the sitemap only when `true` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Absolute origin for `metadataBase`, the share image, the sitemap and JSON-LD. Set to the live URL in T5.4 |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | empty | When set, `layout.tsx` adds the Cloudflare Web Analytics beacon via `next/script` (`strategy="afterInteractive"`). Set only in the production environment |

## 4. Scroll-following Lottie

- **Generated from code.** `scripts/build-lottie.mjs` (plain Node, no dependencies) writes `public/lottie/polish-trail.json`. It builds shape layers: one long brush path with an animated **trim path** (the painted line), a small brush/bottle head that follows the path end, and per-section motifs (drop, lash, heart) that scale in at set frames. Colours come from a small constants block that mirrors the tokens.
- `pnpm lottie` regenerates it. The JSON is committed so the build does not depend on the script.
- Target ≤ 150 KB, 2–3 colours, 30 fps, around 300 frames.
- Preview: open the JSON in the LottieFiles web previewer or any Lottie viewer to check it before wiring.
- `ScrollLottie` loads with `next/dynamic` and `ssr: false`, after first paint.
- Frame = `scrollY / (scrollHeight - innerHeight) * totalFrames`, updated in `requestAnimationFrame` from a `passive: true` scroll listener.
- `prefers-reduced-motion: reduce` → show the last frame, no animation.
- `aria-hidden="true"`, `pointer-events: none`, positioned in a side gutter that content never uses.
- **No magenta on plum:** the only plum on the page is the bottle's niche, inside the content box, and the layer never enters the content box, so no clip is needed (DS §8.3). The niche and its canvas must never reach outside the content box.

## 5. Interactive SVG icons

- `viewBox="0 0 48 48"`, `stroke="currentColor"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`. No `vector-effect`: Chrome then measures the dash pattern in screen space, so `pathLength="1"` draw-on is only right at 48 px. Size is the CSS variable `--icon` (px, default 24); `width`/`height` are `calc(var(--icon) * 1px)` and `stroke-width` is `calc(60px / var(--icon))`, which keeps the line at 1.25 px at every size.
- `--icon` is unitless (`[--icon:32]`); a unit breaks the `calc` and the icon loses its size.
- Icons are imported by file path (no barrel), so a client component never pulls the whole set into its chunk. `components/icons/registry.ts` lists the set for `/styleguide` and tests only; it is never imported by a client component.
- One subpath per `<path>`: with `pathLength="1"` the dash pattern restarts at every `M`, so several subpaths in one path would draw at once and the short ones would finish early. The per-path stagger gives the pen order.
- Motion notes for T4.1: the hidden state is `stroke-dasharray: 1 2; stroke-dashoffset: 1.001` (with `1`/`1` round caps leave dots), applied only through `data-motion="wait"`, which `OnView` sets after hydration on what is still below the viewport, and only under `prefers-reduced-motion: no-preference`, never keyed on `data-animated` (it is in the static HTML, so no-JS visitors would see empty icons); transforms inside the SVG are in viewBox units (a 3 px lift at 24 px is 6 units); the Lash blink stops at about `scaleY(0.15)`, not 0, so the lid line never vanishes. Lash and Wax are used at 32 px and up only; Sparkle beside "Your look" is 24 px. The PolishBottle tilt is at most 8° (10° ceiling), so the upright drop stays clear of the body at 24 px. `OnView` removes `data-motion` once the draw-on ends, so the final frame is the rest render.
- A T1.4 test guards that no `"use client"` file imports `components/icons/registry.ts` (it would add the whole set, about 2.7 KB gzip). It follows imports transitively, and type-only imports, `import()` and `require()` count too.
- Draw on entry: `pathLength="1"`, `stroke-dashoffset` from the hidden state above to 0 while `OnView` has `data-motion="run"` on the icon.
- Hover / focus / tap micro-motions in hand-written CSS keyed on `data-icon` / `data-part` and the interactive parent's `:hover` / `:focus-visible` / `:active` (the parent carries Tailwind `group`), max 400 ms, `transform`, `opacity` and `stroke-dashoffset` only. No Tailwind classes inside `components/icons`: Tailwind does not scan it (§3), so they would generate no CSS.
- T4.1 hooks from T2.2: the Services list carries `data-reveal-group` and each row `data-reveal`; each row link carries `data-services-row` (its hover, focus-visible and active state drives the icon micro-motion and the Arrow slide, since the row link has no Tailwind `group` class: `group` generates no CSS and would fail the built-HTML "every class has CSS" check); the hero link carries `data-hero-see-prices` for its Arrow slide (PRD §10, 20 Dec). As built, the motion keys on any `a` or `button` around an icon, so neither hook drives it: `data-hero-see-prices` is a test hook and `data-services-row` is unused.
- T4.1 hooks from T2.3: `Tabs` carries `data-tabs` and each panel `data-tab-panel` (brief §7.1 panel fade). T2.3 ships a static underline per tab (an `aria-selected:` pseudo-element); the single sliding indicator of DS §7.6 comes after launch (PRD §10, J20). The name `data-prices-tab` belongs to the Services rows only, never to tabs.
- T4.1 hooks from T2.4: `BundleCalculator` carries `data-bundle`, each toggle `data-bundle-toggle`, the tick `<path data-part="tick" pathLength="1">` (always in the DOM, hidden by state) and `data-bundle-underline`; the live region carries `data-bundle-result` and `data-state="discount|hint"`; the note `data-offers-note` (Gift) and the Call `data-offers-call`, so the Gift lid can lift on Call hover via `:has()`. The result rise and fade must not remount nodes inside the live region, or screen readers announce twice (PRD §10, 21 Dec, S14).
- Arrow (T3.3b) points right only; its 4 px hover slide (DS §7.4, 240 ms) leaves the 48-unit box at 24 px and below, so T4.1 sets `overflow: visible` on the Arrow `<svg>` or the slide is clipped. Chevron takes `direction` (`"left" | "right"`, default `"right"`) and draws the mirrored path with `data-variant="left"` instead of a CSS flip, so the T4.1 nudge `translate` keeps its sign (PRD §10, 20 Dec).
- Decorative icons are `aria-hidden`; the adjacent text carries the meaning.

## 6. Shade studio

### State
`ShadeProvider` (React context) holds `{ shade, shape, finish }` and the skin `tone` (J24), which only the hand and its picker read. `NailHand`, `PolishBottleScene` and `LookSummary` read it, so one click updates all of them. No external state library.

### URL sync ("Book this look")
- `lib/look.ts`: `parseLook(params)` validates against `content/shades.ts` and the allowed shapes and finishes, falling back to defaults; `serializeLook(look)` builds the query string. Both are unit tested. They delegate to the data-free `lib/look-url.ts`, which is what the client imports (J3).
- The static HTML always holds the default look. `ShadeProvider` reads `window.location.search` through `useSyncExternalStore` with an empty server snapshot (not `useSearchParams`, which would force a Suspense boundary and a client render of the section in a static export), so hydration matches and the look then follows the URL, Back and Forward included. A visitor landing on the section may briefly see the default look (PRD §10, 24 Dec, J4).
- On change, it calls `history.replaceState` (no new history entries, no scroll jump) with all three params, `#shade-studio` and any other query parameters kept (J5).
- `LookSummary` shows "Teal cat-eye · Almond · Gloss"; a separate visually hidden `aria-live="polite"` region stays empty until the first pick and then announces each new summary (J4). "Call to book this look" (`tel:`) is server-rendered under it.
- `tone` is optional: absent or invalid means Medium, and it is written only after a tone pick, then kept. A tone pick does not count as a look pick: it starts no brush stroke and announces no summary (the pressed button says it).
- Without JS the four pickers are hidden (`noscript:`); the default hand, the niche, the summary, the Call and the note stay (J9).

### The hand (`NailHand`, `HandArt`)
- **Photo:** `public/images/hand-{tone}-{desktop,mobile}.avif`, 12 files with alpha, made by `pnpm images` from `assets-src/sketches/hand-photo/tones/`. The desktop file lies on its side and the mobile one stands upright and ends at the wrist, each cropped and sized for its frame (at most 2x and 3x). One `<picture>` switches them at 768 px, lazily, so one tone downloads one file. AVIF only, like the bottle images.
- **Nails:** one nail, drawn from `components/icons/nail-shapes.ts` with every shape and finish as a layer, is cloned five times with `<use>` in `HandArt`. Selectors from outside do not match inside `<use>`, so inherited CSS variables switch the layers (`app/globals.css`) and carry the colours (`--nail-color` and the finish colours). The nails lie over the photo in the same frame, placed by `NAILS` (position, angle and size per finger).
- Nail shape (almond / coffin / square) is three path variants per nail, switched by opacity, so they cross-fade (T4.1).
- Finishes as SVG `<defs>`, exact recipes in `docs/design-system.md` §3.3: gloss = shade fill + a soft light reflection, chrome = multi-stop gradient from the shade's own highlight and shadow stops, cat-eye = shade fill + a light band at rest, French = a translucent nail base with the tip in the shade colour, cut to the smile curve with a `clipPath`.
- Colour change (T4.1): the colour animates over 400 ms and, **at the same time**, a "brush stroke" (a mask that grows from cuticle to tip, 500 ms). They run in parallel so the colour lands within 500 ms (F10.1). `transition: fill` alone is not enough: under gloss, chrome and cat-eye the polish is a gradient whose stops read the variables, so the stops' `stop-color` animates (WebKit does not repaint from registered custom properties). `data-turn` on `NailHand` restarts the brush on every pick and is "0" until the first, so a look from the URL never animates.
- **Loading:** the nails stay hidden until the photo of the hand has loaded and is decoded. The photo is requested only after the URL has been read, so a shared link loads its own tone and never Medium first; without JS a `<noscript>` photo of Medium and the nails show at once. On a tone pick the old hand stays until the new photo is decoded, then the two cross-fade; with reduced motion it changes at once.
- **Safari:** whatever draws the shine and the shadow must look the same in WebKit, checked by screenshot next to Chromium. So there are no SVG filters: soft edges are stacks of translucent shapes.
- Works without WebGL and renders on the server with the default colour.
- T2.6 switches colour, shape and finish instantly and leaves hooks; the crossfade, the 400 ms fill and the brush mask are T4.1 (J8); the pointer-following cat-eye band, the sliding underline and the Sparkle twinkle come after launch (J20). The cat-eye band rests at its DS §3.3 position.
- One hand with five nails: lying across the stage from 768 px, fingers-up and cropped at the wrist below.

### Polish palette
10 shades inspired by the references: Blush nude, Magenta (brand), Cherry, Teal cat-eye, Midnight black, Chrome silver, Neon pink, Peach ombre, Lilac French, Sky French (sentence case, as in DS §3.2 and brief §5.4). Exact hex values in `docs/design-system.md` and `content/shades.ts`. The `Swatch` component is shared by Shade studio and `/styleguide`.

### Interactive 3D bottle
- **Until T4.4** an empty niche and ledge in CSS (`aria-hidden`, final size) hold the bottle's place; T4.4 keeps them as the loading placeholder (J6). The bottle reads the ids from `ShadeProvider` outside the canvas and looks its materials up in `content/shades.ts` inside its own lazy chunk (J3).
- **Model:** procedural, no external `.glb`. It **matches the hero video bottle**: square glass body with rounded vertical edges (lofted from rounded cross-sections in `bottle-geometry.ts`), short threaded neck (stacked thin tori or a lathe profile), tall cylindrical blush-pink cap, on and upright, with a thin part of the neck showing under it (J19). Polish inside as a slightly smaller rounded box. Reference frames: `public/video/hero-desktop-poster.jpg`.
- **Materials:** glass `MeshPhysicalMaterial` (`transmission`, `thickness`, `ior ≈ 1.5`), polish with variable `color`, `metalness`, `roughness`, `clearcoat`. Chrome and cat-eye are presets in `content/shades.ts`.
- **Interaction:** our own drag code, no drei: the bottle turns, the camera stays. No zoom, no pan; the mouse can also tip the bottle a little, touch turns it sideways only and a vertical swipe scrolls the page. Automatic turn: a quarter turn in 4.5 s (**at most 5 s**) after the canvas first comes into view; a drag ends it, and it never restarts in the same page view (N3). There is no keyboard or single-tap way to turn it (accepted exception, J19). A swatch click lerps the colour over 400 ms.
- **Lighting:** light panels built in code, no HDR file, no CDN.
- **Background:** the niche is dark plum, so the glass and polish read clearly; the section around it is light blush (DS §3.1).
- **Performance:** `IntersectionObserver` mounts the canvas (R3F's `createRoot` instead of `<Canvas>`, 58 KB gzip less) when the section is 200 px from the viewport and pauses rendering (`frameloop="demand"`) when off-screen; `dpr={[1, 1.75]}`. Target ≤ 250 KB gzip for the whole 3D chunk.
- **Fallback:** ten pre-rendered AVIF images of the bottle, one per shade (gloss), for `prefers-reduced-motion`, low-end devices (`deviceMemory` ≤ 2 or save-data, J19), WebGL without graphics acceleration (J19) or no WebGL. Swatches switch between them. No CSS tinting, because it loses the rim light.
- **Accessibility:** canvas is `aria-hidden`; all meaning is in the swatch buttons and `LookSummary`.

### Design system (`/styleguide`)
- Modelled on Goran's example sheet (Brand Colors, Typography, Buttons, Inputs), adapted to this brand: brand colours, semantic colours, polish palette, type scale (Display, H1–H3, Body, Small, Caption with size / line-height), buttons (primary, secondary, icon; default / hover / focus / pressed / disabled), swatch, shape buttons, tabs, tag, price row, accordion, icons.
- Source of truth is the tokens in `globals.css`; the page only displays them, nothing duplicated.
- `noindex`, linked only from the footer.

## 7. Images and video

- Originals in `assets-src/` (`reference-only/` is never processed or published). `pnpm images` (`scripts/optimize-images.mjs`, `sharp`, T3.1) generates 480 / 768 / 1200 / 1920 px AVIF (q50) + WebP (q75) into `public/images/`, with a per-image quality override in the crop table where a texture makes a plate heavy (G3: about AVIF q42, WebP q65, PRD §10, 22 Dec, Z8), and strips all metadata (EXIF, ICC, XMP, IPTC); no upscaling, so a narrower original skips the larger widths. Art-directed `-mobile` sources stop at 1200 px, since a mobile plate is at most 335 CSS px wide (PRD §10, 22 Dec, Z5). Crops live in one table in the script, from `image-credits.md`. The marble mask (`public/images/marble-mask.avif`, DS §6) is greyscale with light veins and no alpha, so every `mask-image` that uses it sets `mask-mode: luminance` (Z4).
- **The hero video is done** (Dreamina, 10 Dec 2026) and already in `public/video/`:

| File | Format | Size |
|---|---|---|
| `hero-desktop.webm` / `.mp4` | 1920×1080, 24 fps, 6.04 s | 0.43 / 0.75 MB |
| `hero-desktop-poster.jpg` | first frame | 175 KB |
| `hero-mobile.webm` / `.mp4` | 720×1280, 24 fps, 6.04 s | 0.32 / 0.62 MB |
| `hero-mobile-poster.jpg` | first frame | 86 KB |
| `hero-desktop-poster.avif` / `.webp` | first frame, from the JPG by `pnpm images` (T3.1) | 22 / 34 KB |
| `hero-mobile-poster.avif` / `.webp` | same | 13 / 19 KB |

- **Markup:** the poster is a `<picture>` in the static HTML, so it is the LCP element with no CLS. Since T3.1 it holds mobile AVIF, WebP and JPG sources with `media="(orientation: portrait) and (width < 48rem)"`, then desktop AVIF and WebP sources, then the JPG `<img>`; both preloads point at the AVIF with `type="image/avif"`, so a browser without AVIF skips the preload and the `<picture>` fetches one WebP (PRD §10, 22 Dec, Z6). React does not preload an `<img>` inside `<picture>`, so the hero calls `ReactDOM.preload` once per poster with `imageSrcSet` (it mirrors the `<source srcSet>`, and a browser without `imagesrcset` support skips the preload rather than fetching a second poster) and complementary `media`: mobile `(orientation: portrait) and (width < 48rem)`, desktop `(orientation: landscape), (width >= 48rem)`, so exactly one poster downloads (PRD §10, 19 Dec). The client island `HeroVideo` then chooses the desktop or mobile video via `matchMedia` and places a `<video muted loop playsinline preload="none">` over the poster. It calls `play()` itself (no `autoplay` attribute) and fades in on the first `playing`, so a refused start leaves the poster and a truthful Play button. `<source media>` on `<video>` is not reliable across browsers, hence the client choice.
- **Gallery and studio `sizes`** (T2.5, T2.7; PRD §10, 22 Dec, Z9; derived from DS §5.2 margins 20 / 40 / 96 px, the fluid gutter and the 1200 px cap from 87rem, measured in Chromium by the auditor). Every gallery and studio `<img>` also sets `loading="lazy"`, `decoding="async"`, `width` and `height` from its `ImageSource`, and no `fetchpriority`, so it never competes with the poster.

| Image | `sizes` |
|---|---|
| Gallery plate, desktop source (every plate) | `(width >= 87rem) 384px, (width >= 64rem) calc((100vw - 232px) / 3), calc(50vw - 50px)` |
| Gallery `-mobile` source, large plate G4 | `calc(100vw - 40px)` |
| Gallery `-mobile` source, paired plates G2, G3, G6 | `calc(50vw - 28px)` |
| Plate with no `-mobile` source (one list) | G1: `(width < 48rem) calc(100vw - 40px), ` + the desktop list; G5, G7, G8: `(width < 48rem) calc(50vw - 28px), ` + the desktop list |
| Lightbox, below 768 px (every source on show is 4:5) | `(width < 48rem) and (orientation: portrait) min(calc(100vw - 40px), calc(80vh - 136px)), (width < 48rem) min(calc(100vw - 160px), calc(80vh - 73px))` |
| Lightbox, desktop 4:5 source | `(width >= 64rem) min(calc(100vw - 328px), calc(80vh - 108px)), min(calc(100vw - 200px), calc(80vh - 82px))` |
| Lightbox, desktop 3:2 source | `(width >= 64rem) min(calc(100vw - 328px), calc(150vh - 204px)), min(calc(100vw - 200px), calc(150vh - 154px))` |
| Studio, mobile 3:2 source | `calc(100vw - 40px)` |
| Studio, desktop source | `(width >= 87rem) 588px, (width >= 64rem) calc(50vw - 106px), calc(50vw - 50px)` |

  The lightbox strings come from the image box formulas in DS §7.18 (E1, E7). `min()` and `vh` inside `sizes` were checked in Chromium and WebKit (23 Dec); Firefox follows in T5.3. A `-mobile` `<source>` uses the first lightbox row; a plate without one puts that row before its desktop list.
  The range syntax matches the hero `<source media>` and needs Safari 16.4 or later (checked in T5.3). If the T2.5 or T2.7 layout differs from DS §5.2, re-derive the strings rather than copying them.
- **Skip video entirely** when `prefers-reduced-motion: reduce` or `navigator.connection?.saveData` is true. No video bytes are downloaded.
- **Pause/play button:** bottom-right corner of the hero on desktop, top-right corner of the poster on mobile (the falling drop crosses the lower right edge; see `docs/design-system.md` §9), 44×44 px hit area, icon swaps Play/Pause, `aria-label` "Pause background video" / "Play background video". Required because the loop runs for more than 5 seconds (WCAG 2.2.2).
- **Composition:** desktop has the bottle on the left and empty space on the right for the headline, inside the measured safe box in `docs/design-system.md` §9. Below 1024 px or in portrait there is **no text on the video**: the poster sits on top and a solid porcelain menu card overlaps it with the headline, subline, Call button and a "See prices" link (ink on the mobile reflection measures only 2.85:1).
- **Hero sizing:** desktop hero height `max(100svh - var(--header-h), 640px)`; the text block's top sits at 16% of the hero height; the headline is stored as two fixed lines (no automatic wrapping). Poster height on portrait phones `max(180px, min(100svh - 270px, 80vw + 32px))`, so the drop is seen landing above the card (J21); on landscape phones `clamp(180px, calc(100svh - 270px), 300px)`, and the mobile card order is headline, Call row, lead, so the card's Call stays above the bottom bar on a real phone (svh about 548 px at 375 wide). The arithmetic and the real-phone `svh` case are in `docs/design-brief.md` §4.2.
- **Loop:** Goran's originals play whole, with no crossfade (J21), so the pool of polish vanishes in one frame when the loop restarts. The process is in `scripts/encode-video.sh`; originals are in `assets-src/hero/`.

## 8. Quality targets

| Measure | Target |
|---|---|
| Lighthouse mobile | ≥ 90 Performance, 100 Accessibility, 100 Best Practices, 100 SEO (except the noindex warning) |
| LCP | < 2.5 s (4G) |
| CLS | < 0.05 |
| Client JS | ≤ 150 KB gzip (150,000 B) initial, measured as the chunks a modern browser downloads (the `noModule` polyfill chunk excluded), each `gzip -9 < file`, summed; 3D chunk ≤ 250 KB gzip, loaded later; the Lottie player and JSON get their own lazy budget in T4.3. Caps per task, on top of 139,976 B after T2.5: T2.6 3.7 KB, T2.10 1.5, T2.12 0.9, T4.1 0.9, T4.2 1.0, T4.3 loader 0.9, T4.4 loader 0.8; over a cap, ask Goran first (PRD §10, 21 Dec, M3; 23 Dec, J2) |
| Contrast | WCAG 2.2 AA, measured |

## 9. Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "preview": "serve out",
    "lint": "eslint .",
    "typecheck": "next typegen && tsc --noEmit",
    "test": "vitest run",
    "e2e": "playwright test",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "images": "node scripts/optimize-images.mjs",
    "og": "node scripts/build-og.mjs",
    "bottle": "node scripts/render-bottle.mjs",
    "lottie": "node scripts/build-lottie.mjs",
    "video": "bash scripts/encode-video.sh"
  }
}
```

`typecheck` runs `next typegen` first because `next-env.d.ts` and the route types (`LayoutProps`) are generated and gitignored, so a fresh CI checkout has neither. `test` is `vitest run` from T1.4 (`vitest.config.mts`, node environment, tests in `lib/**/*.test.ts` and `tests/**/*.test.ts`, `TZ` set to a far-off zone so any local-time code fails). Vitest's `/.vitest/` output folder is gitignored and Prettier-ignored. `e2e` is `playwright test` (T2.3b): `playwright.config.ts` collects `e2e/**/*.spec.ts`, serves the existing `out/` with the pinned `serve` (run `pnpm build` first; it refuses a stale `out/`), Chromium only (PRD §10, 21 Dec, X1). `images`, `lottie` and `video` arrive with the tasks that need them (T3.1, T3.4).

## 10. Git, CI, deploy

- `main` is always deployable; work on `feat/*` branches, PR into `main`, Conventional Commits.
- CI (`.github/workflows/ci.yml`, on pull requests and pushes to `main`): `pnpm install --frozen-lockfile` → `format:check` → `lint` → `typecheck` → `test` → `build` → check that `out/index.html` exists → `pnpm exec vitest run tests/built-html.test.ts` with `BUILT_HTML=required` (the built-HTML checks, which skip in the plain `test` step because `out/` does not exist yet; PRD §10, 17 Dec, R6). Next to it run four `e2e` jobs, each with a quarter of the suite (T2.3b, PRD §10, 21 Dec, X2; one job took 12 minutes): install, `build`, restore the Playwright browser cache keyed on the `@playwright/test` version, `pnpm exec playwright install --with-deps --only-shell chromium`, `pnpm e2e --shard=n/4` (Playwright serves the built `out/` itself). Node version from `.nvmrc`, pnpm version from `packageManager` in `package.json`. Actions are pinned to full commit SHAs with the version in a comment, and checkout runs with `persist-credentials: false`. `format:check` joined CI in T1.4.
- ESLint ignores `.claude/**` (agent definitions and worktrees) and `assets-src/**` (gitignored sources) in `eslint.config.mjs`; `.claude/worktrees/` is gitignored.
- Cloudflare: connect the GitHub repo, build command `pnpm build`, output `out/`. Preview deployment for every PR. Set `NEXT_PUBLIC_CF_BEACON_TOKEN` in production only.

## 11. Setup (VS Code)

The `nails-studio-starter.zip` package already contains `AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore`, `docs/`, `scripts/`, `public/video/` and `assets-src/`.

```bash
# 1. new Next.js project
pnpm create next-app@latest nails-studio --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*"
cd nails-studio

# 2. unzip the package OVER the project (replace README.md and .gitignore when asked)
unzip -o ../nails-studio-starter.zip -d .

# 3. check
pnpm dev

# 4. first commit and GitHub
git add . && git commit -m "docs: add spec, agent rules and hero video"
git remote add origin git@github.com:<your-user>/nails-studio.git
git push -u origin main
```

Then in Claude Code: *"Read AGENTS.md and docs/tasks.md and propose a plan for T0.2."*
