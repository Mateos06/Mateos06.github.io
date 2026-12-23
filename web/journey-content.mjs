import { esc, link, route, safeRows, archive, work } from './layout.mjs';
import { background, project } from './details.mjs';
// [id, label, scroll progress where the station begins, progress the directory lands on, place in the 3D room if not its index].
// The camera rail in world.mjs is authored against these physical stations.
export const stations = [
  ['entrance','Entrance',0,0],['about','Identity',.10,.16],['heart','Purpose',.25,.316],
  ['arm','Capabilities',.40,.466],['work','Projects',.55,.562],['research','Research',.75,.795],
  ['recognition','Recognition',.82,.852,8],['jarvis','JARVIS',.87,.918,6],['contact','Contact',.955,1,7],
];
export function galleryRecords(d) {
  const projects=safeRows(d.projects);
  return d.home.galleryOrder.map(slug=>{
    const p=projects.find(x=>x.slug===slug);
    if(p) return {slug,name:p.title.split(' — ')[0],summary:p.summary,role:p.individualRole,method:p.methodology?.[0]||p.architecture?.[0],result:p.metrics?.[0]?.display,limitation:p.limitations[0],status:p.status};
    if(slug==='agrosmart'){
      const v=safeRows(d.entrepreneurship)[0];
      return {slug,name:v.title,summary:v.details[0],role:'Co-founder & AI Developer',method:v.summary,result:v.details.at(-1).replace('Supplied recognition: ',''),limitation:v.details[1]};
    }
    const v=safeRows(d.collaborations)[0];
    return {slug,name:v.title,summary:v.summary,role:v.individualRole,method:v.team,result:v.recognition,limitation:'The public record establishes a team prototype and competition result. Individual feature ownership is undocumented.'};
  });
}
// "Iron Man Helmet" by Ashwani-Tyagi (CC BY-NC 4.0), reworked. The identity sheet carries the required attribution.
const helmet={name:'Workshop helmet',desktop:'/assets/models/mechanical-helmet/helmet.glb',mobile:'/assets/models/mechanical-helmet/helmet-mobile.glb',scale:1.72,turn:.33,rest:0,glow:1.15};
function metric(p,id){return p.metrics.find(m=>m.id===id);}
// Everything app.mjs and world.mjs need at runtime, derived from content/portfolio.json.
export function journeyConfig(d){
  const records=galleryRecords(d),white=d.projects.find(p=>p.slug==='white-lies'),tei=d.projects.find(p=>p.slug==='tei-snn');
  const score=metric(white,'white-score'),sample=metric(white,'analyzed-games');
  return {
    helmet,
    stations:stations.map(([id,name,start,landing,place],i)=>({id,name,start,landing,place:place??i})),
    panels:roomPanels(d),
    awards:safeRows(d.achievements).map(x=>({title:x.title})),
    gallery:{start:.55,end:.75,slugs:records.map(x=>x.slug),titles:records.map(x=>x.name)},
    research:{
      tei:{label:tei.benchmark.label,unit:tei.benchmark.unit,scope:tei.benchmark.scope,horizons:tei.benchmark.horizons,models:tei.benchmark.models},
      white:{label:score.label,value:score.value,display:score.display,interval:score.confidenceInterval,level:score.confidenceLevel,sample:sample.display,sampleContext:sample.context}
    }
  };
}
const posters=['/assets/environments/workshop/backgrounds/entrance.webp','/assets/models/mechanical-helmet/helmet.webp','/media/aurel.webp','/assets/models/robotic-arm/thumb-hero.webp','/assets/environments/workshop/backgrounds/invention-gallery.webp','/assets/environments/workshop/backgrounds/research.webp','/assets/environments/workshop/backgrounds/workshop-cinematic.webp','/assets/models/intelligence-assistant/thumb-hero.webp','/assets/environments/workshop/backgrounds/workshop-cinematic.webp'];
const action=(name,text)=>`<button type="button" data-action="${name}">${text} <span aria-hidden="true">↗</span></button>`;
const stationLink=(id,text)=>`<a href="#${id}">${text} <span aria-hidden="true">↓</span></a>`;
// Text for the in-room glass panels, keyed by place in the 3D room.
function roomPanels(d){
  const year=v=>v?.slice(0,4),split=t=>t.split(' — ');
  return {
    1:{title:'Education',rows:safeRows(d.education).map(x=>[split(x.title)[0],[split(x.title)[1],x.status==='In progress'?'since '+year(x.startDate):year(x.startDate)+' to '+year(x.endDate)].filter(Boolean).join(', ')])},
    2:{title:'Current work',rows:safeRows(d.currentWork).map(x=>[x.title,''])},
    3:{title:'Capabilities',rows:safeRows(d.skills).slice(0,4).map(x=>[x.title,x.items.map(i=>i.name).reduce((t,n)=>(t+', '+n).length<42?t+', '+n:t)])}
  };
}
export function journey(d){
  const records=galleryRecords(d);
  const panels=[
    ['Private engineering laboratory','Mateos <em>Sharka.</em>','Artificial intelligence · Machine learning · Research',stationLink('about','Enter the workshop')],
    ['Helmet / faceplate assembly','Behind the <em>mask.</em>','I study AI in Tirana, build machine learning systems and mentor robotics teams.',action('identity','Professional timeline')+action('visor','Lift visor')],
    ['Aurel / inference engine','What drives <em>me.</em>','I want to turn questions into experiments people can reproduce, and prototypes into tools people can use.',action('purpose','My practice')+action('explode','Separate rings')],
    ['Kestrel / precision manipulator','Learning by <em>building.</em>','From baseline comparisons to working interfaces, each system needs a test it can pass.',action('capabilities','Engineering notes')+action('cycle','Run workcell')],
    ['Invention gallery','Selected <em>work.</em>','',`<div class="chamber-controls"><button data-gallery="-1" aria-label="Previous project">←</button><button data-action="project" class="inspect-case">Inspect project ↗</button><button data-gallery="1" aria-label="Next project">→</button></div><a class="enter-doom" href="/doom/">Enter the D.O.O.M. fortress <span aria-hidden="true">↗</span></a>`],
    ['Research laboratory','On the <em>evidence.</em>','Explore the historical FX benchmark and the first-move study in chess.',action('research','Explore findings')],
    ['Recognition cabinet','Put to the <em>test.</em>','Hackathons, startup competitions and scholarships, each with the project and team behind it.',action('awards','Read the plates')],
    ['Intelligence assistant','Meet <em>JARVIS.</em>','Ask about my work, trace a result to its source or find a project that fits your interests.',action('ask','Talk to JARVIS')],
    ['Tirana, Albania','What comes <em>next?</em>','I’m open to AI and machine learning roles, applied research and collaboration.',link('mailto:'+d.contact.email,'Email Mateos ↗')+link('/media/mateos-sharka-portfolio-cv.pdf','Download CV ↓')+link(d.contact.github,'GitHub ↗')+link(d.contact.linkedin,'LinkedIn ↗')]
  ];
  return `<div id="journey"><div class="world-stage" id="world"><div class="world-poster"></div><div class="world-scrim"></div><button id="spatial-pin" hidden aria-label="Inspect focused exhibit">＋</button></div><section class="journey-ui" aria-label="Workshop journey">${panels.map(([k,title,copy,actions],i)=>`<section class="station" id="${stations[i][0]}" aria-labelledby="heading-${i}" data-poster="${posters[i]}"><div class="station-kicker"><i></i>${k}</div><${i?'h2':'h1'} id="heading-${i}">${title}</${i?'h2':'h1'}>${i===4?' <p id="project-line">'+esc(records[0].name)+'</p>':'<p>'+esc(copy)+'</p>'}<div class="station-actions">${actions}</div></section>`).join('')}</section><div class="route-controls"><button id="station-map" aria-label="Open station directory"><span class="map-symbol" aria-hidden="true">☷</span><span id="station-count">01 / ${String(stations.length).padStart(2,'0')}</span></button><nav aria-label="Journey stations">${stations.map(([id,label],i)=>`<a href="#${id}"><i></i><span>${label}</span></a>`).join('')}</nav><span class="travel-hint" id="travel-hint">Scroll to travel ↓</span></div><div class="journey-progress"></div><div class="world-tools"><button class="motion-setting" aria-pressed="false">Still mode</button><button class="sound-setting" aria-pressed="false">Sound off</button><a href="/portfolio/">Portfolio index ↗</a></div><div class="scene-message" role="status"></div></div>
  <dialog class="sheet" id="notes" aria-labelledby="sheet-title"><div class="sheet-header"><span>Workshop records</span><button class="sheet-close" aria-label="Close record">×</button></div><div class="sheet-content"></div></dialog>
  <template id="sheet-directory"><h2 id="sheet-title">Station directory</h2><div class="station-directory">${stations.map(([id,name],i)=>link('#'+id,'0'+(i+1)+'　'+name+' ↗')).join('')}${link('/doom/','The D.O.O.M. fortress ↗')}</div></template>
  <template id="sheet-identity"><h2 id="sheet-title">Professional timeline</h2><p>${esc(d.biography.medium)}</p>${safeRows(d.timeline).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(x=>`<section><small>${esc(x.date)}</small><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></section>`).join('')}${link('/background/','Education, experience and CV ↗')}<p><small>Helmet model: “Iron Man Helmet” by Ashwani-Tyagi, modified, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. <a href="https://sketchfab.com/3d-models/iron-man-helmet-4cb973027cfb430d8d815531dfad65fd">Source ↗</a></small></p></template>
  <template id="sheet-purpose"><h2 id="sheet-title">From question to prototype</h2><p>My work moves between research, engineering and teaching. In White Lies I helped turn a statistical question into a reproducible analysis. At RoboTech I help students take their own prototypes through technical milestones.</p><h3>Entrepreneurship</h3><p>${esc(d.entrepreneurship[0].summary)}</p><h3>Next questions</h3><p>${esc(d.profile.availability)}</p>${link('/projects/agrosmart/','AgroSmart venture profile ↗')}</template>
  <template id="sheet-capabilities"><h2 id="sheet-title">Engineering notes</h2>${[['Baseline and candidate','doom','Compare supervised and clustering models through shared contracts and reproducible experiments.'],['Spiking networks','tei-snn','Test event encoding against statistical and same-input neural controls.'],['Sampling and inference','white-lies','Trace a weighted estimate through validation, uncertainty and sensitivity checks.'],['AI application engineering','graft','Connect an evidence-based onboarding interface to the team platform.'],['Data and language','uniassist','Prepare an English-language university corpus for retrieval and NLP experiments.']].map(([n,s,t])=>`<section><h3>${n}</h3><p>${t}</p>${link('/projects/'+s+'/', 'View the implementation ↗')}</section>`).join('')}</template>
  <template id="sheet-awards"><h2 id="sheet-title">Recognition</h2>${safeRows(d.achievements).map(x=>`<section>${x.date?`<small>${esc(x.date.replace('/',' to '))}</small>`:''}<h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></section>`).join('')}${link('/portfolio/#archive','Archive ↗')}</template>
  <template id="sheet-research"><h2 id="sheet-title">Research instruments</h2><label for="experiment">Experiment</label><select id="experiment">${d.projects.find(p=>p.slug==='tei-snn').benchmark.horizons.map(h=>`<option value="${h.id}">TEI-SNN · ${esc(h.label.toLowerCase())}</option>`).join('')}<option value="white">White Lies · expected score</option></select><div id="experiment-result" aria-live="polite"></div></template>
  ${records.map(x=>{const p=d.projects.find(q=>q.slug===x.slug);return `<template id="sheet-project-${x.slug}"><h2 id="sheet-title">${esc(x.name)}</h2><p>${esc(x.summary)}</p>${[['Contribution',x.role],['Approach',x.method],['Architecture',p?.architecture?.[0]],['Tools',p?.technologies?.join(' · ')],['Project result',p?.metrics?.[0]?p.metrics[0].label+' · '+p.metrics[0].display+'. '+p.metrics[0].context:x.result],['Status',x.status],['Limitations',x.limitation]].filter(a=>a[1]).map(([k,v])=>`<h3>${k}</h3><p>${esc(v)}</p>`).join('')}${x.slug==='doom'?'<p>'+link('/doom/','Enter the fortress ↗')+'</p>':''}${link('/projects/'+x.slug+'/','Full case study and sources ↗')}</template>`}).join('')}
  <script type="application/json" id="journey-config">${JSON.stringify(journeyConfig(d)).replaceAll('<','\\u003c')}</script>`;
}
export function indexPage(d){return work(d)+archive(d);}
