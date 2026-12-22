import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './index.mjs';
import {records} from './knowledge.mjs';
const origin='https://mateossharka.me',binding={limit:async()=>({success:true})};
const env={LLM_PROVIDER:'openai',LLM_MODEL:'local-protocol-fixture',ALLOWED_ORIGINS:origin,JARVIS_LIMIT:binding,JARVIS_BUDGET:binding};
const request=(messages=[{role:'user',content:'What is D.O.O.M. and what was Mateos responsible for?'}],extra={})=>new Request('https://local.example/api/jarvis',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify({messages})});
test('Deployment requires an explicit provider, secret and both usage bindings',async()=>{
  assert.equal((await worker.fetch(request(),env)).status,503);
  assert.equal((await worker.fetch(request(undefined,{Origin:'https://unlisted.example'}),env)).status,403);
  assert.equal((await worker.fetch(request(),{...env,LLM_API_KEY:'fixture',JARVIS_LIMIT:{limit:async()=>({success:false})}})).status,429);
  assert.equal((await worker.fetch(request([{role:'assistant',content:'invalid first role'}]),{...env,LLM_API_KEY:'fixture'})).status,400);
});
test('Portfolio passages pass through retrieval, provider stream, grounding review and server-owned citations',async t=>{
  const record=records.find(r=>r.title.startsWith('D.O.O.M.')&&r.title.includes('contribution'));
  const text='Mateos built the model comparison and clustering experiments.';
  let calls=0;
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(url,'https://api.openai.com/v1/chat/completions');const body=JSON.parse(opts.body);calls++;
    if(body.stream){
      assert.match(body.messages[0].content,/Model Arena/);
      const line=JSON.stringify({id:record.id,text})+'\n';
      return new Response('data: '+JSON.stringify({choices:[{delta:{content:line}}]})+'\n\ndata: [DONE]\n\n');
    }
    return Response.json({choices:[{message:{content:'YES'}}]});
  });
  const r=await worker.fetch(request([{role:'user',content:'Tell me about D.O.O.M.'},{role:'assistant',content:'A team project.'},{role:'user',content:'Which model experiments were his?'}]),{...env,LLM_API_KEY:'fixture'});
  const events=(await r.text()).trim().split('\n').map(JSON.parse);
  assert.equal(calls,2);assert.equal(events[0].text,text);assert.equal(events[0].path,'/projects/doom/');assert.equal(events.at(-1).type,'done');
});
test('Unverified model output is withheld',async t=>{
  const record=records.find(r=>r.title.startsWith('D.O.O.M.'));
  t.mock.method(globalThis,'fetch',async(_,opts)=>JSON.parse(opts.body).stream
    ?new Response('data: '+JSON.stringify({choices:[{delta:{content:JSON.stringify({id:record.id,text:'An unsupported statement.'})}}]})+'\n\ndata: [DONE]\n')
    :Response.json({choices:[{message:{content:'NO'}}]}));
  const r=await worker.fetch(request(),{...env,LLM_API_KEY:'fixture'});const result=await r.text();assert.match(result,/enough verified/);assert.doesNotMatch(result,/unsupported statement/);
});
test('Gemini provider uses the OpenAI-compatible endpoint with a server-side bearer key and no thinking budget',async t=>{
  const record=records.find(r=>r.title.startsWith('D.O.O.M.')&&r.title.includes('contribution'));
  const urls=new Set();
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    urls.add(url);const body=JSON.parse(opts.body);
    assert.equal(opts.headers.Authorization,'Bearer gemini-fixture');assert.equal(body.model,'gemini-3.5-flash-lite');assert.equal(body.reasoning_effort,'none');
    return body.stream
      ?new Response('data: '+JSON.stringify({choices:[{delta:{content:JSON.stringify({id:record.id,text:'A grounded passage.'})+'\n'}}]})+'\n\ndata: [DONE]\n\n')
      :Response.json({choices:[{message:{content:'Yes.'}}]});
  });
  const r=await worker.fetch(request([{role:'user',content:'Tell me about D.O.O.M.'},{role:'assistant',content:'A team project.'},{role:'user',content:'Which model experiments were his?'}]),{...env,LLM_PROVIDER:'gemini',LLM_MODEL:'gemini-3.5-flash-lite',LLM_API_KEY:'gemini-fixture'});
  const events=(await r.text()).trim().split('\n').map(JSON.parse);
  assert.deepEqual([...urls],['https://generativelanguage.googleapis.com/v1beta/openai/chat/completions']);
  assert.equal(events[0].text,'A grounded passage.');assert.equal(events.at(-1).type,'done');
});
test('Provider billing or credential failures surface as a configuration outage',async t=>{
  for(const status of [401,402,403]){
    t.mock.method(globalThis,'fetch',async()=>new Response('{}',{status}));
    assert.equal((await worker.fetch(request(),{...env,LLM_PROVIDER:'gemini',LLM_API_KEY:'fixture'})).status,503);
    t.mock.restoreAll();
  }
  assert.equal((await worker.fetch(request(),{...env,LLM_PROVIDER:'toString',LLM_API_KEY:'fixture'})).status,503);
});
