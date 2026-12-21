# Deployment

Build with Node 24, `npm ci`, `python scripts/content.py --check` and `npm run build`. Serve `dist/` on an HTTP origin. Its index pages, local fonts, model decoders, approved media, downloadable CV, metadata, sitemap, robots file, 404 page and CNAME are self-contained. Internal links assume the root of mateossharka.me.

The local preview runs at http://127.0.0.1:4173. Use `npm test` for the six viewport checks and interaction walkthrough. Direct links such as /projects/white-lies/, /projects/vroyt/, /research/ and /background/ resolve to physical index.html files. No SPA rewrite rule is necessary.

For an authorized release, use GitHub Actions as the repository's Pages source and manually dispatch **Publish the workshop** on main. The build job uploads only dist. The deploy job targets the github-pages environment. The workflow has no push trigger. Preserve the existing custom domain and HTTPS settings. The local implementation did not publish a site or change DNS. [GitHub Pages custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

For rollback, build the last reviewed revision and redeploy its static artifact. Review the generated public CV, any added project media and the physical mobile/Safari checks before releasing a revision.
