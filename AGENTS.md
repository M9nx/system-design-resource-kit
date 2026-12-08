# Agent guide

Short index for Cursor and other coding agents working in this repository.

## Required reading

| Task | Read first |
|------|------------|
| Any change | [CONTRIBUTING.md](./CONTRIBUTING.md) |
| Request-flow SVG/GSAP | [docs/simulations/request-flow.md](./docs/simulations/request-flow.md) + skill `.cursor/skills/request-flow-simulation/SKILL.md` |
| Skill pack / build / viewer | [docs/skill-pack/integration.md](./docs/skill-pack/integration.md) + `.cursor/skills/skill-pack-integration/SKILL.md` |
| Choosing lab vs flow vs pack | [docs/simulations/integration-matrix.md](./docs/simulations/integration-matrix.md) |
| Coding checks / runner | [docs/coding/runner.md](./docs/coding/runner.md) |

## Verify

```bash
npm ci
node scripts/check.mjs
npm run dev                                    # http://127.0.0.1:8771/#roadmap
npm run build && npm run preview              # fingerprinted Pages output on port 8772
npm test                                       # build, then smoke: routes, labs, coding, progress, CSP
```

Manual: `#skills/5` — store launch, interactive flow pair, step-through, capacity lab.

## File map

| Path | Role |
|------|------|
| `site/simulations/request-flow.js` | Shared `RequestFlow` API |
| `site/scalability.js` | Row 5 lesson HTML, scenes, `launchState`, `connectScalingLab` |
| `site/models.js` | `scalingOutcome` and shared lab math |
| `site/load-balancing.js` | Illustrated lessons for load-balancing rows 21, 23, and 24 |
| `site/caching.js` | Illustrated lessons for caching rows 26, 28, and 31 |
| `site/databases.js` | Illustrated lessons for database rows 32, 35, 37, and 38 |
| `site/skill-pack/` | Manifest, assets, workbench, diagram viewer |
| `site/app.js` | Hash routing, skill pages, phase pages, and `/workshops/{slug}` |
| `site/study-progress.js` | `localStorage` progress format and legacy keys |
| `astro.config.mjs` | Astro, React, and the classic-site integration |
| `src/content/` | Skills, blocks, cases, and workshops. Status is derived from lesson, quiz, coding, and lab |
| `src/pages/index.astro` | Homepage shell plus the Request Flow island |
| `src/components/RequestFlowIsland.tsx` | `client:visible` wrapper around `connectHomeArchitecture` |
| `scripts/classic-site.mjs` | Dev server for `site/`, then fingerprint on `astro build` |
| `scripts/curriculum-model.mjs` | Validates collections, derives status, writes `site/generated/curriculum.js` |
| `scripts/check.mjs` | Collection validation, quiz and lab checks, and the broken-entry probe |
| `scripts/build-pages.mjs` | Astro build into a chosen directory |
| `scripts/fingerprint-site.mjs` | Content hashes for scripts, styles, skill-pack, simulations, coding, and brand |
| `site/coding/runner.js` | Shared `runCode` contract for every coding check |
| `site/coding/run-sql.js` | sql.js worker. `npm run dev` and `npm run build` copy its wasm into `site/coding/vendor/` |
| `site/coding/editor-src.mjs` | CodeMirror 6 editor. Rebuild with `npm run bundle-editor` |
| `docs/coding/runner.md` | Runner request, result, and how to add a check |

## Guardrails

- Rules in `.cursor/rules/` (contributing guardrails always apply).
- No commits unless the user requests them.
- Minimal diffs. Keep lesson widgets as classic scripts in `site/`. Use a React island only when a task asks for one.