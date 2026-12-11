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
| T0.4 | `[~]` | `docs/design-brief.md` v1.1. spec-reviewer round 2: approve with nits; N1 to N8 fixed and verified by the orchestrator. **Approved by Goran, 11 Dec** (mark `[x]` done). design-system is now v1.3 (P2, P3, P4, one magenta-budget basis), approved by Goran through the P1 to P6 decision |
| T0.5 | `[ ]` | Constraints are in `docs/design-system.md` §12 |
| T3.2 | `[x]` | Hero video, done before the first orchestrator session |
| All others | `[ ]` | |

## 2. Branches

| Branch | Base | State |
|---|---|---|
| `chore/t0.2-design-directions` | `main` | 1 commit, pushed. It is unknown whether Goran opened a PR, because `gh` is not installed |
| `chore/t0.3-design-system` | `chore/t0.2-design-directions` | Ends at `271068e` (T0.3 v1.2, approved). Not pushed |
| `chore/t0.4-design-brief` | `chore/t0.3-design-system` | Current branch. Holds the spec housekeeping edits and `docs/design-brief.md` (in progress) |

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

## 5. Spec issues

Resolved on 11 Dec (PRD §10): the 3D auto-rotate is capped at 5 s; `serve` is approved; the security review is T5.3b everywhere; T1.1 is reworded.

Still open:
- The fictional phone number and address are `[ASSUMPTION]` in the PRD. design-lead brings options in its T0.4 report.
- Goran's portfolio URL is `TODO(link)` until he supplies it, before T1.3 or T5.2 at the latest.

## 6. Next steps

1. **Goran:** approve T0.4. (The phone range is verified in ComReg 15/136R4 p. 65; nothing left for Goran there.)
2. **Orchestrator:** on approval, mark T0.4 `[x]` and log it in PRD §10. Then T0.5 (logo, design-lead, constraints in design-system §12) and Phase 1 planning: T1.1, then T1.2, with frontend-engineer in a worktree.
