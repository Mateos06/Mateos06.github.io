import * as T from 'three';
import { wrap } from './fortress-look.mjs';
// Every moving part shows something the engine really does. Numbers come from content/doom.json, never from this file.
const EM=[.12,1.55,.72],GO=[1.75,.98,.30],ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},damp=T.MathUtils.damp;
export const face='"Grenze Gotisch",Georgia,serif',plain='"DM","DM Sans",sans-serif';
export function dress(object,look,room=null){object.traverse(o=>{if(o.isMesh)o.material=look.surface(o.material.name,room);});return object;}
export function createMachines({parts,plan,run,look,ink,own,compact}){
  const root=new T.Group(),A=plan.anchors,updates={},made=[],keep=g=>(made.push(g),g),state={vault:false,confirm:false};
  const part=n=>dress(parts.getObjectByName(n).clone(true),look),mesh=(g,m,p)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);return o;};
  const rodG=keep(new T.CylinderGeometry(1,1,1,18).translate(0,.5,0));
  function orient(o,p,f,up=[0,1,0]){const z=new T.Vector3(...f).normalize(),y=new T.Vector3(...up),x=y.clone().cross(z).normalize();y.crossVectors(z,x);o.matrixAutoUpdate=false;o.matrix.makeBasis(x,y,z).setPosition(...p);o.matrixWorldNeedsUpdate=true;return o;}
  // One atlas and one draw call for a family of engraved plates.
  function plates(items,{px=420,bright=.95}={}){
    const rows=items.map(i=>({...i,pw:Math.round(i.w*px*2),ph:Math.round(i.h*px*2)})),W=Math.max(...rows.map(r=>r.pw)),H=rows.reduce((n,r)=>n+r.ph+4,0);let y=0;for(const r of rows){r.y=y;y+=r.ph+4;}
    const map=ink(W,H,g=>{for(const r of rows){g.save();g.beginPath();g.rect(0,r.y,r.pw,r.ph);g.clip();g.translate(0,r.y);g.fillStyle='#0c1110';g.fillRect(0,0,r.pw,r.ph);g.strokeStyle='#8c7444';g.lineWidth=Math.max(1,r.ph*.018);g.strokeRect(r.ph*.05,r.ph*.05,r.pw-r.ph*.1,r.ph*.9);const k=r.ph,size=(r.size||.44)*k,pad=k*.2;
        g.textBaseline='middle';g.fillStyle='#e3d3a6';g.font=`500 ${size}px ${r.plain?plain:face}`;let t=r.text;while(g.measureText(t).width>r.pw-pad*2&&parseFloat(g.font.split(' ')[1])>8){const s=parseFloat(g.font.split(' ')[1])*.94;g.font=`500 ${s}px ${r.plain?plain:face}`;}g.fillText(t,pad,k*(r.sub?.36:.53));
        if(r.sub){g.fillStyle='#9fb5a9';g.font=`450 ${k*.20}px ${plain}`;while(g.measureText(r.sub).width>r.pw-pad*2){const s=parseFloat(g.font.split(' ')[1])*.94;g.font=`450 ${s}px ${plain}`;}g.fillText(r.sub,pad,k*.73);}g.restore();}});
    const pos=[],uv=[],index=[],m=new T.Object3D(),v=new T.Vector3();rows.forEach((r,i)=>{orient(m,r.p,r.f,r.up);for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){v.set(a*r.w,b*r.h,0).applyMatrix4(m.matrix);pos.push(v.x,v.y,v.z);uv.push((a+.5)*r.pw/W,1-(r.y+(.5-b)*r.ph)/H);}index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);});
    const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);const o=new T.Mesh(g,own(new T.MeshBasicMaterial({map,color:new T.Color(bright,bright,bright)})));root.add(o);return o;}
  const flow=(colour=EM)=>own(new T.ShaderMaterial({uniforms:{time:look.time,power:{value:0},tint:{value:new T.Color(...colour)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float time,power;uniform vec3 tint;void main(){float w=fract(u.x*2.-time*.75),p=smoothstep(.35,.95,w)*(1.-smoothstep(.95,1.,w));gl_FragColor=vec4(tint*(.05+power*(.16+1.5*p)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  const lamp=(c,k=1)=>own(new T.MeshBasicMaterial({color:new T.Color(c[0]*k,c[1]*k,c[2]*k)}));

  // ---- command terminal: three glass faces and a waking gimbal
  {
    const glass=(draw,i)=>{const a=A['screen'+i],t=ink(1120,672,(g,w,h)=>{const b=g.createLinearGradient(0,0,0,h);b.addColorStop(0,'#04130d');b.addColorStop(1,'#020806');g.fillStyle=b;g.fillRect(0,0,w,h);g.strokeStyle='#1c5a3e';g.lineWidth=2;g.strokeRect(26,26,w-52,h-52);g.fillStyle='#8ef0b9';draw(g,w,h);});
      const o=mesh(keep(new T.PlaneGeometry(a.w,a.h)),own(new T.MeshBasicMaterial({map:t,color:new T.Color(1.25,1.25,1.25)})));orient(o,a.p,a.f,[Math.sin(a.rz)*-1,0,-Math.cos(a.rz)]);root.add(o);return o;};
    const text=(g,size,f=plain,w=450)=>g.font=`${w} ${size}px ${f}`;
    glass((g,w)=>{text(g,34);g.globalAlpha=.7;g.fillText('Problem',70,108);g.globalAlpha=1;text(g,62,face,500);wrap(g,'Does the fitted model really beat a simple baseline?',70,200,w-140,72);text(g,29);g.globalAlpha=.75;wrap(g,'Every supervised run carries one. The plan cannot remove it.',70,540,w-140,40);},0);
    glass((g,w)=>{g.textAlign='center';text(g,190,face,600);g.fillText('D.O.O.M.',w/2,290);text(g,36);g.fillText('Data Orchestration & Optimization Machine',w/2,372);g.fillStyle='#d9bd7c';text(g,31);g.fillText('In development · MVP due 5 January 2027',w/2,540);},1);
    glass((g,w)=>{text(g,34);g.globalAlpha=.7;g.fillText('Flow',70,108);g.globalAlpha=1;const s=['CSV file','Profile','Draft plan','You confirm','One engine','Result and report'];s.forEach((x,i)=>{const y=182+i*76;g.fillStyle=i===3?'#d9bd7c':'#8ef0b9';g.beginPath();g.arc(88,y-14,i===3?13:9,0,7);g.fill();if(i<s.length-1)g.fillRect(86,y+4,4,44);text(g,44,face,500);g.fillText(x,136,y);});},2);
    const c=[A.terminal.p[0],1.42,A.terminal.p[2]],rings=['A','B','C'].map(n=>{const o=part('gimbal'+n);o.position.set(...c);root.add(o);return o;}),seed=mesh(keep(new T.IcosahedronGeometry(.085,5)),own(new T.ShaderMaterial({uniforms:{time:look.time,power:{value:0}},vertexShader:'varying vec3 q,n,v;void main(){q=position;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 q,n,v;uniform float time,power;void main(){float f=clamp(dot(normalize(n),normalize(v)),0.,1.),s=.5+.5*sin(q.y*70.+sin(q.x*55.+time*1.3)*1.6-time*2.4),k=.5+.5*sin(q.x*80.-q.z*60.+time*1.9);vec3 c=mix(vec3(.004,.10,.045),vec3(.05,.95,.42),pow(s,3.)*(.35+.65*k))+vec3(.02,.30,.14)*pow(1.-f,2.5)*2.;gl_FragColor=vec4(c*power,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})));seed.position.set(...c);root.add(seed);
    const post=mesh(rodG,look.surface('steel'),[c[0],1.02,c[2]]);post.scale.set(.012,.33,.012);root.add(post);
    updates.terminal=(dt,t,on)=>{const w=look.wake.value;rings[0].rotation.set(Math.PI/2+.25*Math.sin(t*.31)*w,t*.21*w,0);rings[1].rotation.set(.5+t*.33*w,.4,t*.1*w);rings[2].rotation.set(t*.47*w,.3*w,1.1+t*.19*w);seed.material.uniforms.power.value=w*(1.1+.2*Math.sin(t*2.1));seed.rotation.set(t*.3,t*.5,0);seed.scale.setScalar(.3+.7*w);};
  }
  // ---- data chamber: 98 tiles of 50 rows pass the profiler; 19 carry the duplicate mark
  {
    const {rows,duplicates}=run.white,tiles=Math.ceil(rows/50),marked=Math.round(duplicates/50),flagged=new Set(Array.from({length:marked},(_,i)=>Math.floor((i+.5)*tiles/marked+((i*7)%3)-1))),pitch=.34,length=7.5,shown=Math.floor(length/pitch),x=A.track.p[0],z0=A.track.p[2],y=1.095,gate=-A.data.p[2]*-1;
    const strokes=ink(256,96,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#5b5b5b';for(let r=0;r<5;r++)for(let c=0,px=14;px<w-30;c++){const l=10+((r*31+c*17)%23);g.fillRect(px,13+r*16,l,5);px+=l+9;}});
    const m=own(new T.MeshStandardMaterial({map:strokes,metalness:.55,roughness:.32}));m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*max(vColor.g-.32,0.)*.9;');};
    const o=new T.InstancedMesh(keep(new T.BoxGeometry(.54,.022,.20)),m,shown);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,new T.Color(0));o.frustumCulled=false;root.add(o);const d=new T.Object3D(),col=new T.Color();
    const hoop=mesh(keep(new T.TorusGeometry(.885,.012,8,72)),lamp(EM,.2));hoop.position.set(x,1.22,A.data.p[2]);root.add(hoop);const hoop2=mesh(keep(new T.TorusGeometry(.562,.008,8,60)),lamp(EM,.35));hoop2.position.set(x,1.22,7.35);root.add(hoop2);
    const back=mesh(keep(new T.BoxGeometry(.74,.34,.05)),look.surface('iron')),paint=(read,dup)=>(g,w,h)=>{g.fillStyle='#04110b';g.fillRect(0,0,w,h);g.fillStyle='#8ef0b9';g.font=`450 27px ${plain}`;g.fillText('White Wine benchmark',28,48);g.font=`500 66px ${face}`;g.fillText(read.toLocaleString('en-GB')+' rows read',28,118);g.fillStyle='#d9bd7c';g.fillText(dup.toLocaleString('en-GB')+' duplicates',28,190);};
    const screen=ink(560,224,paint(0,0)),panel=mesh(keep(new T.PlaneGeometry(.68,.272)),own(new T.MeshBasicMaterial({map:screen,color:new T.Color(1.2,1.2,1.2)}))),at=new T.Object3D();orient(at,[x+1.26,1.72,A.data.p[2]-.02],[.80,.10,-.60]);at.add(back,panel);back.position.z=-.03;root.add(at);
    const stand=mesh(rodG,look.surface('steel'),[x+1.17,1.28,A.data.p[2]]);stand.scale.set(.022,.34,.022);root.add(stand);
    plates([{text:'First seen',p:[x-.62+.0,.45,.655],f:[0,0,-1],w:.62,h:.17},{text:'Marked as duplicate',p:[x+.62,.45,.655],f:[0,0,-1],w:.74,h:.17},{text:'Profiler',sub:'types · missing values · duplicates · warnings',p:[x,.14,A.data.p[2]-.22],f:[0,0,-1],w:1.0,h:.20}]);
    let travel=0,lastRead=-1,flash=0;
    updates.data=(dt,t,on)=>{travel+=dt*(on?.62:.16)*look.wake.value;const first=Math.floor(travel/pitch),offset=travel%pitch;let passed=0;
      for(let i=0;i<shown;i++){const s=offset+i*pitch,k=first-i,id=((k%tiles)+tiles)%tiles,z=z0-s,beyond=z<A.data.p[2],dup=flagged.has(id),grow=Math.min(1,s/.35,(length-s)/.3);d.position.set(x,y,z);d.rotation.set(0,0,0);d.scale.setScalar(Math.max(.001,grow));if(k<0)d.scale.setScalar(.001);d.updateMatrix();o.setMatrixAt(i,d.matrix);
        if(!beyond)col.setRGB(.30,.32,.31);else if(dup)col.setRGB(.95,.50,.12);else col.setRGB(.035,.46,.20);o.setColorAt(i,col);if(beyond&&k>=0)passed=Math.max(passed,k+1);}
      o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;
      if(passed!==lastRead){lastRead=passed;const n=passed?((passed-1)%tiles)+1:0;let f=0;for(let i=0;i<n;i++)if(flagged.has(i))f++;flash=flagged.has(n-1)?1:.6;screen.userData.redraw(paint(Math.min(rows,n*50),n===tiles?duplicates:Math.round(f/marked*duplicates)));}
      flash=damp(flash,.16,3.2,dt);hoop.material.color.setRGB(EM[0]*flash*2,EM[1]*flash*2,EM[2]*flash*2);};
  }
  // ---- laboratory: a 13 by 12 field of pistons, one row per measurement
  {
    const {hist,columns,rows}=run.wine,nr=hist.length,nc=hist[0].length,cx=A.lab.p[0],cz=A.lab.p[2],h0=.795,count=nr*nc,top=Math.max(...hist.flat());
    const shaft=new T.InstancedMesh(keep(new T.CylinderGeometry(.052,.058,1,14).translate(0,.5,0)),look.surface('steel'),count),capM=own(new T.MeshStandardMaterial({metalness:.35,roughness:.25})),cap=new T.InstancedMesh(keep(new T.CylinderGeometry(.064,.070,.030,18)),capM,count);
    capM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*.55;');};
    cap.setColorAt(0,new T.Color(0));for(const o of [shaft,cap]){o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;root.add(o);}
    const scan=part('scanner');scan.position.set(cx,.838,cz+2.7);root.add(scan);const height=new Float32Array(count),d=new T.Object3D(),col=new T.Color();
    plates(columns.map((c,r)=>({text:c.replaceAll('_',' ').replace('od280 od315','OD280/OD315').replace(/^./,l=>l.toUpperCase()),plain:true,size:.52,p:[cx-1.305,.838,cz+2.62-r*.4367],f:[-.62,.78,0],up:[.78,.62,0],w:.40,h:.088})),{px:900});
    let head=0,dir=1;
    updates.lab=(dt,t,on)=>{const w=look.wake.value;head+=dir*dt*(on?.24:.05)*w;if(head>1){head=1;dir=-1;}if(head<0){head=0;dir=1;}const z=cz+2.7-head*5.4;scan.position.z=z;
      for(let r=0;r<nr;r++){const rz=cz+2.62-r*.4367,near=Math.exp(-Math.pow((z-rz)/.20,2)),reached=dir<0||z<rz+.1||updates.lab.seen;for(let c=0;c<nc;c++){const i=r*nc+c,v=hist[r][c],goal=reached&&w>.3?.02+v/top*.62+near*.012:.015;height[i]=damp(height[i],goal,3.4,dt);const x=cx-1.03+c*.1873;
        d.position.set(x,h0,rz);d.scale.set(1,height[i],1);d.updateMatrix();shaft.setMatrixAt(i,d.matrix);d.position.y=h0+height[i]+.012;d.scale.set(1,1,1);d.updateMatrix();cap.setMatrixAt(i,d.matrix);const k=v/top,q=.10+.55*k+near*.9;col.setRGB(.015+.05*q,.07+.62*q,.03+.27*q);cap.setColorAt(i,col);}}
      if(dir<0)updates.lab.seen=true;shaft.instanceMatrix.needsUpdate=cap.instanceMatrix.needsUpdate=true;if(cap.instanceColor)cap.instanceColor.needsUpdate=true;};
  }
  // ---- computational core: folds rotate, pistons rise to the cross-validated score, the holdout opens once
  {
    const tubeG=keep(new T.CylinderGeometry(.115,.115,3.24,20,1,true).translate(0,2.42,0)),folds=plan.folds.map(([x,z])=>{const m=own(new T.ShaderMaterial({uniforms:{time:look.time,held:{value:0},power:look.wake},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float time,held,power;void main(){float f=abs(dot(normalize(n),normalize(v)));float w=fract(u.y*3.-time*.55),r=smoothstep(.2,.9,w)*(1.-smoothstep(.9,1.,w));vec3 a=vec3(.016,.30,.135)*(.24+.9*r),b=vec3(.80,.40,.09)*(.42+.16*sin(time*3.));gl_FragColor=vec4(mix(a,b,held)*power*(.35+.65*f),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));const o=mesh(tubeG,m,[x,0,z]);root.add(o);return m.uniforms.held;});
    const [px,,pz]=A.core.p,plasma=own(new T.ShaderMaterial({uniforms:{time:look.time,power:look.wake},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 q,n,v;void main(){q=position;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec3 q,n,v;uniform float time,power;void main(){float a=atan(q.z,q.x),f=pow(abs(dot(normalize(n),normalize(v))),1.6),s=.5+.5*sin(a*3.+q.y*4.2-time*2.6),k=.5+.5*sin(a*5.-q.y*7.+time*3.7);gl_FragColor=vec4(mix(vec3(.010,.20,.09),vec3(.16,.95,.46),pow(s*k,2.2))*f*power*.75,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
    root.add(mesh(keep(new T.CylinderGeometry(.33,.33,3.6,32,1,true)),plasma,[px,2.5,pz]));
    const span=1.12,bars=plan.pistons.map((p,i)=>{const m=run.models[i],head=part('pistonhead'),shaft=mesh(rodG,look.surface('steel'),p),band=mesh(keep(new T.CylinderGeometry(.150,.150,1,28,1,true)),own(new T.MeshBasicMaterial({color:new T.Color(...(m.baseline?[.5,.5,.5]:EM)),transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})));root.add(head,shaft,band);return {m,p,head,shaft,band,h:0};});
    plates(bars.map(({m,p})=>({text:m.name,sub:`${m.mean.toFixed(3)} ± ${m.std.toFixed(3)} · CV macro-F1`,p:[p[0]+.245,.42,p[2]],f:[1,0,0],w:.42,h:.17})),{px:760});
    const v=A.vault.p,hinge=new T.Group(),door=part('vaultdoor'),wheel=part('wheel');hinge.position.set(v[0]-1.02,v[1],v[2]+.03);wheel.position.set(1.02,0,.17);hinge.add(door,wheel);root.add(hinge);
    const cell=keep(new T.BoxGeometry(.30,.30,1).translate(0,0,.5)),matrix=new T.Group(),blocks=[];matrix.position.set(v[0],v[1]+.02,v[2]-.035);run.holdout.matrix.forEach((row,r)=>row.forEach((n,c)=>{const right=r===c,o=mesh(cell,own(new T.MeshStandardMaterial({color:right?0x1f6b47:n?0x9a4c22:0x222927,metalness:.75,roughness:.32,emissive:new T.Color(...(right?EM:GO)).multiplyScalar(n?.16+.012*n:0)})),[(c-1)*.335,(1-r)*.335,0]);o.userData.depth=.014+n*.0125;o.scale.z=.01;blocks.push(o);matrix.add(o);}));root.add(matrix);
    const verdict=plates([{text:`Holdout ${run.holdout.f1.toFixed(3)}`,sub:`macro-F1 on ${run.wine.holdout} wines, opened once. Baseline ${run.holdout.baseline.toFixed(3)}`,p:[v[0]+1.92,v[1]+.18,v[2]+.10],f:[.25,0,1],w:.92,h:.30}],{px:640});
    let swing=0;
    updates.core=(dt,t,on)=>{const w=look.wake.value,turn=Math.floor(t/1.7)%5;folds.forEach((f,i)=>f.value=damp(f.value,i===turn?1:0,5,dt));
      for(const b of bars){b.h=damp(b.h,w>.3?b.m.mean*span+(on?Math.sin(t*1.4+b.p[2])*.004:0):0,2.2,dt);b.head.position.set(b.p[0],b.p[1]+b.h,b.p[2]);b.shaft.scale.set(.026,Math.max(.001,b.h),.026);b.band.position.set(b.p[0],b.p[1]+b.h+.03,b.p[2]);b.band.scale.y=Math.max(.01,2*b.m.std*span);b.band.visible=b.h>.05;}
      swing=damp(swing,state.vault?1:0,state.vault?1.5:2.2,dt);wheel.rotation.z=-ease(swing*2.6)*5.5;hinge.rotation.y=-ease((swing-.3)/.7)*2.02;blocks.forEach((o,i)=>o.scale.z=Math.max(.01,o.userData.depth*ease((swing-.55)*3-i*.05)));verdict.visible=swing>.6;};
  }
  // ---- control room: the pipeline as pipework, with a gate only a person can open
  {
    const b=A.board,P=(u,v,d=0)=>[b.p[0]-.12-d,b.p[1]+(v-.5)*2.42,b.p[2]+(u-.5)*7.1],nodes={
      csv:[.055,.74,'CSV file',''],load:[.175,.74,'load_csv','Reina'],profile:[.300,.74,'profile_dataset','Reina'],ask:[.055,.24,'Question',''],read:[.235,.24,'interpret_question','Blevis'],plan:[.425,.49,'Draft plan','Blevis'],gate:[.545,.49,'Confirm','you'],run:[.660,.49,'execute_plan','Blevis'],
      stats:[.795,.82,'run_statistics','Reina'],exp:[.795,.49,'run_experiment','Mateos'],clus:[.795,.16,'run_clustering','Mateos'],what:[.945,.72,'simulate','Blevis'],report:[.945,.26,'generate_report','Blevis']},
      links=[['csv','load'],['load','profile'],['profile','plan'],['ask','read'],['read','plan'],['plan','gate'],['gate','run',1],['run','stats',1],['run','exp',1],['run','clus',1],['stats','what',1],['exp','what',1],['clus','report',1],['exp','report',1],['stats','report',1]];
    const before=flow(),after=flow(),bossG=keep(new T.CylinderGeometry(.085,.098,.10,28).rotateZ(Math.PI/2)),ringG=keep(new T.TorusGeometry(.092,.010,8,36).rotateY(Math.PI/2)),pipes=[[],[]];
    for(const [a,c,late] of links){const [u0,v0]=nodes[a],[u1,v1]=nodes[c],s=new T.Vector3(...P(u0,v0,.02)),e=new T.Vector3(...P(u1,v1,.02)),k=(e.z-s.z)*.5,curve=new T.CubicBezierCurve3(s,s.clone().add(new T.Vector3(0,0,k)),e.clone().add(new T.Vector3(0,0,-k)),e);
      root.add(mesh(keep(new T.TubeGeometry(curve,26,.024,8)),look.surface('gunmetal')));const lift=new T.CubicBezierCurve3(...[curve.v0,curve.v1,curve.v2,curve.v3].map(q=>q.clone().add(new T.Vector3(-.022,0,0))));root.add(mesh(keep(new T.TubeGeometry(lift,26,.0085,6)),late?after:before));}
    for(const [n,[u,v]] of Object.entries(nodes)){root.add(mesh(bossG,look.surface(n==='gate'?'gold':'steel'),P(u,v,.03)));const o=mesh(ringG,['csv','load','profile','ask','read','plan','gate'].includes(n)?before:after,P(u,v,.082));root.add(o);}
    plates(Object.values(nodes).map(([u,v,text,who])=>({text,sub:who||undefined,size:who?.40:.46,plain:text.includes('_'),p:P(u,v-.115,.03),f:[-1,0,0],w:.74,h:who?.185:.15})),{px:560});
    const gateBar=mesh(keep(new T.BoxGeometry(.05,.62,.045)),look.surface('gold')),g0=P(.545,.49,.11);gateBar.position.set(...g0);root.add(gateBar);
    const lever=part('lever'),l=A.lever.p;lever.position.set(l[0],l[1]+.02,l[2]);lever.rotation.order='YXZ';root.add(lever);plates([{text:'Confirm the plan',p:[l[0]-.205,.56,l[2]],f:[-1,0,0],w:.36,h:.12}],{px:900});
    let k=0;updates.control=(dt,t)=>{k=damp(k,state.confirm?1:0,2.8,dt);const w=look.wake.value;before.uniforms.power.value=w;after.uniforms.power.value=w*ease((k-.55)*2.4);lever.rotation.x=.62-ease(k*1.3)*1.24;gateBar.position.y=g0[1]+ease((k-.35)*1.7)*.62;gateBar.rotation.x=0;};
  }
  for(const o of root.children)o.traverse?.(n=>{if(n.isMesh&&!compact)n.castShadow=false;});
  return {root,state,plates,part,orient,mesh,keep,lamp,flow,update(dt,t,active){for(const [n,f] of Object.entries(updates))f(dt,t,n===active);},dispose(){made.forEach(g=>g.dispose());}};
}
