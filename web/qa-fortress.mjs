// Browser checks for the Doom Universe and for the crossing between the two worlds. QA_PART runs one slice, so slices can run side by side:
// walk, exhibits, phone, crossing, direct, slow, faults, engines. Default: all. QA_PATIENCE multiplies every waiting time.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.QA_OUTPUT||path.join(os.tmpdir(),'workshop-journey-qa'),patience=Number(process.env.QA_PATIENCE)||1;
await fs.mkdir(out,{recursive:true});
const universe=JSON.parse(await fs.readFile('content/universe.json','utf8')),exhibits=universe.chambers.flatMap(c=>c.exhibits),ids=['hall',...exhibits,'throne'];
const report={date:new Date().toISOString(),checks:[],accessibility:[],runs:[]},errors=[];
const part=process.env.QA_PART,want=n=>!part||part===n;
const chrome=()=>chromium.launch({channel:'chrome',args:['--use-angle=d3d11']});
// A blocked context is logged by the renderer before the page falls back; that slice causes it on purpose.
function watch(p,expected=/^$/){p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&!expected.test(m.location()?.url||'')&&!expected.test(m.text()))errors.push(m.text().slice(0,600));});
  p.on('response',r=>{if(r.status()>=400&&!expected.test(r.url()))errors.push(r.status()+' '+r.url());});}
async function axe(p,tag){await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  const violations=await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(x=>x.target)]));report.accessibility.push({tag,violations});}
const canvas='#f-view canvas';
const data=p=>p.evaluate(s=>({...document.querySelector(s).dataset}),canvas);
const mode=(p,m,ms=60000)=>p.waitForFunction(m=>document.querySelector('#fortress')?.dataset.mode===m,m,{timeout:ms*patience});
const hash=p=>p.evaluate(()=>location.pathname+location.hash);
const rest=async(p,id)=>{await p.waitForFunction(([s,id])=>{const d=document.querySelector(s)?.dataset;return d?.station===id&&d.travelling==='false';},[canvas,id],{timeout:25000*patience});};
const whole=p=>p.waitForFunction(s=>document.querySelector(s)?.dataset.complete==='true',canvas,{timeout:60000*patience});
const arrived=p=>p.waitForFunction(()=>!document.querySelector('#fortress').hasAttribute('data-arriving'),null,{timeout:15000*patience});
const workshop=p=>p.waitForFunction(()=>document.body.dataset.world==='live'&&!document.querySelector('#fortress'),null,{timeout:45000*patience});
const only=async(p,n=1)=>assert.equal(await p.locator('canvas').count(),n,'One live canvas');
const shot=(p,name)=>p.screenshot({path:path.join(out,name+'.jpg'),quality:80,type:'jpeg'});

// Walk the whole universe with the wheel, then with the buttons, keys and history.
async function walk(){
  const b=await chrome();try{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(p);
    const t=Date.now();await p.goto(base+'/doom/');await mode(p,'live');const readyMs=Date.now()-t;await whole(p);await arrived(p);await rest(p,'hall');
    const seen=[],cameras=new Set();await p.mouse.move(700,420);for(let n=0;n<700;n++){await p.mouse.wheel(0,150);await p.waitForTimeout(40);const d=await data(p);cameras.add(d.camera);if(seen.at(-1)!==d.station)seen.push(d.station);if(d.station==='throne'&&d.travelling==='false')break;}
    assert.deepEqual(seen,ids,'Scrolling passes every stop in order');const path=[...cameras].map(c=>c.split(',').map(Number)),jump=Math.max(...path.slice(1).map((c,i)=>Math.hypot(...c.map((x,k)=>x-path[i][k]))));assert.ok(path.length>ids.length*2&&jump<6,`The camera walks between stops: ${path.length} positions, largest step ${jump.toFixed(1)} m`);
    const places=new Set();await p.keyboard.press('Home');await rest(p,'hall');
    for(let i=0;i<ids.length;i++){const id=ids[i];if(i)await p.locator('.f-next').click();await rest(p,id);await only(p);await p.waitForFunction(id=>location.pathname+location.hash===(id==='hall'?'/doom/':'/doom/#'+id),id);assert.equal(await p.locator('.f-stop[data-current]').getAttribute('id'),id);places.add((await data(p)).camera);await p.waitForTimeout(500);await shot(p,'fortress-'+id);}
    assert.equal(places.size,ids.length,'Every stop has its own viewpoint');await axe(p,'fortress');
    // Keys, free walking and browser history.
    await p.keyboard.press('3');await rest(p,universe.chambers[2].exhibits[0]);const from=(await data(p)).camera;await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w');await p.waitForTimeout(500);assert.notEqual((await data(p)).camera,from,'W walks');
    await p.keyboard.press('1');await rest(p,'doom');await p.goBack();await rest(p,universe.chambers[2].exhibits[0]);await p.goForward();await rest(p,'doom');
    await p.locator('#f-map').click();assert.equal(await p.locator('.f-panel-body .f-index a').count(),exhibits.length);await axe(p,'fortress-map');await p.locator('.f-panel-body a[href="#graft"]').click();await rest(p,'graft');assert.equal(await p.locator('#f-panel').isHidden(),true);
    for(const v of ['Sound on','Sound off']){await p.locator('#f-sound').click();await p.waitForFunction(v=>document.querySelector('#f-sound').textContent===v,v);}
    const fps=[];for(const id of ['hall','oncologic','throne']){await p.evaluate(h=>{location.hash=h;},id);await rest(p,id);await p.waitForTimeout(500);fps.push([id,await p.evaluate(async()=>{let n=0;const t=performance.now();await new Promise(d=>{const f=s=>{n++;s-t<1500?requestAnimationFrame(f):d();};requestAnimationFrame(f);});return +(1000*n/(performance.now()-t)).toFixed(1);}),(await data(p)).level]);}
    const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.encodedBodySize||0),0));report.runs.push({tag:'fortress-1440',readyMs,bytes,fps});report.checks.push(ids.length+' stops by wheel, button, keys, map and history');
  }finally{await b.close();}
}
// Each project: its own record, an instrument that responds, and links that belong to it.
async function records(){
  const b=await chrome();try{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(p);await p.goto(base+'/doom/#'+exhibits[0]);await mode(p,'live');await whole(p);await p.locator('#f-still').click();
    for(const id of exhibits){const x=universe.exhibits[id];await p.evaluate(h=>{location.hash=h;},id);await rest(p,id);const box=p.locator('#f-console');assert.equal(await box.isVisible(),true,id+' has a demonstration');const before=await box.innerText(),control=box.locator('.f-controls button:not([aria-pressed="true"]):not([disabled]),.f-controls input,.f-controls select').first(),kind=await control.evaluate(e=>e.tagName);
      if(kind==='BUTTON')await control.click();else if(kind==='SELECT')await control.selectOption({index:1});else{await control.focus();const [v,max]=await control.evaluate(e=>[e.value,e.max]);await p.keyboard.press(v===max?'Home':'End');}await p.waitForTimeout(300);assert.notEqual(await box.innerText(),before,id+' demonstration responds');
      await p.locator(`#${id} .f-open`).click();const text=(await p.locator('.f-panel-body').innerText()).replace(/\s+/g,' ');for(const need of [x.line,x.contribution,x.architecture[0],x.results[0][1]])assert.ok(text.includes(need.replace(/\s+/g,' ')),`${id} record shows: ${need.slice(0,50)}`);
      const links=await p.locator('.f-panel-body .f-links a').evaluateAll(a=>a.map(x=>x.href));assert.ok(links.length>0,id+' has links');if(id!=='doom')assert.ok(!links.some(h=>/D\.O\.O\.M/.test(h)),id+' does not lead to D.O.O.M.');
      if(id==='doom')assert.match(text,/Reina Qose[\s\S]*Blevis Allushi/);if(['doom','white-lies'].includes(id))await axe(p,'fortress-record-'+id);await p.keyboard.press('Escape');assert.equal(await p.locator('#f-panel').isHidden(),true);}
    report.checks.push(exhibits.length+' projects: records complete, demonstrations respond, links are their own');
  }finally{await b.close();}
}
async function phone(){
  const b=await chrome();try{const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await ctx.newPage();watch(p);const t=Date.now();await p.goto(base+'/doom/');await mode(p,'live');const readyMs=Date.now()-t;await whole(p);await arrived(p);
    for(let i=0;i<ids.length;i++){if(i)await p.locator('.f-next').tap();await rest(p,ids[i]);await p.waitForTimeout(700);await shot(p,'fortress-phone-'+ids[i]);const box=await p.locator(`#${ids[i]} .f-caption`).boundingBox();assert.ok(box.x>=0&&box.x+box.width<=391&&box.y>40&&box.y+box.height<=845,ids[i]+' copy fits: '+JSON.stringify(box));}
    await axe(p,'fortress-phone');const cdp=await ctx.newCDPSession(p),touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
    // A swipe walks, the demonstration and the record open as sheets.
    await p.evaluate(()=>{location.hash='graft';});await rest(p,'graft');const d=await data(p);await touch('touchStart',[195,420]);for(let k=1;k<9;k++)await touch('touchMove',[195,420-k*34]);await touch('touchEnd');await p.waitForTimeout(700);assert.notEqual((await data(p)).camera,d.camera,'A swipe walks');
    await p.evaluate(()=>{location.hash='white-lies';});await rest(p,'white-lies');await p.locator('#white-lies .f-try').tap();await p.waitForTimeout(500);assert.equal(await p.locator('#f-console').isVisible(),true);await shot(p,'fortress-phone-demo');await axe(p,'fortress-phone-demo');await p.locator('.f-shut').tap();
    await p.locator('#white-lies .f-open').tap();await p.waitForTimeout(500);const sheet=await p.locator('#f-panel').boundingBox();assert.ok(sheet.x>=0&&sheet.width<=390,'Record fits');await axe(p,'fortress-phone-record');await p.locator('.f-close').tap();assert.equal(await p.locator('#f-panel').isHidden(),true);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.encodedBodySize||0),0));report.runs.push({tag:'fortress-390',readyMs,bytes,...await data(p)});report.checks.push('Phone: every stop fits, swipe to walk, demonstration and record sheets');
  }finally{await b.close();}
}
const home=async(p,world='live')=>{await p.waitForFunction(w=>document.body.dataset.world===w&&!document.querySelector('#fortress'),world,{timeout:45000*patience});assert.equal(await p.evaluate(()=>document.body.dataset.station),'work');assert.equal(await hash(p),'/workshop/#work');assert.ok(!(await p.evaluate(()=>document.documentElement.className)).includes('fortress'));};
async function crossing(){
  const b=await chrome();try{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(p);const early=[];p.on('request',r=>{if(/assets\/models\/doom\/(fortress|figure|exhibits)/.test(r.url()))early.push(r.url());});
    await p.goto(base+'/workshop/#work');await workshop(p);await p.waitForFunction(()=>document.querySelector('#world canvas').dataset.complete==='true',null,{timeout:60000*patience});assert.deepEqual(early,[],'Nothing of the fortress loads with the workshop');await p.waitForFunction(()=>document.body.hasAttribute('data-arrived'));
    const t=Date.now();await p.locator('.enter-doom').click();await p.waitForTimeout(2600);await shot(p,'crossing-1');await mode(p,'live');const enterMs=Date.now()-t;await only(p);assert.equal(await hash(p),'/doom/');assert.match(await p.title(),/Doom Universe/);await rest(p,'hall');await p.waitForTimeout(2500);await shot(p,'crossing-2');
    await p.keyboard.press('4');await rest(p,'vroyt');await p.goBack();await rest(p,'hall');
    const t1=Date.now();await p.goBack();await home(p);const leaveMs=Date.now()-t1;await p.waitForTimeout(3200);await shot(p,'crossing-3');
    await p.goForward();await mode(p,'live');await only(p);await rest(p,'hall');await p.waitForTimeout(2500);await p.locator('.f-return').click();await home(p);
    // A project chosen in the workshop opens at its own exhibit.
    await p.waitForTimeout(3200);await p.locator('[data-action=projects]').click();await p.locator('#notes a[href="/doom/#energyshield"]').click();await mode(p,'live');await rest(p,'energyshield');assert.equal(await hash(p),'/doom/#energyshield');await p.waitForTimeout(800);await p.locator('.f-return').click();await home(p);
    // Rare timing faults only show up with repetition.
    for(let i=0;i<4;i++){await p.waitForTimeout(3300);await p.locator('.enter-doom').click();await mode(p,'live');await rest(p,'hall');await p.waitForTimeout(1200);await p.goBack();await home(p);}
    await p.evaluate(()=>{location.hash='about';});await p.waitForFunction(()=>{const d=document.querySelector('#world canvas').dataset;return d.station==='about'&&d.travelling==='false';},null,{timeout:25000*patience});await p.locator('[data-action=visor]').click();assert.equal(await p.locator('[data-action=visor]').getAttribute('aria-pressed'),'true');await only(p);
    report.runs.push({tag:'crossing',enterMs,leaveMs});report.checks.push('Workshop to universe and back by button, Back, Forward, the return control and a project link, one canvas throughout, then four more round trips');
  }finally{await b.close();}
}
async function direct(){
  const b=await chrome();try{const q=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(q);await q.goto(base+'/doom/#tei-snn');await mode(q,'live');await rest(q,'tei-snn');await q.locator('.f-return').click();await q.waitForURL(/\/workshop\/#work$/);await workshop(q);await q.waitForTimeout(3300);assert.equal(await q.evaluate(()=>document.body.dataset.station),'work');await shot(q,'crossing-direct');
    // Addresses of the earlier fortress still lead somewhere sensible.
    for(const [old,now] of [['core','doom'],['relic-graft','graft'],['library','uniassist'],['nothing','hall']]){await q.goto(base+'/doom/#'+old);await q.reload();await mode(q,'live');await rest(q,now);}
    report.checks.push('Direct entry returns to the mask; older addresses still work');
  }finally{await b.close();}
}
async function slow(){
  // About 1.6 Mbps: the crossing offers the written projects while models load, and returning still works.
  const b=await chrome();try{const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await ctx.newPage();watch(p,/ERR_ABORTED/);await p.goto(base+'/workshop/#work');await workshop(p);await p.waitForFunction(()=>document.querySelector('#world canvas').dataset.complete==='true',null,{timeout:60000*patience});
    const cdp=await ctx.newCDPSession(p),net=n=>cdp.send('Network.emulateNetworkConditions',n);await cdp.send('Network.enable');await net({offline:false,latency:300,downloadThroughput:200000,uploadThroughput:90000});
    const t=Date.now();await p.locator('.enter-doom').click();await p.locator('.f-skip').waitFor({state:'visible',timeout:40000*patience});const offered=Date.now()-t;await shot(p,'fortress-slow');await p.locator('.f-skip').click();await mode(p,'page');assert.equal(await p.locator('#hall h1').isVisible(),true);assert.equal(await p.locator('#notes-graft').isVisible(),true);await axe(p,'fortress-slow-page');
    await net({offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await p.locator('.f-return').click();await home(p);await only(p);
    const q=await ctx.newPage();watch(q);const c2=await ctx.newCDPSession(q);await c2.send('Network.enable');await c2.send('Network.setCacheDisabled',{cacheDisabled:true});await c2.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:200000,uploadThroughput:90000});const t2=Date.now();await q.goto(base+'/doom/',{waitUntil:'domcontentloaded'});await mode(q,'live',120000);
    report.checks.push(`Slow network: written projects offered ${offered} ms after the crossing starts; live universe on a direct visit in ${Date.now()-t2} ms`);
  }finally{await b.close();}
}
async function faults(){
  const b=await chrome();try{const fresh=async(o={},expected)=>{const c=await b.newContext({viewport:{width:1280,height:800},...o}),p=await c.newPage();watch(p,expected);return [p,c];};
    { const [p,c]=await fresh({reducedMotion:'reduce'});await p.goto(base+'/doom/#white-lies');await mode(p,'live');await whole(p);assert.equal(await p.locator('#f-still').getAttribute('aria-pressed'),'true');await p.waitForTimeout(1500);const a=(await data(p)).frames;await p.waitForTimeout(900);const z=(await data(p)).frames;assert.ok(z-a<4,'No continuous drawing in still mode: '+a+' to '+z);await p.locator('.f-next').click();await rest(p,'brain-drain');await shot(p,'fortress-still');
      await p.goto(base+'/workshop/#work');await p.waitForSelector('body[data-world=still]');await p.locator('.enter-doom').click();await mode(p,'live');await p.locator('.f-return').click();await home(p,'still');await c.close();report.checks.push('Reduced motion: still views, no continuous drawing, instant crossing'); }
    { const [p,c]=await fresh({},/WebGL/);await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:get.call(this,t,...a);};});await p.goto(base+'/doom/#graft');await mode(p,'page');for(const id of ids)assert.equal(await p.locator('#'+id).isVisible(),true,id);const demo=p.locator('.f-demo[data-demo=graft]'),was=await demo.innerText();await demo.locator('.f-controls button:not([aria-pressed="true"]):not([disabled]),input').first().click();await p.waitForTimeout(200);assert.notEqual(await demo.innerText(),was,'Demonstrations work on the page');await axe(p,'fortress-page');await shot(p,'fortress-page');await p.locator('.f-return').click();await p.waitForSelector('#journey');await c.close();report.checks.push('WebGL unavailable: every project is a readable page with working demonstrations'); }
    { const [p,c]=await fresh({javaScriptEnabled:false});await p.goto(base+'/doom/');assert.equal(await p.locator('#hall h1').innerText(),universe.title);for(const id of exhibits)assert.ok((await p.locator('#notes-'+id).innerText()).length>300,id);await shot(p,'fortress-no-script');await c.close();report.checks.push('Readable without JavaScript'); }
    { const [p,c]=await fresh({},/exhibits/);await p.route(/doom\/exhibits\.glb/,r=>r.abort());await p.goto(base+'/doom/#graft');await mode(p,'live');await p.waitForFunction(()=>/could not load/.test(document.querySelector('.f-status').textContent),null,{timeout:30000*patience});await p.locator('#graft .f-open').click();assert.match(await p.locator('.f-panel-body').innerText(),/Graft/);await c.close();report.checks.push('Missing exhibit models: the universe stays live and the records still open'); }
    { const [p,c]=await fresh({});await p.goto(base+'/doom/#kantora');await mode(p,'live');await rest(p,'kantora');await p.evaluate(()=>{const g=document.querySelector('#f-view canvas').getContext('webgl2'),x=g.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),400);});await p.waitForTimeout(600);await p.waitForFunction(s=>{const c=document.querySelectorAll(s);return c.length===1&&Number(c[0].dataset.frames)>24&&c[0].dataset.station==='kantora'&&document.querySelector('#fortress').dataset.mode==='live';},canvas,{timeout:45000*patience});await c.close();report.checks.push('WebGL context loss rebuilds the universe at the same exhibit'); }
  }finally{await b.close();}
}
async function engines(){
  const b=await webkit.launch();try{const p=await(await b.newContext({viewport:{width:390,height:844},hasTouch:true})).newPage();watch(p);await p.goto(base+'/doom/#throne');await p.waitForFunction(()=>document.querySelector('#fortress').dataset.mode,null,{timeout:90000*patience});const m=await p.evaluate(()=>document.querySelector('#fortress').dataset.mode);if(m==='live'){await rest(p,'throne');await p.waitForTimeout(1500);}await shot(p,'fortress-webkit');report.checks.push('WebKit '+b.version()+': '+m+' mode');}finally{await b.close();}
  const c=await chrome();try{const p=await(await c.newContext({viewport:{width:820,height:1180},hasTouch:true})).newPage();watch(p);await p.goto(base+'/doom/#doom');await mode(p,'live');await rest(p,'doom');await p.waitForTimeout(1200);await shot(p,'fortress-tablet');await axe(p,'fortress-tablet');report.checks.push('Tablet portrait');}finally{await c.close();}
}
try{for(const [n,f] of Object.entries({walk,exhibits:records,phone,crossing,direct,slow,faults,engines}))if(want(n))await f();
  assert.deepEqual(errors,[]);assert.ok(report.accessibility.every(a=>!a.violations.length),'Accessibility findings '+JSON.stringify(report.accessibility.filter(a=>a.violations.length)));
}finally{report.errors=errors;await fs.writeFile(path.join(out,'fortress-qa'+(part?'-'+part:'')+'.json'),JSON.stringify(report,null,2));console.log(part||'all',report.checks.join('\n  '),errors.length+' errors');}
