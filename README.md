# Nails Studio

Concept landing page for **Nails Studio**, a fictional nail and lash salon in Balbriggan, Co. Dublin. Designed and built as a portfolio project.

**Stack:** Next.js 16 (static export) · Tailwind CSS 4 · TypeScript · React Three Fiber · Lottie · Cloudflare

## Highlights
- Scroll-driven Lottie that follows the visitor through the page
- Shade studio: try polish colours, nail shapes and finishes on a realistic hand in six skin tones and a real-time 3D bottle, then share the look by URL or call to book it
- Tabbed price list and an interactive bundle discount calculator
- Custom hand-drawn SVG icon set with draw-on and hover micro-interactions
- Public design system at `/styleguide` and a project write-up at `/case-study`
- FAQ and aftercare with `FAQPage` structured data
- Cookie-free Cloudflare Web Analytics
- WCAG 2.2 AA, reduced-motion support, Lighthouse targets in `docs/Tech.md`

## Docs (spec-driven)
| | |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | What and why, requirements with acceptance criteria |
| [`docs/Tech.md`](docs/Tech.md) | Stack, architecture, implementation details |
| [`docs/tasks.md`](docs/tasks.md) | Ordered tasks linked to acceptance criteria |
| [`AGENTS.md`](AGENTS.md) | Rules for AI coding agents |
| [`docs/agents-playbook.md`](docs/agents-playbook.md) | Agent team, ownership and prompts |
| [`docs/ai-prompts.md`](docs/ai-prompts.md) | Prompts used for AI-generated media |
| [`docs/image-credits.md`](docs/image-credits.md) | Source and licence of every asset |

## Scripts
```bash
pnpm dev        # local dev server
pnpm build      # static export to out/
pnpm lint && pnpm typecheck && pnpm test
```

---
Nails Studio is a fictional brand. Names, address, phone numbers and reviews are illustrative.
