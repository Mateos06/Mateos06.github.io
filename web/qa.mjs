import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.QA_OUTPUT||path.join(os.tmpdir(),'workshop-journey-qa');
await fs.mkdir(out,{recursive:true});
const report={date:new Date().toISOString(),runs:[],accessibility:[],checks:[]},errors=[];
const ids=['entrance','about','heart','arm','work','research','jarvis','contact'],positions=[0,.16,.315,.466,.585,.805,.895,1];
async function audit(p,tag){
  await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  const violations=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(x=>x.target)]));
  report.accessibility.push({tag,violations});
}
async function move(p,index){
  await p.evaluate(n=>window.scrollTo({top:Math.ceil((document.documentElement.scrollHeight-innerHeight)*n),behavior:'instant'}),positions[index]);
  await p.waitForFunction(k=>document.body.dataset.station===String(k),index);
  await p.waitForFunction(n=>Math.abs(Number(document.querySelector('canvas')?.dataset.progress)-n)<.002,positions[index],{timeout:30000});
}
async function live(p){await p.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:45000});}
async function run(engine,width,height,thorough){
  const browser=await engine.launch(engine===chromium?{channel:'chrome',args:['--use-angle=d3d11']}:{});
  try{
    const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<700});
    const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    const tag=(engine===chromium?'chrome':'webkit')+'-'+width;
    const t=Date.now();await p.goto(base,{waitUntil:'domcontentloaded'});await live(p);const readyMs=Date.now()-t;
    const canvas=await p.locator('#world canvas').elementHandle();
    const readings=[];
    for(const i of (thorough?[0,1,2,3,4,5,6,7]:[0,1,4,7])){
      await move(p,i);if([1,2,3,4,6].includes(i))await p.waitForFunction(i=>document.querySelector('canvas').dataset.assets?.split(',').includes(String(i)),i);
      const reading=await canvas.evaluate(c=>({...c.dataset}));readings.push({station:ids[i],...reading});
      assert.equal(await p.locator('.station:not([hidden])').count(),1);
      if(thorough)await p.screenshot({path:path.join(out,tag+'-'+ids[i]+'.jpg'),quality:78});
      if(i===1&&thorough){await p.locator('[data-action=visor]').click();assert.equal(await p.locator('[data-action=visor]').getAttribute('aria-pressed'),'true');}
      if(i===2&&thorough){await p.locator('[data-action=explode]').click();assert.equal(await p.locator('[data-action=explode]').getAttribute('aria-pressed'),'true');}
      if(i===3&&thorough){await p.locator('[data-action=cycle]').click();assert.match(await p.locator('.scene-message').textContent(),/six-part/);}
      if(i===4&&thorough){
        await p.locator('[data-gallery="1"]').click();await p.waitForFunction(()=>document.querySelector('#project-line').textContent==='TEI-SNN');
        await p.locator('[data-action=project]').click();assert.match(await p.locator('#notes').innerText(),/Independent confirmation/i);await p.locator('.sheet-close').click();
      }
      if(i===5&&thorough){await p.locator('[data-action=research]').click();await p.locator('#experiment').selectOption('h20');assert.match(await p.locator('#notes').innerText(),/0.45104/);
        await p.locator('#experiment').selectOption('white');assert.match(await p.locator('#notes').innerText(),/51.776%/);await p.locator('.sheet-close').click();}
      if(i===6&&thorough){await p.locator('[data-action=ask]').click();assert.match(await p.locator('#jarvis-status').innerText(),/offline/);await p.locator('.close-guide').click();}
    }
    await move(p,1);assert.equal(await canvas.evaluate(c=>c===document.querySelector('#world canvas')),true);
    const rev=await canvas.evaluate(c=>c.dataset.camera);const first=readings.find(x=>x.station==='about').camera.split(',').map(Number);assert.ok(Math.hypot(...rev.split(',').map((x,i)=>Number(x)-first[i]))<.21,'Reverse rail returns within cursor parallax tolerance');
    await p.locator('#station-map').click();await p.locator('.station-directory a[href="#research"]').click();await p.waitForFunction(()=>document.body.dataset.station==='5');
    await p.locator('.motion-setting').click();assert.equal(await p.locator('body').getAttribute('data-world'),'still');await p.locator('.motion-setting').click();await live(p);
    const fps=await p.evaluate(async()=>{let n=0;const t=performance.now();await new Promise(done=>{function tick(s){n++;if(s-t<1250)requestAnimationFrame(tick);else done();}requestAnimationFrame(tick);});return +(1000*n/(performance.now()-t)).toFixed(1);});
    await move(p,0);if(thorough)await audit(p,tag);
    const resources=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.transferSize||0),0));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    report.runs.push({tag,browser:browser.version(),readyMs,fps,transferBytes:resources,readings});await ctx.close();
  }finally{await browser.close();}
}
try{
  await run(chromium,1440,900,true);await run(chromium,390,844,true);
  if(!process.env.QA_QUICK){await run(chromium,820,1180,false);await run(webkit,390,844,false);}
  const b=await chromium.launch({channel:'chrome'});try{
    const ctx=await b.newContext({reducedMotion:'reduce'}),p=await ctx.newPage();
    await p.goto(base+'/#heart');await p.waitForSelector('body[data-world=still]');
    await p.locator('.motion-setting').click();await live(p);await ctx.close();report.checks.push('System reduced-motion default with explicit opt-in');
    const blocked=await b.newContext();await blocked.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.includes('webgl')?null:get.call(this,type,...args);};});
    const q=await blocked.newPage();await q.goto(base+'/#work');await q.waitForSelector('body[data-world=unavailable]');await q.locator('[data-action=project]').click();assert.match(await q.locator('#notes').innerText(),/AgroSmart/);report.checks.push('WebGL unavailable with working records');
    const dirs=['/portfolio/','/background/','/research/','/projects/doom/','/projects/tei-snn/','/projects/vroyt/'];for(const d of dirs)assert.equal((await q.goto(base+d)).status(),200);await blocked.close();
  }finally{await b.close();}
  assert.deepEqual(errors,[]);assert.ok(report.accessibility.every(a=>!a.violations.length),'Accessibility findings');
}finally{report.errors=errors;await fs.writeFile(path.join(out,'journey-qa.json'),JSON.stringify(report,null,2));console.log(out);}
