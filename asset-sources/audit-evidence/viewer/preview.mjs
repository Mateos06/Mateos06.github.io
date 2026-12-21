import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const dependencies = path.join(here, 'node_modules');
const registry = JSON.parse(await fs.readFile(path.join(repo, 'ASSET_REGISTRY.json'), 'utf8'));
const showRestricted = process.argv.includes('--include-restricted');
const manuallyBrowse = process.argv.includes('--serve');
const software = process.argv.includes('--software');
const records = registry.models.filter(asset => asset.public || showRestricted);
const allowed = new Set(records.map(asset => asset.path));
const listing = records.map(({ path, triangles, bytes, clips }) => ({ path, triangles, bytes, clips }));
const markup = await fs.readFile(path.join(here, 'preview.html'));

const server = http.createServer(async (req, res) => {
  try {
    const uri = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (uri === '/') {
      return res.setHeader('Content-Type', 'text/html; charset=utf-8').end(markup);
    }
    if (uri === '/catalog.json') {
      return res.setHeader('Content-Type', 'application/json').end(JSON.stringify(listing));
    }

    let file;
    if (uri.startsWith('/data/') && allowed.has(uri.slice(6))) {
      file = path.join(repo, uri.slice(6));
    }
    if (uri.startsWith('/three/')) {
      const candidate = path.resolve(dependencies, uri.slice(1));
      const library = path.join(dependencies, 'three') + path.sep;
      if (candidate.startsWith(library)) file = candidate;
    }
    if (!file) throw new Error('File is outside the viewer catalog.');

    const contentType = {
      '.glb': 'model/gltf-binary',
      '.wasm': 'application/wasm',
      '.js': 'text/javascript',
    }[path.extname(file)] || 'application/octet-stream';
    const data = await fs.readFile(file);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end('Asset unavailable');
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port;
console.log('Local viewer at ' + url + (manuallyBrowse ? '/?interactive' : ''));

if (!manuallyBrowse) {
  let browser;
  try {
    const args = software
      ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
      : [];
    if (!software && process.platform === 'win32') args.push('--use-angle=d3d11');
    const location = process.env.AUDIT_CHROME;
    browser = await chromium.launch({
      ...(location ? { executablePath: location } : { channel: 'chrome' }),
      headless: true,
      args,
    });
    const output = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-browser-'));
    const page = await browser.newPage({ viewport: { width: 840, height: 600 }, deviceScaleFactor: 1 });
    await page.goto(url);
    await page.waitForFunction(() => window.loadAsset);
    const rows = [];
    for (const [index, asset] of records.entries()) {
      const result = await page.evaluate(async filename => {
        try {
          return await window.loadAsset(filename, true);
        } catch (error) {
          return { path: filename, error: String(error.stack ?? error) };
        }
      }, asset.path);
      rows.push(result);
      const passed = !result.error && result.pick && result.orbit &&
        result.clips.length === asset.clips.length && result.clips.every(clip => clip.moved);
      if (!passed) process.exitCode = 1;
      console.log((passed ? 'PASS ' : 'FAIL ') + asset.path);
      if (!result.error) {
        const screenshot = 'web-' + String(index).padStart(2, '0') + '.jpg';
        await page.screenshot({ path: path.join(output, screenshot), type: 'jpeg', quality: 86 });
      }
    }
    const report = { browser: browser.version(), date: new Date().toISOString(), rows };
    await fs.writeFile(path.join(output, 'browser.json'), JSON.stringify(report, null, 2));
    console.log('Report and screenshots saved at ' + output);
  } finally {
    await browser?.close();
    server.close();
  }
}
