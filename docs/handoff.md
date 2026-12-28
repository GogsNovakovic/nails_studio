# Session handoff

> Written 28 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to batch B (PR #25).
- **Batch C (T2.11, T2.12, T5.2) is committed** on `feat/t2.11-t5.2-404-nav-metadata`; look approved by Goran (28 Dec, J18). Goran pushes and merges.
- Details: build notes, "Batch C" (before §17).

## Next

1. Batch C merged by Goran, then `git fetch origin` and branch from the new `main`.
2. **Batch D, T4.4:** the 3D bottle, `motion-3d-engineer`. One short plan with every question first; it needs Goran's ok.
3. Then E to G in `docs/tasks.md`. T5.4 must set `NEXT_PUBLIC_SITE_URL`.

## Waiting on Goran

- Before T4.4: where "Drag to turn the bottle" goes on phones (proposal: two lines above the niche).
- Before T4.1: the Arrow's slide easing (recommendation `--ease-out`).
- No portfolio site yet (J16): the footer link stays hidden. Blocks nothing.
- The agency name is open; the footer says "© {year} Stokon" (his decision of 11 Dec). If it changes, change `footer.copyright`.
- After launch: build or drop the Lottie line and `/styleguide`.

## Working rules that save time

- Goran pushes and merges himself: give him the push command, compare link and PR text. After his merge run `git fetch origin`. `gh` is not installed; CI: `curl -s "https://api.github.com/repos/GogsNovakovic/nails_studio/actions/runs?per_page=4"`.
- Builders use `isolation: worktree`, write only inside it and never run git: they copy the branch's `docs/` in, the orchestrator diffs and copies the code back. Never symlink `node_modules`; use `cp -cR`. More in build notes §17.
- `export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`. Never two commands at once that write `.next/` or `out/`.
- CI runs on Linux: e2e tests must not depend on macOS behaviour.
- Free decision letters: Q, T, U; J continues at J19.
