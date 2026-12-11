# Session handoff

> Written 11 Dec 2026 by the orchestrator session so a fresh session can continue without the chat.
> Read this after `AGENTS.md`, `docs/tasks.md` and `docs/agents-playbook.md`. Delete or overwrite it at the next handoff.

## 1. Where we are

**Phase 0: Specification.** No application code exists yet and none is allowed until Goran approves T0.3 and T0.4.

| Task | Status | Notes |
|---|---|---|
| T0.1 | `[x]` | Done before this session |
| T0.2 | `[x]` | Goran chose **Direction A, Menu Card** (`docs/design-directions.md`), plus the nail-outline shape buttons from B. Fonts: Bodoni Moda (display, 28 px and up) + Figtree (body) |
| T0.3 | `[~]` | `docs/design-system.md` v1.1 written by design-lead. spec-reviewer round 2: **approve with nits**. Needs one small fix pass (section 4), then Goran's approval |
| T0.4 | `[ ]` | Not started. Blocked by T0.3 approval |
| T0.5 | `[ ]` | Not started. Constraints for it are in `docs/design-system.md` §12 |
| T3.2 | `[x]` | Hero video, done before this session |
| All others | `[ ]` | Not started |

## 2. Branches

| Branch | Base | State |
|---|---|---|
| `chore/t0.2-design-directions` | `main` | 1 commit (`docs(design): add T0.2 design directions, choose Menu Card`). **Pushed** to `origin`. No PR opened by the orchestrator; check on GitHub whether Goran opened one |
| `chore/t0.3-design-system` | `chore/t0.2-design-directions` | Draft commit + the "docs: session handoff" commit (design-system v1.1, spec edits to Tech/AGENTS/PRD, this file). **Not pushed.** Merge T0.2 first, then rebase or PR this onto `main` |

No worktrees are in use (Phase 0 work happens in the main tree; builders get worktrees from Phase 1).

## 3. Decisions made in this session

All of them are in the PRD decisions log (`docs/PRD.md` §10, entries dated 10 and 11 Dec):

1. Direction A, Menu Card, with B's nail-outline shape buttons; Bodoni Moda + Figtree.
2. Default look `magenta · almond · gloss`.
3. Prices in Figtree 600.
4. 3D fallback: ten pre-rendered AVIFs, one per shade.
5. Price row order: name · dot leader · time · price (PRD §6 item 4 updated).
6. Swatch hex hidden below 768 px (PRD §6 item 7 updated).
7. Mobile sticky bottom bar excluded from the 3% magenta budget.
8. Header shows section anchors from 768 px up, with a compact Call (tablet nav gap closed).
9. Mobile v1.1 choices accepted: no header Call below 768 px, icon-free compact mobile hero Call, no full-bleed gallery on mobile, magenta "See prices" link on the mobile hero card.
10. Range prices stored as `{ min, max, unit }` and formatted in code.

Spec edits already applied by the orchestrator (Goran approved): `docs/Tech.md` §2 icon list, §3 tokens now point to the design system, §6 hand finishes, parallel fill + brush timing, ten-AVIF fallback, styleguide list (tag instead of chip), §7 pause/play position and mobile hero composition; `AGENTS.md` icon set (+ Almond, Coffin, Square).

## 4. Open findings (not fixed yet)

From spec-reviewer round 2 on `docs/design-system.md` v1.1:

| ID | Severity | Where | What to do | Owner |
|---|---|---|---|---|
| A | major (decided) | `design-system.md` §7.16 (line ~669) | Apply decision 8: anchors from 768 px, compact Call between 768 and 1023 px. Recheck the magenta budget at 768 px | design-lead |
| G | nit (decided) | `design-system.md` §7.7 (line ~586) | Apply decision 10: `{ min: 1, max: 5, unit: "per finger" }` instead of `{ figure: "€1–5", unit }` | design-lead |
| C | minor | `design-system.md` §5.2 (line ~448, "focus rings count" rule) and the tab scroller (line ~566) | Allow focus rings up to 5 px into the side margin (Lottie line is 14 px clear of the content edge). Give the tab scroller at least 5 px inner padding so `overflow-x` does not clip focus rings | design-lead |
| E | minor | `design-system.md` §4.5 (line ~383) vs §9 (line ~726) | Desktop hero columns 7–12 reach x 91.7% at 1440 px, but the safe box ends at 90%. Either widen the safe box to 92% (poster strip measured 5.20:1) or keep lead and links within column 11 | design-lead |
| B | minor | `docs/Tech.md` §5 (line 163) | Micro-motions: add `stroke-dashoffset` to "`transform` and `opacity` only", to match AGENTS.md and the DS | orchestrator |
| H | nit | `docs/Tech.md` §7 (composition line) | Add "See prices" to the mobile hero menu card contents | orchestrator |
| F | nit | carried to T0.4 | Test the real hero headline at 375 px (15 characters per line, 2 lines max), do not rely on the 30-character count | design-lead in T0.4 |
| I | nit | carried to T0.4 or QA | Measure the magenta budget on the Offers screen at 375 px (96 px `%` numeral) | design-lead in T0.4 |

Not checked: spec-reviewer could not verify the 12 sampled hero video frames (no `ffmpeg` installed); poster values are confirmed.

Spec issues noticed at kick-off, still open (need Goran before Phase 1 or 5):
- The playbook and `.claude/agents/security-compliance.md` call the security review "T5.4"; in `tasks.md` it is T5.3b and T5.4 is the deploy.
- The 3D bottle auto-rotates with no pause control, but N3 requires a pause for any motion over 5 s.
- T1.1 says `create-next-app`, which is already done (Next 16.5.1); T1.1 is really config, scripts and CI. `package.json` has no `typecheck` or `test` scripts yet.
- Fictional phone number and address are still `[ASSUMPTION]` in the PRD; Goran's portfolio URL for the footer is not given anywhere.
- `pnpm preview` uses `npx serve`, and `serve` is not on the approved package list.

## 5. Next 3 steps

1. **Orchestrator:** fix Tech.md findings B and H (both are sync edits to approved decisions).
2. **design-lead** (resume or new run): fix A, G, C and E in `docs/design-system.md` only. Then **spec-reviewer**: quick re-check of those four plus B and H.
3. **Orchestrator → Goran:** ask for T0.3 approval. On approval mark T0.3 `[x]`, commit, and start **T0.4** with **design-lead** (`docs/design-brief.md`), passing on the T0.4 constraints in `design-system.md` §12 and findings F and I.

## 6. Waiting on Goran

- Go-ahead to send the section 4 fixes to design-lead (he asked to hold them at this handoff).
- Approval of T0.3 once those fixes pass review.
- Whether to open PRs for `chore/t0.2-design-directions` (pushed) and `chore/t0.3-design-system` (not pushed). Goran has been running commits and pushes himself; give him the commands.
- The kick-off spec issues in section 4 (none block T0.3 or T0.4).
