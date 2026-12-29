import { stops, marks, rail, walk, index } from './workshop-tour.mjs';
import { mountConsole } from './fortress-console.mjs';
import { instruments } from './lab-instruments.mjs';
import { connect, lift } from './cover.mjs';
// The page around the workshop: scrolling moves the visitor, captions belong to the place the camera has actually reached.
const here='/workshop/',$=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
export function start(chat){
  const config=JSON.parse($('#journey-config').textContent),stations=config.stations,total=stations.length,groupOf=i=>stations.findIndex(s=>s.id===(stops[i].group||stops[i].id)),home=index('work'),
    panels=stops.map(s=>document.getElementById(s.id)),links=[...document.querySelectorAll('.route-controls nav a')],ui=$('.journey-ui'),notes=$('#notes'),post=$('.world-poster'),stage=$('#world'),motion=matchMedia('(prefers-reduced-motion: reduce)'),homeTitle=document.title;
  document.body.classList.add('journey-ready');$('#journey').style.setProperty('--walk',Math.round(100+rail.total*12.5)+'svh');
  let fortress=null,crossing=false,returning=false;try{returning=sessionStorage.getItem('fortress-exit')==='1';sessionStorage.removeItem('fortress-exit');}catch{}
  let manual=null,world,loading,restoreTimer,notice='',epoch=0,shown=-1,progress=0,queued=false,mode='loading',lost=false,sourceFocus,assistantState='DORMANT';const states=new Map();
  try{const v=localStorage.getItem('workshop-still');if(v==='true'||v==='false')manual=v==='true';}catch{}
  const still=()=>manual??motion.matches,live=()=>mode==='live'&&!still()&&world,distance=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight),report=t=>{$('.scene-message').textContent=t;};
  function jump(p){scrollTo({top:p*distance(),behavior:'instant'});}
  function navigate(id,focus=true){const i=index(id);if(i<0)return;jump(marks[i]);sync();if(!live())show(i,1);if(location.hash!=='#'+id)history.pushState(null,'','#'+id);if(focus){const h=panels[i].querySelector('h1,h2');h.tabIndex=-1;h.focus({preventScroll:true});}}
  function fallback(message){mode='unavailable';lost=true;document.body.dataset.world=mode;report(message+' Pictures and all records are available.');$('.motion-setting').textContent='Retry 3D';settle();lift();}
  // ---- captions
  function show(i,near=1,side=0){
    if(i!==shown){if(shown>=0&&panels[shown].contains(document.activeElement)&&panels[shown]!==panels[i])$('#main').focus({preventScroll:true});
      panels.forEach((p,k)=>{p.hidden=k!==i;p.inert=k!==i;});const g=groupOf(i);links.forEach((a,k)=>{a.toggleAttribute('data-active',k===g);if(k===g)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
      $('#station-count').textContent=`${g+1} / ${total}`;$('#station-map').setAttribute('aria-label','Station directory, current station '+stations[g].name);document.body.dataset.station=stops[i].id;document.body.toggleAttribute('data-study',Boolean(stops[i].study));post.style.backgroundImage=`url("${panels[i].dataset.poster}")`;shown=i;if(live()&&!notice)report('');if(live())loiter(i===home);}
    ui.style.setProperty('--near',near.toFixed(2));ui.style.setProperty('--side',side.toFixed(3));ui.toggleAttribute('data-away',near<.35);document.body.toggleAttribute('data-arrived',near>.8);}
  function settle(){show(walk(progress).stop,1);}
  // Two frames on, the first picture of the room is on the screen.
  const drawn=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(lift)));
  function sync(){queued=false;progress=Math.max(0,Math.min(1,scrollY/distance()));$('.journey-progress').style.transform='scaleX('+progress+')';world?.position(progress);if(!live())settle();clearTimeout(following);following=setTimeout(follow,400);}
  // The address follows the walk without filling the history, so a reload or a copied link leads back to the same stop.
  let following;function follow(){if(fortress||crossing||location.pathname!==here)return;const i=walk(progress).stop,to=i?'#'+stops[i].id:'';if(location.hash!==to)history.replaceState(history.state,'',to||here);}
  const schedule=()=>{if(!queued&&!fortress){queued=true;requestAnimationFrame(sync);}};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
  // ---- the 3D
  async function startWorld(){
    if(loading||world&&!lost||still()||fortress&&!returning)return;if(world){world.dispose();world=null;}
    const token=++epoch;mode='loading';lost=false;notice='';document.body.dataset.world=mode;
    loading=(async()=>{
      try{
        const {createWorld}=await import('./world.mjs');if(token!==epoch||still())return;
        const ready=await createWorld(stage,{
          assetError(){if(token!==epoch)return;notice='One part of the workshop could not load. Its records remain available.';if(mode==='live')report(notice);},
          contextLost(){if(token!==epoch)return;report('Graphics interrupted. Restoring the workshop.');clearTimeout(restoreTimer);restoreTimer=setTimeout(()=>{if(token===epoch)fallback('The graphics context was interrupted.');},5000);},
          contextRestored(){if(token!==epoch)return;clearTimeout(restoreTimer);++epoch;loading=null;world?.dispose();world=null;lost=false;startWorld();},
          progress({stop,near,side}){if(token===epoch&&live())show(stop,near,side);},
          task(t){for(const b of document.querySelectorAll('[data-task]'))b.toggleAttribute('data-running',b.dataset.task===t);},
          touch
        },{config,still:still(),progress,arrive:returning});
        if(!ready||token!==epoch){ready?.dispose();return;}
        world=ready;world.setJarvis(assistantState);states.forEach((s,id)=>world.study(id,s));if(still()){world.pause(true);return;}
        if(!lost){mode='live';document.body.dataset.world=mode;report(notice);sync();show(walk(progress).stop,returning?0:1);drawn();}
        returning=false;document.documentElement.classList.remove('from-fortress');
      }catch(e){returning=false;document.documentElement.classList.remove('from-fortress');if(token===epoch)fallback('Live 3D could not start on this device.');}
      finally{if(token===epoch)loading=null;}
    })();
  }
  function setting(){
    const off=still(),b=$('.motion-setting');b.setAttribute('aria-pressed',String(off));b.textContent=off?'Enable 3D':lost?'Retry 3D':'Still mode';document.documentElement.toggleAttribute('data-still',off);
    if(off){document.body.dataset.world='still';world?.pause(true);report('');settle();lift();}
    else if(world&&!lost){mode='live';document.body.dataset.world=mode;world.setStill(false);world.position(progress);world.snap();world.pause(false);report('');}
    else startWorld();
  }
  $('.motion-setting').onclick=()=>{if(lost&&!still()){++epoch;loading=null;world?.dispose();world=null;lost=false;manual=false;}else manual=!still();try{localStorage.setItem('workshop-still',String(manual));}catch{}setting();};motion.addEventListener('change',setting);
  let sound=null,soundOn=false;$('.sound-setting').onclick=async()=>{const b=$('.sound-setting');try{sound??=(await import('./sound.mjs')).createSound(()=>mode==='live'&&!lost?world?.ear():null);await sound.set(!soundOn);soundOn=!soundOn;}catch{sound=null;soundOn=false;report('Sound is not available in this browser.');}b.setAttribute('aria-pressed',String(soundOn));b.textContent=soundOn?'Sound on':'Sound off';};
  // ---- things a visitor can touch
  const press=(name,on)=>{const b=$(`[data-action="${name}"]`);b.setAttribute('aria-pressed',String(on));b.textContent=name==='visor'?(on?'Lower the visor':'Lift the visor'):(on?'Assemble the rings':'Separate the rings');};
  const acts={visor(){press('visor',world.toggleVisor());sound?.cue('visor');},separate(){press('separate',world.separate());sound?.cue('rings');},charge(){if(world.charge())sound?.cue('rift');},ask(){chat.open();}},notesFor={visor:'identity',separate:'purpose',charge:'purpose'};
  function act(name,b){if(name==='study')return openSheet(b.dataset.study);if(name==='ask')return acts.ask();if(acts[name]){if(live())acts[name]();else openSheet(notesFor[name]);return;}openSheet(name);}
  for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>act(b.dataset.action,b);
  for(const b of document.querySelectorAll('[data-task]'))b.onclick=()=>{if(!live())return openSheet('capabilities');if(world.run(b.dataset.task)){sound?.cue('arm');b.setAttribute('data-running','');}};
  function touch(t,here){if(!here)return navigate(t.stop,false);if(t.body==='helmet')acts.visor();else if(t.body==='engine')acts.charge();else if(t.body==='arm')$('[data-task="handle"]').click();else if(t.body==='mask'||t.body==='arch')enterFortress();else if(t.body==='study')openSheet(t.study);else if(t.body==='awards')openSheet('awards');else if(t.body==='jarvis')chat.open();}
  for(const host of document.querySelectorAll('.lab-console')){const id=host.dataset.study;mountConsole(host,{id,data:config.lab,demo:instruments[id],title:instruments[id].title,change:s=>{states.set(id,s);world?.study(id,s);}});}
  // ---- records
  function openSheet(name){const template=document.getElementById('sheet-'+name);if(!template)return;if(!notes.open)sourceFocus=document.activeElement;$('.sheet-content').replaceChildren(template.content.cloneNode(true));if(!notes.open)notes.showModal();notes.scrollTop=0;}
  $('#station-map').onclick=()=>openSheet('directory');$('.sheet-close').onclick=()=>notes.close();notes.addEventListener('click',e=>{if(e.target===notes)notes.close();});
  notes.addEventListener('close',()=>{if(sourceFocus?.isConnected&&!sourceFocus.closest('[hidden]'))sourceFocus.focus({preventScroll:true});});
  // ---- the other universe. Its code and models load only from here.
  // Someone who points at the door, or stands before it on a computer, probably goes in: fetch the fortress then. Never on a slow or metered connection.
  const line=navigator.connection,thrifty=()=>line?.saveData||/2g|3g/.test(line?.effectiveType||'');let primed=false,dwell;
  function prime(){if(primed||fortress||crossing||!live()||thrifty())return;primed=true;fetch('/doom/',{priority:'low'}).catch(()=>{});import('./fortress-ui.mjs').catch(()=>{});import('./fortress.mjs').then(m=>m.prefetch()).catch(()=>{});}
  function loiter(at){clearTimeout(dwell);if(at&&!primed&&matchMedia('(hover:hover)').matches)dwell=setTimeout(()=>{if(stage.querySelector('canvas')?.dataset.complete)prime();},2500);}
  for(const t of ['pointerenter','focus'])$('.enter-doom').addEventListener(t,prime);
  async function enterFortress(path='/doom/',push=true){
    if(crossing||fortress)return;crossing=true;const parts=Promise.all([fetch('/doom/').then(r=>{if(!r.ok)throw Error();return r.text();}),import('./fortress-ui.mjs')]);parts.catch(()=>{});
    try{
      if(notes.open)notes.close();chat?.close?.();document.body.classList.add('crossing');const moving=live();
      if(moving){const far=shown!==home;jump(marks[home]);sync();if(far)await wait(1000);sound?.cue('rift');import('./fortress.mjs').then(m=>m.prefetch()).catch(()=>{});await Promise.race([world.breach(),wait(9000)]);}else{jump(marks[home]);sync();}
      const [html,ui_]=await parts,page=new DOMParser().parseFromString(html,'text/html'),node=page.querySelector('#fortress');if(!node)throw Error();await ui_.styles();
      const covered=moving&&world&&!still();fortress={};document.documentElement.classList.add('workshop-entering');document.body.append(document.adoptNode(node));history.scrollRestoration='manual';if(push)history.pushState({fortress:true},'',path);document.title=page.title;if(soundOn)await sound.set(false);
      const swap=()=>{if(!world&&document.documentElement.classList.contains('fortress-guest'))return;++epoch;loading=null;world?.dispose();world=null;document.documentElement.classList.add('fortress-guest');document.documentElement.classList.remove('workshop-entering');document.body.classList.remove('crossing');};
      if(!covered)swap();
      fortress=ui_.mount({from:{covered},sound:soundOn,onCovered:swap,async onExit(done){document.title=homeTitle;document.documentElement.classList.add('fortress-exit');document.documentElement.classList.remove('fortress-live','fortress-guest');const soundWas=soundOn;returning=true;fortress=null;jump(marks[home]);shown=-1;mode='loading';lost=false;sync();if(still()){returning=false;done();setting();}else{startWorld();await loading;done();}document.documentElement.classList.remove('fortress-exit');history.scrollRestoration='auto';if(soundWas&&world)await sound.set(true);$('.enter-doom').focus({preventScroll:true});}});
    }catch{fortress=null;document.documentElement.classList.remove('workshop-entering','fortress-guest');location.href=path;}
    finally{crossing=false;}
  }
  document.addEventListener('click',e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||fortress)return;const a=e.target.closest('a[href]');if(!a)return;const to=a.getAttribute('href');
    if(to==='/doom/'||to.startsWith('/doom/#')){e.preventDefault();enterFortress(to);return;}if(to[0]==='#'&&index(to.slice(1))>=0){e.preventDefault();if(notes.open)notes.close();navigate(to.slice(1));}});
  addEventListener('popstate',()=>{if(location.pathname==='/doom/'&&!fortress)enterFortress('/doom/'+location.hash,false);else if(!fortress)hash();});
  function hash(){if(fortress)return;if(returning){jump(marks[home]);sync();return;}if(location.hash==='#archive'){location.replace('/portfolio/#archive');return;}const i=index(location.hash.slice(1));if(i>=0)jump(marks[i]);sync();}
  addEventListener('hashchange',hash);if(returning)document.documentElement.classList.add('from-fortress');addEventListener('pageshow',e=>{if(e.persisted){sync();if(!still())world?.pause(false);}});
  addEventListener('jarvis-state',e=>{assistantState=e.detail;world?.setJarvis(assistantState);});addEventListener('pagehide',e=>{if(e.persisted){world?.pause(true);return;}++epoch;world?.dispose();});
  connect('/','profile',340);
  hash();setting();if(!live())settle();
}
