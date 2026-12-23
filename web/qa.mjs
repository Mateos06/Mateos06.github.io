import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.QA_OUTPUT||path.join(os.tmpdir(),'workshop-journey-qa');
await fs.mkdir(out,{recursive:true});
const report={date:new Date().toISOString(),runs:[],accessibility:[],checks:[]},errors=[];
const ids=['entrance','about','heart','arm','work','research','recognition','jarvis','contact'],positions=[0,.16,.315,.466,.585,.795,.852,.918,1];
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
// Deliberate failures (mocked JARVIS outages, blocked models) are excluded from the error count.
function watch(p,expected=/\/api\/jarvis|robotic-arm/){p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&!expected.test(m.location()?.url||''))errors.push(m.text());});
  p.on('response',r=>{if(r.status()>=400&&!expected.test(r.url()))errors.push(r.status()+' '+r.url());});}
const ndjson=(...rows)=>rows.map(x=>JSON.stringify(x)).join('\n')+'\n';
async function live(p){await p.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:45000});}
async function run(engine,width,height,thorough){
  const browser=await engine.launch(engine===chromium?{channel:'chrome',args:['--use-angle=d3d11']}:{});
  try{
    const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<700});
    const p=await ctx.newPage();watch(p);
    const tag=(engine===chromium?'chrome':'webkit')+'-'+width;
    const t=Date.now();await p.goto(base,{waitUntil:'domcontentloaded'});await live(p);const readyMs=Date.now()-t;
    const vitals=await p.evaluate(()=>new Promise(done=>{const v={lcp:null,cls:0};
      try{new PerformanceObserver(l=>{for(const e of l.getEntries())v.lcp=Math.round(e.startTime);}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
      try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)v.cls+=e.value;}).observe({type:'layout-shift',buffered:true});}catch{}
      setTimeout(()=>done({...v,cls:+v.cls.toFixed(4)}),200);}));
    const canvas=await p.locator('#world canvas').elementHandle();
    const readings=[];
    for(const i of (thorough?[0,1,2,3,4,5,6,7,8]:[0,1,4,8])){
      await move(p,i);const place=[0,1,2,3,4,5,8,6,7][i];if([1,2,3,4,6].includes(place))await p.waitForFunction(i=>document.querySelector('canvas').dataset.assets?.split(',').includes(String(i)),place);
      const reading=await canvas.evaluate(c=>({...c.dataset}));readings.push({station:ids[i],...reading});
      assert.equal(await p.locator('.station:not([hidden])').count(),1);
      if(thorough)await p.screenshot({path:path.join(out,tag+'-'+ids[i]+'.jpg'),quality:78});
      if(i===1&&thorough){
        // Opening the visor steps the camera back; closing it must return the resting view that the reverse-travel check compares.
        const v=p.locator('[data-action=visor]'),at=()=>canvas.evaluate(c=>c.dataset.camera.split(',').map(Number)),rest=reading.camera.split(',').map(Number);
        await v.click();assert.equal(await v.getAttribute('aria-pressed'),'true');await p.waitForTimeout(2200);const open=await at();assert.ok(Math.hypot(...open.map((x,j)=>x-rest[j]))>.08,'Camera reframes the open visor');
        await v.click();assert.equal(await v.getAttribute('aria-pressed'),'false');await p.waitForTimeout(1800);
      }
      if(i===2&&thorough){await p.locator('[data-action=explode]').click();assert.equal(await p.locator('[data-action=explode]').getAttribute('aria-pressed'),'true');}
      if(i===3&&thorough){await p.locator('[data-action=cycle]').click();assert.match(await p.locator('.scene-message').textContent(),/six-part/);}
      if(i===4&&thorough){
        await p.locator('[data-gallery="1"]').click();await p.waitForFunction(()=>document.querySelector('#project-line').textContent==='TEI-SNN');
        await p.locator('[data-action=project]').click();assert.match(await p.locator('#notes').innerText(),/Independent confirmation/i);await p.locator('.sheet-close').click();
      }
      if(i===5&&thorough){await p.locator('[data-action=research]').click();await p.locator('#experiment').selectOption('h20');assert.match(await p.locator('#notes').innerText(),/0.45104/);
        await p.locator('#experiment').selectOption('white');assert.match(await p.locator('#notes').innerText(),/51.776%/);await p.locator('.sheet-close').click();}
      if(i===6&&thorough){await p.locator('[data-action=awards]').click();assert.match(await p.locator('#notes').innerText(),/CRM project for KrestonAlbania/);await p.locator('.sheet-close').click();}
      if(i===7&&thorough){
        // Live path with a mocked stream, then a provider outage that must fall back to the offline record search.
        await p.route('**/jarvis-config.json',r=>r.fulfill({json:{endpoint:base+'/api/jarvis'}}));
        await p.route('**/api/jarvis',r=>r.fulfill({status:200,contentType:'application/x-ndjson',body:ndjson({type:'passage',text:'Fixture passage about D.O.O.M.',title:'D.O.O.M.',path:'/projects/doom/'},{type:'done'})}));
        await p.locator('[data-action=ask]').click();await p.waitForFunction(()=>/Answers include/.test(document.querySelector('#jarvis-status').textContent));
        await p.locator('#question').fill('What did Mateos build in D.O.O.M.?');await p.locator('#question').press('Enter');
        await p.waitForFunction(()=>document.querySelector('#guide').dataset.state==='SUCCESS');
        assert.match(await p.locator('#transcript').innerText(),/Fixture passage/);assert.equal(await p.locator('#transcript a[href="/projects/doom/"]').count(),1);
        await p.unroute('**/api/jarvis');await p.route('**/api/jarvis',r=>r.fulfill({status:503}));
        await p.locator('#question').fill('Which award did the KrestonAlbania CRM receive?');await p.locator('#question').press('Enter');
        await p.waitForFunction(()=>/offline search/i.test(document.querySelector('#transcript').innerText)&&document.querySelector('#guide').dataset.state==='SUCCESS');
        assert.match(await p.locator('#transcript').innerText(),/CIT Tech Trek/);
        await audit(p,tag+'-jarvis');await p.locator('.close-guide').click();await p.unroute('**/api/jarvis');
      }
    }
    await move(p,1);assert.equal(await canvas.evaluate(c=>c===document.querySelector('#world canvas')),true);
    const rev=await canvas.evaluate(c=>c.dataset.camera);const first=readings.find(x=>x.station==='about').camera.split(',').map(Number);assert.ok(Math.hypot(...rev.split(',').map((x,i)=>Number(x)-first[i]))<.21,'Reverse rail returns within cursor parallax tolerance');
    await p.locator('#station-map').click();await p.locator('.station-directory a[href="#research"]').click();await p.waitForFunction(()=>document.body.dataset.station==='5');
    await p.locator('.motion-setting').click();assert.equal(await p.locator('body').getAttribute('data-world'),'still');await p.locator('.motion-setting').click();await live(p);
    if(thorough){
      // Optional sound: off until asked for, then running, then off again.
      const s=p.locator('.sound-setting');assert.equal(await s.getAttribute('aria-pressed'),'false');await s.click();await p.waitForFunction(()=>document.querySelector('.sound-setting').textContent==='Sound on');
      await s.click();await p.waitForFunction(()=>document.querySelector('.sound-setting').textContent==='Sound off');
      if(width>1000){await p.locator('#station-map').click();await p.locator('.station-directory a[href="#about"]').click();await p.waitForFunction(()=>document.querySelector('canvas').dataset.panel==='1');}
    }
    // Rapid toggling must end in a state that matches the control, with a single renderer.
    for(let n=0;n<7;n++)await p.locator('.motion-setting').click({delay:0});
    assert.equal(await p.locator('.motion-setting').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('body').getAttribute('data-world'),'still');
    await p.locator('.motion-setting').click();await live(p);assert.equal(await p.locator('#world canvas').count(),1);
    const fps=await p.evaluate(async()=>{let n=0;const t=performance.now();await new Promise(done=>{function tick(s){n++;if(s-t<1250)requestAnimationFrame(tick);else done();}requestAnimationFrame(tick);});return +(1000*n/(performance.now()-t)).toFixed(1);});
    await move(p,0);if(thorough)await audit(p,tag);
    const resources=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.transferSize||0),0));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    report.runs.push({tag,browser:browser.version(),readyMs,...vitals,fps,transferBytes:resources,readings});await ctx.close();
  }finally{await browser.close();}
}
// QA_PART runs one independent slice, so slices can run side by side: desktop, phone, engines, faults, conditions, throttle. Default: all.
const part=process.env.QA_PART,want=name=>!part||part===name;
try{
  if(want('desktop'))await run(chromium,1440,900,true);
  if(want('phone'))await run(chromium,390,844,true);
  if(want('engines')&&!process.env.QA_QUICK){await run(chromium,820,1180,false);await run(webkit,390,844,false);}
  const b=await chromium.launch({channel:'chrome'});try{
    if(want('faults')){
    const ctx=await b.newContext({reducedMotion:'reduce'}),p=await ctx.newPage();
    await p.goto(base+'/#heart');await p.waitForSelector('body[data-world=still]');
    await p.locator('.motion-setting').click();await live(p);await ctx.close();report.checks.push('System reduced-motion default with explicit opt-in');
    const blocked=await b.newContext();await blocked.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.includes('webgl')?null:get.call(this,type,...args);};});
    const q=await blocked.newPage();await q.goto(base+'/#work');await q.waitForSelector('body[data-world=unavailable]');await q.locator('[data-action=project]').click();assert.match(await q.locator('#notes').innerText(),/AgroSmart/);report.checks.push('WebGL unavailable with working records');
    const dirs=['/portfolio/','/background/','/research/','/projects/doom/','/projects/tei-snn/','/projects/vroyt/','/projects/white-lies/','/projects/agrosmart/'];for(const d of dirs)assert.equal((await q.goto(base+d)).status(),200);await blocked.close();
    }
    if(want('faults')){
    // Offline assistant when no endpoint is configured.
    const quiet=await b.newContext();const o=await quiet.newPage();watch(o);await o.route('**/jarvis-config.json',r=>r.fulfill({json:{endpoint:''}}));
    await o.goto(base+'/#jarvis');await o.locator('.guide-launch').click();await o.waitForFunction(()=>/searching published/i.test(document.querySelector('#jarvis-status').textContent));
    await o.locator('#question').fill('What is TEI-SNN?');await o.locator('#question').press('Enter');await o.waitForFunction(()=>document.querySelector('#guide').dataset.state==='SUCCESS');
    assert.match(await o.locator('#transcript').innerText(),/spiking/i);assert.equal(await o.locator('#transcript a[href="/projects/tei-snn/"]').count(),1);await quiet.close();
    report.checks.push('JARVIS offline record search without a configured endpoint');
    // A missing exhibit model is isolated: the tour stays live and its records still open.
    const partial=await b.newContext();const m=await partial.newPage();watch(m);await m.route(/robotic-arm.*\.glb$/,r=>r.abort());
    await m.goto(base+'/#arm');await live(m);await m.waitForFunction(()=>/could not load/.test(document.querySelector('.scene-message').textContent));
    await m.locator('[data-action=cycle]').click();await m.locator('[data-action=capabilities]').click();assert.match(await m.locator('#notes').innerText(),/Engineering notes/);
    assert.equal(await m.locator('body').getAttribute('data-world'),'live');await partial.close();report.checks.push('Missing KESTREL model isolated from the live tour');
    // WebGL context loss followed by restoration rebuilds the world on a fresh canvas.
    const gpu=await b.newContext();const g=await gpu.newPage();watch(g);await g.goto(base+'/#heart');await live(g);
    await g.evaluate(()=>{const c=document.querySelector('#world canvas'),gl=c.getContext('webgl2')||c.getContext('webgl'),x=gl.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),400);});
    await g.waitForFunction(()=>{const c=document.querySelectorAll('#world canvas');return c.length===1&&document.body.dataset.world==='live'&&Number(c[0].dataset.frames)>24;},null,{timeout:45000});
    await gpu.close();report.checks.push('WebGL context loss and automatic restoration');
    }
    if(want('throttle')){
    // Adaptive quality: heavy CPU throttling must lower the render scale, and removing it must restore the scale.
    const slow=await b.newContext({viewport:{width:1440,height:900}});const q2=await slow.newPage();watch(q2);await q2.goto(base+'/#heart');await live(q2);
    await q2.waitForFunction(()=>['1','2','3'].every(k=>document.querySelector('#world canvas').dataset.assets?.split(',').includes(k)),null,{timeout:60000});await q2.waitForTimeout(3000);
    // Quality steps: post effects first, then resolution.
    const scale=()=>q2.evaluate(()=>{const d=document.querySelector('#world canvas').dataset;return Number(d.dpr)+(d.effects==='true'?1:0);});const full=await scale();
    const cdp=await slow.newCDPSession(q2);await cdp.send('Emulation.setCPUThrottlingRate',{rate:40});
    const settle=async(test,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){await q2.mouse.move(500+Math.random()*300,400+Math.random()*100);await q2.waitForTimeout(400);if(test(await scale()))return Date.now()-t;}throw Error('Adaptive quality did not change');};
    const down=await settle(v=>v<full);await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});const up=await settle(v=>v>=full);
    report.checks.push(`Adaptive quality lowered quality (effects, then resolution) from level ${full} under 40x CPU throttling in ${down} ms and restored it in ${up} ms`);await slow.close();
    }
    if(want('conditions')){
    // Slow network (about 1.6 Mbps, 300 ms latency): the station copy and controls work before the 3D arrives, and the 3D still loads.
    const net=await b.newContext({viewport:{width:390,height:844},hasTouch:true});const n=await net.newPage();watch(n);
    const nc=await net.newCDPSession(n);await nc.send('Network.enable');await nc.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:200000,uploadThroughput:90000});
    const t0=Date.now();await n.goto(base+'/#about',{waitUntil:'domcontentloaded',timeout:60000});await n.locator('#about h2').waitFor({state:'visible'});const usable=Date.now()-t0;
    await n.locator('[data-action=identity]').click();assert.match(await n.locator('#notes').innerText(),/Professional timeline/);await n.locator('.sheet-close').click();
    await n.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:180000});const ready=Date.now()-t0;await net.close();
    report.checks.push(`Slow network: station readable and records usable in ${usable} ms; live 3D ready in ${ready} ms`);
    // Toggling Still mode while the world is still loading.
    const early=await b.newContext();const e=await early.newPage();watch(e);await e.goto(base+'/');await e.locator('.motion-setting').click();await e.locator('.motion-setting').click();
    await live(e);assert.equal(await e.locator('#world canvas').count(),1);await early.close();report.checks.push('Still mode toggled during renderer initialization');
    }
    // Optional: a real conversation with the deployed Worker. The local build is served under the production origin so CORS matches.
    if(process.env.QA_LIVE_JARVIS&&want('live')){
      const real=await b.newContext({viewport:{width:1440,height:900}});const j=await real.newPage();watch(j);
      await real.route('https://mateossharka.me/**',async r=>{const u=new URL(r.request().url());const res=await fetch(base+u.pathname+u.search);r.fulfill({status:res.status,headers:{'content-type':res.headers.get('content-type')||'text/html'},body:Buffer.from(await res.arrayBuffer())});});
      await j.goto('https://mateossharka.me/#jarvis');await j.locator('.guide-launch').click();await j.waitForFunction(()=>/Answers include/.test(document.querySelector('#jarvis-status').textContent),null,{timeout:20000});
      const turns=[];
      for(const question of ['What is AgroSmart?','What did he contribute to it?']){
        const before=await j.locator('#transcript article').count();
        await j.locator('#question').fill(question);await j.locator('#question').press('Enter');
        await j.waitForFunction(n=>{const s=document.querySelector('#guide').dataset.state;return document.querySelectorAll('#transcript article').length>n+1&&(s==='SUCCESS'||s==='ERROR');},before,{timeout:70000});
        const reply=await j.locator('#transcript article').last();turns.push({question,answer:await reply.innerText(),sources:await reply.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))});
      }
      assert.ok(!/offline search/i.test(turns[0].answer),'Live JARVIS answered');assert.ok(turns[0].sources.includes('/projects/agrosmart/'));
      report.liveJarvis=turns;report.checks.push('Real JARVIS conversation through the deployed Worker with follow-up context');await real.close();
    }
}finally{await b.close();}
  assert.deepEqual(errors,[]);assert.ok(report.accessibility.every(a=>!a.violations.length),'Accessibility findings');
}finally{report.errors=errors;await fs.writeFile(path.join(out,'journey-qa'+(part?'-'+part:'')+'.json'),JSON.stringify(report,null,2));console.log(out);}
