import { exhibits, interiors, assistant } from './design.mjs';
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
  return `<a class="skip" href="#main">Skip to content</a><header><a class="brand" href="/" aria-label="Mateos Sharka home">${mark}<span>Mateos Sharka</span></a><nav aria-label="Main navigation"><a href="/#work">Work</a><a href="/#research">Research</a><a href="/#about">About</a><a href="/portfolio/#archive">Archive</a><a href="/background/">CV</a></nav><div class="head-right"><a class="contact-link" href="/#contact">Get in touch <span>↗</span></a><button id="menu-button" aria-expanded="false" aria-controls="menu-list">Menu</button></div><div id="menu-list" hidden><a href="/#work">Work</a><a href="/#research">Research</a><a href="/#about">About</a><a href="/portfolio/#archive">Archive</a><a href="/background/">Professional CV</a><a href="/#contact">Get in touch ↗</a></div></header>`;
}
function guide() {
  return `<button class="guide-launch" aria-label="Open JARVIS assistant"><span class="jarvis-sigil" aria-hidden="true">✳</span> JARVIS</button><dialog id="guide" aria-labelledby="guide-title"><div class="guide-head"><span>Workshop intelligence</span><button class="circle close-guide" aria-label="Close JARVIS">×</button></div><h2 id="guide-title">JARVIS</h2><p id="jarvis-status" role="status">Portfolio assistant</p><div id="transcript" role="log" aria-label="Conversation"></div><form id="guide-form"><label for="question">Your question</label><div><input id="question" type="text" maxlength="800" placeholder="Ask about a project…" required><button aria-label="Send question">↗</button></div></form><div class="prompts"><button>Compare the research projects</button><button>What did Mateos build in D.O.O.M.?</button></div><div class="guide-references"><a href="/portfolio/">Project index ↗</a><a href="/background/">Professional background ↗</a></div></dialog>`;
}
export function page({ title, description, path, body, data, home = false, fortress = false }) {
  const card = fortress ? 'fortress-throne.webp' : 'social.jpg';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="https://mateossharka.me${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="https://mateossharka.me/media/${card}"><meta property="og:url" content="https://mateossharka.me${path}"><meta name="theme-color" content="${fortress?'#060908':home?'#191a19':'#f4f2eb'}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/media/mark.svg"><link rel="preload" as="font" crossorigin href="/fonts/dm.woff2" type="font/woff2"><link rel="stylesheet" href="/site.css">${fortress?'<link rel="stylesheet" href="/fortress.css">':'<link rel="stylesheet" href="/journey.css">'}${home?'<link rel="preload" as="font" crossorigin href="/fonts/instrument.woff2" type="font/woff2"><link rel="preload" as="image" href="/assets/environments/workshop/backgrounds/entrance.webp">':''}<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script></head><body class="${home?'workshop-home':fortress?'fortress-page':'record-page'}"><noscript><style>.guide-launch,.switcher,.inspect,.room-views,.tour,#menu-button,#interaction-note{display:none!important}.fallback-nav{display:flex;gap:16px;padding:12px var(--edge);font-size:14px;flex-wrap:wrap}</style></noscript>${home?'<a class="skip" href="#main">Skip to content</a><header class="world-header"><a class="world-brand" href="/"><b aria-hidden="true">M<span>/</span>S</b> <span>Mateos Sharka</span></a><a class="catalog-link" href="/portfolio/">Work index ↗</a></header>':fortress?'<a class="skip" href="#main">Skip to content</a>':header()}<noscript><nav class="fallback-nav" aria-label="Portfolio index"><a href="/#work">Work</a><a href="/#about">About</a><a href="/research/">Research</a><a href="/portfolio/#archive">Archive</a><a href="/background/">CV</a><a href="/#contact">Contact</a></nav></noscript><main id="main" tabindex="-1">${body}</main>${fortress?'':guide()}${home||fortress?'':'<footer>'}${home||fortress?'':`<a class="brand" href="/">${mark} Mateos Sharka</a><span class="label">Tirana, Albania</span><a href="#main">Back to top ↑</a></footer>`}<script type="module" src="/app.js"></script></body></html>`;
}
export function hero() {
  return `<section class="hero" id="workshop"><div class="hero-inner"><div class="hero-copy"><div class="edition"><b></b> THE WORKSHOP <span>/</span> PORTFOLIO 2026</div><h1>Intelligence,<br><em>engineered.</em></h1><p>I’m <strong>Mateos Sharka</strong>, an AI undergraduate in Tirana. I build machine learning systems and turn research questions into working software.</p><div class="actions"><a class="primary" href="#work">Explore my work <span>↘</span></a><a class="text-link" href="#about">Meet Mateos <span>→</span></a></div></div><figure class="exhibit"><div class="drawing" aria-hidden="true"><i></i><b></b></div><div id="hero-stage" class="stage"><img src="/media/aurel.webp" srcset="/media/aurel-small.webp 520w, /media/aurel.webp 1080w" sizes="(max-width: 660px) 68vw, 42vw" width="1080" height="1080" alt="AUREL inference engine with copper coil windings and titanium rings" fetchpriority="high"></div><div class="figure-note"><span class="small-dot"></span><span id="figure-code">AUREL / IE–07</span></div><button class="inspect" id="inspect" aria-pressed="false">Exploded view <span>＋</span></button><figcaption><div>${mono('INTERACTIVE SPECIMEN')}<strong id="exhibit-name">Intelligence engine</strong><a id="exhibit-case" class="exhibit-case" href="/projects/paradigmcart/" hidden>ParadigmCart case study &nearr;</a></div><div class="switcher"><button id="previous" aria-label="Previous exhibit">←</button><span id="exhibit-index">01 / 03</span><button id="next" aria-label="Next exhibit">→</button></div></figcaption></figure></div><div class="hero-foot"><a href="#about"><span>↓</span> Scroll to explore</a><span id="interaction-note">Drag to rotate · Scroll to inspect</span></div></section>`;
}
export function about(d) {
  return `<section id="about" class="about dark"><div class="about-image" id="room-stage"><img src="${interiors[0]}" alt="The private workshop with recessed lighting and central engineering workbench" loading="lazy"></div><div class="about-title">${mono('01 / THE WORKSPACE')}<h2>Inside the <em>workshop.</em></h2></div><div class="about-story"><p>I study artificial intelligence in Tirana, lead a student robotics team and build software around questions I can test.</p><a class="line-link" href="/background/">Education, experience & CV <span>↗</span></a></div><div class="room-views" role="group" aria-label="Workshop photographs"><button aria-pressed="true">Overview</button><button aria-pressed="false">Engineering</button><button aria-pressed="false">Research</button></div><button class="tour" id="tour" aria-pressed="false">Enter 3D workshop ↗</button></section>`;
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
    )}</div><aside class="venture">${mono('VENTURE / AGROSMART ALBANIA')}<p>${esc(d.entrepreneurship[0].summary)}</p>${link('/projects/agrosmart/', 'Venture profile ↗', 'line-link')}</aside><aside class="venture">${mono('COLLABORATION / VROYT')}<p>${esc(d.collaborations[0].summary)}</p>${link('/projects/vroyt/', 'Team project ↗', 'line-link')}</aside></section>`;
}
export function lab(d) {
  const metric = d.projects[0].metrics.find((x) => x.id === 'white-score');
  return `<section id="research" class="research section"><div class="section-head"><div>${mono('03 / RESEARCH NOTES')}<h2>The <em>laboratory.</em></h2></div></div><div class="lab-grid"><div class="plot"><span class="label">WHITE LIES / MARCH 2025</span><h3>White’s weighted<br>expected score</h3><div class="stat">${esc(metric.display)}</div><div class="scale-plot" role="img" aria-label="On a scale from 50 to 52 percent, the 95 percent confidence interval is 51.653 to 51.899 percent"><i></i></div><div class="axis"><span>50%</span><span>51%</span><span>52%</span></div><details><summary>Read the interval</summary><p>95% confidence interval: 51.653–51.899%. A draw counts as half a point. This measures expected score across eligible games.</p></details></div><div>${safeRows(
    d.research,
  )
    .map(
      (p) =>
        `<a class="research-row" href="${route(d.projects.find((q) => q.id === p.projectId))}"><span class="label">${esc(p.type)}</span><strong>${esc(p.title.split(' — ')[0])} <small>↗</small></strong><p>${esc(p.questions[0])}</p></a>`,
    )
    .join('')}</div></div></section>`;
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
          .join(' ')}</p></details>`,
    )
    .join('')}</div></section>`;
}
export function contact(d) {
  return `<section id="contact" class="contact dark"><div>${mono('05 / CONTACT')}<h2>Let’s build<br><em>what’s next.</em></h2><p>Open to AI and machine learning opportunities, applied research and collaborations.</p><a class="line-link" href="mailto:${esc(d.contact.email)}">${esc(d.contact.email)} ↗</a><div class="social">${link(d.contact.github, 'GitHub ↗')}${link(d.contact.linkedin, 'LinkedIn ↗')}${link('/background/', 'Professional CV ↗')}</div></div><div class="contact-art" id="contact-stage"><img src="/assets/models/mechanical-library/library-preview.webp" alt="Workshop collection of mechanical components" loading="lazy"></div></section>`;
}

export function practice() {
  const notes = [
    [
      '01',
      'Core',
      'Applied intelligence',
      'I study artificial intelligence at Metropolitan University of Tirana and machine learning at Holberton School Albania. In UniAssist I worked on an English-language university corpus and NLP experiments.',
      '/projects/uniassist/',
      'Read UniAssist',
    ],
    [
      '02',
      'Field rotor',
      'Statistical research',
      'For White Lies, I contributed statistical analysis, reproducibility checks and publication tooling to a collaborative study of 836,070 sampled chess games.',
      '/projects/white-lies/',
      'Read White Lies',
    ],
    [
      '03',
      'Control ring',
      'Engineering & automation',
      'I lead and mentor RoboTech student teams. On Graft, I contributed to the AI experience UI for evidence-based onboarding and follow-up.',
      '/projects/graft/',
      'Read Graft',
    ],
  ];
  return `<section class="practice section"><div class="practice-photo"><img src="/assets/models/intelligence-engine/thumb-exploded.webp" alt="Exploded view of the AUREL core, rotor and outer housing" loading="lazy"><span id="part-pin" aria-hidden="true">01</span></div><div class="practice-copy">${mono('ENGINEERING ANATOMY')}<h2>How I <em>work.</em></h2><div class="practice-notes">${notes.map(([n, part, title, body, url, action], i) => `<details name="practice-chapter" data-part="${i}" ${i === 0 ? 'open' : ''}><summary><span class="label">${n} / ${part}</span>${title}</summary><p>${body}</p><a class="line-link" href="${url}">${action} ↗</a></details>`).join('')}</div></div></section>`;
}
