# Deployment

The site and its assistant deploy separately. GitHub Pages serves the static site, and a Cloudflare Worker serves JARVIS. The site reads the Worker address from `/jarvis-config.json`, which the build writes. The deployed Worker's address is the default in `web/build.mjs`; an optional `JARVIS_ENDPOINT` repository variable overrides it. The address is public. The Gemini key stays in the Worker's `LLM_API_KEY` secret.

## Quality gates

| Workflow | Trigger | Steps |
| --- | --- | --- |
| **Quality gates** (`.github/workflows/checks.yml`) | Push to `main`, pull requests | Content validation, Worker tests, exhibit demonstrations, production build, built-site audit |
| **Publish the workshop** (`.github/workflows/pages.yml`) | Manual dispatch on `main` | The same gates, then upload `dist/` and deploy to the `github-pages` environment |

The browser suite (`npm test`) needs desktop Chrome and a GPU, so it is not part of hosted CI. Run it locally against `npm run preview` before dispatching a release. See [QA_REPORT.md](QA_REPORT.md).

## Static site

1. Locally: `npm ci`, `npm run check`, then `npm run preview` and `npm test`.
2. Nothing to set in GitHub unless the Worker's address changes. In that case, change the default in `web/build.mjs`, or set **Settings → Secrets and variables → Actions → Variables → `JARVIS_ENDPOINT`**.
3. Push to `main`, then dispatch **Publish the workshop**. Keep GitHub Actions as the Pages source and keep the existing custom domain and HTTPS settings. `dist/CNAME` carries `mateossharka.me`.

Direct links such as `/projects/white-lies/` resolve to physical `index.html` files, so no SPA rewrite is needed. For rollback, rebuild the last good revision and dispatch the workflow on it.

## JARVIS Worker

`worker/` is a Cloudflare Worker named `mateos-workshop-jarvis`, deployed at `https://mateos-workshop-jarvis.mateossharka.workers.dev`. mateossharka.me's DNS is at Namecheap, not Cloudflare, so the Worker is served from its workers.dev address, not a route on the domain.

| Setting | Where | Value |
| --- | --- | --- |
| `LLM_PROVIDER` | `wrangler.jsonc` | `gemini` (or `openai`) |
| `LLM_MODEL` | `wrangler.jsonc` | `gemini-3.5-flash-lite`. `gemini-2.5-flash` is closed to new Google projects. |
| `ALLOWED_ORIGINS` | `wrangler.jsonc` | `https://mateossharka.me` |
| `LLM_API_KEY` | Worker secret | Google AI Studio key. Never commit it. |
| `JARVIS_LIMIT`, `JARVIS_BUDGET` | Rate-limit bindings | 4 requests/min per IP, 24 requests/min overall |
| `fetch_redirect_error` | Compatibility flag | Required. Without it, the Workers runtime rejects the provider request and every question returns 502. |

To update the Worker:

```sh
cd worker
npx wrangler login
npx wrangler secret put LLM_API_KEY   # paste the key at the prompt, not on the command line
npx wrangler deploy
```

If the key is typed on the command line, Wrangler stores it as the secret's name. Check with `npx wrangler secret list`: the only entry should be `LLM_API_KEY`.

Each question costs two Gemini requests: one to answer and one to check the facts. A Google project on the free tier allows 15 requests a minute for this model, so about seven questions a minute across all visitors. Beyond that, the site uses its offline search until the minute passes.

Provider failures are logged server-side (`npx wrangler tail`). Visitors see only a status code and the offline search. A depleted Google project returns HTTP 402, which the Worker reports as 503. For local development, copy `worker/.env.example` to `worker/.dev.vars` (gitignored) and run `npx wrangler dev`.

## Verifying a release

- The public CV (`web/media/mateos-sharka-portfolio-cv.pdf`) and the picture of its first page include Mateos’s phone number. Mateos confirmed on 27 December 2026 that it may be public.
- `https://mateossharka.me/` opens the handwritten front page. **Enter the 3D workshop** covers the screen in ink and opens `/workshop/`, and **Profile** leads back.
- `https://mateossharka.me/#research` forwards to `/workshop/#research`.
- `https://mateossharka.me/workshop/` opens the workshop. Scrolling to the mask shows **Enter Doom Universe**, and the browser's Back button returns to the mask.
- `https://mateossharka.me/doom/` opens the fortress, and `/doom/#graft` opens at that project's exhibit.
- `https://mateossharka.me/jarvis-config.json` contains the Worker URL.
- In the JARVIS dialog the status reads "Answers include portfolio sources", and a question about a project returns a passage with a source link.
- An `OPTIONS` request to the Worker with `Origin: https://mateossharka.me` returns 204. Any other origin returns 403.
