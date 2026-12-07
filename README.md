<p align="center">
  <a href="https://system-design.site/">
    <img src="docs/assets/logo.svg" width="96" height="96" alt="System Design Resource Kit">
  </a>
</p>

<h1 align="center">System Design Resource Kit</h1>

<p align="center">
  Study system design in plain English, from your first web request to production architectures. Practice with interactive diagrams, labs, and case studies.
</p>

<p align="center">
  <a href="https://system-design.site/#roadmap"><strong>Start the roadmap</strong></a>
  · <a href="https://system-design.site/#skills/5">Try the scalability lab</a>
  · <a href="https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit">Curriculum spreadsheet</a>
</p>

<p align="center">
  <a href="https://github.com/M9nx/system-design-resource-kit/stargazers"><img src="https://img.shields.io/github/stars/M9nx/system-design-resource-kit?style=flat-square&amp;label=stars" alt="GitHub stars"></a>
  <a href="https://github.com/M9nx/system-design-resource-kit/forks"><img src="https://img.shields.io/github/forks/M9nx/system-design-resource-kit?style=flat-square&amp;label=forks" alt="GitHub forks"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Non--Commercial-161514?style=flat-square" alt="Non-Commercial license"></a>
</p>

The site covers phases **0–5** of the curriculum and saves your roadmap and skill progress in your browser. Phase 6 is listed in the source spreadsheet.

The lesson map follows [Avinash Singh's System Design Resource KIT](https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit). Sheet snapshot: links compiled July 2026. The spreadsheet lists 99 skills. The site covers 104 skills, including five upcoming topics.

## Inside the kit

| Section | What to do |
| --- | --- |
| [Roadmap](https://system-design.site/#roadmap) | Follow six study phases with lessons, quizzes, and coding exercises. |
| [Skills](https://system-design.site/#skills) and [building blocks](https://system-design.site/#blocks) | Browse the curriculum by topic. Fundamentals and Networking include full lessons with worked examples and interactive labs. |
| [Scalability](https://system-design.site/#skills/5) | Trace requests through an architecture and test how changes in capacity affect throughput. |
| [Case studies](https://system-design.site/#cases) | Work through design scenarios and predict how each system handles a failure or trade-off. |
| [Engineering blogs](https://system-design.site/#reading) and [sources](https://system-design.site/#sources) | Read architecture notes with diagrams and find the original articles, books, and documentation. |

The skill pack adds diagrams, reference figures, and workbench labs to individual skill pages. The interactive architecture preview and the scalability lesson use the shared Request Flow simulation. [Skill pack integration](./docs/skill-pack/integration.md) · [Request Flow documentation](./docs/simulations/request-flow.md)

## Run locally

```bash
git clone https://github.com/M9nx/system-design-resource-kit.git
cd system-design-resource-kit
npm ci
npm run dev
```

Once the dev server starts, [open the local roadmap](http://127.0.0.1:8771/#roadmap). The app is Astro. The lessons, labs, and simulations still load as classic scripts from `site/`, and study progress stays in the same browser storage keys. The [progress page](https://system-design.site/#progress) can download that record or copy a progress code. Optional newsletter email stays switched off until the configuration in [the email setup](./docs/r4-setup.md) is present. [Privacy](https://system-design.site/#privacy) lists what would be stored.

Run the curriculum and script checks from the repository root before opening a pull request.

```bash
node scripts/check.mjs
```

Build the fingerprinted GitHub Pages output, then preview it:

```bash
npm run build
npm run preview
```

The preview listens on [port 8772](http://127.0.0.1:8772/). `npm test` builds that same output and runs the browser smoke tests.

## Contribute

For a bug or curriculum correction, include the page URL and the skill row when applicable. Use the contribution guide for verification steps and the agent guide for a file map. [GitHub issues](https://github.com/M9nx/system-design-resource-kit/issues) · [Contribution guide](./CONTRIBUTING.md) · [Agent guide](./AGENTS.md)

## License

**Non-commercial use only** — see [LICENSE](./LICENSE). Free for personal study, teaching, and open contributions back to this repo. **Not** for paid courses, commercial products, client work, or any use aimed at making money without **written permission** from the maintainer ([request via issues](https://github.com/M9nx/system-design-resource-kit/issues)).

Third-party images and vendored libraries keep their own terms: [image credits](./site/skill-pack/PUBLIC_IMAGE_CREDITS.md), [GSAP](./site/gsap.min.js), [MotionPathPlugin](./site/MotionPathPlugin.min.js).
