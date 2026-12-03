# Request Flow Simulation

Canonical SVG + optional GSAP animation for teaching how requests move through clients, APIs, balancers, and databases.

## Module

- **Runtime:** [`site/simulations/request-flow.js`](../../site/simulations/request-flow.js)
- **Global:** `globalThis.RequestFlow`
- **Row 5 lesson wiring:** [`site/scalability.js`](../../site/scalability.js) (scenes, `launchState`, DOM controls)

Load order in [`site/index.html`](../../site/index.html): GSAP, then `request-flow.js`, then `scalability.js`, then pack workbench.

## Motion contract

1. **Dots on wires** — small `flow-token` circles travel along `flow-wire` paths (sampled with `getPointAtLength`, not MotionPath pills on the line).
2. **Arrival only** — `+N` appears in the `bursts` layer when a dot reaches a node; the **entire** node gets a `flow-glow` overlay and brief `flow-node.is-arrive` stroke pulse (not a corner LED).
3. **Green batches** — first dot of a batch shows `+riders` (e.g. `+3`); siblings show no duplicate count.
4. **Shared database** — each API→DB wire still carries one dot (`count: 1`). Use **`dbLimited = aggregate API cap > db cap`** (same choke-point test as the lesson topology, not the excess caption alone). When `dbLimited`, bursts and the database detail show **`+1 · N waiting`** with **`N = min(riders, healthy API paths) − 1`**; the database label also appends **`· N waiting`**. When APIs are the bottleneck (`api ≤ db`), DB arrivals stay **`+1`** only.
5. **Red drops** — unserved / failure hops use one red dot and `+1`.
6. **Static / reduced motion** — dots park on wires; bursts still apply when not live. `holdMotion` pauses GSAP when off-screen, tab hidden, or `prefers-reduced-motion: reduce`.

## SVG layer stack (order in `<svg>`)

| Layer | Role |
|--------|------|
| `wires` | Connector paths |
| `nodes` | Shadows, rects, labels |
| `tokens` | Moving dots |
| `bursts` | **Required** — transient glow rects and `+N` text |

Every `drawScene` call must pass all four groups. Omitting `bursts` clears arrival feedback.

## Scene object schema

```javascript
{
  demand: number,           // RPS arriving at clients
  db: number,               // database capacity (RPS)
  balancer: boolean,
  servers: [{ name, cap, down?: boolean }],
  reveal?: "clients" | "api" | "path",  // step-through only
  title?: string,           // flow-pair cards
  status?: string,          // step-through caption
  note?: string             // store-launch status line
}
```

Capacity labels and hop activity depend on `reveal` during stepped lessons.

## Capacity view model

`launchState(scene)` in `scalability.js` distributes accepted load across healthy servers and returns `{ api, path, served, excess, loads, limit, dbUsed }`. Register it once:

```javascript
RequestFlow.configure({ measureScene: launchState });
```

Other skills must supply their own `measureScene` if flows use different math; do not copy-paste `drawScene`.

## Public API

| Method | Purpose |
|--------|---------|
| `configure({ measureScene })` | Bind capacity helper used by `drawScene` / mounts when callers omit `measureScene` |
| `dbArrivalWaiting({ riders, healthyPaths, dbLimited })` | DB burst queue depth (`0` unless `dbLimited`) |
| `drawScene(layer, { clients, balancer, servers, database, scene })` | Rebuild diagram; starts GSAP loops when `layer.live` |
| `mountFlowPair(host, scenes[])` | Two compact side-by-side boards (lab / teaching compare) |
| `mountFlowStep(host, scene)` | Single step board + status line |
| `haltAll()` | Kill all `holdMotion` stops (lesson code should also clear its own timers) |
| `holdMotion(host, timelines)` | Visibility-aware play/pause; returns cleanup |
| `sceneBox`, `placeScene`, `segmentPath` | Layout helpers for custom mounts |

## CSS contract

All flow visuals use the `flow-*` prefix in [`site/style.css`](../../site/style.css): `flow-sim`, `flow-board`, `flow-svg`, `flow-wire`, `flow-node`, `flow-token`, `flow-glow`, `flow-burst`, `data-flow-*` hooks.

Keep neubrutalist tokens (`--ink`, `--edge`, `--yellow`, etc.); do not introduce unrelated animation libraries without vendoring and updating `scripts/check.mjs`.

## Extending to other skills

1. Add scene data (array or generator) in a small lesson file, e.g. `site/skills/row-NN-flow.js`.
2. Call `RequestFlow.configure({ measureScene })` if the default scalability model does not apply.
3. Mount with `mountFlowPair` or `mountFlowStep`; reuse HTML patterns from row 5.
4. Document teaching numbers in lesson copy so they are not mixed with other labs (see [integration-matrix.md](./integration-matrix.md)).

Do **not** fork `drawScene` per skill.

## Verification

- `node scripts/check.mjs`
- Open `#skills/5`, toggle **Dynamic**, walk store launch scenes and step-through.
- Narrow viewport: `flow-board` stacks; keyboard reaches transport buttons.