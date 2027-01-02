# Design system: Nails Studio (T0.3)

> Status: **v1.9, 24 Dec 2026**, for Goran's review with T2.6b (v1.8 approved by him, 24 Dec). Owner: design-lead.
> v1.9 addendum (realistic hand, Goran, PRD §10, 30 Dec, J24): §3.3 finish recipes for the hand, its fit and the wrist fade; §3.4 a soft shadow instead of the nail outline; new §7.10a skin tone picker; rounder almond tip (§7.9). Six skin tone colours in `content/shades.ts`, no new token.
> v1.9 addendum (new footer badge, Goran, 29 Dec, PRD §10, J21): the badge shows the hero bottle instead of the hand, with a cap-400 ring, so magenta-500 is left on the favicon ring only (§1.1); magenta re-measured (§2, §12). No new token, no change to any screen total.
> v1.9 changelog (T2.6b, Goran, PRD §10, 24 Dec, J12, J14): Shade studio is a blush-200 section (`bg-band`) with a blush-100 shade card and ink line art; only the bottle's niche and ledge stay plum; the plum scope is the lightbox alone, unchanged. `--color-contour` (now stone-500), `--color-niche` and `--color-ledge` are defined on `:root`; `--color-rule-strong` also draws the rule on blush-200 (§1, §3.1). The gloss highlight has a cream-100 stroke of its own (§3.3); swatches and nails on light read by the outline rule (§3.4). The Lottie clip is gone: the keep-out already keeps the line off the niche (§8.3). "Call to book this look" is secondary below 768 px, primary from 768 px (§7.1, §7.2). Every H2 is set at `"opsz" 18` (§4.3). Contrast (§10) and the section's magenta budget (§2) measured. No new hex value, no copy.
> v1.8 addendum (T2.6 hand sketch approved, Goran, PRD §10, 24 Dec, J7): §3.3 records the gloss highlight's path, width and cap, the French smile curve as a `clipPath`, the hand's fit, and the forearm fade from 768 px. No version bump: no new token, colour or copy, no contrast or budget changes.
> v1.8 changelog (T2.6 plan, Goran, PRD §10, 24 Dec, J6 to J10, and the J11 layout values, design-lead): two semantic roles on plum only, `--color-niche` (plum-800) and `--color-ledge` (plum-700), because the niche and ledge exist in CSS until T4.4 and stay as its loading placeholder (J6; §1.2, §1.3, §1.4, §3.1, §10.3, §12); the hand is one new drawing with five nails in the logo hand's style (J7, §3.3); T2.6 changes the look instantly, T4.1 builds the motion (J8, §3.3, §7.8 to §7.10); without JS the pickers are hidden (J9, §7.10); light text on plum is `antialiased` (J10, §1.4, §4.1 rule 6). J11: the cat-eye band's resting position and edges (§3.3); 4 px between a swatch's name and hex, the cell and card heights, and names on one line from 768 px (§7.8); 16 px between shape buttons and between finish words below 360 px, "Gloss" with a 44 px minimum width (§5.2, §7.9, §7.10); the "Shade" label is an accessible name only (§7.8). Two new roles, no new hex value, no copy, no contrast below AA, no budget change (nothing on plum is magenta).
> v1.7 addendum (T2.5 plan and review, Goran, PRD §10, 23 Dec 2026, E1 to E13): §7.18 lightbox written in full: the opener is an `<a>` plate to its largest desktop WebP with `aria-haspopup="dialog"`, no hover state, the standard focus ring (E2, E8); the dialog is the scrim, a bare-scrim click closes it (E1); three layouts (below 768 px portrait and landscape with Previous, the counter and caption, and Next in one bottom row; from 768 px Previous and Next beside the image, the counter and caption under it), the image box formula `min(100%, Wb, Hb * r, cap)` with safe areas, the cap at the largest file (1920 px, 1200 px for G6 and `-mobile`), the fit measured from 320 × 568 to 1920 × 1080, 200% text and long captions, and widths for the Tech §7 `sizes` (E1, E7); buttons in the plum icon variant with 24 px icons, focus on Close, Tab wrap, no disabled state (E3, E4, E6); one live region for counter and caption (E5); no motion until T4.1. §7.5: the plum disabled style is `/styleguide` only (E4). §7.12 and §10.3: rose-300 ring on the lightbox scrim measured, 8.14:1, and the cream-100 border on the scrim listed, 13.39:1. No version bump: no new token, colour or copy, no contrast below AA, no budget change (the lightbox holds no magenta). E9 is code structure only and E10 is brief §4.6. After the T2.5 review: slides mount on the first open, the page scroll lock with a classic scrollbar, the counter and caption also describe the dialog, swipe and pinch-zoom panning, parts never overlap up to 200% text size, with or without the WCAG 1.4.12 text spacing, Back does not close the viewer (E13), and G7's third caption line at 320 px is under its plate, not in the viewer (E12).
> v1.7 addendum (T3.1 FE half, Goran, PRD §10, 22 Dec, Z4): §6 marble watermark: the mask file is greyscale with light veins and no alpha, so every `mask-image` that uses it sets `mask-mode: luminance` (Tech §7). No version bump: no token, colour, opacity, contrast or budget changes.
> v1.7 addendum (T2.4 plan, Goran, PRD §10, 21 Dec, S4, S5, S7 to S14): §7.11 bundle toggle and result: nothing selected at rest, the hint `offers.hint.none` shows (S4); an invisible `aria-hidden` stack of all 8 results fixes the result cell's height (S5); without JS a static list of the three discount results replaces the group and the result, style set here (S7); the numeral is capped at its column with `min(var(--text-numeral), 50cqi)`, measured (S8); from 1024 px the whole result column is right-aligned, the Gift on the note's aligned edge (S9); spacing confirmed on the scale (S10); square box, inline tick and the underline at the word box's bottom (S11); the Offers Call is the standard secondary, no icon, name "Call to book" (S12); T2.4 ships no motion, T4.1 hooks (S14). §4.1 rule 4 names the Offers result column as the third right-aligned exception (S9). §1.1, §1.3, §10.1, §10.3: `::selection` on every `bg-band` surface is blush-300, ink 8.99:1 (S13). No version bump: the convention bumps for a new token or role (v1.6, v1.7), and this adds none; blush-300 gains one use. No new token, no copy, no contrast below AA, no budget increase (the S8 cap and the no-JS list only lower magenta).
> v1.7 addendum (T3.1 image decisions, Goran, PRD §10, 21 Dec, W3): §6 marble watermark: the vein mask may come from a free stock photo (Unsplash or Pexels) as well as own or AI work, and it is one non-repeating mask per surface (`mask-size: cover`), not a repeating tile. No version bump: no token, colour, opacity, contrast or budget changes.
> v1.7 addendum (T2.3 plan and spec gaps, Goran, PRD §10, 21 Dec, K1, K3 to K7, K10, K11, L1, L2): §7.6 tabs: T2.3 ships a static underline per tab (an `aria-selected` pseudo-element) and T4.1 brings the single sliding indicator, static under reduced motion (K4); tab buttons 8 px top and bottom, hairline to the panel's first content 24 px (K5); the hairline spans the panel width, to the content edge from 1024 px and 8 px short of it below (K6); without JS the tablist is hidden and all four panels show with h3 labels (K1); below 768 px a tab selected from a Services row is scrolled fully into view horizontally (K3). §7.7 price row: each row is its own grid, so only the Nail Art row's minutes sit further left (K11); a wrapped name carries the leader and price on its last line (K10); rows are a list and minutes print the content string verbatim (K7); the Nails note spacing (K5). T2.3 spec gaps (PRD §10, 21 Dec): from 1024 px the top edge of the tab buttons is level with the top of the eyebrow line (L1, brief §4.4); the no-JS h3 labels are Tab style, 24 px to their panel's content, 48 px between panels (L2, §7.6). T2.3 review (PRD §10, 21 Dec, M1, M2): §7.7 a wrapped name's leader starts right after its last word, 16 px minimum kept (M1), and the builder's unstated values are recorded (8 px column gap, 16 px leader minimum, no extra mobile gap above the minutes, the note rule at `0.5lh` in fg-muted); §7.6 without JS the panels keep `role="tabpanel"` and `tabindex="0"` (M2); §6 the hairline usage list no longer names the eyebrow rule, which is stone-500. No colour, contrast, copy or budget changes.
> v1.7 changelog (T1.5 review R5, Goran, PRD §10, 20 Dec): two semantic roles for the secondary button, `--color-secondary-hover` (blush-100 on light, plum-800 on plum) and `--color-secondary-pressed` (blush-300 on every light section, plum-700 on plum). Option C: the light pressed fill is blush-300, not blush-200, so a tap on the Offers blush-200 band still changes the fill (1.28:1 against the band, 1.67:1 against porcelain), with ink on it at 8.99:1; blush-300 is no longer decorative-only for this one fill. The light, on-media and lightbox icon buttons' hover reads `--color-secondary-hover` (§1.1, §1.2, §1.3, §1.4, §7.2, §7.3, §7.5, §10.1, §10.2, §10.3). §1.1 blush-200 role text corrected (disabled primary fill). `globals.css` and `Button.tsx` pick the roles up in T2.3 (frontend-engineer). No other colour, contrast or budget changes.
> v1.6 changelog (T1.5 plan, Goran, 17 Dec): `--color-rule-strong` (blush-300) for the bottom bar's top rule (§1.1, §1.3, §6, §7.17, §10.3); bottom-bar padding on `body`, not `main` (§5.1). No colour, contrast or budget changes.
> v1.6 addendum (T2.1 plan, Goran, PRD §10, 19 Dec): §5.2 notes that the column gutter follows the fluid `--spacing-gutter` token (about 19 px at 768 and 21 px at 1024, 24 px only from 1440), so the grid table's 24 px is the cap. No colour, contrast or budget changes.
> v1.6 addendum (T1.5 review, Goran, PRD §10, 17 Dec): `html` carries `scroll-padding-top: calc(var(--header-h) + 8px)` and `scroll-padding-bottom: calc(var(--bottombar-h) + 8px)`, so a focus ring (5 px) is never drawn under the header or the bar, and sections use `scroll-margin-top: 8px`, so anchors still land at `--header-h` + 16 px (§5.1); outer margins respect the left and right safe-area insets through `--outer-margin`, `--outer-left` and `--outer-right` (§1.4, §5.1, §5.2). No colour, contrast or budget changes.
> v1.5 addendum (Goran, PRD §10, 14 Dec, T3.3): §8.1 drops `vector-effect` from the icon attributes (the `--icon` size variable keeps the line at 1.25 px), Play and Pause have no micro-motion of their own, T3.3b adds Arrow, Close and Chevron.
> 15 Dec addendum (Goran, PRD §10, T1.3 review): §3.3 French smile at 72% of nail length is measured from the cuticle.
> 15 and 16 Dec addendum (Goran, PRD §10, T3.3 review): §8.1 every icon `<path>` is one continuous stroke and icons are balanced from 20 px; Lash and Wax are used at 32 px and up.
> v1.5 changelog (Goran, PRD §10, 13 Dec, point 1): the disabled split is named as three semantic roles, `--color-disabled-fg`, `--color-disabled-fg-outline` and `--color-disabled-border` (§1.3, §1.4, §7); no colour, contrast or budget changes; §7.12 focus rule and §1.4 role-reading rule corrected for the plum scope, font tokens in `@theme inline`, plum scope paints itself (PRD §10, 14 Dec).
> v1.4 changelog (T0.5 picks, Goran, PRD §10, 12 Dec): the logo roles are the "Nails Studio" signature in Great Vibes ("Nails" magenta-600, "Studio" stone-500) and the badge with magenta-600 nails and brush and a cap-400 polish swoosh (§1.1); the allowed-magenta list gains the badge nails and brush, and the header allowance rows become the header wordmark with measured values (§2); the header shows the signature wordmark at every width, 219 × 46 from 1024 px and 129 × 27 below, with no mark, and the 768 px fit is re-checked (§7.16); the T0.5 constraints become measured facts plus render caps (§12). No total changes.
> v1.3 changelog (from the T0.4 brief review, approved by Goran): one magenta-budget basis, the area above the bottom bar on phones, with the 375 px numbers restated (§2); P2 no magenta button in the Offers band, no magenta Call in Visit below 768 px, compact icon-free Call on the mobile 404 (§2, §12); P3 the Lottie holds at most 700 px² of magenta at any scroll position below 768 px (§12); P4 the Lottie layer is clipped out of the plum section, so no magenta is drawn on plum (§2, §8.3).
> v1.2 changelog: (A) header anchors from 768 px with a compact Call, 768 px magenta budget and nav fit measured (§2, §7.16); (G) range prices stored as `{ min, max, unit }` (§7.7); (C) focus rings may reach 5 px into the Lottie margin, tab scroller padding (§5.2, §7.6); (E) desktop hero safe box widened to x 94% after measuring all 12 frames (§4.5, §9, §10.4). Round 3 nits N1 to N5: column 12 peak corrected for the 1200 px cap, `stroke-dashoffset` in the state rules, "See prices" on the menu card, menu card and header wording, logo-mark cap below 1024 px.
> Direction: **A, Menu Card** (`docs/design-directions.md`), with the nail-outline shape buttons from B.
> `Tech.md` §3 points here for every token value. The indicative values in `design-directions.md` are replaced by this file.
> Every contrast ratio here is **measured** with the WCAG 2.x relative-luminance formula, not estimated. Hero numbers come from the two posters plus 12 frames sampled evenly from each hero video (§10).

## 0. Principles in one screen

1. **The page is a printed menu.** Flat porcelain paper, aubergine ink, hairline rules, tabular figures. Depth comes from type and space, not from shadows or gradients.
2. **One line weight.** Bodoni hairlines, 1.25 px icons, the 1.25 px Lottie pen line and 1 px rules all read as the same pen.
3. **Magenta is ink, not paint.** It marks the Call button, links, the active tab, focus and the Lottie line. Never a background area larger than a button, never body text, never on the video.
4. **One dark stage.** Every section is light. The only plum on the page is the niche behind the 3D bottle, where the two-boundary rule holds (§3.4); the lightbox opens on plum over the page.
5. **Interaction states change only `transform`, `opacity`, colour and `stroke-dashoffset`.** Never size, padding, border width or layout.

---

## 1. Colour tokens

Names map 1:1 to Tailwind 4 `@theme` variables, so `--color-ink-900` gives `text-ink-900`, `bg-ink-900` and so on. No pure `#000` or `#fff` anywhere.

### 1.1 Light palette (every section)

| Token | Hex | Role | Notes |
|---|---|---|---|
| `--color-porcelain-50` | `#FAF6F3` | Page background, label on magenta | The "paper" |
| `--color-blush-100` | `#F3E9E5` | Surface: cards, the shade card; hover fill of secondary, light and on-media icon buttons (`--color-secondary-hover`); in the logo badge: the bottle's glass and the gloss lines on the cap and the polish | Paper blush |
| `--color-blush-200` | `#EBD5D2` | Background of the Offers band and Shade studio, hairlines, disabled primary fill, `::selection` (except on `bg-band` surfaces) | Dry blush |
| `--color-blush-300` | `#DDB9B7` | Dot leaders (`--color-leader`), bottom bar top rule and the rule on blush-200 (`--color-rule-strong`), pressed fill of secondary buttons (`--color-secondary-pressed`), `::selection` on `bg-band` surfaces (S13) | Decorative only, except the secondary pressed fill and the band `::selection` (ink on it 8.99:1, v1.7, S13) |
| `--color-cap-400` | `#E8A9B3` | Bottle cap blush: 3D cap, Lottie motifs; in the logo: the ring, the bottle cap and the lotus of the badge, and the favicon lotus | Decorative only, never behind text |
| `--color-stone-300` | `#CDC3C3` | Disabled borders | Decorative only |
| `--color-stone-400` | `#968A8C` | Disabled secondary label | Inactive components only (exempt) |
| `--color-stone-500` | `#675B5E` | Muted text, eyebrows, minutes, inactive tabs, swatch contour ring (`--color-contour`), marble vein tint; in the logo: "Studio" in the signature wordmark and the two rules beside the badge lotus | Warm grey from the logo (`#675B5B`), nudged warmer |
| `--color-ink-900` | `#2B1D22` | Text, icons, secondary button border, focus ring on media, Shade studio nail shading; logo line art (bottle, cap, brush and lotus contours) | Aubergine ink |
| `--color-magenta-500` | `#C1375C` | Favicon ring only (`logo-mark.svg`); the badge ring is cap-400 (PRD §10, J21) | **Never text, never a fill, never a texture** |
| `--color-magenta-600` | `#A3245A` | Accent: primary button, links, active underline, focus ring, Lottie line; in the logo: "Nails" in the signature wordmark, and the polish, brush and drop of the badge | Deep polish magenta |
| `--color-magenta-700` | `#8A1C4B` | Hover of anything magenta | |
| `--color-magenta-800` | `#70163C` | Pressed of anything magenta | |
| `--color-sage-700` | `#33694E` | "Open now" dot | The only non-brand hue; a quiet bottle green so "open" does not look like an error or a sale |

### 1.2 Plum palette (the bottle's niche and the lightbox only)

| Token | Hex | Role |
|---|---|---|
| `--color-plum-950` | `#2A1420` | Lightbox scrim (at 96%), background of the plum scope |
| `--color-plum-900` | `#361B2A` | Surface of the plum scope (not used on the site today) |
| `--color-plum-800` | `#47263A` | **Niche** (`--color-niche`): the flat backdrop rectangle behind the 3D bottle; hover fill of the lightbox icon buttons (`--color-secondary-hover`) |
| `--color-plum-700` | `#5A3249` | **Ledge** (`--color-ledge`): the flat shelf the bottle stands on; hairline and pressed fill of the plum scope (not used today) |
| `--color-plum-400` | `#B596A5` | Disabled icon on plum (`/styleguide` only) |
| `--color-plum-300` | `#CBB3BE` | Lightbox counter |
| `--color-cream-100` | `#F6EBE8` | Text, icons and icon button borders in the lightbox; rim light on the bottle |
| `--color-rose-200` | `#F6C4D5` | Accent hover of the plum scope (not used today) |
| `--color-rose-300` | `#F0A6C0` | Lightbox focus ring, accent of the plum scope; fill light on the bottle (§3.4) |
| `--color-rose-400` | `#E58BAF` | Accent pressed of the plum scope (not used today) |

Why rose and not magenta on plum: magenta-600 on plum-950 measures **2.43:1**, so it fails as text and as a focus ring. Rose-300 is the same hue family lifted to 8.96:1. The plum scope keeps its full set of roles, so nothing placed in the lightbox can fall back to a light value.

### 1.3 Semantic roles

Components use the semantic names, never the palette names. The lightbox swaps the values by scope (`data-surface="plum"` on the dialog), so the same component works on light and on plum. Shade studio needs no scope: it is a `bg-band` section and uses the light values.

| Semantic token | Light value | Plum value | Use |
|---|---|---|---|
| `--color-page` | porcelain-50 | plum-950 | Page background |
| `--color-surface` | blush-100 | plum-900 | Cards, panels |
| `--color-band` | blush-200 | (not used) | Background of the blush sections: Offers and Shade studio |
| `--color-fg` | ink-900 | cream-100 | Text, icons |
| `--color-fg-muted` | stone-500 | plum-300 | Secondary text, eyebrows, minutes |
| `--color-accent` | magenta-600 | rose-300 | CTA fill, links, active indicators |
| `--color-accent-hover` | magenta-700 | rose-200 | |
| `--color-accent-pressed` | magenta-800 | rose-400 | |
| `--color-on-accent` | porcelain-50 | ink-900 | Label on the accent fill |
| `--color-border-strong` | ink-900 | cream-100 | Secondary button border, component boundaries |
| `--color-secondary-hover` | blush-100 | plum-800 | Hover fill of secondary buttons and of light, on-media and plum icon buttons (§7.2, §7.3, §7.5) |
| `--color-secondary-pressed` | blush-300 | plum-700 | Pressed fill of secondary buttons (§7.2, §7.3); blush-300 on every light section, the blush-200 ones included (v1.7, option C) |
| `--color-contour` | stone-500 | (not used) | Swatch contour ring (§3.4) |
| `--color-map-minor` | stone-400 | (not used) | Minor streets on the Visit map, 1 px, decorative (brief §4.11) |
| `--color-niche` | plum-800 | (not used) | Shade studio niche, the backdrop behind the bottle (§3.1) |
| `--color-ledge` | plum-700 | (not used) | Shade studio ledge, the bottom 18% of the niche (§3.1) |
| `--color-hairline` | blush-200 | plum-700 | Decorative rules on porcelain (on blush-200 use `--color-rule-strong`) |
| `--color-leader` | blush-300 | (not used) | Price dot leaders |
| `--color-rule-strong` | blush-300 | (not used) | Bottom bar top rule; the rule above the summary in Shade studio, because the blush-200 hairline vanishes on blush-200 (decorative) |
| `--color-focus` | magenta-600 | rose-300 | Focus ring |
| `--color-focus-media` | ink-900 | (not used) | Focus ring over the hero video |
| `--color-open` | sage-700 | (not used) | Open-now dot |
| `--color-closed` | stone-500 | (not used) | Closed ring dot |
| `--color-disabled-bg` | blush-200 | plum-900 | |
| `--color-disabled-fg` | stone-500 | plum-300 | Disabled label on a filled button (primary) |
| `--color-disabled-fg-outline` | stone-400 | plum-400 | Disabled label and icon on outline/secondary buttons |
| `--color-disabled-border` | stone-300 | plum-700 | Disabled outline border |
| `--color-marble-vein` | stone-500 | (not used) | Marble watermark tint (§6) |

`--color-contour`, `--color-niche` and `--color-ledge` are defined on `:root` only (private `--contour`, `--niche`, `--ledge`). The niche and ledge are plum on a light section, so they are roles of their own and not button states or scope values: the niche's colour is held by the two-boundary rule (§3.4).

`::selection`: background blush-200, text ink-900 (11.51:1).

`::selection` on the band (PRD §10, 21 Dec, S13): on every surface painted `bg-band` (the Offers band and Shade studio) the selection background is **blush-300**, text ink-900 (**8.99:1**), because the default blush-200 selection on blush-200 measures 1.00:1 and vanishes. The fill stands 1.28:1 off the band, the same pair as the secondary pressed fill (option C), and 1.50:1 off the blush-100 shade card. Selected magenta text (the numeral) turns ink-900 like all selected text, since the global rule sets the colour. It is written once in `app/globals.css`, next to the global rule and in the same layer, keyed on the surface rather than on a component: `.bg-band::selection, .bg-band ::selection { background-color: var(--color-blush-300); }` (specificity 0,1,1 beats the global 0,0,1). Any future `bg-band` surface picks it up with no extra class; the plum scope is unaffected.

### 1.4 `@theme` mapping for T1.2

T1.2 copies this into `app/globals.css`. Where each kind of token lives:

| Kind | Where | Why |
|---|---|---|
| Palette colours, `--text-*`, `--radius-*`, `--shadow-*`, `--ease-*`, `--container-content`, and the fluid `clamp()` spacing tokens (`--spacing-section`, `--spacing-gutter`, `--spacing-lane`) | `@theme` | Tailwind namespaces; one value for every width (fluid values are a single `clamp()`) |
| Semantic colour roles (§1.3) | plain custom properties on `:root` and `[data-surface="plum"]`, registered with `@theme inline` | So utilities read the scoped value inside the lightbox |
| Font tokens (`--font-display`, `--font-body`, §4) | `@theme inline` | They reference the `next/font` variables (`--font-bodoni`, `--font-figtree`) set on `<html>`, so they must resolve where used (Next 16 font guide) |
| Values that change at a breakpoint (`--header-h`, `--bottombar-h`, `--outer-margin`) | `:root` with media queries (Tech §3) | `@theme` values cannot change per breakpoint |
| Non-namespace tokens (`--duration-*`, `--stagger`, `--reveal-distance`, `--opacity-marble`) | `:root` | Tailwind has no namespace for them; use as `duration-(--duration-reveal)` |

```css
@import "tailwindcss";

@theme {
  --color-porcelain-50: #faf6f3;
  --color-blush-100: #f3e9e5;
  --color-blush-200: #ebd5d2;
  --color-blush-300: #ddb9b7;
  --color-cap-400: #e8a9b3;
  --color-stone-300: #cdc3c3;
  --color-stone-400: #968a8c;
  --color-stone-500: #675b5e;
  --color-ink-900: #2b1d22;
  --color-magenta-500: #c1375c;
  --color-magenta-600: #a3245a;
  --color-magenta-700: #8a1c4b;
  --color-magenta-800: #70163c;
  --color-sage-700: #33694e;
  --color-plum-950: #2a1420;
  --color-plum-900: #361b2a;
  --color-plum-800: #47263a;
  --color-plum-700: #5a3249;
  --color-plum-400: #b596a5;
  --color-plum-300: #cbb3be;
  --color-cream-100: #f6ebe8;
  --color-rose-200: #f6c4d5;
  --color-rose-300: #f0a6c0;
  --color-rose-400: #e58baf;
  /* type, spacing, radii, shadows, easing: see §4 to §8 */
}

:root {
  --page: var(--color-porcelain-50);
  --fg: var(--color-ink-900);
  --disabled-fg: var(--color-stone-500);
  --disabled-fg-outline: var(--color-stone-400);
  --disabled-border: var(--color-stone-300);
  --secondary-hover: var(--color-blush-100);
  --secondary-pressed: var(--color-blush-300);
  --contour: var(--color-stone-500);
  --map-minor: var(--color-stone-400);
  --niche: var(--color-plum-800);
  --ledge: var(--color-plum-700);
  /* ...every semantic role from §1.3, light values */
}
[data-surface="plum"] {
  --page: var(--color-plum-950);
  --fg: var(--color-cream-100);
  --disabled-fg: var(--color-plum-300);
  --disabled-fg-outline: var(--color-plum-400);
  --disabled-border: var(--color-plum-700);
  --secondary-hover: var(--color-plum-800);
  --secondary-pressed: var(--color-plum-700);
  /* ...plum values */
}

@theme inline {
  --color-page: var(--page);
  --color-fg: var(--fg);
  --color-disabled-fg: var(--disabled-fg);
  --color-disabled-fg-outline: var(--disabled-fg-outline);
  --color-disabled-border: var(--disabled-border);
  --color-secondary-hover: var(--secondary-hover);
  --color-secondary-pressed: var(--secondary-pressed);
  --color-contour: var(--contour);
  --color-niche: var(--niche);
  --color-ledge: var(--ledge);
  /* ...one line per semantic role */
  --font-display: var(--font-bodoni), "Bodoni 72", Didot, Georgia, serif;
  --font-body: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
}

@layer base {
  h2 {
    font-variation-settings: "opsz" 18; /* J14, §4.3 */
  }
  [data-surface="plum"] {
    background-color: var(--page);
    color: var(--fg);
    -webkit-font-smoothing: antialiased; /* J10, §4.1 rule 6 */
    -moz-osx-font-smoothing: grayscale;
  }
}
```

**Reading semantic roles in hand-written CSS.** Hand-written CSS reads semantic roles with `--theme(--color-x inline)` or the private `--x`, never `var(--color-x)`, which would keep the light value inside `[data-surface="plum"]`. Utilities are already correct; palette tokens may be read with `var()`. (Why: `@theme inline` declares `--color-focus: var(--focus)` on `:root`, and a custom property that references another is computed where it is declared, so `var(--color-focus)` inside the plum scope inherits the resolved light value, magenta-600 at 2.43:1 on plum-950. `--theme(--color-focus inline)` compiles to `var(--focus)`, which resolves per scope. Utilities such as `text-fg`, `bg-page` and `outline-focus` already compile to `var(--x)`.)

**The plum scope paints itself.** `[data-surface="plum"]` sets its own background (`page`) and text colour (`fg`) in the base layer, so the lightbox is never ink on plum by accident, even before a component adds a utility.

---

## 2. Where magenta may appear

| Allowed | Not allowed |
|---|---|
| Primary button fill (Call) | Section or band backgrounds |
| Text links and their underline | Body text, headings, the italic headline word |
| Active tab and nav underline, bundle tick, the selected ring and underlines in Shade studio | Any text over the hero video (1.89 to 2.47:1 measured, §10.4) |
| Focus ring on light backgrounds | Anything on plum (2.43:1): the niche and the lightbox; use rose-300 there |
| The Lottie line and its motif strokes | Icon strokes outside a magenta button |
| The `%` numeral in Offers | Shadows, gradients, glows |
| Logo: "Nails" in the signature wordmark, and the polish, brush and drop of the badge (all magenta-600). The badge ring is cap-400 (PRD §10, J21); the favicon ring is magenta-500 and not on the page | |

**Budget: magenta covers under 3% of any screen at 1440, 1024, 768 and 375 px. The mobile sticky bottom bar is excluded** (Goran, 11 Dec): its Call cell is the one deliberate magenta block on a phone and sits outside the count. Focus rings are transient and not counted either. **Only brand magenta counts** (magenta-500 to magenta-800). Polish colours from `content/shades.ts`, the Magenta shade `#940A4B` included, are the visitor's pick shown on a nail, a swatch or in the bottle: content, like a photo, so they are not counted.

**One basis (v1.3).** The budget is measured against the **visible content area of the layout viewport**: on phones (below 768 px) that is the area **above the bottom bar**, 375 × 603 = 226,125 px² at 375 × 667, so 3% is 6,783.75 px²; from 768 px up there is no bottom bar and the area is the full viewport. The basis is the QA viewport size (375 × 667, 768 × 1024, 1024 × 768, 1440 × 900), not a real browser with its toolbars. Widths below 375 px (for example 320) are outside the budget widths and are reported for information only.

**Where magenta may not go, by section (P2, v1.3):** no magenta button anywhere in the Offers band, at any width (Offers uses the secondary Call); no magenta Call button in Visit below 768 px (the phone number is a magenta `tel:` link there and the bottom bar carries Call); the mobile 404 uses the compact, icon-free primary Call. In Shade studio "Call to book this look" is the secondary button below 768 px and the magenta primary from 768 px (J14). No magenta falls on plum: the Lottie line never reaches the niche (§8.3).

Measured for the first screen at **375 × 667**. Text widths were measured from the actual Figtree and Bodoni Moda font files with CoreText; glyph area is the rendered alpha coverage.

| Element | Size | Magenta area |
|---|---|---|
| Hero menu card "Call to book": compact primary, **no icon below 768 px**, 20 px padding | 129 × 44 px (label measured at 88.9 px) | 5,676 px² |
| "See prices" text link: glyph coverage plus a 1 px underline | label 77.2 px wide | 460 px² |
| Header wordmark (allowance; T0.5 measured 281.0 px² alpha-weighted, 281.3 px² geometric upper bound) | 129 × 27 px | ≤ 300 px² |
| Lottie at its first frame (allowance; the line is undrawn at scroll 0, the brush head is stone-500) | | ≤ 50 px² |
| Header Call button | not shown below 768 px (the bottom bar carries it) | 0 |
| **Total** | | **6,486 px² = 2.87% of the 375 × 603 area above the bottom bar** (the v1.3 basis; 2.59% of the whole 375 × 667 screen, for reference only) |

So the mobile hero Call button must stay compact and icon-free: the standard 48 px button with icon (165 × 48 px) would bring the total to 3.86% of the area above the bar.

Measured for the first screen at **768 × 1024** (tablet portrait, header anchors shown from 768 px, §7.16). Below 1024 px the hero uses the menu-card layout (§9 item 6), so "See prices" is a magenta link here too. Same method as the 375 px table.

| Element | Size | Magenta area |
|---|---|---|
| Hero menu card Call: **standard** primary with icon (the compact, icon-free variant is for below 768 px only, §7.1) | 165 × 48 px (24 + 20 icon + 8 + 88.9 label + 24 = 164.9) | 7,920 px² |
| "See prices" text link: glyph coverage 383 px² plus a 1 px underline 77 px² | label 77.2 px wide | 460 px² |
| Header Call, compact with icon | 97 × 44 px (20 + 20 icon + 8 + 28.1 label + 20 = 96.1, rounded up) | 4,268 px² |
| Active nav underline, worst case: the widest label "Shade studio" (90.2 px). At scroll 0 no item is current, because the hero is not a nav section | 90.2 × 2 px | 181 px² |
| Header wordmark (allowance; same 56 px header as mobile, so the same size; measured 281.0 / 281.3 px²) | 129 × 27 px | ≤ 300 px² |
| Lottie at its first frame (allowance) | | ≤ 50 px² |
| **Total** | | **13,179 px² = 1.68% of 768 × 1024** |

The total stays under 3% for any 768 px wide viewport at least 572 px tall (13,179 / 0.03 / 768 = 572) and, at 1023 px wide, at least 430 px tall (13,179 / 0.03 / 1023 = 429.4).

At **1024 × 768** (desktop layout, text on the video): hero Call with icon 7,920 px², header Call compact with icon 4,268 px², header wordmark allowance ≤ 1,200 px² (219 × 46 px, measured 815.1 px² alpha-weighted, 816.7 px² geometric upper bound), nav underline worst case 181 px², Lottie ≤ 50 px², "See prices" in ink on the video (0). Total ≤ 13,619 px² = **1.73%**.

At **1440 × 900**: the same elements, so the same total ≤ 13,619 px² = **1.05%** ("Call" measured at 28.1 px).

**Shade studio screen (v1.9).** Worst case at every width: the selections with the longest labels ("Midnight black", "Almond", "Cat-eye"), all magenta in the section counted as if on one screen. Label widths, the ring and the Call box (231.7 × 48 px) measured in Chromium; header and Lottie allowances as in brief §4.5.

| Element | 375 × 667 | 768 × 1024 | 1024 × 768 | 1440 × 900 |
|---|---|---|---|---|
| Selected swatch ring, 2 px | 301.6 | 351.9 | 351.9 | 351.9 |
| Selected skin tone ring, 2 px (J24) | 226.2 | 226.2 | 226.2 | 226.2 |
| Swatch name underline, 1 px | 88.5 | 94.3 | 95.8 | 98.5 |
| Shape underline, 2 px | 97.2 | 99.6 | 101.4 | 104.2 |
| Finish underline, 2 px | 124.0 | 129.2 | 132.8 | 138.6 |
| "Call to book this look" | 0 (secondary) | 11,121.6 | 11,121.6 | 11,121.6 |
| Header Call and nav underline | 0 | 4,449 | 4,449 | 4,449 |
| Header wordmark (allowance) | 300 | 300 | 1,200 | 1,200 |
| Lottie mid-page (allowance) | 700 | 1,120 | 1,350 | 1,515 |
| **Total, px²** | **1,837.5** | **17,891.8** | **19,028.7** | **19,205.0** |
| **Share** | **0.81%** of 375 × 603 | **2.28%** | **2.42%** | **1.48%** |

A full-width magenta Call at 375 px would be 335 × 48 = 16,080 px², 7.11% on its own. That is why it is the secondary button there; the bottom bar carries the magenta Call.

**Logo magenta, measured (T0.5, 12 Dec; badge 29 Dec, PRD §10, J21).** Rasterised with `sharp` at the real render size; "alpha-weighted" sums magenta-500 and magenta-600 pixels by coverage (the wordmark and the mark have no overlapping elements); for the badge it is **occlusion-aware coverage**: magenta drawn black and every other element white on a white page, so the ink contours still cover the magenta they overlap. The "geometric upper bound" renders only the magenta elements at 8× with their ink contours removed. The totals above keep the allowances, so they do not change.

| File, render size | Where | Alpha-weighted | Geometric upper bound | Cap |
|---|---|---|---|---|
| `logo-wordmark.svg`, 129 × 27 px | Header at 375 and 768 px (every width below 1024) | 281.0 px² | 281.3 px² | ≤ 300 px² |
| `logo-wordmark.svg`, 219 × 46 px | Header at 1024 and 1440 px | 815.1 px² | 816.7 px² | ≤ 1,200 px² |
| `logo.svg` (badge), 156 × 156 px | Footer, every width | 1,033.4 px² (occlusion-aware) | 1,079.0 px² | ≤ 1,200 px² |
| `logo-mark.svg`, 36 × 36 px | Favicon source only, not on the page | 238.2 px² | 238.5 px² | (not counted) |

---

## 3. Shade studio: colours and polish palette

### 3.1 Section colours

A light section on `bg-band`, with the light values of §1.3. No scope of its own.

| Part | Role | Token | Hex |
|---|---|---|---|
| Background | `--color-band` | blush-200 | `#EBD5D2` |
| Shade card panel | `--color-surface` | blush-100 | `#F3E9E5` |
| Niche (backdrop behind the bottle) | `--color-niche` | plum-800 | `#47263A` |
| Ledge (shelf under the bottle) | `--color-ledge` | plum-700 | `#5A3249` |
| Text | `--color-fg` | ink-900 | `#2B1D22` |
| Muted text, inactive shapes and finish words | `--color-fg-muted` | stone-500 | `#675B5E` |
| Selected ring and underlines, primary Call | `--color-accent` | magenta-600 | `#A3245A` |
| Focus ring | `--color-focus` | magenta-600 | `#A3245A` |
| Swatch contour ring, 1 px | `--color-contour` | stone-500 | `#675B5E` |
| Rule above the summary, 1 px | `--color-rule-strong` | blush-300 | `#DDB9B7` |
| Secondary Call, hover / pressed | `--color-secondary-hover` / `--color-secondary-pressed` | blush-100 / blush-300 | `#F3E9E5` / `#DDB9B7` |
| Rim light (3D) | palette token | cream-100 | `#F6EBE8` |

The niche is a flat rectangle (4:5, radius 2 px, no glow, no gradient) behind the bottle; the ledge is the bottom 18% of the niche.

- **In CSS (J6).** Until T4.4 the niche and ledge are two empty boxes painted with `--color-niche` and `--color-ledge`, `aria-hidden`, at the final size (brief §4.7). T4.4 keeps them as the loading placeholder, so nothing shifts when the canvas arrives.
- **In the 3D scene, from T4.4.** The niche and ledge are also unlit planes **inside the scene** (`MeshBasicMaterial`, `toneMapped={false}`), so their on-screen colour equals the hex exactly and the glass transmission has something to refract. They use the same two values as the roles, plum-800 and plum-700, so the change from the placeholder to the canvas shows no colour step. The static fallback image uses the identical niche and ledge.
- **Drag hint (J6).** "Drag to turn the bottle" is rendered only while a live canvas is mounted: not in T2.6, not with the static fallback, not without JS. From 768 px its line is reserved from T2.6 on, so showing it moves nothing (brief §4.7).

### 3.2 The 10 shades

Order is the card order (No. 01 to No. 10). `id` is the URL value (`?shade=teal-cat-eye`). Display names are sentence case, as in the summary line "Teal cat-eye · Almond · Gloss". Swatches, nails and the 3D polish read these values from `content/shades.ts` only.

**URL enums** (`lib/look.ts` validates against exactly these; anything else falls back to the default silently, F10.8):

| Param | Allowed values | Default |
|---|---|---|
| `shade` | `blush-nude` · `magenta` · `cherry` · `teal-cat-eye` · `midnight-black` · `chrome-silver` · `neon-pink` · `peach-ombre` · `lilac-french` · `sky-french` | `magenta` |
| `shape` | `almond` · `coffin` · `square` | `almond` |
| `finish` | `gloss` · `chrome` · `cat-eye` · `french` | `gloss` |
| `tone` (optional, written only after a pick, J24) | `fair` · `light` · `medium` · `tan` · `brown` · `deep` | `medium` |

Display labels for shape and finish: Almond, Coffin, Square; Gloss, Chrome, Cat-eye, French.

| No. | `id` | Display name | `hex` | metalness | roughness | Extra parameters |
|---|---|---|---|---|---|---|
| 01 | `blush-nude` | Blush nude | `#E7B9AE` | 0.00 | 0.22 | |
| 02 | `magenta` | Magenta | `#940A4B` | 0.00 | 0.18 | Matches the hero bottle polish (sampled: shadow `#72002D`, highlight `#BE015F`) |
| 03 | `cherry` | Cherry | `#7A1020` | 0.00 | 0.16 | |
| 04 | `teal-cat-eye` | Teal cat-eye | `#0F4A52` | 0.35 | 0.30 | |
| 05 | `midnight-black` | Midnight black | `#16121B` | 0.00 | 0.12 | Blue-black, never `#000` |
| 06 | `chrome-silver` | Chrome silver | `#C8CCD3` | 1.00 | 0.08 | |
| 07 | `neon-pink` | Neon pink | `#F2409E` | 0.00 | 0.24 | |
| 08 | `peach-ombre` | Peach ombre | `#F8A86E` | 0.00 | 0.22 | `gradientFrom: #F3D5C8` (cuticle), fades to `hex` at the tip |
| 09 | `lilac-french` | Lilac French | `#B993D6` | 0.00 | 0.20 | |
| 10 | `sky-french` | Sky French | `#9FCBEA` | 0.00 | 0.20 | |

Shade name and finish are independent: any shade can wear any finish. Per-shade values each finish needs:

| `id` | `catEyeBand` | `chrome.highlight` | `chrome.shadow` |
|---|---|---|---|
| `blush-nude` | `#F7E3DC` | `#F1DAD4` | `#92736F` |
| `magenta` | `#E0508E` | `#D49CB1` | `#651339` |
| `cherry` | `#C83A4A` | `#CB9EA2` | `#561621` |
| `teal-cat-eye` | `#48C2B8` | `#A5B3B4` | `#1C363C` |
| `midnight-black` | `#8C93A8` | `#A89FA0` | `#1F171E` |
| `chrome-silver` | `#F3F4F7` | `#E6E0E1` | `#817D83` |
| `neon-pink` | `#FF9ACB` | `#F5AFCE` | `#983066` |
| `peach-ombre` | `#FFD3B0` | `#F7D4BD` | `#9C694C` |
| `lilac-french` | `#E2CCF2` | `#E1CCE2` | `#795E85` |
| `sky-french` | `#D6ECFA` | `#D8E0E9` | `#6B7D90` |

Chrome stops are computed, not picked: `highlight` = `hex` mixed 65% towards cream-100, `shadow` = `hex` mixed 45% towards ink-900 (sRGB). Cat-eye bands are picked by eye from the reference photos' bands.

One shared constant: **`frenchBase: #F2D6CE`** (sheer nude), the nail bed colour under any French tip.

### 3.3 Finish presets

The shade table (§3.2), the per-shade finish values above, `frenchBase` and the finish material presets below all live in **`content/shades.ts`** (Tech §6). Components and the 3D scene only read them.

| Finish | The hand (`NailHand`) | 3D polish material (overrides the shade's own values) |
|---|---|---|
| `gloss` (default) | `hex` fill with the shared shading, one soft bright reflection on the left and a faint one on the right; values below | Shade's own metalness and roughness, `clearcoat: 1`, `clearcoatRoughness: 0.05` |
| `chrome` | Linear gradient across the nail: `highlight` 0%, `hex` 35%, `shadow` 70%, `highlight` 100%, under a metallic light and dark overlay; values below | `metalness: 1`, `roughness: 0.08`, `clearcoat: 0.6`, colour `hex` |
| `cat-eye` | `hex` fill plus a soft band in `catEyeBand`, 36% of nail length, angled 20°, at rest at 40% from the tip; it follows the pointer only after launch (J20); position and edges below | `metalness: 0.45`, `roughness: 0.30`, `clearcoat: 1`, `sheen: 1`, `sheenColor: catEyeBand` |
| `french` | Translucent base over the finger, tip in `hex` cut to a smile curve whose centre sits at 72% of nail length, measured from the cuticle (on the centre line the tip covers the last 28%; Goran, 15 Dec); curve below | Bottle shows `hex` with gloss values (polish in a bottle has no French) |

`peach-ombre` keeps its cuticle-to-tip gradient under `gloss` and `cat-eye`; under `chrome` it uses the chrome stops; under `french` it behaves like any other shade.

**Cat-eye band at rest (J11).** All values are in the nail's own frame, tip up, so the band turns with each finger.
- Position: the band's **centre line** crosses the nail's long axis at 40% of the nail length, measured from the tip. With the `nail-shapes.ts` outlines (cuticle at y 43, tips at y 5, 7 and 9) that is y 20.2 on almond, 21.4 on coffin and 22.6 on square. The rounder almond tip (y 6, J24) keeps the y 5 measures.
- Angle: 20° from the line across the nail, lower on the left, higher on the right.
- Thickness: 36% of the nail length in all (J24), measured from one fully transparent edge to the other. It runs past both side walls and is clipped by the nail outline.
- Edges: a linear gradient across the thickness, the opacity of `catEyeBand` 0 at 0%, 1 at 42%, 1 at 58%, 0 at 100%: a narrow core with a long fade on each side. No glow.
- The band is decoration: on light shades it stays quiet (peach ombre 1.40:1 against its own fill, midnight black 6.03:1), and the finish is always named in the summary.

**Light and shade on the hand's nails (J24).** In the nail's 48 × 48 frame, clipped by the nail outline, over the polish. Ink is ink-900; the light is `#FFF9F6`, kept with the recipe in `content/shades.ts`.
- **Shading, every finish:** ink across the nail, opacity 0.34 at the left wall, 0.08 at 14%, 0 from 32% to 70%, 0.16 at 88%, 0.46 at the right wall; ink along the nail, 0.34 at the cuticle, 0.06 at 7%, 0 from 20% to 72%, 0.2 at the tip. Under French the whole layer is at 38%.
- **Reflection:** a tapered strip left of the centre line, `M18.6 36C18 29 18.4 21 21.4 13.5L23 14.2C20.9 21.5 20.6 29 21 36.4Z`, light at 0, 0.75, 0.5, 0.7, 0 (at 0, 12, 50, 85, 100%, cuticle to tip), edges softened by 0.55 units. Full strength under gloss, 80% under French, 55% under cat-eye, none under chrome. Gloss alone adds a faint second one on the right: `M29.6 35C30 29 29.4 22 27.6 16`, 1.6 units wide, 28%, softened by 1.3.
- **Chrome overlay,** across the nail: ink 0.35 at 0%, light 0.1 at 12%, 0.95 at 24%, 0.35 at 36%, ink 0.05 at 50%, 0.5 at 66%, 0.12 at 78%, light 0.7 at 88%, ink 0.35 at 100%.
- **French base,** cuticle to smile: `#F0C9BF` at 0.46 and 0.62 (50%), `#F2D6CE` at 0.92 (85%) and 1, so the finger shows through near the cuticle.
- **Cuticle edge:** a light line along the cuticle, 0.45 units, 30%, softened.
- **Shadow under the nail:** the nail's outline in ink, moved by 0.35 and 0.55 units and softened by 0.95, at 42%; 10% under French.

**French smile curve.** A `clipPath` on a second copy of the nail outline, filled with `hex`, over the translucent base. In the nail's frame the clip is `M12 0H36V{c + 5.5}Q24 {c − 5.5} 12 {c + 5.5}Z`, where `c` is the smile's centre at 72% of nail length. The curve's highest point is `c`, on the centre line, and its wings drop towards the cuticle at the sides.

| Shape | `c` | Clip path | Wings meet the outline |
|---|---|---|---|
| almond | 15.6 | `M12 0H36V21.1Q24 10.1 12 21.1Z` | 1.7 units below `c` |
| coffin | 17.1 | `M12 0H36V22.6Q24 11.6 12 22.6Z` | 1.7 units below `c` |
| square | 18.5 | `M12 0H36V24Q24 13 12 24Z` | 3.1 units below `c` |

The curve is the same on all three; the wings end higher on almond and coffin because those nails are narrower there.

**The hand (J24).** A realistic hand, back up, in six skin tones, all recoloured from one image (`docs/image-credits.md`). It lies across the stage from 768 px and stands fingers-up below. All five nails are fully visible at every width and in every shape, and every nail has skin on both sides, evenly.
- **Fit from 768 px:** the hand's frame is 607 × 400, left aligned and vertically centred, as large as the box allows ("meet"); the photo runs on past the frame to the box's right edge. So the start of the wrist always shows: at 1440 px (box 690 × 400) the hand has its full size, at 1024 px (477 × 329) it is about 4% smaller than the stage's height allows, at 768 px (413 × 320) about 15%. From 768 to 1023 px the box is at most 552 px wide, so the photo always reaches its right edge.
- **Wrist fade, from 768 px only:** a mask on the hand's box, solid up to 89.5% of its width, then linear to nothing at the right edge: 72 px at 1440, 50 px at 1024, 43 px at 768. No finger or nail is ever faded.
- **Below 768 px** the frame is 172 × 220, bottom aligned and centred, so the widest nails stay whole at 320 px; the stage's bottom edge crops the back of the hand, with no mask.
- **New tone:** the photos cross-fade, `--duration-slide`; at once with reduced motion. The nails do not move.

**Colour change timing (F10.1).** This is the T4.1 motion; T2.6 is instant (below). On a swatch click, three things start **in the same frame and run in parallel**: the nail colour change (`--duration-swatch`, 400 ms), the brush-stroke mask growing cuticle to tip (`--duration-brush`, 500 ms), and the 3D polish colour lerp (400 ms). Nothing waits for anything else, so the new colour is fully on all five nails and in the bottle **within 500 ms**. With reduced motion the nail colour and the 3D colour switch instantly and the mask is skipped.
- **What animates:** the colour itself, not `fill`. One nail is drawn once and cloned with `<use>`, and under gloss, cat-eye and chrome its fill is a gradient whose stops read CSS variables, so a `fill` transition does nothing there. The stops' `stop-color` carries the 400 ms (Tech §6).
- **Shape crossfade:** shapes switch by opacity and cross-fade, `--duration-slide`; finishes still switch with `display`, under the brush stroke.

**Phasing (J8).** T2.6 ships no look-change motion: colour, shape, finish, underlines and the selected ring switch instantly, which already meets the 500 ms of F10.1, and the markup carries the hooks for T4.1. T4.1 builds the 400 ms colour change with the brush mask, and the shape crossfade, the swatch lift and the outline redraw where CSS alone does it; the pointer-following cat-eye band, the sliding finish underline and the Sparkle twinkle come after launch (J20; brief §7.1). T4.4 adds the 3D colour lerp.

**Default look (decided by Goran, 11 Dec):** `magenta` · `almond` · `gloss`. It matches the hero bottle and the bottle in the footer badge (magenta polish). Invalid query values fall back to this.

### 3.4 Why every shade reads: two boundaries in the niche, one ring on light

**In the niche: the two-boundary rule.** Measured problem: dark polishes vanish on plum (magenta 1.50:1, cherry 1.20:1, midnight 1.41:1 against plum-800), while light polishes vanish against any light backdrop. No single backdrop colour can give 3:1 to both ends: midnight black needs a backdrop with relative luminance of at least 0.120, blush nude needs one of at most 0.149, and neon pink (luminance 0.25) needs at most 0.050, so it fails against anything in that narrow middle band.

The fix is two boundaries for the bottle:

1. a **dark backdrop** (the niche, plum-800), which light and mid shades separate from, and
2. a **light contour** (the cream-100 rim light on the glass edges), which dark shades separate from.

Each shade must reach **3:1 against at least one of the two**, and the contour itself must reach 3:1 against the backdrop, so the object's silhouette always reads. WCAG 1.4.11 strictly applies only to the swatch buttons (the canvas and the hand are `aria-hidden` and the shade is named in text), but we hold the bottle and the hand to the same bar.

**3D bottle, polish against niche (plum-800 `#47263A`) and against rim light (cream-100 `#F6EBE8`).** Rim against niche: **11.19:1**.

| No. | Shade | vs niche | vs rim | Reads through | How it reads in the niche |
|---|---|---|---|---|---|
| 01 | Blush nude `#E7B9AE` | **7.44** | 1.50 | niche | Glows softly against the dark niche; rim merges with it, which is fine |
| 02 | Magenta `#940A4B` | 1.50 | **7.47** | rim | Deep jewel held by a bright cream outline; the hero look on a dark shelf |
| 03 | Cherry `#7A1020` | 1.20 | **9.35** | rim | Nearly black-red body, read entirely through the rim and the glass highlights |
| 04 | Teal cat-eye `#0F4A52` | 1.32 | **8.47** | rim | Dark body; the cat-eye sheen band adds a second, lighter read |
| 05 | Midnight black `#16121B` | 1.41 | **15.81** | rim | Pure silhouette inside a cream line; the most graphic of the ten |
| 06 | Chrome silver `#C8CCD3` | **8.11** | 1.38 | niche | Cool metal against warm plum, the strongest colour contrast in the set |
| 07 | Neon pink `#F2409E` | **3.74** | 2.99 | niche | The tightest case; passes on the niche only, which is why the niche is plum-800 and not lighter |
| 08 | Peach ombre `#F8A86E` | **6.73** | 1.66 | niche | Warm and bright, reads at once |
| 09 | Lilac French `#B993D6` | **5.11** | 2.19 | niche | Reads clearly; cooler than the niche |
| 10 | Sky French `#9FCBEA` | **7.60** | 1.47 | niche | Reads clearly; the only blue on the page |

Constraint that follows: the niche's relative luminance must stay at or below 0.050, because neon pink is only 2.99:1 against the rim and depends on the niche. Plum-700 (luminance 0.049) is the absolute limit at 3.02:1; plum-800 (0.030) keeps a safe margin at 3.74:1. Never lighten the niche to "help" the dark shades; the rim does that job.

**3D lighting colours:** key light cream-100 from front left; **two rim lights cream-100 from behind left and behind right**, strong enough that both vertical glass edges and the shoulder of the bottle carry an unbroken bright edge; a low fill in rose-300 from below front so the ledge reflection stays warm. No coloured glow, no bloom. Glass: `MeshPhysicalMaterial`, `transmission: 1`, `roughness: 0.05`, `ior: 1.5`, `thickness: 0.6`, `attenuationColor` cream-100. Cap: cap-400, `roughness: 0.35`, `clearcoat: 0.6`.

**As built (T4.4).** Lights alone fell to 1.00:1 on dark shades, so the rim is a thin cream-100 line along the glass outline. The cat-eye band belongs to the light: it is drawn in the glass, straight at 20° with feathered edges, and stays level while the bottle turns. Peach ombre runs from `gradientFrom` at the top to `hex` at the bottom, as on its swatch. The cap is 1.28 times as tall as wide, like the hero's. A soft contact shadow stands under the bottle. Flat glass sides never mirror a lamp, so the polish keeps its colour at every angle; highlights live on the rounded edges. Chrome silver has brighter surroundings of its own, so it stays close to its swatch.

**Verification for T4.4 (QA):** on screenshots of the live canvas and the static fallback, sample a 3 px strip along both vertical glass edges; the darkest pixel of the strip must be at least 3:1 against plum-800. Repeat for all ten shades. If the rim breaks, raise rim intensity; do not lighten the niche.

**Static fallback (decided by Goran, 11 Dec; Tech §6):** ten pre-rendered AVIFs, one per shade, gloss finish, rendered from the same scene, niche, ledge and lights, so the two-boundary rule holds in the fallback too. The swatch swaps the image; with a non-gloss finish the fallback still shows the gloss render (the SVG hand shows the finish). No CSS tinting, because one tinted image loses the rim light. The edge-strip check above applies to all ten files.

**On light: the ring rule (swatches and skin tones).** On blush the dark shades stand out by themselves and the light ones do not, so **every swatch and skin tone circle carries a ring of at least 3:1 against the ground under it, at all times, whatever the shade.** The nails on the hand had such an outline until J24; on a photo it looked drawn on. They have a soft shadow and shaded edges instead, so a pale nail on a pale hand stays quiet (blush nude French on Fair is the quietest, accepted). That is allowed: the hand is decoration, `aria-hidden`, and the swatch, its ring and the summary name the look.

- **Swatches:** 1 px `--color-contour` (stone-500) ring on the blush-100 card, **5.44:1**.

| No. | Shade | Swatch fill vs card (blush-100) | Swatch reads through |
|---|---|---|---|
| 01 | Blush nude | 1.47 | ring |
| 02 | Magenta | **7.32** | fill and ring |
| 03 | Cherry | **9.15** | fill and ring |
| 04 | Teal cat-eye | **8.29** | fill and ring |
| 05 | Midnight black | **15.48** | fill and ring |
| 06 | Chrome silver | 1.35 | ring |
| 07 | Neon pink | 2.93 | ring |
| 08 | Peach ombre (tip / cuticle) | 1.63 / 1.16 | ring |
| 09 | Lilac French | 2.14 | ring |
| 10 | Sky French | 1.44 | ring |

---

## 4. Typography

### 4.1 Families

| Role | Family | Loading | Settings |
|---|---|---|---|
| Display | **Bodoni Moda** | `next/font/google` `Bodoni_Moda`, `subsets: ["latin"]`, `axes: ["opsz"]`, `style: ["normal", "italic"]`, `display: "swap"`, variable `--font-bodoni` | `font-optical-sizing: auto` (H2: `"opsz" 18`, §4.3), weight 400 (500 for H3 only), lining figures |
| Body | **Figtree** | `next/font/google` `Figtree`, `subsets: ["latin"]`, `style: ["normal"]`, `display: "swap"`, variable `--font-figtree` | Weights 400, 500, 600 only; `font-variant-numeric: tabular-nums lining-nums` on every price, minute, time, hex and number |

`subsets: ["latin"]` is required by `next/font` for preloading and covers everything the site prints: €, the en dash in "€1–5", the middle dot "·", and Irish names with fadas (á, é, í, ó, ú).

Tailwind tokens (in `@theme inline`, §1.4): `--font-display: var(--font-bodoni), "Bodoni 72", Didot, Georgia, serif;` `--font-body: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;`

**Rules**
1. **Bodoni Moda only at 28 px and above**, at every breakpoint. Anything smaller is Figtree. This is why price figures are Figtree (see §4.4).
2. **No synthetic small caps.** Figtree has no `smcp` feature, so the eyebrow and meta styles are uppercase Figtree at 12 px with open tracking. Never use `font-variant-caps: small-caps`.
3. **No Figtree italic.** Emphasis in body copy is not used; the italic voice belongs to Bodoni.
4. Text is left aligned everywhere except the price column (right) and the Offers numeral. No centred sections. From 1024 px the whole Offers result column (numeral, result line or hint, the note and the Call) is right-aligned (PRD §10, 21 Dec, S9, §7.11).
5. Measure: body copy max 62ch; lead max 46ch; headings max 18ch for Display, 22ch for H2.
6. **Font smoothing (J10).** Light text on plum is `antialiased` (`-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale`), set once on `[data-surface="plum"]` (§1.4), which is the lightbox alone. Every section, Shade studio included, keeps the platform default. It has an effect on Apple platforms only and changes no colour or measured ratio.

### 4.2 The one italic word

- Display, H1 and H2 carry **exactly one** word in Bodoni Moda Italic. H3, tabs, toggles and everything in Figtree carry none.
- The italic word is the concrete one: the service, the time or the feeling in the chair. Never a number, a price, "Nails Studio", or a filler word.
- Same colour as the rest of the heading (ink-900). Italic is the accent; colour is not added on top.
- Marked up as `<em>`. Content stores it as a separate field (for example `{ text, italic }`) so components never split strings themselves. The brief (T0.4) marks the word in every headline.

### 4.3 Type scale

Sizes are fluid between 375 px and 1440 px: `clamp(mobile, intercept + slope·vw, desktop)`. Line heights are unitless; the px values show what they resolve to at each end.

| Style | Font, weight | Desktop 1440: size / line height | Mobile 375: size / line height | Letter spacing | `--text-*` value |
|---|---|---|---|---|---|
| **Display** (hero h1) | Bodoni Moda 400 | 88 / 92 | 42 / 44 | -0.02em | `clamp(2.625rem, 1.6127rem + 4.3192vw, 5.5rem)`, lh 1.05 |
| **H1** (404, `/case-study`, `/styleguide` titles) | Bodoni Moda 400 | 64 / 69 | 38 / 41 | -0.015em | `clamp(2.375rem, 1.8028rem + 2.4413vw, 4rem)`, lh 1.08 |
| **H2** (section headings) | Bodoni Moda 400 | 56 / 62 | 34 / 37 | -0.01em | `clamp(2.125rem, 1.6408rem + 2.0657vw, 3.5rem)`, lh 1.1 |
| **H3** | Bodoni Moda 500 | 32 / 38 | 28 / 34 | -0.005em | `clamp(1.75rem, 1.662rem + 0.3756vw, 2rem)`, lh 1.2 |
| **Numeral** (Offers %) | Bodoni Moda 400, lining | 160 / 144 | 96 / 86 | -0.02em | `clamp(6rem, 4.5915rem + 6.0094vw, 10rem)`, lh 0.9 |
| **Tab** (price tabs, bundle toggles use H3 size) | Bodoni Moda 400 | 28 / 34 (from 768 px) | 22 / 26 | 0 | `clamp(1.375rem, 1.0172rem + 1.5267vw, 1.75rem)`, lh 1.2 |
| **Lead** (hero subline, section intros) | Figtree 400 | 20 / 30 | 18 / 27 | 0 | `clamp(1.125rem, 1.081rem + 0.1878vw, 1.25rem)`, lh 1.5 |
| **Body** | Figtree 400 | 17 / 28 | 16 / 26 | 0 | `clamp(1rem, 0.978rem + 0.0939vw, 1.0625rem)`, lh 1.65 |
| **Title** (FAQ questions, testimonial names, Visit labels) | Figtree 500 | 19 / 28 | 17 / 25 | 0 | `clamp(1.0625rem, 1.0185rem + 0.1878vw, 1.1875rem)`, lh 1.45 |
| **Price** figure | Figtree 600, tabular | 18 / 24 | 17 / 23 | 0 | `clamp(1.0625rem, 1.0405rem + 0.0939vw, 1.125rem)`, lh 1.35 |
| **Small** | Figtree 400 | 15 / 22 | 14 / 21 | 0 | `clamp(0.875rem, 0.853rem + 0.0939vw, 0.9375rem)`, lh 1.5 |
| **Button** label | Figtree 600 | 16 / 20 | 16 / 20 | 0.01em | `1rem`, lh 1.25 |
| **Nav** link | Figtree 500 | 15 / 20 | (bottom bar uses Meta) | 0.01em | `0.9375rem`, lh 1.33 |
| **Caption** (plate captions, hex values) | Figtree 500 | 13 / 18 | 13 / 18 | 0.01em | `0.8125rem`, lh 1.4 |
| **Eyebrow** (section label) | Figtree 600, uppercase | 12 / 16 | 12 / 16 | 0.14em | `0.75rem`, lh 1.35 |
| **Meta** (minutes, "No. 04", bottom bar labels) | Figtree 500, uppercase, tabular | 12 / 16 | 12 / 16 | 0.08em | `0.75rem`, lh 1.35 |

**H2 hairlines (J14).** Every H2 on the site is set with `font-variation-settings: "opsz" 18`, so its hairlines are thicker than the automatic optical size would draw them. It is one base rule on the `h2` element (§1.4); the `<em>` inherits it, so the roman and the italic word match. H2 only: Display, H1, H3, Numeral and Tab keep `font-optical-sizing: auto`. The setting makes a heading 1 to 4 px wider and changes no line break: all nine H2s keep their line count, measured in Chromium at 375, 768, 1024 and 1440 px (the five built ones at 320, 414 and 1280 px too).

No text on the site is smaller than 12 px.

### 4.4 Deviations from the Direction A write-up

- Direction A set price figures in Bodoni Moda at 22 px. That breaks the approved 28 px floor, so **prices are Figtree 600 tabular**. The menu character comes from the dot leader and the right-aligned column, not from the serif.
- Direction A said "serif words" for the finish picker. In Shade studio the finish words are **Figtree** (Title size) so the controls stay compact at 375 px; the serif voice stays with the price tabs and the shape outlines carry the craft.
- Mobile Display is 42 px (direction said 40) so the hero headline matches the H2 rhythm.

### 4.5 Measured line capacity (constraints for T0.4 copy)

Measured from the font files with CoreText (Bodoni Moda at `opsz` equal to the size, -0.02em tracking; average advance over a pangram):

| Where | Measure | Capacity |
|---|---|---|
| Hero Display, mobile: card text width 295 px (335 card minus 2 × 20 px padding) | 18.9 px per character at 42 px | **15 characters per line**; a headline of up to 30 characters, spaces included, sets in two lines |
| Hero Display, desktop: columns 7 to 12 = 588 px at 1440; 404 px at 1024 (6 × 47.33 column + 5 × 24 gutter), the narrowest desktop case | 39.6 px per character at 88 px; 31.5 px at 70.0 px (Display at 1024: 25.80 + 4.3192 × 10.24 = 70.03 px) | **14 characters per line at 1440, 12 at 1024.** The 30-character headline sets in three lines at most at 1440 (3 × 92 = 276 px tall); at 1024 in three lines (3 × 73.5 = 221 px), four if the word breaks fall badly (294 px). All of it stays inside the safe box x 50 to 94% (§9) |
| Price tabs, Bodoni 22 px: the four words about 241 px, plus three gaps (§7.6) | 271 px at 320, 312 px at 375 | Fits the content width less the scroller's 8 px end padding (272 and 327 px), so no tab is cut off (J22) |
| Finish words, Figtree 500 17 px, plus 3 × 24 px gaps | 291 px | Fits one row at 335 px |
| Swatch names, Figtree 400 14 px, cell 67 px | longest single word "Midnight" 55.7 px; longest name "Midnight black" 91.9 px | Every name fits in at most two lines without breaking a word |

---

## 5. Spacing, grid and section rhythm

### 5.1 Spacing scale

Tailwind 4 base: `--spacing: 0.25rem` (4 px), so `p-4` = 16 px. Use only these steps:

`4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128 · 160` px.

Named tokens:

| Token | Value | Use |
|---|---|---|
| `--spacing-section` | `clamp(3rem, 2.2958rem + 3.0047vw, 5rem)` (48 to 80 px) | Section padding top and bottom, so 96 px between sections on mobile, 160 px on desktop |
| `--spacing-gutter` | `clamp(1rem, 0.8239rem + 0.7512vw, 1.5rem)` (16 to 24 px) | Grid gutter |
| `--spacing-lane` | `4.5rem` (72 px) | Lottie lane width, desktop |

Breakpoint-dependent sizes live in `:root` with media queries, not in `@theme` (Tech §3):

| Custom property | Value | Use |
|---|---|---|
| `--header-h` | `3.5rem` (56 px) below 1024 px, `4.5rem` (72 px) from 1024 px | Header height; `scroll-padding-top: calc(var(--header-stick) + 8px)` on `html`, so a focused element and its 5 px focus ring stop below the sticky header (WCAG 2.4.11, §7.12), and sections add `scroll-margin-top: 8px`, so an anchor lands at `--header-h` + 16 px; top edge of the Lottie layer |
| `--header-stick` | `--header-h`, or `0px` where the header scrolls away (§7.16) | The height the sticky header really covers; every sticky offset and scroll padding uses it |
| `--bottombar-h` | `calc(4rem + env(safe-area-inset-bottom))` below 768 px, `0px` from 768 px | Bottom bar height; `padding-bottom` on `body` (not `main`, so the bar never covers the footer, which sits after `main`); `scroll-padding-bottom: calc(var(--bottombar-h) + 8px)` on `html`, so a focused element and its focus ring never stop behind the bar (WCAG 2.4.11, §7.12); bottom edge of the Lottie layer |
| `--outer-margin` | `20px` below 768 px, `40px` from 768 px, `96px` from 1024 px | The §5.2 outer margin, written once. In px, so enlarged text gets the room, not the margins (J1) |
| `--hang` | `min(2.5rem, 12.5vw)` | The hanging number column below 768 px: 28 px plus the 12 px gap |
| `--outer-left`, `--outer-right` | `max(var(--outer-margin), env(safe-area-inset-left))` and the same with `-right` | Left and right padding of the content container and the skip link's left offset, so a landscape notch never covers content (§5.2 "Safe areas") |

### 5.2 Grid

| Range | Columns | Gutter | Outer margin | Content width | Lottie |
|---|---|---|---|---|---|
| 320 to 767 | 4 | 16 | 20 px each side | 280 to 727 px (335 at 375; 295 beside the number column) | 1 px line, 6 px in from the **right** edge, inside the 20 px margin; motifs reduced to 6 px dots |
| 768 to 1023 | 8 | 24 | 40 px each side | 688 to 943 px | Same as mobile, line 10 px in from the right edge |
| 1024 to 1439 | 12 | 24 | 96 px each side | 832 to 1200 px (capped from 1392 px) | 72 px lane flush with the left viewport edge, 24 px clear of content |
| 1440 and up | 12 | 24 | auto | **1200 px**, centred | 72 px lane ending 24 px before the content's left edge |

Gutter: the column gutter is the fluid `--spacing-gutter` token (§5.1, `clamp(1rem, 0.8239rem + 0.7512vw, 1.5rem)` in `app/globals.css`), not a fixed 24 px. The table gives the cap: computed, it is 16 px up to 375 px, about 18.9 px at 767, **about 19 px (18.95) at 768**, **about 21 px (20.87) at 1024**, 22.8 px at 1280, and reaches 24 px only at 1440. Widths elsewhere in this file and the brief that assume a 24 px gutter are therefore slightly conservative: columns 7 to 12 at 1024 are 405.6 px, not 404 (§4.5), and the hero menu card's text at 768 is 447.3 px, not 446 (brief §4.2). The line-count and safe-box results do not change.

Tailwind: `--container-content: 75rem`. Breakpoints are the Tailwind defaults (`md` 48rem, `lg` 64rem, `xl` 80rem); no custom breakpoints. One documented one-off query: `(width < 22.5rem)`, below 360 px, for the 16 px gaps of the shape and finish rows (§7.9, §7.10, J11).

Safe areas: the viewport has `viewport-fit=cover` (PRD §10, 17 Dec, D16), so every outer margin is `max(<margin>, env(safe-area-inset-left))` on the left and `max(<margin>, env(safe-area-inset-right))` on the right (the content container and the skip link). A landscape notch or cutout then never covers content. The insets are 0 in portrait and on desktop, so the table above holds there unchanged.

Layout grammar:
- **Desktop menu margin:** section number, eyebrow and H2 in columns 1 to 4; content in columns 5 to 12. Exceptions (hero, Offers band, gallery) are set in the brief.
- **Mobile hanging number column (below 768 px):** a 28 px column holds the section number in Meta style, aligned with the eyebrow; content beside it starts 12 px after it. That leaves **295 px** of text width at 375 px (335 − 28 − 12), 240 px at 320 px. The column is the mobile echo of the desktop menu margin.
- **Which blocks sit beside the column and which span the full 335 px:**

| Beside the column (295 px at 375) | Full content width (335 px at 375), column absent |
|---|---|
| Every section header block (number, eyebrow, H2, intro) | Hero (no section number; the menu card spans 335 px, text 295 px inside its 20 px padding) |
| Services index rows | Price tab row (§7.6) |
| Price rows and the category note | Offers band: bundle toggles and the `%` numeral |
| Studio text | Gallery plates |
| FAQ accordion | Shade studio modules: hand, bottle, shade card, shape and finish pickers, summary and its Call button |
| Testimonials | |
| Visit: hours, address, phone | Visit map |

  Width-dependent values in this file are given for the width the block actually gets: swatch cells and the finish and shape rows use 335 px; the hero headline uses 295 px.

**Lottie keep-out rules (F7.4)**
- The Lottie layer is clipped to the band **between the header and the bottom bar**: `position: fixed; top: var(--header-h); bottom: var(--bottombar-h)` with `overflow: hidden`, and it sits **below the header and the bottom bar in z-order**. It never draws over either, so it cannot touch the bottom bar's Hours cell or the header controls.
- Desktop (1024 px and up): the 72 px lane is a hard keep-out zone; no text, control, focus ring or image may enter it. The lane ends 24 px before the content edge, so a focus ring reaching 5 px past the content edge still leaves 19 px.
- Below 1024 px: the outer **right margin is the keep-out zone** (20 px on mobile, 40 px on tablet). No text, no control and no interactive image may extend into it:
  - horizontal scrollers (the price tab row, any future carousel) are clipped at the content edge; their scroll container's right edge ends where the margin starts, with no negative-margin bleed into the right margin (the price tab row's 8 px pull to the left, §7.6, is on the free side);
  - interactive images (gallery plates open the lightbox) stay inside the margins, so the mobile gallery has no full-bleed plates;
  - full bleed is allowed only for non-interactive media (the hero poster and video), where the line passing over the image edge covers no text or control;
  - **focus rings are the one allowance:** a ring may extend **up to 5 px** (3 px offset + 2 px width, §7.12) past the content edge into the margin, because the line sits well clear of that edge (table below). Nothing else may use those 5 px.

Clearance between the Lottie and the content edge. The grid table's 6 px and 10 px are measured from the screen edge to the **centre** of the 1 px line; the stroke adds 0.5 px and a 6 px motif dot, centred on the line, adds 3 px.

| Range | Content edge from the screen edge | Line inner stroke edge / motif dot inner edge | Clear of the content edge (line / dot) | Clear of a 5 px focus ring (line / dot) |
|---|---|---|---|---|
| 320 to 767 | 20 px | 6.5 / 9 px | 13.5 / 11 px | **8.5 / 6 px** |
| 768 to 1023 | 40 px | 10.5 / 13 px | 29.5 / 27 px | **24.5 / 22 px** |
| 1024 and up | lane edge 24 px before content | the lane holds line and motifs | 24 px | **19 px** |

- The mobile hero pause/play button sits **32 px from the right edge** and 16 px from the top of the poster. Under the 5 px allowance the minimum inset would be 20 px (the button's edge on the margin line, its ring 5 px into the margin). 32 px is kept: it is the position the §9 contrast zone was measured for (x 78 to 100%, 5.96:1), and it puts the ring's outer edge 32 − 5 = 27 px from the screen edge, 27 − 6.5 = 20.5 px clear of the line.

---

## 6. Radii, rules, shadows, marble

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | `2px` | Buttons, image plates, cards, niche, focus ring corners, tags |
| `--radius-full` | `9999px` | Swatch circles, icon buttons, status dots only |

Nothing else is rounded. No pills, no 12 to 40 px card radii.

**Rules and borders** (CSS widths, not theme tokens)
- Hairline: 1 px, `--color-hairline`. Decorative only (between FAQ items, under tab lists, plate inset frame). The eyebrow rule is not a hairline; it is stone-500 (below).
- Strong rule: 1 px, `--color-rule-strong`. Decorative only: the bottom bar's top rule (§7.17) and the rule above the Shade studio summary (on blush-200 the hairline would vanish).
- Component boundary: 1 px, `--color-border-strong` (secondary buttons, icon buttons on light).
- Indicator: 2 px, `--color-accent` (active tab, active nav, selected finish, bundle toggle).
- Focus ring: 2 px (§7.12).
- Eyebrow rule: a drawn 24 px hairline in `--color-fg-muted` (stone-500), never a typed character.
- Image plate frame: 1 px blush-200 inset (`box-shadow: inset 0 0 0 1px`), radius 2 px.

**Shadows:** two only, ink-tinted, never black.

| Token | Value | Use |
|---|---|---|
| `--shadow-card` | `0 1px 2px rgb(43 29 34 / 0.06), 0 16px 40px -24px rgb(43 29 34 / 0.28)` | The hero menu card (below 1024 px) overlapping the poster; the sticky header once scrolled |
| `--shadow-none` | `none` | Everything else |

**Marble watermark**
- Source: a greyscale vein mask (own, AI-generated or a free stock photo from Unsplash or Pexels, recorded in `image-credits.md`, AVIF at most 30 KB, from T3.1), converted so the veins are light and the stone is black, used as `mask-image` over a fill of `--color-marble-vein`, so the colour stays a token. T3.1 picked Pexels 4709531 (W3).
- **Luminance mask (Z4).** The mask file is greyscale with light veins and no alpha, so every `mask-image` that uses it sets `mask-mode: luminance` (PRD §10, 22 Dec, Z4; Tech §7).
- **One non-repeating mask per surface, not a repeating tile** (`mask-size: cover`, `mask-repeat: no-repeat`): a stock photo is not seamless, so tiling would show seams. The Studio section and the footer use the same file, each with its own `mask-position`.
- **Vein colour: stone-500 (warm grey), not magenta.** Magenta is ink, not paint, so it never tints a whole section. Measured: stone-500 veins at 5% stand out from the paper exactly as much as the old magenta-500 draft did (1.071:1 vs 1.076:1), so the texture keeps its strength. Blush-300 veins would all but vanish (1.023:1). Grey veins on blush paper also read as real stone; the hero video stays the one pink marble.
- Opacity `--opacity-marble: 0.04`; never above 0.05.
- **Only two places:** the Studio section and the footer. Never behind price rows, never in Shade studio, never on the hero (the video is the marble).
- Contrast is measured at the 5% ceiling over both porcelain (composite `#F3EEEC`) and blush-100 (composite `#ECE2DE`) (§10); every text colour still passes.

---

## 7. Components and states

All interactive targets are at least 44 × 44 px. States change only `transform`, `opacity`, colour and `stroke-dashoffset`. Hover styles apply under `@media (hover: hover)` only, so a tap never leaves a sticky hover.

### 7.1 Button, primary (light)

Two sizes, radius 2 px, Button type, optional 20 px icon left with an 8 px gap:
- **Standard:** height 48 px, padding-inline 24 px. "Call to book this look" is this button from 768 px; below 768 px it is the secondary one (§7.2, J14).
- **Compact:** height 44 px, padding-inline 20 px. Used for the header Call (768 px and up) and for the hero menu card Call below 768 px, where it carries **no icon** to stay inside the magenta budget (§2).

| State | Fill | Label | Other |
|---|---|---|---|
| Default | magenta-600 | porcelain-50 (6.61:1) | |
| Hover | magenta-700 | porcelain-50 (8.32:1) | Icon micro-motion (Phone: handset rocks ±8°, 320 ms) |
| Focus-visible | magenta-600 | porcelain-50 | Focus ring (§7.12); over the hero video the ring is ink-900 |
| Pressed | magenta-800 | porcelain-50 (10.46:1) | `scale(0.98)`, 120 ms |
| Disabled (`aria-disabled`, styleguide only; Call is never disabled) | blush-200 | `--color-disabled-fg` (4.63:1) | No hover, `cursor: not-allowed` |

With enlarged text a button's label may wrap; the heights in §7.1 and §7.2 are minimums (J1).

### 7.2 Button, secondary (light)

Same box. Transparent fill, 1 px ink-900 border, ink-900 label. Ratios below are on porcelain; on blush-200 (the Offers Call at every width, "Call to book this look" below 768 px) the border and label are 11.51:1 at rest, 13.52:1 on hover and 8.99:1 pressed, and the focus ring is 5.07:1.

"Call to book this look" below 768 px: full width, with the 20 px phone icon, 48 px tall. The label may wrap and the button grows with it when the text is enlarged. It stays one link at every width; only its style changes at 768 px.

| State | Fill | Label / border |
|---|---|---|
| Default | transparent | ink-900 (15.01:1) |
| Hover | `--color-secondary-hover` (blush-100) | ink-900 (13.52:1) |
| Focus-visible | transparent | focus ring |
| Pressed | `--color-secondary-pressed` (blush-300), `scale(0.98)` | ink-900 (8.99:1) |
| Disabled | transparent | border `--color-disabled-border`, label `--color-disabled-fg-outline` (3.10:1, inactive component, exempt) |

### 7.3 Buttons on plum

No button with a label sits on plum. The lightbox has icon buttons only (§7.5). The plum scope still resolves the accent, secondary and disabled roles (§1.3); measure the pairs before a labelled button is ever placed there.

### 7.4 Text link

| Context | Default | Hover | Pressed | Underline |
|---|---|---|---|---|
| Light | magenta-600 | magenta-700 | magenta-800 | Always on, 1 px, offset 4 px, same colour as text (so links never rely on colour alone) |
| On the hero video ("See prices", desktop) | ink-900 | ink-900, leader arrow slides 4 px right (`transform`, 240 ms `--ease-out`) | `opacity: 0.8` | Same, ink-900 |

On the hero menu card (below 1024 px, porcelain), "See prices" is a light-context link: magenta-600.

Focus-visible on any link: the standard focus ring (§7.12), radius 2 px.

### 7.5 Icon button

Visual 40 px circle inside a 44 px hit area, 24 px icon.

| Context | Default | Hover | Pressed | Disabled (`aria-disabled`) |
|---|---|---|---|---|
| Light | transparent, 1 px ink-900 border, ink-900 icon | `--color-secondary-hover` fill (blush-100) | `scale(0.94)` | border `--color-disabled-border`, icon `--color-disabled-fg-outline` (3.10:1, inactive, exempt) |
| On media (hero pause/play) | solid porcelain-50 fill, ink-900 icon (15.01:1), no border | `--color-secondary-hover` fill (blush-100) | `scale(0.94)` | Never disabled |
| On plum (lightbox close, prev, next) | transparent, 1 px cream-100 border, cream-100 icon | `--color-secondary-hover` fill (plum-800) | `scale(0.94)` | border `--color-disabled-border`, icon `--color-disabled-fg-outline` (6.45:1); `/styleguide` only: the lightbox wraps, so Previous and Next are never disabled (PRD §10, 23 Dec, E4) |

Focus-visible in every context: the standard focus ring (§7.12). Every icon button has an `aria-label`; pause/play swaps both icon and label.

### 7.6 Tabs (Prices)

- Tab list: a row of four Bodoni words (Tab style), `clamp(10px, 25vw - 70px, 32px)` apart (32 px from 408 px), over a 1 px blush-200 hairline. All four words are fully visible at every width from 320 px (PRD §10, J22). The row still sits in a horizontal scroller (`scroll-snap-type: x proximity`, no visible scrollbar), which only moves when the visitor enlarges the text. The scroll container's right outer edge **is the content edge**; it never bleeds into the 20 px right margin (the Lottie keep-out, §5.2). Focus moves scroll the focused tab fully into view. Below 768 px, when a Services row selects a tab (`a[data-prices-tab]`, brief §4.3), the row is scrolled horizontally only (`scrollLeft`, never `scrollIntoView`) so the selected tab is fully visible, ring included (PRD §10, 21 Dec, K3).
- Tab buttons: 8 px padding top and bottom (K5), and at least 44 px tall, which matters below 768 px, where the words are smaller.
- Scroll container padding: **8 px on all four sides**, the first spacing step at or above the 5 px a focus ring needs (3 px offset + 2 px width). `overflow-x: auto` also clips vertically, so without it the ring of the first, last or focused tab would be cut. To keep the first word aligned with the content's left edge, the container is pulled 8 px left (`margin-inline-start: -8px`): below 1024 px that lands in the left side margin, which the Lottie never uses (it runs on the right); from 1024 px it stays inside the content box, because Prices content starts at column 5. `scroll-padding-inline: 8px`, so a tab scrolled into view on focus lands with its whole ring visible. The 1 px hairline is the bottom border of the inner tab list, not of the scroll container, so it sits 8 px above the container's bottom edge and the ring below a tab still has room.
- Hairline length (K6): the inner tab list is at least as wide as the panel, so the hairline spans the panel width. From 1024 px the container also takes `margin-inline-end: -8px` (`-mr-2`), which cancels its 8 px end padding, so the hairline reaches the content edge; the pull lands in the 96 px right margin, which the Lottie never uses there (its lane is on the left). Below 1024 px there is no end pull, because the right margin is the Lottie keep-out (§5.2), so the hairline stops 8 px short of the content edge.
- Spacing (K5): **24 px from the hairline to the panel's first content** (the Nails note, or the first row's box on the other tabs), made of the container's 8 px bottom padding plus 16 px. Intro to tab row and the 1024 px alignment are in brief §4.4.
- Inactive: stone-500 (6.04:1). Hover: ink-900. Selected (`aria-selected="true"`): ink-900 plus a 2 px magenta-600 underline (6.61:1 against porcelain) sitting on the hairline.
- The underline is one element that slides between tabs with `transform: translateX() scaleX()`, 300 ms, `--ease-out`. Reduced motion: it jumps. **Phasing (K4):** T2.3 ships a static underline per tab, an `aria-selected:` pseudo-element under the selected word with the same 2 px magenta-600 on the hairline; this single sliding indicator replaces it after launch (J20) (hooks `data-tabs` and `data-tab-panel`, Tech §5), static under reduced motion.
- **Without JS (K1):** the static HTML is the tabbed state (Nails selected); `@media (scripting: none)` (`noscript:`) hides the tablist and shows all four panels, each headed by an h3 of its category label, which is `display: none` when scripting is on. The h3 is in Tab style (`text-tab`), 24 px from the h3 to its panel's content and 48 px between panels (PRD §10, 21 Dec, L2). Hydration renders the same markup, so nothing shifts.
- **No-JS panel roles (M2):** without JS the four panels keep `role="tabpanel"` and `tabindex="0"` although the tablist is hidden, so there are four extra tab stops and "tab panel" is announced with no tabs (axe raises nothing). Accepted as part of K1, so the markup is identical before and after hydration (PRD §10, 21 Dec, M2).
- Focus-visible: focus ring around the word, radius 2 px. Arrow keys, Home and End per the ARIA tabs pattern (F3.2).

### 7.7 Price row

Order (Goran, 11 Dec; PRD §6 item 4): **name · dot leader · minutes · price**. Grid: `name | leader | minutes | price` on desktop. Each row is its own grid, with no shared subgrid, so the minutes sit at the same place on every row except Nail Art, whose minutes sit further left because its range and unit are wider than a fixed price (PRD §10, 21 Dec, K11).

| Part | Style | Colour |
|---|---|---|
| Name | Body (17 px desktop, 16 px mobile) | ink-900 |
| Dot leader | 2 px dots on a 4 px pitch along the text baseline (whole pixels, so every row draws the same; linear-gradient background), fills the free space, `aria-hidden` | blush-300 (decorative) |
| Minutes | Meta style, right aligned in a fixed 64 px column | stone-500 (6.04:1) |
| Price | Price style, right aligned, `min-width: 4ch`, tabular | ink-900 |
| Range price | Range in Price style ("€1–5", built by the formatter), unit in Small stone-500 on the same baseline, 4 px apart | ink-900 range, stone-500 unit |

**Data shape** (so components never split or restyle strings themselves; T1.3 owns the types):
- Minutes are stored exactly as the PRD writes them, lower case: `"45 min"`, `"+10 min"`. The uppercase look comes from CSS `text-transform: uppercase` in the Meta style, so screen readers get the plain words. The component prints the string verbatim in a plain `<span>`, so "+5 min" keeps its "+" (K7).
- A fixed price is stored as a number (`25`) and formatted `€25` by one shared formatter.
- A range price is stored as numbers plus a unit: `{ min: 1, max: 5, unit: "per finger" }` (F3.4, F8.2; Goran, 11 Dec, PRD §10). The same shared formatter turns `min` and `max` into "€1–5" (the en dash is the range sign, no spaces), which the component renders in Price style, with `unit` in Small beside it. No "€" lives in the data, and the component never parses text.

- Row padding 16 px top and bottom on desktop, 12 px on mobile. No rule between rows; the leaders do the work.
- **Mobile:** name on line one, minutes under it in Meta; leader and price on line one to the right. The leader stays, shortened.
- **Wrapped names (K10, M1):** when a name wraps, the leader and price sit on the name's **last** line (last-baseline alignment), and the leader starts right after the last word of that line, not at the name column's edge: the menu convention. The 16 px leader minimum still holds. On desktop the minutes share that baseline; on mobile they stay under the name (PRD §10, 21 Dec, M1).
- **Enlarged text (J1):** where the list is under 13rem wide, the name takes the whole line without a leader, and the minutes and price go under it.
- Column gap: 8 px between the row's columns (name, leader, minutes, price).
- Leader minimum: the leader is never narrower than 16 px, at every width.
- Mobile minutes: no extra space between the name and the minutes line; the minutes line follows the name's last line directly.
- Markup (K7): the rows of a panel are a `<ul role="list">` of `<li>`.
- Not interactive: no hover state.
- Category note ("Every hand treatment includes a hot towel and hand cream", PRD §2.1): Small, stone-500, above the first row, preceded by the 24 px eyebrow rule: rule, 12 px, then the text, and 8 px from the note to the first row's box (K5, brief §4.4).
- Note rule: it sits half a line down (`0.5lh` of the note's Small line, 11 px desktop, 10.5 px mobile), so it stays beside the note's first line when the note wraps. Colour `--color-fg-muted` (stone-500), like the eyebrow rule. `0.5lh` is a line-relative offset, not a spacing step.

### 7.8 Swatch (shade card cell, on the blush-100 card)

A `<button aria-pressed>` containing, top to bottom: "No. 04" (Meta, stone-500, 5.44:1, `aria-hidden`), the circle, the display name (Small, ink-900, 13.52:1), the hex (Caption, stone-500, 5.44:1, uppercase, tabular, `aria-hidden`). **The hex is hidden below 768 px** (Goran, 11 Dec; PRD §6 item 7). The accessible name is the display name only. The group's name "Shade" (`shadeStudio.groupShade`) is its `aria-label` and is **not shown** (J11): the numbered swatches name themselves, and a visible label would add 32 px between the stage and the swatches, leaving 11 px spare on a 375 × 667 phone where the two have to fit one screen (brief §4.7).

- Circle: 48 px from 768 px, 40 px below, filled with `hex` (`peach-ombre` shows its gradient top to bottom). 1 px `--color-contour` ring (stone-500, 5.44:1 against the card) inside the edge, on every shade (§3.4).
- Cell: 5 × 2 grid on desktop and mobile. The shade card is a full-width module (§5.2), so at 375 px each cell is **67 px wide** (335 / 5). Vertical stack at 375 px: number 16 + gap 8 + circle 40 + gap 8 + name up to two lines (2 × 21) = **114 px** tall; every name fits two lines without breaking a word (§4.5). The selected ring (40 + 2 × 3 offset + 2 × 2 ring = 50 px) stays inside the 67 px cell, and inside the 56 px cell at 320 px, where every name still takes at most two lines ("Midnight", the longest word, is 55.7 px).
- From 768 px, with the hex (J11): number 16.2 + 8 + circle 48 + 8 + name 22.5 + **4** + hex 18.2 = **124.9 px** at 1440. The 4 px ties the hex to its name; with 8 px the hex sat as close to the next row's number as to its own name. Card: 16 + 124.9 + 8 + 124.9 + 16 = **289.8 px** at 1440, 288.6 px at 1024, 287.9 px at 768 (measured in Chromium). Below 768 px, two-line names: 16 + 114.2 + 8 + 114.2 + 16 = **268.4 px** at 375.
- Swatch names use `text-wrap: balance`, so below 768 px "Teal cat-eye" breaks as "Teal / cat-eye" and not at the hyphen.
- Names stay on one line from 768 px. The one tight case is 1024 px, where "Midnight black" is 95.8 px in a 95.3 px cell and would wrap, making the card 310.5 px. So from 1024 to 1279 px only, the name's box runs 2 px past the cell on each side: 99.3 px of room at 1024, and 97.6 px beside a 15 px classic scrollbar. It is text only. The closest neighbouring names are 7.6 px apart at 1024 (5.9 px with the scrollbar) and 14.7 px apart with the 1.4.12 text spacing, where long names wrap. From 1280 px the cell is 125 px and needs no overhang.
- Larger text: circles, the shape box and the stage are sized in px, cells are `minmax(0, 1fr)`, and a long name or hex may break (`overflow-wrap: anywhere`, the hex at most as wide as its cell), so at 200% text the section grows taller, never wider than the page (checked at 320, 375, 768, 1024 and 1440 px). This keeps it out of the T2.12 overflow list (PRD §10, 23 Dec, J1).
- **Forced colours:** the circles keep their real shade colours, because the colour is the content. The contour ring takes the system `CanvasText` colour and the selected ring `Highlight`.

| State | Treatment |
|---|---|
| Default | As above |
| Hover | Circle lifts `translateY(-2px)`, 200 ms; the name stays ink |
| Focus-visible | Magenta-600 focus ring around the whole cell (5.95:1 on the card), radius 2 px. It may cross the card's edge onto blush-200 (5.07:1) |
| Pressed | Circle `scale(0.96)`, 120 ms |
| Selected (`aria-pressed="true"`) | 2 px magenta-600 ring around the circle at 3 px offset (5.95:1 against the card), and the name gets a 1 px magenta-600 underline (5.95:1). Two cues, not colour alone. The contour ring stays, and the 3 px of card between circle and ring keeps the ring clear of a magenta or cherry fill |

Focus (rectangle around the cell) and selected (ring around the circle) are different shapes, so a focused selected swatch shows both clearly.

### 7.9 Shape buttons (nail outlines, on blush-200)

Three `<button aria-pressed>`: Almond, Coffin, Square. Each is a single nail outline drawn to the icon spec (§8.1), 48 px, with its word under it in Small. Button box 80 × 96 px (minimums, so larger text can grow the box), 24 px apart: the row is 288 px and fits the 335 px module width at 375 px. **Below 360 px the gap is 16 px** (J11): 272 px, inside the 280 px content width at 320 px. The row may wrap (`flex-wrap`, 16 px row gap), which happens only with larger text. **Forced colours:** the selected underline takes the system `Highlight` colour.

- **Almond:** tapered oval rising to a rounded tip (J24), the same path as on the hand. **Coffin:** sides taper to a flat, narrower tip with sharp corners. **Square:** straight sides, flat tip, 1.5 px corner softening. All three share the same cuticle curve and width so only the tip changes.

| State | Outline | Fill | Label |
|---|---|---|---|
| Default | stone-500 (4.63:1) | none | stone-500 (4.63:1) |
| Hover | ink-900 (11.51:1) | none; the outline redraws tip-first (`stroke-dashoffset`, 360 ms) | ink-900 (11.51:1) |
| Focus-visible | | | Magenta-600 focus ring around the box (5.07:1) |
| Pressed | `scale(0.96)` | | |
| Selected | ink-900 (11.51:1), so any shade reads inside it (§3.4) | current shade `hex` (so the button previews the look) | ink-900 plus 2 px magenta-600 underline (5.07:1) |

### 7.10 Finish picker (on blush-200)

Four `<button aria-pressed>` words in a row: Gloss, Chrome, Cat-eye, French. Title style, 24 px apart; one row on mobile too (291 px measured, inside the 335 px module width, §4.5).

- **Targets (J11):** each button is at least 44 × 44 px. "Gloss" is only 42.8 px wide at 375, so every word takes `min-width: 44px`, the text left-aligned and the underline the word's width. In Chromium the row is then 292.2 px at 375.
- **Below 360 px the gap is 16 px** (J11): 268.2 px, inside the 280 px content width at 320 px. The row may wrap like the shape row.

- Default: stone-500 (4.63:1). Hover: ink-900 (11.51:1). Selected: ink-900 plus a 2 px magenta-600 underline (5.07:1) that slides between words (same mechanics as the tabs). Focus ring magenta-600 (5.07:1). Pressed: **ink-900** at `opacity: 0.8` (6.76:1; stone-500 at 80% would drop to 3.21:1, and a tap has no hover state to turn the word ink first).
- **Phasing (J8):** T2.6 ships a static underline under the selected word; the slide comes after launch, as in Prices (§7.6, J20).
- **Forced colours:** the selected underline takes the system `Highlight` colour.
- **Without JS (J9):** the skin tone, shade, shape and finish groups with their labels are hidden (`noscript:`, `@media (scripting: none)`). The default hand, the niche, the summary, the Call and the note stay.

### 7.10a Skin tone picker (on blush-200, J24)

Six `<button aria-pressed>` circles directly under the hand, in a group labelled "Skin tone" (Meta, stone-500). Each button's name is the tone's name; the selected name stands beside the row in Small, ink-900, `aria-hidden`, because the pressed button already says it.

- Target 44 × 44 px, circle 28 px, 1 px stone-500 ring (4.63:1 on blush-200), so the pale tones read. Selected: 2 px magenta-600 ring at 3 px offset (5.07:1), as on the swatches. Focus: the standard ring around the target. Hover and pressed as the swatches (§7.8).
- From 768 px: label, circles, selected name on one line, 16 px apart, 20 px under the stage; the row pulls left by the 8 px of empty target, so the first circle lines up with the label's gap.
- Below 768 px: label and name on one line, the circles under them across the full module width, the first and last circle flush with its edges; 16 px under the stage.
- Circle colours, in `content/shades.ts`: Fair `#DEB8A5`, Light `#CFA68D`, Medium `#C6946A`, Tan `#A97F5F`, Brown `#8A6147`, Deep `#66453A`. They keep their real colour in forced colours, like the swatches; the ring takes `CanvasText`, the selected ring `Highlight`.

### 7.11 Bundle toggle (Offers, on the blush-200 band)

Three `<button aria-pressed>` words, Nails, Feet, Lashes, in Bodoni at H3 size, each preceded by a 24 px square box drawn as a 1.25 px line.

- Off: word stone-500 (4.63:1), empty box in ink-900.
- On: word ink-900 (11.51:1), a tick draws into the box (300 ms), 2 px magenta-600 underline (5.07:1 against the band).
- Hover: word ink-900. Focus ring magenta-600 on the band (5.07:1). Pressed `scale(0.98)`.
- Result: the `%` in the Numeral style, magenta-600 (5.07:1); the hint (F4.3) in Body ink-900. Change animates with a 12 px rise and fade (`--duration-reveal`) inside an `aria-live="polite"` region.

**T2.4 plan lines (PRD §10, 21 Dec, S4 to S14).** Layout per breakpoint is in brief §4.5; these are the component rules.
- **Box, tick and underline (S11).** The box is a **square**: 24 × 24 px, sharp corners (no radius), a 1.25 px ink-900 line drawn inside the 24 px (SVG `viewBox="0 0 24 24"`, `rect` at x and y 0.625, 22.75 × 22.75, `stroke-width: 1.25`), ink-900 in both states (11.51:1 against the band). The tick is drawn inline in the component (T3.3 decision), not an icon from `components/icons/`: one stroke, magenta-600, 1.25 px, round caps and joins, inside the same SVG: `M7 12.5 L10.5 16 L17 8` (a 4.9 px short leg, a 10.3 px long leg), which keeps its caps at least 5.1 px clear of the box line's inner edge on every side; `aria-hidden`, like the box. Gap box to word 8 px. The underline is 2 px magenta-600 (5.07:1 against the band), the word's width, its bottom edge on the bottom edge of the word's line box, like the tab underline on its hairline (§7.6). Off state: the tick and the underline stay in the DOM at `opacity: 0`; on (`aria-pressed="true"`): `opacity: 1`, no transition in T2.4 (S14).
- **Resting state (S4).** Nothing is selected at rest, in the static HTML too: three toggles off, the result cell shows `offers.hint.none` in Body ink-900. No preselection.
- **Result cell height (S5).** The live region and an `aria-hidden` stack of all 8 filled results share one grid cell (`grid-area: 1 / 1` on every layer). The stack layers are `visibility: hidden` (out of the accessibility tree, not selectable, not found by find-in-page, still taking space), set in exactly the live region's styles, so the cell is as tall as the tallest of the 8 at every width and under WCAG 1.4.12 text spacing. The visible result sits at the top of the cell (`align-self: start`): the numeral's line box, or in hint states the hint's first line, starts at the cell's top. The cell's bottom never moves, so the note and the Call never jump.
- **Numeral width cap (S8).** Measured in Chromium with the site's Bodoni Moda (proportional lining figures, -0.02em): "10%" is **1.9940 em** wide and "15%" 1.8745 em at every Numeral size, because the size never drops below 96 px and `opsz` stops at 96 (191.4 px at 96, 269.2 px at 135, 319.0 px at 160). At 1024 px the column 9 to 12 is 263.4 px and the uncapped numeral (135.0 px) needs 269.2 px. Rule: the result column (columns 9 to 12 from 1024 px, the full content width below) is a size container, `container-type: inline-size` (Tailwind `@container`), and the numeral is `font-size: min(var(--text-numeral), 50cqi)`, line height still the unitless 0.9. At 1024 the numeral renders at 131.7 px and "10%" at 262.6 px in the 263.4 px column; its ink measures x 7 to 262 px inside the column, so nothing crosses the column edge. The cap only bites from 1024 px to 1055 px; above that, and at every width below 1024 px (the column is the full content width: 50cqi is 167.5 px at 375, 344 px at 768), `--text-numeral` wins unchanged. Without the container `cqi` would fall back to the small viewport width, so the container is required. The same `min()` applies to the numerals in the S5 stack, so the cell's height follows the capped size.
- **Alignment (S9).** From 1024 px the whole result column is right-aligned: numeral, result line or hint, the note row and the Call, whose right edge is the content edge (column 12). Below 1024 px all of it is left-aligned. The **Gift** sits on the note's aligned edge: below 1024 px at the start of the note's first line, 8 px before the text, the wrapped lines aligning with the text and not under the icon; from 1024 px the row is mirrored (`flex-direction: row-reverse`, the DOM order unchanged and the icon `aria-hidden`), so the Gift sits at the column's right edge, flush with the Call's right edge, and the right-aligned text ends 8 px before it. In both cases the 24 px icon is centred on the note's first line box.
- **Spacing (S10), checked against §5.1.** Every value is on the scale: box to word **8**; toggles **24** apart in the 768 to 1023 row; toggles **16** apart in the stacked lists (below 768 px and from 1024 px, brief §4.5); group label to the first toggle **16**; intro to the group **48** and toggles to the result cell **48**, below 1024 px; numeral to result line **8**; result cell to the note **32**; Gift to note text **8** (horizontal); note to Call **24**. Distances are between boxes, not ink: the label's and the line's line boxes, the toggle's 48 px button box, the result cell (so "line to note" is measured from the cell's bottom, the tallest of the 8, and the gap is larger in hint states), the numeral's 0.9 line box. From 1024 px the tops of the three panes are level with the top of the eyebrow line: the eyebrow in columns 1 to 4, the group label's line box in columns 5 to 8 (the same 12 / 16 px line as the eyebrow, so the baselines align too), and the result cell in columns 9 to 12. Confirmed as proposed; nothing corrected.
- **Call (S12).** The Offers Call is the secondary button (§7.2) at the **standard** size, 48 px tall, 24 px padding, **no icon**, accessible name "Call to book" with no hidden suffix, `tel:` link. Hover and pressed use `--color-secondary-hover` (blush-100, ink 13.52:1, fill 1.17:1 against the band) and `--color-secondary-pressed` (blush-300, ink 8.99:1, fill 1.28:1 against the band); the 1 px ink-900 border (11.51:1) is the boundary. No magenta button in the band (P2).
- **Without JS (S7).** `@media (scripting: none)` (`noscript:`) hides the group (its label and the three toggles) and the whole result cell (the live region and the S5 stack). The note and the Call stay. In their place a static list shows the three discount results; it is always in the server HTML and `display: none` when scripting is on (`hidden noscript:block`), the same pattern as the Prices h3 labels (§7.6), 0 JS.
  - Content: the three discount results exactly as `fill` builds them for the live region (S1), in offer order: Nails + Feet, Nails + Lashes, all three. Each is the numeral string and the `offerCopy.result` line. No heading, no new string, no hint, never "0%".
  - Markup: `<ul role="list">` of three `<li>`; each holds the numeral `<span>`, a space, and the line `<span>`, both `display: block`, so it reads as one sentence, like the live `<p>` (S6).
  - Numeral: **H3 style** (`text-h3`: Bodoni Moda 500, 28 px at 375 to 32 px at 1440, line height 1.2, -0.005em), lining figures, **ink-900** (11.51:1 on the band). Not the Numeral size and not magenta: the magenta numeral answers a choice, and with no choice to make the list reads as a printed card. Magenta in the list: 0 px², so the no-JS Offers screen holds less magenta than the JS worst state at every width (brief §4.5), and P2 is untouched.
  - Line: Body, ink-900 (11.51:1), max 62ch (§4.1).
  - Spacing: numeral to line **8**; **32** from one item to the next; below 1024 px, intro to the list **48** (as intro to the group), list to the note row **32** (as the result cell to the note), note to Call **24**.
  - Placement and alignment: below 768 px the list spans the full content width (335 px at 375, like the toggles), left-aligned; 768 to 1023 px it sits under the heading block across the 8 columns, left-aligned, one item under the other; from 1024 px it takes the group's pane, columns 5 to 8, left-aligned like the toggles, the first numeral's line box level with the top of the eyebrow line, while columns 9 to 12 keep the note row and the Call right-aligned (S9), the note row's top level with the eyebrow line and the Call 24 px under it.
- **Motion phasing (S14).** T2.4 ships no motion: the tick, the underline and the result switch instantly. T4.1 adds the tick draw (the `<path data-part="tick" pathLength="1">` stays in the DOM), the underline, the 12 px rise and fade and the Gift, on the hooks `data-bundle` (island root), `data-bundle-toggle` (each button), `data-bundle-underline`, `data-bundle-result` with `data-state="discount|hint"` (the live region), `data-offers-note` and `data-offers-call`. T4.1 must not remount nodes inside the live region (double announcements).

### 7.12 Focus ring

`outline: 2px solid --theme(--color-focus inline); outline-offset: 3px;` on `:focus-visible`, for **every** focusable element (written with `--theme(... inline)` because it compiles to `var(--focus)`, which follows the lightbox's plum scope, §1.4): buttons, links, tabs, swatches, shape and finish buttons, bundle toggles, accordion summaries, icon buttons. One offset, 3 px. The single exception is the bottom bar, whose cells touch the screen edges, so the ring is drawn inset (`outline-offset: -4px`). Never removed, never replaced by a shadow.

| Where | Ring | Measured against what it sits on |
|---|---|---|
| Light sections, Shade studio included | magenta-600 | porcelain 6.61, blush-100 5.95, blush-200 5.07 |
| Over the hero video | ink-900 (`--color-focus-media`) | worst video pixel in the CTA zone 4.30, bottom-right corner 4.28, lowest anywhere in the text zones 3.37 |
| Lightbox | rose-300 | scrim `#321D28` 8.14 |
| Inside the bottom bar (cells are flush) | inset (`outline-offset: -4px`): magenta-600 on porcelain cells, porcelain-50 on the Call cell | 6.61 both |

### 7.13 Accordion (FAQ, native `<details>`)

- Item: 1 px blush-200 hairline on top; `<summary>` padding 20 px 0; question in Title style ink-900; a 20 px plus drawn in two 1.25 px lines on the right.
- Hover: question magenta-700 (8.32:1). Open: plus rotates 45° into a cross (`transform`, 240 ms). Standard focus ring around the summary (§7.12).
- Answer: Body ink-900, max 62ch, 24 px bottom padding. No height animation (it would need layout properties).

### 7.14 Status label (Open now)

Reserved height 24 px so the client-side label causes no CLS (F6.3). An 8 px dot, 8 px gap, then Small text in ink-900.
- Open: filled sage-700 dot (5.97:1 on porcelain). Closed: hollow 1.5 px stone-500 ring (6.04:1). Shape differs as well as colour.

### 7.15 Tag (only if the brief needs one, for example "Add-on")

Meta style, ink-900 on blush-200 (11.51:1), padding 4 px 8 px, radius 2 px. Not interactive.

### 7.16 Header and nav

- Solid porcelain-50 header (no transparency over the video, so nav contrast never depends on a frame), 1 px blush-200 hairline at the bottom, `--shadow-card` once the page has scrolled, on `::after`, so only its opacity animates.
- Logo: `public/brand/logo-wordmark.svg`, the "Nails Studio" signature ("Nails" magenta-600, "Studio" stone-500), at every width, with no ring, badge or mark (Goran, 12 Dec). One file at two render sizes: **219 × 46 px** from 1024 px, **129 × 27 px** below (set the height; the width follows at 128.5 px). It links to `#top` with `header.logoLabel` as its accessible name. Great Vibes exists only as outlines inside the SVG; it is never loaded as a web font. The ring-and-lotus `logo-mark.svg` is the favicon source only (T5.2).
- Nav links in Nav style: stone-500 default, ink-900 on hover, ink-900 plus a 2 px magenta-600 underline when `aria-current="true"` (F1.2). The underline grows in place while the last one shrinks (300 ms, `--ease-out`). Labels, in page order (PRD §6 item 1): **Services, Prices, Offers, Shade studio, Visit**.
- Link box: 44 px tall, `padding-inline` 8 px, 8 px between boxes, so the labels sit 24 px apart and the shortest box ("Visit", 31.2 + 16 = 47.2 px) still clears the 44 px target. Same from 768 px up.
- Call button: primary, compact (§7.1), with the phone icon, at every width where the header shows it.
- **Very short viewports** (height below 30rem: 400% zoom, landscape phones; J16): the header is not sticky and scrolls away with the page, and `scroll-padding-top` drops to 8 px, so anchors land 16 px below the top. The bottom bar stays.
- **Enlarged text, from 768 px (J1):** when the nav no longer fits beside the logo, it wraps under it and the header scrolls away, as above.
- **Scrolling (F1.1, F1.4):** a clicked anchor glides. Opening a shared link, moving with Tab and reduced motion jump at once.

What the header holds at each width (Goran, 11 Dec, PRD §10):

| Width | Header height | Left | Right, flush with the content edge |
|---|---|---|---|
| Below 768 px | 56 px | Wordmark, 129 × 27 | Nothing: no nav and **no Call button**, because the bottom bar carries Call (this also keeps the first mobile screen inside the magenta budget, §2) |
| 768 to 1023 px | 56 px | Wordmark, 129 × 27 | The five anchors, 24 px space, compact Call with icon |
| 1024 px and up | 72 px | Wordmark, 219 × 46 | The five anchors, 24 px space, compact Call with icon |

**Fit at 768 px**, the narrowest case (688 px content width). Labels measured with CoreText from the Figtree file at the Nav style (500, 15 px, 0.01em): Services 58.7, Prices 41.8, Offers 44.2, Shade studio 90.2, Visit 31.2, total 266.2 px. Boxes add 5 × 16 = 80 px and the gaps 4 × 8 = 32 px, so the nav is 378.2 px. With 24 px space and the 97 px compact Call, the right group is 499.2 px. That leaves 688 − 499.2 = **188.8 px** for the logo and the space before the nav; keeping at least 32 px of space, the header logo box at 768 to 1023 px may be up to **156 px wide**. The wordmark at 27 px tall is 128.5 px wide (129 px box), so the space before the nav is 188.8 − 128.5 = **60.3 px** (59.8 px against the 129 px box), well above the 32 px minimum (measured in the T0.5 header mock at 768 × 56). Everything fits on one row, so no label is shortened. A focus ring on the Call button reaches 5 px into the right margin, which §5.2 allows; the header also sits above the Lottie layer, which is clipped below it.

### 7.17 Mobile bottom bar (below 768 px only)

- Height 64 px plus `env(safe-area-inset-bottom)`; porcelain-50 background, 1 px top rule in `--color-rule-strong` (blush-300, decorative), no shadow.
- Three equal cells, each an icon (24 px) over a label in Meta style: **Call** (magenta-600 fill, porcelain-50 icon and label, 6.61:1), **Prices** and **Hours** (ink-900 on porcelain, 15.01:1).
- Pressed: Call cell magenta-800; other cells blush-100. Focus ring inset (§7.12). The phone icon rocks on press (≤ 400 ms).

### 7.18 Lightbox

Scrim plum-950 at 96% opacity (composite measured as `#321D28`), image centred with radius 2 px, caption in Small cream-100 (13.39:1), counter in Meta plum-300 (8.00:1), icon buttons in the plum variant. It is the only `data-surface="plum"` scope on the site.

Layout and behaviour below: PRD §10, 23 Dec, E1 to E8 and E11 to E13 (T2.5); E9 is code structure (Tech §2), E10 is the gallery stacks (brief §4.6). Every gap is a §5.1 step; 44 px is the target size. No new token, colour or copy; the one new text or UI pair, the rose-300 ring on the scrim, is measured (8.14:1, §10.3).

**The opener: the gallery plate (E2, E8).**
- Each plate is an `<a>`, not a `<button>`. Its `href` is the plate's largest desktop WebP (`/images/g1-1920.webp`; G6 has no 1920, so `/images/g6-1200.webp`), with `aria-haspopup="dialog"`. Its accessible name is the `<img>` alt text (brief §5.7); the Caption is a sibling outside the link, so it is not part of the name. The lightbox takes over an unmodified primary click; a modified click (new tab, new window, download) and every click without JS or before the page has hydrated open the file.
- The link is `display: block` and exactly the image box. **No hover state** at any width: no fill, no zoom, no colour change.
- Focus-visible: the standard ring (§7.12), 2 px `--color-focus` (magenta-600 in the light scope, 6.61:1 on porcelain) at 3 px offset, radius 2 px, drawn round the image only. It reaches 5 px past the plate, so it stays 3 px clear of the Caption 8 px below, leaves 6 px between the two plates of a mobile pair (16 px gap), and may enter the right margin by the 5 px allowance (§5.2).
- Plate spacing (8 px to the Caption, 24 px to the next plate, 16 px between a mobile pair): brief §4.6.

**The dialog.** Native `<dialog>` opened with `showModal()` (E6), named by `lightbox.label`. It fills the viewport (`inset: 0`, width and height 100%, the UA `max-width`, `max-height`, margin, border and padding reset) and is itself the scrim: its own background is plum-950 at 96%, and `::backdrop` is transparent. `overflow-y: auto`, `overscroll-behavior: contain`, never a horizontal scroll. A click whose target is the dialog element itself (its padding and the empty space between the parts) closes it; the image, the counter and caption block and the three buttons are not scrim. Esc and Close are the other two ways out: the browser's Back button leaves the page as usual and does not close the dialog, which adds no history entry (E13; the Android system Back gesture is checked in T5.3).

**Before the first open.** The eight slides mount on the first open. Until then the page holds no lightbox image, so none is requested, and the counter and caption are empty.

**Page scroll lock (F5.2).** While the dialog is open the page behind does not scroll and keeps its position. Where the page has a classic scrollbar that takes space, the dialog carries `data-gutter`: the scrollbar's strip stays reserved, so nothing shifts on open or close. The dialog cannot cover that strip, so the page canvas paints it in the scrim's composite colour (`#321D28`, mixed in CSS from the plum-950 and porcelain-50 tokens).

Padding: top `calc(env(safe-area-inset-top) + P)`, bottom `calc(env(safe-area-inset-bottom) + P)`, left `var(--outer-left)`, right `var(--outer-right)` (§5.1, so landscape notches are already in), with **P = 16 px below 1024 px and 32 px from 1024 px**. "Content edge" below means the inner edge of this padding.

Values used in the formulas (computed in CSS, not tokens):
- **C1**, the counter and one caption line: `calc(0.75rem * 1.35 + 4px + 1.5 * var(--text-small))`, 41.2 px at 375, 42.7 px at 1440.
- **C2**, the counter and two caption lines: `calc(0.75rem * 1.35 + 4px + 3 * var(--text-small))`, 62.2 px at 375, 63.3 px at 768, 64.0 px at 1024, 65.2 px at 1440.
- **r**, the ratio of the source on show: 4/5 or 3/2. Below 768 px every source on show is 4:5, because G2, G3, G4 and G6 show their `-mobile` crop there (E7) and the other four are 4:5 already; 3:2 appears only from 768 px.
- **cap**, the width of the largest file of that source: 1920 px for desktop sources, **1200 px for G6** and for every `-mobile` source. The image is never shown wider than its file (no upscaling).

**Image box:** `width: min(100%, Wb, Hb * r, cap)`, `aspect-ratio: r`, `height: auto`, radius 2 px (`--radius-xs`), no frame, no shadow. The `100%` is the image's grid area; it is the smallest term only where a classic scrollbar makes the dialog narrower than `100vw`. Wb and Hb per layout (below 768 px the counter and caption share the bottom row with Previous and Next, not the space under the image, so the image stays larger on landscape phones, E11):

| | Below 768 px, portrait: `(width < 48rem) and (orientation: portrait)` | Below 768 px, landscape: `(width < 48rem) and (orientation: landscape)` | 768 px and up |
|---|---|---|---|
| Close | Its own top row: the 44 px box's top on the top padding, its right edge on the right content edge | Top right, beside the image: top on the top padding, right edge on the right content edge | Same corner, at the top of the Next column |
| Image | 16 px under the Close row, centred across the content width, and centred vertically between the Close row and the bottom row | Top on the top padding, centred across the content width | Centred between Previous and Next; the image and the counter and caption block are centred vertically as one stack |
| Counter and caption | In the bottom row, between Previous and Next, 12 px from each | Same | 8 px under the image, left edge on the image's left edge, as wide as the image |
| Previous and Next | One bottom row, 16 px under the image, resting on the bottom padding: `grid-template-columns: 44px 1fr 44px`, column gap 12 px, Previous on the left content edge, Next on the right, buttons and text top-aligned (with a one-line caption the text block, 41.2 px, sits level with the 40 px circle) | Same, 16 px under the image | On the left and right content edges, each centred vertically on the image box, **G** = 16 px (768 to 1023) or 24 px (from 1024) from the image |
| Reserved row or block height | C2 (above 44 px) | `max(44px, C1)`: measured, every caption sets in one line on landscape phones (text width 416 px at 568 × 320, 515 px at 667 × 375); at 320 × 256 six captions (G1, G2, G3, G6, G7, G8) take two and the dialog scrolls | C2 under the image |
| Wb | `100vw - var(--outer-left) - var(--outer-right)` | `100vw - var(--outer-left) - var(--outer-right) - 120px` (a 44 px Close plus 16 px kept free on both sides, so the centred image never meets Close) | `100vw - var(--outer-left) - var(--outer-right) - 2 * (44px + G)` |
| Hb | `100svh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 108px - C2` (16 + 44 + 16 above, 16 + C2 + 16 below) | `100svh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 48px - max(44px, C1)` (16 above, 16 + row + 16 below) | `100svh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 2 * P - 8px - C2` |

The counter and caption are one block and one `aria-live="polite"` `aria-atomic="true"` region (E5): the counter first (`lightbox.counter`, Meta, plum-300, 8.00:1; Meta's uppercase gives "3 OF 8" on screen, the DOM text stays "3 of 8"), 4 px, then the caption (the plate's Caption text from brief §5.7, Small, cream-100, 13.39:1), both left-aligned. The block keeps the reserved height above even when the caption is shorter, so the image does not move from one photo to the next. The same block is the dialog's `aria-describedby` and is filled before the dialog opens, so every open announces the counter and caption, also when the same photo is opened again; the live region covers each change of photo while the dialog is open.

**Buttons.** Close, Previous and Next are the §7.5 icon button, "On plum" row: 44 × 44 px target, 40 px visual circle, **24 px icon** (`Close`; `Chevron` with `direction="left"` for Previous and `"right"` for Next). Default: transparent, 1 px `--color-border-strong` (cream-100) border and cream-100 icon, 13.39:1 on the scrim. Hover (`@media (hover: hover)`): `--color-secondary-hover` fill (plum-800), icon 11.19:1. Pressed: `scale(0.94)`. Focus-visible: the §7.12 ring in `--color-focus`, which is rose-300 in the plum scope, 8.14:1 on the scrim. **No disabled state:** Previous and Next wrap, 8 to 1 and 1 to 8 (E4). Names: `lightbox.close`, `lightbox.previous`, `lightbox.next`. Every button sits at least 16 px from the image, so a 5 px ring stays 11 px clear of it; at 844 × 390, the tightest case, the top of Next's box is 66.7 px below the bottom of Close's.

**Focus and order.** Focus moves to Close on open (E3). DOM and Tab order: Close, Previous, Next; Tab from Next returns to Close and Shift+Tab from Close goes to Next (E6). The image and the live region are not focusable. Esc and Close shut the dialog, and focus returns to the plate that opened it (F5.3).

**Touch.** At normal scale a sideways swipe of at least 48 px, more sideways than up or down, changes the photo: left for the next, right for the previous, wrapping like the buttons (E4). While the page is pinch-zoomed, one finger pans the photo in every direction and never swipes.

**Fit, measured** (formulas above, 1rem = 16 px, safe-area insets 0 unless noted; caption lines measured in Chromium with the Figtree file at the Small size of each width). Everything fits without scrolling; "spare" is the unused height in the image's slot.

| Viewport | Layout | 4:5 box | 3:2 box (G6 the same unless noted) | Caption lines, longest caption |
|---|---|---|---|---|
| 320 × 568 | Portrait below 768 | 280 × 350 (width-bound, 47.8 spare) | n/a | 2 (text width 168 px) |
| 375 × 667 | Portrait below 768 | 335 × 418.8 (width-bound, 78 spare) | n/a | 2 (223 px) |
| 375 × 548 (a 667 px phone with the browser bars shown) | Portrait below 768 | 302.2 × 377.8 (height-bound) | n/a | 2 |
| 667 × 375 | Landscape below 768 | 226.4 × 283 (height-bound) | n/a | 1 (515 px) |
| 568 × 320 | Landscape below 768 | 182.4 × 228 | n/a | 1 (416 px) |
| 844 × 390, insets left and right 47, bottom 21 | 768 and up | 212.4 × 265.5 | 398.2 × 265.5 | 2 under the 4:5 image (212 px), 1 under 3:2 |
| 844 × 390, no insets | 768 and up | 229.2 × 286.5 | 429.7 × 286.5 | 2 / 1 |
| 768 × 1024 | 768 and up | 568 × 710 | 568 × 378.7 | 1 |
| 1024 × 768 | 768 and up | 505.6 × 632 | 696 × 464 | 1 |
| 1440 × 900 | 768 and up | 610.2 × 762.8 | 1112 × 741.3 | 1 |
| 1920 × 1080 | 768 and up | 754.2 × 942.8 | 1414.2 × 942.8; **G6 capped at 1200 × 800** | 1 |

At 320 px the longest caption (G7) keeps to two lines in the viewer, where the text is 168 px wide. The third line E12 allows is under G7's plate in the gallery, where the Caption is 132 px wide (brief §4.6), so C2 stays at two lines.

**Larger text and long captions.** Required up to 200% text size, with or without the WCAG 1.4.12 text spacing (WCAG 1.4.4, 1.4.12), and at 400% browser zoom with normal text size, a 320 × 256 viewport (WCAG 1.4.10): the image, the counter and caption, and the three buttons never overlap, and no text is cut off. The image box follows its formula and is never cropped or squeezed further to make room, no grid row is ever shorter than its content, and when the rows together are taller than the viewport the dialog scrolls vertically, never horizontally, while the page behind stays locked (F5.2).
- C1 and C2 are in rem, so at 200% text size the reserve grows with the text (C2 is 120.4 px at 375) and the image shrinks to keep room for it.
- A caption that needs more lines than reserved makes its block taller. The extra height comes out of the spare height first, then the dialog scrolls. A third line at 320 × 568 takes the block from 62.2 to 83.2 px: the image keeps its 280 × 350 and moves up 10.5 px, with no scrolling. At 375 × 548, where nothing is spare, a third line would scroll by its own 21 px.
- At 200% G7's caption takes 6 lines at 320 × 568 and 4 at 375 × 667, so both scroll (content 696 and 681 px tall, measured with no row shorter than its content).
- In the counter and caption block a word breaks only when it is wider than the whole line (`overflow-wrap: break-word`). At 200% text size with the 1.4.12 spacing, "Magenta," in G8's caption is wider than its column.
- Close scrolls with the content and stays first in the Tab order.

**For Tech §7 `sizes` (E7).** The rendered width is `min(100%, Wb, Hb * r, cap)`. With insets taken as 0, `vh` in place of `svh` and the constants rounded down, these never come out smaller than the box: below 768 px, portrait `min(calc(100vw - 40px), calc(80vh - 136px))`, landscape `min(calc(100vw - 160px), calc(80vh - 73px))`; 768 to 1023 px, 4:5 `min(calc(100vw - 200px), calc(80vh - 82px))` and 3:2 `min(calc(100vw - 200px), calc(150vh - 154px))`; from 1024 px, 4:5 `min(calc(100vw - 328px), calc(80vh - 108px))` and 3:2 `min(calc(100vw - 328px), calc(150vh - 204px))`. The cap needs no `sizes` term, because no file wider than the cap exists, and neither does the `100%`, which only ever makes the box narrower. The strings are in Tech §7. `min()` and `vh` inside `sizes` were checked in Chromium and WebKit on 23 Dec; Firefox follows in T5.3.

**Motion (T4.1).** The open fade, the image cross-fade, the Close quarter turn and the Chevron nudge (brief §7.1); closing is instant. Each slide carries the clip and the 2 px radius, so the outgoing photo keeps its own size during the fade.

---

## 8. Icons and motion

### 8.1 Icon spec (from AGENTS.md, restated)

- `viewBox="0 0 48 48"`, `fill="none"`, `stroke="currentColor"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, no `vector-effect`; the line stays 1.25 px at every size through the `--icon` size variable (`stroke-width` = 60 / `--icon`, Tech §5; Goran, 14 Dec).
- Drawn by hand, every `<path>` one continuous stroke (one subpath), as few strokes as possible, optically balanced at 20, 24, 32 and 48 px (Lash and Wax are used at 32 px and up, Tech §5). Every icon takes `className` and `animated?: boolean`.
- Colour: `--color-fg` (ink-900; cream-100 in the lightbox), porcelain-50 inside a magenta button. Icons are never magenta on their own.
- Draw-on: `pathLength="1"`, `stroke-dashoffset` from the hidden state (Tech §5) to 0, `--duration-draw`, `--ease-pen`, 80 ms stagger per path in document order.
- Micro-motion on hover, focus-visible and tap: one meaningful motion per icon (lash blinks, bottle tilts and drips, brush strokes, clock hand moves, pin hops, phone rocks), `transform`, `opacity` or `stroke-dashoffset` only, at most 400 ms.
- Set: Lash, PolishBottle, Foot, Wax, Clock, Pin, Phone, Gift, Sparkle, Heart, Play, Pause, plus the three nail outlines (Almond, Coffin, Square) for §7.9. Play and Pause have no micro-motion of their own (the swap and the pressed scale are the feedback). T3.3b adds Arrow, Close and Chevron.

### 8.2 Motion tokens

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Reveals, underline slides, lifts (overrides the Tailwind default) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Colour crossfades, video fade |
| `--ease-pen` | `cubic-bezier(0.45, 0.05, 0.25, 1)` | Line drawing: icons, shape outlines, the nail brush mask |
| `--duration-press` | `120ms` | Pressed scale |
| `--duration-hover` | `200ms` | Colour changes on hover |
| `--duration-micro` | `320ms` | Icon micro-motions (ceiling 400 ms) |
| `--duration-slide` | `300ms` | Tab, nav and finish underlines |
| `--duration-swatch` | `400ms` | Nail colour change and 3D colour lerp; starts together with the brush mask |
| `--duration-brush` | `500ms` | Brush-stroke mask, cuticle to tip; runs in parallel with the fill, so the colour lands within 500 ms (§3.3, F10.1) |
| `--duration-reveal` | `600ms` | Section reveal: fade plus 12 px rise |
| `--duration-draw` | `800ms` | Icon draw-on |
| `--duration-video` | `600ms` | Video fade-in over the poster |
| `--stagger` | `80ms` | Between items in a draw or reveal group |
| `--reveal-distance` | `12px` | Reveal offset (inside the 8 to 16 px rule) |

No bounce, no spring overshoot, no parallax. Motion is added last (Phase 4).

**Reduced motion** (`prefers-reduced-motion: reduce`): no transforms; icons render fully drawn; reveals show content immediately; underlines jump; colour changes are instant; the Lottie shows its last frame; no hero video; the 3D falls back to the static image.

### 8.3 Lottie colours

Mirrored in the constants block of `scripts/build-lottie.mjs`: line magenta-600 at 1.25 px (1 px on mobile), brush head line stone-500, motifs (drop, lash, heart) stroked magenta-600 with a cap-400 fill. Three colours, no gradients.

**No magenta on plum (P4), and no clip needed.** The only plum on the page is the niche, and it lies inside the content box, flush with its right edge. The line never enters the content box (§5.2): it runs in the left lane from 1024 px and in the right margin below, where it stays 13.5 px (below 768 px) and 29.5 px (768 to 1023 px) clear of the niche, motif dots 11 and 27 px. So the line runs past Shade studio unbroken, on blush-200 at 5.07:1 (brush head stone-500, 4.63:1), and `ScrollLottie` needs no clip. The rule to keep: **the niche and its canvas never reach outside the content box.** The lightbox is a modal dialog above the layer and covers it.

---

## 9. Hero video: rules that follow from the measurements

1. **Header is solid**, so nothing in the nav sits on the video.
2. **Desktop (1024 px and wider, landscape):** all hero text is ink-900, set in grid columns 7 to 12, and sits inside the safe box **x 50 to 94%, y 15 to 70% of the video frame**. Worst measured ink contrast in that box over the poster and all 12 frames: **5.04:1** (§10.4).
   Why 94% and not 90%: from 1024 px the content has 96 px margins until it reaches the 1200 px cap (§5.2), which happens at 1200 + 2 × 96 = 1392 px. Below that, column 12 ends at (W − 96) / W of the viewport: 90.6% at 1024, 92.0% at 1200, 93.0% at 1366 and a peak of 1296 / 1392 = **93.1% at 1392 px**. From 1392 px the content is capped and centred, so column 12 ends at 0.5 + 600 / W: 92.0% at about 1429, 91.7% at 1440, 81.3% at 1920. Column 7 always starts at W / 2 + 12 px, just right of 50%. The video is full bleed with `object-fit: cover`: when it is cropped top and bottom, frame x equals viewport x; when it is cropped at the sides, every point moves towards 50% of the frame. So the viewport figures are the worst case, and 93.1% is the furthest any hero text reaches; with a 5 px focus ring, (1296 + 5) / 1392 = 93.5%, still inside 94%. A 92% box would fail from 1201 to about 1428 px (0.5 + 600 / W > 0.92 while W < 1428.6).
3. The headline (Display, large text) may run down to **y 82%** of the frame (worst 4.30:1, above the 3:1 large-text bar). Lead, links and anything under 24 px stay above y 70%.
4. **Below y 82% only solid controls:** the magenta Call button (its label is measured against its own fill) and the porcelain pause/play button. Ink drops to 3.37:1 on the marble veins there.
5. **No magenta, stone-500 or cream text on the video.** Measured on the darkest pixel of each text band (y 15 to 62%, 62 to 70%, 70 to 82%): magenta 2.47, 2.22 and 1.89:1, stone-500 2.26, 2.03 and 1.73:1; cream 1.01:1 on the lightest pixel.
6. **Below 1024 px or in portrait:** no text on the video at all. The poster sits on top and a solid porcelain menu card (with `--shadow-card`) overlaps it and holds the headline, lead, Call button and the magenta "See prices" link. Measured reason: on the mobile video's lower half the darkest reflection vein gives ink only **2.85:1** (frame 6, the falling drop), which fails even for large text.
7. The pause/play button: on desktop in the frame's bottom-right corner (porcelain fill; worst video pixel next to it 4.28:1 against the ink focus ring). On mobile in the **top-right** corner of the poster (worst pixel 5.96:1), not the bottom right: the falling drop crosses the right edge at y 45 to 60% of the mobile frame (ink 2.09:1, 1.16:1 at the drop itself), and the top-right corner stays visible however far the menu card overlaps. Mobile inset: **32 px from the right edge, 16 px from the top of the poster**, so the button stays out of the Lottie keep-out margin and its focus ring ends 27 px from the screen edge, 20.5 px clear of the line (§5.2). The 44 px button then spans 32 to 76 px from the right edge of a 375 px screen, about x 80 to 91% of the frame; with its focus ring, x 78 to 93%. Measured over the poster and all 12 mobile frames, the zone x 78 to 100%, y 0 to 30% has a worst pixel of `#C2909B`, **5.96:1** against the ink focus ring.
8. QA verifies the safe box with screenshots at 1024 × 768, 1280 × 720, 1366 × 768 (column 12 at 93.0%, the widest common case), 1392 × 800 (column 12 at its 93.1% peak, where the 1200 px cap engages), 1440 × 900 and 1920 × 1080, because `object-fit: cover` crops differently at each.

---

## 10. Contrast table (measured)

Method: WCAG 2.x relative luminance, `(L1 + 0.05) / (L2 + 0.05)`, computed in Node from the hex values. Thresholds: normal text 4.5:1, large text (24 px regular or 18.66 px bold and up) 3:1, non-text UI 3:1 (WCAG 1.4.11). Marble rows use the stone-500 vein at the 5% ceiling composited over the surface: `#F3EEEC` on porcelain, `#ECE2DE` on blush-100. Lightbox scrim composite: `#321D28`.

### 10.1 Text on light backgrounds

| Foreground | Background | Use | Ratio | Needs | Result |
|---|---|---|---|---|---|
| ink-900 `#2B1D22` | porcelain-50 `#FAF6F3` | Body, headings, price figures | 15.01:1 | 4.5 | pass |
| ink-900 | blush-100 `#F3E9E5` | Text on surface, swatch names; secondary and light icon button hover (`--color-secondary-hover`) | 13.52:1 | 4.5 | pass |
| ink-900 | blush-200 `#EBD5D2` | Offers band, tags; Shade studio H2, intro, summary, secondary Call, selected and hovered shape and finish words | 11.51:1 | 4.5 | pass |
| ink-900 at 80% | blush-200 | Finish word, pressed | 6.76:1 | 4.5 | pass |
| ink-900 | blush-300 `#DDB9B7` | Secondary pressed (`--color-secondary-pressed`), label and border; selected text on `bg-band` surfaces (`::selection`, S13) | 8.99:1 | 4.5 | pass |
| ink-900 | marble on porcelain `#F3EEEC` | Studio and footer text | 14.02:1 | 4.5 | pass |
| ink-900 | marble on blush-100 `#ECE2DE` | Studio text on surface | 12.68:1 | 4.5 | pass |
| stone-500 `#675B5E` | porcelain-50 | Muted, eyebrows, minutes, inactive tabs, nav | 6.04:1 | 4.5 | pass |
| stone-500 | blush-100 | Muted on surface, swatch numbers and hex | 5.44:1 | 4.5 | pass |
| stone-500 | blush-200 | Inactive bundle toggle, disabled primary label; Shade studio number, eyebrow, group labels, "Your look", note, drag hint, inactive shape and finish words | 4.63:1 | 4.5 | pass |
| stone-500 | marble on porcelain | Muted over marble | 5.64:1 | 4.5 | pass |
| stone-500 | marble on blush-100 | Muted over marble on surface | 5.10:1 | 4.5 | pass |
| magenta-600 `#A3245A` | porcelain-50 | Links | 6.61:1 | 4.5 | pass |
| magenta-600 | blush-100 | Links on surface | 5.95:1 | 4.5 | pass |
| magenta-600 | blush-200 | Links and `%` numeral on band | 5.07:1 | 4.5 | pass |
| magenta-600 | marble on porcelain | Links over marble | 6.17:1 | 4.5 | pass |
| magenta-600 | marble on blush-100 | Links over marble on surface | 5.58:1 | 4.5 | pass |
| magenta-700 | marble on porcelain / on blush-100 | Link hover over marble | 7.77 / 7.03:1 | 4.5 | pass |
| magenta-700 `#8A1C4B` | porcelain-50 | Link and accordion hover | 8.32:1 | 4.5 | pass |
| magenta-700 | blush-100 | Link hover on surface | 7.49:1 | 4.5 | pass |
| magenta-800 `#70163C` | porcelain-50 | Link pressed | 10.46:1 | 4.5 | pass |
| porcelain-50 | magenta-600 | Primary label ("Call to book this look" from 768 px too), bottom bar Call | 6.61:1 | 4.5 | pass |
| porcelain-50 | magenta-700 | Primary label, hover | 8.32:1 | 4.5 | pass |
| porcelain-50 | magenta-800 | Primary label, pressed | 10.46:1 | 4.5 | pass |
| stone-400 `#968A8C` | porcelain-50 | Disabled secondary label, disabled light icon | 3.10:1 | exempt (inactive) | n/a |

### 10.2 Text on plum (the lightbox)

| Foreground | Background | Use | Ratio | Needs | Result |
|---|---|---|---|---|---|
| cream-100 `#F6EBE8` | lightbox scrim `#321D28` | Caption | 13.39:1 | 4.5 | pass |
| plum-300 `#CBB3BE` | lightbox scrim | Counter | 8.00:1 | 4.5 | pass |

### 10.3 Non-text UI (WCAG 1.4.11, 3:1)

| Graphic | Against | Ratio | Result |
|---|---|---|---|
| Secondary button border, icon strokes, bundle box (ink-900) | porcelain-50 / blush-200 | 15.01 / 11.51:1 | pass |
| Selected shape outline (ink-900) | blush-200 | 11.51:1 | pass |
| Inactive shape outline, Sparkle, eyebrow rule (stone-500) | blush-200 | 4.63:1 | pass |
| Swatch contour ring (`--color-contour`, stone-500) | shade card blush-100 | 5.44:1 | pass |
| Selected swatch ring and name underline (magenta-600) | shade card blush-100 | 5.95:1 | pass |
| Selected shape and finish underline (magenta-600) | blush-200 | 5.07:1 | pass |
| Primary Call fill (magenta-600) | blush-200 | 5.07:1 | pass |
| Selected tab / nav underline (magenta-600) | porcelain-50 | 6.61:1 | pass |
| Bundle underline and tick (magenta-600) | blush-200 | 5.07:1 | pass |
| Focus ring magenta-600 | porcelain-50 / blush-100 / blush-200 | 6.61 / 5.95 / 5.07:1 | pass |
| Open dot (sage-700 `#33694E`) | porcelain-50 / blush-100 | 5.97 / 5.38:1 | pass |
| Closed ring (stone-500) | porcelain-50 | 6.04:1 | pass |
| Bottom bar Call inset focus ring (porcelain-50) | magenta-600 | 6.61:1 | pass |
| Lightbox focus ring (rose-300, T2.5) | lightbox scrim `#321D28` | 8.14:1 | pass |
| Lightbox icon button border and icon (cream-100, T2.5) | lightbox scrim `#321D28` | 13.39:1 | pass |
| Lightbox icon button icon on its hover fill (cream-100) | plum-800 | 11.19:1 | pass |
| Rim light contour (cream-100) | niche plum-800 | 11.19:1 | pass |
| Each polish shade | §3.4 | on light, a ring of at least 3:1 around every circle; in the niche, at least 3:1 against the niche or the rim | pass |
| Ink-900 focus ring | hero video, worst pixel in any text zone | 3.37:1 | pass |
| Dot leader (blush-300) | porcelain-50 | 1.67:1 | decorative, `aria-hidden` |
| Strong rule (`--color-rule-strong`, blush-300): bottom bar / Shade studio summary | porcelain-50 / blush-200 | 1.67 / 1.28:1 | decorative |
| Hairlines (blush-200) | porcelain-50 | 1.30:1 | decorative |
| Secondary hover fill (`--color-secondary-hover`, blush-100) | porcelain-50 / blush-200 | 1.11 / 1.17:1 | informational; the 1 px ink-900 border (15.01 / 11.51:1) is the boundary, the fill is only a state cue |
| Secondary pressed fill (`--color-secondary-pressed`, blush-300) | porcelain-50 / blush-200 | 1.67 / 1.28:1 | informational; option C, so the pressed fill differs from a blush-200 section; the 1 px ink-900 border (15.01 / 11.51:1) and `scale(0.98)` carry the state |
| `::selection` fill on `bg-band` surfaces (blush-300, S13) | blush-200 / shade card blush-100 | 1.28 / 1.50:1 | informational; the default blush-200 selection would measure 1.00:1 on blush-200; the selected text stays ink-900 (8.99:1) |
| Lightbox icon button hover fill (plum-800) | lightbox scrim `#321D28` | 1.20:1 | informational; the cream-100 border (13.39:1 on the scrim) is the boundary |
| Marble vein, stone-500 at 5% (`#F3EEEC`) | porcelain-50 | 1.07:1 | decorative texture |
| Shade card (blush-100) | blush-200 | 1.17:1 | decorative; the contour rings mark the controls |
| Niche (`--color-niche`, plum-800) | blush-200 | 9.33:1 | decorative while empty |
| Ledge (`--color-ledge`, plum-700) | niche plum-800 | 1.24:1 | decorative |
| Disabled border (stone-300) | porcelain-50 | 1.60:1 | inactive, exempt |
| Plum icon button on the `/styleguide` plum plate: icon and border / disabled icon / disabled border (cream-100 / plum-400 / plum-700) | plum-950 | 14.73 / 6.45 / 1.63:1 | pass; disabled is exempt |

### 10.4 Text over the hero video

Sampled from `hero-desktop-poster.jpg`, `hero-mobile-poster.jpg` and 12 frames evenly spaced through each video (desktop 5.2 s, mobile 5.27 s), downsampled 4× (desktop) and 2× (mobile) so a single noisy pixel does not set the result. "Darkest" is the worst block in the zone across all 13 images.

| Zone (share of the video frame) | Darkest sampled | ink-900 | stone-500 | magenta-600 | Rule |
|---|---|---|---|---|---|
| Desktop headline zone, x 50 to 94%, y 15 to 62% (wall) | `#BA8D92` (poster) | **5.62:1** | 2.26:1 | 2.47:1 | Ink only; all text sizes |
| Desktop, x 50 to 94%, y 62 to 70% | `#B78288` (poster) | **5.04:1** | 2.03:1 | 2.22:1 | Ink only; all text sizes |
| Desktop, x 50 to 94%, y 70 to 82% (marble edge) | `#AE747D` (poster vein) | **4.30:1** | 1.73:1 | 1.89:1 | Large text only (headline) |
| Desktop, x 50 to 94%, y 82 to 95% | `#B1575D` (frame 9) | **3.37:1** | | | No text; solid controls only |
| Desktop bottom-right corner, x 88 to 100%, y 84 to 100% | `#C06B6D` (frame 10) | 4.28:1 (focus ring) | | | Pause/play, solid porcelain fill |
| Real pause/play ring boxes, uncut video (29 Dec, J21), worst of 23 viewports | `#B66E71` (frame 11, 1280 × 720) | 4.19:1 (focus ring) | | | At least 3:1 everywhere |
| Real hero text boxes at the six §9 item 8 viewports, uncut video and poster (29 Dec, J21) | poster, headline | headline 5.68:1, lead 6.64:1, See prices 7.47:1 | | | Pass |
| Lightest pixel in the desktop text zone, x 50 to 94%, y 15 to 82% | `#FDE7E6` (frame 0) | | | cream-100: 1.01:1 | No light text on the video |

The zone rows above and below are from the shortened video. With the uncut one (6.04 s, J21) the worst over poster and frames is 5.64, 5.02 and 4.07:1 in the three desktop text bands and 5.01:1 in the mobile top-right corner. No rule changes.

Desktop rows re-measured on 11 Dec for v1.2, in one run, after the safe box widened from x 90% to 94% (§9 item 2). `ffmpeg` is not installed; the 12 frames were extracted with AVFoundation at the same timestamps as in v1.1 (the files are byte-identical), then downsampled 4× with `sharp`, and the darkest pixel by relative luminance taken per zone. The 90 to 94% strip on its own measures 5.62:1 (y 15 to 62%), 5.04:1 (y 62 to 70%) and 4.30:1 (y 70 to 82%), and the poster is the worst image in every text band, so the frames do not darken it. The same script on the old x 50 to 90% box gives 5.73, 5.31, 4.33 and 3.37:1; v1.1's 4.41 and 3.40 came from slightly different band edges, and the new values replace them.
| Mobile lower half, x 6 to 94%, y 55 to 95% (reflection) | `#9E4F56` (frame 6) | **2.85:1** | | | **No text**; menu card instead |
| Mobile top strip, y 0 to 8% | `#C2909B` | 5.96:1 | | | Header is solid anyway |
| Mobile top-right corner, x 78 to 100%, y 0 to 30% (button inset 32 px plus its ring) | `#C2909B` (poster) | 5.96:1 (focus ring) | | | Pause/play, solid porcelain fill |
| Mobile right edge, x 82 to 100%, y 45 to 60% (drop path) | `#873A42` | 2.09:1 | | | Keep controls out of the drop path |

Compared with T0.2 (poster only): sampling the frames found two things the poster hid. The falling drop's reflection makes the mobile lower half darker (2.85:1, not 3.7:1), which confirms the menu-card layout on mobile; and the desktop marble edge dips to 4.30:1, which is why the safe box for small text stops at y 70%.

T3.1 re-check (PRD §10, 22 Dec, Z6): the AVIF posters measure 5.62, 5.05 and 4.34:1 in the three desktop zones (x 50 to 94%; y 15 to 62%, 62 to 70% and 70 to 82%), against the JPG's 5.62, 5.04 and 4.30:1. Pause/play zones: 4.56:1 (768 to 1023 px and portrait), 5.04:1 (landscape phone) and 6.03:1 (mobile top-right corner). Same method (downsampling as above, darkest pixel by relative luminance), measured 22 Dec by a11y-perf-auditor. No rule changes.

---

## 11. Self-check

| Check | Result |
|---|---|
| Em dashes | None in this file (grep) |
| Banned phrases from AGENTS.md | None (grep) |
| Invented facts | No prices, durations, awards or statistics. Shade names are from Tech §6; hex values are design decisions, colour cues taken from the reference photos (style only) and the hero bottle. Copy strings quoted here ("Call to book this look", "Open now · until 18:00", the hand-treatment note) come from the PRD |
| Pure `#000` / `#FFF` | None; darkest colour `#16121B`, lightest `#FAF6F3` |
| Contrast below AA | None for text or required UI. Below 3:1 only for decorative hairlines and rules, dot leaders and the shade card's edge, and for the exempt disabled label. Polish swatches below 3:1 on light always carry a ring above it, and so do the skin tone circles; the nails on the hand are decoration (§3.4) |
| Bodoni below 28 px | None; smallest Bodoni use is Tab and H3 at 28 px |
| Interaction states | Only `transform`, `opacity`, colour, `stroke-dashoffset` |
| Spacing off the scale | None: paddings, gaps and margins use the 4 px scale steps (§5.1). Component sizes (44, 48, 56, 67, 80, 96, 114 px) and line positions (Lottie 6 px in, focus offset 3 px) are sizes, not spacing |
| Focus offset | One value, 3 px; the inset bottom bar ring is the single documented exception |
| Magenta budget | One basis (v1.3): 2.87% of the area above the bottom bar at 375 × 667, 1.68% of 768 × 1024, 1.73% of 1024 × 768, 1.05% of 1440 × 900 for the first screen, 0.81%, 2.28%, 2.42% and 1.48% for Shade studio, measured with real font metrics (§2). Brief screens on the same basis: Offers 2.26%, Visit 0.73%, footer 1.76% at 375 (`docs/design-brief.md` §4.5, §4.11, §4.12) |
| Lottie overlap (F7.4) | Clipped between header and bottom bar, below both in z-order; no text, control or interactive image enters the keep-out margin or lane. Focus rings may reach 5 px into the margin and still clear the line by 8.5 px on mobile, 24.5 px on tablet and 19 px from the lane on desktop (§5.2) |
| Header at 768 px | Five anchors and the compact Call fit the 688 px content width with 188.8 px left for the logo and its space; the 129 px wordmark leaves 59.8 px before the nav (§7.16) |
| Hero text on the video | Columns 7 to 12 reach at most 93.1% of the frame (at 1392 px, where the 1200 px cap engages; 93.5% with a focus ring); the safe box x 50 to 94%, y 15 to 70% measures 5.04:1 worst over the poster and all 12 frames (§9, §10.4) |

## 12. Decisions recorded and constraints handed on

Decided by Goran on 11 Dec (PRD decisions log): default look `magenta · almond · gloss` (§3.3); prices in Figtree 600 (§4.4); 3D fallback as ten pre-rendered AVIFs (§3.4); price row order name · leader · minutes · price (§7.7); swatch hex hidden below 768 px (§7.8); bottom bar excluded from the magenta budget (§2). From the T0.3 review: header anchors from 768 px with a compact Call (§7.16); below 768 px no header Call, an icon-free compact hero Call, no full-bleed mobile gallery and a magenta "See prices" on the mobile hero card (§2, §5.2, §7.4); range prices stored as `{ min, max, unit }` (§7.7). With the T0.3 approval: desktop hero safe box x 50 to 94% (§9); full logo from 1024 px, logo mark below (§7.16, superseded by the T0.5 picks); nav links with 8 px padding and 8 px gaps (§7.16). T0.5 picks (Goran, 12 Dec): the "Nails Studio" signature in Great Vibes as the wordmark; the badge in colourway B as the full logo, in the footer at 156 px (its drawing replaced by the bottle badge, 29 Dec, PRD §10, J21); the header shows the wordmark alone at every width; `logo-mark.svg` stays as approved on 11 Dec and is the favicon source (§1.1, §2, §7.16).

Constraints this file hands to later tasks:
- **Sections (P2, v1.3):** no magenta button in the Offers band at any width; no magenta Call button in Visit below 768 px; the mobile 404 uses the compact, icon-free primary Call (§2).
- **T0.4 (brief):** hero headline at most 30 characters including spaces, so it sets in two lines at 375 px (§4.5); on desktop the headline gets 14 characters per line at 1440 px and 12 at 1024 px, so check the real headline, lead and links at 1024 × 768 and 1366 × 768: lead and links must end above y 70% of the frame and the headline above y 82% (§4.5, §9); mobile gallery without full-bleed plates (§5.2); mobile hero Call without an icon (§2).
- **T0.5 (logo), measured 12 Dec, badge 29 Dec (§2; PRD §10, J21):** the header wordmark is 281.0 px² of magenta at 129 × 27 (cap 300) and 815.1 px² at 219 × 46 (cap 1,200); the footer badge is 1,033.4 px² occlusion-aware and 1,079.0 px² geometric upper bound at 156 px (cap 1,200). The 768 px fit leaves 59.8 px before the nav (§7.16). Files: `public/brand/logo-wordmark.svg` (header), `public/brand/logo.svg` (badge), `public/brand/logo-mark.svg` (favicon source, unchanged). The SVGs are generated by `assets-src/logo/build/build-brand.mjs` and checked by `check-brand.mjs` in the same folder; never edit the SVGs by hand.
- **Logo render caps (T1.5, T4.x, T5.2 and every page that shows a logo):** never render the wordmark taller than **27 px below 1024 px** or **46 px from 1024 px**; never render the badge **wider than 156 px** on any page (home, 404, `/styleguide`, `/case-study`) without re-measuring its magenta against that page's budget. 156 px is the chosen size; up to 164 px stays under 1,200 px² (geometric upper bound 1,163.5 at 162, 1,178.1 at 163, 1,192.5 at 164, 1,207.2 at 165 px). The render cap stays at 156 px.
- **T1.3 (content types):** range price as `{ min: number, max: number, unit: string }`, formatted by the shared price formatter (§7.7).
- **T3.4 (Lottie):** the first frame shows at most 50 px² of magenta (§2), and **at any scroll position below 768 px the Lottie holds at most 700 px² of magenta** (P3, v1.3: a 1 px line over the 547 px lane at 375 × 667 plus eight 6 px motif dots with a 1 px magenta ring); the Offers budget in the brief (§4.5) relies on it. The layer needs no clip in Shade studio as long as the niche stays inside the content box (§8.3). The line's centre sits 6 px (below 768 px) and 10 px (768 to 1023 px) from the right screen edge, and motif dots are 6 px; the focus-ring clearance in §5.2 depends on these values.
- **T4.4 (3D):** keep the T2.6 niche and ledge as the loading placeholder and give the scene's unlit planes the same values, plum-800 and plum-700 (§3.1, J6); keep the canvas inside the content box, so the Lottie line never meets plum (§8.3); show the drag hint only with a live canvas; keep the niche at plum-800 and pass the rim edge-strip check on the live canvas and all ten fallback AVIFs (§3.4).
