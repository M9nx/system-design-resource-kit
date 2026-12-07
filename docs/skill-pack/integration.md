# Skill pack integration

How the System Design Skill Pack attaches to the main site. Distilled from the enhancement-cycle instructions; canonical paths live under [`site/skill-pack/`](../../site/skill-pack/).

## Routes and IDs

| Learner route | Skills Matrix `row` |
|---------------|---------------------|
| `#skills/5` | 5 (Scalability) |
| `#skills/N` | `row` in `site/catalog.js` / pack manifest |

Look up pack records by **`row`**, not display order alone. Preserve existing hash routes.

## Assets

| Path | Use |
|------|-----|
| `site/skill-pack/skills.js` | Manifest (`globalThis.skillPack.skills`) |
| `site/skill-pack/assets/` | Covers, concepts, examples, `public/` sourced figures |
| `site/skill-pack/PUBLIC_IMAGE_CREDITS.md` | Licenses and attribution |
| `site/skill-pack/diagram-viewer.js` + `.css` | Zoomable figures; load before lesson view |
| `site/skill-pack/simulations/workbench.js` | Walkthrough + numeric rendering |
| `site/skill-pack/simulations/extra-labs.js` | Pack-only numeric labs |

Prefix pack image paths with `./skill-pack/` in rendered HTML so GitHub Pages subpath builds work.

## Script load order

In [`site/index.html`](../../site/index.html): pack `skills.js` → `diagram-viewer.js` → `extra-labs.js` → `workbench.js` → `app.js`.

**Request flow:** `simulations/request-flow.js` must load before `scalability.js` and before `workbench.js` (row 5 step-through calls `mountScaleStep` → `RequestFlow.mountFlowStep`).

Site-owned labs: keep using existing `site/models.js`, `fundamentals-labs.js`, `networking-labs.js` — do not redeclare those constants from the archive.

## `app.js` mount

- Build `Map` from pack skills keyed by `row`.
- `SkillStudyPack.mount(element, record, options)` after lesson shell; cleanup on route change.
- Row 5: keep bespoke lesson in `scalability.js`; `showNumeric: record.row > 20` where applicable (rows 5–20 have site labs).

## Diagram viewer

- One viewer from `createDiagramViewer()`; `attach(anchor, figure, title)` per figure.
- `viewer.close()` on lesson change.
- Credits in page caption and viewer; keyboard: `+`, `-`, `0` fit, Escape close.

## Build output

`npm run build` runs Astro. [`scripts/fingerprint-site.mjs`](../../scripts/fingerprint-site.mjs) then hashes files under `skill-pack/`, `simulations/`, `coding/`, and `brand/` in place (the directory stays, the filename gains a content hash) and rewrites references in HTML, CSS, and classic scripts. [`scripts/build-pages.mjs`](../../scripts/build-pages.mjs) is the same build with an output directory argument.

## Public-reference figures

- `referenceFigures` on skill → resolve from top-level manifest object.
- Show title, caption, `alt`, intrinsic size, creator, source, license, `licenseUrl`.
- Ship `assets/public/licenses/` with builds.

## Row 5 acceptance

`#skills/5`: teaching example 180 vs 3×80, DB 140, 140 served of 200; capacity lab uses **different** rates (e.g. 600 / 650) with explicit copy; request-flow motion uses dots-on-wire and arrival bursts (`+riders` upstream; DB `+1 · N waiting` when **`measured.api > scene.db`**) per [request-flow.md](../simulations/request-flow.md).

## Verification

```bash
node scripts/check.mjs
npm run build
npm run preview
# preview on port 8772 — skills 5, 21, 103; pack images; diagram viewer; row 5 flow Dynamic
```