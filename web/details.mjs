// The pages behind the front page: projects, research, the index and the background. Short on top, the full record folded below.
import { esc, link, route, safeRows } from './layout.mjs';
import { chart, reading } from './pages/charts.mjs';
import { WORK } from './profile/content.mjs';
const list = (items) => '<ul>' + items.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
const prose = (v) => (Array.isArray(v) ? (v.length ? list(v) : '') : v ? `<p>${esc(v)}</p>` : '');
const button = (href, title, ghost = true) => `<a class="pill${ghost ? ' ghost' : ''}" href="${esc(href)}">${title}</a>`;
const short = (title) => title.split(' — ')[0];
const place = (t) => t.replace(/\bFirst place\b/gi, '1st place').replace(/\bSecond place\b/gi, '2nd place').replace(/\bThird place\b/gi, '3rd place');
const card = (slug) => WORK.find((w) => w.id === slug);
// The drawing with its controls. Without scripts the first state and its reading stay on the page.
export function play(id, data, demo) {
  const r = reading(id, data);
  return `<div class="play" data-play="${id}"><div class="chart">${chart(id, undefined, data)}</div><div class="side"><p class="play-title">${esc(demo.title)}</p><div class="console"><p class="f-head">${esc(r.head)}</p><dl class="f-read">${r.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div><p class="source">${esc(demo.note)}</p></div></div>`;
}
export const playData = (ids, demos) => `<script type="application/json" id="play-data">${JSON.stringify(Object.fromEntries(ids.map((id) => [id, demos[id]]))).replaceAll('<', '\\u003c')}</script>`;
const fold = (title, rows) => { const all = rows.filter(([, v]) => v?.length); return all.length ? `<details class="fold"><summary>${esc(title)}</summary><div class="fold-in">${all.map(([t, v]) => `<section><h3>${esc(t)}</h3>${prose(v)}</section>`).join('')}</div></details>` : ''; };

// One project. x is its record in content/universe.json; p is its longer record, where there is one.
export function project({ slug, name, kicker, x, p, links, next, demos, tech, media = [] }) {
  const w = card(slug), award = w?.won || (x.award ?? ''), picture = w ? `/profile/work/${w.image}` : x.demo ? `/media/fortress-${slug}.webp` : '';
  const shown = picture ? `<img src="${picture}" width="960" height="600" alt="${w?.kind === 'photo' ? 'Screenshot of' : 'Illustration for'} ${esc(name)}">` : `<div class="chart">${chart(slug)}</div>`;
  return `<article class="case"><a class="back" href="/#work">← All my work</a>
<div class="case-top"><div><p class="kicker">${esc(kicker)}</p><h1 class="hand">${esc(name)}</h1><p class="lead">${esc(x.line)}</p><p class="role"><b>${esc(w?.role || x.role)}</b></p><div class="actions">${links.map(([t, h], i) => button(h, t, i > 0)).join('')}</div></div>
<figure class="print"><span>${shown}</span>${award ? `<b class="won">${esc(award)}</b>` : ''}</figure></div>
<ul class="results">${x.results.map(([n, t]) => `<li><b class="hand${n.length > 9 ? ' long' : ''}">${esc(place(n))}</b> <span>${esc(place(t))}</span></li>`).join('')}</ul>
${x.demo ? `<section class="block"><h2 class="hand">Try it</h2>${play(slug, demos[slug], x.demo)}</section>` : ''}
<section class="block"><h2 class="hand">How it works</h2><ol class="flow">${x.architecture.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></section>
<section class="pair"><div><h2 class="hand">What I did</h2><p>${esc(x.contribution)}</p></div><div><h2 class="hand">Built with</h2><ul class="skills">${tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></section>
${media.length ? `<section class="block"><h2 class="hand">Screenshots</h2><div class="captures">${media.map((m) => `<figure><img src="${esc(m.path)}" width="${m.width}" height="${m.height}" loading="lazy" alt="${esc(m.alt)}"><figcaption>${esc(m.caption)}</figcaption></figure>`).join('')}</div></section>` : ''}
${p ? fold('Read the full record', [['Problem', p.problem], ['Approach', p.description], ['My contribution', p.individualContributions], ['Team', p.teamContributions], ['Data', p.dataset], ['Architecture', p.architecture], ['Method', p.methodology], ['Reported results', p.metrics?.map((m) => `${m.label}: ${m.display}. ${m.context}`)], ['Limitations', p.limitations], ['Next questions', p.futureWork]]) : ''}
<a class="next" href="/projects/${next.slug}/"><span>Next project</span><b class="hand">${esc(next.name)} →</b></a></article>${x.demo ? playData([slug], demos) : ''}`;
}
export function background(d) {
  const rows = (title, all) => `<section class="record"><h2 class="hand">${title}</h2><div>${all}</div></section>`;
  const entries = (list_) => safeRows(list_).map((x) => `<article><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></article>`).join('');
  return `<div class="case"><a class="back" href="/#about">← About me</a><p class="kicker">Professional background</p><h1 class="hand">Mateos Sharka</h1><p class="lead">${esc(d.resume.summary)}</p><div class="actions"><a class="pill" href="/media/mateos-sharka-portfolio-cv.pdf" download="Mateos-Sharka-CV.pdf">Download my CV ↓</a>${button('mailto:' + d.contact.email, 'Email me ↗')}</div>${rows('Education', entries(d.education))}${rows('Experience', entries(d.experience))}${rows('Skills', safeRows(d.skills).map((s) => `<article><h3>${esc(s.title)}</h3><ul class="skills">${s.items.map((x) => `<li>${esc(x.name)}</li>`).join('')}</ul></article>`).join(''))}${rows('Ventures', entries(d.entrepreneurship))}${rows('Certifications', entries(d.certifications))}${rows('Community', entries(d.community))}</div>`;
}
// The index: every project as a card, then the awards.
export function index(d, all) {
  const face = (q) => { const w = card(q.slug); return w ? `<img src="/profile/work/${w.image}" width="960" height="600" loading="lazy" alt="">` : `<span class="chart">${chart(q.slug, undefined, q.data)}</span>`; };
  return `<div class="case"><a class="back" href="/#work">← Selected work</a><section id="work"><p class="kicker">Project index</p><h1 class="hand">All ${all.length} projects</h1><p class="lead">Each one opens a short page with a drawing you can try.</p><div class="cards">${all.map((q) => `<a class="card" href="/projects/${q.slug}/"><span class="photo">${face(q)}</span>${card(q.slug)?.won || q.x.award ? `<b class="won">${esc(card(q.slug)?.won || q.x.award)}</b>` : ''}<span class="name">${esc(q.name)}</span><span class="line">${esc(q.x.line)}</span></a>`).join('')}</div></section>
<section id="archive"><p class="kicker">Archive</p><h2 class="hand">Awards and recognition</h2><div class="folds">${safeRows(d.achievements).map((x) => `<details class="fold"><summary>${esc(place(x.title))}${x.date ? ` <small>${esc(x.date.slice(0, 4))}</small>` : ''}</summary><div class="fold-in"><p>${esc(place(x.summary))}</p><p class="links">${(x.projectIds ?? []).map((id) => d.projects.find((p) => p.id === id)).filter(Boolean).map((p) => link(route(p), short(p.title) + ' →')).concat(d.collaborations.filter((c) => c.id === x.collaborationId).map((c) => link('/projects/' + c.slug + '/', c.title + ' →'))).join(' ')}</p></div></details>`).join('')}</div></section></div>`;
}
// The written laboratory: the same entries as the exhibits in the workshop, with everything a reader needs to check them.
const months = 'January February March April May June July August September October November December'.split(' ');
export function when(date) {
  if (!date) return '';
  const [a, b] = date.split('/').map((x) => x.split('-').map(Number));
  const name = ([y, m, q]) => [q, m && months[m - 1], y].filter(Boolean).join(' ');
  return !b ? name(a) : a[1] === b[1] ? `${a[2]}–${name(b)}` : `${name(a)} to ${name(b)}`;
}
const pictures = { 'research-white-lies': 'white-lies', 'research-brain-drain': 'brain-drain', 'research-tei': 'tei-snn', 'research-tipping': 'tipping-point', 'research-oncologic': 'oncologic', 'research-agrosmart-journal': 'agrosmart' };
export function research(d, stops, universe, demos) {
  const rows = safeRows(d.research), used = [];
  return `<article class="case research"><a class="back" href="/#papers">← Papers</a><p class="kicker">Research</p><h1 class="hand">Papers and studies</h1><p class="lead">What each one asks, what it found and what I did. Nothing is called published unless its publisher lists it.</p>${rows.map((r) => {
    const p = d.projects.find((q) => q.id === r.projectId), id = pictures[r.id]; if (id) used.push(id);
    const facts = [['Authors', r.authors?.join(', ')], ['Venue', r.venue], ['Date', when(r.date)], ['ISBN', r.isbn], ['DOI', r.doi]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    return `<section class="study" id="${r.id}"><p class="status">${esc(r.type)} · ${esc(r.publicationStatus)}</p><h2>${esc(r.title)}</h2>${id ? play(id, demos[id], universe.exhibits[id].demo) : `<div class="play one"><div class="chart">${chart('flow')}</div></div>`}
<div class="pair"><div><h3 class="hand">Findings</h3>${list(r.findings.slice(0, 3))}</div><div><h3 class="hand">What I did</h3><p>${esc(r.contribution)}</p><p class="links">${[...(r.links || []).map(([t, h]) => link(h, t + ' ↗')), p ? link(route(p), 'Project page →') : link('/projects/agrosmart/', 'Project page →'), link('/workshop/#' + stops[r.id], 'See it in the 3D workshop →')].join('')}</p></div></div>${fold('Abstract, method and details', [['Abstract', r.abstract], ['Method', r.methodology], ['More findings', r.findings.slice(3)], ['Publication', facts]])}</section>`;
  }).join('')}</article>${playData(used, demos)}`;
}
