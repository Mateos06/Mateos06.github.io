# Deployment

Build with Node 24, `npm ci`, `python scripts/content.py --check` and `npm run build`. Serve `dist/` on an HTTP origin. Its index pages, local fonts, model decoders, approved media, downloadable CV, metadata, sitemap, robots file, 404 page and CNAME are self-contained. Internal links assume the root of mateossharka.me.

The local preview runs at http://127.0.0.1:4173. Use `npm test` for the six viewport checks and interaction walkthrough. Direct links such as /projects/white-lies/, /projects/vroyt/, /research/ and /background/ resolve to physical index.html files. No SPA rewrite rule is necessary.

For an authorized release, use GitHub Actions as the repository's Pages source and manually dispatch **Publish the workshop** on main. The build job uploads only dist. The deploy job targets the github-pages environment. The workflow has no push trigger. Preserve the existing custom domain and HTTPS settings. The local implementation did not publish a site or change DNS. [GitHub Pages custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

For rollback, build the last reviewed revision and redeploy its static artifact. Review the generated public CV, any added project media and the physical mobile/Safari checks before releasing a revision.

## JARVIS Worker (Gemini)

The assistant runs in the Cloudflare Worker in `worker/`. It uses Google Gemini through Google's OpenAI-compatible endpoint (`LLM_PROVIDER=gemini`, `LLM_MODEL=gemini-3.5-flash-lite`, set in `worker/wrangler.jsonc`). Setting `LLM_PROVIDER=openai` with an OpenAI model and key switches it back to OpenAI. The provider key is a Worker secret only. It never appears in `wrangler.jsonc`, the static build or git.

1. Make sure the Google AI Studio project behind the key has billing or prepaid credits. A depleted project returns HTTP 402, which the Worker reports as 503 ("JARVIS is offline").
2. `cd worker && npx wrangler login`
3. `npx wrangler secret put LLM_API_KEY`, then paste the Gemini key at the prompt. Do not put the key on the command line, or Wrangler stores it as the secret's name.
4. `npx wrangler deploy`. mateossharka.me's DNS is at Namecheap, not Cloudflare, so the Worker is served from its workers.dev address: `https://mateos-workshop-jarvis.mateossharka.workers.dev/api/jarvis`. `wrangler.jsonc` enables the `fetch_redirect_error` compatibility flag. Without it the Workers runtime rejects the provider request, which uses `redirect: 'error'`, and every question returns 502.
5. Set the repository variable `JARVIS_ENDPOINT` to `https://mateos-workshop-jarvis.mateossharka.workers.dev/api/jarvis` (Settings → Secrets and variables → Actions → Variables) and dispatch **Publish the workshop**. The build writes it to `/jarvis-config.json`.

Provider failures are logged server-side (`npx wrangler tail`). Visitors see only the status code.

For local development, copy `worker/.env.example` to `worker/.dev.vars` (gitignored) and run `npx wrangler dev`. To serve the local preview against it, add `http://127.0.0.1:4173` to `ALLOWED_ORIGINS`. `npm run test:worker` runs the protocol tests with mocked provider responses. CI runs them on every publish.
