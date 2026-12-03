# System Design Resource Kit

Study system design in plain English. Phases 0–5 follow the [curriculum spreadsheet](https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit). Phase 6 stays in the source roadmap for later work.

Open site/index.html in your browser. The study kit stores phase and skill progress in that browser. The GitHub Actions workflow checks the curriculum and builds a static copy with content hashes in asset filenames so browsers load the files for each update.

- **Roadmap:** Read each phase, try its lab and quiz, and compare your handwritten code with the example.
- **Skills and building blocks:** Search the catalog and open individual study pages. Fundamentals and Networking include full lessons, worked examples, interactive graphs, quizzes, and coding exercises. Each skill links to its spreadsheet row and technical sources.
- **Case studies:** Step through one scenario per design and predict the answer to a failure or trade-off question.
- **Engineering blogs:** Read seven topics with architecture diagrams and graphs. The notes label published numbers and teaching inputs.
- **Source library:** Browse the original books, documentation, and repositories.

## Verify and edit

Run `node scripts/check.mjs`. Edit the source row labels and IDs in `site/catalog.js` if the curriculum changes. Skills, building blocks, and cases link back to those row IDs. Workshop lessons, quizzes, code exercises, and reading notes live in `site/workshops.js`.

## Contributing and simulations

- [CONTRIBUTING.md](./CONTRIBUTING.md) — checklist, tiers, git/agent constraints  
- [AGENTS.md](./AGENTS.md) — file map and verification for coding agents  
- [docs/simulations/request-flow.md](./docs/simulations/request-flow.md) — shared Request Flow (`flow-*`) convention  
- [docs/skill-pack/integration.md](./docs/skill-pack/integration.md) — pack assets, build, and viewer
