# Session handoff

> Written 24 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to T2.6 (PR #22): header, footer, Hero, Services, Prices, Offers, Gallery, Shade studio, images, icons.
- The lighter process (J13) and the Shade studio colour (J12) are decided in PRD §10. J12 is **not built yet**: the section is still plum in the code.
- Client JS 140,841 B gzip of 150,000 B; caps per task in Tech §8.

## Next

1. **Batch A, T2.6b:** Shade studio on blush, plum niche. Mock-up values Goran saw: section `#ebd5d2` (blush-200), card `#f3e9e5` (blush-100), ink text, magenta Call, thicker H2 hairlines (`font-variation-settings: "opsz" 18`). In the mock-up the gloss highlight turned dark on the nails; on light it needs a light stroke of its own. The mock-up's niche was pink; the decision is plum.
2. **Batch B, T2.7 to T2.10:** one plan, one PR.
3. Then C to G in `docs/tasks.md`. D (3D bottle) may run next to B or C once A is merged.

## Waiting on Goran

- Before T4.4: where "Drag to turn the bottle" goes on phones (proposal: two lines above the niche).
- Before T4.1: the Arrow's slide easing (recommendation `--ease-out`).
- Before T5.2: his portfolio URL (`TODO(link)`).
- After launch: build or drop the Lottie line and `/styleguide`.

## Working rules that save time

- Goran pushes and merges himself: give him the push command, compare link and PR text. After his merge run `git fetch origin`. `gh` is not installed; CI: `curl -s "https://api.github.com/repos/GogsNovakovic/nails_studio/actions/runs?per_page=4"`.
- Builders use `isolation: worktree`, write only inside it and never run git: they copy the branch's `docs/` in, the orchestrator diffs and copies the code back. Never symlink `node_modules`; use `cp -cR`. More in build notes §17.
- `export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`. Never two commands at once that write `.next/` or `out/`.
- CI runs on Linux: e2e tests must not depend on macOS behaviour.
- Free decision letters: Q, T, U; J continues at J14.
