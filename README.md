# mahfujmustafa.dev

My personal site. It is a static Astro project that shows my research, my security and software
work, my experience and how to reach me. Every page is built ahead of time and served from GitHub
Pages.

## Pages

| Route                         | What is on it                                                     |
| ----------------------------- | ----------------------------------------------------------------- |
| `/`                           | Who I am, selected evidence, the projects I lead with and contact |
| `/work`                       | Every project, filterable by kind of work                         |
| `/work/allusion`              | Case study: client trust in a Roblox shooter                      |
| `/work/disky`                 | Case study: a Discord Gateway client over a raw WebSocket         |
| `/work/distribution-network`  | Case study: a distributor and reseller inventory app              |
| `/research`                   | My research, its methods and the published preprint               |
| `/research/psychedelic-model` | The perception study with its recorded runs and viewer            |
| `/about`                      | Background, school, experience and life outside code              |
| `/resume`                     | Resume, with a print layout and a PDF copy                        |
| `/system`                     | The colors, type, logo and components the site is built from      |

## Running it

Node 22 or newer.

```bash
npm install
npm run dev
```

The dev server runs on http://localhost:4321.

## npm scripts

| Script                 | What it does                                                        |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run dev`          | Dev server with hot reload                                          |
| `npm run build`        | Type-checks with `astro check`, empties `dist`, then builds into it |
| `npm run preview`      | Serves the built site                                               |
| `npm run lint`         | ESLint over TypeScript and Astro files                              |
| `npm run format:check` | Prettier check (3-space indent, double quotes)                      |
| `npm test`             | Vitest suites for the data, helpers and checks                      |
| `npm run check:site`   | Runs the link, structured data and resume PDF link checks on `dist` |
| `npm run verify`       | Everything CI runs, in order                                        |

## Build and check scripts

These run with Node from the project root.

| Script                                             | What it does                                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `node scripts/check-links.mjs`                     | Checks every internal link, asset and fragment in `dist`, and the sitemap                          |
| `node scripts/check-structured-data.mjs`           | Validates the JSON-LD on every built page and fails if a route in `src/data/site.ts` was not built |
| `node scripts/check-resume-pdf.mjs`                | Fails if the resume PDF has no links or links to a local address                                   |
| `node scripts/build-og-images.mjs`                 | Renders the 1200 by 630 share cards in `public/og/` from the site's own data                       |
| `node scripts/build-resume-pdf.mjs`                | Renders `/resume` from `dist` to `public/resume.pdf`; run it after a build                         |
| `node scripts/build-research-data.mjs <study dir>` | Converts the study's archived renders and writes `src/data/research/runs.json`                     |
| `node scripts/submit-indexnow.mjs --all`           | Sends every sitemap page to IndexNow; CI sends only the pages a deploy changed                     |

The share cards, the resume PDF and the research data are committed, so a normal build does not
need any of the build scripts.

## Shell shortcuts

Each one installs dependencies first if they are missing or stale.

| Script                          | What it does                                                     |
| ------------------------------- | ---------------------------------------------------------------- |
| `scripts/dev.sh`                | Frees the port, starts the dev server and opens the browser      |
| `scripts/rebuild.sh`            | Clears `dist`, `.astro` and the Vite cache, then builds          |
| `scripts/preview.sh`            | Builds and serves the production output                          |
| `scripts/check.sh`              | Lint, format check, tests, type check, build and the site checks |
| `scripts/fix.sh`                | Applies Prettier and ESLint fixes                                |
| `scripts/clean.sh [--all]`      | Removes build output and caches, `--all` adds `node_modules`     |
| `scripts/update.sh`             | Updates dependencies in range, then runs the checks              |
| `scripts/deploy.sh`             | Checks, pushes `main` and follows the CI run                     |
| `scripts/new-project.sh [name]` | Prints a project entry with the next `PRJ-` id to paste in       |

Set `PORT` to use something other than 4321, for example `PORT=4400 scripts/dev.sh`.

## Layout

```
src/
   assets/          images, optimized at build time by astro:assets
   components/
      case-studies/ parts of the three case studies
      editorial/    the sections of the About page
      exhibits/     the project exhibits on /work
      home/         one component per homepage section
      identity/     the M mark, wordmark and name display
      materials/    chamfers, seams, traces, vias and connector edges
      navigation/   header, footer and breadcrumbs
      primitives/   buttons, links, kickers, section heads and other small pieces
      research/     the research pages and the study viewer
      resume/       the resume page and its print layout
      system/       the sections of /system
   data/            all copy and numbers, typed in data/types.ts
   layouts/         the base page shell and font loading
   lib/             pure helpers, covered by tests
   pages/           routes
   scripts/         the signal routing script used across pages
   styles/          tokens.css holds every color, size and font; the other files hold shared classes
tests/              Vitest suites
```

Copy lives in `src/data`, not in markup. Adding a project means adding an entry to
`src/data/projects.ts`; `scripts/new-project.sh` prints one with every field the `Project` type
needs. The work index, counts and links follow from it. Colors come only from the custom properties
in `src/styles/tokens.css`, and `/system` shows the measured contrast of each pair.

The privacy policy and terms of service are the exception. They are static files in `public/`, kept
word for word from the previous site, with their colors in `public/legal.css`.

## Deploying

CI lints, checks formatting, runs the tests and builds on every push and pull request. To publish
to GitHub Pages, set the repository variable `DEPLOY_PAGES` to `true` and point Pages at
the `gh-pages` branch. Pushes to `main` then publish `dist` to that branch.

After a deploy, CI sends the sitemap pages that changed to [IndexNow](https://www.indexnow.org/), which
passes them to Bing. The key is the hex-named text file in `public/`, and it has to match the one in
`scripts/submit-indexnow.mjs`. A failed submission does not fail the run; send the
pages again with `--all`.
