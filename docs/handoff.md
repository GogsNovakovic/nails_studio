# Session handoff

> Written 29 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to batch D (PR #27).
- **Batch E (T4.1 motion, T4.2 hero video)** is on `feat/t4.1-t4.2-motion-hero-video`. Goran pushes and merges.
- Details: build notes, "Batch E" (before §17); decisions in PRD §10, J20 and J21.

## Next: batch F (T5.3, T5.3b, T5.4)

1. After batch E is merged: `git fetch origin`, branch from the new `main`. One short plan with every question first; it needs Goran's ok.
2. **T5.3:** the one full audit (`a11y-perf-auditor`, `qa-engineer`), with the "For T5.3" lines in the build notes: Safari, iOS, Firefox, real phones.
3. **T5.3b:** `security-compliance`, before the deploy.
4. **T5.4:** deploy with `noindex`. Set `NEXT_PUBLIC_SITE_URL`; Goran has a Cloudflare account and starts on its free address.

Then G (T5.5, case study), which needs the live numbers.

## Waiting on Goran

- **Idea to plan (29 Dec):** a realistic hand in several skin tones in the Shade studio, so clients can try a polish against their own skin. Its own batch, with a plan first; Goran decides whether it comes before F.
- No portfolio site yet (J16): the footer link stays hidden. Blocks nothing.
- The agency name is open; the footer says "© {year} Stokon" (his decision of 11 Dec). If it changes, change `footer.copyright`.
- After launch: build or drop the Lottie line, `/styleguide` and the motions J20 left out.

## Working rules that save time

- Goran pushes and merges himself: give him the push command, compare link and PR text. After his merge run `git fetch origin` and check that `origin/main` moved. `gh` is not installed; CI: `curl -s "https://api.github.com/repos/GogsNovakovic/nails_studio/actions/runs?per_page=4"`.
- Builders use `isolation: worktree`, write only inside it and never run git: they copy the branch's files in, the orchestrator diffs and copies the code back. Never symlink `node_modules`; use `cp -cR`. More in build notes §17.
- `export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`. Never two commands at once that write `.next/` or `out/`. After one build, run e2e in three shards of 2 workers, on mains power, each with its own `E2E_PORT` and `--output`.
- CI runs on Linux: e2e tests must not depend on macOS behaviour. Headless Chromium shows the bottle's static image; for the canvas use `--use-angle=metal`.
- Free decision letters: Q, T, U; J continues at J22.
