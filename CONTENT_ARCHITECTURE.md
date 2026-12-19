# Content architecture

The authoritative source is [content/portfolio.json](content/portfolio.json). It separates professional information from presentation and requires no CMS, database or server. Root knowledge, inventory, case-study, research, timeline and asset documents are generated reading views. Handwritten architecture and handover documents describe integration rules rather than duplicating professional facts.

## Information hierarchy

Primary content is professional identity, selected AI/ML projects, research, experience, major achievements and career availability. Secondary content is education, entrepreneurship, expertise, supporting engineering work, certifications and professional journey. Community participation, media and future articles support these collections.

| Logical section | Source | Relationship |
| --- | --- | --- |
| Home | `profile`, `home`, `biography.short` | Resolve selected project and research IDs |
| About | `biography`, `profile` | Short, medium and extended first-person copy |
| Projects | `projects` | Filter the same records by `categories` |
| Research & Publications | `research`, `publications` | Research `projectId` resolves the canonical project; hide empty publications |
| Entrepreneurship | `entrepreneurship` | Venture narrative; implementation claims resolve a verified project where available |
| Professional Experience | `experience` | Role progression and supported responsibilities |
| Achievements | `achievements` | Preserve distinct recognition types and correct project relations |
| Education | `education` | Preserve expected completion and ongoing status |
| Technical Expertise | `skills` | Individual evidence level and project references |
| Certifications | `certifications` | Omit missing credential links |
| Community & Leadership | `community`, `experience` | Link experience rather than copy responsibilities |
| Professional Journey | `timeline` | Supported dates with original precision |
| Technical Insights | `articles`, `articlePolicy` | Future collection; hide while empty |
| Resume | `resume` and collection references | Assemble approved copy; omit download until supplied |
| Contact | `contact`, `profile.availability` | Professional contact only |

These are logical collections, not mandatory navigation items or prescribed layouts. Phase 2 determines navigation and routes.

## White Lies placement

Use stable project ID and slug `white-lies`. It belongs to both **Data Science** and **Research**, with Statistical Research, Probability and Big Data Analytics as additional categories. `research-white-lies` references that record instead of maintaining another copy of its metrics. `skills-data` and `skills-infrastructure` connect relevant capabilities to the project. The contribution timeline distinguishes November 2026 implementation work from March 2025 game dates.

White Lies is a strong research highlight. EnergyShield and Graft remain the selected applied AI entry points; frontend priorities are content suggestions rather than visual instructions. ParadigmCart is supporting engineering evidence.

## Record and evidence conventions

Every public collection record has a stable `id`, `publicationApproval`, `verificationStatus` and `sources`. Project fields cover summary, categories, status, technologies, individual role/contributions, supported implementation, limitations, links and optional results/media. Only supported fields are populated. Missing dates, metrics and credentials are omitted or null; neither means zero or completed.

Sources live once in the `sources` map. Public source references document reviewable facts. White Lies sources are pinned to the reviewed revision where practical. Private verification discussions and source documents remain in ignored local files, separate from this public evidence list.

Project-level technology lists do not automatically establish individual proficiency. Skills explicitly state practical, research, foundational or current-learning evidence. No proficiency scores or invented experience durations are used.

## Maintenance

Edit JSON, run `python scripts/content.py --write`, then `python scripts/content.py --check`. Keep existing IDs stable. Recheck project provenance before updating numerical results. Extend source evidence before adding publication, attribution, production-readiness or performance claims. Never feed private notes into a public site build.
