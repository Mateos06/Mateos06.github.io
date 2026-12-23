import { mountJarvis } from './jarvis.mjs';
const $=s=>document.querySelector(s);
const menu=$('#menu-button'),list=$('#menu-list');
if(menu){
  const close=()=>{menu.setAttribute('aria-expanded','false');list.hidden=true;};
  menu.onclick=()=>{const open=list.hidden;list.hidden=!open;menu.setAttribute('aria-expanded',String(open));};
  list.addEventListener('click',close);document.addEventListener('click',e=>{if(!e.target.closest('header'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){close();menu.focus();}});
}
const chat=$('#guide')&&mountJarvis(state=>window.dispatchEvent(new CustomEvent('jarvis-state',{detail:state})));
if($('#journey')){
  const config=JSON.parse($('#journey-config').textContent),
    ids=config.stations.map(x=>x.id),start=config.stations.map(x=>x.start),landing=config.stations.map(x=>x.landing),names=config.stations.map(x=>x.name),place=config.stations.map(x=>x.place),
    {slugs,titles}=config.gallery,count=slugs.length,g0=config.gallery.start,span=(config.gallery.end-g0)/count,total=String(ids.length).padStart(2,'0'),
    galleryAt=i=>g0+(i+.5)*span,
    panels=ids.map(id=>document.getElementById(id)),links=[...document.querySelectorAll('.route-controls nav a')],
    notes=$('#notes'),post=$('.world-poster'),pin=$('#spatial-pin'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const doom=slugs.indexOf('doom');let fortress=null,crossing=false,returning=false,homeTitle=document.title;
  try{returning=sessionStorage.getItem('fortress-exit')==='1';sessionStorage.removeItem('fortress-exit');}catch{}
  let manual=null,world,loading,restoreTimer,notice='',epoch=0,last=-1,selection=-1,progress=0,st=0,sel=0,queued=false,mode='loading',sourceFocus,assistantState='DORMANT',lost=false,visor=false,exploded=false,chart='h5';
  try{const v=localStorage.getItem('workshop-still');if(v==='true'||v==='false')manual=v==='true';}catch{}
  const still=()=>manual??motion.matches;
  document.body.classList.add('journey-ready');
  function distance(){return Math.max(1,document.documentElement.scrollHeight-innerHeight);}
  function jump(amount,smooth=false){window.scrollTo({top:Math.ceil(amount*distance()),behavior:smooth&&!still()?'smooth':'instant'});}
  function navigate(id,smooth=true){const k=ids.indexOf(id);if(k<0)return;
    if(location.hash!=='#'+id)history.pushState(null,'','#'+id);jump(landing[k],smooth);}
  function report(text){$('.scene-message').textContent=text;}
  function fallback(message){mode='unavailable';lost=true;document.body.dataset.world=mode;
    report(message+' Stills and all station records are available.');$('.motion-setting').textContent='Retry 3D';pin.hidden=true;}
  async function startWorld(){
    if(loading||world&&!lost||still()||fortress&&!returning)return;
    if(world){world.dispose();world=null;}
    const token=++epoch;mode='loading';lost=false;notice='';document.body.dataset.world=mode;
    loading=(async()=>{
      try{
        const {createWorld}=await import('./world.mjs');if(token!==epoch||still())return;
        const ready=await createWorld($('#world'),{
          // A single exhibit or room section failing is reported, but the tour keeps running.
          assetError(k){if(token!==epoch)return;notice=(k>0?names[place.indexOf(k)]+' exhibit':'A workshop section')+' could not load. Its records remain available.';if(mode==='live')report(notice);},
          contextLost(){if(token!==epoch)return;report('Graphics interrupted. Restoring the workshop…');clearTimeout(restoreTimer);
            restoreTimer=setTimeout(()=>{if(token===epoch)fallback('The graphics context was interrupted.');},5000);},
          contextRestored(){if(token!==epoch)return;clearTimeout(restoreTimer);++epoch;loading=null;world?.dispose();world=null;lost=false;startWorld();},
          pin(x,y,v){pin.hidden=!v||still()||mode!=='live'||x<.07||x>.93||y<.16||y>.73;pin.style.left=x*100+'%';pin.style.top=y*100+'%';},
          inspect(k,i){if(k===4&&Number.isInteger(i)){jump(galleryAt(i));sel=i;openSheet('project-'+slugs[i]);}else inspect(k);}
        },{progress,station:place[st],selected:sel,still:still(),config,arrive:returning});
        if(token!==epoch){ready.dispose();return;}
        world=ready;world.progress(progress,place[st],sel);world.setJarvis(assistantState);
        if(still()){world.pause(true);return;}
        if(!lost){mode='live';document.body.dataset.world=mode;report(notice);}
        returning=false;document.documentElement.classList.remove('from-fortress');
      }catch{returning=false;document.documentElement.classList.remove('from-fortress');if(token===epoch)fallback('Live 3D could not start on this device.');}
      finally {if(token===epoch)loading=null;}
    })();
  }
  function setting(){
    const off=still(),b=$('.motion-setting');b.setAttribute('aria-pressed',String(off));
    b.textContent=off?'Enable 3D':lost?'Retry 3D':'Still mode';
    document.documentElement.toggleAttribute('data-still',off);
    if(off){document.body.dataset.world='still';pin.hidden=true;world?.pause(true);report('Still mode');}
    else if(world&&!lost){mode='live';document.body.dataset.world=mode;world.pause(false);report('');}
    else startWorld();
  }
  $('.motion-setting').onclick=()=>{
    if(lost&&!still()){++epoch;loading=null;world?.dispose();world=null;lost=false;manual=false;}
    else manual=!still();
    try{localStorage.setItem('workshop-still',String(manual));}catch{}
    setting();
  };
  let sound=null,soundOn=false;
  $('.sound-setting').onclick=async()=>{const b=$('.sound-setting');
    try{sound??=(await import('./sound.mjs')).createSound(()=>mode==='live'&&!lost?world?.ear():null);await sound.set(!soundOn);soundOn=!soundOn;}
    catch{sound=null;soundOn=false;report('Sound is not available in this browser.');}
    b.setAttribute('aria-pressed',String(soundOn));b.textContent=soundOn?'Sound on':'Sound off';};
  motion.addEventListener('change',setting);
  function sync(){
    queued=false;progress=Math.max(0,Math.min(1,scrollY/distance()));st=Math.max(0,start.findLastIndex(x=>progress+.00001>=x));
    sel=Math.max(0,Math.min(count-1,Math.floor((progress-g0+.00001)/span)));
    if(last!==st){if(mode==='live')report('');if(last>=0&&panels[last].contains(document.activeElement))document.querySelector('#main').focus({preventScroll:true});
      panels.forEach((panel,i)=>{panel.hidden=i!==st;panel.inert=i!==st;links[i].toggleAttribute('data-active',i===st);
        if(i===st)links[i].setAttribute('aria-current','step');else links[i].removeAttribute('aria-current');});
      $('#station-count').textContent=String(st+1).padStart(2,'0')+' / '+total;$('#station-map').setAttribute('aria-label','Station directory, current station '+names[st]);
      post.style.backgroundImage='url("'+panels[st].dataset.poster+'")';post.classList.toggle('product-poster',[2,3,6].includes(place[st]));post.style.backgroundPosition=place[st]===1?'74% center':'';
      document.body.dataset.station=String(st);pin.setAttribute('aria-label','Inspect '+names[st]);last=st;
    }
    if(st===4&&sel!==selection){$('#project-line').textContent=titles[sel];$('.enter-doom').hidden=sel!==doom;selection=sel;}
    $('.journey-progress').style.transform='scaleX('+progress+')';world?.progress(progress,place[st],sel);
  }
  const schedule=()=>{if(!queued&&!fortress){queued=true;requestAnimationFrame(sync);}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
  function hash(){if(fortress)return;if(returning){jump(galleryAt(doom));sync();return;}if(location.hash==='#archive'){location.replace('/portfolio/#archive');return;}
    const k=ids.indexOf(location.hash.slice(1));if(k>=0)jump(landing[k]);sync();}
  // ---- the fortress: a second world behind the D.O.O.M. chamber. Its code and models load only from here.
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function enterFortress(push=true){
    if(crossing||fortress)return;crossing=true;const parts=Promise.all([fetch('/doom/').then(r=>{if(!r.ok)throw Error();return r.text();}),import('./fortress-ui.mjs')]);parts.catch(()=>{});
    try{
      if(notes.open)notes.close();if(chat?.close)chat.close();document.body.classList.add('crossing');
      if(mode==='live'&&!still()&&world){if(st!==4||sel!==doom){const far=Math.abs(progress-galleryAt(doom))>.12;jump(galleryAt(doom),!far);await wait(far?500:900);}sound?.cue('rift');import('./fortress.mjs').then(m=>m.prefetch()).catch(()=>{});await Promise.race([world.breach(),wait(9000)]);}
      else jump(galleryAt(doom));
      const [html,ui]=await parts,page=new DOMParser().parseFromString(html,'text/html'),node=page.querySelector('#fortress');if(!node)throw Error();await ui.styles();
      const covered=mode==='live'&&world&&!still();fortress={};document.documentElement.classList.add('workshop-entering');document.body.append(document.adoptNode(node));history.scrollRestoration='manual';if(push)history.pushState({fortress:true},'','/doom/');document.title=page.title;if(soundOn){await sound.set(false);}
      const settle=()=>{if(!world&&document.documentElement.classList.contains('fortress-guest'))return;++epoch;loading=null;world?.dispose();world=null;document.documentElement.classList.add('fortress-guest');document.documentElement.classList.remove('workshop-entering');document.body.classList.remove('crossing');};
      if(!covered)settle();
      fortress=ui.mount({from:{covered},sound:soundOn,onCovered:settle,async onExit(done){document.title=homeTitle;document.documentElement.classList.add('fortress-exit');document.documentElement.classList.remove('fortress-live','fortress-guest');const soundWas=soundOn;returning=true;jump(galleryAt(doom));fortress=null;sync();last=-1;sync();mode='loading';lost=false;if(still()){returning=false;done();setting();}else{startWorld();await loading;done();}document.documentElement.classList.remove('fortress-exit');history.scrollRestoration='auto';if(soundWas&&world)await sound.set(true);$('.enter-doom').focus({preventScroll:true});}});
    }catch{fortress=null;document.documentElement.classList.remove('workshop-entering','fortress-guest');location.href='/doom/';}
    finally{crossing=false;}
  }
  document.addEventListener('click',e=>{const a=e.target.closest('a[href="/doom/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||fortress)return;e.preventDefault();enterFortress();});
  addEventListener('popstate',()=>{if(location.pathname==='/doom/'&&!fortress)enterFortress(false);});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!ids.includes(a.hash.slice(1)))return;
    e.preventDefault();if(notes.open)notes.close();navigate(a.hash.slice(1));});
  addEventListener('hashchange',hash);if(returning)document.documentElement.classList.add('from-fortress');addEventListener('pageshow',e=>{if(e.persisted){sync();if(!still())world?.pause(false);}});
  function openSheet(name){
    const template=document.getElementById('sheet-'+name);if(!template)return;
    if(!notes.open)sourceFocus=document.activeElement;
    $('.sheet-content').replaceChildren(template.content.cloneNode(true));if(!notes.open)notes.showModal();notes.scrollTop=0;
    if(name==='research'){const select=$('#experiment');select.value=chart;select.onchange=()=>showChart(select.value);showChart(chart);}
  }
  function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
  function source(href,text){const a=el('a',text);a.href=href;return a;}
  function showChart(v){
    chart=v;world?.experiment(v);const target=$('#experiment-result'),{tei,white}=config.research;
    if(v==='white'){
      const [lo,hi]=white.interval,track=el('div',null,'interval-track');track.append(el('i'));
      target.replaceChildren(el('h3','White’s weighted expected score'),el('strong',white.display,'chart-value'),track,
        el('p',Math.round(white.level*100)+'% interval, '+lo+'–'+hi+'%. A draw counts as half a point. The team analyzed '+white.sample+' sampled games: '+white.sampleContext.replace(/\.$/,'').replace(/^./,c=>c.toLowerCase())+'. Platform, period and time controls limit generalization.'),
        source('/projects/white-lies/','Method, attribution and sources ↗'));
      return;
    }
    const horizon=tei.horizons.find(h=>h.id===v)||tei.horizons[0],scale=Math.max(...tei.models.map(m=>m[horizon.id]))*1.1;
    target.replaceChildren(el('h3',tei.label+' · '+horizon.label.toLowerCase()),el('p','Mean absolute error in '+tei.unit+'. Lower values indicate smaller forecast errors.'),
      ...tei.models.map(m=>{const row=el('div',null,'chart-row'),bar=el('i');bar.style.width=m[horizon.id]/scale*42+'%';row.append(el('span',m.name),bar,el('b',m[horizon.id].toFixed(5)));return row;}),
      el('p',tei.scope),source('/projects/tei-snn/','Experiment design and sources ↗'));
  }
  function inspect(k){if(k===6){chat.open();return;}const item=({1:'identity',2:'purpose',3:'capabilities',4:'project-'+slugs[sel],5:'research',8:'awards'})[k];if(item)openSheet(item);}
  $('#station-map').onclick=()=>openSheet('directory');$('.sheet-close').onclick=()=>notes.close();
  notes.addEventListener('close',()=>{if(sourceFocus?.isConnected&&!sourceFocus.closest('[hidden]'))sourceFocus.focus({preventScroll:true});});
  pin.onclick=()=>inspect(place[st]);
  for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>{
    const a=b.dataset.action;
    if(a==='ask')return chat.open();
    if(a==='project')return openSheet('project-'+slugs[sel]);
    if(a==='visor'||a==='explode'||a==='cycle'){
      if(mode!=='live'||still())return openSheet(a==='visor'?'identity':a==='explode'?'purpose':'capabilities');
      if(a==='cycle'){world.cycle();sound?.cue('arm');report('Workcell running its six-part handling sequence.');return;}
      if(a==='visor'){visor=world.toggleVisor();sound?.cue('visor');b.textContent=visor?'Lower visor ↘':'Lift visor ↗';b.setAttribute('aria-pressed',String(visor));}
      if(a==='explode'){exploded=world.toggleExplosion();sound?.cue('rings');b.textContent=exploded?'Assemble rings ↘':'Separate rings ↗';b.setAttribute('aria-pressed',String(exploded));}
    }else openSheet(a);
  };
  for(const b of document.querySelectorAll('[data-gallery]'))b.onclick=()=>jump(galleryAt((sel+Number(b.dataset.gallery)+count)%count));
  addEventListener('jarvis-state',e=>{assistantState=e.detail;world?.setJarvis(assistantState);});
  addEventListener('pagehide',e=>{if(e.persisted){world?.pause(true);return;}++epoch;world?.dispose();});
  hash();setting();
}
if($('#fortress')&&!$('#journey'))import('./fortress-ui.mjs').then(m=>m.mount());
