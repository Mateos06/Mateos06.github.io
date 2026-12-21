# Frontend handover

## Implemented frontend

The existing Phase 1 handover below describes the original content snapshot. The live implementation contract and current release status are in [the project README](README.md), [the resume checkpoint](PROGRESS.md) and [deployment instructions](DEPLOYMENT.md). The public portfolio CV is a new composition from approved content.


Phase 1 provides content and information architecture. No page design, frontend framework, CSS, animation, DNS change or deployment was implemented. Existing `CNAME` remains intact.

## Audited 3D assets

Use the [3D integration guide](ASSET_INTEGRATION_GUIDE.md) and [asset registry](ASSET_REGISTRY.json) for staged models, loading priorities, named controls and the local preview. The original collection is ready for frontend integration. Keep the held helmet outside the site and complete physical device checks before launch. [Asset audit](QUALITY_AUDIT.md)

## Read the content

Load [content/portfolio.json](content/portfolio.json) during a static build or fetch it as a static asset. It is the single authoritative professional content source. Read [content/README.md](content/README.md) for the contract and [CONTENT_ARCHITECTURE.md](CONTENT_ARCHITECTURE.md) for collection mapping. Do not parse the generated Markdown to recover facts already structured in JSON.

```javascript
const content = await fetch('/content/portfolio.json').then(r => {
  if (!r.ok) throw new Error('Portfolio content unavailable');
  return r.json();
});
const projects = content.projects.filter(p => p.publicationApproval === 'approved');
const research = content.research.map(r => ({
  ...r, project: projects.find(p => p.id === r.projectId)
}));
const dataScience = projects.filter(p => p.categories.includes('Data Science'));
const whiteLies = projects.find(p => p.id === 'white-lies');
```

The fetch path above assumes the custom domain root recorded in `CNAME`. Build-time imports are equally valid. No runtime library or service is prescribed.

## Available content

The JSON contains identity, biography variants, home copy, contact, education, professional experience, verified-scope projects, research references, entrepreneurship, achievements, evidence-linked expertise, certifications, community activities, timeline, current work, resume composition, future article policy, source references, assets and text SEO metadata. [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md) reports current counts.

Resolve IDs for cross-collection references. Display approved entries only, with supported limitations and ongoing statuses. Hide empty collections, missing dates, null credential links and unavailable assets. A `publicationApproval` of `approved` means supplied/reviewed content is eligible for integration; it does not mean a site has been published.

## White Lies integration requirements

- Add one project record under Data Science and Research. Research highlights resolve `research-white-lies` → `white-lies`.
- Keep individual contributions visible separately from team contributions and project-level results. Use the recorded research engineering role; do not relabel Mateos as sole author or sole collector.
- Preserve **51.776% weighted expected score**, **95% CI 51.653–51.899%**, and **1.776 percentage points above 50%**. Expected score includes half a point for a draw. Weighted outright-win share is **49.533%**.
- Keep **97,512,351 source games scanned** distinct from **836,070 sampled games analyzed**. Do not advertise the source scan as the analysis sample or as independent players.
- Keep March 1–31, 2025 as the game period and November 2026 as the reviewed contribution/collection period.
- Present 10,000 as replicates per final procedure, not the total number of every computation. Monte Carlo p≈9.999e-05 is the finite-simulation floor.
- H2 has 14/35 score-spread and 15/35 W/D/B-distribution rejections under separate BH corrections. Near-equal ratings leave only 1/28 score-spread rejections; no causal defense ranking follows.
- Label the output as a public reproducible research report and interactive research website. Do not label it peer reviewed, a journal article or an institutional publication.
- The external explorer reads saved aggregates. Do not describe filters as new tests, live games or chess-engine evaluation.

## Metadata and links

Use `seo.siteTitle`, descriptions, canonical base and route suggestions. Route metadata is preparatory: `/projects/white-lies/` and `/research/` do not exist yet. Create the matching route before emitting its canonical URL. Derive other project metadata from its canonical record.

`seo.structuredData` provides Person, CreativeWork and SoftwareSourceCode examples with Mateos as **contributor** to White Lies. No ScholarlyArticle is supplied. The site has no verified peer-reviewed article record; do not infer one from the research heading. No Open Graph image exists yet.

White Lies’ live URL returned HTTP 200 during review on December 19, 2026. Its notebook/report/code and recorded result summaries were inspected. The scientific pipeline was not rerun. Other demo links are supplied or repository-referenced URLs; availability is not guaranteed by this handover.

## Media, privacy and deployment

[ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md) describes assets, sources, captions, alt text and approval state. Do not copy upstream figures before checking reuse rights. No generated screenshot should be presented as authentic project evidence. Kantora media must label synthetic data and conceptual models.

The sanitized public CV is missing. Use `resume` to prepare it and omit a download action while `downloadUrl` is null. Do not add personal phone numbers, addresses, credentials or private source material.

Exclude `.private/`, `CONTENT_VERIFICATION.md` and `MISSING_INFORMATION.md` from both Git and any built site. Do not copy the whole workspace into an output directory. These ignored local files support verification and are not content collections.

GitHub Pages and the custom domain can host the eventual static frontend. This checkout contains no HTML entry point, static build or deployment workflow, so it is not a finished website. Phase 2 must implement and verify a static frontend before deployment. Preserve `CNAME`; do not change DNS or push/publish unfinished content as part of this phase.

## Validation

Run `python scripts/content.py --write` after JSON edits and `python scripts/content.py --check` before handover. The check validates IDs, source keys, project relationships, approval status, White Lies numerical labels and synchronized Markdown. It does not certify external scientific findings or website deployment.
