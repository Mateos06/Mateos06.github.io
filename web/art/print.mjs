import fs from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { esc, safeRows } from '../layout.mjs';
const d = JSON.parse(await fs.readFile('content/portfolio.json', 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const group = (name, rows) =>
    '<h2>' +
    esc(name) +
    '</h2>' +
    rows
      .map((x) => '<article><h3>' + esc(x.title) + '</h3><p>' + esc(x.summary) + '</p></article>')
      .join('');
  const h =
    '<meta charset="utf-8"><title>Mateos Sharka — Portfolio CV</title><style>@page{size:A4;margin:16mm 19mm}*{box-sizing:border-box}body{font:10.5pt/1.35 Arial,sans-serif;color:#24231f}h1{margin:0;font-size:32pt;letter-spacing:-2px}h2{color:#761e28;font-size:14pt;border-top:1px solid #bcb6a8;margin:15px 0 5px;padding-top:8px}h3{font-size:10.5pt;margin:7px 0 2px}p{margin:0 0 5px}a{color:#741f2d}article{break-inside:avoid}.page{break-before:page}.page~*{font-size:9.6pt}.page~h2{font-size:12.5pt;margin-top:10px;padding-top:6px}.page~article h3{margin-top:4px;font-size:9.8pt}.page~article p{margin-bottom:3px}.line{margin-bottom:2px}.k{font-size:9pt;letter-spacing:2px}</style>';
  const projects = d.resume.selectedProjectIds.map((id) =>
    d.projects.find((x) => x.id === id && x.publicationApproval === 'approved'),
  );
  await page.setContent(
    h +
      '<p class=k>THE WORKSHOP / PORTFOLIO CV</p><h1>Mateos Sharka</h1><p>Tirana, Albania · ' +
      esc(d.contact.email) +
      '</p><p><a href="' +
      d.contact.website +
      '">mateossharka.me</a> · <a href="' +
      d.contact.github +
      '">GitHub</a> · <a href="' +
      d.contact.linkedin +
      '">LinkedIn</a></p><p>' +
      esc(d.resume.summary) +
      '</p>' +
      group('Education', safeRows(d.education)) +
      group('Experience', safeRows(d.experience)) +
      group(
        'Selected projects',
        projects.map((p) => ({ ...p, summary: p.summary + ' ' + p.individualRole + '.' })),
      ) +
      '<h2>Languages</h2><p>' +
      esc(d.resume.languages.map((x) => x.name + ' — ' + x.level).join(' · ')) +
      '</p>' +
      '<div class=page></div><p class=k>MATEOS SHARKA / PORTFOLIO CV</p>' +
      '<h2>Research</h2>' +
      safeRows(d.research)
        .map((r) => '<p class=line><b>' + esc(r.title.replace(/\?$|$/, (end) => end || '.')) + '</b> ' + esc(r.status) + '.</p>')
        .join('') +
      group('Ventures', safeRows(d.entrepreneurship)) +
      group('Selected recognition', safeRows(d.achievements).slice(0, 6)) +
      '<h2>Technical practice</h2>' +
      safeRows(d.skills)
        .slice(0, 4)
        .map(
          (s) =>
            '<article><h3>' +
            esc(s.title) +
            '</h3><p>' +
            esc(s.items.map((i) => i.name).join(', ')) +
            '</p></article>',
        )
        .join(''),
  );
  await page.pdf({
    path: 'web/media/mateos-sharka-portfolio-cv.pdf',
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
  // The card is the first thing the site shows: the workshop, seen from its door.
  const b64 = async (file) => (await fs.readFile(file)).toString('base64');
  const [img, serif, sans] = await Promise.all([
    b64('web/media/workshop-entrance.webp'),
    b64('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'),
    b64('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2'),
  ]);
  await page.setContent(
    `<style>@font-face{font-family:I;font-style:italic;src:url(data:font/woff2;base64,${serif})}@font-face{font-family:D;font-weight:100 1000;src:url(data:font/woff2;base64,${sans})}*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0b0d11;color:#fff;font:28px/1.4 D}img{position:absolute;width:1200px;height:675px;top:-22px;left:0}i{position:absolute;inset:0;background:linear-gradient(90deg,#090b0fee,#090b0f99 45%,#090b0f00 75%)}div{position:absolute;left:72px;bottom:64px}h1{font:500 112px/.96 D;letter-spacing:-5px;margin-bottom:28px}em{font:italic 124px/.9 I;letter-spacing:-3px;color:#f5d9a4}</style><img src="data:image/webp;base64,${img}"><i></i><div><h1>Mateos<br><em>Sharka.</em></h1><p>Artificial intelligence, machine learning and research</p></div>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'web/media/social.jpg', quality: 90 });
} finally {
  await browser.close();
}
