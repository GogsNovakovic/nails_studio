# Design brief: Nails Studio (T0.4)

> Status: **v1.1, approved by Goran, 11 Dec 2026.** Owner: design-lead. v1.1 applies the spec-reviewer findings and Goran's decisions of 11 Dec (PRD §10). Copy is final and ships verbatim into `content/`.
> 12 Dec 2026 (T0.5 picks, Goran, PRD §10; DS v1.4): the header shows the "Nails Studio" signature wordmark at every width, 219 × 46 from 1024 px and 129 × 27 below, no mark; the footer shows the logo badge at 156 px. Updated §3 (header row), §4.1, §4.5 (allowance labels), §4.11 (allowance label), §4.12 (footer logo; the 375 line keeps the 1,200 px² allowance and notes the measured badge). No copy changed; no total changed.
> 14 Dec 2026 (T1.3, Goran, PRD §10): §2 token table lists `{value}`, `{nn}`, `{ratio}`, `{background}` and `{cs.*}`, and `fill` throws only on an unknown content id or a missing runtime key. No copy changed.
> 17 Dec 2026 (T1.5 plan, Goran; DS v1.6): §4.12 the footer's extra bottom padding on mobile comes from the bottom-bar padding on `body`, not `main`. No copy changed.
> 19 Dec 2026 (T2.1 plan, Goran, PRD §10, H1, H2, H7, H8): §3 the hero has no id, `#top` is on `body` (§4.1 and §4.12 say so too); §4.2 the desktop "See prices" ships without its leader arrow until T2.2, the mobile poster query is `(orientation: portrait) and (width < 48rem)`, the menu card from 768 px (and portrait at 1024 px and up) uses headline, 24 px, lead, 32 px, CTA row with 32 px padding, and landscape phones below 768 px use the mobile poster box with the desktop poster and the mobile card. T2.1 review (V4): the landscape-phone crop is `object-position: 50% 14%`, not centred, so the bottle cap stays in view; its pause/play zone is measured at 5.06:1 over the poster. No copy changed.
> 20 Dec 2026 (T3.3b, Goran, PRD §10, A to C): (A) §7.1 Gallery: the lightbox Close turns a quarter turn about its centre and the Chevron nudges 2 px in the direction it points, on hover, focus-visible and tap, `--duration-micro` 320 ms `--ease-out`, `transform` only, static with reduced motion; (B) §4.2 and §4.3: the Arrow is 24 px everywhere, the hero desktop "See prices" leader and the Services rows at every width; (C) §7.1 Services: the arrow's 4 px slide is 240 ms, as in the hero (DS §7.4), and icon micro-motions stay at 320 ms. No copy changed.
> 20 Dec 2026 (T2.2 plan, Goran, PRD §10, G1 to G6): (G1) §4.3 each Services row carries `data-prices-tab="{categoryId}"`; (G3) §5.8 adds `services.number`, "No. {nn}", shown from 768 px only and `aria-hidden`, and §2 lists the Services row position under `{nn}`; (G4) §4.3 the row hover, focus-visible and active fill is `bg-surface` (blush-100), no transition, inside the content box; (G5) §4.3 heading-block, row and icon spacing, §4.2 8 px between "See prices" and its Arrow, on the desktop link only; (G6) §4.3 the service name is a `<span>` in H3 style inside the row link, rows in a `<ul>`, so headings stay h1 then h2. Copy added: `services.number` only.
> 21 Dec 2026 (T2.3 plan and spec gaps, Goran, PRD §10, K1, K4, K5, K10, L1, L2; DS v1.7 addendum): §4.4 spacing, measured to visible edges: intro to tab row 48 px below 1024 px, and from 1024 px the top edge of the tab buttons is level with the top of the eyebrow line (L1); without JS each panel's h3 is in Tab style, 24 px to its content, 48 px between panels (L2); the Nails note is a rule, 12 px, then the text, and 8 px to the first row; a wrapped price name carries the leader and price on its last line, at 375 too. T2.3 review (M1): the leader of a wrapped name starts right after its last word, with the 16 px minimum kept. §7.1 Prices: the underline slide and panel fade are T4.1 (hooks `data-tabs`, `data-tab-panel`); T2.3 ships a static underline per tab. No copy changed.
> 21 Dec 2026 (T2.4 plan, Goran, PRD §10, S4, S5, S7 to S14; DS v1.7 addendum, §7.11): §4.5 the resting state shows `offers.hint.none` with nothing selected (S4); the result cell keeps the height of the tallest of the 8 results (S5); without JS a static list of the three discount results replaces the group and the result (S7, style in DS §7.11); the numeral is capped at its column width (S8); from 1024 px the whole result column is right-aligned with the Call on the right edge and the Gift on the note's aligned edge (S9); spacing per breakpoint, measured between boxes, and toggles 16 px apart in the mobile list too (S10); the Offers Call is the standard secondary, no icon, named "Call to book" (S12); the square box, inline tick and underline are DS §7.11 (S11); `::selection` on the band is blush-300 (S13). §7.1 Offers: T2.4 ships no motion; T4.1 hooks (S14). No copy changed.
> 21 Dec 2026 (T3.1 image decisions, Goran, PRD §10, W1 to W6): §5.7 new captions for G2 ("Silver glitter and gloss black, almond") and G6 ("Pink and milky white ombre, square") and new alt text for G2, G6 and G7, checked against the picked Pexels photos (W2); §6 the gallery mixes stock and AI: G2, G6 and G7 are Pexels photos, G1, G3, G4, G5 and G8 are AI from `ai-prompts.md` §E, so every gallery row names its source (W1, W6: G8 shows nails only); the studio plate is AI from §D plus the §E add-on, which drops the vase so `studio.imageAlt` stays verbatim (W4); the marble watermark may come from a free stock photo and is one non-repeating mask per surface, not a repeating tile (W3, DS §6). Copy changed: the G2 and G6 captions and the G2, G6 and G7 alt text only.
> 22 Dec 2026 (T3.1 change of plan, Goran, PRD §10, Z1, replaces W1, W4 and W5): G1, G3, G4, G5, G8 and the studio plate are free Pexels photos, not AI (`image-credits.md`); `ai-prompts.md` §E is kept for the record but not used. §5.7 new captions and alt text for G1, G3, G4, G5 and G8, written against the picked photos (G8 still nails only, W6); §6 those rows and the studio plate row name the new source. The studio photo shows no towel, cream or polish bottles, so §5.8 has a new `studio.imageCaption` and `studio.imageAlt`, approved by Goran, 22 Dec. Copy changed: the G1, G3, G4, G5 and G8 captions and alt text, and `studio.imageCaption` and `studio.imageAlt`.
> 22 Dec 2026 (T3.1 FE half, Goran, PRD §10, Z4; DS v1.7 addendum, §6): §6 the marble watermark row notes that the mask is greyscale with no alpha, a luminance mask, so every use sets `mask-mode: luminance`. No copy changed.
> 22 Dec 2026 (T3.1 review, Goran, PRD §10, Z3): §5 the gallery copy is rewritten for the stock photos (no chrome or cat-eye, short round and short oval shapes added): `gallery.heading` "Glitter, leopard and *French*" and `gallery.intro` "Long almond to short round, close up. Open any photo to see it larger." Copy changed: `gallery.heading` and `gallery.intro` only.
> 23 Dec 2026 (T2.5 plan and review, Goran, PRD §10, E1 to E13; DS v1.7 addendum, §7.18): §4.6 the gallery spacing is confirmed: plate to Caption 8 px, Caption to the next plate 24 px, mobile pair gap 16 px (fixed), heading block to the plates 64 px from 1024 px and 48 px below, the intro's last baseline on the H2's last baseline from 1024 px, the standard heading stack below 1024 px, no plate hover state (E8); each plate is an `<a>` to its largest desktop WebP with `aria-haspopup="dialog"`, named by its alt text, opening the lightbox, and opening the file without JS or when clicked before the page has hydrated; its focus ring is the standard one (E2). Mobile Captions take at most two lines from 375 px, and G7's may take three at 320 px (E12). The desktop stack-end claim is corrected to the measured 1,118.6, 1,118.6 and 1,036.4 px at 1440 (stack C ends 82.2 px higher, accepted by Goran, E10). The lightbox layout and behaviour (E1, E3 to E7, E11, E13) is DS §7.18; E9 is code structure (Tech §2). No copy changed.
> 24 Dec 2026 (T2.6 plan, Goran, PRD §10, J6 to J10, and the J11 layout values, design-lead, for Goran's review with T2.6; DS v1.8): §4.7 the niche and ledge are CSS until T4.4 and stay as its loading placeholder, the drag hint shows only with a live canvas and its line is reserved from 768 px (J6); the hand is one new drawing with five nails, lying across the stage from 768 px, turned fingers-up and cropped at the wrist below (J7); without JS the pickers are hidden (J9); layout values (J11): niche `min(100%, 320px)` from 1024 px, flush right, the stage as tall as the niche, all gaps, 16 px between shape buttons and between finish words below 360 px, the "Shade" label as an accessible name only, card heights and one-screen sums measured again, and the summary line may pass column 7 so it never wraps at 1024 px. §7.1 Shade studio: T2.6 is instant with hooks, the look-change motion is T4.1 (J8). No copy changed.
> 24 Dec 2026 (T2.6b, Goran, PRD §10, J12, J14; DS v1.9): §4.7 Shade studio is a blush-200 section with a blush-100 shade card and ink line art, only the bottle's niche stays plum; "Call to book this look" is secondary below 768 px, primary from 768 px. §1, §7.2, §9 P4 and §10: the pen line runs past the section and never meets the niche, so it is not clipped. §4.15: the picker plate is blush-200 and only the icon buttons show on plum. Every H2 has thicker hairlines (DS §4.3). Layout, copy and behaviour unchanged.
> Sources: `docs/PRD.md` (data, §6 order, §7 ACs), `docs/Tech.md` (§6 Shade studio, §7 hero; §6 auto-rotate updated by Goran on 11 Dec), `docs/design-directions.md` (Direction A, Menu Card), `docs/design-system.md` **v1.3, approved and treated as fixed**. "DS §n" below means a section of `docs/design-system.md`.
> Every pixel figure marked "measured" comes from the Bodoni Moda (roman and italic) and Figtree variable font files, set with CoreText at the stated size, axes and tracking, the same method as DS §4.5. Video figures come from the desktop poster and the same 12 frames DS §10.4 used.

---

## 1. Premise and signature

**Premise.** The page reads like the printed price menu on the front desk of a small Balbriggan studio: a regular from Skerries or Rush checks the treatment, the price and the minutes, then rings to book. Every section is a page of that menu, numbered 01 to 09 down the left margin on desktop and in the hanging number column on mobile (DS §5.2).

**The one signature element: the pen line.** The scroll-following Lottie (PRD §6, DS §8.3) is a 1.25 px magenta line drawn by a small line-art brush, ruling the menu down the left lane on desktop and the right edge on mobile. It is the only thing that moves on every screen. The 3D bottle is the second peak and lives only inside its plum niche in Shade studio; the pen line keeps to the margin and never meets the niche, so the two never compete (§7.2, DS §8.3). Everything else is quiet: draw-on icons, 12 px reveals, underlines that slide.

**Voice.** Short, warm, local, concrete. Sentences name a service, a price, a time or how the chair feels. "Ring" over "contact". Irish and British spelling. No em dashes, none of the AGENTS.md banned phrases (self-check §11).

---

## 2. How to read the copy in this brief

1. **Verbatim.** Every visitor-facing string is in §5, grouped by the future `content/*.ts` file, each with a stable key. Builders copy them as they are (AGENTS hard rule 3).
2. **The one italic word** (DS §4.2) is marked `*word*` here. Content stores it as a separate field, for example `{ text: "Every price, every minute", italic: "minute" }`; the component wraps the first match in `<em>`. The hero headline also stores its two lines (§4.2).
3. **No price, time or percentage is typed into a sentence.** Copy that mentions one uses a token resolved from data, so F8.2 holds (change a price in `content/prices.ts` and every sentence follows):

| Token | Resolves to | Example |
|---|---|---|
| `{price:<itemId>}` | the shared price formatter on that item (DS §7.7) | `{price:nails.removal}` → €15 |
| `{time:<itemId>}` | the item's stored minutes, as written in PRD §2.1 | `{time:nails.removal}` → 20 min |
| `{offer:<offerId>}` | the bundle percentage from `content/offers.ts` | `{offer:all-three}` → 15 |
| `{phone}` | `studio.phoneDisplay` | 089 011 0418 |
| `{shade}` `{shape}` `{finish}` | runtime map: display labels of the current look from `content/shades.ts` (DS §3.2) | Teal cat-eye · Almond · Gloss |
| `{day}` `{openTime}` `{closeTime}` | runtime map: output of `lib/hours.ts` | Closed · opens Monday 10:00 |
| `{n}` `{total}` | runtime map: lightbox position | 3 of 8 |
| `{year}` | runtime map, passed during the static build (so it is fixed at build time, not computed in the browser) | © 2026 Stokon |
| `{value}` | runtime map: the bundle percentage behind the Offers numeral `{value}%` | 10 |
| `{nn}` | runtime map: the shade's two-digit number, or the Services row's two-digit position, 01 to 04 (`services.number`) | No. 04 |
| `{ratio}` `{background}` | runtime map: a measured contrast pair on `/styleguide` | 15.01:1 on porcelain-50 |
| `{cs.<name>}` | runtime map: a T5.4 measurement from `content/case-study.ts` (§5.10); names contain dots | `{cs.lh.performance}` |

   Item ids are listed with the price data in §5.2. Everything is filled by **`fill(text, runtime?)`** in `lib/fill.ts` (Tech §2, approved as P1): content tokens (`{price:id}`, `{time:id}`, `{offer:id}`, `{phone}`) come from `content/`; runtime tokens (`{shade}`, `{shape}`, `{finish}`, `{day}`, `{openTime}`, `{closeTime}`, `{n}`, `{total}`, `{year}`, `{value}`, `{nn}`, `{ratio}`, `{background}`, `{cs.*}`) come from the map the caller passes. `fill` throws when a content id is unknown or a runtime token is missing from the map (Goran, 14 Dec). There is no bare `{time}` token, so it cannot clash with `{time:id}`.
   **Derived ids.** Where the copy names a role instead of an item (`fromItem`, `shortestItem`, `longestItem` in `services.meta`), tested selector functions in `lib/fill.ts` return the real item id for each category, and that id replaces the role **before** `fill` runs. For example, Nails: `{price:fromItem}` becomes `{price:nails.removal}`, then €15.
4. `TODO(link)` marks the one gap left: Goran's portfolio URL, which he will supply.
5. **Middle dots in meta lines.** Wherever "·" separates parts of one line (`services.meta`, `visit.status.*`, `shadeStudio.summary`), each dot is wrapped in `aria-hidden="true"` and followed by a visually hidden comma, so a screen reader hears "Closed, opens Monday 10:00" instead of "dot".

---

## 3. Section skeletons (no two neighbours alike)

PRD §6 order. Section numbers and ids are fixed here; the nav uses Services, Prices, Offers, Shade studio, Visit (DS §7.16). The hero has no id: `#top` is on `body` (PRD §10, 17 Dec, T1.5), so the header logo and the footer's Back to top both target `body#top`.

| No. | Section (id) | Desktop skeleton (1440) | Mobile skeleton (375) |
|---|---|---|---|
| | Header | Solid bar: signature wordmark, five anchors, compact Call | Signature wordmark only (DS §7.16) |
| | Hero (no id; `#top` is on `body`) | **Full-bleed video, text block in columns 7 to 12** | **Poster on top, porcelain menu card overlapping it** |
| 01 | Services (`#services`) | **Contents index:** heading row, then four full-width ruled rows (number, icon, serif name, line, meta, arrow) | Hanging-number index rows, icon + name + meta + arrow |
| 02 | Prices (`#prices`) | **Sticky menu margin:** heading pinned in columns 1 to 4, tabbed price list in 5 to 12 | Scrolling serif tab row over stacked leader rows |
| 03 | Offers (`#offers`) | **Full-bleed blush band, three panes:** heading, toggles, giant numeral | Band; toggles as a vertical list; numeral under them |
| 04 | Gallery (`#gallery`) | **Heading above, captioned masonry** of 8 plates in three stacks | Plate rhythm: one large, then a pair, inside the margins |
| 05 | Shade studio (`#shade-studio`) | **Blush room with one dark niche, stacked tool:** heading row, stage band (hand + bottle niche), control console, summary bar | Stage row, then shade card, shape, finish, summary |
| 06 | The studio (`#studio`) | **Editorial split:** text in columns 1 to 5, tall 4:5 plate in 7 to 12, marble watermark | Header, wide 3:2 plate, paragraphs |
| 07 | FAQ (`#faq`) | **Menu margin + accordion:** heading in columns 1 to 4, eight `<details>` in 5 to 12 | Accordion beside the number column |
| 08 | Reviews (`#reviews`) | **Asymmetric quotes:** one large serif quote in columns 1 to 7, three short quotes stacked in 9 to 12 | Large serif quote, then a **sideways swipe row** of three short quotes |
| 09 | Visit (`#visit`) | **Information column + square map plate:** status, hours menu, address, phone, Call in 1 to 5; map in 7 to 12 | Status, hours, address, phone link; map plate last |
| | Footer | Marble watermark, three columns, concept note | Single column |

Neighbour check (desktop): video split → ruled index → sticky margin list → coloured band → masonry → stacked tool with a dark niche → editorial image split → margin accordion → asymmetric quotes → info column + map. Each pair differs in structure, not only in content. The two "heading in columns 1 to 4" sections (Prices, FAQ) are four sections apart; the two image-plus-text splits (The studio, Visit) are three apart.

Neighbour check (mobile): card over poster → icon index → tab row + leader rows → coloured band with stacked toggles → plate rhythm → stacked tool with a dark niche → plate + paragraphs → vertical accordion with hairlines → large quote + horizontal swipe row (no hairlines) → info + map. FAQ and Reviews no longer share a heading-plus-hairline stack. Services and Prices are both lists, so they are told apart by form: Services rows are large serif names with an icon and an arrow and no leaders; Prices sits under a scrolling tab row and uses dot leaders and right-aligned figures.

---

## 4. Layout, section by section

Grid, columns and margins are DS §5.2 (12 columns, 1200 px content at 1440; 8 columns at 768 to 1023; 4 columns with a 28 px hanging number column below 768). Section padding is `--spacing-section` (DS §5.1). Heading block = number (Meta), eyebrow rule and label (Eyebrow, DS §6), H2, optional intro (Lead or Body). An anchor lands `--header-h` + 16 px below the top (F1.1): `html` has `scroll-padding-top: calc(var(--header-h) + 8px)` and every section `scroll-margin-top: 8px` (DS §5.1).

All headings Display, H1 and H2 use `text-wrap: balance`, and leads use `text-wrap: pretty`, so a two-line heading does not leave one word alone (measured: without balance, "Every price, every / minute" would orphan at 375 px).

### 4.1 Header (DS §7.16)

- **Logo at every width:** the "Nails Studio" signature wordmark, `public/brand/logo-wordmark.svg` ("Nails" magenta-600, "Studio" stone-500), with no ring, badge or mark. It links to `#top` (on `body`, not the hero); accessible name `header.logoLabel`. Never taller than 46 px from 1024 px or 27 px below (DS §12).
- **Desktop (1024 and up):** 72 px, wordmark at 219 × 46 left, five anchors and the compact Call with the phone icon right, flush with the content edge. Shadow appears once scrolled. Magenta 815 px² (DS §2).
- **768 to 1023:** 56 px, wordmark at 129 × 27, five anchors, compact Call. Fit measured in DS §7.16: 59.8 px before the nav.
- **Mobile:** 56 px, wordmark at 129 × 27 only. No Call here; the bottom bar carries it. Magenta 281 px², inside the 300 px² allowance (DS §2).
- Skip link is the first focusable element, visible on focus, top left.

### 4.2 Hero (DS §9, Tech §7)

**Desktop (1024 and up, landscape).**
- Height: `max(100svh − var(--header-h), 640px)`. The video is full bleed under the solid header, `object-fit: cover`.
- Text block in columns 7 to 12, top edge at **16% of the hero height**, all ink-900: headline (Display), 24 px, lead (Lead, max 46ch), 32 px, CTA row: standard primary "Call to book" with phone icon, 24 px gap, ink "See prices" link with the drawn leader arrow, the Arrow icon at 24 px (DS §7.4). No eyebrow, no hairline, no section number.
- T2.1 ships the desktop "See prices" without its leader arrow; the arrow is added in T2.2, once T3.3b delivers the Arrow icon, with no temporary inline arrow in between (PRD §10, 19 Dec, H1). DS §7.4 is unchanged.
- T2.2: 8 px between "See prices" and its 24 px Arrow (PRD §10, 20 Dec, G5). The Arrow is on this desktop link only; the menu card (768 to 1023, portrait at 1024 and up, and below 768) keeps its "See prices" link without an arrow.
- Pause/play icon button on media (DS §7.5), **24 px from the right edge of the viewport and 24 px from the bottom of the hero**.
- The headline is stored as two lines and each line is its own block, so its break is the same at every width at normal text size (measured below, it always fits). Enlarged text may wrap a line further (J1).

**Finding F: the real headline, measured.** Headline: "Pick a *colour*, then ring us", 27 characters with spaces. Bodoni Moda 400 roman with the italic word in Bodoni Moda Italic, `opsz` equal to the size, tracking -0.02em.

| Width | Display size | Text width available | Line 1 "Pick a *colour*," | Line 2 "then ring us" | Lines |
|---|---|---|---|---|---|
| 320 (card) | 42 px | 240 px | 237.6 px | 217.9 px | 2 |
| **375 (card)** | **42 px** | **295 px** | **237.6 px** | **217.9 px** | **2** |
| 768 (card) | 59.0 px | 446 px | 333.5 px | 305.6 px | 2 |
| 1024 | 70.0 px | 404 px (columns 7 to 12) | 395.9 px | 362.7 px | 2 |
| 1280 | 81.1 px | 532 px | 458.3 px | 419.8 px | 2 |
| 1366 | 84.8 px | 575 px | 479.3 px | 439.0 px | 2 |
| 1440 | 88 px | 588 px | 497.3 px | 455.5 px | 2 |

At 375 the break falls after "colour," with 57 px to spare on line 1, so the 15-characters-per-line estimate in DS §4.5 holds for the real words (line 1 is 14 characters, line 2 is 12). The tightest case is 320 px (2.4 px spare) and 1024 (8.1 px spare); the stored line break keeps two lines even if a browser renders a pixel or two wider, and any overflow would run into the card padding or the empty column gutter, never into the Lottie lane.

**Lead, measured** (Figtree 400, Lead size, width = min(column, 46ch)): "Nails, feet, lashes and waxing in Balbriggan. Every hand treatment gets a hot towel and hand cream."
2 lines at 1440 (584.6 / 297.0 px in 588), 1366, 1280 and 768; 3 lines at 1024 (370.4 / 367.2 / 104.8 in 404) and at 375 (253.5 / 268.2 / 267.3 in 295). A first draft ending "comes with a hot towel and hand cream." left "cream." alone on a fourth line at 375 and was rejected.

**Desktop safe-box arithmetic (DS §4.5, §9).** Block height to the bottom of the "See prices" text and underline = headline (2 × 1.05 × size) + 24 + lead lines × 1.5 × lead size + 32 + 38 (link text and underline inside the 48 px CTA row). The video is 16:9. When the hero is narrower than 16:9 it is fitted to the hero height (frame y = y / H); when wider, it is fitted to the width, drawn height D = W × 9/16, cropped c = (D − H) / 2 top and bottom, frame y = (y + c) / D.

| Viewport | Hero H | Fit | Block top (16% of H) | Headline bottom | Lead bottom | "See prices" bottom | Frame y: top / headline / lead / link | Rule (≥ 15 / ≤ 82 / ≤ 70 / ≤ 70) |
|---|---|---|---|---|---|---|---|---|
| **1024 × 768** | 696 | height | 111.4 | 258.5 | 369.0 | 439.0 | 16.0 / 37.1 / 53.0 / **63.1%** | pass |
| 1280 × 720 | 648 | width, D 720, c 36 | 103.7 | 274.0 | 357.1 | 427.1 | 19.4 / 43.1 / 54.6 / **64.3%** | pass |
| **1366 × 768** | 696 | width, D 768.4, c 36.2 | 111.4 | 289.5 | 373.1 | 443.1 | 19.2 / 42.4 / 53.3 / **62.4%** | pass |
| 1392 × 800 | 728 | width, D 783, c 27.5 | 116.5 | 297.0 | 380.7 | 450.7 | 18.4 / 41.4 / 52.1 / **61.1%** | pass |
| 1440 × 900 | 828 | height | 132.5 | 317.3 | 401.3 | 471.3 | 16.0 / 38.3 / 48.5 / **56.9%** | pass |
| 1920 × 1080 | 1008 | width, D 1080, c 36 | 161.3 | 346.1 | 430.1 | 500.1 | 18.3 / 35.4 / 43.2 / **49.6%** | pass |
| 1024, short window (hero floored at 640) | 640 | height | 102.4 | 249.5 | 360.0 | 430.0 | 16.0 / 39.0 / 56.3 / **67.2%** | pass |
| 1366, short window (hero floored at 640) | 640 | width, D 768.4, c 64.2 | 102.4 | 280.5 | 364.1 | 434.1 | 21.7 / 44.9 / 55.7 / **64.9%** | pass |

Worked example, 1366 × 768: header 72, so H = 696; the video is wider than the hero, so D = 1366 × 9/16 = 768.4 and c = 36.2. Display = 25.803 + 0.043192 × 1366 = 84.80 px, line height 89.04, headline 178.1. Lead = 19.86 px, two lines of 29.79 = 59.6. Link bottom = 111.4 + 178.1 + 24 + 59.6 + 32 + 38 = 443.1, frame y = (443.1 + 36.2) / 768.4 = **62.4%**, under 70%.
Worked example, 1024 × 768: H = 696, the hero is narrower than 16:9, so frame y = y / 696. Display 70.03 px (headline 147.1), lead 19.22 px in three lines (86.5). Link bottom = 111.4 + 147.1 + 24 + 86.5 + 32 + 38 = 439.0 → **63.1%**.
The 640 px floor is why the hero has a minimum height: without it, a 1024 × 700 window would put the link at 72%. Horizontally the block starts at W / 2 + 12 px, so it never crosses 50% of the frame, and column 12 peaks at 93.1% (DS §9 item 2).

**Pause/play position, measured** (figures before the video was built; over the uncut video, J21, 5.36, 4.19, 4.24, 4.24, 5.70 and 5.65:1 in the same order, DS §10.4; ring zone = 44 px button + 5 px, over the poster and all 12 frames, ink-900 focus ring, needs 3:1): 1024 × 768 frame x 85.5 to 89.8%, y 89.5 to 97.3%, worst `#BA959D`, **6.05:1**; 1280 × 720 **4.97:1**; 1366 × 768 **4.99:1**; 1392 × 800 4.99:1; 1440 × 900 6.05:1; 1920 × 1080 5.99:1; both short-window cases 4.99 to 6.05:1.

**768 to 1023, and portrait at 1024 and up.** Desktop poster (the mobile source is only `(orientation: portrait) and (width < 48rem)`, Tech §7, PRD §10, 19 Dec, H2) full width at 16:9, no text on it. The porcelain menu card with `--shadow-card` overlaps the poster's bottom edge by 64 px and sits in columns 3 to 8 of 8 (right-aligned, so the bottle on the left of the frame stays clear); padding 32 px, text 446 px at 768. Inside the card, the desktop spacing: headline, 24 px, lead, 32 px, CTA row (H8). Standard Call with icon (DS §2, 768 budget), magenta "See prices" link. Portrait at 1024 and up: card in columns 5 to 12, with the same 32 px padding and the same 24 px and 32 px gaps. Pause/play in the poster's top-right corner, 16 px from the top, its right edge on the content edge (40 px in): frame zone x 88 to 97%, y 0 to 16% measured worst `#AA7C86`, **4.56:1** for the ink ring.

**Mobile (below 768).**
- Poster box (portrait, J21): full width, height **`max(180px, min(100svh − 270px, 80vw + 32px))`**, `object-fit: cover`, `object-position: 50% -9vw`, so 80vw of the frame show above the card: from just above the cap (y 5%) to under the puddle (y 49%). The drop lands and splashes in view from about 592 px of visible height at 375 wide; on shorter screens the cap stays whole and the landing is hidden. Pause/play top right, 32 px from the right edge and 16 px from the poster top (DS §9 item 7).
- Menu card: full content width (335 px), 20 px padding (295 px text), overlaps the poster by 32 px, so the bottle appears to stand on the card. **Order on mobile: headline, 16 px, the CTA row, 20 px, lead.** The CTA row is the compact "Call to book" with **no icon** (129 × 44 px), 24 px, magenta "See prices" link (row width 129 + 24 + 77.2 = 230 px, fits 295). Putting the Call above the lead is what keeps it above the bottom bar on a real phone (next point). From 768 px the order stays headline, lead, CTA row.
- Arithmetic. Call bottom = header 56 + poster P − overlap 32 + padding 20 + headline 88 + gap 16 + row 44 = **P + 192**. It must end 14 px above the bottom bar, which starts at 100svh − 64, so P ≤ 100svh − 270: that is the 270 in the formula.

| Case | 100svh | Poster P | Call row top / bottom | Bottom bar top | Clear |
|---|---|---|---|---|---|
| QA viewport 375 × 667 (F2.2) | 667 | 332 (80vw + 32) | 480 / 524 | 603 | 79 px; the lead (544 to 625) runs under the bar |
| Real 375 × 667 phone in Safari with both toolbars | about 548 | 278 | 426 / 470 | 484 | 14 px |
| 320 × 568 phone in Safari | about 460 | 190 | 338 / 382 | 396 | 14 px |
| Very short windows (100svh under 450) | | 180 (floor) | | | the Call may sit under the bar; the bar's own Call is then the visible one, as below 768 px everywhere |

  The v1.0 formula, `clamp(240px, calc(100svh − 367px), 300px)` with the lead above the Call, put the Call at 529 px on a real phone with a 548 px small viewport, behind the bar. The new formula is **applied in Tech §7**.
- **Landscape phones (below 768 px, landscape):** the mobile layout with the desktop poster (H7). The poster box is the mobile one, full width, `clamp(180px, calc(100svh − 270px), 300px)`, `object-fit: cover`, but with the desktop poster (the mobile source is portrait only) at **`object-position: 50% 14%`**, because at the 180 px floor the box shows only 42 to 56% of the frame height, and 14% is the value that keeps both the cap (top edge at frame y 116 of 1080) and the drop (bottom at y 432) in view above the card's 32 px overlap at every width from 568 to 767 px (PRD §10, 19 Dec, H7, V4). The menu card, its order (headline, CTA row, lead), its 20 px padding and 32 px overlap, the compact Call and the pause/play position are the mobile ones above.
  - Arithmetic. A landscape phone always has 100svh under 450, so the box is at its 180 px floor. For a box W × 180: cover scale W / 1920 (the box is always wider than 16:9, so nothing is cropped sideways and the x value has no effect), drawn height D = 1080 × W / 1920, hidden D − 180, of which 14% is above the box. Measured in Chromium:

| Viewport | D | Hidden | Frame y shown (of 1080) | Frame y above the card | Cap top below box top | Drop bottom above card |
|---|---|---|---|---|---|---|
| 568 × 320 | 319.5 | 139.5 | 66 to 675 | 66 to 566 | 14.8 px | 39.7 px |
| 667 × 375 | 375.2 | 195.2 | 79 to 597 | 79 to 505 | 13.0 px | 25.3 px |
| 740 × 360 | 416.3 | 236.3 | 86 to 553 | 86 to 470 | 11.6 px | 14.6 px |
| 767 wide | 431.4 | 251.4 | 88 to 539 | 88 to 459 | 11.1 px | 10.6 px |

  Worked example, 667 × 375: scale 0.3474, D = 375.2, hidden 195.2, 0.14 × 195.2 = 27.3 px above the box, so the box shows frame y 27.3 / 0.3474 = 79 to (27.3 + 180) / 0.3474 = 597. Centred (50% 50%) it showed y 281 to 799, which cut the cap off. The widest box, 767 px, sets the limits: below 10% the drop slips under the card, above 18% the cap's top edge is cut, and 14% sits midway. The bottle shoulder shows at 568 and 667 px.
  - Pause/play ring zone (44 px button plus 5 px, 32 px from the right edge, 16 px below the poster top) over the desktop poster at this crop, against the ink focus ring: frame x 85.7 to 96.5%, y 6.7 to 26.5% (y 9.6 to 26.5% at the 180 px floor). Worst pixel at the floor `#B4878C`, **5.21:1** (568 × 320 to 767 wide, 5.21 to 5.28:1); in taller landscape windows with a 230 to 300 px box, worst `#B0858D`, **5.06:1**. Measured at 1x (and at 3x from 568 to 740 px); the card never reaches the zone. Over the 12 frames of the uncut video the worst here is 5.14:1 (767 × 560, frame 0; 29 Dec, V4, J21).
- Magenta budget for this screen is DS §2: 6,486 px² = 2.87% of the area above the bottom bar at 375 × 667 (the v1.3 basis). Same labels, same sizes. For information, outside the basis: on a real phone with toolbars the area above the bar is 375 × 484 and the same elements are 3.57% of it.

### 4.3 Services, 01 (F3.3)

**Desktop (1024 and up).** Heading block in columns 1 to 6 (number, eyebrow, H2, intro). Below it, four full-width rows across columns 1 to 12, each with a 1 px blush-200 hairline on top and 32 px padding top and bottom:
- columns 1 to 2: `No. 01` (`services.number`, Meta, 42.7 px measured, `aria-hidden`) and the icon (48 px), 16 px apart (107 px, fits the 118.7 px of two columns at 1024);
- columns 3 to 4: category name in H3 (widest "Waxing" 114.4 px at 32 px; 108.9 px at 1024, inside 118.7 px);
- columns 5 to 10: the description in Body, with the meta (Meta, stone-500) on its own line 8 px under it;
- column 12: the drawn arrow, the Arrow icon at 24 px.

Measured fit (Figtree from the font file):

| | Columns 5 to 10 | Descriptions (Body) | Meta (Meta, uppercase, 0.08em) |
|---|---|---|---|
| 1440 | 588 px (6 × 78 + 5 × 24) | 421.4 to 551.1 px at 17 px: **one line each** | 192.7 to 202.6 px: one line |
| 1024 | 404 px | 16.6 px: **two lines each** (longest first line 395.7 px) | one line |

The v1.0 grid gave the description columns 5 to 9 and the meta 10 to 11 (180 px at 1440, 119 px at 1024); the meta measures up to 202.6 px, so it did not fit.
The whole row is one link to `#prices` that activates the matching tab (F3.3). Hover: row fill blush-100, arrow slides 4 px (240 ms, DS §7.4), icon micro-motion. No cards, no circles around icons.
**Row fill (PRD §10, 20 Dec, G4).** On hover, focus-visible and active the row fills with `bg-surface` (blush-100 on light), with no transition on the fill, and the fill is kept inside the content box.

**Spacing (PRD §10, 20 Dec, G5).** Eyebrow line: section number, 12 px, rule, 12 px, label. Eyebrow to H2 16 px, H2 to intro 24 px, intro to the first row 48 px. Description to meta 8 px (from 768 px; the mobile order is below).

**768 to 1023.** Same rows on 8 columns: number (`services.number`) and icon in column 1 stacked, name in columns 2 to 3, description and meta in columns 4 to 7 (two lines), the 24 px arrow in column 8. The icon is 48 px at this width (G5).

**Mobile.** Rows beside the number column (295 px), 16 px padding top and bottom: icon 32 px left, then the name (H3), the meta under it and, 4 px under the meta, the description in Small, in a 215 px text column (295 − 32 icon − 16 − 24 arrow − 8); arrow right. Measured at 215 px: descriptions take two lines (Feet three); the longest meta, 202.6 px, takes one. Row height about 128 to 150 px. The row number (`services.number`) is hidden below 768 px (G3).

**Markup (PRD §10, 20 Dec, G1, G6).** The four rows are a `<ul>` of links. Each row link carries `data-prices-tab="{categoryId}"` (`nails`, `feet`, `lashes`, `waxing`); T2.3 reads it to select the matching tab, and without JS the link still scrolls to Prices. The header and bottom-bar "Prices" links carry no such attribute. The service name is a `<span>` in H3 style inside the row link, not a heading, so the heading order stays h1 then h2.

**Link semantics (F3.3).** Each row is an `<a href="#prices">` with `aria-labelledby` pointing at the name and at a visually hidden suffix (`services.rowSuffix`), so its accessible name is exactly "Nails prices", and `aria-describedby` pointing at the description and the meta, so the details are read after the name. The icon and arrow are `aria-hidden`.

Icons: Nails → PolishBottle, Feet → Foot, Lashes → Lash, Waxing → Wax.
**"From" is always the true minimum and is derived, not typed** (`fromItem` in `services.meta`): the lowest price among the category's standalone items, meaning items whose time is not an add-on time (PRD §2.1 marks add-ons with "+", for Nail Art and the two French Tips add-ons). Today that gives Nails €15 (Gel / Acrylic Removal), Feet €15 (File & Polish), Lashes €50 (Classic Lashes), Waxing €10 (four items cost €10; the first in menu order, Eyebrow Wax, is used). The time span uses the same standalone items, shortest to longest. If a price changes, the "From" follows (F8.2).

### 4.4 Prices, 02 (F3.1 to F3.4, DS §7.6, §7.7)

**Desktop.** Columns 1 to 4: heading block, `position: sticky; top: calc(var(--header-h) + 32px)` while the list scrolls. Columns 5 to 12: tab row (Nails, Feet, Lashes, Waxing) over its hairline, then the panel: the category note (Nails only, with the 24 px eyebrow rule), then rows name · leader · minutes · price. No rules between rows.
**768 to 1023.** Heading block full width on top (not sticky), tabs and rows below across 8 columns.
**Mobile.** Heading block beside the number column. The tab row spans the full 335 px and scrolls (401 px measured, DS §4.5), with the 8 px padding and pull from DS §7.6. Rows beside the number column: name on line one, minutes under it, leader and price right (DS §7.7).
**Spacing (PRD §10, 21 Dec, K5).** Distances are to visible edges, so the tab scroller's 8 px padding (DS §7.6) counts inside them. Below 1024 px, 48 px from the intro to the top edge of the tab buttons (40 px margin plus the scroller's 8 px top padding), as in Services. From 1024 px the tab row aligns with the eyebrow line: the top edge of the tab buttons is level with the top of the eyebrow line in columns 1 to 4 (the scroller's 8 px top padding is pulled up into the section padding). Hairline to the panel's first content 24 px (DS §7.6). The Nails note: the 24 px rule, 12 px, then the text, and 8 px from the note to the first row's box. The 1024 px alignment is L1 (PRD §10, 21 Dec).
**Without JS (PRD §10, 21 Dec, K1, L2).** The tablist is hidden and all four panels show, each under an h3 of its category label in Tab style, 24 px from the h3 to its panel's content and 48 px between panels (DS §7.6).
**Wrapped names (K10, M1).** A name that wraps keeps its leader and price on its last line, and the leader starts right after its last word, the menu convention; the leader is never narrower than 16 px (DS §7.7, PRD §10, 21 Dec, M1). At 375 this happens on the long names, for example "Deluxe Hot Towel Spa Pedicure with Shellac"; the minutes stay under the name.
Tab panel order follows PRD §2.1 exactly. Nail Art shows "€1–5" in Price style with "per finger" in Small (F3.4). The two "Add-on: French Tips" rows keep their PRD names; no Tag is used.

### 4.5 Offers, 03 (F4.1 to F4.5, DS §7.11)

**Desktop.** A full-bleed blush-200 band (`--color-band`), content on the 12-column grid inside it:
- columns 1 to 4: heading block, intro;
- columns 5 to 8: group label (Meta), the three bundle toggles stacked vertically, 16 px apart, each 48 px tall;
- columns 9 to 12, right-aligned: the result. Discount state: the numeral (Numeral style, magenta-600, "10%" measures 319 px wide at 160 px) with the result line under it in Body ink. Hint state: the hint in **Body ink-900** (DS §7.11) in place of the numeral, same reserved height (no layout jump). Under both: the in-salon note in Small ink with the Gift icon (24 px), then a **secondary** (ink) "Call to book" button. The note's Gift icon draws on and its lid lifts on hover (§7.1).
**768 to 1023.** Heading on top; toggles in one row (Nails, Feet, Lashes); result and note below, left-aligned.
**Mobile.** Band full bleed, content full width (DS §5.2). Heading block beside the number column; toggles as a vertical list (one row needs 351 px measured, more than 335); numeral (96 px) or hint; result line; note; secondary Call.
The result region is `aria-live="polite"`; the numeral and line are announced together (F4.5). No magenta Call button anywhere in Offers (DS §2, P2).
**At rest (PRD §10, 21 Dec, S4).** Nothing is selected, in the static HTML too, so the result cell shows `offers.hint.none` ("Pick two or more to see your discount.") and nothing is announced on load (S6).
**Result cell (S5, S8).** The cell is as tall as the tallest of the 8 results at every width, held by an invisible `aria-hidden` stack in the same grid cell; the visible numeral or hint sits at its top, so the note and the Call never move (DS §7.11). The numeral is `min(var(--text-numeral), 50cqi)` inside the result column as a size container: at 1024 px it renders at 131.7 px, "10%" 262.6 px wide in the 263.4 px column; from 1056 px up and below 1024 px it is the Numeral size unchanged.
**Alignment (S9).** From 1024 px the whole result column is right-aligned: numeral, line or hint, note and Call, the Call's right edge on the content edge. The Gift sits on the note's aligned edge: at the right edge on the note's first line from 1024 px (the row mirrored, the text ending 8 px before it), at the start of the first line below 1024 px (DS §7.11).
**Spacing (S10), measured between boxes (DS §7.11).**

| | Below 768 | 768 to 1023 | From 1024 |
|---|---|---|---|
| Intro to group label | 48 | 48 | (panes side by side) |
| Group label to first toggle | 16 | 16 | 16 |
| Between toggles | 16, stacked | 24, one row | 16, stacked |
| Box to word | 8 | 8 | 8 |
| Last toggle to result cell | 48 | 48 | (panes side by side) |
| Numeral to result line | 8 | 8 | 8 |
| Result cell to note row | 32 | 32 | 32 |
| Gift to note text | 8 | 8 | 8 |
| Note to Call | 24 | 24 | 24 |
| Pane tops | | | level with the top of the eyebrow line (eyebrow, group label, result cell) |

**Call (S12).** The secondary button at the standard 48 px size, no icon, accessible name "Call to book" with no hidden suffix, `tel:`.
**Without JS (S7).** The group (label and toggles) and the result cell are hidden; a static list of the three discount results takes their place, built from the same filled strings as the live region, so no new copy: "10%" with "off nails and feet. Add lashes for 15% off all three.", "10%" with "off nails and lashes. Add feet for 15% off all three.", "15%" with "off nails, feet and lashes.". Each numeral is H3 style in ink-900 above its line in Body ink-900, 8 px between them and 32 px between items. Below 768 px the list spans the full content width; 768 to 1023 px it sits under the heading block, 48 px from the intro; both left-aligned, then 32 px to the note and 24 px to the Call. From 1024 px it fills columns 5 to 8, left-aligned, its top level with the eyebrow line, and columns 9 to 12 keep the note and the Call right-aligned from the same line. No magenta in the list (DS §7.11).
**Selection (S13).** Text selected on the band is highlighted in blush-300, ink 8.99:1 (DS §1.3).

**Finding I: magenta budget on the Offers screen at 375 × 667, measured.** Basis DS §2 v1.3: the area above the bottom bar, 375 × 603 = 226,125 px², 3% = 6,783.75 px². Method as DS §2: glyph area is rendered alpha coverage from the font files; rules are length × width. The band is taller than one screen (about 800 px), so the worst screen is the one with all three toggles and the numeral in view; the content above (end of Prices) and below (top of Gallery) holds no magenta.

| Element | Size | Magenta area |
|---|---|---|
| Numeral "10%" (Bodoni Moda 400, 96 px, `opsz` 96, -0.02em) | 191.4 px wide | **3,749.7 px²** (the worst value; "15%" is 3,340.5) |
| Toggle underlines, worst 10% state (Nails + Lashes) | (65.2 + 87.1) × 2 px, words measured at H3 28 px, weight 500 | 304.6 px² |
| Ticks, two drawn | allowance 25 px² each (about 20 px of 1.25 px line) | 50 px² |
| Header wordmark, 129 × 27 | DS §2 allowance (measured 281 px²) | ≤ 300 px² |
| Lottie mid-page: 1 px line over the full lane (667 − 56 − 64 = 547 px) plus 8 motif dots with a 1 px magenta ring (about 19 px² each) | | ≤ 700 px² (DS §12, P3) |
| Secondary Call, hint, note, intro | ink | 0 |
| **Total** | | **5,104.3 px² = 2.26% of the area above the bottom bar. Pass** (2.04% of the whole screen, for reference only) |

The all-three state is lower: 3,340.5 + 414.6 + 75 = 3,830.1 px² before the shared allowances. Other widths: 768 × 1024 (numeral 119.6 px, scaled coverage 5,820 px², plus header Call 4,268, nav underline 181, header wordmark allowance 300, Lottie 1,120, underlines 305, ticks 50) = 12,044 px² = **1.53%**; 1024 × 768 (numeral 135 px, 7,416 px², plus 4,268, header wordmark allowance 1,200, 181, Lottie 1,350, 331, 50) = 14,796 px² = **1.88%**; 1440 × 900 (numeral 160 px measured 9,913.5 px², plus 4,268, 1,200, 181, Lottie 1,515, 348, 50) = 17,476 px² = **1.35%**.
What would fail: a magenta Call button in the band. The compact icon-free one (5,676 px²) brings the 375 total to 10,780 px² = 4.77% of the area above the bar, so Offers uses the secondary button (DS §2, P2).
For information only, outside the budget widths (DS §2): at 320 × 568 the same screen is 5,004 px² = 3.10% of the 320 × 504 area above the bar.

### 4.6 Gallery, 04 (F5.1 to F5.4)

**Spacing at every width (PRD §10, 23 Dec, E8).** Plate to its Caption 8 px; a Caption to the next plate 24 px (in a mobile pair, from the lower of the two Captions). No plate hover state at any width: no fill, no zoom, no colour change; the plate's only state is the focus ring (DS §7.18).
**Desktop (1024 px and up).** Heading block in columns 1 to 4 with the intro in columns 5 to 9, the intro's last baseline on the H2's last baseline. 64 px from the heading block (the lower of the two last line boxes) to the top of the first plates. Below, eight plates (DS §6: 2 px radius, 1 px blush-200 inset frame) in three column stacks of four columns each (384 px wide), 24 px apart, each with a Caption under it:
- Stack A: G1 (4:5), G2 (3:2), G3 (3:2); Stack B: G4 (3:2), G5 (4:5), G6 (3:2); Stack C: G7 (4:5), G8 (4:5). Plate heights 992, 992 and 960 px at 1440. With a one-line Caption under every plate (18.2 px line box) and the E8 gaps, the stacks end at 1,118.6, 1,118.6 and 1,036.4 px, so stack C ends 82.2 px above A and B (corrected 23 Dec, T2.5: the earlier "within 32 px" left out that stack C has one Caption and one gap fewer; accepted by Goran, PRD §10, 23 Dec, E10).
- DOM, tab and lightbox order is G1 to G8 (stack by stack, top to bottom), which matches the visual reading of each stack.
**768 to 1023.** The standard heading stack (§4.3: eyebrow line, 16 px, H2, 24 px, intro), then 48 px to the first plates. Two stacks of four columns: A = G1, G2, G3, G7; B = G4, G5, G6, G8. Each stack holds two 4:5 and two 3:2 plates, so the two end level.
**Mobile.** The standard heading stack beside the number column (DS §5.2), then 48 px to the first plate. No full-bleed plates (DS §5.2). Rhythm inside the 335 px content width: G1 large (335 × 419, 4:5); G2 + G3 as a pair (159.5 px each, 4:5); G4 large; G5 + G6 pair; G7 + G8 pair. The two plates of a pair are 16 px apart, a fixed gap rather than the fluid `--spacing-gutter`, so Tech §7's `calc(50vw - 28px)` holds at every width below 768 px. Captions under each: at most two lines from 375 px; at 320 px G7's may take three (132 px wide there; PRD §10, 23 Dec, E12).
Each plate is an `<a>` to its largest desktop WebP with `aria-haspopup="dialog"`, its accessible name its own alt text (§5.7); the Caption sits outside the link. A click opens the lightbox (DS §7.18); without JS, with a modified click, or when clicked before the page has hydrated (a known limit of E2), the link opens the image file (PRD §10, 23 Dec, E2). Focus-visible: the standard magenta-600 ring, 2 px at 3 px offset, round the image (DS §7.12, §7.18).

### 4.7 Shade studio, 05 (F10.1 to F10.10, Tech §6, DS §3, §7.8 to §7.10)

Full-bleed blush-200 (`bg-band`), ink text, light roles throughout (DS §3.1). The only dark surface is the niche behind the bottle. The pen line runs past in its margin, as in every section (§7.2).

**Desktop.**
1. Heading row: number, eyebrow, H2 in columns 1 to 5; intro (Lead, ink-900) in columns 7 to 11, its last baseline on the H2's last baseline, as in the Gallery (checked from 1024 to 1440 px: the intro never rises above the eyebrow line). **64 px** to the stage.
2. Stage band, columns 1 to 12, as tall as the niche:
   - **Hand** in columns 1 to 7: ink-900 1.25 px line art, back of the hand up, five nails (almond in the default look), one new drawing in the style of the first logo badge's hand, which showed only four nails (J7, DS §3.3). It lies across the stage, scaled to the stage's height and left aligned, with every finger and nail in full; the forearm fades out before the right edge of columns 1 to 7 (DS §3.3).
   - **Niche** in columns 9 to 12: `--color-niche`, 4:5, width `min(100%, 320px)`, flush with the right content edge, ledge in `--color-ledge` at the bottom 18% (DS §3.1). It is 320 × 400 px from 1197 px up; below that columns 9 to 12 are narrower than 320 px, so it is 263 × 329 px at 1024 and 288 × 360 px at 1100. The stage takes the niche's height, so there is no empty strip above it.
   - Until T4.4 the niche is empty CSS, `aria-hidden`; T4.4 puts the 3D bottle in it and keeps it as the loading placeholder (J6).
   - Caption 8 px under the niche, on its left edge: "Drag to turn the bottle" (Caption, stone-500), rendered only when the canvas is live. Its 18 px line is reserved at all times from 768 px, so nothing moves when the canvas goes live.
3. Console, 32 px below the caption's line (58 px below the stage): shade card (blush-100 panel, 5 × 2 swatches, DS §7.8) in columns 1 to 7; columns 8 to 12 hold the Shape group (three nail-outline buttons, DS §7.9) above the Finish group (four words, DS §7.10), each with a Meta label in stone-500, 16 px above its controls (label line box to button box). The Shape label is level with the card's top edge; Shape to Finish 48 px. The shade card has no visible label: "Shade" is only the group's accessible name (DS §7.8).
4. Summary block, 40 px below the card, a 1 px blush-300 rule on top (`--color-rule-strong`), in columns 1 to 7, stacked: 24 px; label "Your look" (Meta) with the Sparkle icon (24 px, 8 px before the label); 8 px; the summary line in H3 style, ink-900; 24 px; **"Call to book this look" under the summary** (primary, magenta-600, standard with phone icon; F10.9); 12 px; the note (Small, stone-500). Columns 8 to 12 stay empty, so nothing sits beside the summary and the Call. The summary line alone may run past column 7: at 1024 px the widest look, "Midnight black · Almond · Chrome", is 476.7 px against 476.6 px of columns 1 to 7, and would wrap and push the Call down by a line.
At 1440 × 900 the stage, its caption and the shade card fit one screen together (400 + 26 + 32 + 290 = 748 px of the 828 px under the header, measured), so a swatch click and its result are seen at once. The same holds at 1024 × 768 (329 + 26 + 32 + 289 = 676 of 696 px). At 1366 × 768 it does not: 748 of 696 px, so the bottom of the card's second row sits 52 px below the fold when the stage is at the top.

**768 to 1023.** Heading block on top (standard stack, §4.3), 48 px to the stage. Stage 320 px tall: hand on the left in the remaining width, niche 256 × 320 on the right, one `--spacing-gutter` apart (hand box 413 px at 768). The caption's line and 32 px, as on desktop. Shade card full width (cells 137 to 188 px, 288 px tall). 32 px; Shape and Finish side by side in two equal columns, one gutter apart (334 px each at 768; the rows are 288 and 300 px), labels level. 40 px; the summary's rule, then the summary and Call as on desktop.

**Mobile.** Every module spans the full 335 px (DS §5.2).
1. Heading block beside the number column, 48 px to the stage.
2. Stage row, 220 px tall: hand in the left 183 px, niche 136 × 170 px (4:5) on the right, bottom-aligned, 16 px apart. The drag hint (Caption, stone-500, only with a live canvas) sits on two lines in the free 50 px above the niche, on its left edge, so nothing moves when it appears (J19). The hand is the same drawing turned fingers-up and cropped at the wrist on the stage's bottom edge (J7). The niche keeps its size at every width below 768 px and the hand's box takes the rest (128 px at 320, 575 px at 767), the hand centred in it at no more than the stage's height.
3. Shade card, 16 px below: 5 × 2 cells of 67 × 114 px (DS §7.8), hex hidden. Panel height 16 + 114 + 8 + 114 + 16 = 268 px.
   At 375 × 667 the stage and the shade card take 220 + 16 + 268 = 504 px (504.4 measured) of the 547 px between header and bottom bar, so every swatch tap shows its result on screen.
4. 32 px; Shape row (288 px, DS §7.9); 32 px; Finish row (291 px measured), each with its Meta label 16 px above. Below 360 px both rows use 16 px gaps instead of 24, so they fit the 280 px content width at 320 (272 and 268 px).
5. 40 px; the blush-300 rule; 24 px; "Your look" label; 8 px; the summary line in H3 at 28 px: the widest combination, "Midnight black · Almond · Chrome", measures 439.1 px, so it takes two lines at 335 px (and at 280 px; checked for all 120 looks); the summary box reserves two lines (68 px) so changing the look never shifts the Call button. One line from 768 up (439.1 px in 688; 500.9 px at 32 px in 676 on desktop).
6. "Call to book this look" (**secondary**: 1 px ink outline, no fill, ink label and phone icon; standard size, full width; J14) 24 px under the reserved lines, note 12 px under it.

**Without JS (J9).** The shade card and the Shape and Finish groups are hidden and take no space; the default hand, the niche, the summary ("Magenta · Almond · Gloss"), the Call and the note stay, the summary's rule 40 px below the stage block.

**Contrast (DS §10.1, §10.3).** On blush-200: H2, intro, summary and the secondary Call ink-900 11.51:1; number, eyebrow, group labels, inactive shapes and finish words, note and drag hint stone-500 4.63:1; selected underlines magenta-600 5.07:1. On the blush-100 card: swatch names ink-900 13.52:1; numbers and hex stone-500 5.44:1; selected ring and name underline magenta-600 5.95:1. Primary Call label porcelain-50 on magenta-600 6.61:1. Every swatch and nail has an outline of at least 3:1 whatever its shade (DS §3.4).

**Magenta (DS §2).** Worst case 0.71% at 375, 2.25% at 768, 2.39% at 1024 and 1.46% at 1440. A full-width magenta Call at 375 would be 7.11% on its own, so it is the secondary button there and the bottom bar carries the magenta Call. The polish on the nails and swatches is content and is not counted.

### 4.8 The studio, 06

**Desktop.** Marble watermark across the section (DS §6). Columns 1 to 5: heading block, three short paragraphs (Body, max 62ch), 24 px apart. Columns 7 to 12: one 4:5 plate, 588 × 735 px, top-aligned with the eyebrow, Caption under it. No CTA: this is the quiet page of the menu.
**768 to 1023.** Text in columns 1 to 4, plate in 5 to 8 (4:5).
No icon in this section (PRD §10, 25 Dec, J17).
**Mobile.** Heading block beside the number column, then the plate at full width in a **3:2** crop (335 × 223 px, art-directed `<picture>`), then the paragraphs beside the number column.

### 4.9 FAQ and aftercare, 07 (F13.1, F13.2, DS §7.13)

**Desktop.** Columns 1 to 4: heading block, intro, then "Something else? Ring {phone}." with the phone number as a magenta `tel:` link. Columns 5 to 12: eight `<details>` items, first one closed like the rest (no JS needed).
**768 to 1023.** Heading on top, accordion across 8 columns.
**Mobile.** Heading block and accordion beside the number column (295 px).
`FAQPage` JSON-LD is generated from the same resolved strings (tokens filled), so it always matches the page.

### 4.10 Reviews, 08

**Desktop.** Heading block in columns 1 to 4 on the top row, with the disclosure caption under the H2. Below, two unequal columns:
- columns 1 to 7: the featured quote, set in the H3 style (Bodoni Moda 500, 32 px) on a `<blockquote>`, with a hanging open quote mark in Bodoni at H2 size, stone-500, `aria-hidden`; attribution under it: name (Title), service (Meta, stone-500), Heart icon 24 px;
- columns 9 to 12: three short quotes stacked, each in Body with a 1 px blush-200 hairline on top, name in Title and service in Meta.
No cards, no stars, no photos of people.
**768 to 1023.** Featured quote full width, the three short quotes in a row of three below.
**Mobile.** Heading block beside the number column, then the featured quote (H3 at 28 px) at the **full 335 px content width**, with its quote mark above the text, so the text keeps its full width. This is a deliberate exception to DS §5.2, which puts testimonials beside the number column: measured (Bodoni Moda 500, 28 px), the featured quote takes 6 lines at 295 px with "photo." alone on the last, and 5 lines at 335 px, so the full width keeps it a compact pull quote; `text-wrap: pretty` keeps the last word from standing alone.
Then the three short quotes in a **horizontal swipe row** beside the number column, no hairlines:
- markup: a `<ul>` of three `<li>`, each holding a `<blockquote>` and its attribution, so screen readers announce "list, 3 items";
- each quote `width: min(240px, 100% − 48px)`, 16 px apart, so the next quote peeks in at every width (at 320 px the row is 240 px wide and each quote 192 px);
- `scroll-snap-type: x proximity` and no visible scrollbar, as DS §7.6;
- the DS §7.6 scroller rules: **8 px padding on all four sides** for focus rings, the container **pulled 8 px left** (`margin-inline-start: -8px`, into the 12 px gap after the number column) so the first quote lines up with the heading, `scroll-padding-inline: 8px`, and its right outer edge is the content edge (no bleed into the Lottie margin);
- the scroll container is a focusable `role="region"` labelled `reviews.rowLabel`, so keyboard users can scroll it with the arrow keys. This makes Reviews a different skeleton from the FAQ accordion just above it (§3).

### 4.11 Visit, 09 (F6.1 to F6.3)

**Desktop.** Columns 1 to 5: heading block; status label (DS §7.14, 24 px reserved); "Opening hours" label with the Clock icon and the hours as a small menu (day group · leader · hours, same leader as price rows, no price column); "Address" with the Pin icon; "Phone" with the Phone icon and the number as a magenta link; the note; standard primary "Call to book" with icon. Columns 7 to 12: the map plate, 1:1, 588 × 588 px, blush-100 fill, drawn in 1.25 px ink lines: coastline, harbour, railway line, the studio pin (the Pin icon, ink, it hops on hover). Map labels in Caption stone-500 on blush-100 (5.44:1). Caption under the plate.
**768 to 1023.** Information in columns 1 to 4, map 1:1 in 5 to 8.
**Mobile.** Information beside the number column; the phone number is the call action here (magenta link), with **no Call button** (DS §2, P2): the bottom bar Call sits 64 px below. Budget on the DS §2 basis (area above the bar, 226,125 px²): phone link 659 px² (555.7 coverage + 103.4 underline, Title 17 px measured), header wordmark ≤ 300 (measured 281), Lottie ≤ 700 = 1,659 px² = **0.73%**; a compact magenta Call would add 5,676 px² and reach 3.24%. Map plate full width (335 × 335) last.
The map is an inline SVG, not a photo, drawn from OpenStreetMap data: north up, true proportions, 900 × 900 m, with the coast, harbour and railway in ink 1.25 px, main streets in stone-500 1.25 px and minor streets in stone-400 1 px (12 of them on desktop, 6 on mobile). No street names, buildings or businesses. The address is fictional, so the pin stands on open ground near the harbour, never on a building (Goran, 24 Dec, J15). The credit `visit.mapCredit` follows the caption, with "OpenStreetMap" linked to its copyright page.

### 4.12 Footer (PRD §6 item 12)

**Desktop.** Marble watermark. Three columns: (1) the logo badge, `public/brand/logo.svg`, at 156 × 156 px (DS §2, §12; its `alt` is `studio.name`): the hero bottle with its leaning cap, brush and one drop, the signature under it, a small lotus between two rules, and a blush ring (PRD §10, J21). 156 px is the chosen size; up to 164 px stays under 1,200 px²; (2) address and phone link; (3) links: Design system, Case study, Goran's portfolio, Back to top (to `#top`, on `body`). Under them, full width, a hairline and the concept note (Small, stone-500 on marble 5.64:1), then the copyright line.
**Mobile.** One column in the same order, the badge at the same 156 × 156 px; extra bottom padding comes from the bottom-bar padding on `body` (`padding-bottom: var(--bottombar-h)`, DS §5.1), not on `main`, so the bar never covers the last footer line.
Magenta at 375, DS §2 basis (area above the bar): four links in Small with underlines (measured 452.7 + 340.1 + 494.8 + 344.0 px²), phone link 444.2, logo badge ≤ 1,200 (allowance; measured at 156 px: 1,079.0 geometric upper bound, 1,033.4 occlusion-aware), Lottie ≤ 700 = about 3,976 px², **1.76%**.

### 4.13 Mobile bottom bar (DS §7.17, F1.3)

Below 768 only. Three cells: **Call** (Phone icon, magenta cell, `tel:`, accessible name "Call Nails Studio"), **Prices** (PolishBottle icon, to `#prices`), **Hours** (Clock icon, to `#visit`). `nav` landmark with its own label (§5.8).

### 4.14 404 (F9.1)

Header, footer (with the concept note) and bottom bar as on the home page, except that the logo links to `/` (`header.logoLabelAway`, J16) and section links lead to `/#id`. Content on porcelain:
- **Desktop:** columns 1 to 4 the PolishBottle icon at 96 px, drawn tipped on its side with one drop (the icon's drip micro-motion runs once on load); columns 5 to 11: Meta "Page not found", H1, Body, then the two buttons in a row: secondary "Back to the home page", primary "Call to book" with icon.
- **Mobile:** icon 64 px, then the text and the two buttons, one under the other, left aligned and as wide as their labels (J18); the primary Call is compact without icon (DS §2, P2).

### 4.15 `/styleguide` (F11.1 to F11.3, structure only)

`noindex`, linked only from the footer. Header without section anchors (logo links home, Call stays). One column of plates, each a `<section>` with an H2 and the live component or token read from `globals.css` and `content/shades.ts` (no hex typed on the page):
1. Intro (H1, intro)
2. Colour: light palette, plum palette (niche and lightbox), semantic roles, with the contrast ratio of each text pair from DS §10
3. Polish palette: the ten swatches with name, hex, metalness, roughness, and the per-finish values
4. Typography: every style in DS §4.3 with a real sample from §5 (Display = hero headline, H1 = 404 headline, H2 = Prices heading, H3 = "Shellac Manicure", Lead = hero lead, Body = studio paragraph 2, Title = first FAQ question, Price = `{price:nails.shellac-manicure}`, Small = hand-treatment note, Button = "Call to book", Nav = "Shade studio", Caption = "Teal cat-eye, almond", Eyebrow = "Prices", Meta = `{time:nails.shellac-manicure}`)
5. Spacing, grid and radii
6. Shadows and the marble watermark
7. Buttons: primary, secondary and icon on light, icon on plum, in default, hover, focus, pressed and disabled
8. Links, tabs, price row (fixed and range), bundle toggle, status label (open and closed), tag
9. Swatch, shape buttons, finish picker (on a blush-200 plate)
10. Accordion
11. Icons: every icon in AGENTS "SVG icons" (nineteen after T3.3b, plus the tipped PolishBottle) at 20, 24, 32 and 48 px, each with a "Replay" button that re-runs its draw-on
12. Motion tokens

### 4.16 `/case-study` (F14.1 to F14.3)

Same header and footer. A long-read page: H1 and intro in columns 1 to 8, then a meta row (Role, Stack, Year) in Meta. Sections in F14.1 order, each with an H2 in columns 1 to 4 and text in 5 to 12 (the menu margin again, on purpose: the case study is a menu of decisions). Images: desktop and mobile screenshots of the finished site (Goran's own, T5.5). The results section is a table of measured numbers, each with its date, from `content/case-study.ts` (F14.2). Copy and placeholders in §5.10.

---

## 5. Copy deck (verbatim, by future file)

Rules: British and Irish spelling, `€25` price format, 24-hour times with a colon, en dash only in ranges ("€1–5", "10:00–18:00"), middle dot "·" only in meta and summary patterns.

### 5.1 `content/studio.ts`

| Key | Value | Notes |
|---|---|---|
| `studio.name` | Nails Studio | PRD §2 |
| `studio.town` | Balbriggan | PRD §2 |
| `studio.addressLines` | Unit 5, Hosiery Yard / Balbriggan, Co. Dublin | Decided (PRD §2). No Eircode, ever |
| `studio.phoneDisplay` | 089 011 0418 | Decided (PRD §2), ComReg drama range |
| `studio.phoneE164` | +353890110418 | `tel:` target (F2.1) |
| `studio.hours` | Monday to Wednesday 10:00–18:00 · Thursday and Friday 10:00–19:00 · Saturday 10:00–18:00 · Sunday closed | Data from PRD §2; labels in §5.8 |
| `studio.portfolioUrl` | `TODO(link)` | Goran will supply it later |

### 5.2 `content/prices.ts` (PRD §2.1, quoted, not changed)

Tab labels and the order of rows are fixed. Ids are the token keys from §2.

**Nails** (tab label "Nails"; PRD table "Hands")
Note, `prices.nails.note`: "Every hand treatment includes a hot towel and hand cream."

| Id | Name | Price | Time |
|---|---|---|---|
| `nails.file-polish` | File & Polish | €20 | 20 min |
| `nails.manicure` | Manicure | €25 | 30 min |
| `nails.shellac-manicure` | Shellac Manicure | €32 | 45 min |
| `nails.shellac-polish` | Shellac Polish (no manicure) | €26 | 30 min |
| `nails.biab-full-set` | BIAB Full Set | €43 | 60 min |
| `nails.biab-french-tip` | BIAB with French Tip | €45 | 75 min |
| `nails.acrylic-refill-normal` | Acrylic Refill, Normal Colour | €40 | 60 min |
| `nails.acrylic-refill-shellac` | Acrylic Refill, Shellac | €45 | 75 min |
| `nails.acrylic-full-set-normal` | Acrylic Full Set, Normal Colour | €45 | 75 min |
| `nails.acrylic-full-set-shellac` | Acrylic Full Set, Shellac | €53 | 90 min |
| `nails.french-tip-full-set` | French Tip Full Set | €55 | 90 min |
| `nails.ombre-full-set` | Ombre Full Set | €55 | 90 min |
| `nails.ombre-refill` | Ombre Refill | €45 | 75 min |
| `nails.overlay` | Overlay | €45 | 60 min |
| `nails.nail-art` | Nail Art | €1–5 per finger | +5 min |
| `nails.removal` | Gel / Acrylic Removal | €15 | 20 min |
| `nails.addon-french-tips` | Add-on: French Tips | €5 | +10 min |

**Feet**

| Id | Name | Price | Time |
|---|---|---|---|
| `feet.file-polish` | File & Polish | €15 | 20 min |
| `feet.mini-pedicure` | Mini Pedicure | €26 | 30 min |
| `feet.mini-pedicure-shellac` | Mini Pedicure with Shellac | €35 | 45 min |
| `feet.spa-pedicure` | Spa Pedicure | €40 | 50 min |
| `feet.spa-pedicure-colour` | Spa Pedicure with Normal Colour | €45 | 60 min |
| `feet.deluxe-spa-pedicure-shellac` | Deluxe Hot Towel Spa Pedicure with Shellac | €50 | 75 min |
| `feet.mens-deluxe-spa-pedicure` | Men's Deluxe Spa Pedicure | €50 | 60 min |
| `feet.addon-french-tips` | Add-on: French Tips | €5 | +10 min |

**Lashes** (PRD table "Eyelash Extensions")

| Id | Name | Price | Time |
|---|---|---|---|
| `lashes.classic` | Classic Lashes | €50 | 90 min |
| `lashes.volume-6d` | Volume Lashes (6D) | €55 | 105 min |
| `lashes.russian-10d` | Russian Volume (10D) | €60 | 120 min |
| `lashes.russian-14d` | Russian Volume (14D) | €70 | 120 min |
| `lashes.mega-20d` | Mega Volume (20D) | €80 | 150 min |

**Waxing** (PRD table "Waxing & Tinting")

| Id | Name | Price | Time |
|---|---|---|---|
| `waxing.eyebrow-wax` | Eyebrow Wax | €10 | 15 min |
| `waxing.lip-wax` | Lip Wax | €10 | 10 min |
| `waxing.chin-wax` | Chin Wax | €10 | 10 min |
| `waxing.underarm-wax` | Underarm Wax | €20 | 15 min |
| `waxing.half-leg-wax` | Half Leg Wax | €30 | 30 min |
| `waxing.full-leg-wax` | Full Leg Wax | €50 | 45 min |
| `waxing.eyebrow-tint` | Eyebrow Tint | €10 | 15 min |
| `waxing.eyelash-tint` | Eyelash Tint | €15 | 20 min |

Prices are stored as numbers and the Nail Art range as `{ min: 1, max: 5, unit: "per finger" }` (DS §7.7); the € column above is how the formatter renders them.

### 5.3 `content/offers.ts` (PRD §2.1, F4)

| Id | Rule | Value |
|---|---|---|
| `nails-feet` | Nails + Feet | 10 |
| `nails-lashes` | Nails + Lashes | 10 |
| `all-three` | Nails + Feet + Lashes | 15 |

Result copy for all eight selections (F4.1 to F4.4). The numeral shows `{value}%`; the line sits under it. Hint states show no numeral (F4.3: never "0%").

| Selection | Numeral | Key and text |
|---|---|---|
| none | none | `offers.hint.none`: Pick two or more to see your discount. |
| Nails | none | `offers.hint.nails`: Add feet for {offer:nails-feet}% off, or lashes for {offer:nails-lashes}% off. |
| Feet | none | `offers.hint.feet`: Add nails for {offer:nails-feet}% off. |
| Lashes | none | `offers.hint.lashes`: Add nails for {offer:nails-lashes}% off. |
| Feet + Lashes | none | `offers.hint.feetLashes`: Feet and lashes have no bundle on their own. Add nails for {offer:all-three}% off all three. |
| Nails + Feet | {offer:nails-feet}% | `offers.result.nailsFeet`: off nails and feet. Add lashes for {offer:all-three}% off all three. |
| Nails + Lashes | {offer:nails-lashes}% | `offers.result.nailsLashes`: off nails and lashes. Add feet for {offer:all-three}% off all three. |
| All three | {offer:all-three}% | `offers.result.allThree`: off nails, feet and lashes. |

Screen readers hear the numeral and line as one sentence, for example "10% off nails and feet. Add lashes for 15% off all three."

### 5.4 `content/shades.ts` (labels only; values are DS §3.2 and §3.3)

| Key | Text |
|---|---|
| shade names, No. 01 to 10 | Blush nude · Magenta · Cherry · Teal cat-eye · Midnight black · Chrome silver · Neon pink · Peach ombre · Lilac French · Sky French |
| `shades.number` | No. {nn} (for example "No. 04"; `aria-hidden`) |
| shape labels | Almond · Coffin · Square |
| finish labels | Gloss · Chrome · Cat-eye · French |
| `shades.default` | magenta · almond · gloss, shown as "Magenta · Almond · Gloss" |

### 5.5 `content/faq.ts` (F13; 8 questions)

| Key | Question | Answer |
|---|---|---|
| `faq.biab-gel-acrylic` | BIAB, gel or acrylic: which is right for me? | BIAB is a builder gel brushed over your own nails, so it suits short or soft nails you want to grow. A BIAB Full Set is {price:nails.biab-full-set} and takes {time:nails.biab-full-set}. Shellac is a thin gel colour on your natural nail, from {price:nails.shellac-polish}. Acrylic adds length and a sharper shape like coffin or square, from {price:nails.acrylic-full-set-normal} for a full set. Not sure? Describe your nails when you ring and we'll suggest one. |
| `faq.manicure-lasts` | How long does a manicure last? | Regular polish usually looks fresh for about a week. Shellac and BIAB usually last two to three weeks, depending on how hard your hands work. A drop of cuticle oil each evening helps either way. |
| `faq.remove-gel` | How do I remove gel at home without damage? | Never peel or pick it off, because the gel lifts a layer of your nail with it. File the shine off the top coat, soak a cotton pad in acetone for each nail, wrap it in foil and wait 10 to 15 minutes. The gel should then lift with a gentle push from an orange stick; if it doesn't, soak again rather than scrape. Finish with hand cream. Or leave it to us: Gel / Acrylic Removal is {price:nails.removal} and takes {time:nails.removal}. |
| `faq.lash-care` | How should I care for lash extensions? | Keep them dry for the first 24 hours. After that, wash them daily with water and an oil-free cleanser, then brush them through with a clean spoolie. Skip oil-based make-up remover and mascara, and try not to sleep face down. Don't pull at loose lashes; they shed along with your natural ones. |
| `faq.book` | Do I need to book? | Yes, please ring first. Every appointment is booked by phone so your treatment gets its full time, from {time:waxing.lip-wax} for a lip wax to {time:lashes.mega-20d} for Mega Volume lashes. |
| `faq.mens-pedicure` | Do you do men's pedicures? | Yes. The Men's Deluxe Spa Pedicure is {price:feet.mens-deluxe-spa-pedicure} and takes {time:feet.mens-deluxe-spa-pedicure}. Every other pedicure on the Feet menu is open to everyone too, from a {price:feet.file-polish} file and polish. |
| `faq.lash-time` | How long will my lash appointment take? | Classic Lashes take {time:lashes.classic}, Volume Lashes (6D) {time:lashes.volume-6d}, either Russian Volume set {time:lashes.russian-10d}, and Mega Volume (20D) {time:lashes.mega-20d}. You lie back with your eyes closed the whole time, so there's no need to bring anything to read. |
| `faq.bundle` | When does the bundle discount apply? | Book nails with feet for {offer:nails-feet}% off, nails with lashes for {offer:nails-lashes}% off, or all three for {offer:all-three}% off. Feet and lashes together have no discount on their own. Mention the bundle when you ring; the discount comes off in the salon when you pay. |

Note: `faq.lash-time` uses the 10D token for "either Russian Volume set" because PRD §2.1 gives both 10D and 14D as 120 min. If those times ever differ, this sentence must name both (recorded in §8).

### 5.6 `content/testimonials.ts` (fictional sample reviews, PRD §6 item 10)

| Key | Quote | Name | Service |
|---|---|---|---|
| `reviews.featured` | I came in with bitten nails a week before my sister's wedding. The French tip was still perfect in every photo. | Aoife M. | BIAB with French Tip |
| `reviews.lashes` | Lying back with my eyes shut for the whole appointment. I nearly fell asleep, and I haven't touched a mascara wand since. | Niamh D. | Russian Volume (10D) |
| `reviews.feet` | My wife booked it for my birthday as a joke. I've rung to book the next one myself. | Declan R. | Men's Deluxe Spa Pedicure |
| `reviews.brows` | Brow wax and tint on my lunch break, and back at my desk with time to spare. | Siobhán K. | Eyebrow Wax and Eyebrow Tint |

Quotes are stored without quote marks; the component adds the hanging mark. No quote states a duration as a number; the brows quote implies about half an hour, which matches Eyebrow Wax 15 min + Eyebrow Tint 15 min (PRD §2.1).

### 5.7 `content/gallery.ts`

| Id | Caption | Alt text |
|---|---|---|
| G1 | Teal gloss with a pink accent, coffin | Coffin nails in glossy teal with a fine glitter fade at the tips, one nail pink with a painted teal leaf and one with pale silver flecks. |
| G2 | Silver glitter and gloss black, almond | Almond nails alternating glossy black and silver glitter, on two hands folded over pale linen. |
| G3 | Red French and cherry gloss, almond | Almond nails on a sheer nude base, two with thin red French tips and two in glossy cherry red, the hand resting in folds of gold satin. |
| G4 | Cobalt French, short round | Short rounded nails on a sheer nude base with bright cobalt blue French tips, on two hands resting side by side. |
| G5 | Lilac gloss, short oval | Short oval nails in glossy lilac, the hand curled over the cuff of a pale blue cable-knit sleeve. |
| G6 | Pink and milky white ombre, square | Square nails fading from soft pink to milky white at the tips, fine white and gold leaves painted on one hand. |
| G7 | Leopard print and gloss black, long almond | Almond nails in glossy black, two of them with dark leopard print on a nude base. |
| G8 | Magenta, pink and nude, almond | Almond nails on a hand laid flat on white, glossy magenta on the middle finger, shimmering orchid and pink either side, pale nude on the thumb and little finger. |

Captions name what is shown (style, shape); they do not claim a client or a date. Final alt text is checked against the actual photo in T3.1 and edited there if the photo differs.

### 5.8 `content/copy.ts`

**Meta and global**

| Key | Text |
|---|---|
| `meta.title` | Nails Studio, Balbriggan · Nails, lashes and waxing |
| `meta.description` | Concept site for a fictional nail, lash and waxing studio in Balbriggan, Co. Dublin. Prices with times, opening hours and a shade studio to try a colour. |
| `meta.ogAlt` | A magenta nail polish bottle with a blush-pink cap on pink marble, next to the words "Pick a colour, then ring us". |
| `meta.titleStyleguide` | Design system · Nails Studio |
| `meta.titleCaseStudy` | Case study · Nails Studio |
| `meta.title404` | Page not found · Nails Studio |
| `global.skipLink` | Skip to content |
| `global.call` | Call |
| `global.callToBook` | Call to book |

**Header**

| Key | Text |
|---|---|
| `header.logoLabel` | Nails Studio, back to top |
| `header.logoLabelAway` | Nails Studio, home |
| `header.navLabel` | Sections |
| `header.nav` | Services · Prices · Offers · Shade studio · Visit |
| `header.call` | Call (accessible name "Call Nails Studio": a visually hidden " Nails Studio" follows the word) |

**Hero**

| Key | Text |
|---|---|
| `hero.headline` | Pick a *colour*, then ring us. Stored as `{ lines: ["Pick a colour,", "then ring us"], italic: "colour" }`, no full stop |
| `hero.lead` | Nails, feet, lashes and waxing in Balbriggan. Every hand treatment gets a hot towel and hand cream. |
| `hero.call` | Call to book |
| `hero.seePrices` | See prices |
| `hero.posterAlt` | A magenta nail polish bottle with a blush-pink cap on pink marble, the brush resting across the open neck with a drop about to fall. |
| `hero.pause` | Pause background video |
| `hero.play` | Play background video |

**Services, 01**

| Key | Text |
|---|---|
| `services.eyebrow` | Services |
| `services.heading` | Hands, feet, lashes and *wax* |
| `services.intro` | Four menus, all booked by phone. Choose one to see every price and minute. |
| `services.nails.name` | Nails |
| `services.nails.line` | Shellac, BIAB, acrylic and ombre sets, plus nail art and removals. |
| `services.feet.name` | Feet |
| `services.feet.line` | Mini and spa pedicures, Shellac on toes and a men's deluxe spa pedicure. |
| `services.lashes.name` | Lashes |
| `services.lashes.line` | Classic sets through to Mega Volume (20D) extensions. |
| `services.waxing.name` | Waxing |
| `services.waxing.line` | Brows, lip, chin, underarms and legs, plus brow and lash tints. |
| `services.meta` | From {price:fromItem} · {time:shortestItem} to {time:longestItem}. `fromItem`, `shortestItem` and `longestItem` are derived ids: the selector functions in `lib/fill.ts` pick, from the category's standalone items (time without "+"), the lowest price and the shortest and longest time (§4.3), and their ids replace the roles before `fill` runs. Never typed. Today: Nails From €15 · 20 min to 90 min; Feet From €15 · 20 min to 75 min; Lashes From €50 · 90 min to 150 min; Waxing From €10 · 10 min to 45 min. The "·" is `aria-hidden` with a visually hidden comma (§2 item 5) |
| `services.number` | No. {nn} (`{nn}` is the row's two-digit position, 01 to 04, in Services order: Nails, Feet, Lashes, Waxing; shown from 768 px only, hidden below 768; `aria-hidden`, like the section number; PRD §10, 20 Dec, G3) |
| `services.rowSuffix` | prices (visually hidden; with the name it gives the link's accessible name, "Nails prices", via `aria-labelledby`; description and meta are its `aria-describedby`) |

**Prices, 02**

| Key | Text |
|---|---|
| `prices.eyebrow` | Prices |
| `prices.heading` | Every price, every *minute* |
| `prices.intro` | Each time is a typical appointment, so you know how long to plan for. |
| `prices.tabsLabel` | Price list |
| `prices.tabs` | Nails · Feet · Lashes · Waxing |
| `prices.nails.note` | Every hand treatment includes a hot towel and hand cream. |

**Offers, 03**

| Key | Text |
|---|---|
| `offers.eyebrow` | Offers |
| `offers.heading` | Build your *bundle* |
| `offers.intro` | Booking more than one thing? Pick what you're having and see what comes off. |
| `offers.groupLabel` | What are you booking? |
| `offers.toggles` | Nails · Feet · Lashes |
| `offers.note` | Mention it when you ring. The discount comes off in the salon when you pay. |
| `offers.call` | Call to book |
| results and hints | §5.3 |

**Gallery, 04**

| Key | Text |
|---|---|
| `gallery.eyebrow` | Gallery |
| `gallery.heading` | Glitter, leopard and *French* |
| `gallery.intro` | Long almond to short round, close up. Open any photo to see it larger. |
| `lightbox.label` | Photo viewer |
| `lightbox.close` | Close photo viewer |
| `lightbox.previous` | Previous photo |
| `lightbox.next` | Next photo |
| `lightbox.counter` | {n} of {total} |

**Shade studio, 05**

| Key | Text |
|---|---|
| `shadeStudio.eyebrow` | Shade studio |
| `shadeStudio.heading` | Try it on the *hand* first |
| `shadeStudio.intro` | Pick a shade, a shape and a finish. The hand and the bottle change together, and the page address keeps your look so you can send it to a friend. |
| `shadeStudio.groupShade` | Shade |
| `shadeStudio.groupShape` | Shape |
| `shadeStudio.groupFinish` | Finish |
| `shadeStudio.dragHint` | Drag to turn the bottle |
| `shadeStudio.summaryLabel` | Your look |
| `shadeStudio.summary` | {shade} · {shape} · {finish} (each "·" is `aria-hidden` with a visually hidden comma, so it is read "Teal cat-eye, Almond, Gloss") |
| `shadeStudio.call` | Call to book this look |
| `shadeStudio.note` | Colours on screen are a guide, so mention the look when you ring. |
| `shadeStudio.bottleAlt` | Nail polish bottle filled with {shade} (static fallback image only; the canvas and the SVG hand are `aria-hidden`) |

**The studio, 06**

| Key | Text |
|---|---|
| `studio.eyebrow` | The studio |
| `studio.heading` | Hot towel, hand cream, no *rush* |
| `studio.p1` | Every hand treatment on the menu includes a hot towel and hand cream, from a {price:nails.file-polish} file and polish to a full ombre set. |
| `studio.p2` | Appointments are booked by the minute, so a Shellac Manicure gets its full {time:nails.shellac-manicure} and nobody files your nails with one eye on the clock. |
| `studio.p3` | Bring a photo, a colour you saw on a friend in Skerries, or no idea at all. Shape and finish get sorted before any polish goes on. |
| `studio.imageCaption` | Brushes, files and cuticle oil at the nail desk |
| `studio.imageAlt` | A white nail desk with a pot of small white flowers, a cup of nail art brushes and files, and a round bottle of cuticle oil with dried petals, blush chairs soft in the background. |

**FAQ, 07**

| Key | Text |
|---|---|
| `faq.eyebrow` | FAQ and aftercare |
| `faq.heading` | Before and after the *chair* |
| `faq.intro` | Straight answers to what people ask at the desk, from choosing a set to looking after it. |
| `faq.more` | Something else? Ring {phone}. ({phone} is the `tel:` link) |
| questions and answers | §5.5 |

**Reviews, 08**

| Key | Text |
|---|---|
| `reviews.eyebrow` | Reviews |
| `reviews.heading` | Heard at the front *desk* |
| `reviews.disclosure` | Sample reviews written for this concept site. |
| `reviews.rowLabel` | More reviews (label of the mobile swipe row) |
| quotes | §5.6 |

**Visit, 09 (F6)**

| Key | Text |
|---|---|
| `visit.eyebrow` | Visit |
| `visit.heading` | Find us in *Balbriggan* |
| `visit.status.open` | Open now · until {closeTime} (F6.1, for example "Open now · until 19:00" on a Thursday). The "·" is `aria-hidden` with a visually hidden comma (§2 item 5) |
| `visit.status.closed` | Closed · opens {day} {openTime} (F6.2). `{day}` is always the weekday name, even when the next opening is later today or tomorrow. Same dot pattern as above |
| `visit.status.dayNames` | Monday · Tuesday · Wednesday · Thursday · Friday · Saturday (Sunday never opens) |
| `visit.hoursLabel` | Opening hours |
| `visit.hours.monWed` | Monday to Wednesday |
| `visit.hours.thuFri` | Thursday and Friday |
| `visit.hours.sat` | Saturday |
| `visit.hours.sun` | Sunday |
| `visit.hours.closed` | Closed |
| `visit.addressLabel` | Address |
| `visit.phoneLabel` | Phone |
| `visit.note` | Booking is by phone only. |
| `visit.call` | Call to book |
| `visit.mapLabel` | Map of Balbriggan showing the coast, the harbour, the railway line and the Nails Studio pin. |
| `visit.mapNames` | Balbriggan · Irish Sea · Harbour · Railway · Nails Studio |
| `visit.mapCaption` | Map drawn for this concept. The address is fictional. |
| `visit.mapCredit` | Map data © OpenStreetMap contributors. ("OpenStreetMap" links to https://www.openstreetmap.org/copyright) |

Status rules for `lib/hours.ts` (F6, Europe/Dublin): open from the opening time up to, but not including, the closing time; when closed, `{day}` is the weekday name of the next opening, always, exactly as in F6.2. The F6.4 test cases, with a Tuesday for the weekday times: Sunday 14:00 → "Closed · opens Monday 10:00"; Tuesday 09:59 → "Closed · opens Tuesday 10:00"; Tuesday 10:00 → "Open now · until 18:00"; Tuesday 17:59 → "Open now · until 18:00"; Tuesday 18:00 → "Closed · opens Wednesday 10:00"; Thursday 18:30 → "Open now · until 19:00". Also: Saturday 18:00 → "Closed · opens Monday 10:00".

**Footer**

| Key | Text |
|---|---|
| `footer.linksLabel` | Site links |
| `footer.designSystem` | Design system |
| `footer.caseStudy` | Case study |
| `footer.portfolio` | Goran's portfolio (`TODO(link)`) |
| `footer.backToTop` | Back to top |
| `footer.note` | Nails Studio is a fictional brand. Concept site designed and built by Goran as a portfolio project. Names, address, phone numbers and reviews are illustrative. (PRD §6 item 12, verbatim) |
| `footer.copyright` | © {year} Stokon (decided by Goran, PRD §10; `{year}` filled in at build time) |

**Mobile bottom bar**

| Key | Text |
|---|---|
| `bottomBar.label` | Quick actions |
| `bottomBar.call` | Call (accessible name "Call Nails Studio": a visually hidden " Nails Studio" follows the word, as in the header) |
| `bottomBar.prices` | Prices |
| `bottomBar.hours` | Hours |

**404**

| Key | Text |
|---|---|
| `notFound.meta` | Page not found |
| `notFound.heading` | This page has *chipped* |
| `notFound.body` | The link is old or mistyped. Prices, opening hours and the phone number are all on the home page. |
| `notFound.home` | Back to the home page |
| `notFound.call` | Call to book |

**/styleguide**

| Key | Text |
|---|---|
| `styleguide.eyebrow` | Design system |
| `styleguide.heading` | Tokens, type and *swatches* |
| `styleguide.intro` | Every colour, size and component on the Nails Studio site, read straight from the code. No value on this page is typed by hand. |
| `styleguide.sections` | Colour · Polish palette · Typography · Spacing and grid · Shadows and marble · Buttons · Links, tabs and rows · Shade studio controls · Accordion · Icons · Motion |
| `styleguide.replay` | Replay |
| `styleguide.contrast` | {ratio}:1 on {background} |

### 5.9 Content shared with schema

`FAQPage` JSON-LD uses §5.5 with tokens resolved. `NailSalon` uses `studio.*`; the address carries no postal code because the address is fictional (no Eircode).

### 5.10 `content/case-study.ts` (F14.1 order; every number is a placeholder until T5.4)

Written in Goran's first person. `{cs.*}` values are measured in T5.4 and stored with their date (F14.2).

| Key | Text |
|---|---|
| `cs.eyebrow` | Case study |
| `cs.heading` | A salon site built around the *phone* |
| `cs.intro` | Nails Studio is a fictional nail, lash and waxing studio in Balbriggan, Co. Dublin. I designed and built its one-page site to answer three questions fast, on a phone: what does it cost, how long does it take, and when can I ring. |
| `cs.meta.role` | Role: design and build |
| `cs.meta.stack` | Stack: Next.js static export, Tailwind CSS, Three.js, Lottie |
| `cs.meta.year` | Year: {cs.year} |
| `cs.brief.heading` | The brief |
| `cs.brief.body` | Visitors arrive from Google Maps or Instagram, almost always on a phone. They want the price, the minutes and the hours, then they call. There is no online booking, so every part of the page leads to one action: a phone call. |
| `cs.constraints.heading` | Constraints |
| `cs.constraints.body` | No server, no backend and no cookies: the whole site is static files. The name, address, phone number and reviews are invented. The services and prices are modelled on a real local menu, and the times are typical estimates. Accessibility had to meet WCAG 2.2 AA, and the Lighthouse targets were set before any code was written. |
| `cs.research.heading` | Research and references |
| `cs.research.body` | Three layouts from the Lanotte salon theme gave me patterns, not looks: small eyebrow labels, a price list with dot leaders, a masonry gallery and a video hero. Six reference photos set the shapes and finishes (almond, coffin, chrome, cat-eye, French, ombre). They were used for style only and are not published. |
| `cs.direction.heading` | Design direction |
| `cs.direction.body` | Two directions went to review. Menu Card treats the page like the printed price menu on a front desk; Almond frames everything in nail shapes. Menu Card won, because it gives the video, the scroll line and the 3D bottle a calm page to stand out on, and it puts the minutes next to every price. |
| `cs.decisions.heading` | Key decisions |
| `cs.decisions.stack` | Stack. A Next.js static export with Server Components by default; only the interactive parts run in the browser. |
| `cs.decisions.video` | Video hero, real 3D later. The hero is a short AI-generated video loop over a poster image, so the first thing to load is a picture. Real-time 3D lives only in Shade studio and downloads when that section comes near. |
| `cs.decisions.shadeStudio` | Shade studio. One state drives the hand, the bottle and the summary line, and the look is kept in the page address so it can be shared. Dark polishes disappear on plum and pale ones on blush, so the bottle stands in a dark niche with a light edge, and every nail and swatch has a dark outline. |
| `cs.results.heading` | Accessibility and performance |
| `cs.results.intro` | Measured on {cs.measuredOn} with {cs.measuredWith}, on the live site. |
| `cs.results.rows` | Lighthouse mobile, Performance: {cs.lh.performance} · Accessibility: {cs.lh.accessibility} · Best Practices: {cs.lh.bestPractices} · SEO: {cs.lh.seo} · Largest Contentful Paint: {cs.lcp} s · Cumulative Layout Shift: {cs.cls} · Initial JavaScript: {cs.jsInitial} KB gzip · 3D chunk: {cs.js3d} KB gzip · Lottie file: {cs.lottieKb} KB · Hero video: {cs.videoDesktopMb} MB desktop, {cs.videoMobileMb} MB mobile · Axe violations: {cs.axeViolations} |
| `cs.next.heading` | What I would do next |
| `cs.next.body` | If the studio were real, the first job would be photographing its own work to replace the licensed and generated gallery. Next, an Irish-language version of the menu. Online booking would come last, and only if the phone stopped keeping up. |

Builder note, not copy: T5.5 may add one sentence to `cs.next.body` drawn from the measured results; any number in it comes from `content/case-study.ts` (F14.2).

---

## 6. Image plan

Sources allowed: Goran's own, Unsplash or Pexels (licence allows commercial use), or AI-generated (N6). Never Google Images, never a real salon's photos, never `assets-src/reference-only/`. Specific photos are picked in T3.1, not here. `pnpm images` outputs 480 / 768 / 1200 / 1920 px AVIF and WebP and strips EXIF and GPS (Tech §7).

| Slot | Ratio | Desktop size (1440) | Mobile size (375) | Subject | Style reference (look only) | Source type | Alt text |
|---|---|---|---|---|---|---|---|
| Hero poster and video | 16:9 / 9:16 | full bleed | 375 × 300 crop | Existing (T3.2) | n/a | AI (done) | `hero.posterAlt` |
| G1 | 4:5 | 384 × 480 | 335 × 419 | Teal gloss with a pink accent, coffin | `nails-02.jpg` | Pexels 34971922 (T3.1, Z1, `image-credits.md`) | §5.7 |
| G2 | 3:2 | 384 × 256 | 159.5 × 199 (4:5 crop) | Silver glitter and gloss black, almond | `nails-02.jpg` | Pexels 32334805 (T3.1, `image-credits.md`) | §5.7 |
| G3 | 3:2 | 384 × 256 | 159.5 × 199 (4:5 crop) | Red French and cherry gloss, almond | `nails-01.jpg` | Pexels 15491629 (T3.1, Z1, `image-credits.md`) | §5.7 |
| G4 | 3:2 | 384 × 256 | 335 × 419 (4:5 crop) | Cobalt French, short round | `nails-04.jpg` | Pexels 12653044 (T3.1, Z1, `image-credits.md`) | §5.7 |
| G5 | 4:5 | 384 × 480 | 159.5 × 199 | Lilac gloss, short oval | `nails-05.jpg` | Pexels 14753641 (T3.1, Z1, `image-credits.md`) | §5.7 |
| G6 | 3:2 | 384 × 256 | 159.5 × 199 (4:5 crop) | Pink and milky white ombre, square | `nails-06.jpg` | Pexels 17471377 (T3.1, `image-credits.md`) | §5.7 |
| G7 | 4:5 | 384 × 480 | 159.5 × 199 | Leopard print and gloss black, long almond | `nails-03.jpg` | Pexels 34835300 (T3.1, `image-credits.md`) | §5.7 |
| G8 | 4:5 | 384 × 480 | 159.5 × 199 | Magenta, pink and nude, almond; nails only, no bottle | hero bottle and footer badge | Pexels 7482217 (T3.1, Z1, `image-credits.md`); crop above the wrist tattoo | §5.7 |
| The studio plate | 4:5 desktop, 3:2 mobile (art-directed) | 588 × 735 | 335 × 223 | Nail desk, no people: white desk, a pot of small white flowers, a cup of nail art brushes and files, a bottle of cuticle oil, blush chairs soft behind | `docs/ai-prompts.md` §D "The studio" (mood only) | Pexels 7755452 (T3.1, Z1, `image-credits.md`); new `studio.imageCaption` and `studio.imageAlt` approved by Goran, 22 Dec | `studio.imageAlt` |
| Marble watermark | one non-repeating mask per surface (`mask-size: cover`), not a tile | ≤ 30 KB AVIF | same file | Greyscale vein mask, veins light, stone black, no alpha; a luminance mask, so every use sets `mask-mode: luminance` (DS §6, Z4) | `docs/ai-prompts.md` §D marble | Pexels 4709531 (T3.1, `image-credits.md`); stock, own or AI allowed | decorative, CSS only, no alt |
| 3D fallback | 4:5 | 320 × 400 | 136 × 170 | The bottle in the niche, one per shade (DS §3.4) | `hero-desktop-poster.jpg` | Rendered from our own scene in T4.4 | `shadeStudio.bottleAlt` |
| Visit map | 1:1 | 588 × 588 | 335 × 335 | Inline SVG drawing (§4.11) | none | Drawn by us from OpenStreetMap data (ODbL) | `visit.mapLabel` |
| OG image (T5.2) | 1200 × 630 | n/a | n/a | Hero poster crop with the headline set in Bodoni | `hero-desktop-poster.jpg` | Built from our own AI poster by `pnpm og`, saved as `public/og.jpg` | `meta.ogAlt` |
| Case-study screenshots (T5.5) | 16:10 and 9:19.5 | 792 wide | 335 wide | Screenshots of the live site | n/a | Goran's own | written in T5.5 |

Art direction for gallery photos: hands only, no faces, no visible brand names on bottles or tools, no salon signage, plain or blush backgrounds; nails sharp, background soft. Each mobile crop is a separate art-directed source when the subject would be cut (G2, G3, G4, G6). AI-generated hands must be checked for finger count, joints and nail alignment before use, and rejected if any look wrong.

**`docs/image-credits.md` entry for every slot that ships** (T3.1 adds them): file path in `public/`, source (Unsplash, Pexels, or "AI generated: tool name"), source URL (photo page, not the CDN file), author name and profile URL (for AI: "Goran" and the prompt reference in `docs/ai-prompts.md`), licence ("Unsplash Licence", "Pexels Licence", or the AI tool's terms for portfolio use), date downloaded or generated, and any edits (crop, colour). Rendered fallbacks and the SVG map are listed as "own work".

---

## 7. Motion plan

Motion is built last (Phase 4). Tokens from DS §8.2. Only `transform`, `opacity` and `stroke-dashoffset` move (plus colour where DS §7 says so). No bounce, no parallax. "Reveal" = fade plus 12 px rise, `--duration-reveal` 600 ms, `--ease-out`, once, when 20% of the element is in view, 80 ms `--stagger` within a group.

### 7.1 Per section

| Section | What moves | Trigger | Duration and easing | Reduced motion |
|---|---|---|---|---|
| Header | Shadow fades in (a pseudo-element's opacity); the current item's underline grows in place while the last one shrinks (a line that slides between items needs JS) | Scroll past 8 px; F1.2 scroll-spy | `--duration-hover` 200 ms; `--duration-slide` 300 ms `--ease-out` | Shadow appears instantly; underline jumps |
| Hero | Video fades in over the poster and pauses while the hero is off-screen (J20); See prices arrow slides 4 px; phone icon rocks on Call hover | first `playing`; hover or focus | `--duration-video` 600 ms `--ease-in-out`; 240 ms; `--duration-micro` 320 ms | No video at all (F12.3); text and buttons never animate in, so the LCP poster and headline are static |
| Services | Rows reveal; icons draw on; on hover: PolishBottle tilts and drips, Foot flexes, Lash blinks, Wax strip pulls; arrow slides 4 px; row fill | In view; hover, focus-visible, tap | Reveal 600 ms; draw `--duration-draw` 800 ms `--ease-pen`, 80 ms stagger; arrow slide 240 ms `--ease-out` (DS §7.4); icon micro 320 ms | Shown fully drawn and in place; no micro-motions, no arrow slide |
| Prices | Panel content fades in on tab change (T4.1); the tab underline slides only after launch (J20). Hooks: `data-tabs` (the `Tabs` root) and `data-tab-panel` (each panel); T2.3 ships a static underline per tab (DS §7.6, PRD §10, 21 Dec, K4) | Tab change | 300 ms `--ease-out`; 200 ms opacity | Underline jumps; panel swaps instantly |
| Offers | Tick draws into the box; underline appears; numeral or hint rises and fades in; Gift icon draws on, and on hover or focus of the secondary Call its lid lifts 3 px and tilts 6° (`transform`). All of it is T4.1: T2.4 ships no motion (tick, underline and result switch instantly) and leaves the hooks `data-bundle`, `data-bundle-toggle`, the tick `<path data-part="tick" pathLength="1">` kept in the DOM, `data-bundle-underline`, `data-bundle-result` with `data-state` set to `discount` or `hint`, `data-offers-note`, `data-offers-call`; T4.1 never remounts nodes inside the live region (DS §7.11, PRD §10, 21 Dec, S14) | Toggle; in view; hover, focus-visible, tap | Tick 300 ms `--ease-pen`; result 600 ms `--ease-out`; draw 800 ms; lid `--duration-micro` 320 ms `--ease-out` | Tick and result appear instantly; Gift fully drawn, lid still; `aria-live` unchanged |
| Gallery | Plates reveal; lightbox fades in; image cross-fades on next and previous; lightbox Close turns a quarter turn about its centre; previous and next Chevrons nudge 2 px in the direction they point | In view; open; arrow keys or swipe; Close and Chevrons on hover, focus-visible, tap | 600 ms reveal; 200 ms `--ease-in-out`; Close and Chevrons `--duration-micro` 320 ms `--ease-out`, `transform` only | No reveal; lightbox and image switch instantly; Close and Chevrons static, no turn or nudge |
| Shade studio | Swatch: nail fill, brush mask and 3D colour start in the same frame (DS §3.3); shape outlines cross-fade; swatch lifts 2 px on hover; shape outline redraws tip first on hover; Sparkle icon by "Your look" draws on; 3D bottle (§7.3). After launch (J20): the finish underline slides, the cat-eye band follows the pointer, and the Sparkle twinkles once each time the summary changes (scale 0.85 to 1 and a 15° turn, `transform` and `opacity`). The look-change motion is T4.1: T2.6 switches colour, shape, finish and underline instantly and leaves the hooks (DS §3.3, PRD §10, 24 Dec, J8); the 3D colour is T4.4 | Click or tap; pointer move; hover; in view; summary change | Fill 400 ms, mask 500 ms, lerp 400 ms (colour lands within 500 ms, F10.1); shape cross-fade 300 ms `--ease-in-out`; lift 200 ms; redraw 360 ms `--ease-pen`; Sparkle draw 800 ms, twinkle 320 ms `--ease-out` | Fill and 3D colour switch instantly, no mask; cat-eye band static at 40% from the tip; Sparkle fully drawn, no twinkle; static AVIF bottle (F10.5) |
| The studio | Text and plate reveal | In view | Reveal 600 ms | Static |
| FAQ | Plus turns into a cross | `<details>` toggle | 240 ms `--ease-out` | Instant |
| Reviews | Quotes reveal; Heart icon draws on, then gives one small beat on hover | In view; hover | 600 ms; micro 320 ms | Static |
| Visit | Clock, Pin and Phone draw on; clock hand turns 60° on hover; pin hops on hover; status label fades into its reserved 24 px | In view; hover; client hydration | 800 ms; 320 ms; 200 ms opacity | Static; label appears without fade (no CLS either way, F6.3) |
| Footer, 404, bottom bar | Bottom bar phone rocks on press; 404 bottle drips once | Press; load | 320 ms | None |

### 7.2 The signature: the pen line (F7)

- Frame = scroll progress (F7.1). The line is drawn by a small line-art brush head (stone-500) down the 72 px left lane on desktop and as a 1 px line at the right edge below 1024 px (DS §5.2, §8.3).
- At each section the line leaves a motif as it passes the section's number: Services drop, Prices lash, Offers heart, Gallery drop, The studio heart, FAQ lash, Reviews heart, Visit **drop**. The last drop lands beside Visit, answering the drop that falls in the hero video: the page starts and ends with polish landing.
- **Shade studio: the line runs past, with no motif and no clip** (P4; DS §8.3). On blush-200 it shows as in every other section (5.07:1). The plum niche lies inside the content box and the line in the lane or the margin outside it, so no magenta is ever drawn on plum. The niche and its canvas must never reach outside the content box.
- Loaded after first paint, `aria-hidden`, `pointer-events: none`, below header and bottom bar (DS §5.2). Reduced motion: the last frame, static (F7.3).
- Magenta at 375 mid-page: at most 700 px² (1 px × 547 px of line, plus eight 6 px motif dots); a T3.4 constraint in DS §12 (approved P3).

### 7.3 The second peak: the 3D bottle (Tech §6 as updated by Goran, 11 Dec)

- The canvas mounts when Shade studio is within 200 px of the viewport (F10.6) and pauses rendering (`frameloop="demand"`) when it leaves.
- **Auto-rotate runs for at most 5 s after the canvas first comes into view, then the bottle rests** and turns only when dragged (orbit, no zoom, no pan, limited polar angle). Because the automatic motion stops within 5 s, no pause control is needed (N3, WCAG 2.2.2). It does not restart on later visits to the section in the same page view.
- A swatch click lerps the polish colour over 400 ms, in the same frame as the hand's fill (DS §3.3).
- With `prefers-reduced-motion`, or without WebGL: no auto-rotate, no canvas; the static AVIF for the current shade shows in the niche (F10.5).
- Nothing else on the page moves while the bottle turns: the pen line moves only with the scroll and never reaches the niche (§7.2), and the section has no reveals once the stage is in view.

---

## 8. Decided (Goran, 11 Dec 2026, PRD §10)

| Item | Decision | Where it lives |
|---|---|---|
| Phone | **089 011 0418**, E.164 `+353890110418`, inside the ComReg drama range. **Primary source, verified by the orchestrator:** ComReg 15/136R4, *Numbering Conditions of Use and Application Process*, fifth version, 03/04/2024, page 65: "Please note: number range 089 011 0000 to 089 011 0999 is reserved for drama use"; page 63 lists code 020 as "Reserved for Drama purposes". Supporting secondary sources: [Wikipedia, Fictitious telephone number](https://en.wikipedia.org/wiki/Fictitious_telephone_number) (Ireland section, citing ComReg 15/136R3 for the mobile range and ComReg 08/04 for 020 91x), [Wikipedia, List of dialling codes in the Republic of Ireland](https://en.wikipedia.org/wiki/List_of_dialling_codes_in_the_Republic_of_Ireland) (020 91 drama row), and [spaw.co, fictional and test phone numbers](https://spaw.co/guides/fictional-and-test-phone-numbers) (quotes ComReg 15/136R4, Table 3). | PRD §2; `studio.phoneDisplay`, `studio.phoneE164` (§5.1) |
| Address | **Unit 5, Hosiery Yard, Balbriggan, Co. Dublin.** No Eircode, ever. Chosen over the PRD's first example, which sat close to real harbour-side commercial units | PRD §2; `studio.addressLines` (§5.1) |
| Copyright | **© {year} Stokon**, year filled in at build time | `footer.copyright` (§5.8) |
| Bundles | No same-visit condition; copy unchanged | §5.3, `faq.bundle` |
| Lanotte | May be named in the case study | `cs.research.body` (§5.10) |
| Shellac and BIAB | PRD service names kept | §5.2 |
| Portfolio URL | `TODO(link)`; Goran will supply it | `studio.portfolioUrl`, `footer.portfolio` |

Not a decision, kept for whoever edits the copy later: `faq.lash-time` uses the 10D token for "either Russian Volume set" because both are 120 min in PRD §2.1. If the times ever differ, that sentence must name both.

## 9. Spec changes from this brief: approved, applied

| No. | Change | Applied in |
|---|---|---|
| P1 | `fill(text, runtime?)` in `lib/fill.ts`: content tokens `{price:id}`, `{time:id}`, `{offer:id}`, `{phone}` from `content/`, runtime tokens from a passed map, derived ids from tested selectors applied first; unknown token throws | Tech §2, AGENTS structure (orchestrator) |
| P2 | No magenta button in the Offers band at any width; no magenta Call in Visit below 768 px; compact icon-free Call on the mobile 404 | DS v1.3 §2, §12 |
| P3 | The Lottie holds at most 700 px² of magenta at any scroll position below 768 px | DS v1.3 §12 (T3.4) |
| P4 | No magenta on plum. Since T2.6b the plum is only the bottle's niche, which the pen line never reaches, so no clip is needed | DS §2, §8.3 |
| P5 | Phone and address | PRD §2 (orchestrator) |
| P6 | Hero sizing rules, including the mobile poster formula (now `max(180px, min(100svh − 270px, 80vw + 32px))` in portrait, J21) with the Call above the lead on mobile (§4.2) | Tech §7 (orchestrator), applied |

---

## 10. Signature and section rhythm, one more time

Light, light, light, blush band, light, **blush with one plum niche**, marble, light, light, marble footer. The pen line runs through all of it; the bottle turns only in its niche. Magenta appears as the Call fills, the links, the active underlines, the `%` and the pen line, and nowhere else.

---

## 11. Self-check (re-run on v1.1, 11 Dec 2026)

**Em dashes.** Command (the character is built with `printf`, so the command itself contains none):
```
grep -c "$(printf '\342\200\224')" docs/design-brief.md docs/design-system.md
```
Result: **0** in each file.

**Banned phrases.** The list is read from AGENTS.md, so this file never spells it out:
```
sed -n 's/.*Banned: //p' AGENTS.md | grep -o '"[^"]*"' | tr -d '"' > "$TMPDIR/banned.txt"
grep -i -c -F -f "$TMPDIR/banned.txt" docs/design-brief.md docs/design-system.md
```
Result: **0** hits for all 14 phrases, in each file.

**Open markers.** `grep -c "TODO(d[e]cision)"` and `grep -c "Harbour C[o]urt"` on both files (the brackets keep this line from matching itself): **0**. The only marker left is `TODO(link)` for Goran's portfolio URL.

**US spellings.** `grep -n -i -E '\b(color|colors|center|centered|favorite|gray|behavior|organize|personalize|realize|jewelry|catalog)\b' docs/design-brief.md`: two kinds of hit only, the `--color-band` token name in §4.5 and the words inside this command itself. None in copy, which uses colour, centre and grey.

**Invented facts.** Only what the PRD allows: name, address and phone (decided, PRD §2), durations (quoted from PRD §2.1, none new) and four sample reviews, disclosed in the section itself and in the footer. No awards, certificates, years in business, client counts, staff names or polish brands. Aftercare answers are general care guidance written with "usually" and "about". The case study says the times are typical estimates, not real. Place names (Balbriggan, Skerries, Irish Sea, the harbour, the railway) are real public places with no claim about them. "Shellac" and "BIAB" appear only as PRD service names (§8). "Stokon" is Goran's own choice for the copyright line.

**Adjacent skeletons.** §3: every neighbouring pair differs on desktop and on mobile. v1.1 changed Reviews on mobile to a large quote plus a horizontal swipe row, so it no longer shares the FAQ's heading-plus-hairline stack.

**Prices and durations against PRD §2.1.** A script parsed every `| Service | Price | Time |` row from PRD §2.1 and every row of the four tables in §5.2 and compared them in order: **38 of 38 identical** (17 Nails, 8 Feet, 5 Lashes, 8 Waxing); bundle values 10 / 10 / 15 identical. Every other price or time in copy is a token. The worked "From" values in §4.3 and §5.8 were checked by hand against the same rows (Nails €15 Gel / Acrylic Removal, Feet €15, Lashes €50, Waxing €10; spans 20 to 90, 20 to 75, 90 to 150, 10 to 45 min).

**Copy on the blush sections and on marble, against DS §10.** Shade studio: §4.7. Offers band: ink-900 on blush-200 11.51:1 (intro, hint in Body, note), stone-500 eyebrow and group label 4.63:1, magenta numeral 5.07:1. Marble: ink 14.02:1, stone 5.64:1, magenta links 6.17:1. Map labels stone-500 on blush-100 5.44:1. Hero text: ink only, inside the safe box (§4.2). No text pair below AA. No magenta on plum: the pen line never reaches the niche (§7.2).

**Finding F** (nothing it depends on changed in v1.1, numbers re-stated). "Pick a *colour*, then ring us", 27 characters: at 375 px, line 1 "Pick a colour," 237.6 px and line 2 "then ring us" 217.9 px in 295 px, two lines; two lines at every width from 320 to 1440 (§4.2). Desktop: "See prices" ends at frame y 63.1% at 1024 × 768 and 62.4% at 1366 × 768, headline at 37.1% and 42.4%, inside 70% and 82%. The mobile card order changed (Call above the lead), which moves no headline width; the new Call position is in §4.2 for svh 667, 548 and 460.

**Finding I** (basis restated to DS §2 v1.3, measurements unchanged). Offers at 375 × 667: worst state (10%, Nails + Lashes) 5,104.3 px² = **2.26% of the area above the bottom bar**; numeral 3,749.7 px². Pass, with no magenta button in the band. Same basis: hero 2.87%, Visit 0.73%, footer 1.76%.

**Services row fit** (new in v1.1). Columns 5 to 10: descriptions one line at 1440 (421.4 to 551.1 px in 588), two lines at 1024 (404 px); meta 192.7 to 202.6 px, one line at both (§4.3).
