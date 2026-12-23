const $=s=>document.querySelector(s);
const safePath=/^\/(?:projects\/[a-z0-9-]+\/|background\/|portfolio\/|research\/|#contact)$/;
const stop=new Set('a an and are as at be by can did do does for from has have he his how i in is it me of on or tell that the this to was what when where which who why with you your about mateos sharka'.split(' '));
const words=s=>(s.toLowerCase().normalize('NFKD').replace(/(?:\p{L}\.){2,}/gu,m=>m.replaceAll('.','')+' ').match(/[\p{L}\p{N}]{2,}/gu)||[]).filter(w=>!stop.has(w));

// Offline knowledge search over /knowledge.json: [title, keywords, path, text] rows generated from approved content.
// Used when the live assistant is unconfigured, unreachable or rate limited. It quotes records verbatim and never generates text.
function search(rows,question,context){
  const q=new Set(words(question)),c=new Set(words(context));if(!q.size)return [];
  const df=t=>rows.filter(r=>(r[0]+' '+r[1]+' '+r[3]).toLowerCase().includes(t)).length;
  return rows.map(r=>{
    const title=new Set(words(r[0])),keys=new Set(words(r[1])),body=new Set(words(r[3]));let score=0;
    for(const t of new Set([...q,...c])){const w=(q.has(t)?1:.25)*Math.log(1+rows.length/(1+df(t)));score+=w*((title.has(t)?4:0)+(keys.has(t)?2:0)+(body.has(t)?1:0));}
    return {r,score};
  }).filter(x=>x.score>1.2).sort((a,b)=>b.score-a.score).slice(0,2).map(x=>x.r);
}
function excerpt(text){const sentences=text.match(/\S.*?(?:[.!?]+(?:\s|$)|$)/gs)||[text];let out='';for(const s of sentences){if((out+s).length>320&&out)break;out+=s;}return out.trim();}

export function mountJarvis(state){
  const dialog=$('#guide'),launch=$('.guide-launch'),input=$('#question'),status=$('#jarvis-status'),log=$('#transcript'),form=$('#guide-form'),send_=form.querySelector('button');
  let history=[],controller,endpoint='',live=false,busy=false,returnTo,config,knowledge;
  const set=(s,message)=>{dialog.dataset.state=s;state(s);if(message)status.textContent=message;};
  function configure(){
    return config??=fetch('/jarvis-config.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(x=>{endpoint=x.endpoint;live=!!endpoint;}).catch(()=>{config=null;live=false;});
  }
  function records(){return knowledge??=fetch('/knowledge.json').then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>{knowledge=null;return [];});}
  function enable(on){input.disabled=!on;send_.disabled=!on;for(const b of dialog.querySelectorAll('.prompts button'))b.disabled=!on;}
  async function open(){if(dialog.open)return;returnTo=document.activeElement;dialog.showModal();set('INITIALIZING','Connecting to the portfolio assistant…');
    await configure();if(!dialog.open)return;
    enable(true);
    set('IDLE',live?'Ask about Mateos’s work. Answers include portfolio sources.':'The live assistant is offline. Questions are answered by searching published portfolio records.');
    input.focus({preventScroll:true});
  }
  launch.onclick=open;$('.close-guide').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{controller?.abort();set('DORMANT');if(returnTo?.isConnected)returnTo.focus({preventScroll:true});});
  input.addEventListener('input',()=>{if(!busy)set(input.value?'LISTENING':'IDLE');});
  function message(who,content){
    const box=document.createElement('article'),name=document.createElement('small'),p=document.createElement('p');name.textContent=who;p.textContent=content;box.append(name);if(content)box.append(p);log.append(box);log.scrollTop=log.scrollHeight;return box;
  }
  function cite(box,title,path){
    if(typeof path!=='string'||!safePath.test(path))return;
    const a=document.createElement('a');a.href=path;a.textContent=(title||'Portfolio record')+' ↗';box.append(a);
  }
  async function offline(text,reason){
    set('THINKING','Searching portfolio records…');
    const rows=await records(),found=search(rows,text,history.filter(m=>m.role==='user').map(m=>m.content).join(' '));
    const box=message('JARVIS · offline search','');
    const note=document.createElement('p');note.className='jarvis-note';note.textContent=reason+(found.length?' These published records match your question:':'');box.append(note);
    if(!found.length){const p=document.createElement('p');p.textContent='No published record matches that question. Try a project name, research topic or skill.';box.append(p);}
    for(const [title,,path,body] of found){const p=document.createElement('p');p.textContent=excerpt(body);box.append(p);cite(box,title,path);}
    log.scrollTop=log.scrollHeight;set('SUCCESS',found.length?'Offline search complete.':'No matching record.');
  }
  async function send(text){
    text=text.trim();if(busy||!text)return;
    busy=true;enable(false);input.value='';message('You',text);
    if(!live){try{await offline(text,'The live assistant is offline.');}finally{busy=false;enable(true);}return;}
    controller=new AbortController();const active=controller;const timer=setTimeout(()=>active.abort('timeout'),54000);
    let response,full='',reason='';
    set('THINKING','Consulting portfolio records…');
    try{
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...history.slice(-6),{role:'user',content:text}]}),signal:active.signal,credentials:'omit'});
      if(!r.ok||!r.headers.get('content-type')?.includes('ndjson')){
        reason=r.status===429?'JARVIS is at its request limit.':r.status===400||r.status===413?'':'The live assistant is unavailable.';
        throw Error(reason||'JARVIS could not read that question. Try a shorter one.');
      }
      const reader=r.body.getReader(),decoder=new TextDecoder();let buffer='',ended=false;
      function event(line){if(!line.trim())return;const data=JSON.parse(line);
        if(data.type==='error'){reason='The live reply was interrupted.';throw Error(reason);}
        if(data.type==='done'){ended=true;return;}
        if(data.type!=='passage')return;
        set('SPEAKING','JARVIS is responding…');response??=message('JARVIS','');
        const p=document.createElement('p');p.textContent=data.text;response.append(p);full+=(full?' ':'')+data.text;cite(response,data.title,data.path);
        log.scrollTop=log.scrollHeight;
      }
      while(true){const chunk=await reader.read();if(chunk.done)break;buffer+=decoder.decode(chunk.value,{stream:true});
        let n;while((n=buffer.indexOf('\n'))>=0){event(buffer.slice(0,n));buffer=buffer.slice(n+1);}}
      buffer+=decoder.decode();if(buffer)event(buffer);
      if(!ended||!full){reason='The live reply was interrupted.';throw Error(reason);}
      history=[...history,{role:'user',content:text},{role:'assistant',content:full.slice(0,1100)}].slice(-6);set('SUCCESS','Response complete.');
    }catch(e){
      if(!dialog.open)return;
      // Fall back to the offline search unless the request itself was invalid or the visitor closed the dialog.
      if(reason||e instanceof TypeError||active.signal.reason==='timeout'){
        if(response)response.append(Object.assign(document.createElement('p'),{className:'jarvis-note',textContent:'The reply stopped early.'}));
        else await offline(text,(reason||(active.signal.aborted?'The live assistant timed out.':'The live assistant could not be reached.')));
      }else set('ERROR',e.message||'JARVIS is unavailable.');
    }
    finally{clearTimeout(timer);busy=false;controller=null;enable(true);if(dialog.open&&!input.disabled)input.focus({preventScroll:true});}
  }
  form.onsubmit=e=>{e.preventDefault();send(input.value);};for(const b of dialog.querySelectorAll('.prompts button'))b.onclick=()=>send(b.textContent);
  return {open};
}
