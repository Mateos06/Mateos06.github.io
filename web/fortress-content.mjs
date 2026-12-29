import { readFileSync } from 'node:fs';
import { esc, link, route } from './layout.mjs';
import { createTour } from './fortress-tour.mjs';
import { demos } from './fortress-demos.mjs';
// The universe is written as a normal document first. The 3D world reads the same records, so the two can never disagree.
const plan=JSON.parse(readFileSync(new URL('./fortress-plan.json',import.meta.url),'utf8'));
const cap=s=>s[0].toUpperCase()+s.slice(1),items=list=>'<ul>'+list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>',rows=list=>'<dl>'+list.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')+'</dl>';
export function universeRecords(d,doom,u){
  const order=u.chambers.flatMap(c=>c.exhibits),out={};
  for(const id of order){const x=u.exhibits[id],p=d.projects.find(q=>q.slug===id||q.id===id),papers=d.research.filter(r=>p?r.projectId===p.id:id==='agrosmart'&&r.ventureId).flatMap(r=>(r.links||[]).slice(0,1).map(([t,h])=>[t,h]));let links,team;
    if(p){links=[['Full case study',route(p)],['Repository',p.repositoryUrl],...(p.demoUrl?[[id==='white-lies'?'Research website':'Live project',p.demoUrl]]:[])];team=id==='doom'?doom.team.map(t=>`${t.name}, ${t.area.toLowerCase()}. ${t.work}`):p.teamContributions||[];}
    else if(id==='agrosmart'){const v=d.entrepreneurship.find(v=>v.id==='venture-agrosmart');links=[['Venture profile','/projects/agrosmart/'],['AgroSmart website',v.websiteUrl],['Prototype',v.prototypeUrl]];team=['A startup with co-founders. The paper lists every co-author.'];}
    else{const v=d.collaborations.find(v=>v.id==='collab-vroyt');links=[['Project record','/projects/vroyt/'],['Team announcement',d.sources[v.sources[0]].url]];team=['Team OFFSCRIPT: '+v.team];}
    const seen=new Set(links.map(l=>l[1]));out[id]={...x,id,role:p?.individualRole||null,links:[...links,...papers.filter(l=>!seen.has(l[1])&&!seen.add(l[1]))],team};}
  return out;
}
function record(x){
  return `<h3>What it is</h3><p>${esc(x.line)}</p><p>${esc(x.object)}</p><h3>How it works</h3>${items(x.architecture)}<h3>What I did</h3><p>${esc(x.contribution)}</p>${x.team.length?`<h3>${x.team.length>1?'Team':'Credit'}</h3>${items(x.team)}`:''}<h3>Results</h3><dl class="f-results">${x.results.map(([v,l])=>`<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl><p class="f-links">${x.links.map(([t,h])=>link(h,t+(/^https?:/.test(h)?' ↗':' →'))).join('')}</p>`;
}
function reading(id,data){const d=demos[id].start(data),r=demos[id].read(d,data);return `<p class="f-head">${esc(r.head)}</p><dl class="f-read">${r.rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${r.note?`<p class="f-small">${esc(r.note)}</p>`:''}`;}
export function fortress(d,doom,u,saved){
  const list=universeRecords(d,doom,u),tour=createTour(plan,u.chambers),marks=tour.U.map(x=>+(x/tour.total).toFixed(4)),data={...saved,doom:doom.run},chamber=id=>u.chambers.find(c=>c.exhibits.includes(id)),names=Object.fromEntries(Object.values(list).map(x=>[x.id,x.name])),
    short={hall:'Hall',throne:'Throne',...Object.fromEntries(u.chambers.map(c=>[c.id,cap(c.id)]))},
    index=u.chambers.map(c=>`<li><b>${esc(c.name)}</b>${c.exhibits.map(id=>`<a href="#${id}">${esc(names[id])}</a>`).join('')}</li>`).join(''),
    still=(id,i)=>`<img class="f-still" src="/media/fortress-${id}.webp" width="1600" height="900" alt="" loading="${i?'lazy':'eager'}">`,
    stop=t=>{const i=tour.index.get(t.id),x=list[t.id];return `<section class="f-stop" id="${t.id}" data-chamber="${t.chamber}" aria-labelledby="t-${t.id}">${still(t.id,i)}<div class="f-caption"><p class="f-kicker">${esc(chamber(t.id).name)}</p><h2 id="t-${t.id}">${esc(x.name)}</h2><p class="f-lead">${esc(x.line)}</p><div class="f-actions"><button class="f-open" data-details="${t.id}">How it was built</button><button class="f-try" data-try>${esc(x.demo.title)}</button></div></div>
      <div class="f-demo" data-demo="${t.id}"><h3>${esc(x.demo.title)}</h3><p class="f-small">${esc(x.demo.note)}</p><div class="f-live">${reading(t.id,data[t.id])}</div></div><div class="f-notes" id="notes-${t.id}">${record(x)}</div></section>`;};
  const about=`<p>${esc(u.lead)}</p><h3>Moving around</h3>${rows(u.controls.map(([k,v])=>[k,esc(v)]))}<h3>Credits</h3><ul class="f-docs">${doom.credits.map(([n,t,h])=>`<li>${link(h,n)}<span>${esc(t)}</span></li>`).join('')}</ul><p>${esc(u.disclaimer)} Figure licence: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>`;
  const stops=tour.stops.map(t=>t.kind==='hall'?`<section class="f-stop" id="hall" aria-labelledby="t-hall">${still('hall',0)}<div class="f-caption"><p class="f-kicker">Mateos Sharka · ${esc(u.kicker)}</p><h1 id="t-hall">${esc(u.title)}</h1><p class="f-lead">${esc(u.lead)}</p><div class="f-actions"><a class="f-open" href="#${tour.stops[1].id}">Begin the walk</a><button class="f-quiet" data-map>All projects</button></div></div><div class="f-notes" id="notes-hall">${about}</div></section>`
    :t.kind==='throne'?`<section class="f-stop" id="throne" aria-labelledby="t-throne">${still('throne',9)}<div class="f-caption"><p class="f-kicker">${esc(u.throne.name)}</p><h2 id="t-throne">${esc(u.throne.title)}</h2><p class="f-lead">${esc(u.throne.line)}</p><ul class="f-index">${index}</ul></div></section>`:stop(t)).join('');
  const ticks=[['hall','hall'],...u.chambers.map(c=>[c.id,c.exhibits[0]]),['throne','throne']];
  const json={chambers:u.chambers.map(({id,name,exhibits})=>({id,name,exhibits})),names,marks,stops:tour.stops.map(s=>({id:s.id,chamber:s.chamber||s.id})),titles:Object.fromEntries(Object.values(list).map(x=>[x.id,x.demo])),controls:u.controls,demos:data};
  return `<div id="fortress" class="fortress"><div class="f-view" id="f-view"></div><div class="f-shade" aria-hidden="true"></div>
  <div class="f-bar"><a class="f-return" href="/workshop/#work"><span aria-hidden="true">←</span> Return to the workshop</a><div class="f-tools" hidden><button id="f-sound" aria-pressed="false">Sound off</button><button id="f-still" aria-pressed="false">Still mode</button><button id="f-map" aria-haspopup="dialog">Map</button></div></div>
  <p class="f-status" role="status" aria-live="polite"></p><button class="f-skip" hidden>Read the projects instead</button>
  <div class="f-stops">${stops}</div>
  <aside class="f-console" id="f-console" aria-label="Interactive demonstration" hidden></aside>
  <nav class="f-rail" aria-label="Chambers"><button class="f-prev" aria-label="Previous stop">←</button><ol>${ticks.map(([c,id])=>`<li data-chamber="${c}" style="--at:${marks[tour.index.get(id)]}"><a href="#${id}">${esc(short[c])}</a></li>`).join('')}</ol><span class="f-fill" aria-hidden="true"></span><button class="f-next" aria-label="Next stop">→</button></nav>
  <aside class="f-panel" id="f-panel" role="dialog" aria-labelledby="f-panel-title" tabindex="-1" hidden><div class="f-panel-head"><h2 id="f-panel-title"></h2><button class="f-close" aria-label="Close">×</button></div><div class="f-panel-body" tabindex="0"></div></aside>
  <script type="application/json" id="fortress-data">${JSON.stringify(json).replaceAll('<','\\u003c')}</script></div>`;
}
