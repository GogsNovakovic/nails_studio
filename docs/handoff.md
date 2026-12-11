# Session handoff

> Written 11 Dec 2026 by the orchestrator session so a fresh session can continue without the chat.
> Read this after `AGENTS.md`, `docs/tasks.md` and `docs/agents-playbook.md`. Overwrite it at the next handoff.

## 1. Where we are

**Phase 0: Specification is closed except T0.5.** No application code exists yet. Phase 1 may start once T0.5 is approved (AGENTS rule 7 is met: T0.3 and T0.4 are approved).

| Task | Status | Notes |
|---|---|---|
| T0.1 | `[x]` | Done before the first orchestrator session |
| T0.2 | `[x]` | Direction A, Menu Card (`docs/design-directions.md`), with B's nail-outline shape buttons. Bodoni Moda + Figtree |
| T0.3 | `[x]` | `docs/design-system.md` **v1.3, approved by Goran, 11 Dec** (status line stays "v1.3, approved by Goran") |
| T0.4 | `[x]` | `docs/design-brief.md` **v1.1, approved by Goran, 11 Dec.** Copy is final and ships verbatim into `content/` |
| T0.5 | `[ ]` | Next. A design-lead run was started this session and stopped before it wrote anything; `public/brand/` does not exist. Start fresh |
| T3.2 | `[x]` | Hero video, done before the first orchestrator session |
| All others (T1.x to T5.5) | `[ ]` | |

## 2. Branches and git

| Branch | Base | State |
|---|---|---|
| `main` | | `9954f19`, pushed |
| `chore/t0.2-design-directions` | `main` | `1aff502`, pushed. Unknown whether a PR exists (`gh` is not installed) |
| `chore/t0.3-design-system` | `chore/t0.2-design-directions` | `271068e` (v1.2). Not pushed |
| `chore/t0.4-design-brief` | `chore/t0.3-design-system` | Current. Holds the brief, design-system v1.3, the spec edits, the T0.4 close (`62521d0`) and this handoff. Not pushed |

The three chore branches are stacked; merge them into `main` in order (T0.2, T0.3, T0.4). Goran pushes and opens PRs himself: give him the commands, do not run them. No worktrees are in use; builders get worktrees from Phase 1.

## 3. Decisions from this session (all in PRD §10, 11 Dec)

- **T0.4 approved**, brief v1.1 (PRD §10 entry "T0.4 approved").
- **design-system v1.3 approved** as described in its changelog (PRD §10 entry "design-system v1.3 approved"); the earlier "to be reviewed separately" note now points to it.
- T0.4 open data: phone 089 011 0418 (ComReg drama range, verified), address Unit 5, Hosiery Yard, Balbriggan, Co. Dublin, no Eircode; no same-visit condition on bundles; Lanotte may be named in the case study (PRD §10 entry "T0.4 open data").
- Footer copyright "© {year} Stokon" (PRD §10).
- Spec housekeeping: 3D auto-rotate at most 5 s; `serve` approved; security review is T5.3b; T1.1 reworded (PRD §10).
- Favicon from the logo mark, wired in T5.2 (PRD §10 entry "Favicon comes from the logo mark").
- P1 to P6, below (PRD §10 entry "T0.4 open data", brief §9).

## 4. Magenta budget and P1 to P6, in one list

- **Budget:** magenta under 3% of any screen at 1440, 1024, 768 and 375 px. Basis (v1.3): below 768 px the area **above the bottom bar** (375 × 603 = 226,125 px², 3% = 6,783.75 px²); from 768 px the full viewport. Bottom bar and focus rings are excluded. DS §2.
- **Where magenta may and may not go:** DS §2 table. Logo ring magenta-500, "NAILS" magenta-600 (DS §1.1, §2).
- **Measured screens:** hero 2.87% at 375, 1.68% at 768, 1.73% at 1024, 1.05% at 1440 (DS §2); Offers 2.26% (brief §4.5, Finding I), Visit 0.73% (brief §4.11), footer 1.76% (brief §4.12) at 375.
- **P1** `fill(text, runtime?)` in `lib/fill.ts`, unit tested: brief §2 item 3, brief §9, Tech §2.
- **P2** no magenta button in the Offers band at any width; no magenta Call in Visit below 768 px; compact icon-free primary Call on the mobile 404: DS §2, §12; brief §4.5, §4.11, §4.14.
- **P3** the Lottie holds at most 700 px² of magenta at any scroll position below 768 px: DS §12; brief §4.5, §7.2.
- **P4** the Lottie layer is **clipped** (not faded) out of the plum Shade studio section: DS §2, §8.3; brief §7.2; Tech §4.
- **P5** phone and address: PRD §2; brief §8, §5.1.
- **P6** hero sizing, mobile poster `clamp(180px, calc(100svh − 270px), 300px)`, Call above the lead on mobile: brief §4.2; Tech §7.

## 5. Constraints later tasks must respect

All are in DS §12 unless noted.

- **T0.5 logo:** logo mark ≤ 300 px² of magenta at every width below 1024 px (56 px header), box ≤ 156 px wide at 768 to 1023 px (DS §7.16); full logo ≤ 1,200 px² at the 72 px desktop header size, which the footer reuses (brief §4.12). Full logo from 1024 px, mark below. Mark is also the favicon source (tasks.md), so it must read at 16, 32 and 48 px. Colours only from DS §1.1 tokens; no gradients or glow (AGENTS Design rules). PRD §6 item 1 asks for a "simplified header version". **The spec does not fix the composition**: the source is a round badge whose text will not read at header size, so design-lead must propose one (e.g. horizontal lockup vs badge) and list alternatives for Goran. Tooling notes: `sharp` is in `node_modules` (transitive, rasterises SVG); no PIL, ImageMagick, rsvg, potrace or fontTools on this machine, so font outlines need the OFL files downloaded to the scratchpad.
- **Sections (P2):** see §4.
- **Hero (brief §4.2, DS §9):** headline "Pick a *colour*, then ring us" (27 chars), two lines at every width 320 to 1440; desktop text inside the safe box x 50 to 94%, lead and links above frame y 70%, headline above y 82% (measured at 1024 × 768 and 1366 × 768, Finding F); mobile hero Call compact without icon.
- **Gallery:** no full-bleed plates on mobile (DS §5.2). Final alt text checked against the real photo in T3.1 (brief §5.7).
- **T1.3 content:** range prices as `{ min, max, unit }`, formatted by the shared price formatter, no "€" in data (DS §7.7). `faq.lash-time` relies on both Russian Volume sets being 120 min (brief §8 note).
- **T3.4 Lottie:** first frame ≤ 50 px² of magenta; ≤ 700 px² at any scroll position below 768 px (P3); clipped out of plum (P4, DS §8.3); line centre 6 px from the right edge below 768 px and 10 px at 768 to 1023 px, motif dots 6 px (focus-ring clearance in DS §5.2 depends on these).
- **T4.4 3D:** niche stays plum-800; rim edge-strip check (darkest pixel of a 3 px strip ≥ 3:1 against plum-800) on the live canvas and all ten fallback AVIFs (DS §3.4); auto-rotate ≤ 5 s (Tech §6).
- **T5.3 QA:** re-measure the magenta budget on the built pages at the QA viewports (DS §2 basis) and the hero text contrast (DS §10.4).
- **T5.4 / T5.5:** every `{cs.*}` number is measured in T5.4 and stored with its date (brief §5.10).

## 6. Open items and what waits on Goran

- **Waiting on Goran:** push the three chore branches and open the stacked PRs (§2); T0.5 approval once design-lead delivers.
- **Open:** Goran's portfolio URL is `TODO(link)` (`studio.portfolioUrl`, `footer.portfolio`), needed before T1.3 or T5.2 at the latest.
- **Decided (Goran):** the favicon comes from the logo mark. T0.5 makes the mark legible at 16, 32 and 48 px; T5.2 wires it in and replaces the default `app/favicon.ico` (PRD §10, tasks.md T5.2).
- No unfixed review findings: spec-reviewer nits on T0.3 (N1 to N5) and T0.4 (N1 to N8) were all fixed and verified.

## 7. Next 3 steps

1. **T0.5, design-lead.** Mark T0.5 `[~]`. Brief design-lead with §5 "T0.5 logo" above: build `public/brand/logo.svg` and `public/brand/logo-mark.svg`, measure magenta by rasterising, render PNG previews (header size, 4×, favicon 16/32/48, side by side with the source) into the scratchpad. Then **spec-reviewer** on the two SVGs against DS §1.1, §2, §7.16, §12 and AGENTS. Show Goran both SVGs and stop for approval.
2. **T1.1, frontend-engineer** in its own worktree (`chore/t1.1-config`): `output: "export"`, scripts `typecheck`, `test`, `preview` (pinned `serve`), Prettier with `prettier-plugin-tailwindcss`, CI workflow (Tech §3, §10). Show the plan first. Then **qa-engineer** + **spec-reviewer** in parallel, plus **security-compliance** because it adds dependencies.
3. **T1.2, frontend-engineer:** tokens in `globals.css` from DS §1.4 and fonts via `next/font` (F11.1). Then **qa-engineer**, **spec-reviewer** and **a11y-perf-auditor** (token contrast) in parallel. After T1.2, T1.3 + T1.4 (frontend) can run alongside T3.3 icons (motion-3d-engineer), playbook §4.
