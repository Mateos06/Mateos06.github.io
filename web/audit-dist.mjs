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
  const home = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
  for (const need of ['Ashwani-Tyagi', 'modified', 'creativecommons.org/licenses/by-nc/4.0', 'sketchfab.com/3d-models/iron-man-helmet']) if (!home.includes(need)) fail('Helmet attribution missing: ' + need);
}

// The fortress figure's licence requires credit, a link and a note of changes. The team's work must stay theirs, and no award may be tied to D.O.O.M.
if (files.some((f) => /models\/doom\//.test(rel(f)))) {
  const page = await fs.readFile(path.join(dist, 'doom/index.html'), 'utf8').catch(() => '');
  for (const need of ['Madhesh03', 'Re-sculpted', 'creativecommons.org/licenses/by/4.0', 'sketchfab.com/3d-models/dr-doom-avengers-doomsday-armor', 'not affiliated with or endorsed by Marvel']) if (!page.includes(need)) fail('Fortress attribution missing: ' + need);
  for (const name of ['Reina Qose', 'Blevis Allushi']) if (page.split(name).length < 3) fail(`${name} is not credited in both the team list and the contribution record`);
  const doom = JSON.parse(await fs.readFile('content/doom.json', 'utf8')), people = Object.fromEntries(doom.team.map((t) => [t.name, t.work]));
  if (/orchestrator|profiling|app shell/i.test(people['Mateos Sharka'])) fail('A teammate\'s work is listed under Mateos');
  const fortress = JSON.parse(page.match(/id="fortress-data"[^>]*>([\s\S]*?)<\/script>/)?.[1] || '{"relics":[]}');
  if (fortress.relics.length < 30) fail('Fortress collection is incomplete');
  for (const r of fortress.relics) if (['award', 'certificate'].includes(r.kind) && /D\.O\.O\.M/.test(JSON.stringify(r))) fail(`${r.id} is tied to D.O.O.M.`);
  // Each station needs its own still, not a copy of another picture.
  const stills = files.filter((f) => /media\/fortress-[a-z]+\.webp$/.test(rel(f))), sizes = new Set(await Promise.all(stills.map(async (f) => (await fs.stat(f)).size)));
  if (stills.length !== 8 || sizes.size !== 8) fail('Fortress stills are missing or duplicated');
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
