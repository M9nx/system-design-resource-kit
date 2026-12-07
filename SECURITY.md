# Security policy

The System Design Resource Kit is a **static study site** (HTML, CSS, and client-side JavaScript). There is no sign-up and no account. Study progress stays in the browser. An optional email path can be switched on later: it stores only a newsletter row (never progress or answers) and stays off until its configuration is present. See [the email setup](./docs/r4-setup.md).

## Supported versions

Security fixes apply to the **`main` branch** and the current deployment at [system-design.site](https://system-design.site/).

## Reporting a vulnerability

If the repository's advisories page offers **Report a vulnerability**, use it to send a private report. [Repository advisories](https://github.com/M9nx/system-design-resource-kit/security/advisories)

If the button is unavailable, open an issue asking the maintainer for a private security contact. Keep the vulnerability details for the private report. [GitHub reporting guidance](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately) · [Open an issue](https://github.com/M9nx/system-design-resource-kit/issues/new)

In the private report, include the affected page or file, the behavior you observed, and the likely impact.

We aim to acknowledge reports within **7 days** and to ship a fix or mitigation on `main` when the issue is confirmed.

## Out of scope

- Social engineering or phishing aimed at maintainers
- Denial-of-service against third-party hosts (GitHub Pages, `m9nx.me`, spreadsheet links)
- Issues in third-party curriculum sources or linked external sites
- Findings that require modifying another user’s browser `localStorage` on their own machine (expected for offline progress)

## Good-faith research

We welcome good-faith security research on the deployed static site and this repo. Do not access data that is not yours, and do not disrupt the live site for other learners.

## License reminder

This project is [non-commercial](./LICENSE). Security reports do not grant permission to use the project commercially.
