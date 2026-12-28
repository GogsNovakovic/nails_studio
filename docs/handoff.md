# Session handoff

> Written 28 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to batch C (PR #26).
- **Batch D (T4.4, the 3D bottle)** is on `feat/t4.4-3d-bottle`. Goran pushes and merges.
- Details: build notes, "Batch D" (before §17); decisions in PRD §10, J19.

## Next: batch E (T4.1, T4.2), plan already approved by Goran (28 Dec)

Do not ask for the plan again. First log these as J20 in PRD §10 and update brief §7.1, DS §7.4 and `docs/tasks.md`, then build.

1. After batch D is merged: `git fetch origin`, branch from the new `main`. One branch, one PR, `motion-3d-engineer`; new code in `components/motion/`. It may touch `globals.css` and existing sections only to wire motion to the hooks (Tech §5).
2. **Hero video (F12.1 to F12.3):** mobile file on portrait phones, desktop file elsewhere; fades in over the poster in 600 ms, the poster stays the LCP element; no download with reduced motion or save-data; pauses while the hero is off-screen. The pause/play button shows only when there is a video.
3. **Motion in:** section reveals (600 ms, 12 px, once, not the hero), icon draw-on (800 ms), Shade studio colour change (400 ms fill with a 500 ms brush mask, together with the bottle), and every micro-motion that needs CSS only (arrow, FAQ plus, lash, bottle tilt, clock hand, pin, phone and similar). The arrow slides with `--ease-out`, 240 ms.
4. **Motion out, until after launch:** sliding underlines on the price tabs and finishes, the cat-eye band that follows the pointer, the Sparkle twinkle.
5. **Caps:** first client JS is 142,214 B; T4.1 may add 0.9 KB and T4.2 1.0 KB. Over a cap, stop and ask.
6. **Checks:** e2e for each AC and reduced motion, contrast of the focus ring and the hero text over the 12 video frames, Lighthouse before and after, then three checkers in parallel. Goran sees screenshots at 1440 and 375 px and short motion recordings before the commit.

Then F and G in `docs/tasks.md`. T5.4 must set `NEXT_PUBLIC_SITE_URL`; Goran has a Cloudflare account and starts on its free address.

## Waiting on Goran

- No portfolio site yet (J16): the footer link stays hidden. Blocks nothing.
- The agency name is open; the footer says "© {year} Stokon" (his decision of 11 Dec). If it changes, change `footer.copyright`.
- After launch: build or drop the Lottie line and `/styleguide`.

## Working rules that save time

- Goran pushes and merges himself: give him the push command, compare link and PR text. After his merge run `git fetch origin` and check that `origin/main` moved. `gh` is not installed; CI: `curl -s "https://api.github.com/repos/GogsNovakovic/nails_studio/actions/runs?per_page=4"`.
- Builders use `isolation: worktree`, write only inside it and never run git: they copy the branch's files in, the orchestrator diffs and copies the code back. Never symlink `node_modules`; use `cp -cR`. More in build notes §17.
- `export PATH="$HOME/.nvm/versions/node/v26.14.0/bin:$PATH"`. Never two commands at once that write `.next/` or `out/`. After one build, run e2e in two shards, each with its own `E2E_PORT` and `--output`.
- CI runs on Linux: e2e tests must not depend on macOS behaviour. Headless Chromium shows the bottle's static image; for the canvas use `--use-angle=metal`.
- Free decision letters: Q, T, U; J continues at J20.
