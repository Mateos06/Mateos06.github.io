import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(process.env.OUT_DIR || 'dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
};
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let f = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      if (!f.startsWith(root + path.sep) && f !== root) throw Error();
      if ((await fs.stat(f)).isDirectory()) f = path.join(f, 'index.html');
      const b = await fs.readFile(f);
      res.writeHead(200, {
        'Content-Type': types[path.extname(f)] ?? 'application/octet-stream',
        'Content-Length': b.length,
      });
      res.end(b);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(await fs.readFile(path.join(root, '404.html')));
    }
  })
  .listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
    console.log('Preview on port ' + (process.env.PORT || 4173)),
  );
