import { head as cover } from './cover.mjs';
// These pages fade into each other; the front page does not take part. Leaving for it ends the fade quietly.
const leaving = "<script>addEventListener('pageswap',function(e){var v=e.viewTransition;if(v){v.ready.catch(function(){});v.finished.catch(function(){});if(e.activation&&new URL(e.activation.entry.url).pathname==='/')v.skipTransition()}})</script>";
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const safeRows = (rows) => rows.filter((r) => r.publicationApproval === 'approved');
export const link = (href, title, cls = '') =>
  `<a class="${cls}" href="${esc(href)}">${esc(title)}</a>`;
export const route = (p) => '/projects/' + p.slug + '/';
export const mono = (txt) => `<div class="label">${txt}</div>`;
const mark = '<img class="logo-mark" src="/media/mark.svg" alt="" width="39" height="39">';
function header() {
  return `<a class="skip" href="#main">Skip to content</a><header><a class="brand" href="/" aria-label="Mateos Sharka home">${mark}<span>Mateos Sharka</span></a><nav aria-label="Main navigation"><a href="/#work">Work</a><a href="/workshop/#research">Research</a><a href="/#about">About</a><a href="/portfolio/#archive">Archive</a><a href="/background/">CV</a><a href="/workshop/">3D workshop</a></nav><div class="head-right"><a class="contact-link" href="/#contact">Get in touch <span>↗</span></a><button id="menu-button" aria-expanded="false" aria-controls="menu-list">Menu</button></div><div id="menu-list" hidden><a href="/#work">Work</a><a href="/workshop/#research">Research</a><a href="/#about">About</a><a href="/portfolio/#archive">Archive</a><a href="/background/">Professional CV</a><a href="/workshop/">3D workshop</a><a href="/#contact">Get in touch ↗</a></div></header>`;
}
function guide() {
  return `<button class="guide-launch" aria-label="Open JARVIS assistant"><span class="jarvis-sigil" aria-hidden="true">✳</span> JARVIS</button><dialog id="guide" aria-labelledby="guide-title"><div class="guide-head"><span>Workshop intelligence</span><button class="circle close-guide" aria-label="Close JARVIS">×</button></div><h2 id="guide-title">JARVIS</h2><p id="jarvis-status" role="status">Portfolio assistant</p><div id="transcript" role="log" aria-label="Conversation"></div><form id="guide-form"><label for="question">Your question</label><div><input id="question" type="text" maxlength="800" placeholder="Ask about a project…" required><button aria-label="Send question">↗</button></div></form><div class="prompts"><button>Compare the research projects</button><button>Which project shows his engineering best?</button></div><div class="guide-references"><a href="/portfolio/">Project index ↗</a><a href="/background/">Professional background ↗</a></div></dialog>`;
}
export function page({ title, description, path, body, data, home = false, fortress = false, preload }) {
  const card = fortress ? 'fortress-throne.webp' : 'social.jpg';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${home?cover('workshop'):''}${leaving}<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="https://mateossharka.me${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="https://mateossharka.me/media/${card}"><meta property="og:url" content="https://mateossharka.me${path}"><meta name="theme-color" content="${fortress?'#060908':home?'#191a19':'#f4f2eb'}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/media/mark.svg"><link rel="preload" as="font" crossorigin href="/fonts/dm.woff2" type="font/woff2"><link rel="stylesheet" href="/site.css">${fortress?'<link rel="stylesheet" href="/fortress.css">':'<link rel="stylesheet" href="/journey.css">'}${home?'<link rel="preload" as="font" crossorigin href="/fonts/instrument.woff2" type="font/woff2"><link rel="preload" as="image" href="/media/workshop-entrance.webp">':''}${preload?preload.first.map(f=>`<link rel="modulepreload" href="${f}">`).join('')+preload.world.map(f=>`<link rel="modulepreload" href="${f}" fetchpriority="low" media="(prefers-reduced-motion: no-preference)">`).join(''):''}<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script></head><body class="${home?'workshop-home':fortress?'fortress-page':'record-page'}"><noscript><style>.guide-launch,.switcher,.inspect,.room-views,.tour,#menu-button,#interaction-note{display:none!important}.fallback-nav{display:flex;gap:16px;padding:12px var(--edge);font-size:14px;flex-wrap:wrap}</style></noscript>${home?'<a class="skip" href="#main">Skip to content</a><header class="world-header"><a class="world-brand" href="/workshop/"><b aria-hidden="true">M<span>/</span>S</b> <span>Mateos Sharka</span></a><nav class="world-links" aria-label="Site"><a class="catalog-link profile-link" href="/">Profile</a><a class="catalog-link" href="/portfolio/">Work index ↗</a></nav></header>':fortress?'<a class="skip" href="#main">Skip to content</a>':header()}<noscript><nav class="fallback-nav" aria-label="Portfolio index"><a href="/">Profile</a><a href="/#work">Work</a><a href="/#about">About</a><a href="/research/">Research</a><a href="/portfolio/#archive">Archive</a><a href="/background/">CV</a><a href="/#contact">Contact</a></nav></noscript><main id="main" tabindex="-1">${body}</main>${fortress?'':guide()}${home||fortress?'':'<footer>'}${home||fortress?'':`<a class="brand" href="/">${mark} Mateos Sharka</a><span class="label">Tirana, Albania</span><a href="#main">Back to top ↑</a></footer>`}<script type="module" src="/app.js"></script></body></html>`;
}
export function work(d) {
  const projects = safeRows(d.projects);
  return `<section id="work" class="section"><div class="section-head"><div>${mono('02 / SELECTED WORK')}<h2>Built, <em>not imagined.</em></h2></div><span class="label">PROJECT INDEX / ${String(projects.length).padStart(2, '0')}</span></div><a class="feature" href="/projects/white-lies/"><div class="chess-art"><img src="/media/white-lies.webp" alt="Editorial still of an ivory chess king and pawns on a burgundy board" loading="lazy"></div><div class="feature-text">${mono('COLLABORATIVE RESEARCH / DATA SCIENCE')}<h3>White <em>Lies.</em></h3><p>Does moving first really matter? A statistical investigation across 836,070 sampled chess games.</p><span class="line-link">Open the case study ↗</span></div></a><div class="project-list">${projects
    .filter((p) => p.id !== 'white-lies')
    .map(
      (p) =>
        `<a href="${route(p)}"><strong>${esc(p.title.split(' — ')[0])}</strong><span>${esc(p.categories.slice(0, 2).join(' / '))}</span><i>↗</i></a>`,
    )
    .join(
      '',
    )}</div><aside class="venture">${mono('VENTURE / AGROSMART ALBANIA')}<p>${esc(d.entrepreneurship[0].summary)}</p>${link('/projects/agrosmart/', 'Venture profile ↗', 'line-link')}</aside>${safeRows(d.collaborations)
    .map((c) => `<aside class="venture">${mono('COLLABORATION / ' + esc(c.title.toUpperCase()))}<p>${esc(c.summary)}</p>${link('/projects/' + c.slug + '/', c.team ? 'Team project ↗' : 'Project record ↗', 'line-link')}</aside>`)
    .join('')}</section>`;
}
export function archive(d) {
  return `<section id="archive" class="section"><div class="section-head"><div>${mono('04 / THE ARCHIVE')}<h2>On the <em>record.</em></h2></div></div><div class="archive-list">${safeRows(
    d.achievements,
  )
    .map(
      (x) =>
        `<details><summary><span class="label">${esc(x.date?.slice(0, 4) || 'Award')}</span><strong>${esc(x.title)}</strong><i>+</i></summary><p>${esc(x.summary)} ${(
          x.projectIds ?? []
        )
          .map((id) => d.projects.find((p) => p.id === id))
          .filter(Boolean)
          .map((p) => link(route(p), p.title + ' ↗'))
          .concat(d.collaborations.filter((c) => c.id === x.collaborationId).map((c) => link('/projects/' + c.slug + '/', c.title + ' ↗')))
          .join(' ')}</p></details>`,
    )
    .join('')}</div></section>`;
}
