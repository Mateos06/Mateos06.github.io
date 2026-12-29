// The front page: one HTML file with its styles and script inside. The writing itself is in ink.mjs, the words in content.mjs.
import { esc } from '../layout.mjs';
import { head as cover } from '../cover.mjs';
import { stations, studies } from '../journey-content.mjs';
import { ME, NUMBERS, ROAD, STEPS, WORK, AWARDS, PAPERS, TOOLBOX, CV, ICONS } from './content.mjs';
import { strokes, nib, curve, slant } from './word.mjs';

const menu = ['about', 'journey', 'work', 'awards', 'contact'], sections = [...menu, 'process', 'papers', 'toolbox', 'cv'];
// Addresses from the time when the workshop was the front page. Sections with the same name stay here; the rest moved with the workshop.
export const moved = [...new Set([...stations.map(([id]) => id), ...studies.map(([, id]) => id)])].filter((id) => !sections.includes(id));
const forward = `(function(m){function go(){var h=location.hash.slice(1);if(h==='archive')location.replace('/portfolio/#archive');else if(m.indexOf(h)>=0)location.replace('/workshop/#'+h)}go();addEventListener('hashchange',go)})(${JSON.stringify(moved)})`;

// The handwritten word as a drawing, for visitors without scripts.
function still() {
  const f = (n) => +n.toFixed(1);
  return `<svg class="word-still" viewBox="0 0 760 300" role="img" aria-label="portfolio, handwritten"><g fill="var(--ink)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round">${Object.keys(strokes).map((k) => {
    const p = curve(strokes[k], 7), [x, y] = slant(nib[k]);
    let d = '';
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], q = [[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]];
      if ((b[0] - a[0]) * y - (b[1] - a[1]) * x < 0) q.reverse();
      d += 'M' + q.map((v) => v.map(f).join(' ')).join('L') + 'Z';
    }
    return `<path d="${d}"/>`;
  }).join('')}</g></svg>`;
}
const arrow = '<span aria-hidden="true">↗</span>';

export function profile({ data, css, js, points }) {
  const c = data.contact, first = ME.name[0].toUpperCase() + ME.name.slice(1), title = `${data.profile.name} | ${ME.role}`, site = c.website;
  const mail = `mailto:${c.email}?subject=${encodeURIComponent(`Hi ${first} 👋`)}`;
  const heading = (tag, text, more = '') => `<${tag} class="hand" data-write${more}>${esc(text)}</${tag}>`;
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: data.profile.name, jobTitle: ME.role, url: site, sameAs: [c.github, c.linkedin], image: `${site}/profile/props/portrait.webp` };
  const download = (cls, text) => `<a class="${cls}" href="${CV.file}" download="${CV.name}">${text} <span aria-hidden="true">↓</span></a>`, chips = (list) => `<ul class="skills">${list.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)}</title><meta name="description" content="${esc(data.biography.short)}"><link rel="canonical" href="${site}/"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(data.biography.short)}"><meta property="og:image" content="${site}/media/social.jpg"><meta property="og:url" content="${site}/"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#f6f2e9"><link rel="icon" href="/media/mark.svg">
<script>${forward}</script>${cover('profile')}<script>document.documentElement.classList.add('js')</script>
<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/caveat.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/instrument-roman.woff2"><link rel="preload" as="image" href="/profile/props/pen.webp">
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin><link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&amp;display=swap" media="print" onload="this.media='all'">
<style>${css}</style><noscript><style>.word,.doodle,.bottle,.dip-note,.hint,.clear{display:none!important}</style></noscript>
<script type="application/ld+json">${JSON.stringify(person).replaceAll('<', '\\u003c')}</script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="nav reveal"><a class="logo" href="#top" aria-label="${esc(data.profile.name)}, top of the page"><span>${first}</span> <span class="wide">${esc(data.profile.name.split(' ').slice(1).join(' '))}</span></a>
<nav aria-label="Main navigation">${menu.map((s) => `<a href="#${s}">${s[0].toUpperCase() + s.slice(1)}</a>`).join('')}</nav>
<div class="nav-end"><a class="to-workshop" href="/workshop/">3D workshop</a><a class="pill" href="#contact">Let’s talk <span class="wide">${arrow}</span></a></div></header>
<main id="main" tabindex="-1">
<section class="hero" id="top" aria-label="Introduction"><canvas class="doodle" aria-hidden="true"></canvas>
<div class="hey"><img class="face reveal" src="/profile/props/face.webp" width="288" height="288" alt=""><p class="hand hi" data-write>hi, i’m ${esc(ME.name)}</p></div>
<canvas class="word" role="img" aria-label="portfolio, handwritten"></canvas><noscript>${still()}</noscript>
<h1 class="reveal">${ME.headline}</h1><p class="sub reveal">${esc(ME.subline)}</p>
<div class="cta reveal"><a class="pill" href="/workshop/">Enter the 3D workshop</a><a class="pill ghost" href="#work">See my work</a>${download('pill ghost', 'Download my CV')}</div>
<p class="hint reveal"><span class="with-mouse">psst… draw anywhere up here, then scroll. the pen keeps going&nbsp;✎</span><span class="with-touch">scroll down. the pen keeps writing&nbsp;✎</span></p>
<span class="dip-note reveal" aria-hidden="true">dip me</span><button class="bottle reveal" type="button" aria-label="Dip the pen to change the ink colour"><img src="/profile/props/bottle-blueblack.webp" width="${points.bottle.width}" height="${points.bottle.height}" alt=""><i class="ring"></i></button>
<button class="clear" type="button" hidden>clear ✕</button></section>
<section class="about wrap" id="about"><div class="about-head"><p class="kicker">About me</p>${heading('h2', ME.aboutHeading)}</div>
<figure class="me"><p class="hand note" data-write aria-hidden="true">that’s me</p><img src="/profile/props/portrait.webp" width="765" height="1149" alt="Mateos Sharka in a dark checked suit and a black polo shirt, hands folded, looking into the camera" loading="lazy"></figure>
<div class="about-text later">${ME.about.map((p) => `<p>${esc(p)}</p>`).join('')}<dl class="facts">${ME.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
<ul class="numbers">${NUMBERS.map(([n, line]) => `<li><span class="hand big" data-write>${esc(n)}</span> <span class="later">${esc(line)}</span></li>`).join('')}</ul></section>
<section class="journey wrap" id="journey"><p class="kicker">Education and experience</p>${heading('h2', 'The road so far.')}
<ol class="road">${ROAD.map((r) => `<li class="stop"><span class="hand year" data-write aria-hidden="true">${r.from}</span><i class="dot" aria-hidden="true"></i><div class="stop-text">${heading('h3', r.title)}<div class="later"><p class="place">${esc(r.place)}</p><ul>${r.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div></div><p class="when later"><b>${r.kind}</b> ${esc(r.when)}</p></li>`).join('')}</ol></section>
<section class="process wrap" id="process"><p class="kicker">How I build</p>${heading('h2', STEPS.map((s, i) => (i ? s.title.toLowerCase() : s.title)).join(', ') + '.')}
<ol class="steps">${STEPS.map((s, i) => `<li class="step"><span class="num" aria-hidden="true">${i + 1}</span><div class="step-text">${heading('h3', s.title)}<p class="later">${esc(s.line)}</p></div><div class="icon" data-icon="${s.icon}" aria-hidden="true"><svg viewBox="0 0 70 60" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.icon].map((d) => `<path d="${d}"/>`).join('')}</svg></div></li>`).join('')}</ol></section>
<section class="work wrap" id="work"><p class="kicker">Selected work</p>${heading('h2', 'Things I’ve made.')}
<div class="cards">${WORK.map((w) => `<a class="card" href="${esc(w.link || '/projects/' + w.id + '/')}" target="_blank" rel="noopener"><span class="photo"><img src="/profile/work/${w.image}" width="960" height="600" loading="lazy" alt="${w.kind === 'photo' ? 'Screenshot of' : 'Illustration for'} ${esc(w.name)}">${w.demo ? '<b class="demo">DEMO</b>' : ''}</span>${w.won ? `<b class="won">${esc(w.won)}</b>` : ''}<span class="name">${esc(w.name)}</span><span class="role">${esc(w.role)}</span><span class="line">${esc(w.line)}</span><span class="sr"> (opens in a new tab)</span></a>`).join('')}</div>
<p class="more">More in the <a href="/portfolio/">project index</a> and the <a href="/research/">research record</a>, or walk through them in the <a href="/workshop/">3D workshop</a>.</p></section>
<section class="awards wrap" id="awards"><p class="kicker">Awards</p>${heading('h2', 'What the juries said.')}
<ol class="prizes">${AWARDS.map(([place, event, what]) => `<li class="prize"><span class="hand medal" data-write>${esc(place)}</span> <span class="event later">${esc(event)}</span> <span class="what later">${esc(what)}</span></li>`).join('')}</ol></section>
<section class="papers wrap" id="papers"><p class="kicker">Research</p>${heading('h2', 'Papers and open questions.')}
<div class="shelf">${PAPERS.map((r) => `<article class="paper later"><p class="status">${esc(r.status)}</p><h3><a href="${r.link}" target="_blank" rel="noopener">${esc(r.title)}<span class="sr"> (opens in a new tab)</span></a></h3><p>${esc(r.line)}</p></article>`).join('')}</div></section>
<section class="toolbox wrap" id="toolbox"><p class="kicker">Skills</p>${heading('h2', 'What’s in my toolbox.')}
<div class="drawers">${TOOLBOX.map(([name, list]) => `<div class="drawer">${heading('h3', name)}<div class="later">${chips(list)}</div></div>`).join('')}</div></section>
<section class="cv wrap" id="cv"><div class="cv-text"><p class="kicker">Curriculum vitae</p>${heading('h2', CV.heading)}<p class="cv-links later">${download('pill big', 'Download my CV')}<a class="plain" href="${CV.file}" target="_blank" rel="noopener">or read it here<span class="sr"> (opens in a new tab)</span></a></p><p class="cv-line later">${esc(CV.line)}</p></div>
<a class="sheet later" href="${CV.file}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="/profile/work/cv.webp" width="513" height="725" loading="lazy" alt=""></a></section>
<section class="contact wrap" id="contact"><div class="talk"><p class="kicker">Contact</p>${heading('h2', 'Let’s make something people want to touch.')}
<div class="hello later"><a class="pill big" href="${esc(mail)}">say hi to ${esc(ME.name)} ${arrow}</a></div>
<p class="links later"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><a href="${esc(c.linkedin)}">LinkedIn</a><a href="${esc(c.github)}">GitHub</a><a href="#cv">CV</a></p></div>
<figure class="night later"><img src="/profile/work/night.webp" width="560" height="700" alt="Mateos Sharka at night in a black coat, smiling, with the lights of a city far below" loading="lazy"></figure><img class="seal" src="/profile/props/seal.webp" width="${points.seal.width}" height="${points.seal.height}" alt="" loading="lazy"></section></main>
<footer class="wrap"><span>© ${esc(data.profile.name)} · written by hand</span><a href="#top">scroll back up, the pen rewinds <span aria-hidden="true">↑</span></a></footer>
<script type="module">${js.replaceAll('</script', '<\\/script')}</script></body></html>`;
}
