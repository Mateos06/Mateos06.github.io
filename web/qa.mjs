import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const dir = process.env.QA_OUTPUT || path.join(os.tmpdir(), 'workshop-site-qa');
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: process.platform === 'win32' ? ['--use-angle=d3d11'] : [],
});
const issues = [],
  report = {
    date: new Date().toISOString(),
    browser: browser.version(),
    screens: [],
    checks: [],
    faultTests: [],
  };
function monitor(page) {
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.status() + ' ' + r.url());
  });
  page.on('requestfailed', (r) => {
    if (!r.failure()?.errorText.includes('ABORTED'))
      issues.push(r.url() + ' ' + r.failure()?.errorText);
  });
}
async function open(ctx, url = '/') {
  const p = await ctx.newPage();
  monitor(p);
  await p.goto(base + url);
  return p;
}
async function live(p, selector) {
  await p.locator(selector + '.live canvas').waitFor({ timeout: 30000 });
  await p.waitForTimeout(220);
}
async function capture(p, name) {
  await p.screenshot({ path: path.join(dir, name + '.jpg'), quality: 87 });
}
async function metrics(ctx) {
  await ctx.addInitScript(() => {
    window.sample = { lcp: 0, cls: 0, input: 0 };
    for (const [type, read] of [
      ['largest-contentful-paint', (e) => (window.sample.lcp = e.startTime)],
      [
        'layout-shift',
        (e) => {
          if (!e.hadRecentInput) window.sample.cls += e.value;
        },
      ],
      [
        'event',
        (e) => {
          if (e.interactionId) window.sample.input = Math.max(window.sample.input, e.duration);
        },
      ],
    ]) {
      const o = new PerformanceObserver((l) => l.getEntries().forEach(read));
      o.observe({ type, buffered: true, durationThreshold: 16 });
    }
  });
}
try {
  for (const [w, h] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      hasTouch: w < 800,
      deviceScaleFactor: 1,
      isMobile: w < 660,
    });
    await metrics(ctx);
    const p = await open(ctx);
    await live(p, '#hero-stage');
    await p.evaluate(() => document.fonts.ready);
    await capture(p, 'home-' + w);
    const initialTransfer = await p.evaluate(() =>
      performance.getEntriesByType('resource').reduce((n, e) => n + e.transferSize, 0),
    );
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(overflow <= 1, 'Overflow at ' + w);
    const fps = await p.evaluate(
      () =>
        new Promise((done) => {
          const times = [];
          let last = performance.now();
          const step = (t) => {
            if (t > last) times.push(t - last);
            last = t;
            if (times.length < 30) requestAnimationFrame(step);
            else {
              times.sort((a, b) => a - b);
              done({ median: times[15], p95: times[28] });
            }
          };
          requestAnimationFrame(step);
        }),
    );
    if (w < 660) {
      await p.locator('#menu-button').tap();
      await p.locator('#menu-list a[href="/#work"]').tap();
      assert.equal(new URL(p.url()).hash, '#work');
      await p.evaluate(() => scrollTo(0, 0));
      await live(p, '#hero-stage');
      const session = await ctx.newCDPSession(p),
        b = await p.locator('#hero-stage').boundingBox();
      const touch = { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...touch, x: touch.x + 55 }],
      });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await p.locator('#inspect').click();
    await p.waitForTimeout(370);
    await p.locator('#inspect').click();
    for (const id of [
      'about',
      'work',
      'research',
      'archive',
      'contact',
      'archive',
      'research',
      'work',
      'about',
      'workshop',
    ])
      await p.locator('#' + id).evaluate((e) => e.scrollIntoView());
    await p.evaluate(() => scrollTo(0, 0));
    await live(p, '#hero-stage');
    const sample = await p.evaluate(() => ({
      ...window.sample,
      transfer: performance.getEntriesByType('resource').reduce((n, e) => n + e.transferSize, 0),
      models: performance
        .getEntriesByType('resource')
        .filter((e) => e.name.endsWith('.glb'))
        .map((e) => new URL(e.name).pathname),
    }));
    report.screens.push({ w, h, overflow, frameIntervalMs: fps, initialTransfer, ...sample });
    console.log('Viewport passed', w, h);
    await ctx.close();
  }
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 960, height: 600 } },
  });
  const p = await open(ctx);
  await live(p, '#hero-stage');
  const video = p.video();
  await p.locator('#inspect').click();
  await p.waitForTimeout(650);
  await capture(p, 'engine-exploded');
  await p.locator('#inspect').click();
  for (const name of ['Robotic manipulator', 'Invention display', 'Intelligence engine']) {
    await p.locator('#next').click();
    await live(p, '#hero-stage');
    assert.equal(await p.locator('#exhibit-name').innerText(), name);
    if (name === 'Invention display') {
      assert(await p.locator('#exhibit-case').isVisible());
      assert(await p.evaluate(() => performance.getEntriesByType('resource').some(
        (entry) => entry.name.endsWith('/media/paradigmcart-engine.webp'),
      )));
      await capture(p, 'project-display');
      const project = await ctx.newPage();
      await project.goto(base + await p.locator('#exhibit-case').getAttribute('href'));
      const image = project.locator('.project-capture img');
      await image.scrollIntoViewIfNeeded();
      assert.equal(await image.evaluate(async (img) => { await img.decode(); return img.naturalWidth; }), 1280);
      await capture(project, 'project-capture');
      await project.close();
    }
  }
  await p.locator('#previous').click();
  await live(p, '#hero-stage');
  await p.locator('#hero-stage').focus();
  await p.keyboard.press('ArrowLeft');
  const box = await p.locator('#hero-stage canvas').boundingBox();
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.45, { steps: 8 });
  await p.mouse.up();
  await p.locator('#about').evaluate((e) => e.scrollIntoView());
  await capture(p, 'workshop');
  await p.locator('#tour').click();
  await live(p, '#room-stage');
  for (const name of ['Engineering', 'Research', 'Overview']) {
    await p.getByRole('button', { name, exact: true }).click();
    await live(p, '#room-stage');
  }
  await capture(p, 'room-live');
  await p.locator('#tour').click();
  await p.locator('[data-part="1"] summary').click();
  assert((await p.locator('[data-part="1"]').getAttribute('open')) !== null);
  await p.locator('.practice').evaluate((e) => e.scrollIntoView());
  await capture(p, 'practice');
  await p.locator('#work').evaluate((e) => e.scrollIntoView());
  await capture(p, 'work');
  await p.locator('.feature').click();
  assert(p.url().includes('/projects/white-lies/'));
  await p.reload();
  assert((await p.locator('h1').innerText()).includes('White Lies'));
  await p.goBack();
  await p.locator('#research').evaluate((e) => e.scrollIntoView());
  await p.locator('.plot summary').click();
  await p.locator('#research').evaluate((e) => e.scrollIntoView());
  await capture(p, 'research');
  await p.locator('.archive-list summary').first().click();
  assert(await p.locator('.archive-list details[open]').count());
  await p.locator('#contact').evaluate((e) => e.scrollIntoView());
  await live(p, '#contact-stage');
  await capture(p, 'contact');
  await p.getByRole('button', { name: 'Ask Lumen — open portfolio guide' }).click();
  await live(p, '#guide-stage');
  for (const [q, answer] of [
    ['Who is Mateos Sharka?', 'About Mateos'],
    ['Projects', 'Selected projects'],
    ['machine learning', 'Machine learning'],
    ['What research has he conducted?', 'Research'],
    ['AgroSmart', 'AgroSmart Albania'],
    ['VROYT', 'VROYT'],
    ['How can I contact him?', 'Contact'],
    ['Where can I download his CV?', 'Professional CV'],
  ]) {
    await p.locator('#question').fill(q);
    await p.locator('#question').press('Enter');
    await p.waitForFunction(
      (expected) => document.querySelector('#answer a')?.textContent === expected + ' ↗',
      answer,
      { timeout: 4000 },
    );
  }
  await capture(p, 'guide');
  await p.locator('#question').fill('xyzzxy');
  await p.locator('#question').press('Enter');
  await p.waitForFunction(() => document.querySelector('#answer').textContent.includes('couldn’t'));
  for (const b of await p.locator('.prompts button').all()) await b.click();
  await p.keyboard.press('Escape');
  assert(!(await p.locator('dialog').isVisible()));
  await p.locator('.motion-setting').click();
  await p.evaluate(() => scrollTo(0, 0));
  assert(await p.locator('html[data-still]').count());
  await p.reload();
  assert(await p.locator('html[data-still]').count());
  await p.locator('.motion-setting').click();
  await p.goto(base + '/background/');
  const dl = p.waitForEvent('download');
  await p.getByText('Download portfolio CV').click();
  assert((await dl).suggestedFilename().endsWith('.pdf'));
  assert(
    (await p.request.get(base + '/media/mateos-sharka-portfolio-cv.pdf')).headers()[
      'content-type'
    ] === 'application/pdf',
  );
  await p.goto(base);
  await p.keyboard.press('Tab');
  assert.equal(await p.locator(':focus').innerText(), 'Skip to content');
  await p.keyboard.press('Enter');
  assert.equal(await p.locator(':focus').getAttribute('id'), 'main');
  const paths = [
    ...(await (await p.request.get(base + '/sitemap.xml')).text()).matchAll(
      /<loc>https:\/\/mateossharka.me([^<]*)<\/loc>/g,
    ),
  ].map((m) => m[1]);
  for (const url of paths) {
    const response = await p.request.get(base + url);
    assert.equal(response.status(), 200);
    const markup = await response.text();
    assert(markup.includes('<h1') || url === '/research/');
    for (const m of markup.matchAll(/(?:href|src)="(\/[^"#?]+)(?:#[^"]*)?"/g)) {
      const rel = m[1].replaceAll('&amp;', '&');
      if (rel.endsWith('/')) assert(paths.includes(rel), rel);
      else await fs.access('dist' + rel);
    }
  }
  report.checks.push(
    'All ' + paths.length + ' static routes and same-origin link targets',
    'Three exhibits, selection controls and pointer drag',
    'Forward and reverse scroll, room presets, research interval, awards, contact sculpture',
    'All guide prompts, eight grounded questions, error, escape and focus return',
    'Direct case study, refresh, back, skip link and CV download',
  );
  await p.close();
  await ctx.close();
  await video.saveAs(path.join(dir, 'walkthrough.webm'));
  await video.delete();
  for (const variant of ['reduced', 'no-webgl', 'missing-glb', 'slow-network', 'no-javascript']) {
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: variant === 'reduced' ? 'reduce' : 'no-preference',
      javaScriptEnabled: variant !== 'no-javascript',
    });
    await metrics(c);
    if (variant === 'no-webgl')
      await c.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type.startsWith('webgl') ? null : original.call(this, type, ...args);
        };
      });
    if (variant === 'missing-glb')
      await c.route('**/*.glb', (route) => route.fulfill({ status: 404, body: '' }));
    const pg = await c.newPage();
    if (variant === 'slow-network') {
      const session = await c.newCDPSession(pg);
      await session.send('Network.enable');
      await session.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 120,
        downloadThroughput: 180000,
        uploadThroughput: 70000,
      });
    }
    await pg.goto(base, { waitUntil: 'domcontentloaded' });
    assert(await pg.locator('h1').isVisible());
    await pg.locator('#hero-stage img').evaluate((i) => i.decode());
    if (['no-webgl', 'missing-glb'].includes(variant))
      await pg.waitForFunction(() =>
        document.querySelector('#interaction-note').textContent.startsWith('Studio render'),
      );
    if (variant === 'reduced') assert.equal(await pg.locator('canvas').count(), 0);
    if (variant === 'slow-network') {
      await live(pg, '#hero-stage');
      report.throttled = await pg.evaluate(() => window.sample);
    }
    report.faultTests.push(variant);
    console.log('Fallback passed', variant);
    await c.close();
  }
  const a11y = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  report.accessibility = [];
  for (const [url, modal] of [
    ['/', false],
    ['/', true],
    ['/projects/white-lies/', false],
    ['/research/', false],
    ['/background/', false],
  ]) {
    const pg = await open(a11y, url);
    if (modal) await pg.locator('.guide-launch').click();
    await pg.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    const results = await pg.evaluate(() =>
      axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }),
    );
    const violations = results.violations.map((v) => v.id);
    report.accessibility.push({ url, modal, violations });
    assert.deepEqual(violations, [], url);
    await pg.close();
  }
  await a11y.close();
  assert.deepEqual([...new Set(issues)], []);
  report.issues = issues;
  await fs.writeFile(path.join(dir, 'results.json'), JSON.stringify(report, null, 2));
  console.log('QA passed. Evidence at ' + dir);
} finally {
  await browser.close();
}
