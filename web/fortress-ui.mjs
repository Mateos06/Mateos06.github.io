// Runs the project universe: one controller for the 3D world, the written record, the address bar, keyboard and touch.
import { mountConsole } from './fortress-console.mjs';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export function styles(){if($('link[href="/fortress.css"]'))return Promise.resolve();return new Promise(done=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/fortress.css';l.onload=l.onerror=()=>done();document.head.append(l);setTimeout(done,4000);});}
export function mount({from=null,onCovered,onExit,sound:shared}={}){
  const root=$('#fortress'),data=JSON.parse($('#fortress-data').textContent),ids=data.stops.map(s=>s.id),chamberOf=new Map(data.stops.map(s=>[s.id,s.chamber])),firsts=new Map(data.chambers.map(c=>[c.id,c.exhibits[0]])),panel=$('#f-panel'),body=$('.f-panel-body'),box=$('#f-console'),status=$('.f-status'),view=$('#f-view'),motion=matchMedia('(prefers-reduced-motion: reduce)'),states={},undo=[];
  let world=null,still=motion.matches,current=ids[0],opened=null,opener=null,gone=false,leaving=false,sound=null,soundOn=false,wheel=0,wheelAt=0,epoch=0,ready=false,held=new Set(),drawn=null;
  try{const v=localStorage.getItem('workshop-still');if(v==='true'||v==='false')still=v==='true';}catch{}
  const listen=(n,t,f,o)=>{n.addEventListener(t,f,o);undo.push(()=>n.removeEventListener(t,f,o));},say=t=>{status.textContent=t;};
  // Addresses: a project, a chamber, or one of the old fortress addresses that visitors may have saved.
  const parse=()=>{const h=decodeURIComponent(location.hash.slice(1));return ids.includes(h)?h:firsts.get(h)||(h.startsWith('relic-')&&ids.includes(h.slice(6))?h.slice(6):['data','lab','core','control','archives'].includes(h)?'doom':ids[0]);};
  const address=(id,push)=>{const url='/doom/'+(id===ids[0]?'':'#'+id);if(location.pathname+location.hash===url)return;history[push?'pushState':'replaceState']({fortress:true},'',url);};
  function show(id){current=id;root.dataset.station=id;$$('.f-stop').forEach(s=>{const on=s.id===id;s.toggleAttribute('data-current',on);if(ready)s.inert=!on;});const chamber=chamberOf.get(id),at=ids.indexOf(id);$$('.f-rail li').forEach(li=>{const on=li.dataset.chamber===chamber,a=$('a',li);on?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current');});$('.f-prev').disabled=at===0;$('.f-next').disabled=at===ids.length-1;if(ready)consoleFor(id);}
  function consoleFor(id){if(drawn===id)return;drawn=id;delete root.dataset.trying;const demo=data.titles[id];box.hidden=!demo;if(!demo)return;box.scrollTop=0;mountConsole(box,{id,data:data.demos[id],state:states[id],title:demo.title,note:demo.note,change(s){states[id]=s;world?.show(id,s);sound?.cue?.('lever');}});const shut=document.createElement('button');shut.className='f-shut';shut.setAttribute('aria-label','Close the demonstration');shut.textContent='×';shut.onclick=()=>{delete root.dataset.trying;$('.f-stop[data-current] .f-try')?.focus({preventScroll:true});};box.prepend(shut);}
  function go(id,{push=true,instant=false}={}){if(!ids.includes(id))return;say('');closePanel(false);delete root.dataset.trying;address(id,push);if(!ready){show(id);document.getElementById(id)?.scrollIntoView();return;}world?.go(id,{instant});}
  const neighbour=n=>{const i=ids.indexOf(current)+n;if(ids[i])go(ids[i],{push:false});};
  // ---- the record of a project, or the map
  function openPanel(title,node,name){if(panel.hidden)opener=document.activeElement;$('#f-panel-title').textContent=title;body.replaceChildren(node);body.scrollTop=0;panel.hidden=false;delete root.dataset.trying;root.toggleAttribute('data-panel',true);opened=name;world?.inspect(name!=='map');panel.focus({preventScroll:true});sound?.cue?.('lift');}
  function closePanel(restore=true){if(panel.hidden)return;panel.hidden=true;root.removeAttribute('data-panel');opened=null;world?.inspect(false);if(!restore)return;if(opener?.isConnected&&!opener.closest('[hidden],[inert]'))opener.focus({preventScroll:true});else $('.f-stop[data-current] .f-open')?.focus({preventScroll:true});}
  const copy=node=>{const f=document.createElement('div');f.append(...[...node.cloneNode(true).childNodes]);f.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return f;};
  const details=id=>openPanel(data.names[id]||'About this place',copy($('#notes-'+id)),id);
  function map(){const f=document.createElement('div'),ul=document.createElement('ul');ul.className='f-index';for(const c of data.chambers){const li=document.createElement('li'),b=document.createElement('b');b.textContent=c.name;li.append(b,...c.exhibits.map(id=>{const a=document.createElement('a');a.href='#'+id;a.textContent=data.names[id];if(id===current)a.setAttribute('aria-current','step');return a;}));ul.append(li);}const more=copy($('#notes-hall'));more.firstElementChild?.remove();f.append(ul,...more.childNodes);openPanel('Map of the universe',f,'map');}
  // ---- leaving
  async function leave({history:push=true}={}){if(leaving)return;leaving=true;closePanel(false);say('');root.dataset.leaving='';sound?.set?.(false);if(world&&!still)await Promise.race([world.leave(),new Promise(r=>setTimeout(r,4200))]);
    if(!from){try{sessionStorage.setItem('fortress-exit','1');}catch{}location.href='/workshop/#work';return;}
    if(push)history.pushState(null,'','/workshop/#work');await onExit?.(()=>dispose());}
  function dispose(){if(gone)return;gone=true;epoch++;undo.forEach(f=>f());world?.dispose();world=null;sound?.dispose?.();document.documentElement.classList.remove('fortress-live');root.remove();}
  // ---- the world itself; every project stays readable, and every demonstration usable, without it
  function plainPage(message){ready=false;clearTimeout(slow);skip.hidden=true;delete root.dataset.loading;document.documentElement.classList.remove('fortress-live');root.dataset.mode='page';$$('.f-stop').forEach(s=>s.inert=false);$('.f-tools').hidden=true;panel.hidden=box.hidden=true;$$('.f-demo').forEach(n=>{const id=n.dataset.demo,demo=data.titles[id];mountConsole(n,{id,data:data.demos[id],state:states[id],title:demo.title,note:demo.note,change(s){states[id]=s;}});});say(message);onCovered?.();if(location.hash)document.getElementById(parse())?.scrollIntoView();}
  async function start(){
    const token=++epoch,to=parse();show(to);root.dataset.loading='';say(from?'':'Opening the universe…');clearTimeout(slow);slow=setTimeout(()=>{if(token===epoch&&!ready)skip.hidden=false;},7000);
    try{
      const {createFortress}=await import('./fortress.mjs');if(token!==epoch)return;
      const made=await createFortress(view,{station(id){show(id);address(id,false);sound?.cue?.('step');},progress({presence,u}){root.style.setProperty('--near',presence);root.toggleAttribute('data-near',presence>.5);if(u!==null)root.style.setProperty('--walk',u.toFixed(4));},
        open:id=>details(id),go:id=>go(id),leave:()=>leave(),touch(){wheel=0;},walked(){closePanel(false);},swipe(px){travel(px*2.1);},assetError(){say('One part of the fortress could not load. The project records are complete.');},
        contextLost(){say('Graphics interrupted. Restoring the fortress…');clearTimeout(lost);lost=setTimeout(()=>{if(token===epoch){world?.dispose();world=null;plainPage('Live 3D stopped. Every project is still available below.');}},6000);},
        contextRestored(){clearTimeout(lost);world?.dispose();world=null;from=from&&{...from,seen:true};start();}},{data,still,at:to});
      if(token!==epoch||!made){made?.dispose();return;}
      world=made;ready=true;drawn=null;clearTimeout(slow);skip.hidden=true;delete root.dataset.loading;root.dataset.arriving='';root.dataset.mode='live';performance.mark('fortress-live');document.documentElement.classList.add('fortress-live');$('.f-tools').hidden=false;say('');for(const [id,s] of Object.entries(states))world.show(id,s);const now=parse();show(now);window.scrollTo(0,0);if(shared&&!soundOn){shared=false;toggleSound();}
      onCovered?.();setTimeout(()=>delete root.dataset.arriving,still||now!==ids[0]?60:2600);
      await world.enter(now,{direct:Boolean(from?.seen)||now!==ids[0]});
    }catch(e){if(token===epoch){console.warn('Fortress 3D unavailable:',e?.message||e);plainPage('Live 3D could not start on this device. Every project is available below, and the demonstrations still work.');}}
  }
  let lost=0,slow=0;const skip=$('.f-skip');listen(skip,'click',()=>{epoch++;plainPage('');$('.f-return').focus({preventScroll:true});});undo.push(()=>clearTimeout(slow));
  listen(root,'click',e=>{const a=e.target.closest('a');if(a?.classList.contains('f-return')){if(from||ready){e.preventDefault();leave();}return;}
    if(a&&a.getAttribute('href')?.startsWith('#')&&!e.metaKey&&!e.ctrlKey){if(!ready)return;e.preventDefault();go(a.hash.slice(1));return;}
    const b=e.target.closest('button');if(!b)return;if(b.dataset.details)details(b.dataset.details);else if(b.matches('[data-map],#f-map'))opened==='map'?closePanel():map();else if(b.matches('[data-try]')){root.dataset.trying='';box.querySelector('button:not(.f-shut),input,select')?.focus({preventScroll:true});}else if(b.matches('.f-prev'))neighbour(-1);else if(b.matches('.f-next'))neighbour(1);else if(b.matches('.f-close'))closePanel();else if(b.id==='f-still')setStill(!still);else if(b.id==='f-sound')toggleSound();});
  function setStill(on){still=on;try{localStorage.setItem('workshop-still',String(on));}catch{}const b=$('#f-still');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Enable motion':'Still mode';world?.setStill(on);document.documentElement.toggleAttribute('data-still',on);}
  async function toggleSound(){const b=$('#f-sound');try{sound??=(await import('./sound.mjs')).createSound(()=>world?.ear()??null,'fortress');await sound.set(!soundOn);soundOn=!soundOn;}catch{sound=null;soundOn=false;say('Sound is not available in this browser.');}b.setAttribute('aria-pressed',String(soundOn));b.textContent=soundOn?'Sound on':'Sound off';}
  // Scrolling is walking. In still mode each push shows the next stop instead.
  function travel(px){if(!ready||!px)return;if(!panel.hidden)closePanel(false);if(!still){world.scroll(px);return;}const now=performance.now();if(now-wheelAt>400)wheel=0;wheelAt=now;wheel+=px;if(Math.abs(wheel)>90&&now>(travel.next||0)){const n=Math.sign(wheel);wheel=0;travel.next=now+500;neighbour(n);}}
  listen(root,'wheel',e=>{if(!ready||e.ctrlKey)return;const inside=e.target.closest('.f-panel,.f-console');if(inside){const s=inside.matches('.f-panel')?body:box;if(s.scrollHeight>s.clientHeight+2)return;}e.preventDefault();travel(Math.max(-160,Math.min(160,e.deltaMode===1?e.deltaY*32:e.deltaY)));},{passive:false});
  const typing=e=>e.target.closest?.('input,textarea,select,[contenteditable]')||$('dialog[open]');
  const keysWalk=()=>{const x=(held.has('KeyD')?1:0)-(held.has('KeyA')?1:0),z=(held.has('KeyS')?1:0)-(held.has('KeyW')?1:0);world?.walk(x,z);};
  listen(window,'keydown',e=>{if(!ready||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
    if(k==='Escape'){if(!panel.hidden)closePanel();else if('trying' in root.dataset){delete root.dataset.trying;$('.f-stop[data-current] .f-try')?.focus({preventScroll:true});}return;}
    if(typing(e)||panel.contains(e.target)&&e.target!==panel)return;
    if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){if(!held.has(e.code)){held.add(e.code);keysWalk();}return;}
    const onControl=e.target.closest?.('button,a');if(['ArrowRight','ArrowDown','PageDown'].includes(k)||k===' '&&!onControl)neighbour(1);else if(['ArrowLeft','ArrowUp','PageUp'].includes(k))neighbour(-1);else if(k==='Home')go(ids[0]);else if(k==='End')go(ids.at(-1));else if(k==='Enter'&&!onControl&&data.names[current])details(current);else if(k==='q'||k==='Q')world.turn(.14);else if(k==='e'||k==='E')world.turn(-.14);else if(/^[1-7]$/.test(k))go(data.chambers[k-1].exhibits[0]);else return;e.preventDefault();});
  listen(window,'keyup',e=>{if(held.delete(e.code))keysWalk();});listen(window,'blur',()=>{if(held.size){held.clear();keysWalk();}});
  listen(window,'popstate',()=>{if(location.pathname!=='/doom/'){if(from)leave({history:false});return;}const to=parse();if(to!==current){closePanel(false);ready?world?.go(to):show(to);}});
  listen(motion,'change',()=>setStill(motion.matches));
  // The tunnel already covers this exit, so the browser's own cross-fade of the 3D view is skipped.
  listen(window,'pageswap',e=>{const v=e.viewTransition;if(!v)return;v.ready.catch(()=>{});v.finished.catch(()=>{});v.skipTransition();});
  listen(window,'pagehide',e=>{if(e.persisted)world?.pause(true);else dispose();});listen(window,'pageshow',e=>{if(e.persisted){leaving=false;delete root.dataset.leaving;world?.enter?.(current,{direct:true});world?.pause(false);}});
  const b=$('#f-still');b.setAttribute('aria-pressed',String(still));b.textContent=still?'Enable motion':'Still mode';document.documentElement.toggleAttribute('data-still',still);start();
  return {leave,dispose,get world(){return world;}};
}
