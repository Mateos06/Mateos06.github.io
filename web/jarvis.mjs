const $=s=>document.querySelector(s);
export function mountJarvis(state){
  const dialog=$('#guide'),launch=$('.guide-launch'),input=$('#question'),status=$('#jarvis-status'),log=$('#transcript'),form=$('#guide-form');
  let history=[],controller,endpoint='',ready=false,busy=false,returnTo,config;
  const set=(s,message)=>{dialog.dataset.state=s;state(s);if(message)status.textContent=message;};
  function configure(){
    return config??=fetch('/jarvis-config.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(x=>{endpoint=x.endpoint;ready=!!endpoint;}).catch(()=>{config=null;ready=false;});
  }
  async function open(){if(dialog.open)return;returnTo=document.activeElement;dialog.showModal();set('INITIALIZING','Connecting to the portfolio assistant…');
    await configure();if(!dialog.open)return;
    input.disabled=!ready;form.querySelector('button').disabled=!ready;
    for(const b of dialog.querySelectorAll('.prompts button'))b.disabled=!ready;
    set(ready?'IDLE':'ERROR',ready?'Ask about Mateos’s work. Answers include portfolio sources.':'JARVIS is offline. The portfolio assistant service has not been configured.');
    if(ready)input.focus({preventScroll:true});
  }
  launch.onclick=open;$('.close-guide').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{controller?.abort();set('DORMANT');if(returnTo?.isConnected)returnTo.focus({preventScroll:true});});
  input.addEventListener('input',()=>{if(!busy)set(input.value?'LISTENING':'IDLE');});
  function message(who,content){
    const box=document.createElement('article'),name=document.createElement('small'),p=document.createElement('p');name.textContent=who;p.textContent=content;box.append(name,p);log.append(box);return box;
  }
  async function send(text){
    text=text.trim();if(!ready||busy||!text)return;
    busy=true;controller=new AbortController();const active=controller;const timer=setTimeout(()=>active.abort('timeout'),54000);
    input.value='';input.disabled=true;form.querySelector('button').disabled=true;message('You',text);let response,full='';
    set('THINKING','Consulting portfolio records…');
    try{
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...history.slice(-6),{role:'user',content:text}]}),signal:active.signal,credentials:'omit'});
      if(!r.ok||!r.headers.get('content-type')?.includes('ndjson'))throw Error(r.status===429?'JARVIS is at its request limit. Please try again shortly.':r.status===503||r.status===404?'JARVIS is offline. Its provider connection needs configuration.':'The assistant service could not complete this request.');
      const reader=r.body.getReader(),decoder=new TextDecoder();let buffer='',ended=false;
      function event(line){if(!line.trim())return;const data=JSON.parse(line);
        if(data.type==='error')throw Error('The provider interrupted the reply. Please try again.');
        if(data.type==='done'){ended=true;return;}
        if(data.type!=='passage')return;
        set('SPEAKING','JARVIS is responding…');response??=message('JARVIS','');
        const p=document.createElement('p');p.textContent=data.text;response.append(p);full+=(full?' ':'')+data.text;
        if(typeof data.path==='string'&&/^\/(?:projects\/[a-z0-9-]+\/|background\/|portfolio\/|research\/|#contact)$/.test(data.path)){
          const a=document.createElement('a');a.href=data.path;a.textContent=(data.title||'Portfolio record')+' ↗';response.append(a);}
        log.scrollTop=log.scrollHeight;
      }
      while(true){const chunk=await reader.read();if(chunk.done)break;buffer+=decoder.decode(chunk.value,{stream:true});
        let n;while((n=buffer.indexOf('\n'))>=0){event(buffer.slice(0,n));buffer=buffer.slice(n+1);}}
      buffer+=decoder.decode();if(buffer)event(buffer);if(!ended||!full)throw Error('The reply was interrupted. Please try again.');
      history=[...history,{role:'user',content:text},{role:'assistant',content:full.slice(0,1100)}].slice(-6);set('SUCCESS','Response complete.');
    }catch(e){if(dialog.open)set('ERROR',active.signal.aborted?'The request timed out. Please try again.':e.message||'JARVIS is unavailable.');}
    finally{clearTimeout(timer);busy=false;controller=null;input.disabled=!ready;form.querySelector('button').disabled=!ready;}
  }
  form.onsubmit=e=>{e.preventDefault();send(input.value);};for(const b of dialog.querySelectorAll('.prompts button'))b.onclick=()=>send(b.textContent);
  return {open};
}
