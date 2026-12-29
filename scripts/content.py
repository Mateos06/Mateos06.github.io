"""Validate content relationships and render the presentation-independent handover."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def bullets(items):
    return "\n".join(f"- {item}" for item in items) + "\n"


def render(data):
    projects = {p['id']: p for p in data['projects']}
    profile = data['profile']
    knowledge = f"# Portfolio knowledge base\n\nGenerated from `content/portfolio.json`. Do not edit this view directly.\n\n## Professional identity\n\n{profile['name']} — {profile['headline']}\n\n{profile['summary']}\n\n{profile['availability']}\n\n"
    for size, copy in data['biography'].items():
        knowledge += f"## Biography: {size}\n\n{copy}\n\n"
    for key in ['education', 'experience', 'entrepreneurship', 'collaborations', 'achievements', 'certifications', 'community', 'currentWork']:
        knowledge += f"## {key}\n\n"
        for entry in data[key]:
            knowledge += f"### {entry['title']}\n\n{entry.get('summary', '')}\n\n"
            if entry.get('details'):
                knowledge += bullets(entry['details']) + '\n'
    knowledge += '## Technical expertise\n\n'
    for group in data['skills']:
        knowledge += f"### {group['title']}\n\n" + bullets([f"{s['name']} ({s['evidenceLevel']})" for s in group['items']]) + '\n'
    knowledge += '## Approved project collection\n\n' + bullets([f"[{p['title']}]({p['repositoryUrl']}) — {p['summary']}" for p in projects.values()])
    knowledge += '\n## Contact\n\n' + bullets([f"{k}: {v}" for k, v in data['contact'].items()])

    cases = '# Project case studies\n\nGenerated from `content/portfolio.json`. Results are project-level unless explicitly identified otherwise.\n\n'
    for p in projects.values():
        cases += f"## {p['title']}\n\n**ID:** `{p['id']}` · **Categories:** {', '.join(p['categories'])} · **Status:** {p['status']}\n\n{p['summary']}\n\n"
        for key, title in [('problem', 'Problem and objective'), ('description', 'Approach and implementation'), ('dataset', 'Data and population'), ('individualRole', 'Mateos’s role')]:
            if p.get(key):
                cases += f"### {title}\n\n{p[key]}\n\n"
        for key, title in [('individualContributions', 'Individual contributions'), ('teamContributions', 'Team contributions'), ('architecture', 'Technical architecture'), ('methodology', 'Methodology and evaluation'), ('challenges', 'Technical challenges'), ('limitations', 'Limitations'), ('futureWork', 'Future work'), ('lessons', 'Engineering lessons')]:
            if p.get(key):
                cases += f'### {title}\n\n' + bullets(p[key]) + '\n'
        if p.get('metrics'):
            cases += '### Project-level results\n\n' + bullets([f"**{m['label']}: {m['display']}** — {m['context']}" for m in p['metrics']]) + '\n'
        if p.get('benchmark'):
            b = p['benchmark']
            cases += f"### {b['label']} ({b['unit']})\n\n| Model | " + ' | '.join(h['label'] for h in b['horizons']) + ' |\n|' + ' --- |' * (len(b['horizons']) + 1) + '\n'
            cases += ''.join(f"| {m['name']} | " + ' | '.join(f"{m[h['id']]:.5f}" for h in b['horizons']) + ' |\n' for m in b['models']) + f"\n{b['scope']}\n\n"
        cases += '**Technologies:** ' + ', '.join(p['technologies']) + '\n\n'
        cases += f"[Repository]({p['repositoryUrl']})"
        if p.get('demoUrl'):
            cases += f" · [External demonstration or research website]({p['demoUrl']})"
        cases += '\n\n**Evidence:** ' + ', '.join(f"[{s}]({data['sources'][s]['url']})" for s in p['sources'] if data['sources'][s].get('url')) + '\n\n'

    research = '# Research and publications\n\nGenerated from `content/portfolio.json`. Project metrics, methodology and contribution detail resolve from the linked case study.\n\n'
    for r in data['research']:
        p = projects.get(r.get('projectId'))
        research += f"## {r['title']}\n\n{r['summary']}\n\n**Type:** {r['type']}\n\n**Publication status:** {r['publicationStatus']}\n\n"
        if r.get('authors'):
            research += f"**Authors:** {', '.join(r['authors'])}\n\n"
        for key, title in [('venue', 'Venue'), ('date', 'Date'), ('isbn', 'ISBN'), ('doi', 'DOI')]:
            if r.get(key):
                research += f"**{title}:** {r[key]}\n\n"
        research += f"### Abstract\n\n{r['abstract']}\n\n### Research questions\n\n" + bullets(r['questions']) + '\n### Methodology\n\n' + bullets(r['methodology']) + '\n### Findings\n\n' + bullets(r['findings'])
        research += f"\n### Contribution\n\n{r['contribution']}\n\n"
        if p:
            research += f"See [{p['title']}](PROJECT_CASE_STUDIES.md) for the wider scope and limitations.\n\n"
        if r['links']:
            research += '**Sources:** ' + ' · '.join(f"[{title}]({url})" for title, url in r['links']) + '\n\n'
    research += '## Publication policy\n\nOne conference paper and one accepted journal paper are listed. The title, authors and session of the conference paper were checked in the official Book of Abstracts and agenda; no DOI was found, so none is given. The journal paper follows the CV of December 2026 and has not appeared yet. Everything else here is a report, a public research website or a repository, and is labelled that way. Add a DOI, publisher or journal only after it has been verified at its source.\n'

    inventory = '# Content inventory\n\nGenerated from `content/portfolio.json`. All listed public records are approved for content integration; this does not imply deployment.\n\n| Collection | Records | Integration |\n| --- | ---: | --- |\n'
    for key in ['projects', 'research', 'education', 'experience', 'entrepreneurship', 'achievements', 'skills', 'certifications', 'community', 'timeline', 'currentWork', 'articles', 'assets']:
        inventory += f"| {key} | {len(data[key])} | {'Hide until populated' if not data[key] else 'Available in JSON'} |\n"
    inventory += '\n## Project identifiers and filters\n\n' + bullets([f"`{p['id']}` — {', '.join(p['categories'])}; {p['individualRole']}" for p in projects.values()])
    inventory += '\n## Maintenance\n\nUnavailable media are requirements, not acquired assets. Resume copy is available; a downloadable sanitized CV is not supplied. Public pages and assets must be built in Phase 2.\n'
    timeline = '# Professional timeline\n\nGenerated from `content/portfolio.json`. Month and year precision are retained; collection dates and data dates are distinct.\n\n'
    timeline += bullets([f"**{t['date']}** — {t['title']}: {t['summary']}" for t in data['timeline']])
    assets = '# Asset requirements\n\nGenerated from `content/portfolio.json`. No assets were generated or copied in this content phase.\n\n'
    for a in data['assets']:
        assets += f"## {a['id']}\n\n{a['summary']}\n\n- Related: {', '.join(a['relatedIds'])}\n- Type: {a['type']}\n- Availability: {a['availability']}\n- Usage approval: {a['usageApproval']}\n- Caption: {a['caption']}\n- Alt text: {a['alt']}\n- Source: {a['source']}\n\n"
    return {'PORTFOLIO_KNOWLEDGE_BASE.md': knowledge, 'PROJECT_CASE_STUDIES.md': cases, 'RESEARCH_AND_PUBLICATIONS.md': research, 'CONTENT_INVENTORY.md': inventory, 'PROFESSIONAL_TIMELINE.md': timeline, 'ASSET_REQUIREMENTS.md': assets}


def validate(data):
    required = ['profile', 'biography', 'contact', 'projects', 'research', 'skills', 'sources', 'seo', 'assets']
    assert all(key in data for key in required), 'Missing content collection'
    ids = []
    for name, collection in data.items():
        if isinstance(collection, list):
            for item in collection:
                assert item.get('id'), f'{name}: missing ID'
                assert item.get('publicationApproval') == 'approved', f'{name}: unapproved entry'
                ids.append(item['id'])
                for source in item.get('sources', []):
                    assert source in data['sources'], f'Unknown source: {source}'
    assert len(ids) == len(set(ids)), 'Duplicate content IDs'
    project_ids = {p['id'] for p in data['projects']}
    all_ids = set(ids) | {'profile'}
    for p in data['projects']:
        for key in ['slug', 'title', 'summary', 'categories', 'individualRole', 'individualContributions', 'technologies', 'repositoryUrl', 'limitations', 'sources']:
            assert p.get(key), f"{p['id']}: missing {key}"
        assert all(ref in all_ids for ref in p.get('mediaReferences', [])), 'Broken project media reference'
        assert all(ref in all_ids for ref in p.get('relatedAchievements', [])), 'Broken project achievement reference'
    for collection in [data['research'], data['achievements'], data['entrepreneurship'], data['timeline']]:
        for item in collection:
            refs = item.get('projectIds', []) + ([item['projectId']] if 'projectId' in item else [])
            assert all(ref in project_ids for ref in refs), f"Broken relation: {item['id']}"
    ventures = {v['id'] for v in data['entrepreneurship']}
    for r in data['research']:
        assert ('projectId' in r) != ('ventureId' in r), f"{r['id']}: needs one project or one venture"
        assert r.get('ventureId', 'venture-agrosmart') in ventures, f"{r['id']}: unknown venture"
        for key in ['title', 'type', 'status', 'publicationStatus', 'questions', 'abstract', 'methodology', 'findings', 'contribution']:
            assert r.get(key), f"{r['id']}: missing {key}"
        assert not r.get('authors') or 'Mateos Sharka' in r['authors'], f"{r['id']}: check the author list"
        assert all(len(link) == 2 and link[1].startswith('https://') for link in r['links']), f"{r['id']}: broken link"
        assert not r.get('doi') or r['doi'].startswith('10.'), f"{r['id']}: a DOI must be a real identifier"
    for group in data['skills']:
        for skill in group['items']:
            assert all(ref in project_ids for ref in skill['projectIds']), 'Broken skill evidence'
    for asset in data['assets']:
        assert all(ref in all_ids for ref in asset['relatedIds']), f"Broken asset relation: {asset['id']}"
    assert all(ref in project_ids for ref in data['home']['featuredProjectIds'])
    assert all(ref in all_ids for ref in data['home']['researchIds'])
    p = next(p for p in data['projects'] if p['id'] == 'white-lies')
    assert {'Data Science', 'Research'}.issubset(p['categories'])
    metrics = {m['id']: m for m in p['metrics']}
    assert metrics['source-games']['value'] == 97512351
    assert metrics['analyzed-games']['value'] == 836070
    assert metrics['white-score']['value'] == 51.776
    assert metrics['white-score']['unit'] == 'percent expected score'
    assert metrics['score-advantage']['unit'] == 'percentage points'
    assert metrics['white-score']['confidenceInterval'] == [51.653, 51.899]
    assert 'observational' in ' '.join(p['limitations']).lower()
    assert p['publicationStatus'] == 'Public reproducible research report; not peer reviewed'
    assert all(m.get('sources') and all(s in data['sources'] for s in m['sources']) for m in p['metrics'])
    tei = next(p for p in data['projects'] if p['id'] == 'tei-snn')
    bench = {m['name']: m for m in tei['benchmark']['models']}
    # Values from reports/v04/research_report.md at the pinned tei-report commit.
    assert (bench['AR(2)']['h5'], bench['AR(2)']['h20']) == (0.19481, 0.46345)
    assert (bench['Binary LIF']['h5'], bench['Binary LIF']['h20']) == (0.18772, 0.45104)
    assert (bench['Hybrid LIF']['h5'], bench['Hybrid LIF']['h20']) == (0.18710, 0.47510)
    assert next(m for m in tei['metrics'] if m['id'] == 'tei-h5')['value'] == bench['Binary LIF']['h5']
    assert all(s in data['sources'] for s in tei['benchmark']['sources'])
    assert data['resume']['downloadUrl'] is None, 'Sanitized CV must be supplied before linking'


def validate_universe(data):
    universe = json.loads((ROOT / 'content/universe.json').read_text(encoding='utf-8'))
    demos = json.loads((ROOT / 'content/demos.json').read_text(encoding='utf-8'))
    order = [e for c in universe['chambers'] for e in c['exhibits']]
    slugs = {p['slug'] for p in data['projects']} | {'agrosmart', 'vroyt'}
    assert not slugs - {'vroyt'} & {c['slug'] for c in data['collaborations']}, 'A collaboration needs its own address'
    assert len(order) == len(set(order)) and set(order) == slugs == set(universe['exhibits']), 'Every project needs exactly one exhibit'
    assert all(1 <= len(c['exhibits']) <= 2 for c in universe['chambers']), 'One or two projects per chamber'
    for slug, x in universe['exhibits'].items():
        for key in ['name', 'line', 'object', 'architecture', 'contribution', 'results', 'demo']:
            assert x.get(key), f'{slug}: missing {key}'
    # The exhibits take their figures from the same records as the case studies.
    white = {m['id']: m for m in next(p for p in data['projects'] if p['id'] == 'white-lies')['metrics']}
    assert round(demos['white-lies']['score'] * 100, 3) == white['white-score']['value']
    assert [round(x * 100, 3) for x in demos['white-lies']['ci']] == white['white-score']['confidenceInterval']
    # Conference 2026 second place belongs to the KrestonAlbania CRM and to nothing else.
    assert 'Tech Trek' not in json.dumps(universe), 'CIT Tech Trek does not belong to an exhibit'


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--write', action='store_true')
    mode.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = json.loads((ROOT / 'content/portfolio.json').read_text(encoding='utf-8'))
    validate(data)
    validate_universe(data)
    views = render(data)
    for name, content in views.items():
        path = ROOT / name
        if args.write:
            path.write_text(content, encoding='utf-8', newline='\n')
        else:
            assert path.is_file() and path.read_text(encoding='utf-8') == content, f'Stale view: {name}'
    print(f"Validated {len(data['projects'])} projects, {len(data['research'])} research entries and {len(views)} synchronized content documents.")


if __name__ == '__main__':
    main()
