# PRD: Nails Studio

> Status: **v1.0** (10 Dec 2026). All docs and all site copy are in English (site copy uses Irish/British spelling).
> **[ASSUMPTION]** = our best guess, confirm before relying on it. **[TODO]** = waiting on input.

## 1. Summary

A one-page marketing site for **Nails Studio**, a fictional nail, lash and waxing salon in Balbriggan, Co. Dublin, Ireland. This is a **portfolio concept**: it shows design that looks expensive, smart interactions, Lottie and 3D, with top-tier performance and accessibility.

The brand is fictional, but the services, prices and opening hours are modelled on a real local salon so the content feels believable. **The name, address, phone number and reviews are invented**, and no real salon is mentioned anywhere. The footer states clearly that the site is a concept.

No backend, no booking, no payments, no user accounts, no newsletter.

## 2. Brand data

| Field | Value |
|---|---|
| Name | **Nails Studio** |
| Logo | Goran's logo (circle, lotus, "NAILS" in magenta italic + "STUDIO" in grey, hand with polish brush). Originals in `assets-src/logo/`. Vectorised in T0.5: the badge with the "Nails Studio" signature in Great Vibes (`logo.svg`), the signature alone for the header (`logo-wordmark.svg`), ring and lotus for the favicon (`logo-mark.svg`) |
| Town | Balbriggan, Co. Dublin **[ASSUMPTION]** |
| Address | Fictional: "Unit 5, Hosiery Yard, Balbriggan, Co. Dublin" (no match found for a real business; no Eircode is ever shown, because an invented one could belong to a real address) |
| Phone | Fictional: **089 011 0418** (`+353890110418`), inside the range ComReg reserves for drama use (089 011 0000 to 089 011 0999, ComReg 15/136R4, 3 Apr 2024, p. 65, verified 11 Dec), so it cannot reach a real person. Stored in `content/studio.ts` |
| Social | No real accounts. Social links are not shown in the main UI; the footer links to Goran's portfolio instead |
| Domain | Free Cloudflare subdomain (`*.workers.dev` or `*.pages.dev`) |
| Opening hours | Mon–Wed 10:00–18:00, Thu–Fri 10:00–19:00, Sat 10:00–18:00, Sun closed |
| Photos | Unsplash / Pexels or AI-generated only. Goran's 6 reference photos (some from a third-party Instagram) live in `assets-src/reference-only/` and are **style reference only** (almond and coffin shapes, chrome, cat-eye, ombre, neon French, 3D flowers). They are never published |

### 2.1 Price list (€, durations are typical and illustrative)

**Hands** (every hand treatment includes a hot towel and hand cream)

| Service | Price | Time |
|---|---|---|
| File & Polish | €20 | 20 min |
| Manicure | €25 | 30 min |
| Shellac Manicure | €32 | 45 min |
| Shellac Polish (no manicure) | €26 | 30 min |
| BIAB Full Set | €43 | 60 min |
| BIAB with French Tip | €45 | 75 min |
| Acrylic Refill, Normal Colour | €40 | 60 min |
| Acrylic Refill, Shellac | €45 | 75 min |
| Acrylic Full Set, Normal Colour | €45 | 75 min |
| Acrylic Full Set, Shellac | €53 | 90 min |
| French Tip Full Set | €55 | 90 min |
| Ombre Full Set | €55 | 90 min |
| Ombre Refill | €45 | 75 min |
| Overlay | €45 | 60 min |
| Nail Art | €1–5 per finger | +5 min |
| Gel / Acrylic Removal | €15 | 20 min |
| Add-on: French Tips | €5 | +10 min |

**Feet**

| Service | Price | Time |
|---|---|---|
| File & Polish | €15 | 20 min |
| Mini Pedicure | €26 | 30 min |
| Mini Pedicure with Shellac | €35 | 45 min |
| Spa Pedicure | €40 | 50 min |
| Spa Pedicure with Normal Colour | €45 | 60 min |
| Deluxe Hot Towel Spa Pedicure with Shellac | €50 | 75 min |
| Men's Deluxe Spa Pedicure | €50 | 60 min |
| Add-on: French Tips | €5 | +10 min |

**Eyelash Extensions**

| Service | Price | Time |
|---|---|---|
| Classic Lashes | €50 | 90 min |
| Volume Lashes (6D) | €55 | 105 min |
| Russian Volume (10D) | €60 | 120 min |
| Russian Volume (14D) | €70 | 120 min |
| Mega Volume (20D) | €80 | 150 min |

**Waxing & Tinting**

| Service | Price | Time |
|---|---|---|
| Eyebrow Wax | €10 | 15 min |
| Lip Wax | €10 | 10 min |
| Chin Wax | €10 | 10 min |
| Underarm Wax | €20 | 15 min |
| Half Leg Wax | €30 | 30 min |
| Full Leg Wax | €50 | 45 min |
| Eyebrow Tint | €10 | 15 min |
| Eyelash Tint | €15 | 20 min |

**Bundle offers**: 10% off Nails + Feet · 10% off Nails + Lashes · 15% off Nails + Lashes + Feet.

## 3. Goals and success measures

| Goal | Measure |
|---|---|
| Visitors call quickly | "Call" visible above the fold and in the mobile sticky bar, tap-to-call |
| The site looks premium | Blush, magenta and warm grey from the logo, subtle marble texture, modern and restrained |
| Portfolio "wow" without sacrificing speed | Scroll-linked Lottie, 3D hero video, interactive 3D bottle, interactive SVG icons; Lighthouse mobile ≥ 90 Performance, 100 Accessibility / Best Practices / SEO |
| Play leads to the main action | Shade studio ends in "Call to book this look" |
| Portfolio value beyond the page | `/case-study` explains problem, process and decisions; cookie-free analytics shows real visits |

### Non-goals
Booking, payments, CMS, blog, newsletter, gift cards, multiple languages, real social accounts.

## 4. Audience **[ASSUMPTION]**
Women (and men, for pedicures) aged 18–55 from Balbriggan and nearby (Skerries, Rush, Laytown), arriving from Google Maps, Instagram or Facebook, almost always on a phone. They want to see the work, the prices, the hours, and then call.

Secondary audience: recruiters and clients reviewing Goran's portfolio, usually on desktop.

## 5. Primary action
**Call the salon** (tap-to-call to the fictional number). There is no secondary channel.

## 6. Page structure

One page plus two utility routes (`/styleguide`, `/case-study`). From the Lanotte references we borrow **patterns**, not the look:

| Reference | What we take | What we leave |
|---|---|---|
| Home One (`/`) | Small eyebrow labels above H2s, alternating image + text split blocks, masonry gallery with labels | Hero slider, blog, newsletter, brand logo strip |
| Home Five (`?page_id=72`) | Video hero, price list as a clean list (name · dot leader · price) | Dated promotions |
| Home Nine (`?page_id=81`) | Short hero with 3–4 service cards right below, a standout "% off" banner | Gift cards, booking CTA |

### Sections in order

1. **Header**: the "Nails Studio" signature wordmark (SVG, no badge or ring), anchors (Services, Prices, Offers, Shade studio, Visit), "Call" button. On mobile, a sticky bottom bar: Call · Prices · Hours.
2. **Hero**: looping 3D-style video (polish bottle on pink marble, a drop falls), headline, subline, CTA "Call to book" + "See prices". Poster image for slow connections and reduced motion. A small pause/play control in the corner.
3. **Services**: 4 categories (Nails, Feet, Lashes, Waxing) with interactive SVG icons. A click opens the matching price tab.
4. **Prices**: tabs per category, rows of name · dot leader · time · price, note "Every hand treatment includes a hot towel and hand cream".
5. **Offers ("Build your bundle")**: pick Nails / Feet / Lashes; when a combination qualifies, the 10% or 15% discount animates in. Note that the discount is applied in the salon.
6. **Gallery**: licensed or AI-generated nail photos in the styles from the references, masonry, lightbox (keyboard + swipe).
7. **Shade studio (try a colour)**, on a **dark plum background**: an SVG hand on the left (drawn in the style of the logo hand), an interactive 3D polish bottle on the right (React Three Fiber) that users rotate with mouse or finger. The 3D bottle **matches the hero video bottle** (square glass body, blush-pink cap). Below: the polish palette (swatches as in the design system: circle, name, hex; the hex is hidden below 768 px). Choosing a colour paints the nails and the polish in the bottle at the same time, with a short brush-stroke animation. Users also choose nail shape (almond, coffin, square) and finish (gloss, chrome, cat-eye, French). Below the controls: a summary line ("Teal cat-eye · Almond · Gloss") and **"Call to book this look"**. The selection lives in the URL (`?shade=teal-cat-eye&shape=almond&finish=gloss`) so a look can be shared. 3D loads only when the section is near the viewport; the SVG hand works without it.
8. **The studio**: split block, marble texture, a short story about the ritual (hot towel, hand cream, relaxed atmosphere).
9. **FAQ & aftercare**: 6–8 real client questions, e.g. "BIAB, gel or acrylic: which is right for me?", "How long does a manicure last?", "How do I remove gel at home without damage?", "How should I care for lash extensions?", "Do I need to book?", "Do you do men's pedicures?". Accessible accordion (`<details>`), plus `FAQPage` JSON-LD.
10. **Testimonials**: 3–5 **fictional sample reviews** (first name + last initial, service). Covered by the footer note.
11. **Visit**: opening hours with a live "Open now / Opens at 10:00" label (Europe/Dublin), fictional address, a stylised SVG map of Balbriggan (not a real Google map, because the address does not exist), phone.
12. **Footer**: the logo badge, contact, © year, links "Design system" and "Case study", link to Goran's portfolio, and the note: *"Nails Studio is a fictional brand. Concept site designed and built by Goran as a portfolio project. Names, address, phone numbers and reviews are illustrative."*

### Scroll-following Lottie (required)
A nail-themed Lottie follows the visitor through the page. **[PROPOSAL]** A polish brush that paints a thin magenta line down the page as you scroll; at each section the line ends in a small motif (a drop of polish, a lash, a heart). Frame = scroll percentage. Smaller and pinned to the edge on mobile, static with `prefers-reduced-motion`. The animation is **generated from code** by a build script (see Tech §4), not hand-written JSON.

### Icons
Custom SVG icons, thin (1.25 px stroke), round caps. Every graphic is interactive: the line draws itself on entering the viewport, and there is a micro-motion on hover / tap tied to meaning (a lash blinks, a bottle tilts, wax "pulls"). Details in AGENTS.md.

## 7. Functional requirements and acceptance criteria

Criteria use EARS format (*WHEN / WHILE / IF ... THE SITE SHALL ...*). A requirement is done only when all its acceptance criteria (AC) are verified. Each task in `docs/tasks.md` lists the IDs it covers.

### F1 Navigation
- **F1.1** WHEN the user clicks a header item THE SITE SHALL scroll smoothly to the section, and the section heading SHALL NOT be hidden under the sticky header.
- **F1.2** WHILE a section is in the top third of the viewport THE SITE SHALL mark its nav item (`aria-current="true"`).
- **F1.3** WHILE the viewport is < 768 px wide THE SITE SHALL show the sticky bottom bar (Call · Prices · Hours) without covering content (bottom padding on `body`, so the footer clears the bar too).
- **F1.4** IF `prefers-reduced-motion` is set THE SITE SHALL jump without smooth scrolling.

### F2 Call
- **F2.1** WHEN the user taps any "Call" button THE SITE SHALL open a `tel:` link with the number from `content/studio.ts` in E.164 format.
- **F2.2** THE SITE SHALL show a call to action without scrolling at 375×667 and at 1440×900.

### F3 Prices
- **F3.1** THE SITE SHALL show 4 tabs (Nails, Feet, Lashes, Waxing) with every item, price and time from PRD §2.1, none missing or changed.
- **F3.2** WHEN a tab has focus THE SITE SHALL support Left/Right arrows, Home and End (ARIA tabs pattern).
- **F3.3** WHEN the user clicks a category card in Services THE SITE SHALL scroll to Prices and activate the matching tab.
- **F3.4** THE SITE SHALL show Nail Art as "€1–5 per finger".

### F4 Bundle calculator
- **F4.1** WHEN Nails + Feet or Nails + Lashes is selected THE SITE SHALL show 10%.
- **F4.2** WHEN all three are selected THE SITE SHALL show 15%.
- **F4.3** WHEN the selection matches no offer (e.g. Feet + Lashes only, or a single category) THE SITE SHALL show a message saying what to add for a discount, not 0%.
- **F4.4** The logic in `lib/bundle.ts` is a pure function with tests for all 8 combinations.
- **F4.5** Discount changes are announced to screen readers (`aria-live="polite"`).

### F5 Gallery
- **F5.1** WHEN the user clicks an image THE SITE SHALL open a lightbox with focus inside it.
- **F5.2** WHILE the lightbox is open THE SITE SHALL support ←/→, Esc and swipe, and lock page scroll.
- **F5.3** WHEN the lightbox closes THE SITE SHALL return focus to the image that opened it.
- **F5.4** Every image has `alt`, `width`, `height` and an entry in `docs/image-credits.md`.

### F6 Open now
- **F6.1** WHILE the current Europe/Dublin time is within opening hours THE SITE SHALL show "Open now · until 18:00" (the real closing time for that day).
- **F6.2** WHILE closed THE SITE SHALL show the next opening, e.g. "Closed · opens Monday 10:00".
- **F6.3** The static HTML shows only the hours table; the label is added on the client without CLS (reserved space).
- **F6.4** `lib/hours.ts` has tests for: Sunday, 9:59, 10:00, 17:59, 18:00, and Thursday 18:30.

### F7 Scroll-following Lottie
- **F7.1** WHEN the user scrolls THE SITE SHALL advance the animation in proportion to scroll progress (0% = first frame, 100% = last).
- **F7.2** The Lottie does not load before first paint and is not part of LCP.
- **F7.3** IF `prefers-reduced-motion` is set THE SITE SHALL show the last frame, static.
- **F7.4** The Lottie never covers text or interactive elements at 375 px and 1440 px (verified by screenshot).
- **F7.5** `public/lottie/polish-trail.json` is generated by `pnpm lottie` and is reproducible from source.

### F8 Content
- **F8.1** A `grep` for prices (`€`), the phone number and copy sentences in `components/` returns zero results; everything comes from `content/`.
- **F8.2** Changing a price in `content/prices.ts` updates the page with no other edits.

### F9 404
- **F9.1** WHEN the user opens a route that does not exist THE SITE SHALL show an on-brand 404 with a link home and a Call button.

### F10 Shade studio
- **F10.1** WHEN the user picks a colour THE SITE SHALL, within 500 ms, paint all 5 nails on the SVG hand and the polish in the 3D bottle the same colour.
- **F10.2** WHEN the user picks a shape (almond, coffin, square) THE SITE SHALL change the shape of all nails without changing the colour.
- **F10.3** WHEN the user picks a finish (gloss, chrome, cat-eye, French) THE SITE SHALL apply it to the hand and the bottle.
- **F10.4** Swatches are `<button>` elements with `aria-pressed` and a name; the summary line ("Teal cat-eye · Almond · Gloss") updates and is announced.
- **F10.5** IF WebGL is unavailable OR reduced motion is set THE SITE SHALL show a static image of the bottle, and the SVG hand still works.
- **F10.6** The 3D chunk is not downloaded until the section is within 200 px of the viewport (verified in the Network tab).
- **F10.7** WHEN the selection changes THE SITE SHALL update the URL query (`shade`, `shape`, `finish`) with `history.replaceState`, without adding history entries.
- **F10.8** WHEN the page opens with valid `shade`, `shape`, `finish` query values THE SITE SHALL restore that look; invalid values fall back to defaults silently.
- **F10.9** THE SITE SHALL show "Call to book this look" under the summary, linking to `tel:`.
- **F10.10** The 3D bottle silhouette matches the hero video bottle (square glass body, blush-pink cap), checked side by side by screenshot.

### F11 Styleguide
- **F11.1** `/styleguide` shows every token from `globals.css` and every shade from `content/shades.ts`; no hex value is typed by hand on that page.
- **F11.2** It shows the type scale, buttons in default / hover / focus / pressed / disabled states, swatch, tabs, price row, accordion and every icon.
- **F11.3** The page is `noindex` and linked only from the footer.

### F12 Hero video
- **F12.1** THE SITE SHALL serve the desktop video (16:9) on landscape / wide screens and the mobile video (9:16) on portrait phones.
- **F12.2** THE SITE SHALL show a visible pause/play button (keyboard accessible, with an `aria-label` that reflects the state) over the hero video.
- **F12.3** IF `prefers-reduced-motion` is set OR `navigator.connection.saveData` is true THE SITE SHALL show only the poster and no video is downloaded.
- **F12.4** The poster is the LCP element and is in the static HTML (no client-side swap that causes CLS).

### F13 FAQ
- **F13.1** THE SITE SHALL show 6–8 questions as `<details>`/`<summary>` accordions that work without JavaScript.
- **F13.2** THE SITE SHALL output `FAQPage` JSON-LD generated from `content/faq.ts`.

### F14 Case study
- **F14.1** `/case-study` explains, in order: the brief, constraints, research (references), design direction, key decisions (stack, video vs real 3D, Shade studio), accessibility and performance results with real Lighthouse numbers, and what would come next.
- **F14.2** Every number on the page comes from a real measurement, recorded in `content/case-study.ts` with the date measured.
- **F14.3** Linked from the footer and the README.

### F15 Analytics
- **F15.1** THE SITE SHALL use Cloudflare Web Analytics (cookie-free), enabled only on the production domain, with no cookie banner needed.

## 8. Non-functional requirements

- **N1 Mobile first**: tested at 375 px; the mobile layout is designed on its own, no horizontal scroll from 320 px up.
- **N2 Performance**: LCP < 2.5 s on 4G, CLS < 0.05, each hero video file ≤ 2.5 MB, Lottie ≤ 150 KB.
- **N3 Accessibility**: WCAG 2.2 AA, visible focus, `prefers-reduced-motion` stops video and animation, any motion over 5 s can be paused.
- **N4 SEO**: metadata, Open Graph, JSON-LD (`NailSalon`, `FAQPage`). **`noindex` by default** because the address and phone are fictional; Goran can switch it on.
- **N5 Privacy**: no cookies, no trackers; only cookie-free Cloudflare Web Analytics.
- **N6 Image rights**: own, freely licensed (Unsplash / Pexels licence) or AI-generated only. Every source listed in `docs/image-credits.md`. No photos from real salons.
- **N8 Security**: `public/_headers` sets CSP (self + Cloudflare Web Analytics beacon only), HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` and `frame-ancestors 'none'`; `pnpm audit --prod` has no high or critical issues; no secrets in the repo or `out/`; no real salon name, address or phone anywhere.
- **N7 No AI slop in copy**: all copy comes verbatim from `docs/design-brief.md`; no em dashes and no banned phrases (list in AGENTS.md); every sentence says something concrete about a service, price or experience.

## 9. Phases
1. Docs (PRD, Tech, tasks, AGENTS) ✓
2. Two design directions within the logo's identity; Goran picks one
3. `docs/design-system.md` and `docs/design-brief.md`: tokens, polish palette, typography, components, final English copy
4. Build: foundations, then static sections, then assets, then motion and 3D
5. Styleguide, case study, SEO, self-test
6. Deploy to Cloudflare

## 10. Decisions log
- 9 Dec: Fictional brand "Nails Studio" with Goran's logo; no real salon is named.
- 9 Dec: Site is English only. Primary action is calling.
- 9 Dec: Hero is an AI video loop; real-time 3D lives only in Shade studio.
- 9 Dec: Logo may be vectorised and cleaned up. Free Cloudflare subdomain.
- 9 Dec: Photos from third-party Instagram are never published.
- 10 Dec: Hero video done (Dreamina), desktop and mobile versions.
- 10 Dec: Added "Book this look" with shareable URL, FAQ, matching 3D bottle, one dark section, service durations, `/case-study`, Cloudflare Web Analytics. The Lottie is generated from code, not built in an editor.
- 10 Dec: Price list cleaned up (Removal, Shellac Polish, Men's Deluxe Spa Pedicure); prices unchanged.
- 10 Dec: All docs translated to English.
- 10 Dec: Agent team defined (`.claude/agents/`, `docs/agents-playbook.md`); added N8 Security.
- 10 Dec: T0.2 design direction chosen: **A, Menu Card** (`docs/design-directions.md`), with the nail-outline shape buttons in Shade studio borrowed from B. Fonts: Bodoni Moda (display) + Figtree (body).
- 11 Dec: T0.3 decisions: default look `magenta · almond · gloss`; prices set in Figtree 600 (Bodoni only at 28 px and up); 3D fallback is ten pre-rendered AVIFs, one per shade; price row order is name · leader · time · price; swatch hex hidden below 768 px; the mobile sticky bottom bar is excluded from the 3% magenta budget. Tech.md §3, §6, §7 and the AGENTS.md icon set (Almond, Coffin, Square) updated to follow `docs/design-system.md`.
- 11 Dec: T0.3 review decisions (Goran): (1) the header shows the section anchors from **768 px** up, with a compact Call button, so tablets (768–1023 px) can reach every section; the mobile bottom bar stays below 768 px only (F1.3 unchanged). (2) Mobile layout choices from design-system v1.1 accepted: below 768 px the header shows only the logo mark (no header Call; the bottom bar carries Call, so F2.2 is still met), the mobile hero Call button is compact with no icon, no full-bleed gallery images on mobile, and "See prices" on the mobile hero card is a magenta link. (3) Range prices are stored as numbers, `{ min: 1, max: 5, unit: "per finger" }`, and formatted by the shared price formatter, so no "€" lives in the data (F3.4, F8.2). Applied in `docs/design-system.md` v1.2 (§7.16, §7.7).
- 11 Dec: **T0.3 approved** (Goran), `docs/design-system.md` v1.2. Also decided: the desktop hero text safe box is x 50 to 94% of the frame (widened from 90% after measuring the poster and all 12 video frames, 5.04:1 worst for text above y 70%); the full logo shows from 1024 px and the logo mark below it (mark box at most 156 px wide at 768 to 1023 px); header nav links use 8 px padding and 8 px gaps.
- 11 Dec: Spec housekeeping (Goran): the 3D bottle auto-rotates for at most 5 s after it first comes into view, then rests until dragged, so N3 is met without a pause control (Tech.md §6); `serve` approved as a pinned dev dependency for `pnpm preview`; the security review is T5.3b everywhere (playbook, security-compliance agent); T1.1 reworded as config, scripts and CI, because `create-next-app` is already done. Goran's portfolio URL stays `TODO(link)` until he supplies it.
- 11 Dec: Footer copyright line is "© {year} Stokon" (Goran), with the year filled in at build time.
- 11 Dec: T0.4 open data (Goran): phone **089 011 0418** (ComReg drama range, verified by the orchestrator in ComReg 15/136R4 p. 65), address **Unit 5, Hosiery Yard, Balbriggan, Co. Dublin** (no Eircode), bundle copy states no same-visit condition, the case study may name the Lanotte theme as the source of layout patterns. Spec changes approved from the brief: P1 `lib/fill.ts` (copy tokens, unit tested; Tech §2, AGENTS structure); P2 no magenta button in Offers, no magenta Call in Visit below 768 px, compact icon-free Call on the mobile 404 (design-system); P3 the Lottie holds at most 700 px² of magenta below 768 px (design-system §12, T3.4); P4 the Lottie layer is clipped out of the plum Shade studio, not faded (Tech §4); P5 phone and address above (§2); P6 hero sizing rules (Tech §7).
- 11 Dec: **T0.4 approved** (Goran), `docs/design-brief.md` v1.1. Copy in the brief is final and ships verbatim into `content/`; the only open marker is `TODO(link)` for Goran's portfolio URL. design-system v1.3 was reviewed separately (next entry).
- 11 Dec: **design-system v1.3 approved** (Goran), as described in its changelog: one magenta-budget basis (the area above the bottom bar on phones), P2 no magenta button in Offers, no magenta Call in Visit below 768 px, compact icon-free Call on the mobile 404; P3 the Lottie holds at most 700 px² of magenta below 768 px; P4 the Lottie layer is clipped out of the plum section. Status line stays "v1.3, approved by Goran". T0.4 closed in `docs/tasks.md`.
- 11 Dec: Favicon comes from the logo mark (Goran): T0.5 delivers `public/brand/logo-mark.svg` legible at 16, 32 and 48 px; T5.2 wires it in and replaces the default `app/favicon.ico` from `create-next-app`.
- 11 Dec: T0.5 direction (Goran): keep the **real logo**, the full badge (ring, lotus, wordmark, hand with almond nails and polish brush, swoosh) redrawn as clean vector, not the simplified ring-and-lotus lockup from the first T0.5 round. The wordmark "Nails Studio" becomes a **feminine signature-style script**, replacing the Figtree NAILS/STUDIO. The script face, the header treatment and any magenta-cap changes are chosen from design-lead's previews before T0.5 closes.
- 11 Dec: Favicon approved (Goran): `public/brand/logo-mark.svg` from the first T0.5 round, as is (magenta-500 ring, cap-400 lotus with an ink-900 contour, 238 px² magenta at 36 × 36 as measured in the first round). The 16 px tuning suggested in review is not applied.
- 12 Dec: **T0.5 picks** (Goran): (1) wordmark **C1, Great Vibes** (SIL OFL 1.1) for the whole name, "Nails" magenta-600 and "Studio" stone-500; (2) the full logo is the **badge, colourway B**: nails and brush magenta-600, polish swoosh cap-400, used in the footer at 156 px (≤ 1,200 px² magenta); (3) the **header shows the signature alone, no ring or mark**, two colours, 219 × 46 px from 1024 px and 129 × 27 px below 1024 px (281 px², inside the 300 px² cap). Files: `public/brand/logo.svg` (badge), `public/brand/logo-wordmark.svg` (header, one file at two render sizes), `public/brand/logo-mark.svg` (favicon, unchanged). DS §1.1, §2, §7.16, §11, §12 and brief §3, §4.1, §4.5, §4.11, §4.12 follow.
- 12 Dec: **T0.5 approved** (Goran), design-system v1.4. spec-reviewer approved with nits; all fixed (footer budget kept on the 1,200 px² allowance basis, 1.76% at 375). Goran asked for the badge hand line art at about 1 px at 156 px (2 units in the 320 viewBox); badge magenta 1,023.4 px² occlusion-aware, 1,149.5 px² upper bound. The generator lives in `assets-src/logo/build/` (gitignored); `logo-mark.svg` is never regenerated. `.claude/agents/design-lead.md` lists the three logo files.
- 12 Dec: `lib/fill.ts` (P1) is built and unit tested in T1.4 (Goran).
- 12 Dec: T1.1 plan decisions (Goran): the project moves from npm to pnpm 12.29.0 in T1.1 (locally pnpm is installed with the nvm Node's npm, because the old system corepack cannot run pnpm 12); `test` is a passing placeholder until T1.4 brings Vitest; `typecheck` is `next typegen && tsc --noEmit`; the five create-next-app SVGs in `public/` are deleted; a `format:check` script is added, CI stays as Tech §10; `docs/tasks.md` statuses stay with the orchestrator. Tech §3, §9, §10 updated.
- 12 Dec: `prettier` approved as a dev dependency (peer of the approved `prettier-plugin-tailwindcss`); added to AGENTS rule 8 and playbook §7. The page language is `lang="en"` on `<html>` (Goran), replacing `en-IE`; copy stays Irish/British English with British spelling. AGENTS Language and Tech §2 updated.
- 12 Dec: T1.1 review decisions (Goran): ESLint ignores `.claude/**` and `assets-src/**`, and `.claude/worktrees/` is gitignored; the CI actions are pinned to commit SHAs (checkout v7.0.1, pnpm/action-setup v6.1.1, setup-node v7.2.0) with `persist-credentials: false`; the Prettier warning on `app/layout.tsx` is left to T1.2, and `format:check` stays out of CI until then. Dependabot is not added in T1.1. Tech §1 and §10, AGENTS Commands updated.
- 13 Dec: T1.2 plan decisions (Goran): (1) design-system v1.5 names the disabled split as semantic roles: `--color-disabled-fg` (fills), `--color-disabled-fg-outline` and `--color-disabled-border`, with the values already in DS §7; (2) §1.3 roles marked "(not used)" on plum are defined on `:root` only and inherit; `--color-contour` is defined on plum only; (3) Tailwind's default colour, radius, shadow, text-size and ease themes are removed (spacing and breakpoints stay), so `black`/`white` utilities and other radii do not exist; (4) the global `:focus-visible` ring (DS §7.12) ships in T1.2, the bottom-bar inset exception in T1.5; (5) the create-next-app classes on `<html>`/`<body>` are removed, including `antialiased` (revisit in T1.5 with real text); (6) metadata stays the create-next-app default until T5.2; (7) `/styleguide` is built in T5.1, and AGENTS' "appears on /styleguide right away" applies from T5.1 on.
- 14 Dec: T1.2 review decisions (Goran): (A) Tailwind scans only `app`, `components`, `content` and `lib` (`source(none)` plus `@source`), so docs and agent files never ship as CSS; (B) `[data-surface="plum"]` paints its own background and text colour in the base layer; (C) design-system v1.5 also corrects §7.12 to `--theme(--color-focus inline)`, adds the §1.4 rule that hand-written CSS reads roles with `--theme(--color-x inline)` or `--x`, never `var(--color-x)`, and notes that the font tokens live in `@theme inline`; (D) Tailwind's default inset, drop and text shadows are also reset (extends decision 3 of 13 Dec); (E) comment fixes in `globals.css`. Tech §3 updated.
- 14 Dec: T1.3 plan decisions (Goran): (1) the shared price formatter is `lib/price.ts`, built and tested in T1.4; T1.3 is content only; (2) `content/studio.ts` has no geo coordinates, because the address is fictional and invented coordinates would point at a real place; (3) `content/gallery.ts` moves to T3.1 (it needs the image sizes), written by FE from DL's image list; `lib/links.ts` is part of T1.5; (4) `fill` throws when a content id is unknown or a runtime token is missing from the map, token names may contain dots, and brief §2 lists `{value}`, `{nn}`, `{ratio}`, `{background}` and `{cs.*}`; (5) `content/` exports a `SectionId` union (`services`, `prices`, `offers`, `gallery`, `shade-studio`, `studio`, `faq`, `reviews`, `visit`) with the section numbers 01 to 09, shared by the header, the bottom bar and the sections; (6) shade names are sentence case (Tech §6 fixed); times stay strings as in DS §7.7 and T1.4 parses them with a tested helper; `prices.nails.note` is stored once; `{cs.year}` is a T5.4 measurement; `faq.more` needs a `tel:` link inside a filled sentence, solved in T1.4. Goran's portfolio URL stays `TODO(link)`. Tech §2, §6, brief §2 and tasks T1.4, T1.5, T3.1 updated.
- 14 Dec: T3.3 plan decisions (Goran): (1) icons drop `vector-effect="non-scaling-stroke"`, because with `pathLength="1"` it makes the draw-on wrong at every size but 48 px (measured in Chrome); size comes from the `--icon` CSS variable and `stroke-width` is `60 / --icon`, so the line stays 1.25 px; (2) `animated` defaults to `true`, icons are fully drawn at rest and expose `data-part` groups for T4.1; (3) new task T3.3b: Arrow, Close, Chevron; the FAQ plus and the bundle tick stay inline in their components; (4) `PolishBottle` takes `tipped` for the 404; (5) the 3D component is `PolishBottleModel` (Tech §2); (6) Play and Pause have no micro-motion of their own; (7) draw-on follows DS §8.1 (800 ms, `--ease-pen`), stagger per path; (8) no icon barrel; Almond, Coffin and Square share their paths with `NailHand` through `components/icons/nail-shapes.ts`. AGENTS, Tech §2, §5, DS §8.1 and tasks updated.
- 15 Dec: T1.3 review decisions (Goran): (1) T2.5 Gallery runs after T3.1, which delivers `content/gallery.ts` with the real images and final alt text; (2) "Nails Studio" is written out literally in the strings of `content/copy.ts`, as in the brief, never derived from `studio.name` (the footer badge `alt` still reads `studio.name`, brief §4.12); (3) the French smile sits at 72% of nail length measured from the cuticle (DS §3.3), stored as `smileFromCuticle`; (4) `cs.results.rows` is stored as 11 entries joined with " · ", revisited in T5.5; (5) T1.4 also delivers the time parser, the `tel:` link inside `faq.more` and the "·" separator helper (brief §2 item 5); T1.5 leaves the portfolio link out while the URL is `TODO(link)`. AGENTS `lib/`, Tech §2, DS §3.3, brief header and tasks updated.
- 15 Dec: Tailwind sources (Goran, from the T1.3 and T3.3 QA): Tailwind scans only `app` and `components`, with `components/icons` excluded; `content/` and `lib/` are no longer scanned (amends 14 Dec point A). Copy words and icon comments were generating unused utilities (+1.9 KB and +0.9 KB raw CSS). Because `lib/` is not scanned, a `lib/` helper must not emit class names; markup with classes (for example the "·" separator's `sr-only` comma) is rendered in `components/`. Tech §3, §5 and T1.4 updated.
- 15 Dec: T3.3 review decisions (Goran): (1) every icon `<path>` is one continuous stroke (one subpath), so the draw-on at offset 0.5 is exactly half and the per-path stagger gives the pen order (QA measured 9 of 16 icons finishing early with several subpaths per path); (2) the Hand's fingertips are spread to at least 2.5 viewBox units apart, so it reads at 32 px (a11y measured overlapping nails); (3) icon files are excluded from Tailwind scanning (see the Tailwind sources entry). T4.1 notes (hidden state `1 2` / `1.001`, applied only after hydration under reduced-motion no-preference; blink stops at 0.15; Lash and Wax at 32 px and up; Sparkle 24 px) and the registry import guard are in Tech §5. Also from review: `--icon` is unitless, `registry.ts` is for the styleguide and tests only, NailHand may use `vector-effect` (Tech §6), the brief's styleguide list covers every icon at 20 to 48 px. AGENTS, Tech §2, §5, §6, DS §8.1, brief §4.15 and the motion agent file updated.
- 16 Dec: T3.3 re-review decisions (Goran): (1) Hand is used at 32 px and up only, like Lash and Wax, because its nails touch below 32 px; (2) in T4.1 the PolishBottle tilts at most 8° (10° ceiling), so the upright drop stays clear of the body at 24 px; (3) `DrawOnView` removes its draw class once the draw-on ends, so the final frame is the rest render; (4) docs aligned: the Tech §5 draw-on line points at the hidden state, the DS header gains the T3.3 addendum, T1.4 lists the registry import guard; `components/icons/nail-shapes.ts` takes its ids from `ShapeId` in `content/shades.ts`. Tech §5, DS §8.1 and tasks updated.
- 16 Dec: T1.4 plan decisions (Goran): (D1) `vitest@5.1.2` and its peer `vite@8.4.4` as exact-pinned dev dependencies, `@types/node` raised to `^26` to match `.nvmrc`; (D2) frontend-engineer writes `lib/*` with colocated `lib/*.test.ts`, qa-engineer may extend them and owns `tests/` (cross-cutting checks) and the AC table; (D3) lib tests sit next to their module, everything else in `tests/`, never in Tailwind-scanned folders; (D4) `fill` returns a string and `fillParts(…, { keep })` returns segments from the same tokenizer, so `faq.more` can wrap `{phone}` in the `tel:` link; the selectors are exported; (D5) `format:check` joins CI in T1.4; (D6) `parseDuration` lives in `lib/price.ts`, `splitMeta` in `lib/fill.ts`; (D7) the ported checks compare content with the PRD §2.1 tables, PRD §2 hours, DS §3.2 shades and brief §5 in both directions (the judged keys as an explicit allowlist), so an unmirrored spec edit turns CI red; (D8) an invalid URL value falls back for that field only; `serializeLook` always writes all three params; `formatPrice` throws on a non-integer, negative or NaN price; `fromItem` throws on a range price until the spec says otherwise; ties for shortest and longest time go to the first item in menu order; the registry guard follows transitive imports; bank holidays are out of scope; `getDiscount` returns a discount or a hint, never 0. AGENTS rule 8, playbook §2 and §7, Tech §2, §9, §10 and tasks updated.
- 16 Dec: T1.4 review decisions (Goran): (1) `visitStatus(now)` keeps the approved signature and reads day names from `content/copy`; the VisitStatus and Offers client chunks are measured in T2.3 and T2.10, and if they are heavy the server parent passes filled strings; (2) Tech §2 lists `visitStatus`, `lookLabels`, the unfilled bundle templates, the full `fill` throw list (unknown kind, unknown content id, missing runtime key, leftover role id) and that the selectors take a category's items; the registry guard counts type-only, `import()` and `require()` imports (Tech §5); `/.vitest/` is gitignored and Prettier-ignored (Tech §9); (3) the full throw list lives in Tech §2 only, brief §2 item 3 is unchanged; (4) AGENTS: `pnpm test` covers `lib/` and `tests/`, `format:check` joins the gates that pass before every commit; (5) `formatPrice` stays as D8c: a range with min ≥ max or an empty unit is caught by the content test, not the formatter. Tech §2, §5, §9, AGENTS and handoff updated.
- 17 Dec: T1.5 plan decisions (Goran, all as recommended): (D1) Tailwind's default font families reset with `--font-*: initial`, only `--font-display` and `--font-body` remain; (D2) no global `antialiased`, revisit for light text on plum in T2.6; (D3, D4) `Header` and `MobileActionBar` are Server Components in T1.5 (the active item and scroll shadow come in T2.12), the bar never hides; (D5) each page composes Header, `main`, Footer and the bar, the root layout keeps html, body, fonts, metadata and the skip link, so 404 and `/styleguide` can pass their own header variant; (D6) nav anchors ship now and are inert until their sections exist; (D7) the skip link targets `<main id="main">` without `tabindex`, styled like the secondary button; (D8) `robots: { index: false }` ships now, `NEXT_PUBLIC_INDEXABLE`, title and description stay in T5.2; (D9) the footer marble waits for T3.1; (D10) `portfolioHref()` returns null until `studio.portfolioUrl` is an absolute https URL, and the footer shows the link only then; (D11) logos via `next/image` (`alt` = `header.logoLabel` in the header, `studio.name` in the footer), the wordmark `loading="eager"` without preload; (D12) the Design system and Case study links ship now and 404 until T5.1 and T5.5, T5.4 must not deploy a dead Case study link; (D13) the bottom-bar padding goes on `body`, not `main` (F1.3, DS §5.1, brief §4.12 updated); (D14) the bar comes last in the DOM and tab order; (D15) new role `--color-rule-strong` (blush-300) for the bar's top rule (DS v1.6); (D16) `viewport-fit=cover` now; (D17) footer in three columns from 768 px (badge 1 to 4, address 5 to 8, links 9 to 12), no labels above the address; (D18) `components/ui/Container` and a minimal `ButtonLink` now; (D19) `lib/links.ts` has `telHref`, `portfolioHref` and `sectionHref`; (D20) the orchestrator sets task statuses; (D21) the static `aria-current` style ships now; (D22) the bar shows on every route below 768 px; (D23) builder browser checks use the cached playwright-core, scripts outside the repo; (D24) QA adds built-HTML checks for `tel:` hrefs and the footer note. Tech §2, DS v1.6 and brief §4.12 updated.
- 17 Dec: T1.5 review decisions (Goran, all as recommended): (R1) with `viewport-fit=cover` (D16) the outer margins and the skip link use `max(<margin>, env(safe-area-inset-left/right))`, so a landscape notch never covers content (DS §5.2); (R2) `html { scroll-padding-bottom: var(--bottombar-h) }` keeps a focused element above the bottom bar (WCAG 2.4.11, DS §5.1); (R3) `html { scroll-padding-top: var(--header-h) }`, and sections use `scroll-margin-top: 16px` instead of `--header-h` + 16 px, so Shift+Tab never leaves focus under the sticky header and anchors still land at `--header-h` + 16 px (DS §5.1, brief §4); (R4) D11 clarified: the logos use next/image's `getImageProps()` with a plain `<img>` (no client chunk), and the wordmark has `fetchPriority="low"` so React 19 does not preload it; T2.1 adds an explicit preload for the LCP poster; (R5) the secondary button's pressed fill and its plum hover have no semantic role yet: design-lead adds `--color-secondary-hover` and `--color-secondary-pressed` (light and plum values) in DS v1.7 before T2.3; (R6) CI runs `tests/built-html.test.ts` with `BUILT_HTML=required` after the build (Tech §10); (R7) T2.11 ships the bottom bar and the footer note on the 404, and nothing is deployed while any route lacks the note (AGENTS rule 6, D22); (R8) the 400% zoom case (header and bar take 47% of a 320 × 256 viewport) is decided in T2.12. DS v1.6 addendum, brief §4, Tech §10 and tasks T2.11 updated.
- 17 Dec: T1.5 re-review (Goran, all as recommended): (R3 amended) Chrome stops a focused element flush with the scroll-padding edge, so its 5 px focus ring (3 px offset + 2 px width) was drawn under the header or the bar; `html` now has `scroll-padding-top: calc(var(--header-h) + 8px)` and `scroll-padding-bottom: calc(var(--bottombar-h) + 8px)`, and sections use `scroll-margin-top: 8px`, so anchors still land at `--header-h` + 16 px (DS §5.1, brief §4, tasks T2.12); (R4 note) the wordmark's low fetch priority makes it arrive after JS and fonts on slow networks (not the LCP element, CLS 0): accepted, re-checked in T2.1; the skip link stays at the outer margin (x 96) from 1392 px while content is centred: accepted (brief §4.1, top left).
- 19 Dec: T2.1 plan decisions (Goran, all as recommended): (H1) the desktop "See prices" link ships without its leader arrow; the arrow is added once T3.3b delivers Arrow (T2.2 needs it too), so no temporary inline arrow; (H2) the poster `<source>` uses range syntax, mobile `(orientation: portrait) and (width < 48rem)` and the desktop preload its exact complement `(orientation: landscape), (width >= 48rem)`, so no fractional-pixel gap (Tech §7); (H3) the posters stay JPG until T3.1 adds AVIF/WebP; (H4) the client JS target (< 120 KB vs about 176 KB gzip baseline) is decided after T2.3 brings the first client islands, since T2.1 adds none; (H5) the Bodoni italic preload A/B runs as Lighthouse via `npx` by a11y-perf-auditor on two builds the builder prepares, nothing added to `package.json`; (H6) hero DOM order is h1, lead, CTA row; below 768 px CSS shows the CTA row above the lead (brief §4.2), and focus order is unchanged because only the two links are focusable; (H7) landscape phones below 768 px use the mobile poster box with the desktop poster centred; (H8) card gaps from 768 px are 24 px (headline to lead) and 32 px (lead to CTA row) with 32 px padding, also in portrait at 1024 px and up (brief §4.2). Doc fixes: brief §3 no longer names the hero `#top` (T1.5 put `#top` on `body`); DS §5.2 notes that columns follow the fluid gutter token. The poster preload uses `ReactDOM.preload` with `imageSrcSet` (see the T2.1 review line below for the reason).
- 19 Dec: T2.1 review decisions (Goran): (V1, A) the poster preloads keep `imageSrcSet` + `media`; the earlier reason was wrong (an `href`-only preload with `media` is also written into the HTML `<head>` in this Next 16.5 / React 19.3 build). The reason now: `imageSrcSet` mirrors the `<source srcSet>` exactly, and a browser that does not support `imagesrcset` on a preload skips it and never downloads a second poster, while with `href` a browser that ignores `media` would fetch both. Safari/iOS support for `imagesrcset` and `media` on preload is unverified, checked in T5.3. (V2) the Bodoni Moda italic is no longer preloaded (H5 measured: LCP 35 ms better without it under devtools throttling, ranges not overlapping, CLS unchanged); it gets its own `next/font` call with `preload: false`. (V3, A) the hero's layout percentages (text top 16%, mobile poster crop) live in `Hero.tsx`, and `tests/content.test.ts` allows exactly those lines in its `NN%` check (F8.1 is about content numbers, not layout). (V4, B) on landscape phones below 768 px the desktop poster crop in the 180 to 300 px box is `object-position: 50% 14%` (design-lead, measured), so the bottle cap and the drop stay visible from 568 to 767 px (brief §4.2). Also: T3.1 updates the hero preloads with the poster format; T4.2 measures the 12 desktop video frames in the landscape-phone pause/play zone (poster at the `50% 14%` crop: worst 5.06:1).
- 20 Dec: DS v1.7 secondary roles (T1.5 review R5; Goran, as recommended): `--color-secondary-hover` is blush-100 on light sections and plum-800 on plum; `--color-secondary-pressed` is blush-300 on every light section (option C, so a tap on the Offers blush-200 band still changes the fill; ink on blush-300 8.99:1) and plum-700 on plum. Blush-300 is no longer decorative-only for this one fill. The lightbox icon buttons' hover uses `--color-secondary-hover` (DS §7.5). `globals.css` and `Button.tsx` pick the roles up in T2.3.
- 20 Dec: T3.3b plan decisions (Goran, all as recommended): (A) on hover, focus-visible and tap, Close turns a quarter turn about its centre and Chevron nudges 2 px in the direction it points, both `--duration-micro` 320 ms `--ease-out`, `transform` only, added in T4.1 (brief §7.1 Gallery row); (B) Arrow renders at 24 px everywhere: the hero "See prices" leader and the Services rows at every width (brief §4.2, §4.3); (C) the Arrow's 4 px slide is 240 ms in both the hero and Services (DS §7.4), set in T4.1; (D) Chevron takes a `direction` prop (`"left" | "right"`, default `"right"`) that draws the mirrored path and sets `data-variant="left"`, not a CSS flip, so T4.1's nudge keeps its sign. Arrow points right only. Arrow's slide leaves the 48-unit box at 24 px, so T4.1 sets `overflow: visible` on it (Tech §5). `tests/icons.test.ts` (qa-engineer) grows to the 19 icons in the same PR.
- 20 Dec: T2.2 plan decisions (Goran, all as recommended): (G1, A) each Services row is `<a href="#prices" data-prices-tab="{categoryId}">`; in T2.3 the client `Tabs` adds one delegated click listener for `a[data-prices-tab]` that selects that tab and leaves the normal hash scroll alone; without JS the row still scrolls to Prices; header and bottom-bar "Prices" links carry no attribute and never change the tab (Tech §2); (G2) T2.2 verifies the markup half of F3.3 (four rows, `href`, `data-prices-tab`, link names); T2.3 verifies the scroll and the tab change; (G3, a) the row number is new copy `services.number: "No. {nn}"` (brief §5.8), shown from 768 px only, `aria-hidden` like the section number; (G4, a) the row hover, focus-visible and active fill is `bg-surface` (blush-100 on light), no transition, kept inside the content box; (G5) spacing: eyebrow line number, 12 px, rule, 12 px, label; eyebrow to h2 16 px, h2 to intro 24 px, intro to first row 48 px; description to meta 8 px; mobile rows 16 px padding top and bottom with 4 px from meta to description; icons 48 px from 768 to 1023; 8 px between "See prices" and its Arrow (brief §4.2, §4.3); (G6, A) the service name is a `<span>` in H3 style inside the row link (list of links in a `<ul>`), so headings stay h1 then h2. Services, `Eyebrow`, `SectionHeading` and `MetaLine` are Server Components; T2.2 adds no client JS.
- 20 Dec: T2.2 review (Goran, as recommended): (R1, A) the axe rule `label-content-name-mismatch` (WCAG 2.5.3) on the four Services row links is accepted. The row link wraps name, description and meta, while brief §4.3 sets its accessible name to exactly "{Name} prices"; the visible label (the name) starts the accessible name, so speech input ("click Nails") works, and the description and meta are descriptive text read through `aria-describedby`. Lighthouse accessibility stays 100 (the rule has weight 0). Any automated axe check (the future `e2e/` suite, T5.3) excludes this one rule for `a[data-prices-tab]` only, never globally. The T2.1 "axe 0 violations" baseline now reads "axe 0 violations except R1".
- 21 Dec: T2.3 plan decisions (Goran, all as recommended): DS v1.7 lands first: `globals.css` maps `--secondary-hover` / `--secondary-pressed` to blush-100 / blush-300 on `:root` and plum-800 / plum-700 on `[data-surface="plum"]`, and the secondary `Button` uses `hover:bg-secondary-hover active:bg-secondary-pressed` (Services rows and the bottom bar keep `bg-surface`). Prices is a Server Component (`Prices`, `PriceRow`) around one client `Tabs` (`components/ui/Tabs.tsx`) that imports only React and receives labels and server-rendered panels as props, so no `content/` or `lib/` module enters client JS. (K1, A) without JS the static HTML is the tabbed state (Nails selected) and `noscript:` styles (`@media (scripting: none)`) hide the tablist and show all four panels, each with an h3 of its category label that is `display: none` when scripting is on; hydration renders the same markup, so no layout shift. (K2, A) tabs activate automatically when focused (APG: panels are already in the DOM). (K3, A) below 768 px, when a Services row selects a tab, `Tabs` scrolls its tab row horizontally only (`scrollLeft`, never `scrollIntoView`) so the selected tab is fully visible. (K4, A) T2.3 ships a static underline per tab (an `aria-selected:` pseudo-element); T4.1 replaces it with the single sliding indicator of DS §7.6 (Tech §5). (K5) spacing not in the spec, confirmed by design-lead in DS §7.6 / brief §4.4: tab buttons 8 px top and bottom; intro to tab row 48 px below 1024 px, and from 1024 px the tab row aligns with the eyebrow line; hairline to the panel's first content 24 px; the Nails note is a rule, 12 px, then the text, and 8 px from the note to the first row. (K6, A) the tab hairline spans the panel width, reaching the content edge from 1024 px (`-mr-2` cancels the scroller's 8 px padding) and stopping 8 px short below 1024 px. (K7, A) price rows are a `<ul role="list">` of `<li>`; minutes are a plain `<span>` with the content string verbatim (`"+5 min"` keeps its "+"). (K8, A) the delegated `a[data-prices-tab]` listener ignores modified clicks (Cmd, Ctrl, Shift, Alt, non-primary button); it never calls `preventDefault` or scrolls, and an unknown id is a silent no-op. (K9, A) T2.3 verifies F3.2 and the F3.3 scroll and tab change with scratch Playwright scripts; a separate chore task adds the `e2e/` suite (`@playwright/test`, `@axe-core/playwright`, both pre-approved) and QA ports those checks there. (K10, B) a price row whose name wraps puts the leader and price on the name's last line (last-baseline alignment), the menu convention; DS §7.7 covers wrapped names. (K11, A) each row is its own grid, so only the Nail Art row's minutes sit further left (its unit is wider); no shared subgrid. Known limit: a row click before hydration only scrolls and leaves Nails selected.
- 21 Dec: T2.3 spec gaps (Goran, as recommended): (L1, A) from 1024 px the top edge of the tab buttons is level with the top of the Prices eyebrow line (the scroller's 8 px top padding is pulled up), not the scroller's outer box (brief §4.4); (L2, A) the no-JS panel h3 labels (K1) use Tab style (Bodoni `text-tab`), 24 px from each h3 to its panel's content and 48 px between panels (brief §4.4, DS §7.6).
- 21 Dec: T2.3 review decisions (Goran, all as recommended): (M1, A) a wrapped price name's dot leader starts right after its last word, the menu convention K10 names, not at the name column's edge; the 16 px leader minimum stays (DS §7.7). (M2, A) without JS the four panels keep `role="tabpanel"` and `tabindex="0"` although the tablist is hidden (four extra tab stops, "tab panel" announced with no tabs; axe raises nothing): accepted as part of K1, so the markup stays identical before and after hydration. (M3, A; closes H4) the client JS target is measured as the JS a modern browser downloads, excluding the `noModule` polyfill chunk, summed with `gzip -9 < file`, and is **≤ 145 KB gzip** (137,883 B after T2.3: React about 76 KB and the Next.js client runtime about 54 KB, app code 1.4 KB); the 3D chunk keeps its own ≤ 250 KB lazy budget (Tech §8). The old < 120 KB target could not be met by Next 16 App Router with React 19 before any app code.
- 21 Dec: T2.4 plan decisions (Goran, all as recommended): (S1, a) `Offers` (`components/sections/Offers.tsx`) is a Server Component that calls `getDiscount` and `fill` (`offerCopy.numeral` with `{ value }`, the result `line` or the `hint`) for all 8 selections at build time and passes the filled results (`{ numeral: string | null, text: string }`, indexed by nails = 1, feet = 2, lashes = 4), the group label and the three labels as props to one client island `BundleCalculator` (`components/ui/`) that imports only React and holds only the selection; no `content/` or `lib/` module and no Offers copy enters client JS (prototype: +694 B modern gzip, 138,577 B total); the client-imports test guards it like `Tabs`. (S2) three `<button type="button" aria-pressed>` in a `role="group"` labelled by the group label, each its own tab stop, box and tick `aria-hidden` (DS §7.11). (S3, P2) the band is `bg-band` (blush-200), full bleed; its only button is the secondary "Call to book" (`tel:`), which uses the v1.7 hover and pressed roles; the toggles have no fills. (S4, A) nothing is selected at rest, showing `offers.hint.none`. (S5) an `aria-hidden`, invisible stack of all 8 results shares the live region's grid cell, so its height never changes (no CLS, text spacing included). (S6) one `aria-live="polite"` `aria-atomic` region holds a single `<p>` (numeral span, space, line; or the hint), in the static HTML with the starting hint so nothing is announced on load; toggles, group label, note and Call sit outside it. (S7, A) without JS, `noscript:` styles hide the group and the live result and show a static list of the three offers' result lines from existing copy, style set by design-lead; 0 JS. (S8, B) the numeral is capped at its column width with `min()` (at 1024 px "10%" was 5.8 px wider than columns 9 to 12). (S9, A) from 1024 px the whole result column is right-aligned, Call on the right edge. (S10) spacing as proposed (box to word 8, toggles 24 apart in the 768 row, group label to first toggle 16, intro to group and toggles to result 48 below 1024, numeral to line 8, line to note 32, Gift to note 8, note to Call 24; from 1024 the three panes' tops level with the eyebrow line), confirmed in DS/brief by design-lead. (S11) square box; the tick is drawn inline in the component (T3.3 decision), magenta-600, 1.25 px; 2 px underline at the word box's bottom like the tabs. (S12) the Offers Call is standard size, no icon, accessible name "Call to book" with no suffix. (S13, A) `::selection` on the band is blush-300 (ink 8.99:1), since the default blush-200 vanishes there (DS line by design-lead). (S14) T2.4 ships no motion; T4.1 hooks: `data-bundle` on the island root, `data-bundle-toggle` on each button, the tick `<path data-part="tick" pathLength="1">` stays in the DOM hidden by state, `data-bundle-underline`, `data-bundle-result` with `data-state="discount|hint"` on the region, `data-offers-note`, `data-offers-call`; T4.1 must not remount nodes inside the live region (double announcements). Checks run as scratch Playwright scripts (K9); T2.3b ports them. Screen-reader listening for F4.5 is T5.3.
- 21 Dec: T2.3b decisions (Goran, as recommended): (X1) the `e2e/` suite uses `@playwright/test` 1.65.1 (the version whose Chromium headless shell matches the local cache) and `@axe-core/playwright` 4.14.1, exact pins; it serves the existing `out/` with the pinned `serve` and never builds; Chromium only (macOS WebKit skips links on Tab by platform default, so the keyboard walks would test the platform, not the site); axe runs the default rule set and waives only `label-content-name-mismatch` on the four `a[data-prices-tab]` Services rows (R1), asserted. (X2, A) e2e runs in CI as steps of the existing job after the built-HTML checks: the Playwright browser cache keyed on the Playwright version, `playwright install --with-deps --only-shell chromium`, then `pnpm e2e` against the `out/` the job already built; the first Linux run is the proof for the tolerances measured on macOS.
- 21 Dec: T2.4 review decisions (Goran): (Y1) the Gift's top margin is derived from its size, `calc(0.5lh - var(--icon, 24) * 0.5px)`, not a value tied to 24 px. (Y2, auditor I1) the result cell is one `minmax(0, 1fr)` track and from 1024 px the numeral hugs its text (`w-max`, `ml-auto`), so under WCAG 1.4.12 text spacing the result line, note and Call stay inside the column; the no-JS list stays left-aligned (S7). (Y3, accepted) under 1.4.12 text spacing the numeral itself can still be wider than its column, because the S8 cap (`50cqi`) does not allow for the added letter-spacing: "10%" ends 54.5 px past the content edge at 1024 px and 2.2 px at 1440 px, "15%" 38.8 px at 1024 px; it stays fully visible inside the viewport and overlaps nothing, so no content is lost, and S8 is not changed. The hero h1 overflow under text spacing is a separate, pre-existing item (T2.12 or a hero fix task).
- 21 Dec: T3.1 image decisions (Goran, all as recommended by design-lead's shortlist): (W1, A) the gallery mixes stock and AI: Pexels photos for G2, G6 and G7, AI images for G1, G3, G4, G5 and G8 from one shared base prompt so the five match; captions are edited where a photo differs. (W2, a) new captions G2 "Silver glitter and gloss black, almond" and G6 "Pink and milky white ombre, square", with new alt text for G2, G6 and G7 (G7 caption unchanged); design-lead updates brief §5.7 first, FE writes `content/gallery.ts` from it. (W3, a) the marble watermark may come from a free stock photo (Pexels 4709531) used as one non-repeating mask per surface (`mask-size: cover`), not a repeating tile; DS §6 and the brief §6 row are amended. (W4, a) the studio plate is AI from `ai-prompts.md` §D plus an add-on that drops the vase, so `studio.imageAlt` stays verbatim. (W5, a) AI images are made with ChatGPT, credited "AI generated: ChatGPT" with the date; the prompts go into `ai-prompts.md` as a new §E. (W6, a) G8 shows nails only, no bottle. Excluded sources: photographers or accounts that are real salons (no-real-salon rule), images with brand marks, text or faces. The FE half (`pnpm images`, `sharp`, `content/gallery.ts`, hero AVIF/WebP preloads) starts when Goran's AI images are in.
- 22 Dec: T3.1 change of plan (Goran): (Z1, replaces W1, W4 and W5) G1, G3, G4, G5, G8 and the studio plate are free Pexels photos (Pexels Licence), not AI: G1 34971922, G3 15491629, G4 12653044, G5 14753641, G8 7482217, studio 7755452; sources, authors and crops in `image-credits.md`. The gallery is now all stock (with G2, G6, G7). New captions and alt text for G1, G3, G4, G5 and G8 in brief §5.7, written from the actual photos. The studio caption becomes "Brushes, files and cuticle oil at the nail desk" and `studio.imageAlt` is rewritten to the photo (brief §5.8; FE updates `content/copy.ts` verbatim); the section heading stays. `ai-prompts.md` §E is kept but marked superseded. G8 uses a fixed top crop that keeps the wrist tattoo and the second hand out of frame; FE must not loosen it. G3 and G4 (both French) are not placed side by side in the gallery. W2, W3 and W6 and the exclusions stand. The FE half (`pnpm images`, `sharp`, `content/gallery.ts`, the studio copy, hero AVIF/WebP preloads) starts now.
- 22 Dec: T3.1 FE half decisions (Goran, all as recommended): (Z2) G3 and G4 follow each other on mobile (G4 full width under the G2+G3 pair) but are never side by side; accepted, the §4.6 order stays. (Z3) `gallery.heading` and `gallery.intro` were written for the AI picks (no chrome or cat-eye now; short round and short oval shapes added): design-lead proposes new copy in brief §5, Goran approves, FE copies it verbatim. (Z4) the marble mask stays a luminance mask (greyscale, no alpha), and every use sets `mask-mode: luminance` (DS §6, Tech §7). (Z5) art-directed `-mobile` gallery and studio sources stop at 1200 px (Tech §7); `pnpm images` drops the `-mobile-1920` files. (Z6) the hero posters get AVIF and WebP sources and both preloads point at the AVIF with `type="image/avif"`, so exactly one poster downloads (closes the T3.1 part of H3 and V1; Safari check stays T5.3).
- 22 Dec: T3.1 review decisions (Goran, as recommended after the QA, spec-reviewer and a11y-perf-auditor round): (Z3, closed) Goran picked design-lead's option A: `gallery.heading` "Glitter, leopard and French" with "French" in italic, `gallery.intro` "Long almond to short round, close up. Open any photo to see it larger." (brief §5). (Z7) crops: G2's 3:2 desktop crop moves its focal point to 50% 60% so the whole upper hand stays in and less empty linen shows; G6's 3:2 desktop crop is accepted as it is (the 1849 px original cannot hold all four leaf nails at 3:2, and the alt stays true); G7's crop stays and only its credit row is corrected (a little red fur remains at the bottom right). (Z8) G3 (grainy satin background, 2 to 4× heavier than the other plates) gets a per-image quality override in the crop table, about AVIF q42 and WebP q65, checked side by side against the default before it ships; every other image keeps AVIF q50 and WebP q75. (Z9) the gallery and studio `sizes` strings measured by the auditor are recorded in Tech §7 for T2.5 and T2.7, so no desktop viewport downloads a 1920 px plate.
