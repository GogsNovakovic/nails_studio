# Session handoff

> Written 2 Jan 2027. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to batch E2 (PR #29, 7560063).
- **Batch E3 (T2.6c, realistic hand in six skin tones, J24)** is on `feat/t2.6c-photo-hand`. Goran approved the look on 2 Jan; he pushes and merges.

## Next: batch E4 (T4.1b, J25)

1. After E3 is merged: `git fetch origin`, branch `feat/t4.1b-motion` from the new `main`.
2. Sliding underlines (price tabs, finishes), the cat-eye band that follows the pointer and crosses once on touch, the Sparkle twinkle. Decisions in PRD §10, J25; how the band can move smoothly in Safari is in build notes, "Batch E3 as delivered".
3. Spec first: Tech §6, DS §3.3, §7.6, §7.10 and brief §7.1 still say "after launch (J20)".
4. Client JS is 143,716 B of 150,000 B; propose a cap for this batch.

## After that

- **F (T5.3, T5.3b, T5.4):** the one full audit, with the "For T5.3" lines in the build notes (Safari, iOS, Firefox, real phones), then `security-compliance` again on what changed (early review and the tested `_headers` text: build notes, "For batch F"), then the deploy with `noindex`. Set `NEXT_PUBLIC_SITE_URL`; Goran has a Cloudflare account and starts on its free address.
- **G (T5.5):** case study, needs the live numbers.
- **After the launch:** the Lottie line (T3.4, T4.3), which Goran wants (J23). `/styleguide` is still open.

## Waiting on Goran

- No portfolio site yet (J16): the footer link stays hidden. Blocks nothing.
- The agency name is open; the footer says "© {year} Stokon" (his decision of 11 Dec). If it changes, change `footer.copyright`.

## Working rules that save time

- Goran pushes and merges himself: give him the push command, compare link and PR text. After his merge run `git fetch origin` and check that `origin/main` moved. `gh` is not installed; CI: `curl -s "https://api.github.com/repos/GogsNovakovic/nails_studio/actions/runs?per_page=4"`.
- Builders use `isolation: worktree`, write only inside it and never run git: they copy the branch's files in, the orchestrator diffs and copies the code back. Never symlink `node_modules`; use `cp -cR`. More in build notes §17.
- `export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`. Never two commands at once that write `.next/` or `out/`. After one build, run e2e in three shards of 2 workers, on mains power, each with its own `E2E_PORT` and `--output`.
- CI runs on Linux: e2e tests must not depend on macOS behaviour. Headless Chromium shows the bottle's static image; for the canvas use `--use-angle=metal`.
- Free decision letters: Q, T, U; J continues at J26.
