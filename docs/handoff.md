# Session handoff

> Written 24 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- T2.6b (batch A) is on `feat/t2.6b-shade-blush`, waiting for Goran's push and merge: Shade studio on blush, plum niche, thicker H2 hairlines on the whole site (J12, J14). `main` has everything before it, T2.6 included.
- Client JS 140,841 B gzip of 150,000 B; caps per task in Tech §8.

## Next

1. Merge batch A, then branch batch B from the new `main`.
2. **Batch B, T2.7 to T2.10:** plan approved by Goran (24 Dec): `Studio`, `Faq` with `lib/schema.ts` (FAQPage only, NailSalon stays in T5.2), `Reviews`, `Visit` with `VisitStatus` (JS cap 1.5 KB; day names and texts as props) and `VisitMap`. One branch, one PR. The build waits for the map sketch: `assets-src/sketches/t210-map/` (gitignored). Goran wants the real streets, from OpenStreetMap, and the pin on public open space near the harbour. Once he approves it, rewrite brief §4.11 ("no street grid") and §6, and add OpenStreetMap to `image-credits.md`.
3. Then C to G in `docs/tasks.md`. D (3D bottle) may run next to B or C once A is merged.

## Waiting on Goran

- Before batch B: the street map (`preview-streets.png`), the pin's spot and the OpenStreetMap credit line.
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
