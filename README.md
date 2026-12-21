# The Workshop · Mateos Sharka

A static portfolio for mateossharka.me. All professional pages render as HTML. A shared Three.js canvas adds a mechanical engine, robotic exhibits, an architectural tour, a local portfolio guide and a kinetic contact sculpture.

## Run locally

Use Node 24 and npm from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open [the local portfolio](http://127.0.0.1:4173). To exercise the production build with desktop Chrome installed, keep the preview running, install the small Playwright video encoder with `npx playwright-core install ffmpeg`, then run `npm test` in a second terminal. The test prints the evidence directory. Set `QA_OUTPUT` to choose a different location.

## Handoff

- [Implementation plan](IMPLEMENTATION_PLAN.md) and [resume checkpoint](PROGRESS.md)
- [Design system](DESIGN_SYSTEM.md) and [experience choreography](EXPERIENCE_CHOREOGRAPHY.md)
- [Browser QA](QA_REPORT.md), [performance measurements](PERFORMANCE_REPORT.md) and [deployment](DEPLOYMENT.md)
- [Asset inventory](ASSET_REGISTRY.json), [integration contracts](ASSET_INTEGRATION_GUIDE.md) and [licenses](LICENSES.md)
- [Authoritative professional content](content/portfolio.json), [content guide](content/README.md) and [phase-one handover](FRONTEND_HANDOVER.md)

Use `python scripts/content.py --check` to validate the content and generated reading views. After editing professional records, run `python scripts/content.py --write`. Generate the two-page public portfolio CV and social image with `node web/art/print.mjs`, then rebuild. The public CV is composed from approved public fields. The original private résumé is outside the site.

The deployment artifact is `dist/`. Source models, raw reference media, QA captures and private verification records stay in the workspace.
