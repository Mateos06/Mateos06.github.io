# The Workshop · Mateos Sharka

The portfolio site for [mateossharka.me](https://mateossharka.me). Every professional page is static HTML. On the home page, a single Three.js world takes the visitor through nine scroll-driven stations: Entrance, the helmet (identity), AUREL (purpose), KESTREL (capabilities), ATRIUM (projects), the research laboratory, the recognition cabinet, JARVIS and Contact. JARVIS is a portfolio assistant that answers from approved records, through a Cloudflare Worker backed by Google Gemini. When that service is unavailable, it falls back to an offline search of the same records.

The D.O.O.M. chamber opens onto a second world at `/doom/`: a fortress laboratory with eight stations and 44 artifacts that can be picked up and turned. Its code and models load only when a visitor enters.

## Run locally

Use Node 24 and Python 3 from the repository root.

```sh
npm ci
npm run check      # content validation, Worker tests, production build and built-site audit
npm run preview    # serves dist/ at http://127.0.0.1:4173
npm test           # both browser suites, in a second terminal; needs desktop Chrome
```

`npm test` prints its evidence directory. Set `QA_OUTPUT` to choose another location, `QA_PART` to run one slice (`desktop`, `phone`, `engines`, `faults`, `conditions` or `throttle`; run `throttle` alone), `QA_QUICK=1` to skip the 820-pixel Chrome run and the WebKit run. For the fortress alone, use `npm run test:fortress`; its slices are `stations`, `relics`, `phone`, `crossing`, `direct`, `slow`, `faults` and `engines`. Set `QA_LIVE_JARVIS=1` to include a real conversation with the deployed Worker, which spends Gemini quota.

## Layout

| Path | Purpose |
| --- | --- |
| `content/portfolio.json` | Authoritative professional content, including the gallery order (`home.galleryOrder`) and research figures. Validate with `python scripts/content.py --check`. After edits, run `--write` to regenerate the derived Markdown views. |
| `web/build.mjs` | Builds the static routes and bundles. It checks media against `ASSET_REGISTRY.json` and writes `jarvis-config.json` and the offline `knowledge.json`. |
| `web/journey-content.mjs` | Home-page stations and record sheets. Emits the `#journey-config` block that the runtime reads. |
| `web/app.mjs` | Scroll, navigation, Still mode, record sheets, and world lifecycle (failure notices, context restoration). |
| `web/world.mjs` | The Three.js world: camera rail, exhibits, lighting and post-processing, streaming, adaptive quality and idle throttling. |
| `content/doom.json` | Everything the fortress says about D.O.O.M.: project status, team, stations, artifacts and engine results, read from its repository at the commit named in the file. |
| `web/fortress-content.mjs` | The `/doom/` page. Complete without scripts or WebGL. |
| `web/fortress-ui.mjs`, `web/fortress.css` | Fortress navigation, address bar, keyboard, record panel, Still mode. |
| `web/fortress.mjs` | The fortress world: loading order, camera, lights, reflections, adaptive quality. Uses `fortress-look` (materials), `fortress-machines` (the working exhibits), `fortress-paths` (walkable floor) and `fortress-plan.json` (positions). |
| `web/portal.mjs` | The tunnel and aperture that both worlds draw during the crossing. |
| `web/art/fortress/` | Blender scripts that built the fortress assets. |
| `web/trophies.mjs`, `web/panels.mjs` | The recognition cabinet and the glass record panels, both generated from approved content records. |
| `web/sound.mjs` | Optional synthesized spatial sound. Off until the visitor turns it on. |
| `web/jarvis.mjs` | JARVIS dialog: streaming client and offline record search. |
| `worker/` | JARVIS Cloudflare Worker: retrieval, Gemini or OpenAI call, grounding check, rate limits. |
| `web/qa.mjs`, `web/qa-fortress.mjs`, `web/audit-dist.mjs` | Browser suites and built-site audit. |

## Review builds

`OUT_DIR` builds and previews a second copy beside `dist/`; `PORT` changes the preview port.

## Documents

- [Progress and remaining work](PROGRESS.md), [QA report](QA_REPORT.md), [performance](PERFORMANCE_REPORT.md), [deployment](DEPLOYMENT.md)
- [Design system](DESIGN_SYSTEM.md), [experience choreography](EXPERIENCE_CHOREOGRAPHY.md), [asset integration](ASSET_INTEGRATION_GUIDE.md), [licenses](LICENSES.md)
- Generated from content: [case studies](PROJECT_CASE_STUDIES.md), [research](RESEARCH_AND_PUBLICATIONS.md), [knowledge base](PORTFOLIO_KNOWLEDGE_BASE.md), [timeline](PROFESSIONAL_TIMELINE.md)

Asset documents refer to the JARVIS model by its asset codename, LUMEN.

Generate the public CV and social image with `node web/art/print.mjs`, then rebuild. The deployment artifact is `dist/`. Source models, raw media, QA captures and private records stay outside it.
