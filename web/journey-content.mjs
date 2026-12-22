import { esc, link, route, safeRows, archive, work } from './layout.mjs';
import { background, project } from './details.mjs';
export const stations = [
  ['entrance','Entrance',0],['about','Identity',.10],['heart','Purpose',.25],
  ['arm','Capabilities',.40],['work','Projects',.55],['research','Research',.75],
  ['jarvis','JARVIS',.85],['contact','Contact',.95],
];
export const galleryOrder = ['agrosmart','doom','tei-snn','white-lies','vroyt','graft','energyshield','kantora'];
export function galleryRecords(d) {
  const projects=safeRows(d.projects);
  return galleryOrder.map(slug=>{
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
const posters=['/assets/environments/workshop/backgrounds/entrance.webp','/assets/models/mechanical-helmet/vesper.webp','/media/aurel.webp','/assets/models/robotic-arm/thumb-hero.webp','/assets/environments/workshop/backgrounds/invention-gallery.webp','/assets/environments/workshop/backgrounds/research.webp','/assets/models/intelligence-assistant/thumb-hero.webp','/assets/environments/workshop/backgrounds/workshop-cinematic.webp'];
const action=(name,text)=>`<button type="button" data-action="${name}">${text} <span aria-hidden="true">↗</span></button>`;
const stationLink=(id,text)=>`<a href="#${id}">${text} <span aria-hidden="true">↓</span></a>`;
export function journey(d){
  const records=galleryRecords(d);
  const panels=[
    ['Private engineering laboratory','Mateos <em>Sharka.</em>','Artificial intelligence · Machine learning · Research',stationLink('about','Enter the workshop')],
    ['Vesper / optical assembly','Behind the <em>mask.</em>','I study AI in Tirana, build machine learning systems and mentor robotics teams.',action('identity','Professional timeline')+action('visor','Lift visor')],
    ['Aurel / inference engine','What drives <em>me.</em>','I want to turn questions into experiments people can reproduce, and prototypes into tools people can use.',action('purpose','My practice')+action('explode','Separate rings')],
    ['Kestrel / precision manipulator','Learning by <em>building.</em>','From baseline comparisons to working interfaces, each system needs a test it can pass.',action('capabilities','Engineering notes')+action('cycle','Run workcell')],
    ['Invention gallery','Selected <em>work.</em>','',`<div class="chamber-controls"><button data-gallery="-1" aria-label="Previous project">←</button><button data-action="project" class="inspect-case">Inspect project ↗</button><button data-gallery="1" aria-label="Next project">→</button></div>`],
    ['Research laboratory','On the <em>evidence.</em>','Explore the historical FX benchmark and the first-move study in chess.',action('research','Explore findings')],
    ['Intelligence assistant','Meet <em>JARVIS.</em>','Ask about my work, trace a result to its source or find a project that fits your interests.',action('ask','Talk to JARVIS')],
    ['Tirana, Albania','What comes <em>next?</em>','I’m open to AI and machine learning roles, applied research and collaboration.',link('mailto:'+d.contact.email,'Email Mateos ↗')+link('/media/mateos-sharka-portfolio-cv.pdf','Download CV ↓')+link(d.contact.github,'GitHub ↗')+link(d.contact.linkedin,'LinkedIn ↗')]
  ];
  return `<div id="journey"><div class="world-stage" id="world"><div class="world-poster"></div><div class="world-scrim"></div><button id="spatial-pin" hidden aria-label="Inspect focused exhibit">＋</button></div><section class="journey-ui" aria-label="Workshop journey">${panels.map(([k,title,copy,actions],i)=>`<section class="station" id="${stations[i][0]}" aria-labelledby="heading-${i}" data-poster="${posters[i]}"><div class="station-kicker"><i></i>${k}</div><${i?'h2':'h1'} id="heading-${i}">${title}</${i?'h2':'h1'}>${i===4?' <p id="project-line">'+esc(records[0].name)+'</p>':'<p>'+esc(copy)+'</p>'}<div class="station-actions">${actions}</div></section>`).join('')}</section><div class="route-controls"><button id="station-map" aria-label="Open station directory"><span class="map-symbol" aria-hidden="true">☷</span><span id="station-count">01 / 08</span></button><nav aria-label="Journey stations">${stations.map(([id,label],i)=>`<a href="#${id}"><i></i><span>${label}</span></a>`).join('')}</nav><span class="travel-hint" id="travel-hint">Scroll to travel ↓</span></div><div class="journey-progress"></div><div class="world-tools"><button class="motion-setting" aria-pressed="false">Still mode</button><a href="/portfolio/">Portfolio index ↗</a></div><div class="scene-message" role="status"></div></div>
  <dialog class="sheet" id="notes" aria-labelledby="sheet-title"><div class="sheet-header"><span>Workshop records</span><button class="sheet-close" aria-label="Close record">×</button></div><div class="sheet-content"></div></dialog>
  <template id="sheet-directory"><h2 id="sheet-title">Station directory</h2><div class="station-directory">${stations.map(([id,name],i)=>link('#'+id,'0'+(i+1)+'　'+name+' ↗')).join('')}</div></template>
  <template id="sheet-identity"><h2 id="sheet-title">Professional timeline</h2><p>${esc(d.biography.medium)}</p>${safeRows(d.timeline).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(x=>`<section><small>${esc(x.date)}</small><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></section>`).join('')}${link('/background/','Education, experience and CV ↗')}</template>
  <template id="sheet-purpose"><h2 id="sheet-title">From question to prototype</h2><p>My work moves between research, engineering and teaching. In White Lies I helped turn a statistical question into a reproducible analysis. At RoboTech I help students take their own prototypes through technical milestones.</p><h3>Entrepreneurship</h3><p>${esc(d.entrepreneurship[0].summary)}</p><h3>Next questions</h3><p>${esc(d.profile.availability)}</p>${link('/projects/agrosmart/','AgroSmart venture profile ↗')}</template>
  <template id="sheet-capabilities"><h2 id="sheet-title">Engineering notes</h2>${[['Baseline and candidate','doom','Compare supervised and clustering models through shared contracts and reproducible experiments.'],['Spiking networks','tei-snn','Test event encoding against statistical and same-input neural controls.'],['Sampling and inference','white-lies','Trace a weighted estimate through validation, uncertainty and sensitivity checks.'],['AI application engineering','graft','Connect an evidence-based onboarding interface to the team platform.'],['Data and language','uniassist','Prepare an English-language university corpus for retrieval and NLP experiments.']].map(([n,s,t])=>`<section><h3>${n}</h3><p>${t}</p>${link('/projects/'+s+'/', 'View the implementation ↗')}</section>`).join('')}</template>
  <template id="sheet-research"><h2 id="sheet-title">Research instruments</h2><label for="experiment">Experiment</label><select id="experiment"><option value="h5">TEI-SNN · five observations</option><option value="h20">TEI-SNN · twenty observations</option><option value="white">White Lies · expected score</option></select><div id="experiment-result" aria-live="polite"></div></template>
  ${records.map(x=>{const p=d.projects.find(q=>q.slug===x.slug);return `<template id="sheet-project-${x.slug}"><h2 id="sheet-title">${esc(x.name)}</h2><p>${esc(x.summary)}</p>${[['Contribution',x.role],['Approach',x.method],['Architecture',p?.architecture?.[0]],['Tools',p?.technologies?.join(' · ')],['Project result',p?.metrics?.[0]?p.metrics[0].label+' · '+p.metrics[0].display+'. '+p.metrics[0].context:x.result],['Status',x.status],['Limitations',x.limitation]].filter(a=>a[1]).map(([k,v])=>`<h3>${k}</h3><p>${esc(v)}</p>`).join('')}${link('/projects/'+x.slug+'/','Full case study and sources ↗')}</template>`}).join('')}
  <script type="application/json" id="project-list">${JSON.stringify(records.map(x=>x.name)).replaceAll('<','\\u003c')}</script>`;
}
export function indexPage(d){return work(d)+archive(d);}
