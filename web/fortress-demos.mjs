// What every exhibit can do, without any drawing. Each demo has a starting state, its controls, a change function and a plain reading of the result.
// The 3D exhibit and the written page both use these, so they always show the same numbers.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pct=(x,n=1)=>(x*100).toFixed(n)+'%',int=n=>Math.round(n).toLocaleString('en-US'),signed=n=>(n<0?'−':'+')+int(Math.abs(n)),dollars=c=>'$'+(c/100).toFixed(2);
const steps=(id,label,options,value)=>({id,type:'steps',label,options,value}),range=(id,label,min,max,step,value,text)=>({id,type:'range',label,min,max,step,value,text}),choice=(id,label,options,value)=>({id,type:'choice',label,options,value}),button=(id,label)=>({id,type:'button',label});
const basic=(s,id,v)=>({...s,[id]:typeof s[id]==='number'?Number(v):v});

// ---- a wine benchmark, saved step by step
const doom={start:()=>({step:0}),controls:s=>[steps('step','Stage',['Question','Plan','Train','Holdout','Clusters'],s.step)],set:basic,
  read(s,d){const {wine,models,holdout:h,clusters:c}=d,right=h.matrix.reduce((n,r,i)=>n+r[i],0),all=h.matrix.flat().reduce((a,b)=>a+b,0);return [
    {head:'“Can chemistry tell these three wines apart?”',rows:[['Rows',int(wine.rows)],['Measurements',String(wine.inputs)]]},
    {head:'The plan waits for a yes',rows:[['Training rows',String(wine.train)],['Rows locked away',String(wine.holdout)],['Folds','5'],['Baseline','always included']]},
    {head:'Three candidates, five folds',rows:models.map(m=>[m.name,m.mean.toFixed(3)+' ± '+m.std.toFixed(3)]),note:'Macro F1, averaged over five folds.'},
    {head:`${right} of ${all} held-out wines right`,rows:[['Macro F1',h.f1.toFixed(3)],['Baseline',h.baseline.toFixed(3)]],note:'Opened once, after the model was chosen.'},
    {head:'Three natural groups',rows:[['Best number of clusters',String(c.k)],['Silhouette',c.silhouette[c.k].toFixed(3)],['Variance shown',(c.variance[0]+c.variance[1]).toFixed(1)+'%']],note:'K-Means, without seeing the labels.'}][s.step];}};

const oncologic={start:d=>({threshold:d.threshold,rule:false}),controls:s=>[range('threshold','Call it malignant from',.01,.99,.01,s.threshold,pct(s.threshold,0)+' risk'),choice('rule','Decide with',[['model','The model'],['rule','Perimeter only']],s.rule?'rule':'model')],set:(s,id,v)=>id==='rule'?{...s,rule:v==='rule'}:{...s,threshold:clamp(Number(v),.01,.99),rule:false},
  flagged:(s,c)=>s.rule?c[2]===1:c[0]>=s.threshold,
  read(s,d){const f=d.cases.filter(c=>this.flagged(s,c)),m=d.cases.filter(c=>c[1]).length,hit=f.filter(c=>c[1]).length;return {head:`${hit} of ${m} malignant cases found`,rows:[['Missed',String(m-hit)],['False alarms',String(f.length-hit)],['Precision',f.length?pct(hit/f.length):'none flagged']],note:s.rule?'The rule flags a tumour when its worst perimeter is large.':s.threshold===d.threshold?'0.30 is the threshold the project froze before testing.':'The project froze its threshold at 0.30.'};}};

export const km=(a,b)=>{const r=Math.PI/180,h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(h));};
const agrosmart={start:()=>({relevance:5,availability:3,distance:2}),controls:s=>[['relevance','Has the right product'],['availability','Has it in stock'],['distance','Is close to the farm']].map(([id,label])=>range(id,label,0,10,1,s[id],String(s[id]))),set:basic,
  rank(s,d){const total=s.relevance+s.availability+s.distance||1;return d.suppliers.map(([name,r,a,lat,lon],i)=>{const far=km(d.farm,[lat,lon]);return {i,name,relevance:r,availability:a,far,score:(s.relevance*r+s.availability*a+s.distance*clamp(1-far/40))/total};}).sort((a,b)=>b.score-a.score);},
  read(s,d){const r=this.rank(s,d);return {head:`${r[0].name} comes first`,rows:r.map(q=>[q.name,`${q.score.toFixed(2)} · ${q.far.toFixed(0)} km`]),note:s.relevance+s.availability+s.distance?'Scores run from 0 to 1.':'Give at least one question some weight.'};}};

const kantora={start:()=>({step:0}),controls:s=>[steps('step','Stage',['Start','Report','Approve','Publish'],s.step)],set:basic,
  view:(s,d)=>({reported:s.step>0?d.reported:null,approved:s.step>1?d.reported:null,client:s.step>2?d.reported:d.before}),
  read(s,d){const v=this.view(s,d);return {head:['The client sees 45%','An engineer reports 65%','A manager approves it','The client now sees 65%'][s.step],rows:[['Reported on site',v.reported?v.reported+'%':'nothing new'],['Approved inside',v.approved?v.approved+'%':s.step?'waiting for review':'nothing new'],['Portfolio average',v.approved?d.portfolio+'%':'unchanged'],['Shown to the client',v.client+'%']],note:s.step===2?'Approval changes the internal number only.':'Nothing reaches the client until someone publishes it.'};}};

// ---- draws from the measured outcome shares; the balance shows the running average
const whiteLies={start:()=>({n:0,w:0,d:0,l:0}),controls:s=>[button('1','Play one game'),button('100','Play 100'),button('10000','Play 10,000'),...(s.n?[button('reset','Start again')]:[])],
  set(s,id,_,d,rnd=Math.random){if(id==='reset')return this.start();const o={...s};for(let i=0;i<Number(id);i++){const r=rnd();o.n++;if(r<d.win)o.w++;else if(r<d.win+d.draw)o.d++;else o.l++;}return o;},
  score:s=>s.n?(s.w+s.d/2)/s.n:.5,
  read(s,d){return {head:s.n?`White takes ${pct(this.score(s),2)} of the points`:'Even, until someone plays',rows:[['Games played',int(s.n)],['White wins',int(s.w)],['Draws',int(s.d)],['Black wins',int(s.l)]],note:`The study measured ${pct(d.score,3)}, with a 95% interval of ${pct(d.ci[0],3)} to ${pct(d.ci[1],3)}.`};}};

const brainDrain={start:d=>({year:d.years.at(-1)[0]}),controls:(s,d)=>[range('year','Year',d.years[0][0],d.years.at(-1)[0],1,s.year,String(s.year))],set:basic,
  read(s,d){const [y,p,m,u]=d.years.find(q=>q[0]===s.year),base=d.years[0][1];return {head:`${(p/1e6).toFixed(2)} million people in ${y}`,rows:[['Since 2000',y===d.years[0][0]?'starting point':(p<base?'−':'+')+pct(Math.abs(p/base-1))],['Net migration that year',signed(m)],['Unemployment',u.toFixed(1)+'%']],note:'Population change also includes births and deaths.'};}};

// ---- an invented mountain: height, slope, wind and dryness
const peaks=[[-.30,.22,.17,.62],[.36,-.10,.15,.44],[.02,-.46,.13,.22],[-.55,-.30,.12,.20],[.40,.48,.15,.26]];
export const height=(x,y)=>{let h=0;for(const [a,b,r,k] of peaks)h+=k*Math.exp(-((x-a)**2+(y-b)**2)/(2*r*r));h+=.018*Math.sin(x*17+y*5)*Math.cos(y*13-x*4);return Math.max(0,h*(1-.9*clamp((Math.hypot(x,y)-.72)/.28)));};
export function fireRisk(x,y,{wind,dry}){const e=.02,gx=(height(x+e,y)-height(x-e,y))/(2*e),gy=(height(x,y+e)-height(x,y-e))/(2*e),a=wind*Math.PI/180,push=clamp((gx*Math.sin(a)+gy*Math.cos(a))*.55,-.5,1),h=height(x,y);return clamp((dry/100)*(.38+.8*push+.45*clamp(Math.hypot(gx,gy)*.35)-.35*clamp((h-.45)*3)));}
const compass=a=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(((a%360)+360)%360/45)%8];
const vroyt={start:()=>({wind:60,dry:62}),controls:s=>[range('wind','Wind blows towards',0,359,1,s.wind,compass(s.wind)),range('dry','Dryness of the ground',0,100,1,s.dry,s.dry+'%')],set:basic,
  read(s){let n=0,hi=0,mid=0;for(let i=0;i<40;i++)for(let j=0;j<40;j++){const x=(i+.5)/20-1,y=(j+.5)/20-1;if(Math.hypot(x,y)>.95)continue;n++;const r=fireRisk(x,y,s);if(r>.6)hi++;else if(r>.35)mid++;}return {head:hi/n>.12?'Crews should watch the windward slopes':hi+mid?'Some slopes need watching':'The hills are quiet',rows:[['High risk',pct(hi/n,0)+' of the relief'],['Moderate risk',pct(mid/n,0)+' of the relief']],note:'A simple rule made for this exhibit. It is not the team’s model.'};}};

const energyshield={start:()=>({seen:0}),controls:(s,d)=>[button('next',s.seen<d.units.length?(s.seen?'Next inspection':'Start with the highest risk'):'All twelve visited'),...(s.seen?[button('reset','Start again')]:[])],set:(s,id,_,d)=>id==='reset'?{seen:0}:{seen:Math.min(d.units.length,s.seen+1)},
  read(s,d){const u=d.units[s.seen-1];if(!u)return {head:'Twelve meters, one inspector',rows:[['High risk',String(d.units.filter(x=>x.level==='High').length)],['Medium risk',String(d.units.filter(x=>x.level==='Medium').length)],['Low risk',String(d.units.filter(x=>x.level==='Low').length)]],note:'The order comes from the risk score.'};return {head:`Visit ${s.seen}: flat ${u.id}`,rows:[['Risk score',u.risk.toFixed(0)+' of 100'],['Records per day',u.actual.toFixed(1)+' kWh'],['Expected per day',u.expected.toFixed(1)+' kWh'],['Days well below',`${u.low} of ${u.readings}`]],note:u.level==='Low'?'Normal use. An inspection here would be wasted.':'A reason to visit. It does not prove theft or a fault.'};}};

const graftSteps=[['Eva Stone is “Ready with Support”',[['Source','an old tracker row'],['Evidence','not checked yet']],'Case ONB-005 opens with a status that somebody typed.'],
  ['The reports are collected',[['Technical Lead','report E3'],['Line Manager','report E4']],'Originals are stored unchanged.'],
  ['Every quote is checked',[['Verified','quotes found word for word'],['Rejected','one invented claim']],'A quote that is not in the source never reaches the case.'],
  ['Two reports disagree',[['Line Manager','reports closure'],['Technical Lead','two complex scenarios still uncovered']],'Same day, opposite conclusions. The rule raises a conflict.'],
  ['Someone owns the next step',[['Task','cover the two scenarios'],['Has','an owner and a due date']],'A conflict becomes work, not an argument.'],
  ['The technical owner decides',[['Decision','keep open'],['Decided by','a person, with the evidence linked']],'The model proposes. It never signs off.']];
const graft={start:()=>({step:0}),controls:s=>[steps('step','Stage',['Status','Collect','Verify','Compare','Assign','Decide'],s.step)],set:basic,read:s=>({head:graftSteps[s.step][0],rows:graftSteps[s.step][1],note:graftSteps[s.step][2]})};

// ---- the project’s own graph and both of its shortest-path searches
export function search(d,from,to,informed){const pos=new Map(d.places.map(p=>[p[0],p])),near=new Map(d.places.map(p=>[p[0],[]]));for(const [a,b,w] of d.roads){near.get(a).push([b,w]);near.get(b).push([a,w]);}
  const far=(a,b)=>Math.hypot(pos.get(a)[2]-pos.get(b)[2],pos.get(a)[3]-pos.get(b)[3]),scale=informed?Math.min(...d.roads.map(([a,b,w])=>w/far(a,b))):0,g=new Map([[from,0]]),back=new Map(),open=[[scale*far(from,to),0,from]],done=[];let order=1;
  while(open.length){let k=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[k][0]||open[i][0]===open[k][0]&&open[i][1]<open[k][1])k=i;const [,,n]=open.splice(k,1)[0];if(done.includes(n))continue;done.push(n);if(n===to)break;for(const [m,w] of near.get(n)){if(done.includes(m))continue;const c=g.get(n)+w;if(c<(g.get(m)??Infinity)){g.set(m,c);back.set(m,n);open.push([c+scale*far(m,to),order++,m]);}}}
  const path=[to];while(back.has(path[0]))path.unshift(back.get(path[0]));return {path,cost:g.get(to),visited:done};}
const ambulance={start:()=>({patient:12,method:'astar',trips:0}),controls:(s,d)=>[choice('patient','Patient at',d.places.filter(p=>!p[4]).map(p=>[String(p[0]),p[1]]),String(s.patient)),choice('method','Find the route with',[['dijkstra','Dijkstra'],['astar','A*']],s.method),button('go','Send the ambulance')],
  set:(s,id,v)=>id==='go'?{...s,trips:s.trips+1}:id==='patient'?{...s,patient:Number(v)}:{...s,method:v},
  plan(s,d){const from=d.places.filter(p=>p[4]).map(p=>p[0]),run=m=>from.map(h=>({h,...search(d,h,s.patient,m)})).sort((a,b)=>a.cost-b.cost)[0];const all={dijkstra:run(false),astar:run(true)};return {...all[s.method],all};},
  read(s,d){const p=this.plan(s,d),name=n=>d.places.find(q=>q[0]===n)[1];return {head:`Leaves from ${name(p.h)}`,rows:[['Travel cost',String(p.cost)],['Route',p.path.slice(1).map(name).join(', ')],['Dijkstra visited',p.all.dijkstra.visited.length+' places'],['A* visited',p.all.astar.visited.length+' places']],note:'Both methods return the same cost. A* tries to look at fewer places.'};}};

const uniassist={start:()=>({word:4,method:3}),controls:(s,d)=>[choice('word','Word',d.words.map((w,i)=>[String(i),w[0]]),String(s.word)),choice('method','Method',d.vocabulary.map((v,i)=>[String(i),v[0]]),String(s.method))],set:(s,id,v)=>({...s,[id]:Number(v)}),
  read(s,d){const w=d.words[s.word],v=d.vocabulary[s.method];return {head:s.method?`${w[0]} becomes ${w[s.method]}`:`${w[0]} stays as it is`,rows:[['Porter',w[1]],['Snowball',w[2]],['Lancaster',w[3]],['Distinct words left',int(v[1])]],note:`The corpus has ${int(d.tokens)} tokens. A harsher cut merges more words and makes more mistakes.`};}};

// ---- the four engines, as written in the project
const price=(products,id)=>products.find(p=>p[0]===id)[2];
export const engines={
  Imperative(products,cart){let subtotal=0,count=0;for(let i=0;i<cart.length;i++){for(let j=0;j<products.length;j++){if(products[j][0]===cart[i].id){subtotal+=products[j][2]*cart[i].qty;count+=cart[i].qty;break;}}}let rate=0;if(subtotal>=20000)rate=20;else if(subtotal>=10000)rate=10;const discount=Math.round(subtotal*rate/100);return {subtotal,rate,discount,total:subtotal-discount,count};},
  Procedural(products,cart){function calculateSubtotal(){let s=0;for(const item of cart)s+=price(products,item.id)*item.qty;return s;}function countItems(){let c=0;for(const item of cart)c+=item.qty;return c;}function getDiscountRate(s){if(s>=20000)return 20;if(s>=10000)return 10;return 0;}function calculateDiscount(s,r){return Math.round(s*r/100);}
    const subtotal=calculateSubtotal(),rate=getDiscountRate(subtotal),discount=calculateDiscount(subtotal,rate);return {subtotal,rate,discount,total:subtotal-discount,count:countItems()};},
  'Object-oriented'(products,cart){class CartItem{#qty;constructor(p,q){this.price=p;this.#qty=q;}get qty(){return this.#qty;}getTotal(){return this.price*this.#qty;}}class DiscountRule{rate(){return 0;}amount(s){return Math.round(s*this.rate()/100);}}class StandardDiscount extends DiscountRule{rate(){return 10;}}class PremiumDiscount extends DiscountRule{rate(){return 20;}}
    class ShoppingCart{#items;constructor(items){this.#items=items.map(i=>new CartItem(price(products,i.id),i.qty));}summarize(){let subtotal=0,count=0;for(const item of this.#items){subtotal+=item.getTotal();count+=item.qty;}const rule=subtotal>=20000?new PremiumDiscount():subtotal>=10000?new StandardDiscount():new DiscountRule(),discount=rule.amount(subtotal);return {subtotal,rate:rule.rate(),discount,total:subtotal-discount,count};}}return new ShoppingCart(cart).summarize();},
  Functional(products,cart){const pipe=(...f)=>x=>f.reduce((v,fn)=>fn(v),x),sum=v=>v.reduce((a,b)=>a+b,0),subtotal=pipe(c=>c.map(i=>price(products,i.id)*i.qty),sum)(cart),discountRate=s=>s>=20000?20:s>=10000?10:0,discountAmount=r=>s=>Math.round(s*r/100),rate=discountRate(subtotal),discount=discountAmount(rate)(subtotal);return {subtotal,rate,discount,total:subtotal-discount,count:pipe(c=>c.map(i=>i.qty),sum)(cart)};},
};
const paradigmcart={start:d=>({cart:{...d.cart}}),controls:(s,d)=>d.products.map(([id,name,cents])=>({id,type:'count',label:name,detail:dollars(cents),value:s.cart[id]||0,max:9})),set:(s,id,v)=>({cart:{...s.cart,[id]:clamp(Math.round(Number(v)),0,9)}}),
  run(s,d){const cart=d.products.filter(p=>s.cart[p[0]]).map(p=>({id:p[0],qty:s.cart[p[0]]}));return Object.entries(engines).map(([name,f])=>({name,...f(d.products,cart)}));},
  read(s,d){const r=this.run(s,d),same=r.every(q=>q.total===r[0].total);return {head:`${same?'All four agree':'They disagree'}: ${dollars(r[0].total)}`,rows:[['Items',String(r[0].count)],['Subtotal',dollars(r[0].subtotal)],['Discount',r[0].rate?`${r[0].rate}% · ${dollars(r[0].discount)}`:'none yet'],...r.map(q=>[q.name,dollars(q.total)])],note:'10% off from $100, 20% off from $200.'};}};

// ---- a leaky integrate-and-fire cell: voltage leaks, input charges it, and it fires at 1
export const spikesPerSecond=(input,leak,rest=2)=>input<=1?0:1000/(rest+leak*Math.log(input/(input-1)));
const tei={start:()=>({input:1.6,leak:20,horizon:'5'}),controls:s=>[range('input','Input current',0,3,.05,s.input,s.input.toFixed(2)),range('leak','Memory of the cell',5,60,1,s.leak,s.leak+' ms'),choice('horizon','Compare errors',[['5','5 steps ahead'],['20','20 steps ahead']],s.horizon)],set:(s,id,v)=>({...s,[id]:id==='horizon'?String(v):Number(v)}),
  read(s,d){const r=spikesPerSecond(s.input,s.leak),rows=[...d[s.horizon]].sort((a,b)=>a[1]-b[1]);return {head:r?`Fires ${r.toFixed(0)} times a second`:'Charges, leaks and stays silent',rows:rows.map(q=>[q[0],q[1].toFixed(4)]),note:'Mean absolute error for EUR/ALL, in lek. Lower is better. The order changes with period and seed.'};}};

const tipping={start:()=>({fare:18,hour:'day',tolls:false,airport:false}),controls:s=>[range('fare','Fare on the meter',4,80,1,s.fare,'$'+s.fare),choice('hour','Time',[['day','Daytime'],['rush','Rush hour'],['night','Night']],s.hour),choice('tolls','Toll road',[['no','No'],['yes','Yes']],s.tolls?'yes':'no'),choice('airport','To the airport',[['no','No'],['yes','Yes']],s.airport?'yes':'no')],
  set:(s,id,v)=>id==='fare'?{...s,fare:Number(v)}:id==='hour'?{...s,hour:v}:{...s,[id]:v==='yes'},
  walk(s,d){const x=[s.fare,+s.airport,{day:0,rush:2.5,night:1}[s.hour],.5,s.tolls?6.94:0,1,2.5,0,.75],here=new Set(['piManhattan','pu161',s.airport?'do138':'do236']);let i=0;const path=[];for(;;){const n=d.nodes[i];path.push({i,p:n[4],feature:n[0]});if(n[0]===-1)return {path,p:n[4]};const v=typeof n[0]==='string'?+here.has(n[0]):x[n[0]];const right=v>n[1];path.at(-1).right=right;i=right?n[3]:n[2];}},
  read(s,d){const w=this.walk(s,d);return {head:`${pct(w.p,0)} chance of a generous tip`,rows:[['Prediction',w.p>=d.threshold?'25% or more':'less than 25%'],['Questions asked',String(w.path.length-1)],['Threshold',d.threshold.toFixed(2)]],note:'Card payments only. Pick-up is fixed in Midtown Manhattan.'};}};

export const demos={doom,oncologic,agrosmart,kantora,'white-lies':whiteLies,'brain-drain':brainDrain,vroyt,energyshield,graft,'smart-ambulance':ambulance,uniassist,paradigmcart,'tei-snn':tei,'tipping-point':tipping};
