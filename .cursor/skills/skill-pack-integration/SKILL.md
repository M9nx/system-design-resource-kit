---
name: skill-pack-integration
description: >-
  Integrate or change the System Design Skill Pack (site/skill-pack, diagram
  viewer, workbench, build-pages copy, app.js mount). Use for pack assets,
  reference figures, or SkillStudyPack wiring.
---

# Skill pack integration

## Before coding

Read [docs/skill-pack/integration.md](../../docs/skill-pack/integration.md) and [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Must preserve

- Routes `#skills/N` keyed by manifest **`row`**, not display index alone.
- Image paths `./skill-pack/...` for Pages subpath builds.
- `request-flow.js` before `scalability.js` and `workbench.js` in `index.html`.
- Credits: creator, source, license on every public figure; keep `PUBLIC_IMAGE_CREDITS.md`.
- Astro build fingerprints `skill-pack/` and `simulations/` and rewrites `./skill-pack/` references.
- Reuse site `models.js` / fundamentals / networking labs — do not duplicate top-level constants from the archive.

## `app.js`

- `SkillStudyPack.mount` cleanup on route change.
- Row 5 special case: `scalability.js` content retained; pack walkthrough may use `mountScaleStep` → `RequestFlow.mountFlowStep`.

## Diagram viewer

- Load before lesson view; `close()` on lesson switch; keyboard zoom documented in integration doc.

## Done when

- `node scripts/check.mjs` passes.
- Spot-check skills with pack content (5, 21, 103) after asset or path changes.
- `npm run build` output includes fingerprinted pack and simulations files.