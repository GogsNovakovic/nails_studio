# Session handoff

> Written 14 Dec 2026 by the orchestrator session so a fresh session can continue without the chat.
> Read this after `AGENTS.md`, `docs/tasks.md` and `docs/agents-playbook.md`. Overwrite it at the next handoff.

## 1. Where we are

**Phase 0 and T1.1 are merged. T1.2 is done** on `chore/t1.2-tokens`, waiting for Goran to push and open the PR. Next are T1.3 + T1.4 with T3.3 in parallel.

| Task | Status | Notes |
|---|---|---|
| T0.1 to T0.5, T3.2 | `[x]` | Merged to `main` (PRs #1 to #4). Direction A, Menu Card; brief v1.1; logo files in `public/brand/` (§4) |
| T1.1 | `[x]` | Merged (PR #5, `c778279`). Static export, pnpm 12.29.0, Prettier, CI workflow with SHA-pinned actions; GitHub Actions run green |
| T1.2 | `[x]` | Tokens in `app/globals.css` from DS **v1.5**, Bodoni Moda + Figtree via `next/font`. QA 9/9 ACs pass (twice); spec-reviewer approved; a11y-perf-auditor no blockers (60 DS §10 contrast pairs recomputed). **Merge only once the PR's GitHub Actions run is green** |
| All others (T1.3 to T5.5) | `[ ]` | |

## 2. Branches and git

| Branch | Base | State |
|---|---|---|
| `main` | | `c778279`, T1.1 merged (PR #5), pushed |
| `chore/t1.2-tokens` | `main` | `b62b192` spec, `26a8eba` DS v1.5, `c2dd0f9` tokens and fonts, `cf56dd4` review spec, `86a3f2e` DS follow-up, `bc120de` review fixes, then the tasks/handoff commit. **Not pushed** |

Goran pushes and opens PRs himself (PR into `main`, merge commit): give him the commands and PR text. Commit only when he asks in that session. `gh` is not installed.

**Worktrees:** builders work in `.claude/worktrees/` (gitignored and ESLint-ignored). The orchestrator's worktree `.claude/worktrees/t1.2-tokens` holds `chore/t1.2-tokens`; remove it (`git worktree remove .claude/worktrees/t1.2-tokens`) once the PR is merged. A stale, locked harness worktree `.claude/worktrees/agent-a22bfcb99d0682f91` still holds the local `chore/t1.1-config` branch (already merged); after restarting Claude Code run `git worktree remove --force --force .claude/worktrees/agent-a22bfcb99d0682f91 && git branch -D chore/t1.1-config worktree-agent-a22bfcb99d0682f91`.

**Harness quirks (14 Dec):** `frontend-engineer` (and any agent with `isolation: worktree`) always runs in its own new worktree based on `main` and cannot run git in the orchestrator's worktree: tell it to edit files only, then copy its files over, review and commit. Start such agents with the orchestrator's working directory at the repo root; three starts failed with "Could not read the repository git config to neutralize filter drivers" (likely after the cwd had been inside a worktree, possibly a stale harness state; a session restart should clear it). With Goran's one-off permission (14 Dec) the orchestrator wrote the T1.2 review fixes in `globals.css` itself; this is not a standing exception. Chromium for browser checks: playwright-core in the npx cache (`~/.npm/_npx/e41f203b7505f1fb/node_modules/playwright-core`) with `executablePath` `~/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`.

**Tooling:** locally pnpm 12.29.0 runs from the nvm Node (`export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`); the old root-owned `/usr/local` corepack cannot run pnpm 12. Verify every branch with the CI sequence in a fresh clone: `pnpm install --frozen-lockfile`, `lint`, `typecheck`, `test`, `build`, `test -f out/index.html`.

## 3. Decisions from these sessions (all in PRD §10)

- 11 Dec: T0.4 approved; design-system v1.3; favicon from the logo mark (T5.2); keep the real logo badge with a signature script.
- 12 Dec: T0.5 picks (Great Vibes signature, badge colourway B in the footer at 156 px, header shows the signature alone); T0.5 approved, DS v1.4.
- 12 Dec: `lib/fill.ts` (P1) assigned to T1.4.
- 12 Dec: T1.1 plan: npm to pnpm 12.29.0; `test` placeholder until T1.4; `typecheck` = `next typegen && tsc --noEmit`; create-next-app SVGs deleted; `format:check` script; no `start` script (use `pnpm preview`); `cacheComponents` and `partialPrefetching` off (required by static export).
- 12 Dec: `prettier` approved as a dev dependency; `<html lang="en">` replaces `en-IE` (copy stays Irish/British English).
- 12 Dec: T1.1 review: ESLint ignores `.claude/**` and `assets-src/**`; `.claude/worktrees/` gitignored; CI actions pinned to commit SHAs (checkout v7.0.1, pnpm/action-setup v6.1.1, setup-node v7.2.0) with `persist-credentials: false`; `format:check` stays out of CI until T1.2 leaves the tree formatted; no Dependabot in T1.1.
- 13 Dec: T1.2 plan: DS v1.5 names three disabled roles (`disabled-fg`, `disabled-fg-outline`, `disabled-border`); "(not used)" plum roles live on `:root` only, `--contour` on plum only; Tailwind default colour, radius, shadow, text-size and ease themes removed; global `:focus-visible` ring in T1.2; create-next-app classes removed (incl. `antialiased`); metadata stays until T5.2; `/styleguide` comes in T5.1 and the AGENTS "appears on /styleguide right away" rule applies from T5.1 on.
- 14 Dec: T1.2 review: Tailwind scans only `app`, `components`, `content`, `lib` (`source(none)` + `@source`; a new source folder must be added there); `[data-surface="plum"]` paints its own background and text; hand-written CSS reads roles with `--theme(--color-x inline)` or `--x`, **never `var(--color-x)`** (it would keep the light value inside plum, DS §1.4, §7.12); font tokens in `@theme inline`; inset, drop and text shadows also removed.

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
- **T4.1 motion:** add the `prefers-reduced-motion` override for the `--duration-*` tokens together with the component rules (DS §8.2).
- **T5.1 styleguide:** Tailwind drops unused theme variables from the output, so the styleguide must reference every token (or use `@theme static`) to show them all (F11.1); demo `contour` inside a plum wrapper only.
- **T1.3 content:** range prices as `{ min, max, unit }`, formatted by the shared price formatter, no "€" in data (DS §7.7). `faq.lash-time` relies on both Russian Volume sets being 120 min (brief §8 note). Footer badge `alt` uses `studio.name` (brief §4.12).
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

- **Waiting on Goran:** push `chore/t1.2-tokens`, open the PR into `main`, wait for the green GitHub Actions run, merge with a merge commit.
- **Open:** Goran's portfolio URL is `TODO(link)` (`studio.portfolioUrl`, `footer.portfolio`), needed before T1.3 or T5.2 at the latest.
- **Decided (Goran, 12 Dec):** `lib/fill.ts` (P1) is part of T1.4. It reads content tokens from `content/` (T1.3), so if T1.3 and T1.4 run in parallel, its tests must not depend on T1.3's files landing first; settle this in the T1.4 plan.
- **Watch in T1.5:** the badge hand line is about 1 px at 156 px; check it on a real 1x screen in the footer.
- **Possible later chores (not scheduled, ask Goran):** Dependabot for `github-actions` to keep the SHA pins current; `@types/node` is `^20` while Node is 26; `.nvmrc` is `26` (major only) while local is 26.14.0; `pnpm preview` could add `NO_UPDATE_CHECK=1` and `-l tcp://localhost:3000`; optional pnpm hardening (`minimumReleaseAge`). When `sharp` arrives (T3.1), allow only it in `pnpm-workspace.yaml` `allowBuilds` if pnpm reports an ignored build.
- **Optional nit (spec-reviewer):** the DS v1.5 changelog line could split the 14 Dec items into their own "14 Dec addendum" sentence.
- No unfixed review findings.

## 8. Next 3 steps

1. **T1.3 + T1.4 (frontend-engineer) in parallel with T3.3 icons (motion-3d-engineer)**, playbook §4, each in its own worktree: content types and copy verbatim from brief §5 (T1.3); Vitest replacing the `test` placeholder, with `lib/bundle.ts`, `lib/hours.ts`, `lib/look.ts`, `lib/fill.ts` (T1.4); the hand-drawn icon set (T3.3). Same review loop for each branch.
   Before T1.3: Goran's portfolio URL (§7) or an agreed `TODO(link)`.
2. **T1.5, frontend-engineer:** layout (header, footer with the fictional-brand note, mobile bottom bar, skip link) per §6 above.
3. **Phase 2 sections from T2.1** (plans need Goran's ok from Phase 2 on), with the T2.1 performance checks in §6.
