import { esc, link, mono, route, safeRows } from './layout.mjs';
const list = (items) => '<ul>' + items.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
function block(title, content) {
  return content
    ? `<section class="detail-row"><h2>${esc(title)}</h2><div>${content}</div></section>`
    : '';
}
export function project(p, next, media) {
  const screenshot = media.map((image) =>
    `<figure class="project-capture"><img src="${esc(image.path)}" width="${image.width}" height="${image.height}" loading="lazy" alt="${esc(image.alt)}"><figcaption>${esc(image.caption)} ${link(image.source, 'Open this view ↗')}</figcaption></figure>`
  ).join('');
  const sections = [
    ['Problem', p.problem],
    ['Approach', p.description],
    ['My contribution', p.individualContributions],
    ['Team attribution', p.teamContributions],
    ['Data', p.dataset],
    ['Architecture', p.architecture],
    ['Method', p.methodology],
    ['Limitations', p.limitations],
    ['Next questions', p.futureWork],
  ];
  const results = (p.metrics ?? [])
    .map(
      (m) =>
        `<article class="metric"><span class="label">${esc(m.label)}</span><strong>${esc(m.display)}</strong><p>${esc(m.context)}</p></article>`,
    )
    .join('');
  return `<article class="detail"><a class="back" href="/workshop/#work">← The workshop</a>${mono(esc(p.categories.join(' / ')))}<h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p><div class="facts"><div>${mono('ROLE')}${esc(p.individualRole)}</div><div>${mono('STATUS')}${esc(p.status)}</div></div><div class="social">${p.repositoryUrl ? link(p.repositoryUrl, 'GitHub repository ↗', 'primary') : ''}${p.demoUrl ? link(p.demoUrl, 'Visit project ↗', 'line-link') : ''}${link('/doom/#' + p.slug, 'Open its exhibit in the Doom Universe', 'line-link')}</div>${screenshot}${sections.map(([title, value]) => block(title, Array.isArray(value) ? list(value) : value ? '<p>' + esc(value) + '</p>' : '')).join('')}${block('Technologies', p.technologies.map((t) => '<span class="tag">' + esc(t) + '</span>').join(''))}${block('Reported results', results)}<a class="next-case" href="${route(next)}">Next case study <strong>${esc(next.title.split(' — ')[0])} ↗</strong></a></article>`;
}
export function background(d) {
  const entries = (rows) =>
    safeRows(rows)
      .map((x) => `<article><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></article>`)
      .join('');
  return `<div class="detail cv"><a class="back" href="/workshop/#about">← The workshop</a>${mono('PROFESSIONAL BACKGROUND')}<h1>Mateos <em>Sharka.</em></h1><p class="lead">${esc(d.resume.summary)}</p><div class="social"><a class="primary" href="/media/mateos-sharka-portfolio-cv.pdf" download>Download portfolio CV ↓</a>${link('mailto:' + d.contact.email, 'Email Mateos ↗')}</div>${block('Education', entries(d.education))}${block('Experience', entries(d.experience))}${block(
    'Technical practice',
    safeRows(d.skills)
      .map(
        (s) =>
          `<article><h3>${esc(s.title)}</h3><p>${esc(s.items.map((x) => x.name).join(' · '))}</p></article>`,
      )
      .join(''),
  )}${block('Ventures', entries(d.entrepreneurship))}${block('Certifications', entries(d.certifications))}${block('Community', entries(d.community))}</div>`;
}
// The written laboratory: the same entries as the exhibits in the workshop, with everything a reader needs to check them.
const months = 'January February March April May June July August September October November December'.split(' ');
export function when(date) {
  if (!date) return '';
  const [a, b] = date.split('/').map((x) => x.split('-').map(Number));
  const name = ([y, m, q]) => [q, m && months[m - 1], y].filter(Boolean).join(' ');
  return !b ? name(a) : a[1] === b[1] ? `${a[2]}–${name(b)}` : `${name(a)} to ${name(b)}`;
}
export function research(d, stops) {
  const project_ = (r) => d.projects.find((p) => p.id === r.projectId);
  return `<article class="detail research-page"><a class="back" href="/workshop/#research">← The laboratory</a><h1>Research</h1><p class="lead">Each entry states what it is, where it can be read, what it found and what I did. Nothing here is called published unless its publisher lists it.</p>${safeRows(
    d.research,
  )
    .map((r) => {
      const p = project_(r);
      const facts = [
        ['Type', r.type],
        ['Status', r.publicationStatus],
        ['Authors', r.authors?.join(', ')],
        ['Venue', r.venue],
        ['Date', when(r.date)],
        ['ISBN', r.isbn],
        ['DOI', r.doi],
      ].filter(([, v]) => v);
      return `<section class="paper" id="${r.id}"><h2>${esc(r.title)}</h2><dl class="paper-facts">${facts
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
        .join('')}</dl><div class="paper-body"><h3>Abstract</h3><p>${esc(r.abstract)}</p><h3>Method</h3>${list(r.methodology)}<h3>Findings</h3>${list(r.findings)}<h3>My contribution</h3><p>${esc(r.contribution)}</p><p class="paper-links">${[
        ...(r.links || []).map(([t, h]) => link(h, t + ' ↗')),
        link('/workshop/#' + stops[r.id], 'Open its instrument in the laboratory'),
        ...(p ? [link(route(p), 'Case study →')] : [link('/projects/agrosmart/', 'Venture profile →')]),
      ].join('')}</p></div></section>`;
    })
    .join('')}</article>`;
}
