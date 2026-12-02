# System Design Resource Kit

Study system design in plain English. Phases 0–5 follow the [curriculum spreadsheet](https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit). Phase 6 stays in the source roadmap for later work.

Open site/index.html in your browser. The study kit has no build dependencies and stores phase completion in that browser. For GitHub Pages, use the GitHub Actions source. The workflow checks the curriculum and then publishes the site directory.

- **Roadmap:** Read each phase, try its lab and quiz, and compare your handwritten code with the example.
- **Skills and building blocks:** Search the catalog and open individual study pages. Start with the full scalability lesson, which includes a capacity simulator, worked example, quiz, and Python exercise. Each skill links to its spreadsheet row and technical sources.
- **Case studies:** Step through one scenario per design and predict the answer to a failure or trade-off question.
- **Engineering blogs:** Read seven topics with architecture diagrams and graphs. The notes label published numbers and teaching inputs.
- **Source library:** Browse the original books, documentation, and repositories.

## Verify and edit

Run node scripts/check.mjs. Edit the source row labels and IDs in site/catalog.js if the curriculum changes. Skills, building blocks, and cases link back to those row IDs. Workshop lessons, quizzes, code exercises, and reading notes live in site/workshops.js.
