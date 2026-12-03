---
name: request-flow-simulation
description: >-
  Edit or extend Request Flow SVG/GSAP simulations (flow-* DOM, RequestFlow API,
  scalability lesson mounts). Use when changing site/simulations/request-flow.js,
  flow motion, or row-5 flow diagrams.
---

# Request Flow simulation

## Before coding

Read [docs/simulations/request-flow.md](../../docs/simulations/request-flow.md) and [docs/simulations/integration-matrix.md](../../docs/simulations/integration-matrix.md).

## Must preserve

- Dots on wires (`flow-token`); no `+N` traveling on wires.
- Arrival: `flow-glow` over full node + `flow-burst` text.
  - Upstream hop: first green dot of a batch shows `+riders` (siblings silent).
  - Database hop: default `+1`; when **`measured.api > scene.db`** (`dbLimited`), use **`+1 · N waiting`** on the burst and **`· N waiting`** on the database detail where `N = dbArrivalWaiting({ riders, healthyPaths, dbLimited })`.
  - Drops: red dot + `+1`.
- `bursts` SVG `<g>` on every `drawScene`.
- `RequestFlow.holdMotion` and `haltAll` on teardown; honor `prefers-reduced-motion`.
- `flow-*` class prefix (not `launch-*`).

## Scene shape

`demand`, `db`, `balancer`, `servers[]` (`name`, `cap`, `down?`), optional `reveal`, `title`, `status`, `note`.

## Wiring a new lesson

1. Scene data in a small connector file (or existing lesson JS).
2. `RequestFlow.configure({ measureScene })` if not using scalability `launchState`.
3. `mountFlowPair` or `mountFlowStep` — never duplicate `drawScene`.

## Anti-patterns

- Corner-only LEDs instead of full-box glow.
- Mixing step-through rates (180/240/140) with capacity lab rates (600/650) without lesson copy.
- MotionPathPlugin for token labels on wires (dots use path sampling in `placeRiders`).

## Done when

- `node scripts/check.mjs` passes.
- `#skills/5` Dynamic shows moving dots and arrival bursts (if you touched motion).