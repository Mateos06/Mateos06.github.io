// Browser checks for the workshop. QA_PART runs one independent slice, so slices can run side by side:
// walk, exhibits, laboratory, phone, engines, faults, conditions, throttle, live. Default: all but live.
// QA_PATIENCE multiplies every waiting time, for a computer that is saving power.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.QA_OUTPUT||path.join(os.tmpdir(),'workshop-journey-qa'),patience=Number(process.env.QA_PATIENCE)||1;
await fs.mkdir(out,{recursive:true});
const portfolio=JSON.parse(await fs.readFile('content/portfolio.json','utf8')),universe=JSON.parse(await fs.readFile('content/universe.json','utf8'));
const stops=['entrance','about','heart','arm','work','research','tei-snn-study','white-lies-study','brain-drain-study','tipping-point-study','oncologic-study','agrosmart-journal','recognition','jarvis','contact'];
const report={date:new Date().toISOString(),runs:[],accessibility:[],checks:[]},errors=[];
const part=process.env.QA_PART,want=n=>part?part===n:n!=='live';
const canvas='#world canvas',chrome=(o={})=>chromium.launch({channel:'chrome',args:['--use-angle=d3d11'],...o});
const data=p=>p.evaluate(s=>({...document.querySelector(s).dataset}),canvas);
const live=p=>p.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:45000*patience});
const whole=p=>p.waitForFunction(s=>document.querySelector(s)?.dataset.complete==='true',canvas,{timeout:60000*patience});
const rest=(p,id)=>p.waitForFunction(([s,id])=>{const d=document.querySelector(s)?.dataset;return d?.station===id&&d.travelling==='false'&&document.body.dataset.station===id;},[canvas,id],{timeout:25000*patience});
const visit=async(p,id)=>{await p.evaluate(id=>{location.hash=id;},id);await rest(p,id);};
const shot=(p,name)=>p.screenshot({path:path.join(out,name+'.jpg'),quality:80,type:'jpeg'});
async function audit(p,tag){await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  report.accessibility.push({tag,violations:await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(x=>x.target)]))});}
// Failures that a check causes on purpose are named in `expected`.
function watch(p,expected=/\/api\/jarvis/){p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!expected.test(m.location()?.url||'')&&!expected.test(m.text()))errors.push(m.text().slice(0,500));});p.on('response',r=>{if(r.status()>=400&&!expected.test(r.url()))errors.push(r.status()+' '+r.url());});}
async function open(b,to='/workshop/',o={},expected){const c=await b.newContext({viewport:{width:1440,height:900},...o}),p=await c.newPage();watch(p,expected);await p.goto(base+to,{waitUntil:'domcontentloaded'});return [p,c];}
const ndjson=(...rows)=>rows.map(x=>JSON.stringify(x)).join('\n')+'\n';

// The whole walk with the mouse wheel: one renderer, a camera that really travels, one caption at a time, and the same way back.
async function walk(){
  const b=await chrome();try{const t=Date.now(),[p]=await open(b);await live(p);const readyMs=Date.now()-t;await whole(p);
    const vitals=await p.evaluate(()=>new Promise(done=>{const v={lcp:null,cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())v.lcp=Math.round(e.startTime);}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)v.cls+=e.value;}).observe({type:'layout-shift',buffered:true});setTimeout(()=>done({...v,cls:+v.cls.toFixed(4)}),200);}));
    await p.evaluate(s=>{window.firstCanvas=document.querySelector(s);},canvas);const seen=[],cameras=new Set();
    await p.mouse.move(720,450);
    for(let n=0;n<600;n++){await p.mouse.wheel(0,130);await p.waitForTimeout(60);const s=await p.evaluate(s=>[document.body.dataset.station,document.querySelector(s).dataset.camera,document.querySelectorAll('.station:not([hidden])').length,scrollY+innerHeight>=document.documentElement.scrollHeight-2],canvas);assert.equal(s[2],1,'One caption at a time');cameras.add(s[1]);if(seen.at(-1)!==s[0])seen.push(s[0]);if(s[3])break;}
    await rest(p,'contact');if(seen.at(-1)!=='contact')seen.push('contact');await p.waitForFunction(()=>location.hash==='#contact',null,{timeout:4000*patience});assert.deepEqual(seen,stops,'Scrolling passes every stop in order');const path=[...cameras].map(c=>c.split(',').map(Number)),jump=Math.max(...path.slice(1).map((c,i)=>Math.hypot(...c.map((x,k)=>x-path[i][k]))));assert.ok(path.length>stops.length*2&&jump<6,`The camera walks between stops: ${path.length} positions, largest step ${jump.toFixed(1)} m`);
    const places=[];for(const id of stops){await visit(p,id);await p.waitForTimeout(1700);const d=await data(p);places.push([id,d.camera,d.zone,d.calls,d.triangles]);await shot(p,'workshop-'+id);}
    assert.equal(new Set(places.map(x=>x[1])).size,stops.length,'Every stop has its own viewpoint');assert.deepEqual([...new Set(places.map(x=>x[2]))],['hall','vault','lab']);
    // Backwards, by history, and through the directory.
    await p.goBack();await rest(p,'jarvis');await p.goBack();await rest(p,'recognition');await p.locator('#station-map').click();await p.locator('.station-directory a[href="#white-lies-study"]').click();await rest(p,'white-lies-study');assert.equal(await p.locator('#station-count').textContent(),'6 / 9');
    await visit(p,'about');const near=(a,b)=>Math.hypot(...a.split(',').map((x,i)=>x-b.split(',')[i]))<.25;assert.ok(near((await data(p)).camera,places[1][1]),'The way back ends at the same view');
    // Still mode, and rapid toggling, always end with one renderer in the state that the control shows.
    const m=p.locator('.motion-setting');for(let n=0;n<7;n++)await m.click({delay:0});assert.equal(await m.getAttribute('aria-pressed'),'true');assert.equal(await p.locator('body').getAttribute('data-world'),'still');await m.click();await live(p);assert.equal(await p.locator(canvas).count(),1);assert.equal(await p.evaluate(s=>document.querySelector(s)===window.firstCanvas,canvas),true);
    const s=p.locator('.sound-setting');assert.equal(await s.getAttribute('aria-pressed'),'false');for(const v of ['Sound on','Sound off']){await s.click();await p.waitForFunction(v=>document.querySelector('.sound-setting').textContent===v,v);}
    const fps=[];for(const id of ['entrance','heart','tei-snn-study']){await visit(p,id);await p.waitForTimeout(600);fps.push([id,await p.evaluate(async()=>{let n=0;const t=performance.now();await new Promise(d=>{const f=s=>{n++;s-t<1500?requestAnimationFrame(f):d();};requestAnimationFrame(f);});return +(1000*n/(performance.now()-t)).toFixed(1);}),(await data(p)).level]);}
    await visit(p,'entrance');await audit(p,'workshop');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.encodedBodySize||0),0));report.runs.push({tag:'workshop-1440',positions:path.length,largestStep:+jump.toFixed(2),readyMs,...vitals,bytes,fps,places});report.checks.push('Fifteen stops by wheel, address, history and directory; still mode and sound');
  }finally{await b.close();}
}
// Every machine answers, by its button and by touching it.
async function exhibits(){
  const b=await chrome();try{const [p]=await open(b,'/workshop/#about');await live(p);await whole(p);await rest(p,'about');const reach=(k,test)=>p.waitForFunction(([s,k,t])=>{const v=Number(document.querySelector(s).dataset[k]);return t>0?v>t:v<-t;},[canvas,k,test],{timeout:9000*patience}),act=n=>p.locator(`[data-action=${n}]`);
    await act('visor').click();assert.equal(await act('visor').getAttribute('aria-pressed'),'true');await reach('visor',.9);await shot(p,'workshop-visor');await act('visor').click();await reach('visor',-.1);
    await act('identity').click();assert.match(await p.locator('#notes').innerText(),/Professional timeline[\s\S]*Ashwani-Tyagi/);await p.keyboard.press('Escape');
    await visit(p,'heart');await act('charge').click();await reach('power',.5);await shot(p,'workshop-charge');await act('separate').click();await reach('apart',.9);await p.waitForTimeout(500);await shot(p,'workshop-rings');await act('separate').click();await reach('apart',-.1);
    await visit(p,'arm');for(const t of ['handle','inspect']){await p.locator(`[data-task=${t}]`).click();await p.waitForFunction(([s,t])=>document.querySelector(s).dataset.task===t,[canvas,t]);await p.waitForFunction(s=>!document.querySelector(s).dataset.task,canvas,{timeout:20000*patience});}
    await visit(p,'work');await p.waitForTimeout(900);assert.equal(await p.locator('.enter-doom').isVisible(),true);await act('projects').click();const list=await p.locator('#notes a[href^="/doom/#"]').evaluateAll(a=>a.map(x=>x.getAttribute('href').slice(7)));assert.deepEqual(list.sort(),universe.chambers.flatMap(c=>c.exhibits).sort(),'The list names every exhibit');await audit(p,'workshop-projects');await p.locator('.sheet-close').click();
    await visit(p,'recognition');await act('awards').click();const awards=await p.locator('#notes').innerText();assert.match(awards,/KrestonFlow, the role-based CRM developed for KrestonAlbania/);assert.ok(!/D\.O\.O\.M/.test(awards),'No award is tied to D.O.O.M.');await p.locator('.sheet-close').click();
    // A click on something across the room walks there; dragging turns the mask or the view.
    await visit(p,'entrance');const from=(await data(p)).camera;await p.mouse.move(900,300);await p.mouse.down();await p.mouse.move(700,300,{steps:8});await p.mouse.up();await p.waitForTimeout(500);await shot(p,'workshop-look');assert.equal(await p.evaluate(()=>document.body.dataset.station),'entrance');assert.ok(from);
    // JARVIS: a mocked stream, then an outage that must fall back to the offline record search.
    await visit(p,'jarvis');await p.route('**/jarvis-config.json',r=>r.fulfill({json:{endpoint:base+'/api/jarvis'}}));await p.route('**/api/jarvis',r=>r.fulfill({status:200,contentType:'application/x-ndjson',body:ndjson({type:'passage',text:'Fixture passage about D.O.O.M.',title:'D.O.O.M.',path:'/projects/doom/'},{type:'done'})}));
    await act('ask').click();await p.waitForFunction(()=>/Answers include/.test(document.querySelector('#jarvis-status').textContent));await p.locator('#question').fill('What did Mateos build in D.O.O.M.?');await p.locator('#question').press('Enter');await p.waitForFunction(()=>document.querySelector('#guide').dataset.state==='SUCCESS');assert.match(await p.locator('#transcript').innerText(),/Fixture passage/);assert.equal(await p.locator('#transcript a[href="/projects/doom/"]').count(),1);
    await p.unroute('**/api/jarvis');await p.route('**/api/jarvis',r=>r.fulfill({status:503}));await p.locator('#question').fill('Which award did the KrestonAlbania CRM receive?');await p.locator('#question').press('Enter');await p.waitForFunction(()=>/offline search/i.test(document.querySelector('#transcript').innerText)&&document.querySelector('#guide').dataset.state==='SUCCESS');assert.match(await p.locator('#transcript').innerText(),/CIT Tech Trek/);await audit(p,'workshop-jarvis');
    report.checks.push('Visor, reactor charge, rings, arm tasks, project list, awards and JARVIS (answer and outage)');
  }finally{await b.close();}
}
// Seven studies, each with an instrument that changes its reading and a full record.
async function laboratory(){
  const b=await chrome();try{const [p]=await open(b,'/workshop/#research');await live(p);await whole(p);const papers=portfolio.research.filter(r=>r.publicationApproval==='approved');assert.equal(papers.length,7);
    for(const id of stops.slice(5,12)){await visit(p,id);const box=p.locator(`#${id} .lab-console`),head=()=>box.innerText();const before=await head(),control=box.locator('button:not([aria-pressed="true"]),input,select').first(),kind=await control.evaluate(e=>e.tagName);
      if(kind==='BUTTON')await control.click();else if(kind==='SELECT')await control.selectOption({index:1});else{await control.focus();const [v,max]=await control.evaluate(e=>[e.value,e.max]);for(let n=0;n<2;n++)await p.keyboard.press(v===max?'ArrowLeft':'ArrowRight');}
      await p.waitForTimeout(250);assert.notEqual(await head(),before,id+' instrument responds');
      const study=await p.locator(`#${id} [data-action=study]`).getAttribute('data-study'),r=papers.find(r=>r.id===study);await p.locator(`#${id} [data-action=study]`).click();const text=(await p.locator('#notes').innerText()).replace(/\s+/g,' ');
      for(const need of [r.title,r.publicationStatus,r.abstract,r.contribution,r.findings[0]])assert.ok(text.includes(need.replace(/\s+/g,' ')),`${id} record shows: ${need.slice(0,50)}`);for(const need of ['Abstract','Method','Findings','My contribution'])assert.ok(text.includes(need));assert.equal(/\b10\.\d{4,}\//.test(text),Boolean(r.doi),id+' shows a DOI only when the record holds one');assert.deepEqual(await p.locator('#notes a[href*="doi.org"]').evaluateAll(a=>a.map(e=>e.href)),r.links.map(l=>l[1]).filter(l=>l.includes('doi.org')),id+' links only the DOIs in its record');
      if(id==='research')await audit(p,'workshop-study');await p.keyboard.press('Escape');}
    report.checks.push('Seven studies: instruments respond, records complete, no invented DOI');
  }finally{await b.close();}
}
async function phone(){
  const b=await chrome();try{const t=Date.now(),[p]=await open(b,'/workshop/',{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});await live(p);const readyMs=Date.now()-t;await whole(p);
    for(const id of stops){await visit(p,id);await p.waitForTimeout(1300);await shot(p,'workshop-phone-'+id);const box=await p.locator('#'+id).boundingBox();assert.ok(box.x>=0&&box.x+box.width<=391&&box.y>40&&box.y+box.height<=845,id+' copy fits: '+JSON.stringify(box));
      const small=await p.locator(`#${id} a:visible,#${id} button:visible`).evaluateAll(n=>n.map(e=>[e.textContent.trim().slice(0,24),e.getBoundingClientRect().height]).filter(x=>x[1]<40));assert.deepEqual(small,[],id+' touch targets');}
    await visit(p,'about');await p.locator('[data-action=visor]').tap();await p.waitForFunction(s=>Number(document.querySelector(s).dataset.visor)>.9,canvas,{timeout:9000*patience});await audit(p,'workshop-phone');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+(r.encodedBodySize||0),0));report.runs.push({tag:'workshop-390',readyMs,bytes,...await data(p)});report.checks.push('Phone: fifteen stops fit, touch targets, visor by tap');
  }finally{await b.close();}
}
async function engines(){
  const w=await webkit.launch();try{const c=await w.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await c.newPage();watch(p);await p.goto(base+'/workshop/#about');await p.waitForFunction(()=>['live','unavailable'].includes(document.body.dataset.world),null,{timeout:90000*patience});const mode=await p.evaluate(()=>document.body.dataset.world);if(mode==='live')await rest(p,'about');await p.waitForTimeout(1500);await shot(p,'workshop-webkit');report.checks.push('WebKit '+w.version()+': '+mode);}finally{await w.close();}
  const b=await chrome();try{const [p]=await open(b,'/workshop/#work',{viewport:{width:820,height:1180},hasTouch:true});await live(p);await whole(p);await rest(p,'work');await p.waitForTimeout(1500);await shot(p,'workshop-tablet');await audit(p,'workshop-tablet');report.checks.push('Tablet portrait');}finally{await b.close();}
}
async function faults(){
  const b=await chrome();try{
    { const [p,c]=await open(b,'/workshop/#heart',{reducedMotion:'reduce'});await p.waitForSelector('body[data-world=still]');assert.equal(await p.locator(canvas).count(),0,'Reduced motion starts no 3D');assert.equal(await p.locator('#heart').isVisible(),true);await p.locator('[data-action=charge]').click();assert.match(await p.locator('#notes').innerText(),/From question to prototype/);await p.locator('.sheet-close').click();await shot(p,'workshop-still');await p.locator('.motion-setting').click();await live(p);await c.close();report.checks.push('Reduced motion starts still, with an explicit way in'); }
    { const c=await b.newContext(),p=await c.newPage();watch(p,/WebGL/);await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:get.call(this,t,...a);};});await p.goto(base+'/workshop/#tei-snn-study');await p.waitForSelector('body[data-world=unavailable]',{timeout:20000*patience});const box=p.locator('#tei-snn-study .lab-console');assert.equal(await box.isVisible(),true);await p.locator('#tei-snn-study [data-action=study]').click();assert.match(await p.locator('#notes').innerText(),/Abstract/);await p.locator('.sheet-close').click();await shot(p,'workshop-no-webgl');for(const d of ['/portfolio/','/background/','/research/',...portfolio.projects.filter(x=>x.publicationApproval==='approved').map(x=>'/projects/'+x.slug+'/'),'/projects/agrosmart/','/projects/vroyt/'])assert.equal((await p.goto(base+d)).status(),200,d);await c.close();report.checks.push('WebGL unavailable: instruments and records still work'); }
    { const [p,c]=await open(b,'/workshop/',{javaScriptEnabled:false});for(const r of portfolio.research.filter(r=>r.publicationApproval==='approved'))assert.ok((await p.content()).includes(r.summary.slice(0,40).replaceAll('&','&amp;').replaceAll("'",'&#39;'))||(await p.locator('body').innerText()).includes(r.summary.slice(0,40)),r.id);assert.equal(await p.locator('.enter-doom').getAttribute('href'),'/doom/');await shot(p,'workshop-no-script');await c.close();report.checks.push('Readable without JavaScript'); }
    { const [p,c]=await open(b,'/workshop/#jarvis',{},/jarvis/);await p.route('**/jarvis-config.json',r=>r.fulfill({json:{endpoint:''}}));await p.locator('.guide-launch').click();await p.waitForFunction(()=>/searching published/i.test(document.querySelector('#jarvis-status').textContent));await p.locator('#question').fill('What is TEI-SNN?');await p.locator('#question').press('Enter');await p.waitForFunction(()=>document.querySelector('#guide').dataset.state==='SUCCESS');assert.match(await p.locator('#transcript').innerText(),/spiking/i);await c.close();report.checks.push('JARVIS offline record search without an endpoint'); }
    { const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();watch(p,/robotic-arm/);await p.route(/robotic-arm.*\.glb$/,r=>r.abort());await p.goto(base+'/workshop/#arm');await live(p);await p.waitForFunction(()=>/could not load/.test(document.querySelector('.scene-message').textContent),null,{timeout:45000*patience});await p.locator('[data-action=capabilities]').click();assert.match(await p.locator('#notes').innerText(),/Engineering notes/);assert.equal(await p.locator('body').getAttribute('data-world'),'live');await c.close();report.checks.push('A missing machine is isolated from the live walk'); }
    { const [p,c]=await open(b,'/workshop/#heart');await live(p);await whole(p);await p.evaluate(s=>{const g=document.querySelector(s).getContext('webgl2'),x=g.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),400);},canvas);await p.waitForTimeout(700);await p.waitForFunction(s=>{const c=document.querySelectorAll(s);return c.length===1&&document.body.dataset.world==='live'&&Number(c[0].dataset.frames)>24&&c[0].dataset.station==='heart';},canvas,{timeout:45000*patience});await c.close();report.checks.push('WebGL context loss rebuilds the workshop at the same stop'); }
  }finally{await b.close();}
}
async function conditions(){
  const b=await chrome();try{
    // About 1.6 Mbps with 300 ms latency: copy and records work before the 3D arrives, and the 3D still arrives.
    const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await c.newPage();watch(p);const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:200000,uploadThroughput:90000});
    const t=Date.now();await p.goto(base+'/workshop/#about',{waitUntil:'domcontentloaded',timeout:60000});await p.locator('#about h2').waitFor({state:'visible'});const usable=Date.now()-t;await p.locator('[data-action=identity]').click();assert.match(await p.locator('#notes').innerText(),/Professional timeline/);await p.locator('.sheet-close').click();await p.waitForFunction(()=>document.body.dataset.world==='live',null,{timeout:180000*patience});report.checks.push(`Slow network: readable in ${usable} ms, live 3D in ${Date.now()-t} ms`);await c.close();
    const [q,d]=await open(b);await q.locator('.motion-setting').click();await q.locator('.motion-setting').click();await live(q);assert.equal(await q.locator(canvas).count(),1);await d.close();report.checks.push('Still mode toggled while the 3D is starting');
  }finally{await b.close();}
}
async function throttle(){
  const b=await chrome();try{const [p,c]=await open(b,'/workshop/#heart');await live(p);await whole(p);await p.waitForTimeout(5000);const level=async()=>{const d=await data(p);return Number(d.level)*10-Number(d.dpr);},full=await level(),cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:40});const t=Date.now();let now=full;while(Date.now()-t<60000*patience&&now<=full){await p.waitForTimeout(500);now=await level();}assert.ok(now>full,'Quality steps down under load');report.checks.push(`Adaptive quality stepped down in ${Date.now()-t} ms under 40x CPU throttling`);}finally{await b.close();}
}
// Optional: a real conversation with the deployed Worker. The local build is served under the production origin so CORS matches.
async function conversation(){
  const b=await chrome();try{const c=await b.newContext({viewport:{width:1440,height:900}}),j=await c.newPage();watch(j);await c.route('https://mateossharka.me/**',async r=>{const u=new URL(r.request().url()),res=await fetch(base+u.pathname+u.search);r.fulfill({status:res.status,headers:{'content-type':res.headers.get('content-type')||'text/html'},body:Buffer.from(await res.arrayBuffer())});});
    await j.goto('https://mateossharka.me/workshop/#jarvis');await j.locator('.guide-launch').click();await j.waitForFunction(()=>/Answers include/.test(document.querySelector('#jarvis-status').textContent),null,{timeout:20000});const turns=[];
    for(const question of ['What is AgroSmart?','What did he contribute to it?']){const before=await j.locator('#transcript article').count();await j.locator('#question').fill(question);await j.locator('#question').press('Enter');await j.waitForFunction(n=>{const s=document.querySelector('#guide').dataset.state;return document.querySelectorAll('#transcript article').length>n+1&&(s==='SUCCESS'||s==='ERROR');},before,{timeout:70000});const reply=j.locator('#transcript article').last();turns.push({question,answer:await reply.innerText(),sources:await reply.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))});}
    assert.ok(!/offline search/i.test(turns[0].answer),'Live JARVIS answered');report.liveJarvis=turns;report.checks.push('Real JARVIS conversation through the deployed Worker');
  }finally{await b.close();}
}
try{for(const [n,f] of Object.entries({walk,exhibits,laboratory,phone,engines,faults,conditions,throttle,live:conversation}))if(want(n)||n==='live'&&process.env.QA_LIVE_JARVIS)await f();
  assert.deepEqual(errors,[]);assert.ok(report.accessibility.every(a=>!a.violations.length),'Accessibility findings '+JSON.stringify(report.accessibility.filter(a=>a.violations.length)));
}finally{report.errors=errors;await fs.writeFile(path.join(out,'workshop-qa'+(part?'-'+part:'')+'.json'),JSON.stringify(report,null,2));console.log(part||'all',report.checks.join('\n  '),errors.length+' errors');}
