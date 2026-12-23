// Runs the fortress page: one controller for the 3D world, the written record, the address bar, keyboard and touch.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export function styles(){if($('link[href="/fortress.css"]'))return Promise.resolve();return new Promise(done=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/fortress.css';l.onload=l.onerror=()=>done();document.head.append(l);setTimeout(done,4000);});}
export function mount({from=null,onCovered,onExit,sound:shared}={}){
  const root=$('#fortress'),data=JSON.parse($('#fortress-data').textContent),ids=data.stations.map(s=>s.id),relics=data.relics,byId=new Map(relics.map(r=>[r.id,r])),panel=$('#f-panel'),body=$('.f-panel-body'),status=$('.f-status'),view=$('#f-view'),motion=matchMedia('(prefers-reduced-motion: reduce)'),acts={core:false,control:false},undo=[];
  let world=null,still=motion.matches,current=ids[0],shown=null,opener=null,gone=false,leaving=false,sound=null,soundOn=false,wheel=0,wheelAt=0,epoch=0,ready=false,held=new Set();
  try{const v=localStorage.getItem('workshop-still');if(v==='true'||v==='false')still=v==='true';}catch{}
  const listen=(n,t,f,o)=>{n.addEventListener(t,f,o);undo.push(()=>n.removeEventListener(t,f,o));},say=t=>{status.textContent=t;};
  const parse=()=>{const h=decodeURIComponent(location.hash.slice(1));return byId.has(h)?{relic:h,station:byId.get(h).group==='paper'?'archives':'reliquary'}:{station:ids.includes(h)?h:ids[0],relic:null};};
  const address=(id,push)=>{const url='/doom/'+(id===ids[0]?'':'#'+id);if(location.pathname+location.hash===url)return;history[push?'pushState':'replaceState']({fortress:true},'',url);};
  function show(id){current=id;root.dataset.station=id;$$('.f-station').forEach(s=>{const on=s.id===id;s.toggleAttribute('data-current',on);if(ready){s.inert=!on;}});$$('.f-rail a').forEach(a=>{const on=a.hash==='#'+id;on?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current');});}
  function go(id,{push=true,instant=false}={}){if(!ids.includes(id))return;say('');closePanel(false);address(id,push);show(id);world?.go(id,{instant});sound?.cue?.('step');if(!world)document.getElementById(id)?.scrollIntoView();}
  const neighbour=n=>ids[(ids.indexOf(current)+n+ids.length)%ids.length];
  // ---- panel: a station record, or one artifact with its neighbours
  function openPanel(title,node,{relic=null}={}){if(panel.hidden)opener=document.activeElement;$('#f-panel-title').textContent=title;body.replaceChildren(node);body.scrollTop=0;panel.hidden=false;panel.toggleAttribute('data-relic',Boolean(relic));$('.f-back').hidden=$('.f-forward').hidden=!relic;root.toggleAttribute('data-panel',true);shown=relic;panel.focus({preventScroll:true});}
  function closePanel(restore=true,readdress=true){if(panel.hidden)return;panel.hidden=true;root.removeAttribute('data-panel');const was=shown;shown=null;if(was&&world?.inspecting)world.close();if(was&&readdress)address(current,false);if(restore&&opener?.isConnected&&!opener.closest('[hidden],[inert]'))opener.focus({preventScroll:true});else if(restore)$('.f-station[data-current] .f-read')?.focus({preventScroll:true});}
  const copy=node=>{const f=document.createElement('div');f.append(...[...node.cloneNode(true).childNodes]);f.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return f;};
  function record(id){const s=data.stations.find(x=>x.id===id);openPanel(s.name,copy($('#notes-'+id)));}
  function openRelic(id,{push=true}={}){const r=byId.get(id);if(!r)return;const station=r.group==='paper'?'archives':'reliquary';show(station);address(id,push);if(!ready){document.getElementById(id)?.scrollIntoView();return;}
    openPanel(data.groups.find(g=>g[0]===r.group)[1],copy($('#'+CSS.escape(id))),{relic:id});say('');world?.open(id).then(ok=>{if(ok===false)say('This artifact could not load. Its record is still here.');}).catch(()=>say('The collection could not load. Its records are still here.'));sound?.cue?.('lift');}
  function sibling(n){if(!shown)return;const r=byId.get(shown),list=relics.filter(x=>x.group===r.group),i=list.indexOf(r)+n;const all=relics;openRelic(list[i]?list[i].id:all[(all.indexOf(r)+n+all.length)%all.length].id,{push:false});}
  function act(id){if(current!==id)return go(id);const on=acts[id]=!acts[id],b=$(`[data-act="${id}"]`);b.setAttribute('aria-pressed',String(on));b.textContent=on?b.dataset.off:b.dataset.on;world?.act(id,on);sound?.cue?.(id==='core'?'vault':'lever');say(id==='core'?(on?'Holdout opened: 35 of 36 wines classified correctly.':''):on?'Plan confirmed. The current reaches the engines.':'');}
  // ---- leaving
  async function leave({history:push=true}={}){if(leaving)return;leaving=true;closePanel(false);say('');root.dataset.leaving='';sound?.set?.(false);if(world&&!still)await Promise.race([world.leave(),new Promise(r=>setTimeout(r,4200))]);
    if(!from){try{sessionStorage.setItem('fortress-exit','1');}catch{}location.href='/#work';return;}
    if(push)history.pushState(null,'','/#work');await onExit?.(()=>dispose());}
  function dispose(){if(gone)return;gone=true;epoch++;undo.forEach(f=>f());world?.dispose();world=null;sound?.dispose?.();document.documentElement.classList.remove('fortress-live');root.remove();}
  // ---- the world itself; every record stays readable without it
  function plainPage(message){ready=false;clearTimeout(slow);skip.hidden=true;delete root.dataset.loading;document.documentElement.classList.remove('fortress-live');root.dataset.mode='page';$$('.f-station').forEach(s=>s.inert=false);$('.f-tools').hidden=true;panel.hidden=true;say(message);onCovered?.();const h=location.hash.slice(1);if(h)document.getElementById(h)?.scrollIntoView();}
  async function start(){
    const token=++epoch,to=parse();show(to.station);root.dataset.loading='';say(from?'':'Opening the fortress…');clearTimeout(slow);slow=setTimeout(()=>{if(token===epoch&&!ready)skip.hidden=false;},7000);
    try{
      const [{createFortress}]=await Promise.all([import('./fortress.mjs'),document.fonts?.load('600 60px "Grenze Gotisch"').catch(()=>{}),document.fonts?.load('500 30px DM').catch(()=>{})]);if(token!==epoch)return;
      const made=await createFortress(view,{station(id){show(id);address(id,false);},open:id=>openRelic(id),close:()=>closePanel(),act,go:id=>go(id),leave:()=>leave(),touch(){wheel=0;},assetError(){say('One part of the fortress could not load. The records are complete.');},
        contextLost(){say('Graphics interrupted. Restoring the fortress…');clearTimeout(lost);lost=setTimeout(()=>{if(token===epoch){world?.dispose();world=null;plainPage('Live 3D stopped. Every record is still available below.');}},6000);},
        contextRestored(){clearTimeout(lost);world?.dispose();world=null;from=from&&{...from,seen:true};start();}},{data,still,at:to.relic||to.station});
      if(token!==epoch||!made){made?.dispose();return;}
      world=made;ready=true;clearTimeout(slow);skip.hidden=true;delete root.dataset.loading;root.dataset.arriving='';root.dataset.mode='live';performance.mark('fortress-live');document.documentElement.classList.add('fortress-live');$('.f-tools').hidden=false;say('');for(const [k,v] of Object.entries(acts))world.act(k,v,false);const now=parse();show(now.station);window.scrollTo(0,0);if(shared&&!soundOn){shared=false;toggleSound();}
      onCovered?.();setTimeout(()=>delete root.dataset.arriving,still||to.relic||now.station!==ids[0]?60:3300);
      if(now.relic){world.enter(now.station,{relic:now.relic,direct:true});openRelic(now.relic,{push:false});}else await world.enter(now.station,{direct:Boolean(from?.seen)||now.station!==ids[0]});
    }catch(e){if(token===epoch){console.warn('Fortress 3D unavailable:',e?.message||e);plainPage('Live 3D could not start on this device. Every record is available below.');}}
  }
  let lost=0,slow=0;const skip=$('.f-skip');listen(skip,'click',()=>{epoch++;plainPage('');$('.f-return').focus({preventScroll:true});});undo.push(()=>clearTimeout(slow));
  listen(root,'click',e=>{const a=e.target.closest('a');if(a?.classList.contains('f-return')){if(from||ready){e.preventDefault();leave();}return;}
    if(a&&a.getAttribute('href')?.startsWith('#')&&!e.metaKey&&!e.ctrlKey){const id=a.hash.slice(1);if(!ready)return;e.preventDefault();byId.has(id)?openRelic(id):go(id);return;}
    const b=e.target.closest('button');if(!b)return;if(b.dataset.notes)record(b.dataset.notes);else if(b.dataset.act)act(b.dataset.act);else if(b.matches('.f-prev'))go(neighbour(-1));else if(b.matches('.f-next'))go(neighbour(1));else if(b.matches('.f-close'))closePanel();else if(b.matches('.f-back'))sibling(-1);else if(b.matches('.f-forward'))sibling(1);
    else if(b.id==='f-map')map();else if(b.id==='f-still')setStill(!still);else if(b.id==='f-sound')toggleSound();});
  function map(){const f=document.createElement('div');f.innerHTML=`<ol class="f-map">${data.stations.map(s=>`<li><a href="#${s.id}"${s.id===current?' aria-current="step"':''}><b></b><span></span></a></li>`).join('')}</ol><h3>Controls</h3><dl><div><dt>Move between stations</dt><dd>Scroll, ← and →, or keys 1 to 8</dd></div><div><dt>Walk</dt><dd>Click the floor, or W A S D. Q and E turn.</dd></div><div><dt>Look</dt><dd>Drag</dd></div><div><dt>Inspect an artifact</dt><dd>Select it, drag to rotate, scroll or pinch to zoom. Arrow keys, + and − also work.</dd></div><div><dt>Step back</dt><dd>Escape</dd></div></dl>`;$$('a',f).forEach((a,i)=>{$('b',a).textContent=data.stations[i].name;$('span',a).textContent=data.stations[i].title;});openPanel('Stations',f);}
  function setStill(on){still=on;try{localStorage.setItem('workshop-still',String(on));}catch{}const b=$('#f-still');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Enable motion':'Still mode';world?.setStill(on);document.documentElement.toggleAttribute('data-still',on);}
  async function toggleSound(){const b=$('#f-sound');try{sound??=(await import('./sound.mjs')).createSound(()=>world?.ear()??null,'fortress');await sound.set(!soundOn);soundOn=!soundOn;}catch{sound=null;soundOn=false;say('Sound is not available in this browser.');}b.setAttribute('aria-pressed',String(soundOn));b.textContent=soundOn?'Sound on':'Sound off';}
  listen(view,'wheel',e=>{if(!ready)return;e.preventDefault();if(shown){world.zoom(Math.exp(clampWheel(e)*.0012));return;}const now=performance.now();if(now-wheelAt>400)wheel=0;wheelAt=now;wheel+=clampWheel(e);if(Math.abs(wheel)>90&&now>(listen.next||0)){const n=Math.sign(wheel),i=ids.indexOf(current)+n;wheel=0;listen.next=now+1150;if(i>=0&&i<ids.length)go(ids[i],{push:false});}},{passive:false});
  const clampWheel=e=>Math.max(-140,Math.min(140,e.deltaMode===1?e.deltaY*32:e.deltaY));
  const typing=e=>e.target.closest?.('input,textarea,select,[contenteditable]')||$('dialog[open]');
  const keysWalk=()=>{const x=(held.has('KeyD')?1:0)-(held.has('KeyA')?1:0),z=(held.has('KeyS')?1:0)-(held.has('KeyW')?1:0);world?.walk(x,z);};
  listen(window,'keydown',e=>{if(!ready||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,inPanel=panel.contains(e.target)&&e.target!==panel;
    if(k==='Escape'){if(!panel.hidden)closePanel();return;}
    if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){if(shown)return;if(!held.has(e.code)){held.add(e.code);keysWalk();}return;}
    if(shown){if(k==='+'||k==='=')world.zoom(.88);else if(k==='-')world.zoom(1.14);else if(!inPanel||e.target===body){const s={ArrowLeft:[-.35,0],ArrowRight:[.35,0]}[k]||(!inPanel&&{ArrowUp:[0,-.18],ArrowDown:[0,.18]}[k]);if(s){world.spin(...s);e.preventDefault();}}return;}
    if(inPanel)return;if(k==='ArrowRight')go(neighbour(1));else if(k==='ArrowLeft')go(neighbour(-1));else if(k==='q'||k==='Q')world.turn(.14);else if(k==='e'||k==='E')world.turn(-.14);else if(/^[1-8]$/.test(k))go(ids[k-1]);else return;e.preventDefault();});
  listen(window,'keyup',e=>{if(held.delete(e.code))keysWalk();});listen(window,'blur',()=>{if(held.size){held.clear();keysWalk();}});
  listen(window,'popstate',()=>{if(location.pathname!=='/doom/'){if(from)leave({history:false});return;}const t=parse();if(t.relic)openRelic(t.relic,{push:false});else if(t.station!==current||shown){closePanel(false,false);show(t.station);world?.go(t.station);}});
  listen(motion,'change',()=>setStill(motion.matches));
  // The tunnel already covers this exit, so the browser's own cross-fade of the 3D view is skipped.
  listen(window,'pageswap',e=>{const v=e.viewTransition;if(!v)return;v.ready.catch(()=>{});v.finished.catch(()=>{});v.skipTransition();});
  listen(window,'pagehide',e=>{if(e.persisted)world?.pause(true);else dispose();});listen(window,'pageshow',e=>{if(e.persisted){leaving=false;delete root.dataset.leaving;world?.enter?.(current,{direct:true});world?.pause(false);}});
  const b=$('#f-still');b.setAttribute('aria-pressed',String(still));b.textContent=still?'Enable motion':'Still mode';document.documentElement.toggleAttribute('data-still',still);start();
  return {leave,dispose,get world(){return world;}};
}
