import * as T from 'three';
// Figures of light above the research tables. Each one is driven by the same state as the chart behind it. Units are metres; the table top is y=0.
const C=[.30,.78,1.05],A=[1.35,.72,.26],Q=[.07,.20,.28],R=[1.45,.30,.26],V=(x,y,z)=>new T.Vector3(x,y,z),damp=T.MathUtils.damp;
export function createFigures({holo,own}){
  const dots=(n,r=.006)=>{const o=new T.InstancedMesh(own(new T.IcosahedronGeometry(r,1)),own(new T.MeshBasicMaterial({color:0xffffff,toneMapped:true})),n);o.frustumCulled=false;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);return o;},d=new T.Object3D(),col=new T.Color();
  const put=(o,i,x,y,z,s,c)=>{d.position.set(x,y,z);d.scale.setScalar(s);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(c)o.setColorAt(i,col.setRGB(...c));},done=o=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;};
  const circle=(r,y=0,n=40,x=0,z=0)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i/n*6.2832),y,z+r*Math.sin(i/n*6.2832)]);
  const build={
    // leaf, inspected leaf, three places on a map, a filed page
    flow(){const root=new T.Group(),mats=[0,1,2,3].map(()=>holo.lines(C)),parts=[];
      const leaf=(m)=>{const edge=s=>Array.from({length:15},(_,i)=>{const t=i/14;return [s*.052*Math.sin(Math.PI*Math.pow(t,.8)),.03+t*.17,.012*Math.sin(t*3)];}),veins=[];for(let i=1;i<7;i++){const t=i/8;for(const s of[-1,1])veins.push([[0,.03+t*.17,.012*Math.sin(t*3)],[s*.046*Math.sin(Math.PI*Math.pow(Math.min(1,t+.12),.8)),.03+(t+.12)*.17,.012*Math.sin(t*3)]]);}return holo.strokes([edge(1),edge(-1),[[0,0,0],[0,.2,0]],...veins],m);};
      const frame=[[-.075,.215,.02],[-.075,.235,.02],[-.05,.235,.02]],mir=p=>p.map(([x,y,z])=>[-x,y,z]),low=p=>p.map(([x,y,z])=>[x,.25-y,z]);
      const g0=new T.Group();g0.add(leaf(mats[0]),holo.strokes([frame,mir(frame),low(frame),low(mir(frame))],mats[0]));
      const g1=new T.Group(),net=[],a=[-.06,-.02,.02,.06],b=[-.04,0,.04];for(const y of a)for(const z of b)net.push([[-.06,.12+y,0],[0,.12+z,0]]);for(const z of b)for(const w of[-.02,.02])net.push([[0,.12+z,0],[.06,.12+w,0]]);g1.add(holo.strokes([...net,...a.map(y=>circle(.008,0,12).map(([x,_,z])=>[-.06+x,.12+y+z,0])),...b.map(y=>circle(.008,0,12).map(([x,_,z])=>[x,.12+y+z,0]))],mats[1]));
      const g2=new T.Group(),pin=(x,z,h)=>[[[x,0,z],[x,h,z]],circle(.018,h+.018,14,x,z),circle(.010,.002,12,x,z)];g2.add(holo.strokes([circle(.08,0),circle(.05,0),circle(.02,0),...pin(-.045,.02,.12),...pin(.05,-.03,.09),...pin(.02,.05,.06)],mats[2]));
      const g3=new T.Group(),page=(o)=>[[-.05,.04,o],[.05,.04,o],[.05,.18,o],[.03,.20,o],[-.05,.20,o],[-.05,.04,o]];g3.add(holo.strokes([page(0),page(-.02),...[.09,.115,.14,.165].map(y=>[[-.035,y,0],[.032,y,0]])],mats[3]));
      [g0,g1,g2,g3].forEach((g,i)=>{g.position.x=(i-1.5)*.185;root.add(g);parts.push(g);});const link=holo.lines(Q);for(let i=0;i<3;i++)root.add(holo.strokes([[[(i-1.5)*.185+.085,.12,0],[(i-.5)*.185-.085,.12,0]]],link));
      return {root,update(dt,t,s){parts.forEach((g,i)=>{const on=i===s.step,k=damp(g.scale.x,on?1.22:.92,6,dt);g.scale.setScalar(k);g.position.y=damp(g.position.y,on?.02:0,6,dt);g.rotation.y=damp(g.rotation.y,on?Math.sin(t*.8)*.5:0,4,dt);mats[i].color.setRGB(...(on?A:i<s.step?C:Q));});}};},
    // three layers of cells; pulses run through the connections
    neurons(){const root=new T.Group(),L=[6,9,5],pts=[];L.forEach((n,l)=>{for(let i=0;i<n;i++)pts.push({l,p:V((l-1)*.20,.18+(i-(n-1)/2)*.036,.035*Math.sin(i*2.1+l))});});const cells=dots(pts.length,.0085),edges=[];pts.forEach((a,i)=>pts.forEach((b,j)=>{if(b.l===a.l+1&&(i*7+j*5)%3)edges.push([a.p,b.p,i,j]);}));
      root.add(holo.strokes(edges.map(([a,b])=>[a.toArray(),b.toArray()]),holo.lines([.05,.16,.23])),cells);const N=40,pulse=dots(N,.0045);root.add(pulse);const heat=new Float32Array(pts.length);
      return {root,update(dt,t,s){const pace=s.horizon==='h20'?.38:.8;for(let i=0;i<N;i++){const e=edges[(i*17+Math.floor(t*pace+i*.37)*5)%edges.length],k=(t*pace+i*.37)%1,x=e[0].x+(e[1].x-e[0].x)*k,y=e[0].y+(e[1].y-e[0].y)*k,z=e[0].z+(e[1].z-e[0].z)*k;put(pulse,i,x,y,z,Math.sin(k*3.14),A);if(k>.93)heat[e[3]]=1;if(k<.07)heat[e[2]]=1;}
        pts.forEach((q,i)=>{heat[i]=Math.max(0,heat[i]-dt*2.2);const h=heat[i];put(cells,i,q.p.x,q.p.y,q.p.z,.8+h*.7,[C[0]*.45+h*1.1,C[1]*.45+h*.6,C[2]*.45+h*.35]);});done(cells);done(pulse);}};},
    // two kings on a balance
    kings(){const root=new T.Group(),beam=new T.Group(),white=holo.lines([.75,1.15,1.35]),black=holo.lines([.10,.34,.48]),profile=[[.034,0],[.034,.010],[.026,.022],[.030,.028],[.018,.040],[.012,.085],[.020,.098],[.014,.104],[.022,.134],[.006,.142],[.004,.150]];
      const king=m=>{const p=[];for(const [r,y] of profile)p.push(circle(r,y,22));for(let i=0;i<8;i++){const a=i/8*6.2832;p.push(profile.map(([r,y])=>[r*Math.cos(a),y,r*Math.sin(a)]));}p.push([[0,.15,0],[0,.176,0]],[[-.010,.166,0],[.010,.166,0]]);return holo.strokes(p,m);};
      for(const [s,m] of[[-1,white],[1,black]]){const g=new T.Group();g.position.set(s*.20,.0,0);g.add(king(m),holo.strokes([circle(.055,-.002,28)],m));beam.add(g);}beam.add(holo.strokes([[[-.20,-.004,0],[.20,-.004,0]]],holo.lines(C)));beam.position.y=.115;root.add(beam,holo.strokes([[[0,.11,0],[-.035,0,.03]],[[0,.11,0],[.035,0,.03]],[[0,.11,0],[0,0,-.04]],circle(.06,0)],holo.lines(Q)));let tilt=0;
      return {root,update(dt,t,s,data,I){const v=I.at(s,data).v;tilt=damp(tilt,(v-.5)*5.2,3,dt);beam.rotation.z=tilt+.003*Math.sin(t*1.3);}};},
    // one point for every thousand people counted in 2000
    people(data){const root=new T.Group(),n=Math.round(data.years[0][1]/1000),o=dots(n,.0032),gone=new Float32Array(n);root.add(o,holo.strokes([circle(.33,-.002,72)],holo.lines(Q)));const at=i=>{const r=.325*Math.sqrt((i+.5)/n),a=i*2.39996;return [r*Math.cos(a),r*Math.sin(a)];};let shown=-1;
      for(let i=0;i<n;i++){const [x,z]=at(i);put(o,i,x,.004,z,1,C);}done(o);
      return {root,update(dt,t,s,d){const left=Math.round(d.years.find(y=>y[0]===s.year)[1]/1000);let busy=left!==shown;shown=left;for(let i=0;i<n;i++){const g=gone[i],to=i<left?0:1;if(Math.abs(g-to)>.002)busy=true;gone[i]=damp(g,to,3.2,dt);}if(!busy)return;for(let i=0;i<n;i++){const g=gone[i],[x,z]=at(i),k=1+g*.24;put(o,i,x*k,.004+g*.16*(.5+((i*37)%50)/50),z*k,1-g*.35,g>.02?[C[0]+(A[0]*.55-C[0])*g,C[1]+(A[1]*.5-C[1])*g,C[2]+(A[2]*.5-C[2])*g]:C);}done(o);}};},
    // a small forest of decision trees, one path lit in each
    trees(){const root=new T.Group(),dimm=holo.lines([.05,.17,.24]),lit=holo.lines(C),ans=dots(5,.012);const all=[],paths=[];for(let k=0;k<5;k++){const x=(k-2)*.135,z=k%2?-.05:.04;const grow=(px,py,w,depth,on)=>{if(!depth)return;const take=(k*3+depth*5)%2;for(const s of[0,1]){const nx=px+(s?1:-1)*w,ny=py-.052;const seg=[[x+px,py,z],[x+nx,ny,z]];(on&&s===take?paths:all).push(seg);if(on&&s===take&&depth===1)put(ans,k,x+nx,ny-.008,z,1,A);grow(nx,ny,w*.52,depth-1,on&&s===take);}};grow(0,.25,.032,4,true);}done(ans);const L=holo.strokes(paths,lit);root.add(holo.strokes(all,dimm),L,ans);
      return {root,update(dt,t,s){const m=s.month;lit.color.setRGB(...(m===2?A:C));L.visible=m>0;ans.visible=m===2;ans.scale.setScalar(1);lit.opacity=.75+.25*Math.sin(t*2);}};},
    // the held-out cases: found, missed, falsely flagged, left alone
    cells(data){const n=data.cases.length,root=new T.Group(),o=dots(n,.0125),order=data.cases.map((c,i)=>i).sort((a,b)=>data.cases[b][0]-data.cases[a][0]);root.add(o,holo.strokes([circle(.20,-.002,56)],holo.lines(Q)));
      const seat=order.map((_,i)=>{const r=.022*Math.cbrt(i*2.6+1),y=1-2*((i*.61803)%1),a=i*2.39996,q=Math.sqrt(1-y*y);return [r*q*Math.cos(a),.18+r*y*.92,r*q*Math.sin(a)];});
      return {root,update(dt,t,s,d){root.rotation.y=t*.16;order.forEach((id,i)=>{const c=d.cases[id],flag=s.rule?c[2]===1:c[0]>=s.threshold,k=c[1]?(flag?C:R):(flag?A:[.05,.15,.21]),b=1+.10*Math.sin(t*1.7+i);put(o,i,...seat[i],(c[1]?1.12:.82)*b*(c[1]&&!flag?1.35:1),k);});done(o);}};},
    // three layers of one system
    layers(){const root=new T.Group(),mats=[0,1,2].map(()=>holo.lines(C)),plates=[0,1,2].map(i=>{const w=.22,h=.13,g=new T.Group(),r=y=>[[-w,y,-h],[w,y,-h],[w,y,h],[-w,y,h],[-w,y,-h]],inner=[];const n=[3,4,2][i];for(let k=0;k<n;k++){const x=-w+.03+k*(2*w-.06)/n,q=(2*w-.06)/n-.02;inner.push([[x,.012,-h+.03],[x+q,.012,-h+.03],[x+q,.012,h-.03],[x,.012,h-.03],[x,.012,-h+.03]]);}g.add(holo.strokes([r(0),r(.012),...inner],mats[i]));root.add(g);return g;});const posts=[];for(const x of[-.2,.2])for(const z of[-.11,.11])posts.push([[x,.02,z],[x,.28,z]]);root.add(holo.strokes(posts,holo.lines(Q)));root.rotation.x=.12;
      return {root,update(dt,t,s){plates.forEach((g,i)=>{const on=i===s.layer;g.position.y=damp(g.position.y,.26-i*.11,5,dt);g.position.z=damp(g.position.z,on?.05:0,5,dt);mats[i].color.setRGB(...(on?A:[.14,.40,.55]));});root.rotation.y=.35*Math.sin(t*.35);}};},
  };
  return (kind,data)=>build[kind](data);
}
