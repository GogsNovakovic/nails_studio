# Design directions: Nails Studio (T0.2)

> **Decision (10 Dec 2026, Goran):** **Direction A, Menu Card**, as described in §2 below, with one addition borrowed from Direction B: in Shade studio the shape picker buttons are the three nail outlines (almond, coffin, square) instead of serif words. Fonts as proposed: **Bodoni Moda** (display, `next/font/google`, optical sizing on, only at 28 px and above) + **Figtree** (body, tabular figures). Direction B is closed. Final values live in `docs/design-system.md` (T0.3); the indicative hex values below are superseded by it.

> Status: **decided, A (Menu Card), see the Decision note above.** Owner: design-lead. Date: 10 Dec 2026.
> This file is the record of the T0.2 choice. Its hex values were indicative; the final values are in `docs/design-system.md` (T0.3). Copy is not written here; it comes in T0.4.

## 0. What both directions share (fixed by the spec)

Blush, magenta (accents, links, CTAs only) and warm grey from the logo. Lotus and the hand with polish. Marble as a subtle texture. One dark section (Shade studio on plum), everything else light, never pure `#000` or `#fff`. The hero is the existing bottle-on-marble video. Signature: the scroll-following polish-brush Lottie; second peak: the 3D bottle. Thin 1.25 px hand-drawn icons. Fonts via `next/font/google`, no new packages. No two adjacent sections share a skeleton. Mobile designed on its own.

### Measured before designing (posters and logo sampled pixel by pixel)

| Finding | Value | Consequence for both directions |
|---|---|---|
| Desktop poster, right-hand text zone | `#B3868B` (darkest) to `#E7BFC0` (lightest), average `#D3A8AB` | Dark ink text passes AA everywhere in that zone (ink `#2B1D22` = 5.15:1 at the darkest point) |
| Magenta text on the desktop poster | `#A3245A` = 2.27 to 4.26:1, `#B8235A` = 1.96 to 3.68:1 | **No magenta text over the hero.** Accent words in the headline stay in ink; magenta appears only as the filled CTA |
| Mobile poster, lower half (marble reflection) | darkest vein `#A3707F`, ink on it = 3.7 to 4.0:1 | Large headline text can sit on the marble (passes 3:1); subline and small text need a solid panel |
| Hero bottle polish on plum | polish `#830034` on plum = 1.5 to 1.65:1 | The default magenta polish disappears on plum unless the bottle gets a lighter flat backdrop and a rim light. Each direction solves this differently |
| Logo magenta | ring `#C1375C`, NAILS `#A6344D` | The bright logo magenta fails as small text on light backgrounds; text links use a deeper magenta |
| Logo warm grey ("STUDIO") | `#675B5B` | Basis for muted text (passes AA on both page backgrounds) |
| Blush cap of the bottle | `#E09BA8` to `#EEABB5` | Basis for the blush token, ties the page to the video |

---

## 1. Side by side

| | **A. Menu Card** | **B. Almond** |
|---|---|---|
| **1. Name** | Menu Card | Almond |
| **2. Premise** | The page reads like the printed price menu on the front desk of a small Balbriggan studio, where a regular from Skerries or Rush checks the treatment, the price and the minutes, then rings to book. | Every frame on the page is filed into the almond, coffin and square shapes the studio files every day in Balbriggan (the logo hand wears almonds), so the site could only belong to a nail table. |
| **Why it is not "any salon"** | Built on this studio's own data: 38 priced treatments with durations, shown plainly. The menu makes the minutes as visible as the prices | The shape picker from Shade studio becomes the visual language of the whole page; a hair or brow salon could not use it |
| **3. Palette in words** | Porcelain paper, dry blush, aubergine ink, warm grey, one deep polish magenta used sparingly, velvet plum | Blush milk, cap-pink blush (from the bottle cap), rose ink, warm grey, the brighter logo magenta, berry plum |
| **4. Type** | Bodoni Moda (display) + Figtree (body) | Instrument Sans, two voices: Semibold Italic at condensed width (display) + Regular upright (body) |
| **5. Layout character** | Editorial, asymmetric 12-col, generous white space, numbered sections, hairline rules, rectangular photo plates with captions | Tactile, rounded "slabs" on a blush page, images masked into nail shapes, chips and pills, denser rhythm |
| **6. Lottie and marble** | Lottie is a fine pen line ruling the menu in the left gutter. Marble is a 3 to 5% watermark in two places only | Lottie is a tapered painterly brush stroke swinging through the margins. Marble is a material: the price slab, the studio slab and the visit card are marble |
| **7. Shade studio** | "The colour card": quiet, gallery-like, shades as a numbered printed card | "The nail table after hours": tactile and playful, glossy swatch row, nail-silhouette shape buttons |
| **8. Mobile signature** | Poster on top, a solid menu card overlaps it with the headline; a hanging number column down the left edge of every section | Headline set straight on the marble reflection; an almond-topped blush panel rises from the bottom with the CTAs; swipeable almond tiles |
| **9. Main risk** | Can feel formal or cold if typography is not precise; less instant "wow" outside the hero and Shade studio | Shape masks everywhere can turn gimmicky and crop nails badly; rounded pills drift towards generic soft UI; competes with the Lottie for attention |
| **10. Skeletons** | Video split → numbered text index → sticky-heading price list → one full-width band → captioned masonry | Video split → row of four almond image tiles → contained marble slab → field with toggles and result → staggered almond masonry |

### Palette side by side (indicative, finalised in T0.3)

| Role | A. Menu Card | B. Almond |
|---|---|---|
| Page background | Porcelain `#FAF6F3` | Blush milk `#FBF0EE` |
| Surface (cards, slabs) | Paper blush `#F2E8E4` | Marble slab `#F5E2DF` |
| Text | Aubergine ink `#2B1D22` | Rose ink `#33222A` |
| Muted text | Warm grey `#685D5F` | Warm grey `#6B5D60` |
| Magenta accent | Polish magenta `#A3245A` (deeper, ink-like) | Logo magenta `#B8235A` |
| Blush | Dry blush `#EBD3D1` (rules, tags, hover fills) | Cap blush `#F0C9CD` (large fields, matches the bottle cap) |
| Plum (dark section) | Velvet plum `#2A1420` | Berry plum `#3A1630` |
| Text on plum | `#F6EBE8` | `#FBEFEC` |
| Accent on plum (CTA fill, selected ring) | `#F0A6C0` | `#F4A9C4` |

Indicative contrast, measured with the WCAG formula (full table in T0.3):

| Pair | A | B |
|---|---|---|
| Text on page background | 15.0:1 | 13.4:1 |
| Text on surface | 13.4:1 | 12.0:1 |
| Muted text on page background | 5.9:1 | 5.6:1 |
| Muted text on surface | 5.3:1 | 5.0:1 |
| Magenta text on page background | 6.6:1 | 5.5:1 |
| Magenta text on surface | 5.9:1 | 4.9:1 |
| Page-background label on magenta button | 6.6:1 | 5.5:1 |
| Text on plum | 14.7:1 | 14.0:1 |
| Accent on plum | 9.0:1 | 8.5:1 |
| Ink label on plum accent button | 8.4:1 | 8.1:1 |
| Ink headline on desktop poster (darkest point of text zone) | 5.2:1 | 4.8:1 |
| Ink headline on mobile poster (darkest vein) | 4.0:1 (large text only) | 3.7:1 (large text only) |

Magenta on plum measures about 2.4:1, so in both directions the CTA inside Shade studio switches to the light accent fill with ink label.

---

## 2. Direction A: Menu Card

**1. Name.** Menu Card.

**2. Premise.** The page reads like the printed price menu on the front desk of a small Balbriggan studio, where a regular from Skerries or Rush checks the treatment, the price and the minutes, then rings to book.

**3. Palette** (indicative, finalised in T0.3). Porcelain paper page `#FAF6F3`, paper-blush surface `#F2E8E4`, aubergine ink `#2B1D22`, warm grey `#685D5F`, deep polish magenta `#A3245A` (closer to the bottle polish than to the logo ring, so it reads like ink on a card), dry blush `#EBD3D1` for hairlines and tags, velvet plum `#2A1420`. Magenta covers under 3% of any screen: the Call button, links, the active tab underline, the Lottie line.

**4. Type.**
- Display: **Bodoni Moda** (`next/font/google` `Bodoni_Moda`, OFL, variable `wght` 400 to 900 and `opsz` 6 to 96, italic, tabular figures). Its hairline serifs rhyme with the 1.25 px icons and the Lottie line, so the whole page has one line weight. The italic echoes the slanted NAILS in the logo; one italic word per headline, never more.
- Body: **Figtree** (`next/font/google` `Figtree`, OFL, variable `wght` 300 to 900, italic, tabular figures). Open, friendly shapes close to the logo's STUDIO lettering, very legible at 16 px on a phone. Tabular figures keep every price and minute in a straight column.
- Rule: Bodoni Moda only at 28 px and above (optical size axis on), so hairlines never break up on low-density screens.

**5. Layout character.**
- Grid: 12 columns, 1200 px content, plus a 72 px left lane reserved for the Lottie. Headings sit in columns 1 to 4, content in 5 to 12, so the page reads like a menu with a left margin of titles.
- White space: generous, about 160 px between sections on desktop, 96 px on mobile.
- Eyebrows: section number, a 24 px hairline (drawn, not a typed character), then the label, in Figtree 12 px small caps, tracking 0.14em, warm grey. Example: "03", hairline, "Prices".
- Headings: Bodoni Moda 56 px desktop, sentence case, left aligned, one italic word.
- Images: rectangular plates (4:5 and 3:2), 2 px radius, a 1 px dry-blush inset frame, a small-caps caption under each like a printed plate ("Teal cat-eye, almond").
- Price list: the visual hero of the page. Row = name (Figtree 17 px) · dot leader in dry blush · minutes (warm grey small caps) · price (Bodoni Moda 22 px, tabular). Tabs are four serif words with a sliding magenta underline.
- Hero over the poster: desktop headline in the right 5 columns (cols 7 to 12), Bodoni Moda about 88 px, ink, one italic word in ink (magenta fails here). A hairline, the subline in Figtree 18 px, then a filled magenta "Call to book" and a text link "See prices" with a leader arrow. Pause/play bottom right.

**6. Lottie and marble.**
- Lottie: a fine 1.25 px magenta line drawn by a small line-art brush, running down the left lane with a slight hand wobble. At each section it turns into a short horizontal rule that stops at the section number, like a pen ruling a menu, and leaves a tiny motif (drop, lash, heart). It never enters the content columns.
- Marble: a watermark at 3 to 5% opacity in only two places: the Studio split and the footer. Everywhere else the page is flat porcelain, so the hero marble feels like the one real slab.

**7. Shade studio on plum.** "The colour card." Flat velvet plum, quiet, like a lit display cabinet. Left: the logo hand redrawn in cream 1.25 px line. Right: the 3D bottle standing on a flat, slightly lighter plum plinth (a rectangle, no glow) with a rim light, so the dark default polish separates from the background. Below: the 10 shades laid out as a printed shade card, a 5 × 2 grid, each with a number (No. 01 to No. 10), the name in small caps and the hex as a caption. Shape and finish are serif words with an underline toggle. The summary is set as one menu line in Bodoni italic, then "Call to book this look" in the light accent fill.

**8. Mobile at 375 px.**
- Hero: poster fills the top 58% of the screen; a solid porcelain menu card with a hairline border overlaps the poster by 32 px and holds the headline (Bodoni 40 px), subline and Call button. No text on the video at all.
- A hanging number column: every section keeps its number in a 28 px left column, so scrolling feels like turning the pages of a menu.
- Services: a four-row index (icon, name, "from" price, arrow), not cards. Tapping a row opens the matching price tab.
- Prices: tabs as a horizontally scrollable row of serif words; each row stacks name and minutes on the left, price on the right, leader kept.
- Gallery: a single column alternating full-bleed and inset plates with captions, instead of a squeezed masonry.
- Lottie: a 1 px straight line at the right edge, 6 px inset, motifs reduced to dots, no horizontal ticks.
- Sticky bar: porcelain with a hairline top border, three icon-and-word buttons.

**9. Main risk / trade-off.** Depends on typographic precision and on tight, concrete copy; done loosely it looks formal or cold, more Paris boutique than Balbriggan. Less instant wow for portfolio viewers between the hero and Shade studio. Bodoni hairlines need the size floor and optical sizing, or they shimmer on cheap screens.

**10. Skeletons of the key sections.** Hero: full-bleed video with text right → Services: numbered text index with icons, no cards → Prices: sticky heading on the left, tabbed list on the right → Offers: one full-width dry-blush band with three word toggles and a single large % numeral → Gallery: captioned masonry plates. No two neighbours share a structure.

---

## 3. Direction B: Almond

**1. Name.** Almond.

**2. Premise.** Every frame on the page is filed into the almond, coffin and square shapes the studio files every day in Balbriggan (the logo hand wears almonds), so the site could only belong to a nail table.

**3. Palette** (indicative, finalised in T0.3). Blush-milk page `#FBF0EE`, marble-slab surface `#F5E2DF`, rose ink `#33222A`, warm grey `#6B5D60`, the logo magenta `#B8235A` (brighter, used for fills and links), cap blush `#F0C9CD` taken from the bottle cap and used as large fields, berry plum `#3A1630`. The page is pinker overall and closer to the hero video.

**4. Type.**
- Display: **Instrument Sans Semibold Italic** at condensed width (`next/font/google` `Instrument_Sans`, OFL, variable `wght` 400 to 700 and `wdth` 75 to 100, italic, tabular figures). The logo's NAILS is a bold slanted sans, so the display voice is the wordmark grown up.
- Body: **Instrument Sans Regular** at normal width. One variable family means fewer font files, and the rounded terminals sit well with the nail-shaped frames.
- Rule: display italic only at 32 px and above; body never italic except for one word in a testimonial.

**5. Layout character.**
- Grid: 12 columns, content lives on rounded slabs (28 to 40 px radius) laid on the blush page; medium white space, about 128 px between sections on desktop, 80 px on mobile.
- Images: masked into the three nail shapes. Almond (pointed oval top) for gallery and services, coffin (tapered flat top) for the Studio image, soft square for testimonials. Masks are SVG clip paths.
- Eyebrows: a small almond-ended chip in cap blush with the label in Instrument Sans 12 px caps.
- Headings: Instrument Sans Semibold Italic at 85% width, 64 px desktop, tight leading, left aligned.
- Price list: on a marble slab; tabs are outlined chips; row = name · dot leader · price (semibold, tabular), minutes as a small blush pill next to the name.
- Hero over the poster: desktop headline in the right half, Instrument italic about 96 px, ink; CTAs as pills: filled magenta "Call to book", outlined "See prices". Pause/play bottom right in a small blush circle.

**6. Lottie and marble.**
- Lottie: a tapered painterly brush stroke, 2 to 6 px wide, magenta, swinging in loose S-curves through the outer margins and around the edges of the almond images (in the gutters, never over text). At each section it ends in a polish drop that settles into a small almond-shaped dot. The brush head is a line-drawn version of the hero bottle's brush and blush cap.
- Marble: a material, not a watermark. The price slab, the full-bleed Studio slab and the Visit card are marble at 8 to 12% vein strength, with veins in blush and magenta like the hero, so the hero surface continues down the page. One AVIF tile of about 30 KB or an SVG vein pattern.

**7. Shade studio on plum.** "The nail table after hours." Berry plum, the section's top edge cut as one wide almond curve. The hand is larger, on the left, on a flat lighter-plum disc. The bottle on the right turns slowly on its own disc, rim lit. Swatches are 56 px glossy circles in one horizontal row, each with a short highlight stroke borrowed from the logo nails; the chosen one lifts 4 px and gets a cream ring. Shape buttons are the three actual nail silhouettes; finishes are pills. The summary sits in large display italic with "Call to book this look" as a light accent pill. The loudest moment on the page after the hero.

**8. Mobile at 375 px.**
- Hero: the poster fills the screen; the headline (Instrument italic 44 px) sits straight on the marble reflection, which passes for large text; an almond-topped cap-blush panel rises from the bottom with the subline and CTAs inside thumb reach.
- Services: a horizontal scroll-snap row of tall almond tiles at 78% width, the next one peeking.
- Prices: the marble slab runs edge to edge; the chip tabs stay pinned to the top of the slab while the list scrolls.
- Gallery: a two-column staggered almond masonry.
- Shade studio: the bottle shrinks to an inset in the top-right of the hand; the swatch row stays within thumb reach under the hand.
- Lottie: hugs the left edge in a 14 px lane, gentle waves, 1.5 to 3 px wide.
- Sticky bar: a rounded blush pill bar floating 12 px above the bottom edge.

**9. Main risk / trade-off.** Shape masks on every image can tip into gimmick and will crop real nails badly unless every image is composed for its mask (more art direction in T3.1). Pills, chips and rounded slabs edge towards generic soft UI if they multiply. The painterly brush plus shaped frames compete with the Lottie, which the spec says should be the one signature. Tapered stroke widths also make the 150 KB Lottie budget and the "never cover text" rule harder.

**10. Skeletons of the key sections.** Hero: full-bleed video with italic headline right → Services: row of four almond image tiles → Prices: contained marble slab with chips on top and two-column rows → Offers: open cap-blush field, three nail-shaped toggles on the left and the % result on the right → Gallery: staggered almond masonry. No two neighbours share a structure.

---

## 4. Recommendation

**Direction A, Menu Card.** The spec says the Lottie is the signature and the 3D bottle the second peak, with everything else quieter; Menu Card gives those two peaks (and the video) a calm page to stand out on, while Almond adds a third loud idea that competes with them. It also serves the real visitor, someone on a phone wanting the price, the minutes and the number, and its hairline Bodoni, 1.25 px icons and pen-line Lottie make one coherent line system that reads as designed rather than assembled.

If Goran picks A, the one thing worth keeping from B is the nail-silhouette shape buttons inside Shade studio, where the shape vocabulary belongs anyway.

## 5. What Goran needs to choose

1. **A (Menu Card) or B (Almond).**
2. Optional: keep Bodoni Moda + Figtree as proposed, or swap the display face in T0.3.

## 6. Self-check

| Check | Result |
|---|---|
| Banned phrases from AGENTS.md | None found (grep over this file) |
| Em dashes | None in this file |
| Invented facts | No prices, awards, statistics or real places beyond the PRD. "38 priced treatments" is a count of PRD §2.1 rows (17 hands + 8 feet + 5 lashes + 8 waxing). Skerries and Rush are named in PRD §4. Shade names come from Tech §6 |
| Adjacent sections with the same skeleton | None, see row 10 for each direction |
| Contrast below AA | No proposed text pair is below 4.5:1 except ink on the darkest mobile poster vein (3.7 to 4.0:1), which both directions restrict to large text (3:1 applies) or move onto a solid panel. Magenta text over the hero is ruled out in both |
| Fonts | All three families confirmed on Google Fonts with the axes named, italic and tabular figures; usable through `next/font/google`, no new packages |
