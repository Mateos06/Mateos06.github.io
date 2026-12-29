import fs from 'node:fs/promises';
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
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
