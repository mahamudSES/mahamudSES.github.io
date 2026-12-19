# Md Mahamud Hasan — academic research portfolio

A static research portfolio for [mahamudses.github.io](https://mahamudses.github.io), built with Astro, Tailwind CSS v4, and GSAP.

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
```

## Build and test

```bash
npm run build
npx playwright install chromium
npm test
```

The build creates `dist/`. Preview it with `npm run preview`. The end-to-end tests verify navigation, image loading, theme persistence, CV, mobile menu, no mobile horizontal overflow, and the absence of a publications section. On Linux, if using an installed Chromium binary, set `CHROMIUM_PATH` to its executable.

## Deploy to GitHub Pages

1. In the repository `mahamudSES/mahamudSES.github.io`, ensure Settings → Pages → Build and deployment → Source is GitHub Actions.
2. Copy the contents of this project folder to the repository root, including the hidden `.github` folder and `.gitignore` file. Do not upload `node_modules`, `dist`, or local test output.
3. Commit and push to `main` using an authenticated account with write access.
4. The workflow in `.github/workflows/deploy.yml` installs dependencies, builds, runs Chromium tests, then deploys the static output if the tests pass. Watch progress in the repository's Actions tab.
5. Once the workflow succeeds, open https://mahamudses.github.io/.

## Edit the portfolio

- `src/data/profile.ts` — verified biography, interests, credentials, links and skills.
- `src/pages/index.astro` — home, research, projects, experience, contact.
- `src/pages/cv.astro` — printable academic CV summary. A complete original CV was not supplied.
- `src/styles/global.css` — responsive layout, colors, and reduced-motion styles.
- `public/images/` — AI-generated illustrative settling column and an example chart copied from the owner's educational settling-velocity repository.

The public profile README and linked GitHub repositories are the sources for the academic and repository descriptions. Ongoing multimodal classification is described based on the owner's previously stated research plans. No research outcomes are claimed. The chart uses synthetic data. No degree dates, personal email, or publication claims have been added. The generated visual is labeled as illustrative.

## Sources
- https://github.com/mahamudSES/mahamudSES/blob/main/README.md
- https://github.com/mahamudSES/observed-vs-theoretical-settling-velocity
- https://github.com/mahamudSES/ML-project
