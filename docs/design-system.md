# Design system: Nails Studio (T0.3)

> Status: **v1.0, waiting for Goran's approval.** Owner: design-lead. Date: 10 Dec 2026.
> Direction: **A, Menu Card** (`docs/design-directions.md`), with the nail-outline shape buttons from B.
> This file supersedes the token placeholders in `Tech.md` §3 and the indicative values in `design-directions.md`.
> Every contrast ratio here is **measured** with the WCAG 2.x relative-luminance formula, not estimated. Hero numbers come from the two posters plus 12 frames sampled evenly from each hero video (§10).

## 0. Principles in one screen

1. **The page is a printed menu.** Flat porcelain paper, aubergine ink, hairline rules, tabular figures. Depth comes from type and space, not from shadows or gradients.
2. **One line weight.** Bodoni hairlines, 1.25 px icons, the 1.25 px Lottie pen line and 1 px rules all read as the same pen.
3. **Magenta is ink, not paint.** It marks the Call button, links, the active tab, focus and the Lottie line. Never a background area larger than a button, never body text, never on the video.
4. **One dark room.** Shade studio is the only plum section. Everything on plum follows the two-boundary rule (§3.3).
5. **Interaction states change only `transform`, `opacity` and colour.** Never size, padding, border width or layout.

---

## 1. Colour tokens

Names map 1:1 to Tailwind 4 `@theme` variables, so `--color-ink-900` gives `text-ink-900`, `bg-ink-900` and so on. No pure `#000` or `#fff` anywhere.

### 1.1 Light palette (every section except Shade studio)

| Token | Hex | Role | Notes |
|---|---|---|---|
| `--color-porcelain-50` | `#FAF6F3` | Page background, label on magenta | The "paper" |
| `--color-blush-100` | `#F3E9E5` | Surface: cards, hover fill of secondary buttons | Paper blush |
| `--color-blush-200` | `#EBD5D2` | Offers band, hairlines, pressed fill, `::selection` | Dry blush |
| `--color-blush-300` | `#DDB9B7` | Dot leaders, bottom bar top rule | Decorative only |
| `--color-cap-400` | `#E8A9B3` | Bottle cap blush: 3D cap, Lottie motifs, lotus in logo | Decorative only, never behind text |
| `--color-stone-300` | `#CDC3C3` | Disabled borders | Decorative only |
| `--color-stone-400` | `#968A8C` | Disabled secondary label | Inactive components only (exempt) |
| `--color-stone-500` | `#675B5E` | Muted text, eyebrows, minutes, inactive tabs, "STUDIO" in the logo | Warm grey from the logo (`#675B5B`), nudged warmer |
| `--color-ink-900` | `#2B1D22` | Text, icons, secondary button border, focus ring on media | Aubergine ink |
| `--color-magenta-500` | `#C1375C` | Logo ring, marble vein tint | **Never text, never a fill behind text** |
| `--color-magenta-600` | `#A3245A` | Accent: primary button, links, active underline, focus ring, Lottie line, "NAILS" in the logo | Deep polish magenta |
| `--color-magenta-700` | `#8A1C4B` | Hover of anything magenta | |
| `--color-magenta-800` | `#70163C` | Pressed of anything magenta | |
| `--color-sage-700` | `#33694E` | "Open now" dot | The only non-brand hue; a quiet bottle green so "open" does not look like an error or a sale |

### 1.2 Plum palette (Shade studio and the lightbox only)

| Token | Hex | Role |
|---|---|---|
| `--color-plum-950` | `#2A1420` | Section background (velvet plum) |
| `--color-plum-900` | `#361B2A` | Raised surface: the shade card panel |
| `--color-plum-800` | `#47263A` | **Niche**: the flat backdrop rectangle behind the 3D bottle |
| `--color-plum-700` | `#5A3249` | **Ledge**: the flat shelf the bottle stands on; hairlines on plum; pressed fill of secondary-on-plum |
| `--color-plum-400` | `#B596A5` | Swatch contour ring (component boundary) |
| `--color-plum-300` | `#CBB3BE` | Muted text on plum, inactive shape outlines, inactive finish words |
| `--color-cream-100` | `#F6EBE8` | Text on plum, hand line art, nail contour, rim light colour, secondary-on-plum border |
| `--color-rose-200` | `#F6C4D5` | Hover of rose |
| `--color-rose-300` | `#F0A6C0` | Accent on plum: "Call to book this look" fill, links, selected ring, underline, focus ring |
| `--color-rose-400` | `#E58BAF` | Pressed of rose |

Why rose and not magenta on plum: magenta-600 on plum-950 measures **2.43:1**, so it fails as text, as a focus ring and as a selected indicator. Rose-300 is the same hue family lifted to 8.96:1.

### 1.3 Semantic roles

Components use the semantic names, never the palette names. The plum section swaps the values by scope (`data-surface="plum"` on the section), so the same `Button`, `Tabs` or `Eyebrow` component works in both rooms.

| Semantic token | Light value | Plum value | Use |
|---|---|---|---|
| `--color-page` | porcelain-50 | plum-950 | Section background |
| `--color-surface` | blush-100 | plum-900 | Cards, panels |
| `--color-band` | blush-200 | (not used) | The Offers band |
| `--color-fg` | ink-900 | cream-100 | Text, icons |
| `--color-fg-muted` | stone-500 | plum-300 | Secondary text, eyebrows, minutes |
| `--color-accent` | magenta-600 | rose-300 | CTA fill, links, active indicators |
| `--color-accent-hover` | magenta-700 | rose-200 | |
| `--color-accent-pressed` | magenta-800 | rose-400 | |
| `--color-on-accent` | porcelain-50 | ink-900 | Label on the accent fill |
| `--color-border-strong` | ink-900 | cream-100 | Secondary button border, component boundaries |
| `--color-contour` | (not used) | plum-400 | Swatch contour ring |
| `--color-hairline` | blush-200 | plum-700 | Decorative rules |
| `--color-leader` | blush-300 | (not used) | Price dot leaders |
| `--color-focus` | magenta-600 | rose-300 | Focus ring |
| `--color-focus-media` | ink-900 | (not used) | Focus ring over the hero video |
| `--color-open` | sage-700 | (not used) | Open-now dot |
| `--color-closed` | stone-500 | (not used) | Closed ring dot |
| `--color-disabled-bg` | blush-200 | plum-900 | |
| `--color-disabled-fg` | stone-500 on fills, stone-400 on outlines | plum-300 | |
| `--color-marble-vein` | magenta-500 | (not used) | Marble watermark tint |

`::selection`: background blush-200, text ink-900 (11.51:1).

### 1.4 `@theme` mapping for T1.2

T1.2 copies this into `app/globals.css`. Palette tokens go in `@theme`; semantic tokens are plain custom properties on `:root` and `[data-surface="plum"]`, registered with `@theme inline` so utilities read the scoped value.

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
  /* ...every semantic role from §1.3, light values */
}
[data-surface="plum"] {
  --page: var(--color-plum-950);
  --fg: var(--color-cream-100);
  /* ...plum values */
}

@theme inline {
  --color-page: var(--page);
  --color-fg: var(--fg);
  /* ...one line per semantic role */
}
```

---

## 2. Where magenta may appear

| Allowed | Not allowed |
|---|---|
| Primary button fill (Call) | Section or band backgrounds |
| Text links and their underline | Body text, headings, the italic headline word |
| Active tab and nav underline, bundle tick | Any text over the hero video (1.94 to 3.18:1 measured) |
| Focus ring on light backgrounds | Anything on plum (2.43:1); use rose-300 there |
| The Lottie line and its motif strokes | Icon strokes outside a magenta button |
| The `%` numeral in Offers | Shadows, gradients, glows |
| Logo ring (magenta-500) and "NAILS" (magenta-600) | |

Budget: under 3% of any screen at 1440 px and 375 px. The mobile bottom bar's Call cell counts towards that budget and is the largest magenta area on the site.

---

## 3. Shade studio: plum room and polish palette

### 3.1 Plum section palette

| Role | Token | Hex |
|---|---|---|
| Background | plum-950 | `#2A1420` |
| Shade card panel | plum-900 | `#361B2A` |
| Niche (backdrop behind the bottle) | plum-800 | `#47263A` |
| Ledge (shelf under the bottle) | plum-700 | `#5A3249` |
| Text | cream-100 | `#F6EBE8` |
| Muted text | plum-300 | `#CBB3BE` |
| Accent (links, selected, underline) | rose-300 | `#F0A6C0` |
| Button fill + label | rose-300 + ink-900 | `#F0A6C0` + `#2B1D22` |
| Focus ring | rose-300, 2 px, 3 px offset | `#F0A6C0` |
| Hairlines | plum-700, 1 px | `#5A3249` |
| Swatch contour | plum-400, 1 px | `#B596A5` |
| Hand line art and nail contour | cream-100, 1.25 px | `#F6EBE8` |
| Rim light colour (3D) | cream-100 | `#F6EBE8` |

The niche is a flat rectangle (4:5, radius 2 px, no glow, no gradient) behind the bottle; the ledge is the bottom 18% of the niche. Both are rendered **inside the 3D scene** as unlit planes (`MeshBasicMaterial`, `toneMapped={false}`) so their on-screen colour equals the hex exactly and the glass transmission has something to refract. The static fallback image uses the identical niche and ledge.

### 3.2 The 10 shades

Order is the card order (No. 01 to No. 10). `id` is the URL value (`?shade=teal-cat-eye`). Display names are sentence case, as in the summary line "Teal cat-eye · Almond · Gloss". Swatches, nails and the 3D polish read these values from `content/shades.ts` only.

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

| Finish | SVG hand (`NailHand`) | 3D polish material (overrides the shade's own values) |
|---|---|---|
| `gloss` (default) | Flat `hex` fill, plus one cream-100 highlight stroke at 60% opacity along the nail's long axis (the logo nails' highlight) | Shade's own metalness and roughness, `clearcoat: 1`, `clearcoatRoughness: 0.05` |
| `chrome` | Linear gradient across the nail: `highlight` 0%, `hex` 35%, `shadow` 70%, `highlight` 100% | `metalness: 1`, `roughness: 0.08`, `clearcoat: 0.6`, colour `hex` |
| `cat-eye` | `hex` fill plus a soft band in `catEyeBand`, 18% of nail length, angled 20°, following the pointer (static at 40% from the tip without a pointer or with reduced motion) | `metalness: 0.45`, `roughness: 0.30`, `clearcoat: 1`, `sheen: 1`, `sheenColor: catEyeBand` |
| `french` | Nail in `frenchBase`, tip in `hex` masked by a smile curve at 72% of nail length | Bottle shows `hex` with gloss values (polish in a bottle has no French) |

`peach-ombre` keeps its cuticle-to-tip gradient under `gloss` and `cat-eye`; under `chrome` it uses the chrome stops; under `french` it behaves like any other shade.

**Default look:** `magenta` · `almond` · `gloss`. It matches the hero bottle and the logo hand (almond nails, magenta polish). Invalid query values fall back to this.

### 3.4 The two-boundary rule (why every shade reads on plum)

Measured problem: dark polishes vanish on plum (magenta 1.97:1, cherry 1.58:1, midnight 1.07:1 against plum-950), while light polishes vanish against any light backdrop. No single backdrop colour can give 3:1 to both ends: midnight black needs a backdrop with relative luminance of at least 0.120, blush nude needs one of at most 0.149, and neon pink (luminance 0.25) needs at most 0.050, so it fails against anything in that narrow middle band.

The fix is two boundaries for every painted surface on plum:

1. a **dark backdrop** (niche plum-800 behind the 3D bottle; plum-900 or plum-950 behind swatches and the hand), which light and mid shades separate from, and
2. a **light contour** (the cream-100 rim light on the glass edges of the bottle; the cream-100 1.25 px nail outline on the hand; the plum-400 1 px ring around each swatch circle), which dark shades separate from.

Each shade must reach **3:1 against at least one of the two**, and the contour itself must reach 3:1 against the backdrop, so the object's silhouette always reads. WCAG 1.4.11 strictly applies only to the swatch buttons (the canvas is `aria-hidden` and the shade is named in text), but we hold the bottle and the hand to the same bar.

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

**Verification for T4.4 (QA):** on screenshots of the live canvas and the static fallback, sample a 3 px strip along both vertical glass edges; the darkest pixel of the strip must be at least 3:1 against plum-800. Repeat for all ten shades. If the rim breaks, raise rim intensity; do not lighten the niche.

**Static fallback:** ten pre-rendered AVIFs (one per shade, gloss, same scene and lights), swapped by the swatch. CSS tinting of one image cannot keep the rim light and is not recommended.

**Swatch circles on the shade card (plum-900 `#361B2A`) with the plum-400 contour ring `#B596A5`.** Ring against panel: **5.84:1**.

| No. | Shade | vs panel | vs ring | Pass through |
|---|---|---|---|---|
| 01 | Blush nude | **8.87** | 1.52 | panel |
| 02 | Magenta | 1.78 | **3.27** | ring |
| 03 | Cherry | 1.43 | **4.09** | ring |
| 04 | Teal cat-eye | 1.58 | **3.71** | ring |
| 05 | Midnight black | 1.19 | **6.93** | ring |
| 06 | Chrome silver | **9.68** | 1.66 | panel |
| 07 | Neon pink | **4.46** | 1.31 | panel |
| 08 | Peach ombre | **8.03** | 1.37 | panel |
| 09 | Lilac French | **6.09** | 1.04 | panel |
| 10 | Sky French | **9.06** | 1.55 | panel |

**Nails on the SVG hand (on plum-950).** Same rule with the cream-100 nail outline (14.73:1 against plum-950): dark shades read through the outline (magenta 7.47, cherry 9.35, teal 8.47, midnight 15.81), light and mid shades through the plum (blush nude 9.80, chrome 10.69, neon 4.92, peach 8.87, lilac 6.73, sky 10.01). The French nail bed (`frenchBase`) reads against plum-950 at 12.54:1. Full table in §10.3.

---

## 4. Typography

### 4.1 Families

| Role | Family | Loading | Settings |
|---|---|---|---|
| Display | **Bodoni Moda** | `next/font/google` `Bodoni_Moda`, `axes: ["opsz"]`, `style: ["normal", "italic"]`, `display: "swap"`, variable `--font-bodoni` | `font-optical-sizing: auto`, weight 400 (500 for H3 only), lining figures |
| Body | **Figtree** | `next/font/google` `Figtree`, `style: ["normal"]`, `display: "swap"`, variable `--font-figtree` | Weights 400, 500, 600 only; `font-variant-numeric: tabular-nums lining-nums` on every price, minute, time, hex and number |

Tailwind tokens: `--font-display: var(--font-bodoni), "Bodoni 72", Didot, Georgia, serif;` `--font-body: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;`

**Rules**
1. **Bodoni Moda only at 28 px and above**, at every breakpoint. Anything smaller is Figtree. This is why price figures are Figtree (see §4.4).
2. **No synthetic small caps.** Figtree has no `smcp` feature, so the eyebrow and meta styles are uppercase Figtree at 12 px with open tracking. Never use `font-variant-caps: small-caps`.
3. **No Figtree italic.** Emphasis in body copy is not used; the italic voice belongs to Bodoni.
4. Text is left aligned everywhere except the price column (right) and the Offers numeral. No centred sections.
5. Measure: body copy max 62ch; lead max 46ch; headings max 18ch for Display, 22ch for H2.

### 4.2 The one italic word

- Display, H1 and H2 carry **exactly one** word in Bodoni Moda Italic. H3, tabs, toggles and everything in Figtree carry none.
- The italic word is the concrete one: the service, the time or the feeling in the chair. Never a number, a price, "Nails Studio", or a filler word.
- Same colour as the rest of the heading (ink-900 on light, cream-100 on plum). Italic is the accent; colour is not added on top.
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
| **Tab** (price tabs, bundle toggles use H3 size) | Bodoni Moda 400 | 28 / 34 | 28 / 34 | 0 | `1.75rem`, lh 1.2 |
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

No text on the site is smaller than 12 px.

### 4.4 Deviations from the Direction A write-up

- Direction A set price figures in Bodoni Moda at 22 px. That breaks the approved 28 px floor, so **prices are Figtree 600 tabular**. The menu character comes from the dot leader and the right-aligned column, not from the serif.
- Direction A said "serif words" for the finish picker. In Shade studio the finish words are **Figtree** (Title size) so the controls stay compact at 375 px; the serif voice stays with the price tabs and the shape outlines carry the craft.
- Mobile Display is 42 px (direction said 40) so the hero headline matches the H2 rhythm; checked to fit two lines of the card at 335 px content width, to be confirmed with real copy in T0.4.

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
| `--spacing-header` | `3.5rem` mobile, `4.5rem` from `lg` (56 / 72 px) | Header height; `scroll-margin-top` on sections = header + 16 px |
| `--spacing-bottombar` | `4rem` + `env(safe-area-inset-bottom)` | Mobile bottom bar height; also `padding-bottom` on `main` below 768 px |

### 5.2 Grid

| Range | Columns | Gutter | Outer margin | Content width | Lottie |
|---|---|---|---|---|---|
| 320 to 767 | 4 | 16 | 20 px each side | 280 to 727 px (335 at 375) | 1 px line, 6 px in from the **right** edge, inside the 20 px margin; motifs reduced to 6 px dots |
| 768 to 1023 | 8 | 24 | 40 px each side | 688 to 943 px | Same as mobile, line 10 px in from the right edge |
| 1024 to 1439 | 12 | 24 | 96 px each side | 832 to 1247 px, capped at 1200 | 72 px lane flush with the left viewport edge, 24 px clear of content |
| 1440 and up | 12 | 24 | auto | **1200 px**, centred | 72 px lane ending 24 px before the content's left edge |

Tailwind: `--container-content: 75rem`. Breakpoints are the Tailwind defaults (`md` 48rem, `lg` 64rem, `xl` 80rem); no custom breakpoints.

Layout grammar:
- **Desktop menu margin:** section number, eyebrow and H2 in columns 1 to 4; content in columns 5 to 12. Exceptions (hero, Offers band, gallery) are set in the brief.
- **Mobile hanging number column:** a 28 px column on the left of every section holds the section number in Meta style; everything else starts 12 px after it. The number column is the mobile echo of the desktop menu margin.
- The Lottie lane is a hard keep-out zone: no text, control, focus ring or image may enter it. On mobile the 20 px right margin is the keep-out zone.

---

## 6. Radii, rules, shadows, marble

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | `2px` | Buttons, image plates, cards, niche, focus ring corners, tags |
| `--radius-full` | `9999px` | Swatch circles, icon buttons, status dots only |

Nothing else is rounded. No pills, no 12 to 40 px card radii.

**Rules and borders** (CSS widths, not theme tokens)
- Hairline: 1 px, `--color-hairline`. Decorative only (between FAQ items, under tab lists, eyebrow rule, plate inset frame).
- Component boundary: 1 px, `--color-border-strong` (secondary buttons, icon buttons on light).
- Indicator: 2 px, `--color-accent` (active tab, active nav, selected finish, bundle toggle).
- Focus ring: 2 px (§7.12).
- Eyebrow rule: a drawn 24 px hairline in stone-500 (plum-300 on plum), never a typed character.
- Image plate frame: 1 px blush-200 inset (`box-shadow: inset 0 0 0 1px`), radius 2 px.

**Shadows:** two only, ink-tinted, never black.

| Token | Value | Use |
|---|---|---|
| `--shadow-card` | `0 1px 2px rgb(43 29 34 / 0.06), 0 16px 40px -24px rgb(43 29 34 / 0.28)` | The mobile hero menu card overlapping the poster; the desktop sticky header once scrolled |
| `--shadow-none` | `none` | Everything else |

**Marble watermark**
- Source: a greyscale vein tile (own or AI-generated, recorded in `image-credits.md`, AVIF at most 30 KB, from T3.1), used as `mask-image` over a fill of `--color-marble-vein` (magenta-500), so the colour stays a token.
- Opacity `--opacity-marble: 0.04`; never above 0.05.
- **Only two places:** the Studio section and the footer. Never behind price rows, never on plum, never on the hero (the video is the marble).
- Contrast is measured at the 5% ceiling over both porcelain and blush-100 (§10); every text colour still passes.

---

## 7. Components and states

All interactive targets are at least 44 × 44 px. States change only `transform`, `opacity` and colour. Hover styles apply under `@media (hover: hover)` only, so a tap never leaves a sticky hover.

### 7.1 Button, primary (light)

Height 48 px, padding-inline 24 px, radius 2 px, Button type, optional 20 px icon left with a 10 px gap.

| State | Fill | Label | Other |
|---|---|---|---|
| Default | magenta-600 | porcelain-50 (6.61:1) | |
| Hover | magenta-700 | porcelain-50 (8.32:1) | Icon micro-motion (Phone: handset rocks ±8°, 320 ms) |
| Focus-visible | magenta-600 | porcelain-50 | Focus ring (§7.12); over the hero video the ring is ink-900 |
| Pressed | magenta-800 | porcelain-50 (10.46:1) | `scale(0.98)`, 120 ms |
| Disabled (`aria-disabled`, styleguide only; Call is never disabled) | blush-200 | stone-500 (4.63:1) | No hover, `cursor: not-allowed` |

### 7.2 Button, secondary (light)

Same box. Transparent fill, 1 px ink-900 border, ink-900 label.

| State | Fill | Label / border |
|---|---|---|
| Default | transparent | ink-900 (15.01:1) |
| Hover | blush-100 | ink-900 (13.52:1) |
| Focus-visible | transparent | focus ring |
| Pressed | blush-200, `scale(0.98)` | ink-900 (11.51:1) |
| Disabled | transparent | border stone-300, label stone-400 (3.10:1, inactive component, exempt) |

### 7.3 Buttons on plum

- **Primary on plum** ("Call to book this look"): fill rose-300, label ink-900 (8.39:1); hover rose-200 (10.58:1); pressed rose-400 (6.64:1) + `scale(0.98)`; focus ring rose-300 on plum (8.96:1).
- **Secondary on plum:** 1 px cream-100 border, cream-100 label (14.73:1); hover fill plum-800 (11.19:1); pressed plum-700 (9.04:1).

### 7.4 Text link

| Context | Default | Hover | Pressed | Underline |
|---|---|---|---|---|
| Light | magenta-600 | magenta-700 | magenta-800 | Always on, 1 px, offset 4 px, same colour as text (so links never rely on colour alone) |
| On plum | rose-300 | rose-200 | rose-400 | Same |
| On the hero video ("See prices") | ink-900 | ink-900, leader arrow slides 4 px right (`transform`, 240 ms) | `opacity: 0.8` | Same, ink-900 |

Focus-visible on any link: focus ring, 2 px offset, radius 2 px.

### 7.5 Icon button

Visual 40 px circle inside a 44 px hit area, 24 px icon.

| Context | Default | Hover | Pressed |
|---|---|---|---|
| Light | transparent, 1 px ink-900 border, ink-900 icon | blush-100 fill | `scale(0.94)` |
| On media (hero pause/play) | solid porcelain-50 fill, ink-900 icon (15.01:1), no border | blush-100 fill | `scale(0.94)` |
| On plum (lightbox close, prev, next) | transparent, 1 px cream-100 border, cream-100 icon | plum-800 fill | `scale(0.94)` |

Every icon button has an `aria-label`; pause/play swaps both icon and label.

### 7.6 Tabs (Prices)

- Tab list: a row of four Bodoni words (Tab style), 32 px apart, over a 1 px blush-200 hairline. Mobile: the row scrolls horizontally with `scroll-snap-type: x proximity`, no visible scrollbar, 20 px edge padding so the last word is never cut flush.
- Inactive: stone-500 (6.04:1). Hover: ink-900. Selected (`aria-selected="true"`): ink-900 plus a 2 px magenta-600 underline (6.61:1 against porcelain) sitting on the hairline.
- The underline is one element that slides between tabs with `transform: translateX() scaleX()`, 300 ms, `--ease-out`. Reduced motion: it jumps.
- Focus-visible: focus ring around the word, radius 2 px. Arrow keys, Home and End per the ARIA tabs pattern (F3.2).

### 7.7 Price row

Grid: `name | leader | minutes | price` on desktop.

| Part | Style | Colour |
|---|---|---|
| Name | Body (17 px desktop, 16 px mobile) | ink-900 |
| Dot leader | 1.5 px dots every 6 px on the text baseline (radial-gradient background), fills the free space, `aria-hidden` | blush-300 (decorative) |
| Minutes | Meta ("45 MIN"), right aligned in a fixed 64 px column | stone-500 (6.04:1) |
| Price | Price style, right aligned, `min-width: 4ch`, tabular | ink-900 |
| Range price | "€1–5 per finger": figure in Price style, "per finger" in Small stone-500 on the same baseline | |

- Row padding 14 px top and bottom desktop, 12 px mobile. No rule between rows; the leaders do the work.
- **Mobile:** name on line one, minutes under it in Meta; leader and price on line one to the right. The leader stays, shortened.
- Not interactive: no hover state.
- Category note ("Every hand treatment includes a hot towel and hand cream", PRD §2.1): Small, stone-500, above the first row, preceded by the 24 px eyebrow rule.

### 7.8 Swatch (shade card cell, on plum)

A `<button aria-pressed>` containing, top to bottom: "No. 04" (Meta, plum-300, `aria-hidden`), the circle, the display name (Small, cream-100), the hex (Caption, plum-300, uppercase, tabular, `aria-hidden`; hidden below 768 px). The accessible name is the display name only.

- Circle: 48 px desktop, 40 px mobile, filled with `hex` (`peach-ombre` shows its gradient top to bottom). 1 px plum-400 contour ring inside the edge (§3.4).
- Cell: 5 × 2 grid on desktop and mobile; at 375 px each cell is 67 × 96 px.

| State | Treatment |
|---|---|
| Default | As above |
| Hover | Circle lifts `translateY(-2px)`, 200 ms; name stays cream |
| Focus-visible | Rose-300 focus ring around the whole cell, radius 2 px |
| Pressed | Circle `scale(0.96)`, 120 ms |
| Selected (`aria-pressed="true"`) | 2 px rose-300 ring around the circle at 3 px offset (8.11:1 against plum-900), and the name gets a 1 px rose-300 underline. Two cues, not colour alone |

Focus (rectangle around the cell) and selected (ring around the circle) are different shapes, so a focused selected swatch shows both clearly.

### 7.9 Shape buttons (nail outlines, on plum)

Three `<button aria-pressed>`: Almond, Coffin, Square. Each is a single nail outline drawn to the icon spec (§8.1), 48 px, with its word under it in Small. Button box 72 × 88 px.

- **Almond:** tapered oval rising to a soft point. **Coffin:** sides taper to a flat, narrower tip with sharp corners. **Square:** straight sides, flat tip, 1.5 px corner softening. All three share the same cuticle curve and width so only the tip changes.

| State | Outline | Fill | Label |
|---|---|---|---|
| Default | plum-300 (8.80:1) | none | plum-300 |
| Hover | cream-100 | none; the outline redraws tip-first (`stroke-dashoffset`, 360 ms) | cream-100 |
| Focus-visible | | | Rose-300 focus ring around the box |
| Pressed | `scale(0.96)` | | |
| Selected | cream-100 (14.73:1) | current shade `hex` (so the button previews the look) | cream-100 plus 2 px rose-300 underline |

### 7.10 Finish picker (on plum)

Four `<button aria-pressed>` words in a row: Gloss, Chrome, Cat-eye, French. Title style, 24 px apart; mobile in one row (fits at 335 px).

- Default: plum-300 (8.80:1). Hover: cream-100. Selected: cream-100 plus a 2 px rose-300 underline that slides between words (same mechanics as the tabs). Focus ring rose-300. Pressed: `opacity: 0.8`.

### 7.11 Bundle toggle (Offers, on the blush-200 band)

Three `<button aria-pressed>` words, Nails, Feet, Lashes, in Bodoni at H3 size, each preceded by a 24 px square box drawn as a 1.25 px line.

- Off: word stone-500 (4.63:1), empty box in ink-900.
- On: word ink-900 (11.51:1), a tick draws into the box (300 ms), 2 px magenta-600 underline (5.07:1 against the band).
- Hover: word ink-900. Focus ring magenta-600 on the band (5.07:1). Pressed `scale(0.98)`.
- Result: the `%` in the Numeral style, magenta-600 (5.07:1); the hint (F4.3) in Body ink-900. Change animates with a 12 px rise and fade (`--duration-reveal`) inside an `aria-live="polite"` region.

### 7.12 Focus ring

`outline: 2px solid var(--color-focus); outline-offset: 3px;` on `:focus-visible`. Never removed, never replaced by a shadow.

| Where | Ring | Measured against what it sits on |
|---|---|---|
| Light sections | magenta-600 | porcelain 6.61, blush-100 5.95, blush-200 5.07 |
| Over the hero video | ink-900 (`--color-focus-media`) | worst video pixel in the CTA zone 4.41, bottom-right corner 4.30, lowest anywhere in the text zones 3.40 |
| Plum | rose-300 | plum-950 8.96, plum-900 8.11 |
| Inside the bottom bar (cells are flush) | inset (`outline-offset: -4px`): magenta-600 on porcelain cells, porcelain-50 on the Call cell | 6.61 both |

### 7.13 Accordion (FAQ, native `<details>`)

- Item: 1 px blush-200 hairline on top; `<summary>` padding 20 px 0; question in Title style ink-900; a 20 px plus drawn in two 1.25 px lines on the right.
- Hover: question magenta-700 (8.32:1). Open: plus rotates 45° into a cross (`transform`, 240 ms). Focus ring around the summary, 2 px offset.
- Answer: Body ink-900, max 62ch, 24 px bottom padding. No height animation (it would need layout properties).

### 7.14 Status label (Open now)

Reserved height 24 px so the client-side label causes no CLS (F6.3). An 8 px dot, 8 px gap, then Small text in ink-900.
- Open: filled sage-700 dot (5.97:1 on porcelain). Closed: hollow 1.5 px stone-500 ring (6.04:1). Shape differs as well as colour.

### 7.15 Tag (only if the brief needs one, for example "Add-on")

Meta style, ink-900 on blush-200 (11.51:1), padding 2 px 8 px, radius 2 px. Not interactive.

### 7.16 Header and nav

- Solid porcelain-50 header (no transparency over the video, so nav contrast never depends on a frame), 1 px blush-200 hairline at the bottom, `--shadow-card` added once the page has scrolled.
- Nav links in Nav style: stone-500 default, ink-900 on hover, ink-900 plus a 2 px magenta-600 underline when `aria-current="true"` (F1.2). The underline slides like the tabs.
- Call button: primary, compact (height 44 px). Below 768 px the header shows the logo mark and the nav is replaced by the bottom bar.

### 7.17 Mobile bottom bar (below 768 px only)

- Height 64 px plus `env(safe-area-inset-bottom)`; porcelain-50 background, 1 px blush-300 top rule, no shadow.
- Three equal cells, each an icon (24 px) over a label in Meta style: **Call** (magenta-600 fill, porcelain-50 icon and label, 6.61:1), **Prices** and **Hours** (ink-900 on porcelain, 15.01:1).
- Pressed: Call cell magenta-800; other cells blush-100. Focus ring inset (§7.12). The phone icon rocks on press (≤ 400 ms).

### 7.18 Lightbox

Scrim plum-950 at 96% opacity (composite measured as `#321D28`), image centred with radius 2 px, caption in Small cream-100 (13.39:1), counter in Meta plum-300 (8.00:1), icon buttons in the plum variant. Same `data-surface="plum"` scope as Shade studio.

---

## 8. Icons and motion

### 8.1 Icon spec (from AGENTS.md, restated)

- `viewBox="0 0 48 48"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.25"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `vector-effect="non-scaling-stroke"`.
- Drawn by hand, as few paths as possible, optically balanced at 24, 32 and 48 px. Every icon takes `className` and `animated?: boolean`.
- Colour: `--color-fg` (ink-900 on light, cream-100 on plum), porcelain-50 inside a magenta button. Icons are never magenta on their own.
- Draw-on: `pathLength="1"`, `stroke-dashoffset` 1 to 0, `--duration-draw`, `--ease-pen`, 80 ms stagger.
- Micro-motion on hover, focus-visible and tap: one meaningful motion per icon (lash blinks, bottle tilts and drips, brush strokes, clock hand moves, pin hops, phone rocks), `transform`, `opacity` or `stroke-dashoffset` only, at most 400 ms.
- Set: Lash, PolishBottle, Hand, Foot, Wax, Clock, Pin, Phone, Gift, Sparkle, Heart, Play, Pause, plus the three nail outlines (Almond, Coffin, Square) for §7.9.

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
| `--duration-swatch` | `400ms` | Nail `fill` transition and 3D colour lerp |
| `--duration-brush` | `500ms` | Brush-stroke mask, cuticle to tip |
| `--duration-reveal` | `600ms` | Section reveal: fade plus 12 px rise |
| `--duration-draw` | `800ms` | Icon draw-on |
| `--duration-video` | `600ms` | Video fade-in over the poster |
| `--stagger` | `80ms` | Between items in a draw or reveal group |
| `--reveal-distance` | `12px` | Reveal offset (inside the 8 to 16 px rule) |

No bounce, no spring overshoot, no parallax. Motion is added last (Phase 4).

**Reduced motion** (`prefers-reduced-motion: reduce`): no transforms; icons render fully drawn; reveals show content immediately; underlines jump; colour changes are instant; the Lottie shows its last frame; no hero video; the 3D falls back to the static image.

### 8.3 Lottie colours

Mirrored in the constants block of `scripts/build-lottie.mjs`: line magenta-600 at 1.25 px (1 px on mobile), brush head line stone-500, motifs (drop, lash, heart) stroked magenta-600 with a cap-400 fill. Three colours, no gradients.

---

## 9. Hero video: rules that follow from the measurements

1. **Header is solid**, so nothing in the nav sits on the video.
2. **Desktop (1024 px and wider, landscape):** all hero text is ink-900 and sits inside the safe box **x 50 to 90%, y 15 to 70% of the video frame**. Worst measured ink contrast in that box over the poster and all 12 frames: **5.31:1**.
3. The headline (Display, large text) may run down to **y 82%** of the frame (worst 4.41:1, above the 3:1 large-text bar). Lead, links and anything under 24 px stay above y 70%.
4. **Below y 82% only solid controls:** the magenta Call button (its label is measured against its own fill) and the porcelain pause/play button. Ink drops to 3.40:1 on the marble veins there.
5. **No magenta, stone-500 or cream text on the video.** Measured: magenta 1.94 to 3.18:1 on the darkest pixels, stone-500 1.78 to 2.91:1, cream 1.01 to 1.42:1 on the lightest.
6. **Below 1024 px or in portrait:** no text on the video at all. The poster sits on top and a solid porcelain menu card (with `--shadow-card`) overlaps it and holds the headline, lead and Call button. Measured reason: on the mobile video's lower half the darkest reflection vein gives ink only **2.85:1** (frame 6, the falling drop), which fails even for large text.
7. The pause/play button: on desktop in the frame's bottom-right corner (porcelain fill; worst video pixel next to it 4.30:1 against the ink focus ring). On mobile in the **top-right** corner of the poster (worst pixel 5.96:1), not the bottom right: the falling drop crosses the right edge at y 45 to 60% of the mobile frame (ink 2.09:1, 1.16:1 at the drop itself), and the top-right corner stays visible however far the menu card overlaps.
8. QA verifies the safe box with screenshots at 1024 × 768, 1280 × 720, 1440 × 900 and 1920 × 1080, because `object-fit: cover` crops differently at each.

---

## 10. Contrast table (measured)

Method: WCAG 2.x relative luminance, `(L1 + 0.05) / (L2 + 0.05)`, computed in Node from the hex values. Thresholds: normal text 4.5:1, large text (24 px regular or 18.66 px bold and up) 3:1, non-text UI 3:1 (WCAG 1.4.11). Marble rows use the 5% ceiling composited over the surface: `#F7ECEB` on porcelain, `#F1E0DE` on blush-100. Lightbox scrim composite: `#321D28`.

### 10.1 Text on light backgrounds

| Foreground | Background | Use | Ratio | Needs | Result |
|---|---|---|---|---|---|
| ink-900 `#2B1D22` | porcelain-50 `#FAF6F3` | Body, headings, price figures | 15.01:1 | 4.5 | pass |
| ink-900 | blush-100 `#F3E9E5` | Text on surface | 13.52:1 | 4.5 | pass |
| ink-900 | blush-200 `#EBD5D2` | Offers band, secondary pressed, tags | 11.51:1 | 4.5 | pass |
| ink-900 | marble on porcelain `#F7ECEB` | Studio and footer text | 13.95:1 | 4.5 | pass |
| ink-900 | marble on blush-100 `#F1E0DE` | Studio text on surface | 12.64:1 | 4.5 | pass |
| stone-500 `#675B5E` | porcelain-50 | Muted, eyebrows, minutes, inactive tabs, nav | 6.04:1 | 4.5 | pass |
| stone-500 | blush-100 | Muted on surface | 5.44:1 | 4.5 | pass |
| stone-500 | blush-200 | Inactive bundle toggle, disabled primary label | 4.63:1 | 4.5 | pass |
| stone-500 | marble on porcelain | Muted over marble | 5.61:1 | 4.5 | pass |
| stone-500 | marble on blush-100 | Muted over marble on surface | 5.09:1 | 4.5 | pass |
| magenta-600 `#A3245A` | porcelain-50 | Links | 6.61:1 | 4.5 | pass |
| magenta-600 | blush-100 | Links on surface | 5.95:1 | 4.5 | pass |
| magenta-600 | blush-200 | Links and `%` numeral on band | 5.07:1 | 4.5 | pass |
| magenta-600 | marble on porcelain | Links over marble | 6.14:1 | 4.5 | pass |
| magenta-700 `#8A1C4B` | porcelain-50 | Link and accordion hover | 8.32:1 | 4.5 | pass |
| magenta-700 | blush-100 | Link hover on surface | 7.49:1 | 4.5 | pass |
| magenta-800 `#70163C` | porcelain-50 | Link pressed | 10.46:1 | 4.5 | pass |
| porcelain-50 | magenta-600 | Primary label, bottom bar Call | 6.61:1 | 4.5 | pass |
| porcelain-50 | magenta-700 | Primary label, hover | 8.32:1 | 4.5 | pass |
| porcelain-50 | magenta-800 | Primary label, pressed | 10.46:1 | 4.5 | pass |
| stone-400 `#968A8C` | porcelain-50 | Disabled secondary label | 3.10:1 | exempt (inactive) | n/a |

### 10.2 Text on plum

| Foreground | Background | Use | Ratio | Needs | Result |
|---|---|---|---|---|---|
| cream-100 `#F6EBE8` | plum-950 `#2A1420` | Text on plum | 14.73:1 | 4.5 | pass |
| cream-100 | plum-900 `#361B2A` | Swatch names, shade card | 13.34:1 | 4.5 | pass |
| cream-100 | plum-800 `#47263A` | Secondary-on-plum hover, any label near the niche | 11.19:1 | 4.5 | pass |
| cream-100 | plum-700 `#5A3249` | Secondary-on-plum pressed | 9.04:1 | 4.5 | pass |
| plum-300 `#CBB3BE` | plum-950 | Muted on plum, inactive finish words | 8.80:1 | 4.5 | pass |
| plum-300 | plum-900 | "No. 01", hex captions | 7.97:1 | 4.5 | pass |
| rose-300 `#F0A6C0` | plum-950 | Links on plum | 8.96:1 | 4.5 | pass |
| rose-300 | plum-900 | Accent on shade card | 8.11:1 | 4.5 | pass |
| rose-200 `#F6C4D5` | plum-950 | Link hover on plum | 11.30:1 | 4.5 | pass |
| ink-900 | rose-300 | "Call to book this look" | 8.39:1 | 4.5 | pass |
| ink-900 | rose-200 | Plum CTA hover | 10.58:1 | 4.5 | pass |
| ink-900 | rose-400 `#E58BAF` | Plum CTA pressed | 6.64:1 | 4.5 | pass |
| cream-100 | lightbox scrim `#321D28` | Lightbox caption | 13.39:1 | 4.5 | pass |
| plum-300 | lightbox scrim | Lightbox counter | 8.00:1 | 4.5 | pass |

### 10.3 Non-text UI (WCAG 1.4.11, 3:1)

| Graphic | Against | Ratio | Result |
|---|---|---|---|
| Secondary button border, icon strokes, bundle box (ink-900) | porcelain-50 | 15.01:1 | pass |
| Selected tab / nav underline (magenta-600) | porcelain-50 | 6.61:1 | pass |
| Bundle underline and tick (magenta-600) | blush-200 | 5.07:1 | pass |
| Focus ring magenta-600 | porcelain-50 / blush-100 / blush-200 | 6.61 / 5.95 / 5.07:1 | pass |
| Open dot (sage-700 `#33694E`) | porcelain-50 / blush-100 | 5.97 / 5.38:1 | pass |
| Closed ring (stone-500) | porcelain-50 | 6.04:1 | pass |
| Bottom bar Call inset focus ring (porcelain-50) | magenta-600 | 6.61:1 | pass |
| Focus ring and selected ring (rose-300) | plum-950 / plum-900 | 8.96 / 8.11:1 | pass |
| Secondary-on-plum border, hand line, nail contour (cream-100) | plum-950 | 14.73:1 | pass |
| Swatch contour ring (plum-400 `#B596A5`) | plum-950 / plum-900 | 6.45 / 5.84:1 | pass |
| Inactive shape outline (plum-300) | plum-950 | 8.80:1 | pass |
| Rim light contour (cream-100) | niche plum-800 | 11.19:1 | pass |
| Each polish swatch | shade card or niche, see §3.4 | every shade ≥ 3:1 against panel or ring, and against niche or rim | pass |
| Ink-900 focus ring | hero video, worst pixel in any text zone | 3.40:1 | pass |
| Dot leader (blush-300) | porcelain-50 | 1.67:1 | decorative, `aria-hidden` |
| Hairlines (blush-200) | porcelain-50 | 1.30:1 | decorative |
| Niche (plum-800) / hairline (plum-700) | plum-950 | 1.32 / 1.63:1 | decorative |

**SVG hand nails on plum-950** (two-boundary rule, nail outline cream-100):

| Shade | vs plum-950 | vs cream outline | Reads through |
|---|---|---|---|
| Blush nude | 9.80 | 1.50 | plum |
| Magenta | 1.97 | 7.47 | outline |
| Cherry | 1.58 | 9.35 | outline |
| Teal cat-eye | 1.74 | 8.47 | outline |
| Midnight black | 1.07 | 15.81 | outline |
| Chrome silver | 10.69 | 1.38 | plum |
| Neon pink | 4.92 | 2.99 | plum |
| Peach ombre | 8.87 | 1.66 | plum |
| Lilac French | 6.73 | 2.19 | plum |
| Sky French | 10.01 | 1.47 | plum |
| `frenchBase` `#F2D6CE` (French nail bed) | 12.54 | 1.18 | plum |

### 10.4 Text over the hero video

Sampled from `hero-desktop-poster.jpg`, `hero-mobile-poster.jpg` and 12 frames evenly spaced through each video (desktop 5.2 s, mobile 5.27 s), downsampled 4× (desktop) and 2× (mobile) so a single noisy pixel does not set the result. "Darkest" is the worst block in the zone across all 13 images.

| Zone (share of the video frame) | Darkest sampled | ink-900 | stone-500 | magenta-600 | Rule |
|---|---|---|---|---|---|
| Desktop headline zone, x 50 to 90%, y 15 to 62% (wall) | `#BD8E94` (poster) | **5.73:1** | 2.31:1 | 2.52:1 | Ink only; all text sizes |
| Desktop, x 50 to 90%, y 62 to 70% | `#B9878D` | **5.31:1** | | | Ink only; all text sizes |
| Desktop, x 50 to 90%, y 70 to 82% (marble edge) | `#C16D7C` (poster vein) | **4.41:1** | 1.78:1 | 1.94:1 | Large text only (headline) |
| Desktop, x 50 to 90%, y 82 to 95% | `#B1585E` | **3.40:1** | | | No text; solid controls only |
| Desktop bottom-right corner, x 88 to 100%, y 84 to 100% | `#C16B6E` (frame 10) | 4.30:1 (focus ring) | | | Pause/play, solid porcelain fill |
| Lightest pixel in the desktop text zone | `#FCE7E6` (frame 0) | | | cream-100: 1.01:1 | No light text on the video |
| Mobile lower half, x 6 to 94%, y 55 to 95% (reflection) | `#9E4F56` (frame 6) | **2.85:1** | | | **No text**; menu card instead |
| Mobile top strip, y 0 to 8% | `#C2909B` | 5.96:1 | | | Header is solid anyway |
| Mobile top-right corner, x 85 to 100%, y 0 to 15% | `#C2909B` | 5.96:1 (focus ring) | | | Pause/play, solid porcelain fill |
| Mobile right edge, x 82 to 100%, y 45 to 60% (drop path) | `#873A42` | 2.09:1 | | | Keep controls out of the drop path |

Compared with T0.2 (poster only): sampling the frames found two things the poster hid. The falling drop's reflection makes the mobile lower half darker (2.85:1, not 3.7:1), which confirms the menu-card layout on mobile; and the desktop marble edge dips to 4.41:1, which is why the safe box for small text stops at y 70%.

---

## 11. Self-check

| Check | Result |
|---|---|
| Em dashes | None in this file (grep) |
| Banned phrases from AGENTS.md | None (grep) |
| Invented facts | No prices, durations, awards or statistics. Shade names are from Tech §6; hex values are design decisions, colour cues taken from the reference photos (style only) and the hero bottle. Copy strings quoted here ("Call to book this look", "Open now · until 18:00", the hand-treatment note) come from the PRD |
| Pure `#000` / `#FFF` | None; darkest colour `#16121B`, lightest `#FAF6F3` |
| Contrast below AA | None for text or required UI. Below 3:1 only for decorative hairlines, dot leaders and the niche edge, and for the exempt disabled label |
| Bodoni below 28 px | None; smallest Bodoni use is Tab and H3 at 28 px |
| Interaction states | Only `transform`, `opacity`, colour, `stroke-dashoffset` |

## 12. Open points for Goran

1. **Default look** `magenta · almond · gloss`. Confirm, or pick another default shade.
2. **Prices in Figtree 600**, not Bodoni (keeps the 28 px floor). The alternative is Bodoni at 28 px for prices, which makes the 38-row list much taller on a phone.
3. **3D fallback as ten pre-rendered AVIFs** rather than one CSS-tinted image (§3.4). Roughly ten small files, loaded only when the fallback is used. Decide now or in T4.4.
