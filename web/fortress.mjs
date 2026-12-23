import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createLook, engraver, wrap } from './fortress-look.mjs';
import { createMachines, dress, face, plain } from './fortress-machines.mjs';
import { createVeil, createAperture, clock } from './portal.mjs';
import { places, route, area, near, step, free } from './fortress-paths.mjs';
import plan from './fortress-plan.json';

const base='/assets/models/doom/',damp=T.MathUtils.damp,clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const wings={data:'west',core:'west',lab:'east',control:'east',archives:'crypt',reliquary:'crypt'};

// Warm the browser cache while the gate is still opening.
export function prefetch(){const compact=Math.min(innerWidth,innerHeight)<620;for(const u of ['fortress-nave.glb',compact?'figure-mobile.glb':'figure.glb','machines.glb','light/'+(compact?'m/':'')+'nave.webp'])fetch(base+u,{priority:'low'}).catch(()=>{});}
export async function createFortress(host,callbacks,{data,still=false,at='terminal'}){
  const compact=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches&&innerWidth<1100;
  const renderer=new T.WebGLRenderer({antialias:compact,powerPreference:'high-performance'}),canvas=renderer.domElement;
  canvas.dataset.renderer='fortress';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive three-dimensional fortress laboratory');host.append(canvas);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.info.autoReset=false;renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.05,70),fogColour=new T.Color().setRGB(.006,.012,.010);scene.background=fogColour;scene.fog=new T.FogExp2(fogColour,.017);scene.add(camera);
  const owned=new Set(),own=x=>(owned.add(x),x),look=createLook({compact,plan,base,failed:()=>callbacks.assetError?.()}),ink=engraver({own,compact});
  const draco=new DRACOLoader().setDecoderPath('/decoders/').setWorkerLimit(compact?1:3),loader=new GLTFLoader().setDRACOLoader(draco),veil=createVeil(),A=plan.anchors;
  const minDpr=compact?.8:.7,maxDpr=Math.min(devicePixelRatio||1,compact?1.6:1.5);let dpr=maxDpr,level=0,dead=false,paused=false,frame=0,last=0,elapsed=0,frames=0,dirty=8,W=1,H=1;

  // ---- light and air
  const key=new T.SpotLight(0xfff1dd,0,16,.42,.7,2);key.castShadow=!compact;key.shadow.mapSize.set(1536,1536);key.shadow.camera.near=.2;key.shadow.camera.far=14;key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=3;
  const rim=new T.PointLight(0x52ffab,0,9,2);scene.add(key,key.target,rim);
  const flames=[];{
    const g=own(new T.PlaneGeometry(.62,.98).translate(0,.43,0)),m=own(new T.ShaderMaterial({uniforms:{time:look.time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute float seed;varying vec2 u;varying float s;void main(){u=uv;s=instanceMatrix[3][0]*3.+instanceMatrix[3][2];vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);gl_Position=projectionMatrix*(c+vec4(position.x,0.,0.,0.)+vec4(up*position.y,0.));}',
      fragmentShader:`varying vec2 u;varying float s;uniform float time;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float t=time*1.7+s;vec2 p=vec2((u.x-.5)*2.,u.y);p.x+=(n(vec2(p.y*3.-t*1.3,s))-.5)*.65*p.y;float a=n(vec2(p.x*3.+s,p.y*3.4-t*2.1))*.6+n(vec2(p.x*7.,p.y*7.-t*3.4))*.4;float body=1.-smoothstep(.0,.62*(1.-p.y*.88),abs(p.x)*(.72+.45*a));float f=body*smoothstep(0.,.10,p.y)*(1.-smoothstep(.35+.5*a,1.,p.y));vec3 c=mix(vec3(1.5,.20,.02),vec3(3.2,1.7,.55),smoothstep(.25,.95,f*(1.2-p.y)));gl_FragColor=vec4(c*f*f*1.25,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`})),f=new T.InstancedMesh(g,m,4),d=new T.Object3D();for(let i=0;i<4;i++){d.position.set(A['fire'+i].p[0],A['fire'+i].p[1]-.05,A['fire'+i].p[2]);d.updateMatrix();f.setMatrixAt(i,d.matrix);}f.frustumCulled=false;scene.add(f);flames.push(f);}
  // Light from the high windows, drawn as crossed sheets with drifting haze.
  const shafts=new T.Group();{
    const m=own(new T.ShaderMaterial({uniforms:{time:look.time},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 w;attribute float power;varying float k;void main(){u=uv;k=power;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:`varying vec2 u;varying vec3 w;varying float k;uniform float time;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
      void main(){vec2 c=clamp(u,0.,1.);float e=pow(max(0.,sin(3.14159*c.x)),1.7),v=pow(1.-c.y,1.25)*smoothstep(0.,.05,c.y),haze=.45+.75*n(w*.55+vec3(time*.05,-time*.03,time*.04));float d=distance(cameraPosition,w);gl_FragColor=vec4(vec3(.36,.78,.54)*e*v*haze*k*smoothstep(.6,4.,d)*exp(-d*.035),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`})),pos=[],uv=[],power=[],index=[];
    const sheet=(from,to,w0,w1,k)=>{const a=new T.Vector3(...from),b=new T.Vector3(...to),dir=b.clone().sub(a).normalize();for(const r of compact?[0]:[0,Math.PI/2]){const x=new T.Vector3(0,0,1).cross(dir).normalize().applyAxisAngle(dir,r+Math.PI/2),i=pos.length/3;for(const [s,q,w,t] of [[-1,a,w0,0],[1,a,w0,0],[1,b,w1,1],[-1,b,w1,1]]){pos.push(q.x+x.x*w*s,q.y+x.y*w*s,q.z+x.z*w*s);uv.push(s*.5+.5,t);power.push(k);}index.push(i,i+1,i+2,i,i+2,i+3);}};
    for(const z of [-12.5,-7.5,-2.5,2.5,7.5,12.5])for(const s of [-1,1])sheet([s*4.7,10.7,z],[-s*1.9,.1,z+.9],.45,1.15,s<0?.105:.075);
    sheet([0,10.2,-14.6],[0,.9,-7.6],1.0,2.2,.12);sheet([0,4.9,-29.2],[0,.2,-22.5],.5,1.3,.085);
    const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('power',new T.Float32BufferAttribute(power,1));g.setIndex(index);const o=new T.Mesh(g,m);o.renderOrder=5;shafts.add(o);scene.add(shafts);}
  const dust=(()=>{const n=compact?160:520,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();const g=own(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(p,3));const m=own(new T.ShaderMaterial({uniforms:{time:look.time,scale:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'uniform float time,scale;varying float a;void main(){vec3 box=vec3(9.,5.5,9.),q=position*box+vec3(sin(time*.11+position.y*40.)*.4,time*.05*(position.x+.3),cos(time*.09+position.x*40.)*.4);q=mod(q-cameraPosition,box)-box*.5+cameraPosition;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;a=smoothstep(.5,1.4,-v.z)*(1.-smoothstep(3.,4.5,-v.z))*(.4+.6*sin(time*.7+position.z*60.));gl_PointSize=min(5.,scale*(.5+position.y*.8)/max(.6,-v.z));}',
    fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.42,.62,.50)*a*.5*smoothstep(.5,.1,d),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return o;})();
  const gate=createAperture({radius:1.2,compact,warm:1});gate.root.position.set(A.gate.p[0],A.gate.p[1],A.gate.p[2]-.32);gate.root.rotation.y=Math.PI;scene.add(gate.root);

  // ---- assets
  const rooms={},jobs=new Map(),floors=[],movers=[],picks=[];let machines=null,figure=null,relics=null;
  const get=n=>loader.loadAsync(base+n+'.glb').then(g=>g.scene?g:Promise.reject(Error(n)));
  const pick=(o,r,data)=>picks.push({o,r,...data});
  function room(name){if(!jobs.has(name))jobs.set(name,(async()=>{
    const g=await get('fortress-'+name);if(dead)return;dress(g.scene,look,name);g.scene.traverse(o=>{if(!o.isMesh)return;o.matrixAutoUpdate=false;o.updateMatrix();if(o.material.name==='floor')floors.push(o);if(o.material.name==='clear')o.renderOrder=6;});g.scene.visible=false;scene.add(g.scene);rooms[name]=g.scene;
    if(name==='crypt')await collection();dirty=10;})().catch(e=>{jobs.delete(name);throw e;}));return jobs.get(name);}
  const idle=['head','armL','armR'],doom={rise:0,pose:{},mixer:null,bones:{},root:null,props:new T.Group()};
  async function character(){const g=await get(compact?'figure-mobile':'figure');if(dead)return;const m=look.figure();g.scene.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=!compact;o.receiveShadow=!compact;o.frustumCulled=false;}if(o.isBone)doom.bones[o.name]=o;});
    g.scene.position.set(A.doom.p[0],A.doom.p[1]+1.012,A.doom.p[2]);g.scene.scale.setScalar(1.06);scene.add(g.scene);doom.root=g.scene;doom.mixer=new T.AnimationMixer(g.scene);const a=doom.mixer.clipAction(g.animations[0]);a.play();a.paused=true;doom.action=a;doom.length=g.animations[0].duration;figure=g.scene;held();dirty=10;}
  // What the hands hold: the clustering result, and the machine's own core.
  function held(){
    const {points,labels,variance}=data.run.clusters,n=points.length,scale=.60/Math.max(...points.flat().map(Math.abs)),map=new T.Group(),orb=new T.Group(),colours=[[.14,1.75,.80],[1.75,.98,.30],[1.05,1.12,1.10]];
    const dots=new T.InstancedMesh(own(new T.IcosahedronGeometry(.0125,compact?1:2)),own(new T.MeshBasicMaterial()),n),d=new T.Object3D(),c=new T.Color();points.forEach(([x,y],i)=>{d.position.set(x*scale,y*scale,0);d.updateMatrix();dots.setMatrixAt(i,d.matrix);dots.setColorAt(i,c.setRGB(...colours[labels[i]]));});
    const line=own(new T.MeshBasicMaterial({color:new T.Color(.05,.40,.21)})),axis=own(new T.CylinderGeometry(.0018,.0018,1.36,6)),ring=own(new T.TorusGeometry(.70,.0028,6,96)),x=new T.Mesh(axis,line),y=new T.Mesh(axis,line);x.rotation.z=Math.PI/2;
    const label=(text,px,py,r)=>{const t=ink(360,64,(g,w,h)=>{g.fillStyle='#c4f5d8';g.font=`560 44px ${plain}`;g.textAlign='center';g.fillText(text,w/2,46);}),o=new T.Mesh(own(new T.PlaneGeometry(.44,.078)),own(new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide})));o.position.set(px,py,.004);o.rotation.z=r;return o;};
    map.add(dots,x,y,new T.Mesh(ring,line),label(`PC1 · ${variance[0].toFixed(2)}%`,.40,-.036,0),label(`PC2 · ${variance[1].toFixed(2)}%`,-.036,.43,Math.PI/2));
    const seed=new T.Mesh(own(new T.IcosahedronGeometry(.052,1)),own(new T.MeshBasicMaterial({color:new T.Color(.04,1.05,.44)}))),cage=new T.Mesh(own(new T.TorusGeometry(.115,.0055,10,56)),look.surface('gold')),cage2=new T.Mesh(own(new T.TorusGeometry(.150,.0045,10,60)),look.surface('steel')),halo=new T.Sprite(own(new T.SpriteMaterial({map:ink(128,128,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'#1fd07a5c');q.addColorStop(.35,'#0f8a4c22');q.addColorStop(1,'#00000000');g.fillStyle=q;g.fillRect(0,0,w,w);}),blending:T.AdditiveBlending,depthWrite:false,transparent:true})));halo.scale.setScalar(.75);orb.add(seed,cage,cage2,halo);doom.props.add(map,orb);scene.add(doom.props);Object.assign(doom,{map,orb,seed,cage,cage2});}
  async function apparatus(){const g=await get('machines');if(dead)return;await document.fonts?.load('500 40px "Grenze Gotisch"').catch(()=>{});machines=createMachines({parts:g.scene,plan,run:data.run,look,ink,own,compact});scene.add(machines.root);
    machines.plates([['data','Data chamber'],['lab','Laboratory'],['core','Computational core'],['control','Control room']].map(([k,text])=>({text,p:A['plate_'+k].p.map((v,i)=>v+A['plate_'+k].f[i]*.035),f:A['plate_'+k].f,w:.74,h:.19})),{px:620});
    pick(null,.95,{at:[A.vault.p[0],A.vault.p[1],A.vault.p[2]+.1],act:'core'});pick(null,.42,{at:[A.lever.p[0],1.25,A.lever.p[2]],act:'control'});dirty=10;}
  for(const [id,p,r] of [['terminal',A.terminal.p,1.1],['data',A.data.p,1.5],['lab',A.lab.p,1.6],['core',A.core.p,1.5],['control',A.board.p,2.2],['throne',[0,2.1,-11.4],1.4],['archives',[-4.95,1.05,-23.4],1.2],['reliquary',[0,1.4,-23.5],1.0]])pick(null,r,{at:p,go:id});
  pick(null,1.3,{at:A.gate.p,leave:true});
  const seats=new Map();
  async function collection(){
    const g=await get('relics');if(dead)return;relics=new T.Group();relics.visible=false;const blank=n=>g.scene.getObjectByName(n);
    const codex=new T.Group();codex.position.set(...A.codex.p);codex.rotation.y=Math.atan2(A.codex.f[0],A.codex.f[2]);relics.add(codex);const cards=[];
    for(const r of data.relics){const seat=plan.relics.find(s=>s.kind===r.kind&&s.i===r.i),hold=new T.Group();let o;
      if(r.kind==='certificate'){o=blank('relic_plate').clone(true);hold.add(o);dress(o,look,'relic');const t=ink(700,980,(c,w,h)=>{c.textAlign='center';c.fillStyle='#d9bd7c';c.font=`500 34px ${plain}`;c.fillText('Certificate',w/2,170);c.fillStyle='#e9e3d2';c.font=`600 78px ${face}`;const words=r.title.replace('Artificial Intelligence Foundations','AI Foundations').split(' ');let rows=[],row='';for(const q of words){const next=row?row+' '+q:q;if(c.measureText(next).width>w-130&&row){rows.push(row);row=q;}else row=next;}rows.push(row);rows.forEach((q,i)=>c.fillText(q,w/2,410+(i-(rows.length-1)/2)*84));c.fillStyle='#a9b5ae';c.font=`450 36px ${plain}`;c.fillText(r.issuer,w/2,720);c.fillText(r.dateLabel,w/2,776);c.strokeStyle='#8c7444';c.lineWidth=3;c.beginPath();c.moveTo(w/2-70,640);c.lineTo(w/2+70,640);c.stroke();}),q=new T.Mesh(own(new T.PlaneGeometry(.47,.658)),own(new T.MeshStandardMaterial({map:t,transparent:true,roughness:.45,metalness:.2,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.10})));q.position.set(.34,0,.0165);o.add(q);codex.add(hold);cards.push(hold);
        const at=new T.Vector3(.34,0,0).applyAxisAngle(T.Object3D.DEFAULT_UP,codex.rotation.y).add(codex.position);seats.set(r.id,{r,hold,spin:codex,at,f:new T.Vector3(...A.codex.f),h:0,size:.44,card:cards.length-1});continue;}
      if(!seat)continue;
      if(r.kind==='paper'){o=blank('relic_folio').clone(true);dress(o,look,'relic');const left=ink(760,1000,(c,w,h)=>{c.fillStyle='#cfc3a4';c.fillRect(0,0,w,h);c.fillStyle='#6d5325';c.font=`500 30px ${plain}`;c.fillText('Research manuscript',80,140);c.fillStyle='#1e1a14';c.font=`600 84px ${face}`;let y=wrap(c,r.title,80,260,w-150,88);c.fillStyle='#463a28';c.font=`450 34px ${plain}`;wrap(c,r.type||'',80,y+30,w-150,46);}),right=ink(760,1000,(c,w,h)=>{c.fillStyle='#cfc3a4';c.fillRect(0,0,w,h);c.fillStyle='#6d5325';c.font=`500 30px ${plain}`;c.fillText('Question',80,140);c.fillStyle='#1e1a14';c.font=`500 47px ${face}`;let y=wrap(c,r.question||r.text,80,210,w-150,56);c.fillStyle='#6d5325';c.font=`500 30px ${plain}`;c.fillText('Contribution',80,y+40);c.fillStyle='#1e1a14';c.font=`450 32px ${plain}`;wrap(c,r.contribution,80,y+92,w-150,43);});
        o.traverse(m=>{if(!m.isMesh||!/^page/.test(m.material.name))return;const t=m.material.name==='pageL'?left:right,geo=m.geometry=own(m.geometry.clone()),at=geo.attributes.position,uv=new Float32Array(at.count*2);geo.computeBoundingBox();const {min,max}=geo.boundingBox;for(let i=0;i<at.count;i++){uv[i*2]=(at.getX(i)-min.x)/(max.x-min.x);uv[i*2+1]=(at.getZ(i)-min.z)/(max.z-min.z);}geo.setAttribute('uv',new T.BufferAttribute(uv,2));t.flipY=false;m.material=own(new T.MeshStandardMaterial({map:t,roughness:.86,side:T.DoubleSide,envMapIntensity:.4,emissive:0xffe9c8,emissiveMap:t,emissiveIntensity:.10}));m.userData.page=true;});hold.rotation.set(.42,Math.PI/2,0,'YXZ');}
      else{o=blank('relic_'+r.model);if(!o)continue;o=o.clone(true);dress(o,look,'relic');if(r.kind==='emblem')hold.rotation.set(0,Math.atan2(seat.f[0],seat.f[2]),0);else hold.rotation.y=Math.atan2(seat.f[0],seat.f[2]);if(r.kind==='emblem'){const tilt=new T.Group();tilt.rotation.x=Math.PI/2;tilt.add(o);o=tilt;}}
      const spin=new T.Group();spin.add(o);hold.add(spin);hold.position.set(...seat.p);relics.add(hold);const box=new T.Box3().setFromObject(o),h=r.kind==='emblem'||r.kind==='paper'?0:(box.max.y-box.min.y)/2,size=Math.max(.16,box.getSize(new T.Vector3()).length()/2);
      seats.set(r.id,{r,hold,spin,at:new T.Vector3(...seat.p).add(new T.Vector3(0,h,0)),f:new T.Vector3(...seat.f),h,size,rest:hold.position.clone(),lift:0});pick(null,Math.max(.17,size*.8),{at:[seat.p[0],seat.p[1]+h,seat.p[2]],open:r.id});}
    relics.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;if(o.material.name==='clear')o.renderOrder=6;}});relics.userData.cards=cards;cards.forEach((c,i)=>c.rotation.y=rest(i,0));pick(null,.55,{at:A.codex.p,open:data.relics.find(r=>r.kind==='certificate')?.id});scene.add(relics);
  }
  const rest=(i,chosen)=>{if(i===chosen)return 0;const n=(i-chosen+9)%9;return .5+(n-1)*2.85/7;};

  // ---- reflected surroundings, captured once per room
  const blankCube=()=>{const rt=new T.WebGLCubeRenderTarget(compact?64:128,{type:T.HalfFloatType}),cam=new T.CubeCamera(.1,2,rt),s=new T.Scene();s.background=new T.Color(.05,.06,.055);cam.update(renderer,s);const gen=new T.PMREMGenerator(renderer),e=gen.fromCubemap(rt.texture);gen.dispose();rt.dispose();return e;};
  const blank=blankCube(),mark=n=>performance.mark('fortress-'+n);scene.environment=blank.texture;scene.environmentIntensity=1.8;look.placeholder(blank.texture);own(blank);
  const envs={};function capture(name,at){if(dead||renderer.getContext().isContextLost())return;const vis=[shafts,dust,gate.root,flames[0],relics].map(o=>o&&[o,o.visible]);vis.forEach(v=>v&&(v[0].visible=false));const show=Object.entries(rooms).map(([n,o])=>[o,o.visible]);show.forEach(([o])=>o.visible=o===rooms[name]||name==='nave'&&o!==rooms.crypt);
    const rt=new T.WebGLCubeRenderTarget(compact?64:128,{type:T.HalfFloatType}),cube=new T.CubeCamera(.1,40,rt),tm=renderer.toneMapping,haze=scene.fog.density,m=look.mirror.on.value;look.mirror.on.value=0;scene.fog.density=0;cube.position.set(...at);scene.add(cube);renderer.toneMapping=T.NoToneMapping;cube.update(renderer,scene);renderer.toneMapping=tm;scene.fog.density=haze;look.mirror.on.value=m;scene.remove(cube);
    const gen=new T.PMREMGenerator(renderer),next=gen.fromCubemap(rt.texture);gen.dispose();rt.dispose();vis.forEach(v=>v&&(v[0].visible=v[1]));show.forEach(([o,v])=>o.visible=v);envs[name]?.dispose();envs[name]=next;look.setEnvironment(name,next.texture,1);if(name==='crypt')look.setEnvironment('relic',next.texture,2.3);if(name==='nave'){look.setEnvironment('live',next.texture,6);}if(name==='nave'||!scene.environment)scene.environment=next.texture;scene.environmentIntensity=1.8;dirty=10;}
  const centres={nave:[0,3,2],west:[-7,2,-1],east:[7,2,1],crypt:[0,1.9,-20.6]};

  // ---- planar reflection for the polished floor
  const mirror=compact?null:{target:own(new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:0})),camera:new T.PerspectiveCamera(),on:true};if(mirror)look.mirror.map.value=mirror.target.texture;
  const up=new T.Vector3(),dir=new T.Vector3(),v=new T.Vector3(),q=new T.Vector3(),clip=new T.Plane(),slant=new T.Vector4(),corner=new T.Vector4();
  function reflect(){if(!mirror?.on||!floors.length){look.mirror.on.value=0;return;}const c=mirror.camera;c.position.copy(camera.position);c.position.y*=-1;camera.getWorldDirection(dir);dir.y*=-1;up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1;c.up.copy(up);c.lookAt(v.copy(c.position).add(dir));c.projectionMatrix.copy(camera.projectionMatrix);c.projectionMatrixInverse.copy(camera.projectionMatrixInverse);c.updateMatrixWorld();
    look.mirror.matrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // Slant the near plane onto the floor instead of using a clipping plane, which would need a second copy of every shader.
    clip.normal.set(0,1,0);clip.constant=-.004;clip.applyMatrix4(c.matrixWorldInverse);slant.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);const m=c.projectionMatrix.elements;corner.set((Math.sign(slant.x)+m[8])/m[0],(Math.sign(slant.y)+m[9])/m[5],-1,(1+m[10])/m[14]);slant.multiplyScalar(2/slant.dot(corner));m[2]=slant.x;m[6]=slant.y;m[10]=slant.z+1;m[14]=slant.w;
    look.mirror.on.value=0;floors.forEach(f=>f.visible=false);dust.visible=false;const tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(mirror.target);renderer.clear();renderer.render(scene,c);renderer.setRenderTarget(null);renderer.toneMapping=tm;floors.forEach(f=>f.visible=true);dust.visible=true;look.mirror.on.value=1;}

  let composer=null,glare=null;if(!compact){composer=new EffectComposer(renderer,new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4}));composer.addPass(new RenderPass(scene,camera));composer.addPass(glare=new UnrealBloomPass(new T.Vector2(8,8),.34,.62,.92));composer.addPass(new OutputPass());}
  function draw(){renderer.info.reset();const inMirror=mirror&&mirror.on&&camera.position.y<6;if(inMirror)reflect();if(composer&&level<3)composer.render();else renderer.render(scene,camera);veil.draw(renderer,W/H);}
  function resize(){W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);composer?.setPixelRatio(dpr);composer?.setSize(W,H);if(mirror)mirror.target.setSize(Math.round(W*dpr*.5),Math.round(H*dpr*.5));camera.aspect=W/H;dust.material.uniforms.scale.value=H*dpr*.012;shift.x=NaN;dirty=8;}

  // ---- where the visitor is
  const pose={x:0,y:3.1,z:13.7,yaw:0,pitch:-.02},shift={x:0,y:0},sight={yaw:0,pitch:0},pointer={x:0,y:0},walk={x:0,z:0};let station=at,trip=null,inspected=null,zoom=1,spinGoal=[0,0],settled=0,zone='nave',arriving=null;
  const facing=(from,to)=>{const x=to[0]-from[0],y=to[1]-from[1],z=to[2]-from[2];return [Math.atan2(-x,-z),Math.atan2(y,Math.hypot(x,z))];},turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  function framing(){if(!W||!H)return {x:0,y:0};const wide=W/H>1,p=places[station];if(inspected)return wide?{x:-Math.min(.20,230/W),y:0}:{x:0,y:-.21};return wide?{x:Math.min(p.shift??.09,310/W),y:-.02}:{x:0,y:p.lift??-.10};}
  function lens(){const r=W&&H?W/H:1.6;return inspected?(r>1?34:46):r>1.25?places[station].fov??47:r>1?54:clamp(47+(1-r)*36,47,68);}
  function travel(at,to,{instant=false,speed=1,done}={}){
    const end={x:at[0],y:at[1],z:at[2]},[yaw,pitch]=facing(at,to);walk.x=walk.z=0;settled=0;sight.yaw=sight.pitch=0;
    if(instant||still){Object.assign(pose,end,{yaw,pitch});trip=null;dirty=12;done?.();return;}
    const points=route([pose.x,pose.z],[end.x,end.z]).map(p=>new T.Vector3(p[0],0,p[1])).filter((p,i,a)=>!i||p.distanceTo(a[i-1])>.05);if(points.length<2)points.push(new T.Vector3(end.x,0,end.z+.001));
    const curve=new T.CatmullRomCurve3(points,false,'centripetal'),length=curve.getLength();trip={curve,length,t:0,time:clamp(1.05+length/4.3,1.25,6.2)/speed,start:{...pose},end:{...end,yaw,pitch},done,cruise:length>3?1.66:null};
  }
  function moveCamera(dt){
    if(arriving){arriving.t+=dt;if(arriving.t>arriving.hold){const a=arriving;arriving=null;a.go();}else{const k=arriving.t/arriving.hold;pose.z=13.9-.75*smooth(k*.6);pose.y=3.0-.25*smooth(k*.6);}}
    if(trip){const c=trip;c.t=Math.min(1,c.t+dt/c.time);const u=Math.min(1,c.t*c.t*c.t*(c.t*(c.t*6-15)+10)),p=c.curve.getPointAt(u);pose.x=p.x;pose.z=p.z;
      const mid=Math.sin(Math.PI*u);pose.y=T.MathUtils.lerp(c.start.y,c.end.y,u);if(c.cruise)pose.y=T.MathUtils.lerp(pose.y,c.cruise,mid*.8);
      let yaw=turn(c.start.yaw,c.end.yaw,smooth(u*1.05)),pitch=T.MathUtils.lerp(c.start.pitch,c.end.pitch,smooth(u*1.05));
      if(c.length>3.2){const a=c.curve.getPointAt(Math.min(1,u+2.4/c.length)),ahead=Math.hypot(a.x-p.x,a.z-p.z)>.25?Math.atan2(-(a.x-p.x),-(a.z-p.z)):c.end.yaw,out=smooth(c.t/.32),home=smooth((c.t-.52)/.42);yaw=turn(turn(c.start.yaw,ahead,out),c.end.yaw,home);pitch=T.MathUtils.lerp(T.MathUtils.lerp(c.start.pitch,-.02,out),c.end.pitch,home);}
      pose.yaw=yaw;pose.pitch=pitch;if(c.t>=1){trip=null;c.done?.();}}
    else if(walk.x||walk.z){const s=Math.sin(pose.yaw+sight.yaw),c=Math.cos(pose.yaw+sight.yaw),k=2.5*dt,[x,z]=step(pose.x,pose.z,(walk.x*c+walk.z*s)*k,(-walk.x*s+walk.z*c)*k);pose.x=x;pose.z=z;pose.y=damp(pose.y,1.68,4,dt);pose.yaw+=sight.yaw;sight.yaw=0;pose.pitch=damp(pose.pitch,-.03,2,dt);report();}
    const s=inspected&&!trip?inspected:null;if(s){const d=distanceTo(s)*zoom,h=s.r.kind==='paper'?.50:s.r.kind==='certificate'||s.r.kind==='emblem'?0:.10,a=viewpoint(s,d,h),k=1-Math.exp(-dt*7);pose.x+=(a[0]-pose.x)*k;pose.y+=(a[1]-pose.y)*k;pose.z+=(a[2]-pose.z)*k;const [yy,pp]=facing([pose.x,pose.y,pose.z],s.at.toArray());pose.yaw=turn(pose.yaw,yy,k);pose.pitch+=(pp-pose.pitch)*k;}
    settled=Math.min(1,settled+dt*.7);const idle=still||trip?0:settled,px=idle*pointer.x*.035,py=idle*pointer.y*.018,breathe=idle*(inspected?0:Math.sin(elapsed*.55)*.0035);
    camera.position.set(pose.x+Math.cos(pose.yaw)*pointer.x*.05*idle*(inspected?0:1),pose.y+breathe,pose.z-Math.sin(pose.yaw)*pointer.x*.05*idle*(inspected?0:1));camera.rotation.set(pose.pitch+sight.pitch+py*(inspected?.3:1),pose.yaw+sight.yaw-px*(inspected?.3:1),0,'YXZ');
    const f=framing(),fov=lens(),k=still||Number.isNaN(shift.x)?1:1-Math.exp(-dt*4);shift.x=(Number.isNaN(shift.x)?f.x:shift.x)+(f.x-(shift.x||0))*k;shift.y+=(f.y-shift.y)*k;camera.fov+=(fov-camera.fov)*k;camera.setViewOffset(W,H,-shift.x*W,-shift.y*H,W,H);camera.updateMatrixWorld();
  }
  const distanceTo=s=>s.r.kind==='paper'?(W/H>1?.84:clamp(.72/(W/H),.9,1.6)):s.r.kind==='certificate'?1.35:clamp(s.size*(W/H>1?3.7:3.5),.62,1.5);
  function viewpoint(s,d,h){return [s.at.x+s.f.x*Math.sqrt(Math.max(.04,d*d-h*h)),s.at.y+h,s.at.z+s.f.z*Math.sqrt(Math.max(.04,d*d-h*h))];}
  let reported=null;function report(){const n=near(pose.x,pose.z);if(n&&n!==reported){reported=n;station=n;callbacks.station?.(n,true);}}

  function lamps(dt,snap){const s=inspected,k=snap?1:1-Math.exp(-dt*5);let kp,kt,ki,ka,rp,ri;
    if(s){const side=new T.Vector3(s.f.z,0,-s.f.x);kp=v.copy(s.at).addScaledVector(s.f,1.15).addScaledVector(side,-.85);kp.y+=1.15;kt=s.at;ki=s.r.kind==='paper'?9:s.r.kind==='certificate'?10:s.r.id==='relic-doom'?13:21;ka=.40;rp=q.copy(s.at).addScaledVector(s.f,-.18).addScaledVector(side,.75);rp.y+=.45;ri=s.r.kind==='paper'?.1:s.r.kind==='emblem'?.4:.7;}
    else if(zone==='crypt'){kp=v.set(.9,4.7,-20.4);kt=up.set(0,1.0,-23.6);ki=150;ka=.62;rp=q.set(0,3.4,-28.6);ri=.8;}
    else{kp=v.set(2.5,6.9,-5.4);kt=up.set(0,1.95,-11.35);ki=185;ka=.30;rp=q.set(-1.9,3.9,-13.3);ri=20;}
    if(glare)glare.strength+=((s?.09:.34)-glare.strength)*k;
    const far=key.position.distanceTo(kp)>6;const j=far?1:k;key.position.lerp(kp,j);key.target.position.lerp(kt,j);key.intensity+=(ki-key.intensity)*k;key.angle+=(ka-key.angle)*j;rim.position.lerp(rp,j);rim.intensity+=(ri-rim.intensity)*k;if(far||s||doom.moving)renderer.shadowMap.needsUpdate=true;key.target.updateMatrixWorld();}
  function animate(dt){
    look.time.value=elapsed;look.wake.value=still?1:damp(look.wake.value,arriving||veil.covering?0:1,.95,dt);
    const next=area(pose.x,pose.z);if(next!==zone){zone=next;if(envs[zone]){scene.environment=envs[zone].texture;if(zone!=='crypt')look.setEnvironment('live',envs[zone].texture,6);}}
    const crypt=zone==='crypt',z=pose.z,x=pose.x;if(rooms.nave)rooms.nave.visible=true;if(rooms.west)rooms.west.visible=!crypt&&x<7;if(rooms.east)rooms.east.visible=!crypt&&x>-7;if(rooms.crypt)rooms.crypt.visible=crypt||z<-6;if(relics)relics.visible=crypt||z<-12.5;if(machines)machines.root.visible=!crypt;shafts.visible=level<4;flames[0].visible=!crypt;gate.root.visible=!crypt;
    if(gate.root.visible)gate.set(1,1,.62+.06*Math.sin(elapsed*1.3));
    if(doom.root){doom.root.visible=doom.props.visible=!crypt;const goal=still?(station==='throne'?1:.0):(z<1.5&&zone==='nave'&&!arriving?1:0),old=doom.rise;doom.rise=still?goal:damp(doom.rise,goal,1.15,dt);doom.moving=Math.abs(old-doom.rise)>.0002;for(const n of idle)doom.bones[n]&&doom.pose[n]&&doom.bones[n].quaternion.copy(doom.pose[n]);doom.action.time=clamp(doom.rise,0,.9999)*doom.length;doom.mixer.update(0);for(const n of idle)if(doom.bones[n])(doom.pose[n]??=new T.Quaternion()).copy(doom.bones[n].quaternion);
      const b=doom.bones,w=elapsed;if(!still){if(b.head)b.head.rotateX(.018*Math.sin(w*.7)),b.head.rotateY(.035*Math.sin(w*.31));if(b.armL)b.armL.rotateZ(.012*Math.sin(w*.9));if(b.armR)b.armR.rotateZ(-.012*Math.sin(w*.9+.4));}
      const show=smooth((doom.rise-.62)*3);doom.props.visible=!crypt&&show>.01;if(doom.props.visible){doom.root.updateMatrixWorld(true);b.handL.getWorldPosition(v);doom.map.position.set(v.x+.10,v.y+.90+.02*Math.sin(w*.8),v.z+.10);doom.map.scale.setScalar(Math.max(.001,show));doom.map.rotation.set(-.04,-.20+.16*Math.sin(w*.23),0);b.handR.getWorldPosition(v);doom.orb.position.set(v.x-.06,v.y+.34+.02*Math.sin(w*1.1),v.z+.06);doom.orb.scale.setScalar(Math.max(.001,show)*1.25);doom.seed.rotation.set(w*.4,w*.7,0);doom.cage.rotation.set(w*.5,w*.3,0);doom.cage2.rotation.set(1.2-w*.35,w*.45,0);}}
    if(machines)machines.update(still?4:dt,elapsed,station);
    if(relics?.visible)for(const s of seats.values()){const on=s===inspected;if(s.r.kind==='certificate'){const chosen=inspected?.r.kind==='certificate'?inspected.card:relics.userData.chosen??0;if(on)relics.userData.chosen=s.card;const a=rest(s.card,chosen);s.hold.rotation.y=still?a:turn(s.hold.rotation.y,a,1-Math.exp(-dt*4));if(on){s.spinX=damp(s.spinX||0,spinGoal[0]*.35,6,dt);}continue;}
      s.lift=still?+on:damp(s.lift,on?1:0,4,dt);if(s.rest)s.hold.position.y=s.rest.y+s.lift*(s.r.kind==='paper'||s.r.kind==='emblem'?0:.035);if(s.r.kind==='emblem')s.hold.position.copy(s.rest).addScaledVector(s.f,s.lift*.16);
      const gx=on?spinGoal[0]:0,gy=on?spinGoal[1]:0,m=1-Math.exp(-dt*9);if(!on)s.spin.rotation.y=Math.atan2(Math.sin(s.spin.rotation.y),Math.cos(s.spin.rotation.y));s.spin.rotation.y+=(gx-s.spin.rotation.y)*(still?1:on?m:m*.4);s.spin.rotation.x+=(gy-s.spin.rotation.x)*(still?1:m);if(on&&!still&&!dragging&&s.r.kind!=='paper'&&s.r.kind!=='emblem')spinGoal[0]+=dt*.16;}
    lamps(dt,still);
  }

  // ---- loop and quality
  let sample=performance.now(),sampleFrames=0,bad=0,good=0,restored=false;
  function govern(now){sampleFrames++;if(now-sample<1000)return;const fps=sampleFrames*1000/(now-sample);sampleFrames=0;sample=now;canvas.dataset.fps=fps.toFixed(0);canvas.dataset.dpr=String(dpr);canvas.dataset.level=String(level);canvas.dataset.effects=String(Boolean(composer&&level<3));canvas.dataset.mirror=String(Boolean(mirror?.on));if(still||!canvas.dataset.complete)return;   // loading stutter says nothing about the device
    if(fps<38){good=0;if(++bad>=2){bad=0;if(mirror?.on){mirror.on=false;level=1;}else if(dpr>minDpr+.3){dpr=+(dpr-.2).toFixed(2);resize();}else if(level<3){level=3;}else if(dpr>minDpr){dpr=Math.max(minDpr,+(dpr-.15).toFixed(2));resize();}else level=4;}}else{bad=0;if(fps>56&&!restored&&level===1&&++good>=4){restored=true;level=0;mirror.on=true;}}}
  function render(now){if(dead||paused)return;frame=requestAnimationFrame(render);const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;if(still&&dirty<=0&&veil.uniforms.outer.value<0)return;dirty--;if(!still)elapsed+=dt;tickVeil(dt);moveCamera(dt);animate(dt);draw();frames++;govern(now);
    if(frames%12===0||still)Object.assign(canvas.dataset,{frames:String(frames),station,zone,camera:camera.position.toArray().map(n=>n.toFixed(2)).join(','),calls:String(renderer.info.render.calls),triangles:String(renderer.info.render.triangles),geometries:String(renderer.info.memory.geometries),textures:String(renderer.info.memory.textures),travelling:String(Boolean(trip||arriving)),inspecting:inspected?.r.id||'',turn:inspected?inspected.spin.rotation.y.toFixed(2):'0',rise:doom.rise.toFixed(2)});}
  const u=veil.uniforms;let sweep=null;function tickVeil(dt){if(!sweep)return;sweep.t+=dt/sweep.time;const k=smooth(sweep.t);u[sweep.name].value=sweep.from+(sweep.to-sweep.from)*k;if(sweep.t>=1){const d=sweep.done;if(sweep.name==='inner'){u.inner.value=-1;u.outer.value=-1;}sweep=null;d();}}
  const wipe=(name,from,to,time)=>new Promise(done=>{sweep={name,from,to,time,t:0,done};});
  function wake(){cancelAnimationFrame(frame);last=0;sample=performance.now();sampleFrames=0;dirty=8;if(!dead&&!paused&&!document.hidden)frame=requestAnimationFrame(render);}

  // ---- hands
  const undo=[],listen=(n,t,f,o)=>{n.addEventListener(t,f,o);undo.push(()=>n.removeEventListener(t,f,o));},pointers=new Map(),ray=new T.Raycaster(),ball=new T.Sphere(),hit=new T.Vector3(),ground=new T.Plane(new T.Vector3(0,1,0),0);let dragging=false,moved=0,pinch=0;
  function aim(e){const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);
    let best=null,dist=1e9;for(const p of picks){const [x,y,z]=p.at;const room=area(x,z);if(room!==zone&&!(zone==='nave'&&room!=='crypt')&&!(room==='nave'&&zone!=='crypt'))continue;ball.center.set(x,y,z);ball.radius=p.r;if(!ray.ray.intersectSphere(ball,hit))continue;const d=hit.distanceTo(camera.position);if(p.open&&d>7||p.act&&(d>5||station!==p.act))continue;if(p.go&&p.go===station)continue;const score=d-(p.open||p.act?2:0);if(score<dist){dist=score;best={...p,d};}}
    if(ray.ray.intersectPlane(ground,hit)&&hit.distanceTo(camera.position)<9&&free(hit.x,hit.z)&&(!best||hit.distanceTo(camera.position)<best.d-.6&&!best.open&&!best.act))best={walk:[hit.x,hit.z]};return best;}
  listen(canvas,'pointerdown',e=>{canvas.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=0;dragging=true;pinch=0;callbacks.touch?.();});
  listen(canvas,'pointermove',e=>{const old=pointers.get(e.pointerId);if(e.pointerType==='mouse'){pointer.x=clamp(e.clientX/innerWidth*2-1,-1,1);pointer.y=clamp(1-e.clientY/innerHeight*2,-1,1);}
    if(!old){if(!still&&e.pointerType==='mouse'){const t=aim(e);canvas.style.cursor=t?(t.walk?'default':'pointer'):'grab';}return;}
    const dx=e.clientX-old[0],dy=e.clientY-old[1];moved+=Math.abs(dx)+Math.abs(dy);pointers.set(e.pointerId,[e.clientX,e.clientY]);dirty=8;
    if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&inspected)zoom=clamp(zoom*pinch/d,.55,1.5);pinch=d;return;}
    if(inspected){if(inspected.r.kind!=='paper'){spinGoal[0]+=dx*.0085;spinGoal[1]=clamp(spinGoal[1]+dy*.005,-.7,.7);}}else if(moved>4&&!trip){sight.yaw+=dx*.0032;sight.pitch=clamp(sight.pitch+dy*.0024,-.75-pose.pitch,.8-pose.pitch);canvas.style.cursor='grabbing';}});
  const release=e=>{const had=pointers.delete(e.pointerId);if(pointers.size)return;dragging=false;if(!had||e.type==='pointercancel'||moved>8||trip&&trip.t<.8)return;const t=aim(e);if(!t){if(inspected)callbacks.close?.();return;}if(t.open)callbacks.open?.(t.open);else if(inspected)callbacks.close?.();else if(t.act)callbacks.act?.(t.act);else if(t.go)callbacks.go?.(t.go);else if(t.leave)callbacks.leave?.();else if(t.walk){const y=1.68,to=[t.walk[0]-Math.sin(pose.yaw+sight.yaw)*3,y-.12,t.walk[1]-Math.cos(pose.yaw+sight.yaw)*3];pose.yaw+=sight.yaw;pose.pitch+=sight.pitch;travel([t.walk[0],y,t.walk[1]],to,{speed:1.15,done:report});}};
  listen(canvas,'pointerup',release);listen(canvas,'pointercancel',release);listen(canvas,'pointerleave',()=>{pointer.x=pointer.y=0;});listen(document,'visibilitychange',wake);
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();paused=true;cancelAnimationFrame(frame);callbacks.contextLost?.();});listen(canvas,'webglcontextrestored',()=>{if(!dead)callbacks.contextRestored?.();});
  const observer=new ResizeObserver(resize);observer.observe(host);

  function dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer.disconnect();undo.forEach(f=>f());doom.mixer?.stopAllAction();const geo=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>mats.add(m));o.skeleton?.dispose?.();});geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());machines?.dispose();gate.dispose();veil.dispose();look.dispose();owned.forEach(o=>o.dispose());Object.values(envs).forEach(e=>e.dispose());key.shadow.map?.dispose();composer?.passes.forEach(p=>p.dispose?.());composer?.dispose();draco.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
  function go(id,o={}){const p=places[id];if(!p)return;arriving=null;station=reported=id;inspected=null;renderer.shadowMap.needsUpdate=true;pose.yaw+=sight.yaw;pose.pitch+=sight.pitch;const wing=wings[id];if(wing&&!rooms[wing])room(wing).catch(()=>callbacks.assetError?.());travel(p.at,p.to,o);}
  async function open(id,o={}){await room('crypt');const s=seats.get(id);if(!s||dead)return false;inspected=s;zoom=1;spinGoal=[0,0];for(const q of seats.values())q.hold.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=!compact&&q===s&&m.material.name!=='clear';});arriving=null;station=reported=s.r.kind==='paper'?'archives':'reliquary';pose.yaw+=sight.yaw;pose.pitch+=sight.pitch;const h=s.r.kind==='paper'?.50:s.r.kind==='certificate'||s.r.kind==='emblem'?0:.10;travel(viewpoint(s,distanceTo(s),h),s.at.toArray(),{...o,speed:1.1});return true;}
  // Desktop draws into the post-processing target, phones straight to the canvas; captures always use a target.
  let entered;const inside=new Promise(r=>entered=r);
  async function compile(){const jobs=[];if(compact)jobs.push(renderer.compileAsync(scene,camera));renderer.setRenderTarget(composer?composer.renderTarget1:probe);jobs.push(renderer.compileAsync(scene,camera));renderer.setRenderTarget(null);await Promise.allSettled(jobs);}
  const probe=own(new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}));
  try{
    resize();const wing=wings[at]||(data.relics.some(r=>r.id===at)?'crypt':null);
    mark('start');await Promise.all([room('nave'),character(),apparatus(),wing&&room(wing)]);if(dead)return null;mark('models');
    // Compile in parallel first; the captures then reuse every program.
    Object.values(rooms).forEach(r=>r.visible=true);if(relics)relics.visible=true;
    await Promise.all([look.ready(),compile(),veil.warmUp(renderer)]);if(dead)return null;mark('compiled');
    capture('nave',centres.nave);if(wing)capture(wing,centres[wing]);mark('captured');
    // The other wings arrive while the visitor is looking around.
    const rest=['west','east','crypt'].filter(n=>n!==wing);(async()=>{await inside;for(const n of rest){try{await room(n);await look.ready();if(dead)return;rooms[n].visible=true;if(n==='crypt'&&relics)relics.visible=true;await compile();if(dead)return;capture(n,centres[n]);if(n!=='crypt')capture('nave',centres.nave);}catch{if(!dead)callbacks.assetError?.();}}if(!dead){canvas.dataset.complete='true';callbacks.complete?.();}})();
  }catch(e){dispose();throw e;}
  return {canvas,dispose,go,open,
    close(){if(!inspected)return;const id=station;inspected=null;renderer.shadowMap.needsUpdate=true;go(id);},
    // Arrive through the gate: the tunnel opens, the hall is seen whole, then the walk begins.
    async enter(id,{relic=null,direct=false}={}){setTimeout(entered,still?0:direct?300:1200);const start=()=>relic?open(relic,{instant:direct}):go(id,{instant:direct});if(still){start();wake();return;}
      look.wake.value=0;if(direct){start();u.outer.value=2;u.inner.value=0;wake();await wipe('inner',0,1.75,1.5);return;}
      Object.assign(pose,{x:0,y:3,z:13.9,yaw:0,pitch:-.035});u.outer.value=2;u.inner.value=-1;arriving={t:0,hold:3.1,go:start};wake();await wipe('inner',0,1.75,1.7);},
    async leave(){if(still)return;const gateSeen=zone==='nave'&&pose.z>5;arriving=null;inspected=null;if(gateSeen){trip=null;travel([0,2.35,13.2],[0,2.5,15.6],{speed:1.25});await new Promise(r=>setTimeout(r,900));}u.warm.value=1;u.centre.value.set(0,0);u.inner.value=-1;await wipe('outer',0,1.75,.95);},
    act(id,on,look=true){if(!machines)return;if(id==='core'){const moved=machines.state.vault!==on;machines.state.vault=on;if(moved&&look&&station==='core')on?travel([-8.05,1.74,-7.42],[-8.62,1.76,-9.66]):travel(places.core.at,places.core.to);}if(id==='control')machines.state.confirm=on;dirty=60;},
    zoom(f){if(inspected){zoom=clamp(zoom*f,.55,1.5);dirty=30;}},spin(x,y){spinGoal[0]+=x;spinGoal[1]=clamp(spinGoal[1]+y,-.7,.7);dirty=30;},
    walk(x,z){if(trip||arriving||inspected)return;walk.x=x;walk.z=z;if(still&&(x||z)){pose.yaw+=0;const s=Math.sin(pose.yaw+sight.yaw),c=Math.cos(pose.yaw+sight.yaw),[a,b]=step(pose.x,pose.z,(x*c+z*s)*.5,(-x*s+z*c)*.5);pose.x=a;pose.z=b;walk.x=walk.z=0;report();dirty=8;}},
    turn(a){if(!trip&&!inspected){sight.yaw+=a;dirty=8;}},
    setStill(on){still=on;if(on){trip&&Object.assign(pose,trip.end);trip=null;arriving=null;u.inner.value=u.outer.value=-1;sweep=null;}dirty=16;},
    pause(on){paused=on;wake();},get inspecting(){return inspected?.r.id||null;},
    ear(){camera.getWorldDirection(dir);return {at:camera.position.toArray(),forward:dir.toArray()};}};
}
