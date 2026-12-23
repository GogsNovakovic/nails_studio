# Agent playbook: Nails Studio

How to run the agent team in Claude Code so each agent does one job well and they don't trip over each other.

## 1. The team

The main Claude Code session is the **tech lead / orchestrator**. It reads the spec, picks the next task, delegates to the right subagent, and merges. The subagents live in `.claude/agents/`.

| Agent | Model / effort | Writes code? | Owns | Works in |
|---|---|---|---|---|
| `design-lead` | Opus 5.6 / high | Docs + SVG only | T0.2–T0.5, tokens, palette, layout, all copy | main tree |
| `frontend-engineer` | Opus 5.6 / high | Yes | T1.x, T2.x: layout, sections, content wiring, tabs, calculator, lightbox, FAQ, SVG hand, URL state | own worktree |
| `motion-3d-engineer` | Opus 5.6 / xhigh | Yes | T3.3, T3.4, T4.x: icons, Lottie generator, reveals, hero video controller, R3F bottle | own worktree |
| `qa-engineer` | Opus 5.6 / high | Tests only | AC verification, Vitest, Playwright, screenshots, T5.3 | main tree |
| `a11y-perf-auditor` | Opus 5.6 / high | No (plan mode) | Lighthouse, contrast, WCAG, bundle and media weight | read-only |
| `security-compliance` | Opus 5.6 / high | No (plan mode) | Headers/CSP, dependencies, secrets, rights, fictional-brand rules | read-only |
| `spec-reviewer` | Opus 5.6 / high | No (plan mode) | Diff vs spec before every merge | read-only |

There is no backend agent because there is no backend.

**Why these splits work:** builders write, checkers only report. A builder never marks its own work as verified; QA and the reviewer do. Two builders never touch the same files at the same time because each runs in its own git worktree and owns different folders.

## 2. Ownership (who may edit what)

| Path | Owner |
|---|---|
| `docs/design-system.md`, `docs/design-brief.md`, `public/brand/` | design-lead |
| `app/`, `components/layout`, `components/sections`, `components/shade`, `components/ui`, `content/`, `lib/` | frontend-engineer |
| `components/icons`, `components/motion`, `components/three`, `scripts/build-lottie.mjs`, `public/lottie/` | motion-3d-engineer |
| `e2e/`, `tests/` (cross-cutting Vitest checks), `playwright.config.ts` | qa-engineer |
| `lib/**/*.test.ts` | frontend-engineer writes them with the module; qa-engineer may extend them |
| `public/_headers` | frontend-engineer, on security-compliance's findings |
| `docs/PRD.md`, `docs/Tech.md`, `docs/tasks.md`, `AGENTS.md` | orchestrator only, after Goran approves the change |

If a task needs a file another agent owns, the orchestrator splits it into two tasks.

## 3. The loop for every task

```
orchestrator picks task Tx.y
  → builder agent: plan (wait for Goran's ok from Phase 2 on) → implement → PR description with AC evidence
  → qa-engineer: verify every AC, add tests, AC table
  → spec-reviewer: diff vs spec, verdict
  → a11y-perf-auditor (visual or motion tasks) / security-compliance (deps, headers, deploy)
  → orchestrator: fix loop if needed, then merge, mark [x]
```

Run QA, reviewer and auditors **in parallel**: they only read.

## 4. What can run in parallel

| Phase | Parallel | Sequential |
|---|---|---|
| 0 | none | design-lead does T0.2, waits for Goran, then T0.3 → T0.4 → T0.5 |
| 1 | T1.3 + T1.4 (frontend), T3.3 icons (motion) | T1.1 → T1.2 first |
| 2 | frontend on sections, motion on T3.4 Lottie generator | sections one PR at a time, in page order |
| 3–4 | motion on T4.x while frontend fixes review findings | T4.2 after T2.1, T4.4 after T2.6 |
| 5 | auditors and security together | T5.4 deploy → T5.5 case study (needs live numbers) |

Rule of thumb: at most **two builders** at once, plus any number of read-only checkers.

## 5. Copy-paste prompts for the orchestrator

Start Claude Code in the repo root. These go into the main session.

### Kick-off (once)
```
You are the tech lead and orchestrator for this repo. Read AGENTS.md, docs/PRD.md,
docs/Tech.md, docs/tasks.md and docs/agents-playbook.md. Do not write application
code yourself. Delegate every task to the subagent that owns it (playbook §1–2),
follow the loop in playbook §3, and keep docs/tasks.md statuses up to date.
Summarise in 5 lines: current phase, next 3 tasks, which agent does each, and
anything in the spec that looks contradictory or missing.
```

### Phase 0: design
```
Use the design-lead subagent for T0.2. It must propose exactly two directions as
described in its instructions, then stop. Show me both directions side by side and
recommend one.
```
After you pick:
```
I pick direction <A/B>. Use the design-lead subagent for T0.3 and then T0.4.
After each, run the spec-reviewer subagent on the new doc (copy rules, banned
phrases, contrast table) and show me a summary before moving on.
```

### Running a build task
```
Next task: <T2.3>. Use the frontend-engineer subagent. First show me its plan and
wait for my ok. After it finishes, run qa-engineer, spec-reviewer and
a11y-perf-auditor in parallel on its branch. Give me one combined report:
AC table, review verdict, blockers. If there are blockers, send them back to
frontend-engineer and repeat. Merge only when all three are clean.
```

### Two builders in parallel
```
Run in parallel: frontend-engineer on <T2.5> and motion-3d-engineer on <T3.4>.
They work in separate worktrees and must not touch each other's folders
(playbook §2). Show me both plans first. When both are done, run the review
loop on each branch separately.
```

### Before the first deploy
```
Run security-compliance and a11y-perf-auditor in parallel on main. Then have
frontend-engineer fix every blocker and major finding in one PR, and re-run
both auditors to confirm.
```

### When something in the spec is wrong
```
<Describe the problem>. Propose the exact change to docs/PRD.md (and Tech.md or
tasks.md if needed) as a diff, add a line to the PRD decisions log, and wait for
my ok before any agent changes code.
```

## 6. Getting the most out of the agents

- **One task per run.** A narrow task with listed ACs beats "build the prices section and make it nice".
- **Plans before code.** Reading a 6-line plan takes 20 seconds and saves an hour of rework.
- **Evidence, not claims.** Ask for the AC table every time. "Done" without evidence means not done.
- **Read-only agents stay read-only.** That is what keeps their reviews honest.
- **Fresh context per task.** Subagents start clean, so they only see the spec and the task. Keep the docs current and they stay accurate.
- **Spec first.** If an agent keeps asking the same question, the answer belongs in the docs, not in the chat.
- **Model and effort:** every agent is pinned to `model: claude-opus-5-6` with `effort: high`; `motion-3d-engineer` runs at `effort: xhigh` because 3D, shaders and the Lottie generator need the deepest reasoning. Change `model:` or `effort:` in any agent file to trade cost for quality (`effort` accepts low, medium, high, xhigh, max). The main session's model and effort are set separately with `/model` in Claude Code.

## 7. Packages the agents may install without asking
`lottie-web`, `three`, `@react-three/fiber`, `@react-three/drei`, `vitest`, `sharp`, `prettier`, `prettier-plugin-tailwindcss`, `@playwright/test`, `@axe-core/playwright`, `lighthouse` (dev), `serve` (dev, pinned, for `pnpm preview`), `vite` (dev, pinned, Vitest's peer). Anything else: ask Goran.
