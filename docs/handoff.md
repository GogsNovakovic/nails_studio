# Session handoff

> Written 11 Dec 2026 by the orchestrator session so a fresh session can continue without the chat.
> Read this after `AGENTS.md`, `docs/tasks.md` and `docs/agents-playbook.md`. Delete or overwrite it at the next handoff.

## 1. Where we are

**Phase 0: Specification.** No application code exists yet. None is allowed until Goran approves T0.4.

| Task | Status | Notes |
|---|---|---|
| T0.1 | `[x]` | Done before the first orchestrator session |
| T0.2 | `[x]` | Direction A, Menu Card (`docs/design-directions.md`), with B's nail-outline shape buttons. Bodoni Moda + Figtree |
| T0.3 | `[x]` | `docs/design-system.md` **v1.2, approved by Goran on 11 Dec.** spec-reviewer round 3 found nits N1 to N5; design-lead fixed them and the orchestrator verified the fixes |
| T0.4 | `[~]` | Started with design-lead (`docs/design-brief.md`). Goes to spec-reviewer next, then Goran for approval |
| T0.5 | `[ ]` | Constraints are in `docs/design-system.md` §12 |
| T3.2 | `[x]` | Hero video, done before the first orchestrator session |
| All others | `[ ]` | |

## 2. Branches

| Branch | Base | State |
|---|---|---|
| `chore/t0.2-design-directions` | `main` | 1 commit, pushed. It is unknown whether Goran opened a PR, because `gh` is not installed |
| `chore/t0.3-design-system` | `chore/t0.2-design-directions` | Draft commit, a handoff commit, then the v1.2 fixes and T0.3 close-out (Goran commits them). Not pushed |
| `chore/t0.4-design-brief` | `chore/t0.3-design-system` | To be created by Goran after the T0.3 commit. `docs/design-brief.md` is a new untracked file and moves across with `git switch -c` |

No worktrees are in use. Builders get worktrees from Phase 1.

## 3. Decisions made (all in the PRD decisions log, `docs/PRD.md` §10, 10 and 11 Dec)

Every T0.3 decision is in the log, including the final approval entry. Decisions from this session:
- the desktop hero text safe box is x 50 to 94%;
- the full logo shows from 1024 px and the logo mark below it (mark box at most 156 px wide at 768 to 1023 px);
- header nav links use 8 px padding and 8 px gaps.

Spec edits applied by the orchestrator in this session:
- `docs/Tech.md` §5: micro-motions now allow `stroke-dashoffset`;
- `docs/Tech.md` §7: the mobile hero card lists the "See prices" link;
- `docs/tasks.md`: statuses updated;
- `docs/PRD.md` §10: approval entry added and the stale "still need updating" note cleared.

## 4. Carried into T0.4 (passed to design-lead)

- The constraints in `docs/design-system.md` §12 (hero headline length, desktop safe box checks at 1024 × 768 and 1366 × 768, no full-bleed mobile gallery, icon-free mobile hero Call).
- **F:** test the real hero headline at 375 px (15 characters per line, 2 lines at most). Do not rely on the 30-character count.
- **I:** measure the magenta budget on the Offers screen at 375 px (the 96 px `%` numeral).

## 5. Spec issues still open (need Goran before Phase 1 or 5; none block T0.4)

- The playbook and `.claude/agents/security-compliance.md` call the security review "T5.4". In `tasks.md` it is T5.3b, and T5.4 is the deploy.
- The 3D bottle auto-rotates with no pause control, but N3 requires a pause for any motion over 5 s.
- T1.1 says `create-next-app`, which is already done (Next 16.5.1). T1.1 is really config, scripts and CI. `package.json` has no `typecheck` or `test` scripts yet.
- The fictional phone number and address are still `[ASSUMPTION]` in the PRD. Goran's portfolio URL for the footer is not given anywhere. T0.4 copy depends on these.
- `pnpm preview` uses `npx serve`, and `serve` is not on the approved package list.

## 6. Next steps

1. **design-lead:** finish T0.4 (`docs/design-brief.md`) and stop for review.
2. **spec-reviewer:** review the brief (copy sweep, banned phrases, em dashes, adjacent-section skeletons, invented data, §12 constraints, F and I).
3. **Orchestrator → Goran:** a summary and the T0.4 approval request. On approval, mark T0.4 `[x]` and move to T0.5 (logo) and Phase 1 planning.
