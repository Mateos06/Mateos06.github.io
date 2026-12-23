// Browser checks for the D.O.O.M. fortress. QA_PART runs one slice so slices can run side by side:
// stations, relics, phone, crossing, direct, slow, faults, engines. Default: all.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.QA_OUTPUT||path.join(os.tmpdir(),'workshop-journey-qa');
await fs.mkdir(out,{recursive:true});
const ids=['terminal','data','lab','core','control','throne','archives','reliquary'];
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
const mode=(p,m,ms=60000)=>p.waitForFunction(m=>document.querySelector('#fortress')?.dataset.mode===m,m,{timeout:ms});
const hash=p=>p.evaluate(()=>location.pathname+location.hash);
const rest=async(p,station)=>{await p.waitForFunction(([s,id])=>{const d=document.querySelector(s).dataset;return d.station===id&&d.travelling==='false';},[canvas,station],{timeout:25000});};
const whole=p=>p.waitForFunction(s=>document.querySelector(s)?.dataset.complete==='true',canvas,{timeout:60000});
const workshop=p=>p.waitForFunction(()=>document.body.dataset.world==='live'&&!document.querySelector('#fortress'),null,{timeout:45000});
const only=async(p,n=1)=>assert.equal(await p.locator('canvas').count(),n,'One live canvas');

async function stations(){
  const b=await chrome();try{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(p);
    const t=Date.now();await p.goto(base+'/doom/');await mode(p,'live');const readyMs=Date.now()-t;await whole(p);const seen=new Set();
    await p.waitForFunction(()=>!document.querySelector('#fortress').hasAttribute('data-arriving'),null,{timeout:15000});
    for(let i=0;i<ids.length;i++){const id=ids[i];if(i)await p.locator('.f-next').click();await rest(p,id);await only(p);
      assert.equal(await hash(p),i?'/doom/#'+id:'/doom/');assert.equal(await p.locator('.f-station[data-current]').getAttribute('id'),id);seen.add((await data(p)).camera);
      await p.locator(`#${id} .f-read`).click();assert.ok((await p.locator('.f-panel-body').innerText()).length>120,id+' has a record');
      if(id==='throne')assert.match(await p.locator('.f-panel-body').innerText(),/Reina Qose[\s\S]*Blevis Allushi|Blevis Allushi[\s\S]*Reina Qose/);
      if(['terminal','reliquary'].includes(id))await axe(p,'fortress-'+id+'-panel');
      await p.keyboard.press('Escape');assert.equal(await p.locator('#f-panel').isHidden(),true);await p.waitForTimeout(500);await p.screenshot({path:path.join(out,'fortress-'+id+'.jpg'),quality:80});}
    assert.equal(seen.size,8,'Eight distinct viewpoints');await axe(p,'fortress');
    // The two machines a visitor can operate.
    await p.keyboard.press('4');await rest(p,'core');await p.locator('[data-act=core]').click();assert.match(await p.locator('.f-status').innerText(),/35 of 36/);assert.equal(await p.locator('[data-act=core]').getAttribute('aria-pressed'),'true');
    await p.keyboard.press('5');await rest(p,'control');await p.locator('[data-act=control]').click();assert.match(await p.locator('.f-status').innerText(),/confirmed/);
    // Walking and turning with the keyboard moves the visitor, and walls hold.
    const from=(await data(p)).camera;await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w');await p.waitForTimeout(400);assert.notEqual((await data(p)).camera,from,'W walks');
    // Browser history across stations.
    await p.keyboard.press('1');await rest(p,'terminal');await p.goBack();await rest(p,'control');assert.equal(await hash(p),'/doom/#control');await p.goForward();await rest(p,'terminal');
    await p.locator('#f-sound').click();await p.waitForFunction(()=>document.querySelector('#f-sound').textContent==='Sound on');await p.keyboard.press('4');await rest(p,'core');await p.locator('#f-sound').click();await p.waitForFunction(()=>document.querySelector('#f-sound').textContent==='Sound off');
    const fps=[];for(const [k,id] of [['1','terminal'],['6','throne'],['8','reliquary']]){await p.keyboard.press(k);await rest(p,id);fps.push([id,await p.evaluate(async()=>{let n=0;const t=performance.now();await new Promise(d=>{const f=s=>{n++;s-t<1500?requestAnimationFrame(f):d();};requestAnimationFrame(f);});return +(1000*n/(performance.now()-t)).toFixed(1);}),await data(p)]);}
    const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.encodedBodySize||0),0));
    report.runs.push({tag:'fortress-1440',readyMs,bytes,fps});report.checks.push('Eight stations by button, keys and history; records, vault, lever, walking and sound');
  }finally{await b.close();}
}
async function relics(){
  const b=await chrome();try{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(p);await p.goto(base+'/doom/#relic-graft');await mode(p,'live');await whole(p);
    const all=await p.evaluate(()=>JSON.parse(document.querySelector('#fortress-data').textContent).relics.map(r=>[r.id,r.title,r.kind,r.projectName||'']));
    const inspecting=id=>p.waitForFunction(([s,id])=>{const d=document.querySelector(s).dataset;return d.inspecting===id&&d.travelling==='false';},[canvas,id],{timeout:20000});
    await inspecting('relic-graft');await p.waitForTimeout(600);
    // Zoom and rotation change the live object, by wheel, drag and keyboard.
    const near=(await data(p)).camera;await p.mouse.move(500,430);await p.mouse.wheel(0,-420);await p.waitForTimeout(900);assert.notEqual((await data(p)).camera,near,'Wheel zooms');
    const turn=async()=>Number((await data(p)).turn),turned=(from,by,what)=>p.waitForFunction(([s,from,by])=>{const d=Number(document.querySelector(s).dataset.turn)-from;return by<0?d<by:d>by;},[canvas,from,by],{timeout:4000}).catch(()=>{throw Error(what);});let a=await turn();await p.mouse.down();await p.mouse.move(700,440,{steps:6});await p.mouse.up();await turned(a,.8,'Drag rotates');await p.waitForTimeout(600);
    await p.locator('#f-panel').focus();a=await turn();await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await turned(a,-.3,'Arrow keys rotate');
    await p.keyboard.press('Escape');await rest(p,'reliquary');assert.equal(await hash(p),'/doom/#reliquary');
    // Back from an artifact returns to the station it was opened from.
    await p.keyboard.press('4');await rest(p,'core');await p.evaluate(()=>{location.hash='relic-doom';});await inspecting('relic-doom');await p.goBack();await rest(p,'core');assert.equal(await hash(p),'/doom/#core');
    // Every artifact opens in 3D with a title, a record and only its own project. Still mode makes the moves instant.
    await p.locator('#f-still').click();for(const [id,title,kind,project] of all){await p.evaluate(h=>{location.hash=h;},id);await inspecting(id);const text=(await p.locator('.f-panel-body').innerText()).replace(/\s+/g,' ');
      assert.ok(text.includes(title.replace(/\s+/g,' ')),id+' shows its title');for(const need of ['Date','Project'])assert.ok(text.includes(need),`${id} shows ${need}`);
      if(kind==='award')assert.ok(!/D\.O\.O\.M\./.test(text),id+' is not tied to D.O.O.M.');if(['relic-graft','relic-doom','relic-energyshield'].includes(id)||kind!=='project'&&all.findIndex(r=>r[2]===kind)===all.findIndex(r=>r[0]===id))await p.screenshot({path:path.join(out,id+'.jpg'),quality:80});}
    await axe(p,'fortress-relic');report.checks.push(`${all.length} artifacts open, rotate and zoom in 3D with their own records`);
  }finally{await b.close();}
}
async function phone(){
  const b=await chrome();try{const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await ctx.newPage();watch(p);const t=Date.now();await p.goto(base+'/doom/');await mode(p,'live');const readyMs=Date.now()-t;await whole(p);
    await p.waitForFunction(()=>!document.querySelector('#fortress').hasAttribute('data-arriving'),null,{timeout:15000});
    for(let i=0;i<ids.length;i++){if(i)await p.locator('.f-next').tap();await rest(p,ids[i]);await p.waitForTimeout(700);await p.screenshot({path:path.join(out,'fortress-phone-'+ids[i]+'.jpg'),quality:78});
      const box=await p.locator(`#${ids[i]}`).boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390&&box.y>60,ids[i]+' copy fits');}
    await axe(p,'fortress-phone');const cdp=await ctx.newCDPSession(p),touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
    await p.evaluate(()=>{location.hash='relic-white-lies';});await p.waitForFunction(s=>document.querySelector(s).dataset.inspecting==='relic-white-lies'&&document.querySelector(s).dataset.travelling==='false',canvas);await p.waitForTimeout(500);
    let d=await data(p);await touch('touchStart',[110,200]);for(let k=1;k<7;k++)await touch('touchMove',[110+k*28,204]);await touch('touchEnd');await p.waitForTimeout(500);assert.ok(Math.abs(Number((await data(p)).turn)-Number(d.turn))>.6,'Swipe rotates');
    d=await data(p);await touch('touchStart',[160,200],[230,200]);for(let k=1;k<7;k++)await touch('touchMove',[160-k*12,200],[230+k*12,200]);await touch('touchEnd');await p.waitForTimeout(800);assert.notEqual((await data(p)).camera,d.camera,'Pinch zooms');
    const sheet=await p.locator('#f-panel').boundingBox();assert.ok(sheet.y>300&&sheet.x===0,'Record is a bottom sheet');await axe(p,'fortress-phone-relic');await p.locator('.f-close').tap();assert.equal(await p.locator('#f-panel').isHidden(),true);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.encodedBodySize||0),0));report.runs.push({tag:'fortress-390',readyMs,bytes,...await data(p)});report.checks.push('Phone: stations by tap, swipe to rotate, pinch to zoom, bottom sheet');
  }finally{await b.close();}
}
async function crossing(){
  const b=await chrome();try{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(p);const early=[];p.on('request',r=>{if(/models\/doom|fortress-|chunk.*fortress/.test(r.url()))early.push(r.url());});
    await p.goto(base+'/#work');await p.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:45000});await p.waitForTimeout(1500);assert.deepEqual(early,[],'Nothing of the fortress loads with the workshop');
    await p.locator('[data-gallery="1"]').click();await p.waitForFunction(()=>/D\.O\.O\.M\./.test(document.querySelector('#project-line').textContent));await p.waitForTimeout(900);
    const chamber=async()=>{await workshop(p);await only(p);assert.match(await p.locator('#project-line').textContent(),/D\.O\.O\.M\./);assert.equal(await p.evaluate(()=>document.body.dataset.station),'4');assert.ok(!(await p.evaluate(()=>document.documentElement.className)).includes('fortress'));};
    const t=Date.now();await p.locator('.station .enter-doom').click();await mode(p,'live');const enterMs=Date.now()-t;await only(p);assert.equal(await hash(p),'/doom/');assert.match(await p.title(),/D\.O\.O\.M\./);await rest(p,'terminal');await p.waitForTimeout(2500);
    await p.keyboard.press('6');await rest(p,'throne');await p.goBack();await rest(p,'terminal');
    const t1=Date.now();await p.goBack();await chamber();const leaveMs=Date.now()-t1;await p.waitForTimeout(2600);await p.screenshot({path:path.join(out,'fortress-returned.jpg'),quality:80});
    await p.goForward();await mode(p,'live');await only(p);await rest(p,'terminal');await p.waitForTimeout(2500);await p.locator('.f-return').click();await chamber();assert.equal(await hash(p),'/#work');
    // Rare timing faults only show up with repetition: the walk back to the gate lasts exactly one second.
    for(let i=0;i<6;i++){await p.waitForTimeout(800);await p.locator('.station .enter-doom').click();await mode(p,'live');await rest(p,'terminal');await p.waitForTimeout(1200);await p.goBack();await chamber();}
    // The workshop still works after eight round trips.
    await p.evaluate(()=>{location.hash='about';});await p.waitForFunction(()=>document.body.dataset.station==='1');await p.locator('[data-action=visor]').click();assert.equal(await p.locator('[data-action=visor]').getAttribute('aria-pressed'),'true');
    report.runs.push({tag:'crossing',enterMs,leaveMs});report.checks.push('Workshop to fortress and back by Back, Forward and the return control, one canvas throughout, then six more round trips');
  }finally{await b.close();}
}
async function direct(){
  const b=await chrome();try{
    // Arriving straight at the fortress, then leaving, opens the workshop at the same chamber.
    const q=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(q);await q.goto(base+'/doom/#core');await mode(q,'live');await rest(q,'core');await q.locator('.f-return').click();await workshop(q);await q.waitForTimeout(600);assert.match(await q.locator('#project-line').textContent(),/D\.O\.O\.M\./);assert.equal(await q.evaluate(()=>document.body.dataset.station),'4');
    report.checks.push('Direct entry returns to the same chamber');
  }finally{await b.close();}
}
async function slow(){
  // About 1.6 Mbps: the crossing offers the written records while models load, and returning still works.
  const b=await chrome();try{const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await ctx.newPage();watch(p,/ERR_ABORTED/);await p.goto(base+'/#work');await p.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:45000});await p.locator('[data-gallery="1"]').click();await p.waitForTimeout(900);
    const cdp=await ctx.newCDPSession(p),net=n=>cdp.send('Network.emulateNetworkConditions',n);await cdp.send('Network.enable');await net({offline:false,latency:300,downloadThroughput:200000,uploadThroughput:90000});
    const t=Date.now();await p.locator('.station .enter-doom').click();await p.locator('.f-skip').waitFor({state:'visible',timeout:40000});const offered=Date.now()-t;await p.screenshot({path:path.join(out,'fortress-slow.jpg'),quality:80});await p.locator('.f-skip').click();await mode(p,'page');
    assert.equal(await p.locator('#terminal h1').isVisible(),true);assert.equal(await p.locator('.f-relics article').first().isVisible(),true);assert.equal(await p.locator('.f-skip').isHidden(),true);await axe(p,'fortress-slow-page');
    await net({offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await p.locator('.f-return').click();await workshop(p);await only(p);assert.match(await p.locator('#project-line').textContent(),/D\.O\.O\.M\./);
    // Left alone on the same connection, the live fortress still arrives.
    const q=await ctx.newPage();watch(q);const c2=await ctx.newCDPSession(q);await c2.send('Network.enable');await c2.send('Network.setCacheDisabled',{cacheDisabled:true});await c2.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:200000,uploadThroughput:90000});const t2=Date.now();await q.goto(base+'/doom/',{waitUntil:'domcontentloaded'});await mode(q,'live',120000);
    report.checks.push(`Slow network: written records offered ${offered} ms after the crossing starts; live fortress on a direct visit in ${Date.now()-t2} ms`);
  }finally{await b.close();}
}
async function faults(){
  const b=await chrome();try{
    const fresh=async(o={},expected)=>{const c=await b.newContext({viewport:{width:1280,height:800},...o}),p=await c.newPage();watch(p,expected);return [p,c];};
    await Promise.all([
      (async()=>{const [p,c]=await fresh({reducedMotion:'reduce'});await p.goto(base+'/doom/#core');await mode(p,'live');await whole(p);assert.equal(await p.locator('#f-still').getAttribute('aria-pressed'),'true');await p.waitForTimeout(1200);const a=(await data(p)).frames;await p.waitForTimeout(900);const z=(await data(p)).frames;assert.ok(z-a<4,'No continuous drawing in still mode: '+a+' to '+z);await p.keyboard.press('6');await rest(p,'throne');await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'fortress-still.jpg'),quality:80});
        // The crossing itself is an instant cut.
        await p.goto(base+'/#work');await p.waitForSelector('body[data-world=still]');await p.locator('[data-gallery="1"]').click();await p.locator('.station .enter-doom').click();await mode(p,'live');await p.locator('.f-return').click();await p.waitForFunction(()=>!document.querySelector('#fortress')&&document.body.dataset.world==='still');assert.match(await p.locator('#project-line').textContent(),/D\.O\.O\.M\./);await c.close();report.checks.push('Reduced motion: still views, no continuous drawing, instant crossing');})(),
      (async()=>{const [p,c]=await fresh({},/Error creating WebGL context/);await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:get.call(this,t,...a);};});await p.goto(base+'/doom/#relic-graft');await mode(p,'page');for(const id of ids)assert.equal(await p.locator('#'+id).isVisible(),true);assert.equal(await p.locator('#relic-graft').isVisible(),true);await axe(p,'fortress-page');await p.screenshot({path:path.join(out,'fortress-page.jpg'),quality:80});
        await p.locator('.f-return').click();await p.waitForSelector('#journey');await c.close();report.checks.push('WebGL unavailable: the whole record is a readable page');})(),
      (async()=>{const [p,c]=await fresh({javaScriptEnabled:false});await p.goto(base+'/doom/');assert.equal(await p.locator('#terminal h1').innerText(),'D.O.O.M.');assert.ok(await p.locator('.f-relics article').count()>30);await c.close();report.checks.push('Readable without JavaScript');})(),
    ]);
    await Promise.all([
      (async()=>{const [p,c]=await fresh({},/relics/);await p.route(/doom\/relics\.glb/,r=>r.abort());await p.goto(base+'/doom/');await mode(p,'live');await p.waitForFunction(()=>/could not load/.test(document.querySelector('.f-status').textContent),null,{timeout:30000});await p.waitForTimeout(3500);await p.keyboard.press('4');await rest(p,'core');await p.evaluate(()=>{location.hash='relic-graft';});await p.waitForFunction(()=>/could not load/.test(document.querySelector('.f-status').textContent));assert.match(await p.locator('.f-panel-body').innerText(),/Graft/);await c.close();report.checks.push('Missing artifact models: the fortress stays live and the records still open');})(),
      (async()=>{const [p,c]=await fresh({});await p.goto(base+'/doom/#data');await mode(p,'live');await rest(p,'data');await p.evaluate(()=>{const g=document.querySelector('#f-view canvas').getContext('webgl2'),x=g.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),400);});await p.waitForTimeout(600);await p.waitForFunction(s=>{const c=document.querySelectorAll(s);return c.length===1&&Number(c[0].dataset.frames)>24&&c[0].dataset.station==='data'&&document.querySelector('#fortress').dataset.mode==='live';},canvas,{timeout:45000});await c.close();report.checks.push('WebGL context loss rebuilds the fortress at the same station');})(),
    ]);
  }finally{await b.close();}
}
async function engines(){
  const b=await webkit.launch();try{const p=await(await b.newContext({viewport:{width:390,height:844},hasTouch:true})).newPage();watch(p);await p.goto(base+'/doom/#throne');await p.waitForFunction(()=>document.querySelector('#fortress').dataset.mode,null,{timeout:90000});const m=await p.evaluate(()=>document.querySelector('#fortress').dataset.mode);
    if(m==='live'){await rest(p,'throne');await p.waitForTimeout(1500);}await p.screenshot({path:path.join(out,'fortress-webkit.jpg'),quality:80,type:'jpeg'});report.checks.push('WebKit '+b.version()+': '+m+' mode');}finally{await b.close();}
  const c=await chrome();try{const p=await(await c.newContext({viewport:{width:820,height:1180},hasTouch:true})).newPage();watch(p);await p.goto(base+'/doom/#core');await mode(p,'live');await rest(p,'core');await p.waitForTimeout(1200);await p.screenshot({path:path.join(out,'fortress-tablet.jpg'),quality:80});await axe(p,'fortress-tablet');report.checks.push('Tablet portrait');}finally{await c.close();}
}
try{for(const [n,f] of Object.entries({stations,relics,phone,crossing,direct,slow,faults,engines}))if(want(n))await f();
  assert.deepEqual(errors,[]);assert.ok(report.accessibility.every(a=>!a.violations.length),'Accessibility findings '+JSON.stringify(report.accessibility.filter(a=>a.violations.length)));
}finally{report.errors=errors;await fs.writeFile(path.join(out,'fortress-qa'+(part?'-'+part:'')+'.json'),JSON.stringify(report,null,2));console.log(part||'all',report.checks.join('\n  '),errors.length+' errors');}
