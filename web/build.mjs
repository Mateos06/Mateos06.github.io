import fs from 'node:fs/promises';
import path from 'node:path';
import { build, transform } from 'esbuild';
import { page, route, safeRows, esc } from './layout.mjs';
import { journey, studies, stations } from './journey-content.mjs';
import { project, background, research, index } from './details.mjs';
import { fortress } from './fortress-content.mjs';
import { profile } from './profile/page.mjs';
import { WORK } from './profile/content.mjs';
import {
  exhibits,
  assistant,
  drawerModel,
} from './design.mjs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const output = process.env.OUT_DIR || 'dist',
  data = JSON.parse(await fs.readFile('content/portfolio.json', 'utf8')),
  doom = JSON.parse(await fs.readFile('content/doom.json', 'utf8')),
  universe = JSON.parse(await fs.readFile('content/universe.json', 'utf8')),
  demoData = JSON.parse(await fs.readFile('content/demos.json', 'utf8'));
const registry = JSON.parse(await fs.readFile('ASSET_REGISTRY.json', 'utf8'));
const pub = new Set(registry.publication.allowlist);
const expected = new Set();
async function write(filename, value) {
  expected.add(filename.slice(1));
  await fs.mkdir(path.dirname(output + filename), { recursive: true });
  await fs.writeFile(output + filename, value);
}
async function copy(from, to) {
  await write(to, await fs.readFile(from));
}
const art = [
  ...new Set([
    ...exhibits.flatMap((x) => [x.image, x.mobile, x.desktop]),
    ...['helmet.glb','helmet-mobile.glb','helmet.webp'].map(x=>'/assets/models/mechanical-helmet/'+x),
    // the workshop building: three rooms, their light, and the mask
    ...['hall.glb','vault.glb','lab.glb','mask.glb',...['','m/'].flatMap(m=>[...['hall','vault','lab'].map(r=>'light/'+m+r+'.webp'),...['wall','floor'].flatMap(n=>['diff','nor','arm'].map(k=>'tex/'+m+n+'-'+k+'.webp'))])].map(f=>'/assets/environments/laboratory/'+f),
    drawerModel,
    assistant + 'thumb-hero.webp',
    '/assets/models/intelligence-engine/thumb-exploded.webp',
    '/assets/models/mechanical-library/library-preview.webp',
  ]),
].filter((x) => x.startsWith('/assets/'));
// The fortress is a separate world: nothing here is requested until a visitor enters it.
const doomRoot='/assets/models/doom/',rooms=['nave','west','east','crypt'],sets=['wall','stone','floor','metal','cloth'].flatMap(n=>['diff','nor','arm'].map(k=>n+'-'+k)).concat(['albedo','orm','normal'].map(k=>'figure-'+k));
art.push(...[...rooms.map(r=>'fortress-'+r+'.glb'),'figure.glb','figure-mobile.glb','exhibits.glb',...['','m/'].flatMap(m=>[...rooms.map(r=>'light/'+m+r+'.webp'),...sets.map(t=>'tex/'+m+t+'.webp')])].map(x=>doomRoot+x));
for (const url of art) {
  if (!pub.has(url.slice(1))) throw Error('Unapproved runtime asset ' + url);
  await copy(url.slice(1), url);
}
for (const f of [
  'aurel.webp',
  'white-lies.webp',
  'paradigmcart-engine.webp',
  'social.jpg',
  'mark.svg',
  ...['hall', ...universe.chambers.flatMap((c) => c.exhibits), 'throne'].map((id) => 'fortress-' + id + '.webp'),
  ...[...stations.map(([id]) => id), ...studies.map(([, id]) => id)].filter((id, i, a) => a.indexOf(id) === i).map((id) => 'workshop-' + id + '.webp'),
  'mateos-sharka-portfolio-cv.pdf',
])
  await copy('web/media/' + f, '/media/' + f);
for (const [dir, f, out] of [
  ['@fontsource-variable/dm-sans', 'dm-sans-latin-wght-normal', 'dm'],
  ['@fontsource/instrument-serif', 'instrument-serif-latin-400-italic', 'instrument'],
  ['@fontsource-variable/grenze-gotisch', 'grenze-gotisch-latin-wght-normal', 'grenze'],
  ['@fontsource/instrument-serif', 'instrument-serif-latin-400-normal', 'instrument-roman'],
  ['@fontsource-variable/caveat', 'caveat-latin-wght-normal', 'caveat'],
  ['@fontsource/marcellus', 'marcellus-latin-400-normal', 'marcellus'],
  ['@fontsource-variable/manrope', 'manrope-latin-wght-normal', 'manrope'],
]) {
  await copy('node_modules/' + dir + '/files/' + f + '.woff2', '/fonts/' + out + '.woff2');
  await copy('node_modules/' + dir + '/LICENSE', '/licenses/' + out + '.txt');
}
await copy('node_modules/three/LICENSE', '/licenses/three.txt');
for (const name of ['draco', 'meshoptimizer'])
  await copy('web/licenses/' + name + '.txt', '/licenses/' + name + '.txt');
const draco = 'node_modules/three/examples/jsm/libs/draco/gltf/';
for (const f of ['draco_wasm_wrapper.js', 'draco_decoder.wasm', 'draco_decoder.js'])
  await copy(draco + f, '/decoders/' + f);
await copy('CNAME', '/CNAME');
await copy('web/site.css', '/site.css');
await copy('web/journey.css','/journey.css');
await copy('web/pages/pages.css','/pages.css');
await copy('web/fortress.css','/fortress.css');
// The Worker address is public, not a secret; the provider key lives only in the Worker. JARVIS_ENDPOINT can override it.
const endpoint=process.env.JARVIS_ENDPOINT?.trim()||'https://mateos-workshop-jarvis.mateossharka.workers.dev/api/jarvis';
if(endpoint && endpoint!=='/api/jarvis' && !/^https:\/\/[a-z0-9.-]+\/api\/jarvis$/.test(endpoint))throw Error('Invalid public JARVIS_ENDPOINT');
await write('/jarvis-config.json',JSON.stringify({endpoint}));
await write('/.nojekyll', '');
const bundle = await build({
  metafile: true,
  entryPoints: { app: 'web/app.mjs' },
  outdir: output,
  format: 'esm',
  bundle: true,
  minify: true,
  splitting: true,
  chunkNames: 'js/[name]-[hash]',
  target: 'es2022',
  legalComments: 'eof',
});
for (const filename of Object.keys(bundle.metafile.outputs))
  expected.add(path.relative(output, filename).split(path.sep).join('/'));
// Each world's scripts are announced in the page head. Otherwise the browser finds them one after another, a round trip each time.
const outputs = bundle.metafile.outputs;
function scripts(entry, seen = new Set()) {
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const i of outputs[file].imports) if (i.kind === 'import-statement') visit(i.path);
  };
  visit(Object.keys(outputs).find((f) => outputs[f].entryPoint === entry));
  return seen;
}
const url = (file) => '/' + path.relative(output, file).split(path.sep).join('/');
function announce(page, world) {
  const first = scripts(page);
  return { first: [...first].map(url), world: [...scripts(world)].filter((f) => !first.has(f)).map(url) };
}
const preload = {
  home: announce('web/journey.mjs', 'web/world.mjs'),
  fortress: announce('web/fortress-ui.mjs', 'web/fortress.mjs'),
};
const projects = safeRows(data.projects),
  paths = [];
async function html(path, title, description, body, schema, home = false, fortressPage = false) {
  paths.push(path);
  await write(
    path + 'index.html',
    page({
      path,
      title,
      description,
      body,
      home,
      fortress: fortressPage,
      preload: home ? preload.home : fortressPage ? preload.fortress : undefined,
      data: { '@context': 'https://schema.org', ...schema },
    }),
  );
}
// The front page. Its styles and script travel inside the HTML; only pictures and fonts are separate files.
{
  const points = JSON.parse(await fs.readFile('web/profile/props/points.json', 'utf8')),
    script = await build({ entryPoints: ['web/profile/ink.mjs'], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022' }),
    style = await transform(await fs.readFile('web/profile/profile.css', 'utf8'), { loader: 'css', minify: true });
  for (const f of ['pen', 'seal', 'face', 'portrait', 'bottle-blueblack', 'bottle-cobalt', 'bottle-tomato', 'bottle-emerald']) await copy('web/profile/props/' + f + '.webp', '/profile/props/' + f + '.webp');
  for (const f of [...WORK.map((w) => w.image), 'cv.webp', 'night.webp']) await copy('web/profile/work/' + f, '/profile/work/' + f);
  paths.push('/');
  await write('/index.html', profile({ data, points, css: style.code, js: script.outputFiles[0].text }));
}
await html(
  '/workshop/',
  'Mateos Sharka — The Workshop',
  data.biography.short,
  journey(data, universe, demoData),
  { '@type': 'WebPage', name: 'The Workshop', about: { '@type': 'Person', name: 'Mateos Sharka', url: data.contact.website } },
  true,
);
await html('/doom/','Doom Universe: projects — Mateos Sharka',universe.lead,fortress(data,doom,universe,demoData),{'@type':'CollectionPage',name:'Doom Universe: the projects of Mateos Sharka',description:universe.lead,hasPart:universe.chambers.flatMap(c=>c.exhibits).map(id=>({'@type':'CreativeWork',name:universe.exhibits[id].name}))},false,true);
// One short page for every project: the case studies, the venture and the collaborations.
const venture = data.entrepreneurship.find((p) => p.id === 'venture-agrosmart'),
  collaborations = safeRows(data.collaborations),
  drawings = { ...demoData, doom: doom.run },
  live = { 'white-lies': 'Research website ↗' };
const everything = [
  ...projects.map((p) => ({ slug: p.slug, name: universe.exhibits[p.slug].name, kicker: p.categories.slice(0, 3).join(' / '), p, tech: p.technologies.slice(0, 10), description: p.summary, links: [[p.repositoryUrl, 'GitHub repository ↗'], [p.demoUrl, live[p.slug] || 'Live project ↗']] })),
  { slug: 'agrosmart', name: venture.title, kicker: 'Venture', tech: ['Vision-language model', 'Supplier ranking', 'AI assistant'], description: venture.summary, links: [[venture.websiteUrl, 'Visit AgroSmart ↗'], [venture.prototypeUrl, 'Prototype ↗'], ['/research/#research-agrosmart-journal', 'Papers']] },
  ...collaborations.map((v) => ({ slug: v.slug, name: v.title, kicker: 'Team project', tech: v.technologies || ['Weather data', 'Satellite data', 'Geospatial data'], description: v.summary, x: universe.exhibits[v.slug] || { line: v.summary, role: v.individualRole, award: '2nd place', architecture: v.details.slice(1), contribution: `${v.individualRole}. ${v.details[0]}`, results: [['2nd place', v.recognition.replace('Second place at ', '')], ['7', 'levels of access'], ['MVP', 'a working prototype']] }, links: [[data.sources[v.sources[0]].url, 'Team announcement ↗']] })),
].map((q) => ({ x: universe.exhibits[q.slug], data: drawings[q.slug], ...q }));
const order = (q) => { const i = WORK.findIndex((w) => w.id === q.slug); return i < 0 ? 99 : i; };
everything.sort((a, b) => order(a) - order(b));
await html('/portfolio/', 'All projects — Mateos Sharka', data.biography.short, index(data, everything), { '@type': 'CollectionPage', name: 'All projects' });
for (const [i, q] of everything.entries())
  await html(
    '/projects/' + q.slug + '/',
    (q.p?.title || q.name) + ' — Mateos Sharka',
    q.description,
    project({
      ...q,
      next: everything[(i + 1) % everything.length],
      demos: drawings,
      links: [...q.links.filter(([h]) => h), ...(universe.exhibits[q.slug] ? [['/doom/#' + q.slug, 'See it in 3D']] : [])].map(([h, t]) => [t, h]),
      media: safeRows(data.assets).filter((a) => a.type === 'Application screenshot' && a.path && q.p?.mediaReferences?.includes(a.id)),
    }),
    { '@type': 'CreativeWork', name: q.name, description: q.description, contributor: { '@type': 'Person', name: 'Mateos Sharka' }, url: data.contact.website + '/projects/' + q.slug + '/' },
  );
await html(
  '/background/',
  'Professional background — Mateos Sharka',
  data.resume.summary,
  background(data),
  { '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: 'Mateos Sharka' } },
);
await html(
  '/research/',
  'Research — Mateos Sharka',
  'Papers, reports and studies by Mateos Sharka, each with its status, method, findings and individual contribution.',
  research(data, Object.fromEntries(studies), universe, drawings),
  { '@type': 'CollectionPage', name: 'Research' },
);
await write(
  '/404.html',
  page({
    title: 'Page not found — Mateos Sharka',
    description: 'Return to the front page.',
    path: '/',
    data: {},
    body: '<section class="case"><h1 class="hand">Page not found</h1><p class="lead">That page isn’t here. The rest of my work is.</p><div class="actions"><a href="/" class="pill">Go to the front page</a><a href="/portfolio/" class="pill ghost">See all projects</a></div></section>',
  }),
);
await write(
  '/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => '<url><loc>' + data.contact.website + p + '</loc></url>').join('') +
    '</urlset>',
);
await write(
  '/robots.txt',
  'User-agent: *\nAllow: /\nSitemap: ' + data.contact.website + '/sitemap.xml\n',
);
const knowledge = [
  [
    'About Mateos',
    'who biography background education training',
    '/background/',
    data.biography.short,
  ],
  [
    'Contact',
    'email hire reach linkedin github employment collaborate',
    '/#contact',
    data.contact.email + ' · ' + data.profile.availability,
  ],
  [
    'Professional CV',
    'resume résumé cv download pdf qualifications',
    '/background/',
    data.resume.summary,
  ],
  [
    'Selected projects',
    'projects work developed built software portfolio',
    '/portfolio/',
    projects.map((p) => p.title.split(' — ')[0]).join(', ') + '.',
  ],
  [
    'Machine learning',
    'machine learning experience skills ai artificial intelligence',
    '/background/',
    data.biography.medium,
  ],
  [
    'Research',
    'research studies experiments data science',
    '/research/',
    safeRows(data.research)
      .map((p) => p.title)
      .join(' · '),
  ],
  // Achievements, experience and education keep the offline JARVIS search useful without the Worker.
  ...safeRows(data.research).map((r) => [
    r.shortTitle || r.title,
    r.title + ' research paper study publication ' + r.type,
    '/research/',
    r.summary + ' ' + r.publicationStatus,
  ]),
  ...['achievements', 'experience', 'education'].flatMap((collection) =>
    safeRows(data[collection]).map((x) => [
      x.title,
      x.title + ' ' + collection + ' ' + (collection === 'achievements' ? 'award prize recognition competition' : collection === 'experience' ? 'work job role mentor' : 'study university degree school'),
      collection === 'achievements' ? '/portfolio/' : '/background/',
      [x.summary, ...(x.details || [])].filter((t) => typeof t === 'string').join(' '),
    ]),
  ),
  ...collaborations.map((v) => [
    v.title,
    [v.title, v.slug === 'vroyt' ? 'wildfire offscript sprint2pilot' : 'crm cit tech trek kreston', ...(v.technologies || [])].join(' '),
    '/projects/' + v.slug + '/',
    v.summary + ' ' + v.recognition,
  ]),
  ...projects.map((p) => [
    p.title,
    p.title + ' ' + p.categories.join(' ') + ' ' + p.technologies.join(' '),
    route(p),
    p.summary + ' Role: ' + p.individualRole + '.',
  ]),
  ...safeRows(data.entrepreneurship).map((p) => [
    p.title,
    p.title + ' startup entrepreneurship',
    p.projectIds ? route(projects.find((q) => q.id === p.projectIds[0])) : '/projects/agrosmart/',
    p.summary,
  ]),
];
await write('/knowledge.json', JSON.stringify(knowledge));
async function verifyOutput(dir) {
  for (const file of await fs.readdir(dir, { withFileTypes: true })) {
    const filename = path.join(dir, file.name),
      relative = path.relative(output, filename).split(path.sep).join('/');
    // lstat, not the Dirent: OneDrive cloud-file reparse points are reported as links by readdir on Windows.
    const info = await fs.lstat(filename);
    if (info.isSymbolicLink()) throw Error('Unexpected output link ' + relative);
    if (info.isDirectory()) {
      await verifyOutput(filename);
      continue;
    }
    if (expected.has(relative)) continue;
    if (/^js\/[a-z-]+-[A-Z0-9]{8}\.js$/.test(relative)) {
      await fs.unlink(filename);
      continue;
    }
    throw Error('Unexpected file in deployment output: ' + relative);
  }
}
await verifyOutput(output);
console.log(
  'Built ' + paths.length + ' static routes and ' + art.length + ' audited media/model files.',
);
