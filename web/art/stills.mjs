// Retakes the still pictures that both worlds show before the 3D is ready and in Still mode.
//   npm run build && npm run preview      in one terminal
//   node web/art/stills.mjs workshop      in another; or: node web/art/stills.mjs fortress graft,vroyt
// Needs desktop Chrome and a GPU. Rebuild afterwards, because the build copies web/media.
import fs from 'node:fs/promises';
import {chromium} from 'playwright-core';
const [world='workshop',only]=process.argv.slice(2),base=process.env.PREVIEW_URL||'http://127.0.0.1:4173',workshop=world==='workshop';
const universe=JSON.parse(await fs.readFile('content/universe.json','utf8')),html=await (await fetch(base+'/workshop/')).text();
const all=workshop?[...html.matchAll(/data-poster="\/media\/workshop-([a-z-]+)\.webp"/g)].map(m=>m[1]):['hall',...universe.chambers.flatMap(c=>c.exhibits),'throne'],stops=only?only.split(','):all;
if(!stops.length||stops.some(s=>!all.includes(s)))throw Error('Unknown stop. Choose from: '+all.join(', '));
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11']});
try{
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  // Pins the full quality, so a slow moment does not end up in a picture.
  await page.addInitScript(()=>sessionStorage.setItem('workshop-quality','full'));
  await page.goto(base+(workshop?'/workshop/#':'/doom/#')+stops[0]);await page.waitForSelector('canvas[data-complete=true]',{timeout:120000});
  await page.addStyleTag({content:'.world-header,.journey-ui,.route-controls,.world-tools,.guide-launch,.world-scrim,.journey-progress,.scene-message,.f-bar,.f-stops,.f-console,.f-rail,.f-shade{display:none!important}'});
  for(const id of stops){
    await page.evaluate(id=>{location.hash=id;},id);await page.waitForSelector(`canvas[data-travelling=false][data-station="${id}"]`,{timeout:30000});
    const from=await page.evaluate(()=>Number(document.querySelector('canvas').dataset.frames));await page.waitForFunction(n=>Number(document.querySelector('canvas').dataset.frames)>n,from+130,{timeout:60000});
    const png=(await page.screenshot()).toString('base64'),webp=await page.evaluate(async png=>{const m=await createImageBitmap(await (await fetch('data:image/png;base64,'+png)).blob()),c=new OffscreenCanvas(m.width,m.height);c.getContext('2d').drawImage(m,0,0);const b=new Uint8Array(await (await c.convertToBlob({type:'image/webp',quality:.8})).arrayBuffer());let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s);},png);
    const file=`web/media/${world}-${id}.webp`;await fs.writeFile(file,Buffer.from(webp,'base64'));console.log(file,Math.round(webp.length*.75/1024)+' KB');
  }
}finally{await browser.close();}
