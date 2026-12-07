# Agent guide

Short index for Cursor and other coding agents working in this repository.

## Required reading

| Task | Read first |
|------|------------|
| Any change | [CONTRIBUTING.md](./CONTRIBUTING.md) |
| Request-flow SVG/GSAP | [docs/simulations/request-flow.md](./docs/simulations/request-flow.md) + skill `.cursor/skills/request-flow-simulation/SKILL.md` |
| Skill pack / build / viewer | [docs/skill-pack/integration.md](./docs/skill-pack/integration.md) + `.cursor/skills/skill-pack-integration/SKILL.md` |
| Choosing lab vs flow vs pack | [docs/simulations/integration-matrix.md](./docs/simulations/integration-matrix.md) |

## Verify

```bash
node scripts/check.mjs
node scripts/build-pages.mjs /tmp/sdrk-build   # after pack/build/simulation path changes
npm test                                       # browser smoke: homepage, Request Flow, one lab, one coding check
```

Manual: `#skills/5` — store launch, interactive flow pair, step-through, capacity lab.

## File map

| Path | Role |
|------|------|
| `site/simulations/request-flow.js` | Shared `RequestFlow` API |
| `site/scalability.js` | Row 5 lesson HTML, scenes, `launchState`, `connectScalingLab` |
| `site/models.js` | `scalingOutcome` and shared lab math |
| `site/skill-pack/` | Manifest, assets, workbench, diagram viewer |
| `site/app.js` | Routing, `skillPage`, pack mount |
| `scripts/check.mjs` | Curriculum + VM load checks |
| `scripts/build-pages.mjs` | Fingerprinted build + recursive `skill-pack/`, `simulations/` |

## Guardrails

- Rules in `.cursor/rules/` (contributing guardrails always apply).
- No commits unless the user requests them.
- Minimal diffs; match existing JS style (classic scripts, no bundler).