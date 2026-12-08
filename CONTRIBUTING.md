# Contributing

Corrections, clearer examples, accessible diagrams, and fixes to labs are all welcome. A first contribution can be as small as fixing a broken source link, clarifying a quiz answer, or documenting where a lab's numbers come from.

## Choose a starting point

| What you found | What to include |
| --- | --- |
| A bug in the site, a lab, or a simulation | The page URL or hash, steps to reproduce, expected and actual behavior, and browser or viewport details when relevant. [Bug report](https://github.com/M9nx/system-design-resource-kit/issues/new?template=bug_report.yml) |
| A curriculum or factual error | The spreadsheet tab and row, the current wording or number, a proposed correction, and the source that supports it. [Curriculum correction](https://github.com/M9nx/system-design-resource-kit/issues/new?template=curriculum.yml) |
| An idea for a new lesson, simulation, or larger change | The learner's problem, the proposed experience, and the existing lesson or simulation it builds on. [Idea or enhancement](https://github.com/M9nx/system-design-resource-kit/issues/new?template=feature.yml) |

Small fixes can go straight to a pull request. For changes that span lessons, shared models, or several simulation scenes, start with an issue so contributors can agree on the teaching goal. [Existing issues](https://github.com/M9nx/system-design-resource-kit/issues)

For conduct concerns, see the [Code of Conduct](./CODE_OF_CONDUCT.md). For suspected vulnerabilities, use the [security reporting policy](./SECURITY.md).

## Set up a local preview

Use Git and Node.js 22.23.4 or newer. The GitHub Pages workflow uses Node.js 24. The site is an Astro app: `npm run dev` serves the current lesson pages, and `npm run build` writes the Pages output. Lesson widgets stay classic scripts in `site/` with vendored GSAP. Coding checks go through the shared runner and the bundled CodeMirror editor. `npm run dev` and `npm run build` copy sql.js and Pyodide into `site/coding/vendor/` from the pinned npm packages. Pyodide loads only when a Python exercise runs. React is installed so a later change can add an island without another toolchain.

Fork the repository, replace `YOUR-USERNAME` in the clone URL, and start a branch for your change.

```bash
git clone https://github.com/YOUR-USERNAME/system-design-resource-kit.git
cd system-design-resource-kit
git switch -c docs/fix-scaling-example
npm ci
node scripts/check.mjs
npm run dev
```

Keep the dev server running while you edit and refresh the page after each change. Start with the page your change affects. [Local roadmap](http://127.0.0.1:8771/#roadmap) · [Local scalability lesson](http://127.0.0.1:8771/#skills/5)

## Find the right file

| Change | Start here |
| --- | --- |
| Roadmap phases and phase workshops | [`src/content/workshops/`](./src/content/workshops) and the workshop pages in [`site/app.js`](./site/app.js). Each workshop is `/workshops/{slug}.html` and `#workshops/{slug}`, linked from its phase. |
| Engineering blog notes | [`site/workshops.js`](./site/workshops.js) |
| Curriculum row IDs, labels, and categories | [`src/content/skills/`](./src/content/skills), [`src/content/blocks/`](./src/content/blocks), [`src/content/cases/`](./src/content/cases) |
| Skill notes, building blocks, and case studies | [`site/skills.js`](./site/skills.js), [`site/blocks.js`](./site/blocks.js), or [`site/cases.js`](./site/cases.js) |
| Source and reference links | [`site/references.js`](./site/references.js) |
| Full lessons and their labs | [`site/scalability.js`](./site/scalability.js), [`site/fundamentals.js`](./site/fundamentals.js), [`site/networking.js`](./site/networking.js), [`site/load-balancing.js`](./site/load-balancing.js), [`site/caching.js`](./site/caching.js), [`site/databases.js`](./site/databases.js), and the matching lab or model files |
| Routes, lesson rendering, and styling | [`site/app.js`](./site/app.js), [`site/lesson-view.js`](./site/lesson-view.js), and [`site/style.css`](./site/style.css) |
| In-browser coding checks | [`docs/coding/runner.md`](./docs/coding/runner.md), [`site/coding/runner.js`](./site/coding/runner.js), and [`site/coding-checks.js`](./site/coding-checks.js). Call `runCode`. Do not add another executor. |

### Lessons and curriculum

- Preserve spreadsheet row IDs and existing page links, such as `#skills/5`. A skill's row id is also its progress key. When a row changes, update the content entry and any skill pack record keyed to that row. [Curriculum spreadsheet](https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit)
- Add a skill by creating `src/content/skills/NNN-slug.json` with a new `row`, `phase` from 0 to 6, title, category, level, reference, and a one-line `explanation`. Leave `example` empty and `features` all false for an upcoming topic. Finish it by adding the lesson, quiz, coding check, and lab in the lesson scripts, then set `features` to match. The build derives `complete` only when lesson, quiz, coding, and lab all exist, `upcoming` when none of those exist and there is no worked example, and `partial` otherwise. `npm run build` fails if the entry's features do not match the code or the schema.
- Keep quiz answers, example calculations, code samples, and diagrams in sync. For rate or capacity changes, state the units and inputs in the lesson and distinguish published measurements from illustrative values.
- Keep learners close to the original sources. Add or update the reference key when a claim needs a source, and confirm the link supports the revised explanation. [Reference registry](./site/references.js)

### Simulations, diagrams, and UI

Choose the smallest teaching tool that fits the change. Use Request Flow to trace moving requests, a numeric lab to explore changing inputs, the skill pack workbench for a guided walkthrough, or a case study for design decisions. Give each example its own stated rates and capacity limits. [Simulation integration matrix](./docs/simulations/integration-matrix.md)

- Reuse `globalThis.RequestFlow` and the `flow-*` conventions. Pass the wires, nodes, tokens, and bursts groups to `drawScene`. Always pass `measureScene` (e.g. `launchState`) on custom mounts so DB bursts follow capacity math: `+riders` at APIs, `+1 · N waiting` at the database when **`measured.api > scene.db`**, otherwise `+1`. Keep `holdMotion` cleanup on navigation and respect reduced-motion preferences. [Request Flow guide](./docs/simulations/request-flow.md)
- Keep skill pack assets under `site/skill-pack/` and use relative `./skill-pack/` paths in rendered HTML. Preserve image attribution and license files when replacing or adding a figure. [Skill pack integration](./docs/skill-pack/integration.md) · [Image credits](./site/skill-pack/PUBLIC_IMAGE_CREDITS.md)
- Match the site's colors, borders, and shadows. Make controls reachable by keyboard, retain visible focus and status announcements, and preview narrow layouts for the affected panels. [Site styles](./site/style.css)
- Keep lesson scripts as classic scripts in `site/`. The production build publishes `site/index.html` and `site/request-lab.html`. For dependency or load-order changes, update the script order in `site/index.html` and verify that scripts still load in the check script's VM. [Script entry point](./site/index.html) · [Check script](./scripts/check.mjs)

## Verify the change

Run `node scripts/check.mjs` from the repository root for every pull request. It checks curriculum coverage, references, quiz answers, example calculations, and script loading.

| If you changed | Also check |
| --- | --- |
| A lesson, quiz, or case | Open the exact route. Try its changed examples or controls and check the expected answer against the cited source. |
| Request Flow | In `#skills/5`, try **Static** and **Dynamic**, step through the affected scenes, and navigate away and back. Check arrival bursts and reduced motion. If you changed the homepage demo, switch its scenarios and use the pause control. |
| A numeric lab | Test the defaults and a boundary relevant to the change, such as zero demand or a failed server. Compare inputs and outputs with the lesson's stated units. |
| Skill pack, build, or asset paths | Build and serve the Pages output. Open the changed lesson and verify its images, viewer controls, and links in the built copy. |
| Visual layout or navigation | Try a narrow viewport and keyboard-only navigation. Check focus, the affected links and controls, and any changing status text. |
| Browser smoke coverage | Run `npm test` after `npm ci` and `npx playwright install chromium`. It builds the Astro site and checks the homepage, hash routes, Request Flow, the scalability lab, a skill lab with a coding check, a phase workshop lab with its quiz and hand-coding check, request-lab, saved progress, and Content Security Policy console errors. |

To preview the built site, use the Astro preview server. It listens on port 8772 so it can run beside `npm run dev`.

```bash
npm run build
npm run preview
```

`node scripts/build-pages.mjs /tmp/sdrk-build` runs the same Astro build into another directory. The build fingerprints scripts, styles, and files under `skill-pack/`, `simulations/`, `coding/`, and `brand/`, then rewrites references to those names. `favicon.ico`, `robots.txt`, `sitemap.xml`, `llms.txt`, `site.webmanifest`, and `CNAME` keep their URLs. Icon paths inside the manifest, and social image URLs, use the fingerprinted files. Open the route you changed in the built copy. [Local Pages preview](http://127.0.0.1:8772/) · [Pages workflow](./.github/workflows/pages.yml)

## Open a pull request

1. Keep each commit focused on one change, then push your branch to your fork.
2. Open a pull request against `main`. Use the template to record what changed, why it helps learners, and how you verified it. Link any related issue and include the affected page hash.
3. For a visual change, include a screenshot or short recording. For a simulation or curriculum change, note any changed teaching numbers and the source or assumptions behind them.

Review the [project license](./LICENSE) and use the [pull request template](./.github/pull_request_template.md).

## Coding agents

Read the [agent guide](./AGENTS.md), follow the [contributing guardrails](./.cursor/rules/contributing-guardrails.mdc), and use the matching project skill under [`.cursor/skills/`](./.cursor/skills/) for Request Flow or skill pack changes. Create commits only when the contributor asks, leave Git configuration alone, and avoid force-pushing `main` or `master`.
