# Tasks: Nails Studio

> Spec-driven flow: **PRD.md** (what and why, acceptance criteria) → **Tech.md** (how) → **design-system.md / design-brief.md** (look and copy) → **this file** (order of work).
> Rules: one batch = one branch = one PR (order below; process in `docs/agents-playbook.md` §3). A task is done when every listed AC is verified and `lint`, `typecheck`, `test` and `build` pass. A task never grows beyond its scope; new work is added here as a new task.
> Status: `[ ]` not started · `[~]` in progress · `[x]` done
> Owners: **DL** design-lead · **FE** frontend-engineer · **MO** motion-3d-engineer · **QA** qa-engineer · **SEC** security-compliance · checks depend on the risk of the batch (see `docs/agents-playbook.md` §3).

## Order of work (from 24 Dec, PRD §10, J13)

| Batch | Tasks | Notes |
|---|---|---|
| **A** | T2.6b | Shade studio on blush. Small, first, because the bottle is lit against its niche |
| **B** | T2.7, T2.8, T2.9, T2.10 | The studio, FAQ, Testimonials, Visit: one plan, one PR |
| **C** | T2.11, T2.12, T5.2 | 404, navigation, metadata |
| **D** | T4.4 | 3D bottle. May run next to B or C, in its own worktree and PR |
| **E** | T4.1, T4.2 | Motion and hero video. T4.1 at its essentials: reveals, icon draw-on, Shade studio colour change; the other micro-motions only if they come cheaply |
| **E2** | T2.3c, T2.9b | Two phone fixes (PRD §10, J22), before F |
| **E3** | T2.6c | Realistic hand in six skin tones in the Shade studio. Mock-up approved 30 Dec: `assets-src/sketches/hand-photo/README.md`. Before F |
| **E4** | T4.1b | The three motions J20 left out, now before the launch (PRD §10, J25). Before F, so the audit covers them |
| **F** | T5.3, T5.3b, T5.4 | One full audit, security, deploy with `noindex` |
| **G** | T5.5 | Case study, right after the deploy (needs live numbers) |
| Later | T3.4, T4.3, T5.1 | The Lottie line is built after the launch (J23). `/styleguide`: Goran decides after the launch whether it is built or dropped. Until then F7.* and F11.* do not block the launch |

## Phase 0: Specification (before any code)

- [x] **T0.1** PRD, Tech, tasks, AGENTS, ai-prompts (English)
- [x] **T0.2** [DL] Two design directions within the logo's identity; Goran picks one
  Done when: Goran has picked a direction.
- [x] **T0.3** [DL] `docs/design-system.md`: tokens (hex), polish palette (10 shades with hex, metalness, roughness), type scale, spacing, radii, shadows, button states, the dark plum section palette
  Done when: contrast of every text/background pair is measured (AA) and Goran approves.
- [x] **T0.4** [DL] `docs/design-brief.md`: layout of every section (desktop and mobile separately), **all English copy in final form** (including FAQ answers, fictional testimonials, case-study outline), image plan, motion plan
  Done when: copy passes the copy sweep with no hits and Goran approves. **No code before this.**
- [x] **T0.5** [DL] Vectorised logo: `logo.svg` (badge, footer), `logo-wordmark.svg` (signature, header), `logo-mark.svg` (favicon)

## Phase 1: Foundations

- [x] **T1.1** [FE] Project config on the existing Next.js 16 app (already created): `output: "export"`, scripts (`typecheck`, `test`, `preview` with `serve`), Prettier, CI workflow · *Tech §3, §10*
  Done when: CI is green on an empty page and `out/` is generated.
- [x] **T1.2** [FE] Tokens in `globals.css` from design-system.md, fonts via `next/font` · *F11.1*
- [x] **T1.3** [FE] `content/*.ts` with types: studio, prices (with durations), offers, shades, faq, testimonials, case-study, copy · *F3.1, F8.1, F8.2*
- [x] **T1.4** [FE] Vitest + `lib/bundle.ts`, `lib/hours.ts`, `lib/look.ts`, `lib/fill.ts` (copy tokens, P1, Tech §2), `lib/price.ts` (shared price formatter, DS §7.7) with tests; also a tested time parser for the `"45 min"` / `"+10 min"` strings (add-ons start with "+"), a way to put the `tel:` link inside the filled `faq.more` sentence, and a tested helper that splits the "·" separators of `services.meta`, `visit.status.*` and `shadeStudio.summary` per brief §2 item 5 (dot `aria-hidden`, hidden comma; the markup with classes lives in `components/`, because `lib/` is not scanned by Tailwind); a test that no `"use client"` file imports `components/icons/registry.ts` (Tech §5) · *F4.4, F6.4, F10.8*
- [x] **T1.5** [FE] Layout: header, footer (concept note, Design system / Case study / portfolio links), mobile bottom bar, skip link, `lib/links.ts` (`tel:`); the portfolio link is left out while `studio.portfolioUrl` is `TODO(link)` · *F1.3, F2.1, N3*

## Phase 2: Sections (static, no animation)

- [x] **T2.1** [FE] Hero with poster `<picture>` (video comes in T4.2); explicit preload for the LCP poster, since React does not preload an `<img>` inside `<picture>` (PRD §10, 17 Dec, R4) · *F2.2, F12.4*
- [x] **T2.2** [FE] Services with icons (static); also adds the leader Arrow to the hero's desktop "See prices" link, which T2.1 shipped without (PRD §10, 19 Dec, H1); needs T3.3b · *F3.3 (markup half; T2.3 verifies the scroll and tab change, PRD §10, 20 Dec, G2)*
- [x] **T2.3** [FE] Prices with ARIA tabs and durations; DS v1.7 secondary hover and pressed roles land first (PRD §10, 17 Dec, R5); plan K1 to K11 (PRD §10, 21 Dec); verifies the F3.3 scroll and tab change with scratch Playwright scripts (K9) · *F3.1–F3.4*
- [x] **T2.3b** [QA] Chore: `e2e/` suite with `@playwright/test` and `@axe-core/playwright` (both pre-approved), ports T2.3's F3.2 and F3.3 checks; axe excludes only `label-content-name-mismatch` on `a[data-prices-tab]` (PRD §10, 20 Dec, R1; 21 Dec, K9)
- [x] **T2.3c** [FE] Prices: all four tabs visible from 320 px (J22, DS §7.6)
- [x] **T2.4** [FE] Offers / Build your bundle: Server Component `Offers` passes the 8 filled results to the React-only client `BundleCalculator`; plan S1 to S14, review Y1 to Y3 (PRD §10, 21 Dec); `e2e/offers.spec.ts` · *F4.1–F4.5*
- [x] **T2.5** [FE] Gallery + lightbox, after T3.1 (needs `content/gallery.ts` and the real images); decisions E1 to E13 (PRD §10, 23 Dec); `e2e/gallery.spec.ts` · *F5.1–F5.4*
- [x] **T2.6** [FE] Shade studio on dark plum: `ShadeProvider`, SVG hand, pickers, `LookSummary` with "Call to book this look", URL sync (no 3D yet, no motion yet); plan J3 to J10 (PRD §10, 24 Dec), hand sketch approved by Goran before the build; F10.1 and F10.3 for the hand only; client JS cap 3.7 KB (PRD §10, 23 Dec, J2) · *F10.1–F10.4, F10.7–F10.9*
- [x] **T2.6b** [DL → FE] Shade studio on light blush, the bottle's niche and ledge stay dark plum (PRD §10, 24 Dec, J12). DL first: roles for the section, gloss highlight and ring on light, the Call's colour within the magenta budget, contrast of every pair, the H2; DS and brief §4.7. The lightbox stays plum · *F10.* unchanged, N1*
- [x] **T2.6c** [FE → MO] Realistic hand in six skin tones instead of the line-drawn one, skin tone picker, rounder almond (PRD §10, J24; DS §3.3, §3.4, §7.10a); mock-up in `assets-src/sketches/hand-photo/` (not in git); client JS cap 0.5 KB · *F10.1–F10.9, F10.11*
- [x] **T2.7** [FE] The studio
- [x] **T2.8** [FE] FAQ with `<details>` + `FAQPage` JSON-LD · *F13.1, F13.2*
- [x] **T2.9** [FE] Testimonials
- [x] **T2.9b** [FE] Reviews: the short quotes stacked below 768 px, no swipe row (J22, brief §4.10)
- [x] **T2.10** [FE] Visit: hours, Open now, SVG map; client JS cap 1.5 KB (PRD §10, 23 Dec, J2) · *F6.1–F6.3*
- [x] **T2.11** [FE] 404, with the bottom bar below 768 px (D22) and the footer with the fictional-brand note (AGENTS rule 6); no route ships without the note (PRD §10, 17 Dec, R7), so the built-HTML checks for the note, `noindex` and `tel:` run over every `out/**/*.html` · *F9.1*
- [x] **T2.12** [FE] Navigation: scroll-spy and smooth scroll; decide the 400% zoom case (PRD §10, 17 Dec, R8); fix the sideways page overflow with enlarged text on phones (Header, Services, Prices) and add a mobile-emulation lightbox test, QA (PRD §10, 23 Dec, J1); JS scrolling must apply `scroll-padding-top` (`--header-h` + 8 px) plus the 8 px `scroll-margin-top` itself; client JS cap 0.9 KB (PRD §10, 23 Dec, J2) · *F1.1, F1.2, F1.4*

## Phase 3: Assets

- [x] **T3.1** [DL] Images (Pexels stock, PRD §10, 22 Dec, Z1; review Z2 to Z9), `pnpm images`, `image-credits.md`; then `content/gallery.ts` (src, size, alt, labels from brief §5.7) written by FE from DL's image list; when the hero posters get AVIF/WebP sources, FE updates the hero preloads to match (`type` on the preload, or preload only the chosen format) so no poster downloads twice (PRD §10, 19 Dec, H3, V1) · *F5.4, N6*
- [x] **T3.2** Hero video (Dreamina), desktop 16:9 and mobile 9:16, the whole originals (J21), WebM + MP4 in `public/video/` · *N2*
- [x] **T3.3** [MO] Custom SVG icon set · *AGENTS: SVG icons*
- [x] **T3.3b** [MO] Icons Arrow (Services rows, "See prices" leader), Close and Chevron (lightbox), same spec as T3.3 · *AGENTS: SVG icons*
- [ ] **T3.4** [MO] `scripts/build-lottie.mjs` → `public/lottie/polish-trail.json`, previewed in a Lottie viewer · *F7.5*

## Phase 4: Motion and 3D (only once everything static is done)

- [x] **T4.1** [MO] Reveal and icon draw-on, hover micro-motions; Shade studio look-change motion: 400 ms fill with the brush mask; other micro-motions where CSS alone does them (DS §3.3, brief §7.1; scope PRD §10, 28 Dec, J20); client JS cap 0.9 KB (PRD §10, 23 Dec, J2) · *N3 (reduced motion)*
- [x] **T4.2** [MO] Hero video: desktop/mobile choice, fade-in over poster, pause/play button, reduced-motion and save-data skip; measure the ink focus ring (3:1) over the 12 desktop frames in the landscape-phone pause/play zone (frame x 85.7 to 96.5%, y 6.7 to 26.5% at the `50% 14%` crop, brief §4.2) and re-check the hero text zones over the frames (PRD §10, 19 Dec, V4); client JS cap 1.0 KB (PRD §10, 23 Dec, J2) · *F12.1–F12.3*
- [ ] **T4.3** [MO] ScrollLottie; client JS cap 0.9 KB for the loader; propose the lazy Lottie budget once measured (PRD §10, 23 Dec, J2) · *F7.1–F7.4*
- [ ] **T4.1b** [MO] Sliding underlines (price tabs, finishes), cat-eye band that follows the pointer and crosses once on touch, Sparkle twinkle (PRD §10, J25); spec first: every "after launch (J20)" in Tech §6, DS §3.3, §7.6, §7.10 and brief §7.1 · *F10.3, N3*
- [x] **T4.4** [MO] 3D bottle (R3F) matching the hero bottle, wired to `ShadeProvider`, lazy mount, fallback; takes over the T2.6 niche as its loading placeholder and adds the drag hint (PRD §10, 24 Dec, J6); client JS cap 0.8 KB for the loader (PRD §10, 23 Dec, J2) · *F10.1, F10.3, F10.5, F10.6, F10.10*

## Phase 5: Styleguide, case study, SEO, verification

- [ ] **T5.1** [FE] `/styleguide` · *F11.1–F11.3*
- [x] **T5.2** [FE] Metadata, OG image, JSON-LD, sitemap, robots, noindex, favicon from `public/brand/logo-mark.svg` (T0.5) replacing the default `app/favicon.ico` · *N4*
- [ ] **T5.3** [QA + auditors] Self-test: screenshots at 375 / 768 / 1440, keyboard only, reduced motion, contrast, Lighthouse, copy sweep, every AC in PRD §7; Safari / iOS check that the hero poster preloads (`imagesrcset`, `media`) work and only one poster downloads (PRD §10, 19 Dec, V1) · *N1–N7*
  Lightbox checks from T2.5 (PRD §10, 23 Dec): VoiceOver and NVDA on open, next and reopen (the counter and caption must not be read twice); a real iPhone (swipe, pinch and pan, notch, scroll lock, a pinch-zoomed dialog that also has to scroll); Android long-press and Back (E13); Firefox (`min()` and `vh` in `sizes`, text-only zoom) and iOS text size; classic scrollbars on Windows; G6 sharpness on a retina screen
  Shade studio checks from T2.6 (PRD §10, 24 Dec): VoiceOver and NVDA announce each pick once and nothing on load (J4); SVG gradients, masks and CSS variables in Safari and Firefox; real Windows High Contrast (swatch fills, selected underlines); at 1024 px with text-only zoom at 200% "Neon pink" and "Peach ombre" overlap by 1.4 px
  Found in the T2.6 audit, older than T2.6: the selected underline of the Prices tabs disappears in forced colours (check the Offers toggles too); sideways page overflow with WCAG 1.4.12 spacing at 1024 px
  From batch C (28 Dec): Tab pressed during a glide to Visit can leave the focused footer link off-screen (375 × 667, about 300 ms after the click); smooth scroll and the SVG favicon in Safari and Firefox; the browser's own text-size setting
  Done when: an AC → pass/fail table is attached to the PR and everything passes.
- [ ] **T5.3b** [SEC → FE] Security review, `public/_headers`, `pnpm audit` · *N8*
- [ ] **T5.4** [FE] Deploy to Cloudflare; the footer links "Design system" and "Case study" ship only when their pages exist (T5.1, T5.5); verify the live URL, enable Cloudflare Web Analytics in production · *F15.1*
- [ ] **T5.5** [DL + FE] `/case-study` with real Lighthouse numbers from T5.4, README with screenshots; `cs.decisions.shadeStudio` still says every nail has a dark outline, untrue since J24: new sentence from Goran first · *F14.1–F14.3*
