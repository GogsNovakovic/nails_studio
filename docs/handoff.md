# Session handoff

> Written 16 Dec 2026 by the orchestrator session so a fresh session can continue without the chat.
> Read this after `AGENTS.md`, `docs/tasks.md` and `docs/agents-playbook.md`. Overwrite it at the next handoff.

## 1. Where we are

**Phase 0, T1.1 to T1.3 and T3.3 are merged** (`main` at `f733384`, PR #8). **T1.4 is in progress** on `feat/t1.4-lib` (`.claude/worktrees/t1.4-lib`): plan approved by Goran on 16 Dec (PRD §10, full plan in §9 below), spec docs updated, no code yet. Next: T1.4 build, then T1.5.

| Task | Status | Notes |
|---|---|---|
| T0.1 to T0.5, T3.2 | `[x]` | Merged to `main` (PRs #1 to #4). Direction A, Menu Card; brief v1.1; logo files in `public/brand/` (§4) |
| T1.1 | `[x]` | Merged (PR #5). Static export, pnpm 12.29.0, Prettier, CI workflow with SHA-pinned actions |
| T1.2 | `[x]` | Merged (PR #6). Tokens in `app/globals.css` from DS v1.5, Bodoni Moda + Figtree via `next/font` |
| T1.3 | `[x]` | Merged (PR #7). `content/*.ts` with exported types and ids for T1.4, plus the Tailwind `@source` change (PRD §10, 15 Dec) |
| T3.3 | `[x]` | Merged (PR #8). 16 icons (+ tipped PolishBottle) in `components/icons/`; QA, spec-reviewer and a11y clean |
| T1.4 | `[~]` | Plan approved (16 Dec, D1 to D8 in PRD §10), docs updated on `feat/t1.4-lib`. Build per §9 |
| All others | `[ ]` | |

## 2. Branches and git

| Branch | Base | State |
|---|---|---|
| `main` | | `f733384`, T3.3 merged (PR #8), pushed |
| `feat/t1.4-lib` | `main` | T1.4 spec commit (decisions D1 to D8, this handoff). **Not pushed** |

Goran pushes and opens PRs himself (PR into `main`, merge commit): give him the commands and PR text. `gh` is not installed.

**Worktrees:** the orchestrator works in `.claude/worktrees/t1.4-lib`; `t1.3-content` was removed on 16 Dec. `.claude/worktrees/t3.3-icons` (merged, has a real `node_modules`) waits for the after-restart cleanup below, plus `git branch -D feat/t3.3-icons`. **Builder worktrees with `node_modules` from 15 and 16 Dec** (`agent-a87b3d984fbdbe95e`, detached T3.3 builder; `agent-ace3bc6d8d46ec338` and `agent-a53a1efed8e106f83`, T3.3 fix runs, branches `worktree-agent-ace3bc6d8d46ec338` and `worktree-agent-a53a1efed8e106f83`): all copied onto the branch, nothing left in them; remove them with the stale ones below. **Stale folders that could not be deleted (15 Dec):** `.claude/worktrees/agent-a22bfcb99d0682f91` (holds the merged `chore/t1.1-config`), `agent-a4f631c86543c478a` (old T1.2 builder, unborn branch) and `agent-a97e0aa267851cf25` (only `node_modules`). `git worktree remove`, `rm -rf` and even `mv` hang in the kernel (`getattrlistbulk`) on directories inside their `node_modules`; Ctrl-C does not stop them, only `kill -9`. They are harmless (gitignored, not scanned by ESLint or Tailwind). After a Mac restart, from the repo root: `rm -rf .claude/worktrees/agent-a22bfcb99d0682f91 .claude/worktrees/agent-a4f631c86543c478a .claude/worktrees/agent-a97e0aa267851cf25 .claude/worktrees/agent-a87b3d984fbdbe95e .claude/worktrees/agent-ace3bc6d8d46ec338 .claude/worktrees/agent-a53a1efed8e106f83 .claude/worktrees/t3.3-icons && git worktree prune && git branch -D chore/t1.1-config worktree-agent-a22bfcb99d0682f91 worktree-agent-a4f631c86543c478a worktree-agent-ace3bc6d8d46ec338 worktree-agent-a53a1efed8e106f83 feat/t3.3-icons`; if it still hangs, run Disk Utility First Aid.

**Harness quirks:** agents with `isolation: worktree` get their own worktree from `main` and **can write only inside it** (16 Dec: an edit to another worktree was refused). For a fix on a branch, tell the builder to `cp` the branch's files from the orchestrator's worktree into its own worktree first, edit there, never run git; then diff, copy the files back, review and commit. Builders that run `pnpm install` there leave a `node_modules` (cleanup below). **`pnpm exec` (e.g. Prettier) in any worktree without `node_modules` silently installs one**; `.claude/worktrees/t1.4-lib` has one since 16 Dec, so remove it after a restart too, or run Prettier from the repo root with the file path. **A plan-only run leaves the worktree unchanged, so the harness deletes it when the agent stops;** resumed builders then work in a scratch clone or recreate the worktree (T1.3: `scratchpad/t13`; T3.3: `.claude/worktrees/agent-a87b3d984fbdbe95e`, detached). Start agents with the working directory at the repo root. Chromium for browser checks: playwright-core in the npx cache (`~/.npm/_npx/e41f203b7505f1fb/node_modules/playwright-core`) with `executablePath` `~/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`; the cached WebKit (2388) does not match that playwright-core (2336). The 5-hour usage limit stopped two checkers mid-run on 14 Dec; resume them with SendMessage after the reset.

**Tooling:** locally pnpm 12.29.0 runs from the nvm Node (`export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`). Verify every branch with the CI sequence in a fresh clone: `pnpm install --frozen-lockfile`, `lint`, `typecheck`, `test`, `build`, `test -f out/index.html`, plus `format:check`. **Never run pnpm through a symlinked `node_modules`** (it rewrote the clone's links in one QA run). QA's `grep.sh` uses `git ls-files`, so untracked files are skipped silently.

**Reusable checks (scratchpad, not in the repo; port to Vitest in T1.4):** `scratchpad/checks/run-all.sh <repo>` (builder) and `scratchpad/qa-t13/run-qa.sh <repo>` (QA) for content; `scratchpad/icons/check.mjs` and `scratchpad/qa-t33/` for icons. 16 Dec re-review scripts (newer, same loaders with `SRC`/`BUILD` env): `qa-t33b/` (markup, geom, perpath, regress, sheets) and `a11y-t33b/` (half, pairs, gapprobe, width) in `/private/tmp/claude-501/s/396049696259/scratchpad/`. The older scratchpad is `/private/tmp/claude-501/s/387418674701/scratchpad/`; both are cleared by a reboot: the lists of checks to port are in the QA reports summarised in §7.

## 3. Decisions from these sessions (all in PRD §10)

- 11 Dec: T0.4 approved; design-system v1.3; favicon from the logo mark (T5.2); keep the real logo badge with a signature script.
- 12 Dec: T0.5 picks (Great Vibes signature, badge colourway B in the footer at 156 px, header shows the signature alone); T0.5 approved, DS v1.4.
- 12 Dec: `lib/fill.ts` (P1) assigned to T1.4.
- 12 Dec: T1.1 plan: npm to pnpm 12.29.0; `test` placeholder until T1.4; `typecheck` = `next typegen && tsc --noEmit`; create-next-app SVGs deleted; `format:check` script; no `start` script (use `pnpm preview`); `cacheComponents` and `partialPrefetching` off (required by static export).
- 12 Dec: `prettier` approved as a dev dependency; `<html lang="en">` replaces `en-IE` (copy stays Irish/British English).
- 12 Dec: T1.1 review: ESLint ignores `.claude/**` and `assets-src/**`; `.claude/worktrees/` gitignored; CI actions pinned to commit SHAs (checkout v7.0.1, pnpm/action-setup v6.1.1, setup-node v7.2.0) with `persist-credentials: false`; `format:check` stays out of CI until T1.2 leaves the tree formatted; no Dependabot in T1.1.
- 13 Dec: T1.2 plan: DS v1.5 names three disabled roles (`disabled-fg`, `disabled-fg-outline`, `disabled-border`); "(not used)" plum roles live on `:root` only, `--contour` on plum only; Tailwind default colour, radius, shadow, text-size and ease themes removed; global `:focus-visible` ring in T1.2; create-next-app classes removed (incl. `antialiased`); metadata stays until T5.2; `/styleguide` comes in T5.1 and the AGENTS "appears on /styleguide right away" rule applies from T5.1 on.
- 14 Dec: T1.2 review: Tailwind source list (since 15 Dec only `app` and `components`, `components/icons` excluded, see below); `[data-surface="plum"]` paints its own background and text; hand-written CSS reads roles with `--theme(--color-x inline)` or `--x`, **never `var(--color-x)`** (it would keep the light value inside plum, DS §1.4, §7.12); font tokens in `@theme inline`; inset, drop and text shadows also removed.
- 14 Dec: T1.3 plan: `lib/price.ts` (shared price formatter) is T1.4; no geo in `studio.ts`; `content/gallery.ts` moves to T3.1 (written by FE from DL's image list); `lib/links.ts` is T1.5; `fill` throws only on an unknown content id or a missing runtime key, token names may contain dots, brief §2 lists `{value}` `{nn}` `{ratio}` `{background}` `{cs.*}`; `SectionId` union with numbers 01 to 09 in `content/copy.ts`; shade names sentence case; times stay DS strings; portfolio `TODO(link)`.
- 14 Dec: T3.3 plan: icons drop `vector-effect` (it breaks `pathLength` draw-on at every size but 48 px); size via unitless `--icon`, `stroke-width` = 60 / `--icon`; `animated` defaults true; icons fully drawn at rest with `data-part` hooks; new task T3.3b (Arrow, Close, Chevron); `PolishBottle` `tipped`; 3D component renamed `PolishBottleModel`; Play/Pause no micro-motion; no icon barrel; nail outlines shared with `NailHand` via `components/icons/nail-shapes.ts`.
- 15 Dec: T1.3 review: T2.5 runs after T3.1; "Nails Studio" written literally in `content/copy.ts` strings (the footer badge `alt` still reads `studio.name`); French smile at 72% measured from the cuticle (`smileFromCuticle`, DS §3.3); `cs.results.rows` stays 11 entries (revisit in T5.5); T1.4 also delivers the time parser, the `tel:` link inside `faq.more` and the "·" separator helper; T1.5 leaves the portfolio link out while it is `TODO(link)`.
- 15 Dec: Tailwind scans only `app` and `components`, with `@source not "../components/icons"`; `content/` and `lib/` are not scanned (their words became unused utilities). A `lib/` helper must not emit class names; markup with classes lives in `components/`. Icons carry no Tailwind classes; their motion CSS is hand-written on `data-icon` / `data-part` (Tech §3, §5).
- 15 Dec: T3.3 review: every icon `<path>` is one continuous stroke (one subpath), so the per-path stagger gives the pen order; Hand fingertips spread for 32 px. T4.1 notes are in Tech §5.
- 16 Dec: T3.3 re-review: Hand, Lash and Wax are used at 32 px and up; the PolishBottle tilts at most 8° (10° ceiling) in T4.1; `DrawOnView` removes its draw class once the draw-on ends; `nail-shapes.ts` takes its ids from `ShapeId` in `content/shades.ts` (type-only import).

## 4. The logo (T0.5), in one place

| File | What | Where | Magenta at that size | Cap |
|---|---|---|---|---|
| `public/brand/logo-wordmark.svg` | "Nails Studio" in Great Vibes, "Nails" magenta-600, "Studio" stone-500 | Header, **46 px tall from 1024 px** (219 × 46), **27 px tall below 1024 px** (about 128.5 × 27); set the height, let the width follow | 815.1 / 281.0 px² | 1,200 / 300 |
| `public/brand/logo.svg` | Badge: ring, lotus with rules, signature, hand with magenta almond nails, polish brush and bottle, swoosh | Footer, **156 × 156 px** at every width | 1,023.4 occlusion-aware, 1,149.5 upper bound | 1,200 |
| `public/brand/logo-mark.svg` | Ring and lotus | Favicon source only (T5.2), not shown on the page | 238 px² at 36 × 36 | |

- Generated by `assets-src/logo/build/build-brand.mjs`, checked by `check-brand.mjs` (gitignored folder, fonts and OFL inside). Never edit the SVGs by hand. `logo-mark.svg` is never regenerated.
- Great Vibes exists only as outlines; it is never loaded as a web font.
- Credits: `docs/image-credits.md` row for `public/brand/*.svg`.
- Source of truth: DS §1.1 (roles), §2 (allowed list, measurements), §7.16 (header), §12 (render caps); brief §4.1, §4.12.

## 5. Magenta budget and P1 to P6, in one list

- **Budget:** magenta under 3% of any screen at 1440, 1024, 768 and 375 px. Basis (v1.3): below 768 px the area **above the bottom bar** (375 × 603 = 226,125 px², 3% = 6,783.75 px²); from 768 px the full viewport. Bottom bar and focus rings excluded. Screen totals use the **allowances** (header wordmark ≤ 300 below 1024, ≤ 1,200 from 1024; badge ≤ 1,200; Lottie ≤ 50 first frame, ≤ 700 mid-page below 768), not the measured values. DS §2.
- **Measured screens:** hero 2.87% at 375, 1.68% at 768, 1.73% at 1024, 1.05% at 1440 (DS §2); Offers 2.26% (brief §4.5), Visit 0.73% (brief §4.11), footer 1.76% (brief §4.12) at 375.
- **P1** `fill(text, runtime?)` in `lib/fill.ts`, unit tested: brief §2, §9; Tech §2.
- **P2** no magenta button in the Offers band at any width; no magenta Call in Visit below 768 px; compact icon-free primary Call on the mobile 404: DS §2, §12; brief §4.5, §4.11, §4.14.
- **P3** the Lottie holds at most 700 px² of magenta at any scroll position below 768 px: DS §12; brief §4.5, §7.2.
- **P4** the Lottie layer is **clipped** (not faded) out of the plum Shade studio section: DS §2, §8.3; brief §7.2; Tech §4.
- **P5** phone 089 011 0418 and address Unit 5, Hosiery Yard, Balbriggan, Co. Dublin (no Eircode): PRD §2; brief §8, §5.1.
- **P6** hero sizing, mobile poster `clamp(180px, calc(100svh − 270px), 300px)`, Call above the lead on mobile: brief §4.2; Tech §7.

## 6. Constraints later tasks must respect

All are in DS §12 unless noted.

- **Every task:** `pnpm format` on touched files; the whole tree is Prettier-clean since T1.2, so `format:check` can join CI (propose a Tech §10 change to Goran). Components use semantic utilities (`bg-page`, `text-fg`, …), never palette names or hex; plum components never use roles marked "(not used)" on plum (band, leader, focus-media, open, closed, marble-vein), which inherit light values there. Never `outline-none`/`outline-hidden` on focusable elements (DS §7.12); QA greps for it in T5.3.
- **Before any deploy:** do not connect Cloudflare auto-deploy until the layout has `noindex` and the fictional-brand footer note (AGENTS rule 6; T1.5 / T5.2). `layout.tsx` still carries create-next-app metadata (T5.2 replaces it from `content/`).
- **Performance (Tech §8):** the empty page already ships about 176 KB gzip of client JS (Next 16 + React 19 baseline) against the < 120 KB target. Re-measure on the T2.1 build, then Goran decides whether to keep or re-baseline the target. Three latin fonts are preloaded (117 KiB, incl. Bodoni italic 53.6 KB for the one italic hero word): in T2.1 run Lighthouse with and without the italic preload and keep it only if LCP/CLS favour it. Measure CLS on an emulated Android build too (the size-adjusted fallbacks use Times New Roman and Arial, which Android lacks).
- **T1.5 typography:** Tailwind's default `--font-sans`/`--font-mono` still exist, so `font-sans`/`font-mono` give non-DS stacks; decide in T1.5 whether to reset them. Revisit `antialiased` with real text.
- **T4.1 motion:** add the `prefers-reduced-motion` override for the `--duration-*` tokens together with the component rules (DS §8.2). Icon motion per Tech §5: hidden state `1 2` / `1.001` from a class `DrawOnView` adds after hydration and removes when done; transforms in viewBox units (Gift's 3 px lift at 24 px is 6 units); bottle tilt ≤ 8°; Lash blink stops at `scaleY(0.15)`; a 6° finger flex opens the Hand's knuckle joints by 0.65 px at 32 px (under the line width, accepted).
- **T5.1 styleguide:** Tailwind drops unused theme variables from the output, so the styleguide must reference every token (or use `@theme static`) to show them all (F11.1); demo `contour` inside a plum wrapper only. Icons at 20 to 48 px (brief §4.15): Hand, Lash and Wax read poorly below 32 px and the tipped bottle's drop blurs into the cap at 20 px; that is expected, they are used at 32 px and up (tipped at 96 px).
- **T1.4 lib:** import types and ids from `content/` (all exported, `as const satisfies`); port the T1.3 QA checks to Vitest (list in QA's T1.3 report: PRD §2.1 parse, brief §5 both ways, tokens, selectors vs brief "Today", F8.2 mutation, `lash-time` guard, format regexes, hours, shades vs DS, hygiene, `measurements` keys) and the T3.3 icon checks (attributes, one subpath per path, `maxPaths`, parts and pivots, Hand nails baked from `NAIL_SHAPES.almond`, `NAIL_SHAPES` keys equal `shapes` ids, `tipped`, source hygiene, no client import of `registry.ts`). `Duration` accepts "+10 min" as `${number} min` too, so selectors check the leading "+" at runtime. `faq.lash-time` relies on both Russian Volume sets being 120 min. Footer badge `alt` uses `studio.name` (brief §4.12).
- **T1.5 layout:** header wordmark and footer badge at the render caps in §4 above; header layout per DS §7.16 (anchors from 768 px, 8 px padding and gaps, compact Call; nothing but the wordmark below 768 px, the bottom bar carries Call).
- **Sections (P2):** see §5.
- **Hero (brief §4.2, DS §9):** headline "Pick a *colour*, then ring us", two lines at every width 320 to 1440; desktop text inside the safe box x 50 to 94%, lead and links above frame y 70%, headline above y 82%; mobile hero Call compact without icon.
- **Gallery:** no full-bleed plates on mobile (DS §5.2). Final alt text checked against the real photo in T3.1 (brief §5.7).
- **T3.4 Lottie:** first frame ≤ 50 px² of magenta; ≤ 700 px² at any scroll position below 768 px (P3); clipped out of plum (P4, DS §8.3); line centre 6 px from the right edge below 768 px and 10 px at 768 to 1023 px, motif dots 6 px (focus-ring clearance in DS §5.2 depends on these).
- **T4.4 3D:** niche stays plum-800; rim edge-strip check on the live canvas and all ten fallback AVIFs (DS §3.4); auto-rotate ≤ 5 s (Tech §6).
- **T5.2:** favicon from `logo-mark.svg`, replacing `app/favicon.ico`.
- **T5.3 QA:** re-measure the magenta budget on the built pages at the QA viewports (DS §2 basis), including the logos at their real rendered sizes, and the hero text contrast (DS §10.4).
- **T5.4 / T5.5:** every `{cs.*}` number is measured in T5.4 and stored with its date (brief §5.10).

## 7. Open items and what waits on Goran

- **Waiting on Goran:** nothing until T1.4's PR. Restart the Mac only after T1.4 merges (the scratchpad QA scripts are the source for the ports), then run the cleanup in §2.
- **Open:** Goran's portfolio URL is `TODO(link)` (`studio.portfolioUrl`, `footer.portfolio`); T1.5 leaves the link out until he supplies it, T5.2 at the latest.
- **Watch in T1.5:** the badge hand line is about 1 px at 156 px; check it on a real 1x screen in the footer.
- **Possible later chores (not scheduled, ask Goran):** Dependabot for `github-actions` to keep the SHA pins current; `@types/node` is `^20` while Node is 26; `.nvmrc` is `26` (major only) while local is 26.14.0; `pnpm preview` could add `NO_UPDATE_CHECK=1` and `-l tcp://localhost:3000`; optional pnpm hardening (`minimumReleaseAge`). When `sharp` arrives (T3.1), allow only it in `pnpm-workspace.yaml` `allowBuilds` if pnpm reports an ignored build.
- **Optional nit (spec-reviewer):** the DS v1.5 changelog line could split the 14 Dec items into their own "14 Dec addendum" sentence.
- No unfixed review findings on T1.3 or T3.3.

## 8. Next 3 steps

1. **T1.4 build** per §9: docs are done; run frontend-engineer (lib + colocated tests, Vitest setup, CI), then qa-engineer (ports in `tests/`, AC table), spec-reviewer in parallel; fix loop; `[x]`, handoff, PR text for Goran.
2. **T1.5, frontend-engineer:** layout (header, footer with the fictional-brand note, mobile bottom bar, skip link) per §6.
3. **Phase 2 sections from T2.1** (plans need Goran's ok from Phase 2 on), with the T2.1 performance checks in §6.

## 9. T1.4 approved plan (Goran, 16 Dec; decisions in PRD §10)

Written by frontend-engineer, plan only. Branch `feat/t1.4-lib`. All approved as recommended (D1 to D8 option A).

1. **Vitest (FE):** `vitest@5.1.2` and `vite@8.4.4` exact-pinned dev deps, `@types/node` `^26` (D1). `vitest.config.mts`: `environment: "node"`, `globals: false` (tests import from `vitest`, so `tsc` checks them), `include: ["lib/**/*.test.ts", "tests/**/*.test.ts"]` (the default glob would collect `.claude/worktrees/*`), `resolve.alias` `@` → repo root, no jsdom, no React plugin (set the automatic JSX runtime only if Vite does not pick up `jsx: react-jsx`), `process.env.TZ = "Pacific/Kiritimati"` at the top so local-time getters in `lib/` fail. `test` script → `vitest run`. CI gains `format:check` after Install (D5). Check that a throwaway failing test makes `pnpm test` exit 1, then remove it. Read `node_modules/next/dist/docs/app/guides/testing/vitest.md` first.
2. **`lib/` (FE, colocated `lib/*.test.ts`)**, no React, no class names, data from `content/`:
   - `price.ts`: `formatPrice(p)` → `"€25"`, `"€1–5 per finger"` (plain template, en dash, no spaces); `formatPriceParts(p)` → `{ amount, unit? }` for PriceRow; throws on non-integer, negative, NaN (D8c). `parseDuration("45 min" | "+10 min")` → `{ minutes, addOn }`, regex `^(\+)?([1-9]\d*) min$`, throws otherwise.
   - `bundle.ts`: `getDiscount(selection: Iterable<BundleCategory>)` → `{ kind: "discount"; offerId; value; line }` or `{ kind: "hint"; hint }`; exact set match against `offers`, duplicates and order ignored, never 0 (D8h). Test all 8 combinations (F4.4).
   - `hours.ts`: pure, `now: Date` injected, `hours = studio.hours`; Dublin weekday and minutes from `Intl.DateTimeFormat("en-GB", { timeZone: studio.timeZone, hourCycle: "h23" }).formatToParts`. `isOpenNow(now)` → `{ open: true; closeTime } | { open: false }` (open inclusive, close exclusive); `nextOpening(now)` → `{ day, openTime }` (later the same day still names the day, brief §5.8); `visitStatus(now)` → `{ key, runtime }` for `fill(copy.visit.status[key], runtime)`, day names from `copy.visit.status.dayNames`. Tests: the six F6.4 cases in GMT and IST; DST weekends Sat 2026-10-24 / Mon 2026-10-26 and Sat 2027-03-27 / Mon 2027-03-29 (e.g. `2027-03-29T08:59Z` closed, `09:00Z` open); both changeover Sundays closed with "opens Monday 10:00"; Saturday 18:00 rolls to Monday. No bank holidays (D8g).
   - `look.ts`: `parseLook(search: string | URLSearchParams)` falls back per field, silently, exact case-sensitive match against `shades`, `shapes`, `finishes`, first value of a repeated param (D8a); `serializeLook(look)` always `shade=…&shape=…&finish=…`, no "?" (D8b); `lookLabels(look)`. Tests incl. the round trip for all 10 × 3 × 4 looks (F10.8).
3. **`fill.ts` (P1, D4, D6):** one single-pass tokenizer for `{name}` (dots allowed) and `{kind:id}` (`price` via `formatPrice`, `time`, `offer`, `phone`); runtime map `Readonly<Record<string, string | number>>`; throws on unknown kind, unknown content id, missing runtime key, or a leftover role id. `fill(text, runtime?)` and `fillParts(text, runtime?, { keep: ["phone"] })` (segments; `fill` is the join of the same parts). Exported selectors `standaloneItems`, `fromItem` (throws on a range price, D8d), `shortestItem`, `longestItem` (ties: first in menu order, D8e), `withDerivedIds(text, categoryId)`. `splitMeta(filled)` splits on " · ", throws on an empty segment. Tests: `services.meta` per category equals brief §5.8 "Today" exactly; the Waxing tie gives `waxing.eyebrow-wax`; every throw path; `faq.more` parts; `splitMeta` on all three meta keys.
4. **Ports (QA, `tests/`, D2, D3, D7):** plain `.test.ts` reading sources and docs with `fs`; icons rendered with `renderToStaticMarkup` and a small tag parser, no jsdom.
   - `tests/content.test.ts` (T1.3 QA): PRD §2.1 tables field by field; PRD §2 hours; phone format and E.164; no geo or Eircode; `portfolioUrl` stays `TODO(link)`; every content token resolves through `fill` with a full runtime map; `cs.*` tokens equal `measurements` keys, value and `measuredOn` null or set together; `lash-time` guard; format regexes; shades vs DS §3.2 and URL enums; F8.2 mutation via `vi.doMock`; F8.1 and hygiene scans (no "€", phone, "NN min", "NN%" outside `content/`; no em dash, banned phrase, curly quote, double or trailing space, `#000`/`#fff`, hex outside `shades.ts`/`globals.css`; no "use client" in `content/`; no TODO except `TODO(link)`); the 22 negative type cases as `// @ts-expect-error`; brief §5 both ways with the judged keys as an allowlist.
   - `tests/icons.test.ts` (T3.3): root attributes, no `vector-effect`, only svg/g/path, `pathLength="1"`, no per-path overrides except the nail fill hook; path count = `maxPaths`, one subpath per path; `data-part` names, order, pivots; drawn at rest (only the upright drip hidden); `data-icon`, `data-animated`, `className`; aria; source hygiene; nail outlines = `NAIL_SHAPES`, keys = `shapes` ids; Hand nails affine copies of `almond` (residual < 0.01); `tipped`; registry = the AGENTS set of 16; no barrel.
   - `tests/client-imports.test.ts` (Tech §5): files whose first statement is `"use client"`, transitive relative and `@/` imports, fail on reaching `components/icons/registry.ts` (D8f), plus a fixture proving the walker fails.
   - Manual or Playwright later: the icon bbox check, US spellings and AI-filler words.
   - Sources for the ports (cleared by a reboot): `/private/tmp/claude-501/s/387418674701/scratchpad/qa-t13/`, `.../icons/check.mjs`, `.../qa-t33/`, and `/private/tmp/claude-501/s/396049696259/scratchpad/qa-t33b/`, `qa-t33c/`. Builder agents may not see them from their sandbox; then work from this list.
5. **AC map for the PR:** F4.4 8-combination test; F6.4 six cases plus DST and the TZ guard; F10.8 `parseLook`; P1 fill and selectors; DS §7.7 `formatPrice`; tasks extras (duration parser, `fillParts` for `faq.more`, `splitMeta`, registry guard); F8.1 and F8.2 via the ports; gates `format:check`, `lint`, `typecheck`, `test`, `build`, `out/index.html` in a fresh clone. No UI, so no screenshots.
