# Session handoff

> Written 25 Dec 2026. One page: overwrite it at the end of every batch. Read it after `AGENTS.md`, then `docs/tasks.md` ("Order of work") and `docs/agents-playbook.md` §3. Details of finished work: `docs/build-notes.md`, only the section you need.

## State

- `main` has everything up to T2.6b (PR #24).
- **Batch B (T2.7 to T2.10) is committed** on `feat/t2.7-t2.10-sections`; look approved by Goran (25 Dec). All gates green in the main tree: 1,010 unit tests, 119 built-HTML checks, 333 e2e. Goran pushes and merges.
- Details: build notes, "Batch B" (before §17).

## Next

1. Batch B merged by Goran, then `git fetch origin` and branch batch C from the new `main`.
2. **Batch C, T2.11, T2.12, T5.2:** plan approved (J16), one branch, one PR, after B is merged:
   - 404 with the tipped bottle, header, bar, footer note; logo link "Nails Studio, home" (add it to the brief).
   - Smooth scroll in CSS, off with reduced motion; active nav item and header shadow in at most 0.9 KB of JS; on very short viewports the header scrolls away and the bar stays.
   - Fix the sideways overflow with enlarged text (Header, Services, Prices, Hero h1; J1) and add the mobile-emulation lightbox test.
   - Titles and descriptions from `content/`, favicon from `logo-mark.svg`, `NailSalon` JSON-LD, sitemap, robots, `noindex` stays. Share image 1200 × 630 from the hero poster with the headline; Goran sees it before the commit.
3. Then D to G in `docs/tasks.md`. D (3D bottle) may run next to C.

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
- Free decision letters: Q, T, U; J continues at J18.
