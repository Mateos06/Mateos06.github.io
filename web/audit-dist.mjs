// Deterministic checks on the built site, for CI runners without a GPU. Run after `npm run build`.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const dist = 'dist', problems = [];
const fail = (m) => problems.push(m);

async function walk(dir) {
  const out = [];
  for (const name of await fs.readdir(dir)) {
    const f = path.join(dir, name);
    if ((await fs.lstat(f)).isDirectory()) out.push(...(await walk(f)));
    else out.push(f);
  }
  return out;
}
const files = await walk(dist);
const rel = (f) => '/' + path.relative(dist, f).split(path.sep).join('/');
const served = new Set(files.map(rel));
const resolves = (url) => {
  const clean = decodeURIComponent(url.split('#')[0].split('?')[0]);
  if (clean === '' ) return true;
  return served.has(clean) || served.has(clean.replace(/\/?$/, '/') + 'index.html');
};

// 1. Every root-relative link, source and stylesheet in every page resolves to a built file.
const pages = files.filter((f) => f.endsWith('.html'));
let links = 0;
for (const f of pages) {
  const html = await fs.readFile(f, 'utf8');
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
    links++;
    if (!resolves(url)) fail(`${rel(f)} links to missing ${url}`);
  }
  for (const [, url] of html.matchAll(/url\(["']?(\/[^"')]+)/g)) if (!resolves(url)) fail(`${rel(f)} references missing ${url}`);
  for (const [, url] of html.matchAll(/data-poster="(\/[^"]+)"/g)) if (!resolves(url)) fail(`${rel(f)} poster missing ${url}`);
}

// 2. No provider credentials in anything that is published.
const secret = /AIza[0-9A-Za-z_-]{35}|\bAQ\.[A-Za-z0-9_-]{30,}|\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}|LLM_API_KEY\s*=/;
for (const f of files.filter((f) => /\.(html|js|json|css|txt|xml|svg)$/.test(f))) {
  if (secret.test(await fs.readFile(f, 'utf8'))) fail(`Possible credential in ${rel(f)}`);
}

// 3. JARVIS: a valid public endpoint (or none, for offline search) and well-formed offline records.
const config = JSON.parse(await fs.readFile(path.join(dist, 'jarvis-config.json'), 'utf8'));
if (config.endpoint && !/^https:\/\/[a-z0-9.-]+\/api\/jarvis$/.test(config.endpoint)) fail('Invalid JARVIS endpoint ' + config.endpoint);
const knowledge = JSON.parse(await fs.readFile(path.join(dist, 'knowledge.json'), 'utf8'));
for (const row of knowledge) {
  if (!Array.isArray(row) || row.length !== 4 || row.some((x) => typeof x !== 'string' || !x.trim())) fail('Malformed knowledge row ' + JSON.stringify(row).slice(0, 80));
  else if (!/^\/(?:projects\/[a-z0-9-]+\/|background\/|portfolio\/|research\/|#contact)$/.test(row[2]) || !resolves(row[2].replace('#contact', ''))) fail('Knowledge row with unusable link ' + row[2]);
}

// The helmet model's licence requires visible credit wherever it ships.
if (files.some((f) => /mechanical-helmet/.test(rel(f)))) {
  const home = await fs.readFile(path.join(dist, 'workshop/index.html'), 'utf8');
  for (const need of ['Ashwani-Tyagi', 'modified', 'creativecommons.org/licenses/by-nc/4.0', 'sketchfab.com/3d-models/iron-man-helmet']) if (!home.includes(need)) fail('Helmet attribution missing: ' + need);
}

// The Doom Universe: licence credit, every project with a complete record, the D.O.O.M. team credited, and no award tied to D.O.O.M.
const read = async (f) => JSON.parse(await fs.readFile(f, 'utf8')), embedded = (html, id) => JSON.parse(html.match(new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</script>`))?.[1] || '{}');
const portfolio = await read('content/portfolio.json'), universe = await read('content/universe.json'), doom = await read('content/doom.json');
const approved = (rows) => rows.filter((x) => x.publicationApproval === 'approved'), exhibits = universe.chambers.flatMap((c) => c.exhibits);
{
  const page = await fs.readFile(path.join(dist, 'doom/index.html'), 'utf8').catch(() => '');
  for (const need of ['Madhesh03', 'Re-sculpted', 'creativecommons.org/licenses/by/4.0', 'sketchfab.com/3d-models/dr-doom-avengers-doomsday-armor', 'not affiliated with or endorsed by Marvel']) if (!page.includes(need)) fail('Fortress attribution missing: ' + need);
  for (const p of approved(portfolio.projects)) if (!exhibits.includes(p.slug)) fail(p.slug + ' has no exhibit');
  for (const c of universe.chambers) if (c.exhibits.length < 1 || c.exhibits.length > 2) fail(c.id + ' must hold one or two projects');
  if (new Set(exhibits).size !== exhibits.length) fail('A project appears twice');
  for (const id of exhibits) {
    const x = universe.exhibits[id], stop = page.includes(`id="${id}"`), section = page.split(`id="notes-${id}"`)[1]?.split('</section>')[0] || '';
    if (!x?.architecture?.length || !x.contribution || !x.results?.length || !x.demo) fail(id + ' has an incomplete record');
    if (!stop) fail(id + ' has no stop in the universe');
    for (const need of ['How it works', 'What I did', 'Results', 'href="']) if (!section.includes(need)) fail(`${id} page record lacks ${need}`);
    if (id !== 'doom' && /D\.O\.O\.M/.test(JSON.stringify(x))) fail(id + ' is described through D.O.O.M.');
  }
  for (const name of ['Reina Qose', 'Blevis Allushi']) if (!page.includes(name)) fail(name + ' is not credited');
  const people = Object.fromEntries(doom.team.map((t) => [t.name, t.work]));
  if (/orchestrator|profiling|app shell/i.test(people['Mateos Sharka'])) fail("A teammate's work is listed under Mateos");
  if (Object.keys(embedded(page, 'fortress-data').names || {}).length !== exhibits.length) fail('The 3D world and the page list different projects');
}
// The mask in the workshop comes from the same source figure, so its credit belongs there too.
{
  const home = await fs.readFile(path.join(dist, 'workshop/index.html'), 'utf8');
  for (const need of ['Madhesh03', 'creativecommons.org/licenses/by/4.0', 'sketchfab.com/3d-models/dr-doom-avengers-doomsday-armor']) if (!home.includes(need)) fail('Mask attribution missing: ' + need);
}
// The laboratory: one instrument and one complete record for every approved research entry, and a DOI only where the content has one.
{
  const page = await fs.readFile(path.join(dist, 'workshop/index.html'), 'utf8'), studies = embedded(page, 'journey-config').studies || {};
  for (const r of approved(portfolio.research)) {
    if (!studies[r.id]) fail(r.id + ' has no instrument in the laboratory');
    for (const k of ['abstract', 'methodology', 'findings', 'contribution', 'publicationStatus']) if (!r[k]?.length) fail(`${r.id} lacks ${k}`);
    if (!page.includes(`id="sheet-${r.id}"`)) fail(r.id + ' has no record sheet');
    if (r.doi && !/^10\.\d{4,}\//.test(r.doi)) fail(r.id + ' has a malformed DOI');
  }
  const known = approved(portfolio.research).flatMap((r) => [r.doi, ...r.links.map(([, to]) => to.split('https://doi.org/')[1])]).filter(Boolean);
  for (const f of files.filter((f) => /\.(html|json)$/.test(f))) for (const [doi] of (await fs.readFile(f, 'utf8')).matchAll(/\b10\.\d{4,}\/[^\s"'<>)]+/g)) if (!known.includes(doi)) fail(`${rel(f)} shows a DOI that no research record holds: ${doi}`);
}
// The front page: real links to the workshop, no 3D of any kind, and a card with a picture for every project it names.
{
  const page = await fs.readFile(path.join(dist, 'index.html'), 'utf8'), links = [...page.matchAll(/<a [^>]*href="\/workshop\/"/g)].length;
  if (links < 2) fail('The front page needs its two links to the workshop');
  if (/\.glb|modulepreload|\/js\/|\/app\.js|three/i.test(page.replace(/<title>[\s\S]*?<\/title>/, ''))) fail('The front page must not load the 3D code or models');
  if (/lorem|yourname|<your/i.test(page)) fail('The front page still holds a placeholder');
  if (page.length > 200000) fail('The front page grew to ' + page.length + ' characters');
  if (!(await fs.readFile(path.join(dist, 'workshop/index.html'), 'utf8')).includes('class="catalog-link profile-link" href="/"')) fail('The workshop has no way back to the profile');
}
// Links inside the site use the workshop's own address, not the front page's.
for (const f of pages.filter((f) => rel(f) !== '/index.html')) for (const [, h] of (await fs.readFile(f, 'utf8')).matchAll(/href="\/#([^"]+)"/g)) if (!['about', 'journey', 'process', 'work', 'awards', 'papers', 'toolbox', 'cv', 'contact'].includes(h)) fail(`${rel(f)} links to /#${h}, which moved to /workshop/`);
// Each view needs its own still, not a copy of another picture.
for (const [name, n] of [['fortress', exhibits.length + 2], ['workshop', 15]]) {
  const stills = files.filter((f) => rel(f).startsWith(`/media/${name}-`) && f.endsWith('.webp')), sizes = new Set(await Promise.all(stills.map(async (f) => (await fs.stat(f)).size)));
  if (stills.length !== n || sizes.size !== n) fail(`${name} stills are missing or duplicated: ${stills.length} of ${n}`);
}

// 4. Content rules from the brief, checked against published text.
const text = (await Promise.all(pages.map((f) => fs.readFile(f, 'utf8')))).join('\n') + JSON.stringify(knowledge);
if (/crewvia/i.test(text)) fail('CrewVia must not appear on the site');
const trek = [...text.matchAll(/[^.<>"]{0,200}Tech Trek[^.<>"]{0,200}/g)].map((m) => m[0]);
if (!trek.length) fail('CIT Tech Trek record missing');
if (trek.some((s) => /agrosmart/i.test(s) && !/kreston/i.test(s))) fail('CIT Tech Trek attributed to AgroSmart');
if (!knowledge.some((r) => /Tech Trek/.test(r[0] + r[3]) && /Kreston/i.test(r[3]))) fail('CIT Tech Trek record does not name the KrestonAlbania CRM');

// 5. Every page is English and has a canonical URL on the production domain.
for (const f of pages) {
  const html = await fs.readFile(f, 'utf8');
  if (!/<html lang="en">/.test(html)) fail(`${rel(f)} is not marked lang="en"`);
  if (!f.endsWith('404.html') && !/rel="canonical" href="https:\/\/mateossharka\.me\//.test(html)) fail(`${rel(f)} lacks a production canonical URL`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Audited ${pages.length} pages, ${links} internal links, ${files.length} files and ${knowledge.length} offline JARVIS records.`);
