# AGENTS.md

Instructions for AI agents (Claude Code and others) working in this repo. `CLAUDE.md` contains only `@AGENTS.md`, so this file is the single source of truth.

## The project in one paragraph

A static one-page site for **Nails Studio**, a fictional nail and lash salon in Balbriggan (Co. Dublin), built as a portfolio concept: Next.js 16 static export, Tailwind 4, TypeScript, no backend and no booking. The visitor's primary action is **calling the salon**. The name, address, phone and reviews are fictional; never mention any real salon.

## Spec-driven workflow (required)

Order of sources of truth: `docs/PRD.md` (what, acceptance criteria F*/N*) → `docs/Tech.md` (how) → `docs/design-system.md` and `docs/design-brief.md` (look and copy) → `docs/tasks.md` (order).

This is a portfolio project, not a client job: keep the quality of what visitors see and keep the process around it light (PRD §10, 24 Dec, J13).

1. **Work only on a batch from `docs/tasks.md`** ("Order of work"). Mark its tasks `[~]` when you start and `[x]` when done.
2. **One short plan per batch before any code** (at most 10 lines): files, ACs, how you will verify them, and every question for Goran at once. Wait for his "ok".
3. **Goran decides look, copy and scope**, plus new packages, a JS cap that would be exceeded, and anything public. Agents settle the rest themselves within the design system (spacing, accessibility, technical detail) and list those choices in the PR. Never invent copy, prices or facts: if they are missing, ask.
4. **One batch = one branch = one PR.** No drive-by "improvements" outside the scope.
5. **PR description** contains: the task IDs, the list of ACs with how each was verified (test, screenshot, manual), and the choices the agents made.
6. **When the spec changes**, update the document in `docs/` first, then the code. PRD §10 logs only decisions that change the product; layout values go straight into the design system, and nothing is written in two places.
7. No code until T0.3 and T0.4 are approved.

## Agent team

Subagents live in `.claude/agents/`; roles, file ownership, the per-task loop and ready-made prompts are in `docs/agents-playbook.md`.

- The main session orchestrates and delegates; it does not write application code.
- Builders (`frontend-engineer`, `motion-3d-engineer`) only edit the folders they own and work in their own worktree.
- Checkers (`qa-engineer`, `spec-reviewer`, `a11y-perf-auditor`, `security-compliance`) verify; only QA may write, and only tests.
- Which checkers run depends on the risk of the batch (playbook §3). A batch is merged only when the gates are green, every AC has evidence and no blocker or major finding is open.

## Language

- Docs, code, comments and commit messages are in English.
- **All site copy is Irish/British English.** `lang="en"` on `<html>` (Goran, 12 Dec), British spelling (colour, centre), prices formatted `€25`.

## Commands

```bash
pnpm dev          # local server
pnpm build        # static export to out/
pnpm preview      # serve out/
pnpm lint
pnpm typecheck
pnpm test         # Vitest (lib/, tests/), from T1.4
pnpm format       # Prettier, write
pnpm format:check # Prettier, check only
pnpm images       # optimise images from assets-src/
pnpm og           # regenerate public/og.jpg (share image)
pnpm bottle       # re-render the 3D bottle's static images (build before and after)
pnpm lottie       # regenerate public/lottie/polish-trail.json
pnpm video        # encode hero video
```

`pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` must pass before every commit.

## Structure: what goes where

- `content/*.ts`: **all** content (prices, durations, hours, phone, FAQ, testimonials, copy). Components never contain hard-coded prices, numbers or sentences.
- `components/sections/`: one file per section, in PRD order.
- `components/shade/`: Shade studio state, the hand and the pickers.
- `components/three/`: 3D only.
- `components/icons/`: custom SVG icons as React components.
- `components/motion/`: `HeroVideo` (video and pause/play), `OnView` (section reveals and icon draw-on); later `ScrollLottie`.
- `lib/`: pure functions (`hours.ts`, `open-hours.ts`, `bundle.ts`, `look.ts`, `look-url.ts`, `schema.ts`, `links.ts`, `fill.ts`, `price.ts`) with unit tests.

## Hard rules

1. **No server.** No API routes, server actions, middleware or anything that does not work with `output: "export"`.
2. **Server Components by default.** `"use client"` only for the components listed in `Tech.md` §2.
3. **Copy ships verbatim** from `docs/design-brief.md` into `content/`. Do not paraphrase or write new sentences. If copy is missing, put `TODO(copy)` and say so.
4. **Only invent what the PRD allows:** name, address, phone, durations and sample reviews. No invented awards, certificates, real brand logos or statistics ("1000+ happy clients").
5. **Prices and data only from `content/`** (PRD §2). Never change prices.
6. **The fictional-brand note** stays in the footer, and `noindex` stays until Goran says otherwise.
7. **No em dashes (—)** in site copy. Use a comma or a full stop.
8. **No new packages without asking.** Read `package.json` first, then ask Goran. Already approved in the spec: `lottie-web`, `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` (dev), `vitest`, `sharp`, `prettier`, `prettier-plugin-tailwindcss`, `@playwright/test`, `@axe-core/playwright`, `lighthouse` (dev), `serve` (dev, pinned, for `pnpm preview`), `vite` (dev, pinned, Vitest's peer).
9. **Images:** Goran's own, Unsplash / Pexels (licence allows commercial use) or AI-generated only. Record every third-party or AI asset in `docs/image-credits.md` (URL, author, licence). Never images from Google or real salons.
10. **Never pure `#000` or `#fff`.** Use tokens from `globals.css`.

## Design rules

- **Identity:** from Goran's logo (`assets-src/logo/`): blush pink, magenta, warm grey, lotus motif, hand with polish. Marble as a subtle background texture, magenta only for accents, links and CTAs. None of the gradients or glow from the AI-generated logo; everything clean and thin.
- **One dark stage:** the niche behind the 3D bottle in Shade studio is deep plum so glass and polish stand out. The section around it is light blush, like every other section is light (Goran, 24 Dec, J12). The lightbox stays plum.
- **Signature:** the scroll-following Lottie (polish brush painting a line through the page). The 3D bottle is the second peak, but only inside its section. Everything else is quieter.
- **No two adjacent sections share a skeleton** (e.g. eyebrow + heading + card grid twice in a row).
- **Mobile is its own design**, not a squeezed desktop. Test at 375 px. Sticky bottom bar (Call · Prices · Hours) on mobile only.
- **References (Lanotte):** we take patterns (eyebrow labels, image + text split blocks, price list with dot leaders, masonry gallery, video hero), not their look or content.

## SVG icons

- Draw them yourself, by hand. Do not copy from libraries.
- `viewBox="0 0 48 48"`, `fill="none"`, `stroke="currentColor"`, `stroke-linecap="round"`, `stroke-linejoin="round"`. **No `vector-effect`:** with `pathLength="1"` it makes the draw-on wrong at every size but 48 px (measured, 14 Dec). The rendered size comes from the CSS variable `--icon` (a unitless number of px, default 24, set with e.g. `[--icon:32]`, never `[--icon:32px]` and never `size-*`), and `stroke-width` is `60 / --icon` in viewBox units, so the line is 1.25 px at every size.
- Every `<path>` is one continuous stroke (a single subpath), so the per-path draw-on and its stagger are correct; as few strokes as possible, elegant curves, optically balanced at 20, 24, 32 and 48 px.
- Every icon accepts `className` and `animated?: boolean`.
- **Interaction (required wherever there is a graphic):**
  - on entering the viewport: the line draws itself (`pathLength="1"`, `stroke-dashoffset` 1 → 0, `--duration-draw` 800 ms, `--ease-pen`, 80 ms stagger per path in document order, DS §8.1);
  - hover / focus-visible / tap: one meaningful micro-motion tied to the icon (a lash blinks, a bottle tilts and drips, a brush makes a stroke, the clock hand moves, the pin hops);
  - only `transform`, `opacity`, `stroke-dashoffset`; ≤ 400 ms.
  - Exception: Play and Pause have no micro-motion of their own; the icon swap and the button's pressed scale are the feedback (Goran, 14 Dec).
- Icons are fully drawn at rest (no-JS and reduced motion see complete icons); `animated` defaults to `true`. Moving parts are `<g data-part="…">` groups with their pivot set; T4.1 adds the motion.
- Set: Lash, PolishBottle (with `tipped` for the 404), Foot, Wax, Clock, Pin, Phone, Gift, Sparkle, Heart, Play, Pause, plus the three nail outlines Almond, Coffin, Square (Shade studio shape buttons, sharing their paths with `NailHand`). T3.3b adds Arrow (points right), Close, Chevron (`direction` `"left" | "right"`, default `"right"`).

## Lottie

- `public/lottie/polish-trail.json` is **generated** by `scripts/build-lottie.mjs` (`pnpm lottie`). Edit the script, never the JSON by hand. Commit both.
- ≤ 150 KB, colours mirror the tokens, shape layers and trim paths only, no images or fonts inside the JSON.
- Loaded lazily (`next/dynamic`, `ssr: false`), scroll-linked via `requestAnimationFrame`.
- `prefers-reduced-motion` → static last frame. `aria-hidden="true"`, `pointer-events: none`.
- Never covers text or buttons; on mobile it sits at the screen edge and is narrower.

## Shade studio and design system

- One source of colour: tokens in `app/globals.css` + the polish palette in `content/shades.ts`. Never a hex in a component.
- `ShadeProvider` is the only state for colour, shape, finish and skin tone; `NailHand`, `LookSummary` and the 3D bottle only read it.
- URL sync uses `lib/look.ts` (client code imports only its data-free core, `lib/look-url.ts`) and `history.replaceState`; invalid query values fall back to defaults silently.
- "Call to book this look" is always visible under the summary.
- From T5.1 on, every new component or token also appears on `/styleguide` right away (T5.1 builds the page and shows everything that exists by then).
- `assets-src/reference-only/` holds third-party photos: look at them for style only, never copy them into `public/`.

## 3D (Shade studio)

- Only in `components/three/`, never in the hero (the hero is a video).
- The bottle matches the hero video bottle (square body, blush-pink cap). Compare against `public/video/hero-desktop-poster.jpg`.
- Lazy mount, paused when off-screen, static fallback. Details in `Tech.md` §6.
- Polish colours only from `content/shades.ts`.

## Hero video

- Poster `<picture>` in static HTML is the LCP element; the video fades in over it.
- Desktop or mobile source chosen on the client; no video at all with reduced motion or save-data.
- Visible pause/play button is required (WCAG 2.2.2).

## Motion in general

- Animation is added **last**, after layout and typography are done.
- Subtle: fade + 8–16 px offset, 500–700 ms. No bounce.

## Accessibility and quality (definition of done)

Every batch meets this list. Contrast is measured for new colour pairs only. Lighthouse, the full accessibility audit and the checks on real devices run once, in T5.3, and for the 3D bottle and motion batches.

- [ ] Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1`, correct heading order
- [ ] Visible focus on everything interactive, the whole page works with the keyboard alone
- [ ] Price tabs follow the ARIA tabs pattern, lightbox has a focus trap and `Esc`
- [ ] Contrast measured (AA), not guessed, including text over the hero video frames
- [ ] `prefers-reduced-motion` checked
- [ ] Every image has `width`/`height` and a meaningful English `alt`
- [ ] Screenshots at 1440 px and 375 px reviewed before handing over
- [ ] Lighthouse mobile meets the targets in `Tech.md` §8
- [ ] Every AC of the task verified and listed in the PR
- [ ] No em dashes or AI phrases in copy. Banned: "elevate", "unleash", "seamless", "nestled", "look no further", "indulge", "pamper yourself", "transform your look", "where beauty meets", "experience the difference", "we pride ourselves", "state-of-the-art", "your one-stop", "take your nails to the next level"
- [ ] No generic AI look: purple gradients, glassmorphism cards everywhere, three identical cards with an icon in a circle, emoji as icons, centred text in every section

## Git

- Branches `feat/*`, `fix/*`, `chore/*`, PR into `main`, never push straight to `main`.
- Conventional Commits: `feat(prices): add tabbed price list`.
- Never commit `assets-src/`, `.env*`, `out/`.

## When unsure

Ask Goran briefly, with 2–3 options and a recommendation. Do not invent data beyond what the PRD allows.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
