# Contributing

Thank you for helping improve the System Design Resource Kit. This file is the contract for **human contributors and coding agents**.

## Start here

1. Read [AGENTS.md](./AGENTS.md) for file map and verification commands.
2. Run `node scripts/check.mjs` before you claim work is done.
3. For simulations, read [docs/simulations/integration-matrix.md](./docs/simulations/integration-matrix.md) and the tier-specific doc linked there.

## Local preview

```bash
python3 -m http.server 8771 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:8771/` and the skill or page you changed (e.g. `#skills/5`).

## Simulation tiers (do not mix teaching numbers)

| Tier | Doc |
|------|-----|
| Request Flow (SVG) | [docs/simulations/request-flow.md](./docs/simulations/request-flow.md) |
| Site numeric labs | `site/models.js`, `*-labs.js` |
| Skill pack | [docs/skill-pack/integration.md](./docs/skill-pack/integration.md) |

Each section of a lesson must state its own RPS/capacity when it differs from others on the same page.

## Request Flow rules

- Use `flow-*` CSS/DOM names and `globalThis.RequestFlow`.
- Always include a `bursts` SVG group when calling `drawScene`.
- Motion: dots on wires; `+N` and full-box glow **on arrival only**.
- Respect `prefers-reduced-motion` and `holdMotion` cleanup on navigation.
- Extend via scene data + small connectors — **do not** copy `drawScene` into new files.

## Visual and UX

- Match existing neubrutalist tokens in `site/style.css` (`--ink`, `--edge`, shadows, borders).
- Keep keyboard access and `role="status"` on live regions.
- Mobile: check stacked layouts (`flow-board`, `flow-pair`).

## Skill pack and curriculum

- Row IDs in `site/catalog.js` must stay aligned with the Skills Matrix spreadsheet.
- Pack assets under `site/skill-pack/`; preserve `PUBLIC_IMAGE_CREDITS.md` and license files.
- Build: `scripts/build-pages.mjs` copies `skill-pack/` and `simulations/` recursively.

## Dependencies

- Vendored scripts (e.g. GSAP) stay under `site/` with load order documented in `index.html`.
- New animation libraries need VM-safe load in `scripts/check.mjs` (window/self/timers as today).

## Git and agents

- Do **not** change git config.
- Do **not** force-push to `main` / `master`.
- Create commits **only when the contributor asks**.
- Use project skills in `.cursor/skills/` when editing matching areas.

## Pull request checklist

- [ ] `node scripts/check.mjs` passes
- [ ] Touched Request Flow → smoke `#skills/5` (Static + Dynamic)
- [ ] Touched pack or build → `node scripts/build-pages.mjs` to a temp dir and spot-check assets
- [ ] Touched curriculum → row IDs and references still resolve in `references.js`
- [ ] Teaching numbers unchanged or called out in copy and docs

## Questions

Open an issue or PR with context: skill row, tier (A–D), and what you expected learners to see.