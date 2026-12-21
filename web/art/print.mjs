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
    '<meta charset="utf-8"><title>Mateos Sharka — Portfolio CV</title><style>@page{size:A4;margin:16mm 19mm}*{box-sizing:border-box}body{font:10.5pt/1.35 Arial,sans-serif;color:#24231f}h1{margin:0;font-size:32pt;letter-spacing:-2px}h2{color:#761e28;font-size:14pt;border-top:1px solid #bcb6a8;margin:15px 0 5px;padding-top:8px}h3{font-size:10.5pt;margin:7px 0 2px}p{margin:0 0 5px}a{color:#741f2d}article{break-inside:avoid}.page{break-before:page}.k{font-size:9pt;letter-spacing:2px}</style>';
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
      '<div class=page></div><p class=k>MATEOS SHARKA / PORTFOLIO CV</p>' +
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
        .join('') +
      '<h2>Languages</h2><p>' +
      esc(d.resume.languages.map((x) => x.name + ' — ' + x.level).join(' · ')) +
      '</p>',
  );
  await page.pdf({
    path: 'web/media/mateos-sharka-portfolio-cv.pdf',
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
  const img = (await fs.readFile('web/media/aurel.webp')).toString('base64');
  const serif = (
    await fs.readFile(
      'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
    )
  ).toString('base64');
  await page.setContent(
    `<style>@font-face{font-family:I;font-style:italic;src:url(data:font/woff2;base64,${serif})}body{background:#f4f2eb;color:#201f1b;font:24px Arial;margin:55px}h1{font:86px/.96 Arial;letter-spacing:-6px;position:relative;margin:80px 0 45px}em{font:italic 100px/.96 I;color:#741f2d}img{position:absolute;width:560px;right:0;top:20px}small{letter-spacing:3px;font:15px monospace;color:#741f2d}</style><img src="data:image/webp;base64,${img}"><small>THE WORKSHOP / MATEOS SHARKA</small><h1>Intelligence,<br><em>engineered.</em></h1><p>Artificial intelligence & applied research</p>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'web/media/social.jpg', quality: 90 });
} finally {
  await browser.close();
}
