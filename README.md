# The Workshop · Mateos Sharka

The portfolio site for [mateossharka.me](https://mateossharka.me): a front page written by hand, and two connected 3D places behind it.

- **The front page** (`/`) is a CV that writes itself: portrait, education and experience, nine selected projects, awards, papers, skills, and the CV to download. A fountain pen writes it as the visitor scrolls. It loads no 3D code.
- **The workshop** (`/workshop/`) is about Mateos Sharka: identity, skills, research and recognition. Scrolling walks the visitor through one continuous building on a lake at dusk, past a helmet, a reactor, a robotic arm, a research laboratory with seven instruments, a recognition cabinet and JARVIS.
- **The Doom Universe** (`/doom/`) is the project portfolio: a fortress with seven chambers and fourteen projects, each with its own exhibit, a demonstration that visitors can operate, and a full record. Visitors reach it through the mask in the workshop. Its code and models load only then. Doctor Doom is the visual theme of the portfolio; D.O.O.M. (Data Orchestration & Optimization Machine) is one of the fourteen projects.

Every professional page is also static HTML, and the front page and both places can be read without scripts or WebGL. JARVIS is a portfolio assistant that answers from approved records, through a Cloudflare Worker backed by Google Gemini. When that service is unavailable, it falls back to an offline search of the same records.

## Run locally

Use Node 24 and Python 3 from the repository root.

```sh
npm ci
npm run check      # content validation, Worker and exhibit tests, production build and built-site audit
npm run preview    # serves dist/ at http://127.0.0.1:4173
npm test           # the browser suites, in a second terminal; needs desktop Chrome
```

`npm test` prints its evidence directory. Set `QA_OUTPUT` to choose another location and `QA_PART` to run one slice.

| Suite | Slices |
| --- | --- |
| `node web/qa-profile.mjs` (front page and the ink transition) | `pen`, `play`, `cover`, `modes`, `pages` (the project and record pages), `routes` (`QA_ENGINE` and `QA_SIZE` narrow it; needs Playwright's Firefox and WebKit) |
| `node web/qa.mjs` (workshop) | `walk`, `exhibits`, `laboratory`, `phone`, `engines`, `faults`, `conditions`, `throttle` (run alone) |
| `node web/qa-fortress.mjs` (Doom Universe and the crossing) | `walk`, `exhibits`, `phone`, `crossing`, `direct`, `slow`, `faults`, `engines` |

`QA_PATIENCE=3` triples every waiting time for a computer that is saving power. `QA_LIVE_JARVIS=1` adds a real conversation with the deployed Worker, which spends Gemini quota.

## Layout

| Path | Purpose |
| --- | --- |
| `content/portfolio.json` | Authoritative professional content. Validate with `python scripts/content.py --check`. After edits, run `--write` to regenerate the derived Markdown views. |
| `content/universe.json` | The Doom Universe: chambers, the fourteen exhibits, and what each one explains. |
| `content/demos.json`, `content/doom.json` | Measured data behind the demonstrations, and the D.O.O.M. project's team, status and engine results. |
| `web/build.mjs` | Builds the static routes and bundles. It checks media against `ASSET_REGISTRY.json` and writes `jarvis-config.json` and the offline `knowledge.json`. |
| `web/profile/content.mjs`, `web/profile/page.mjs`, `web/profile/profile.css` | The front page: its words, its HTML and its styles. The facts follow the CV of December 2026. To change a project card, put a picture in `web/profile/work/` and edit its line in `WORK`. The portrait is `web/profile/props/portrait.webp` (a cut-out with a transparent background) and `face.webp` (square); the print beside the contact section is `web/profile/work/night.webp`. |
| `web/details.mjs`, `web/pages/` | The project pages, `/portfolio/`, `/research/` and `/background/`: their HTML, `charts.mjs` (one drawing for each project), `play.mjs` (the controls that redraw it) and `pages.css`. The drawings use the same calculations as the Doom Universe, from `web/fortress-demos.mjs`. |
| `web/profile/ink.mjs`, `web/profile/word.mjs` | The pen: the introduction, writing by scroll, ink colours, drawing, and the shape of the handwritten word. |
| `web/cover.mjs` | The ink that covers the screen between the front page and the workshop. |
| `web/journey-content.mjs`, `web/journey.mjs`, `web/journey.css` | The workshop page: stops, captions, record sheets, scrolling, Still mode, failure notices and the crossing. |
| `web/world.mjs` | The workshop in 3D: rooms, machines, light, reflections, streaming and adaptive quality. |
| `web/workshop-tour.mjs`, `web/rail.mjs` | Where a visitor stands at each stop, and the walk between stops. The fortress uses the same rail. |
| `web/lab-instruments.mjs`, `web/lab-figures.mjs` | The seven laboratory instruments: their arithmetic, charts and table models. |
| `web/hologram.mjs`, `web/sky.mjs`, `web/mirror.mjs`, `web/trophies.mjs` | Holographic displays, the lake at dusk, floor reflections and the recognition cabinet. |
| `web/fortress-content.mjs`, `web/fortress-ui.mjs`, `web/fortress.css` | The `/doom/` page: written record, navigation, keyboard, panels. |
| `web/fortress.mjs`, `web/fortress-tour.mjs`, `web/fortress-exhibits.mjs` | The fortress in 3D, its walk and its fourteen exhibits. |
| `web/fortress-demos.mjs`, `web/fortress-console.mjs` | What each demonstration computes, and its controls. Tested by `npm run test:demos`. |
| `web/fortress-look.mjs` | Surface shader for baked light, shared by both places. |
| `web/portal.mjs`, `web/sound.mjs` | The tunnel between the two places, and optional synthesized sound. |
| `web/art/` | Blender scripts that built [the workshop](web/art/workshop/README.md) and [the fortress](web/art/fortress/README.md). `web/art/profile/` holds the pen, ink bottles and seal of the front page (`props.py`, then `cut.py`) and its card illustrations (`cards.mjs`). |
| `web/jarvis.mjs`, `worker/` | JARVIS dialog with offline search, and its Cloudflare Worker: retrieval, model call, grounding check, rate limits. |
| `web/qa-profile.mjs`, `web/qa.mjs`, `web/qa-fortress.mjs`, `web/audit-dist.mjs` | Browser suites and built-site audit. |

## Addresses

The workshop used to be the front page. Old links such as `/#research` or `/#jarvis` are forwarded to the same stop in `/workshop/` by a small script in the front page's head; `/#about`, `/#journey`, `/#work`, `/#awards` and `/#contact` open the front page's own sections.

## Review builds

`OUT_DIR` builds and previews a second copy beside `dist/`; `PORT` changes the preview port.

## Documents

- [Progress and remaining work](PROGRESS.md), [QA report](QA_REPORT.md), [performance](PERFORMANCE_REPORT.md), [deployment](DEPLOYMENT.md)
- [Design system](DESIGN_SYSTEM.md), [experience choreography](EXPERIENCE_CHOREOGRAPHY.md), [asset integration](ASSET_INTEGRATION_GUIDE.md), [licenses](LICENSES.md)
- Generated from content: [case studies](PROJECT_CASE_STUDIES.md), [research](RESEARCH_AND_PUBLICATIONS.md), [knowledge base](PORTFOLIO_KNOWLEDGE_BASE.md), [timeline](PROFESSIONAL_TIMELINE.md)

Asset documents refer to the JARVIS model by its asset codename, LUMEN.

After changing a room or an exhibit, retake its still pictures with `node web/art/stills.mjs workshop` or `node web/art/stills.mjs fortress` while the preview runs. Generate the social image with `node web/art/print.mjs`, then rebuild. The CV is Mateos’s own file: to replace it, overwrite `web/media/mateos-sharka-portfolio-cv.pdf`, its size in `ASSET_REGISTRY.json`, the picture of its first page (`web/profile/work/cv.webp`) and the size named in `CV` in `web/profile/content.mjs`. The deployment artifact is `dist/`. Source models, raw media, QA captures and private records stay outside it.
