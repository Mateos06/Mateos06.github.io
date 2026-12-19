# Portfolio content contract

`portfolio.json` is the authoritative English content source. It contains professional copy, stable IDs, sources, projects, research references, skills, assets and text metadata. Generated root Markdown files are reading and handover views; edit JSON and run `python scripts/content.py --write` to update them.

Run `python scripts/content.py --check` before handover. No packages, database, backend or frontend framework are required. Collection relationships use IDs, not duplicated project descriptions. Research resolves a `projectId`; skills and achievements reference `projectIds`.

Only entries with `publicationApproval: "approved"` may be rendered. `verificationStatus` describes evidence, not seniority or proficiency. Project technologies describe the project stack; personal skills need individual contribution evidence. `metrics` always retain their labels, population and units. Null dates, credential URLs and media paths must be omitted from the interface. Never render unavailable assets or empty collections.

Private verification records and unresolved questions are ignored at the repository root. `.private/` holds source material. Exclude these from any future site output as well as Git history. No public route or build pipeline exists in this phase.
