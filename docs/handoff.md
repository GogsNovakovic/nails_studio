# Session handoff

> Written 30 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to batch E (PR #28).
- **Batch E2 (T2.3c, T2.9b, two phone fixes, J22)** is on `fix/mobile-tabs-reviews`. Goran pushes and merges.

## Next: batch E3 (T2.6c, realistic hand in six skin tones)

1. After E2 is merged: `git fetch origin`, branch `feat/t2.6c-photo-hand` from the new `main`.
2. **Goran approved the mock-up on 30 Dec.** All decisions, the source image, the six tones, the nail positions, the finish recipes and the known limits are in `assets-src/sketches/hand-photo/README.md` (local only, not in git). Do not design it again.
3. Spec first: PRD F10.1 to F10.8 and §10 (next J number), Tech §6, DS §3.3 and §3.4 (outline rule) and §7, brief §4.7 and §5, `docs/image-credits.md`. Then one short plan (AGENTS.md, workflow 2), then build.
4. Checks: the row for motion in the playbook (§3), because the colour change and the brush run on it, plus Safari (WebKit) for the SVG filters.
5. Budget: client JS is about 143,200 B of 150,000 B; the picker should need under 500 B.

## After that

- **F (T5.3, T5.3b, T5.4):** the one full audit, with the "For T5.3" lines in the build notes (Safari, iOS, Firefox, real phones), then `security-compliance`, then the deploy with `noindex`. Set `NEXT_PUBLIC_SITE_URL`; Goran has a Cloudflare account and starts on its free address.
- **G (T5.5):** case study, needs the live numbers.
- **After the launch:** the Lottie line (T3.4, T4.3), which Goran wants (J23), and the motions J20 left out. `/styleguide` is still open.

## Waiting on Goran

- No portfolio site yet (J16): the footer link stays hidden. Blocks nothing.
- The agency name is open; the footer says "© {year} Stokon" (his decision of 11 Dec). If it changes, change `footer.copyright`.

## Working rules that save time

- Goran pushes and merges himself: give him the push command, compare link and PR text. After his merge run `git fetch origin` and check that `origin/main` moved. `gh` is not installed; CI: `curl -s "https://api.github.com/repos/GogsNovakovic/nails_studio/actions/runs?per_page=4"`.
- Builders use `isolation: worktree`, write only inside it and never run git: they copy the branch's files in, the orchestrator diffs and copies the code back. Never symlink `node_modules`; use `cp -cR`. More in build notes §17.
- `export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`. Never two commands at once that write `.next/` or `out/`. After one build, run e2e in three shards of 2 workers, on mains power, each with its own `E2E_PORT` and `--output`.
- CI runs on Linux: e2e tests must not depend on macOS behaviour. Headless Chromium shows the bottle's static image; for the canvas use `--use-angle=metal`.
- Free decision letters: Q, T, U; J continues at J24.
