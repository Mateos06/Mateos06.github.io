import { mountJarvis } from './jarvis.mjs';
const $=s=>document.querySelector(s);
const menu=$('#menu-button'),list=$('#menu-list');
if(menu){
  const close=()=>{menu.setAttribute('aria-expanded','false');list.hidden=true;};
  menu.onclick=()=>{const open=list.hidden;list.hidden=!open;menu.setAttribute('aria-expanded',String(open));};
  list.addEventListener('click',close);document.addEventListener('click',e=>{if(!e.target.closest('header'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){close();menu.focus();}});
}
const chat=mountJarvis(state=>window.dispatchEvent(new CustomEvent('jarvis-state',{detail:state})));
if($('#journey')){
  const ids=['entrance','about','heart','arm','work','research','jarvis','contact'],start=[0,.1,.25,.40,.55,.75,.85,.95],
    landing=[0,.16,.316,.466,.562,.805,.892,1],names=['Entrance','Identity','Purpose','Capabilities','Projects','Research','JARVIS','Contact'],
    slugs=['agrosmart','doom','tei-snn','white-lies','vroyt','graft','energyshield','kantora'],
    panels=ids.map(id=>document.getElementById(id)),links=[...document.querySelectorAll('.route-controls nav a')],
    titles=JSON.parse($('#project-list').textContent),notes=$('#notes'),post=$('.world-poster'),pin=$('#spatial-pin'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  let manual=null,world,loading,epoch=0,last=-1,selection=-1,progress=0,st=0,sel=0,queued=false,mode='loading',sourceFocus,assistantState='DORMANT',lost=false,visor=false,exploded=false,chart='h5';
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
    if(loading||world&&!lost||still())return;
    const token=++epoch;mode='loading';lost=false;document.body.dataset.world=mode;
    loading=(async()=>{
      try{
        const {createWorld}=await import('./world.mjs');if(token!==epoch||still())return;
        const ready=await createWorld($('#world'),{
          error:fallback,
          pin(x,y,v){pin.hidden=!v||still()||mode!=='live'||x<.07||x>.93||y<.16||y>.73;pin.style.left=x*100+'%';pin.style.top=y*100+'%';},
          inspect(k,i){if(k===4&&Number.isInteger(i)){jump(.55+(i+.5)*.025);sel=i;openSheet('project-'+slugs[i]);}else inspect(k);}
        },{progress,station:st,selected:sel,still:still()});
        if(token!==epoch){ready.dispose();return;}
        world=ready;world.progress(progress,st,sel);world.setJarvis(assistantState);
        if(still()){world.pause(true);return;}
        if(!lost){mode='live';document.body.dataset.world=mode;report('');}
      }catch{if(token===epoch)fallback('Live 3D could not start on this device.');}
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
  motion.addEventListener('change',setting);
  function sync(){
    queued=false;progress=Math.max(0,Math.min(1,scrollY/distance()));st=Math.max(0,start.findLastIndex(x=>progress+.00001>=x));
    sel=Math.max(0,Math.min(7,Math.floor((progress-.55+.00001)/.025)));
    if(last!==st){if(mode==='live')report('');if(last>=0&&panels[last].contains(document.activeElement))document.querySelector('#main').focus({preventScroll:true});
      panels.forEach((panel,i)=>{panel.hidden=i!==st;panel.inert=i!==st;links[i].toggleAttribute('data-active',i===st);
        if(i===st)links[i].setAttribute('aria-current','step');else links[i].removeAttribute('aria-current');});
      $('#station-count').textContent='0'+(st+1)+' / 08';$('#station-map').setAttribute('aria-label','Station directory, current station '+names[st]);
      post.style.backgroundImage='url("'+panels[st].dataset.poster+'")';post.classList.toggle('product-poster',[1,2,3,6].includes(st));
      document.body.dataset.station=String(st);pin.setAttribute('aria-label','Inspect '+names[st]);last=st;
    }
    if(st===4&&sel!==selection){$('#project-line').textContent=titles[sel];selection=sel;}
    $('.journey-progress').style.transform='scaleX('+progress+')';world?.progress(progress,st,sel);
  }
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(sync);}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
  function hash(){if(location.hash==='#archive'){location.replace('/portfolio/#archive');return;}
    const k=ids.indexOf(location.hash.slice(1));if(k>=0)jump(landing[k]);sync();}
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!ids.includes(a.hash.slice(1)))return;
    e.preventDefault();if(notes.open)notes.close();navigate(a.hash.slice(1));});
  addEventListener('hashchange',hash);addEventListener('pageshow',e=>{if(e.persisted){sync();if(!still())world?.pause(false);}});
  function openSheet(name){
    const template=document.getElementById('sheet-'+name);if(!template)return;
    if(!notes.open)sourceFocus=document.activeElement;
    $('.sheet-content').replaceChildren(template.content.cloneNode(true));if(!notes.open)notes.showModal();notes.scrollTop=0;
    if(name==='research'){const select=$('#experiment');select.value=chart;select.onchange=()=>showChart(select.value);showChart(chart);}
  }
  function showChart(v){
    chart=v;world?.experiment(v);const target=$('#experiment-result');
    const white=v==='white',h20=v==='h20',values=h20?[.46345,.45104,.47510]:[.19481,.18772,.18710];
    target.innerHTML=white?'<h3>White’s weighted expected score</h3><strong class="chart-value">51.776%</strong><div class="interval-track"><i></i></div><p>95% interval, 51.653–51.899%. A draw counts as half a point. The team sampled 836,070 games from March 2025. Platform, period and time controls limit generalization.</p><a href="/projects/white-lies/">Method, attribution and sources ↗</a>':'<h3>Pooled historical EUR/ALL error</h3><p>Mean absolute error in ALL. Lower values indicate smaller forecast errors.</p>'+values.map((n,i)=>'<div class="chart-row"><span>'+['AR(2)','Binary LIF','Hybrid LIF'][i]+'</span><i style="width:'+n/(h20?.52:.22)*42+'%"></i><b>'+n.toFixed(5)+'</b></div>').join('')+'<p>Development folds only. Rankings vary by period and horizon. The independent prospective test remained unscored in v0.4.</p><a href="/projects/tei-snn/">Experiment design and sources ↗</a>';
  }
  function inspect(k){if(k===6){chat.open();return;}const item=({1:'identity',2:'purpose',3:'capabilities',4:'project-'+slugs[sel],5:'research'})[k];if(item)openSheet(item);}
  $('#station-map').onclick=()=>openSheet('directory');$('.sheet-close').onclick=()=>notes.close();
  notes.addEventListener('close',()=>{if(sourceFocus?.isConnected&&!sourceFocus.closest('[hidden]'))sourceFocus.focus({preventScroll:true});});
  pin.onclick=()=>inspect(st);
  for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>{
    const a=b.dataset.action;
    if(a==='ask')return chat.open();
    if(a==='project')return openSheet('project-'+slugs[sel]);
    if(a==='visor'||a==='explode'||a==='cycle'){
      if(mode!=='live'||still())return openSheet(a==='visor'?'identity':a==='explode'?'purpose':'capabilities');
      if(a==='cycle'){world.cycle();report('Workcell running its six-part handling sequence.');return;}
      if(a==='visor'){visor=world.toggleVisor();b.textContent=visor?'Lower visor ↘':'Lift visor ↗';b.setAttribute('aria-pressed',String(visor));}
      if(a==='explode'){exploded=world.toggleExplosion();b.textContent=exploded?'Assemble rings ↘':'Separate rings ↗';b.setAttribute('aria-pressed',String(exploded));}
    }else openSheet(a);
  };
  for(const b of document.querySelectorAll('[data-gallery]'))b.onclick=()=>jump(.55+(((sel+Number(b.dataset.gallery)+8)%8)+.5)*.025);
  addEventListener('jarvis-state',e=>{assistantState=e.detail;world?.setJarvis(assistantState);});
  addEventListener('pagehide',e=>{if(e.persisted){world?.pause(true);return;}++epoch;world?.dispose();});
  hash();setting();
}
