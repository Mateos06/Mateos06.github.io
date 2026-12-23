import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createLook, engraver } from './fortress-look.mjs';
import { createExhibits, dress } from './fortress-exhibits.mjs';
import { createTour, facing } from './fortress-tour.mjs';
import { createVeil, createAperture } from './portal.mjs';
import { createMirror } from './mirror.mjs';
import { route, area, step, free } from './fortress-paths.mjs';
import plan from './fortress-plan.json';

const base='/assets/models/doom/',damp=T.MathUtils.damp,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const wing=p=>area(p[0],p[2]);

// Warm the browser cache while the gate is still opening.
export function prefetch(){const compact=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches&&innerWidth<1100;for(const u of ['fortress-nave.glb',compact?'figure-mobile.glb':'figure.glb','exhibits.glb','light/'+(compact?'m/':'')+'nave.webp'])fetch(base+u,{priority:'low'}).catch(()=>{});}
export async function createFortress(host,callbacks,{data,still=false,at='hall'}){
  const compact=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches&&innerWidth<1100;
  const renderer=new T.WebGLRenderer({antialias:compact,powerPreference:'high-performance'}),canvas=renderer.domElement;
  canvas.dataset.renderer='fortress';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive three-dimensional fortress with project exhibits');host.append(canvas);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.info.autoReset=false;renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.05,70),fogColour=new T.Color().setRGB(.006,.012,.010);scene.background=fogColour;scene.fog=new T.FogExp2(fogColour,.017);scene.add(camera);
  const owned=new Set(),own=x=>(owned.add(x),x),look=createLook({compact,plan,base,failed:()=>callbacks.assetError?.()}),ink=engraver({own,compact});
  const draco=new DRACOLoader().setDecoderPath('/decoders/').setWorkerLimit(compact?1:3),loader=new GLTFLoader().setDRACOLoader(draco),veil=createVeil(),A=plan.anchors,tour=createTour(plan,data.chambers),{stops,U}=tour;
  draco.preload();look.warm('nave','wall','floor','stone','metal','cloth');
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
  const rooms={},jobs=new Map(),floors=[],picks=[];let exhibits=null,missing=false;const asked=new Map();
  // A dropped connection gets two more chances.
  const get=async n=>{for(let i=1;;i++)try{const g=await loader.loadAsync(base+n+'.glb');if(g.scene)return g;throw Error(n);}catch(e){if(dead||i===3)throw e;await new Promise(r=>setTimeout(r,600*i));}},pick=(at,r,o)=>picks.push({at,r,...o});
  function room(name){if(!jobs.has(name))jobs.set(name,(async()=>{
    const g=await get('fortress-'+name);if(dead)return;dress(g.scene,look,name);g.scene.traverse(o=>{if(!o.isMesh)return;o.matrixAutoUpdate=false;o.updateMatrix();if(o.material.name==='floor')floors.push(o);if(o.material.name==='clear')o.renderOrder=6;});g.scene.visible=false;scene.add(g.scene);rooms[name]=g.scene;dirty=10;})().catch(e=>{jobs.delete(name);throw e;}));return jobs.get(name);}
  const idle=['head','armL','armR'],doom={rise:0,pose:{},mixer:null,bones:{},root:null,props:new T.Group()};
  async function character(){const g=await get(compact?'figure-mobile':'figure');if(dead)return;const m=look.figure();g.scene.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=!compact;o.receiveShadow=!compact;o.frustumCulled=false;}if(o.isBone)doom.bones[o.name]=o;});
    g.scene.position.set(A.doom.p[0],A.doom.p[1]+1.012,A.doom.p[2]);g.scene.scale.setScalar(1.06);scene.add(g.scene);doom.root=g.scene;doom.mixer=new T.AnimationMixer(g.scene);const a=doom.mixer.clipAction(g.animations[0]);a.play();a.paused=true;doom.action=a;doom.length=g.animations[0].duration;held();dirty=10;}
  // One light for every project, placed as the exhibits stand in the fortress. The same chart lies on the table in the hall.
  const tint={intelligence:[.12,1.55,.72],innovation:[.75,1.35,.25],strategy:[1.70,1.02,.34],environment:[.20,1.15,1.35],engineering:[1.65,.62,.22],library:[1.25,1.15,.92],forecasting:[1.35,.42,.66]},lights=stops.filter(s=>s.kind==='exhibit').map(s=>({id:s.id,p:A['ex_'+s.id].p,rgb:tint[s.chamber]}));
  function held(){
    const map=new T.Group(),orb=new T.Group(),k=.034,line=own(new T.MeshBasicMaterial({color:new T.Color(.05,.42,.22)})),at=l=>new T.Vector3(l.p[0]*k*1.15,(-l.p[2]-9.8)*k,0);
    doom.stars=lights.map(l=>{const o=new T.Mesh(own(new T.IcosahedronGeometry(.026,2)),own(new T.MeshBasicMaterial({color:new T.Color(...l.rgb)})));o.position.copy(at(l));map.add(o);return o;});
    lights.slice(1).forEach((l,i)=>{const a=at(lights[i]),b=at(l),o=new T.Mesh(own(new T.CylinderGeometry(.0018,.0018,a.distanceTo(b),5)),line);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());map.add(o);});
    for(const r of [.74,.79])map.add(new T.Mesh(own(new T.TorusGeometry(r,.0024,6,96)),line));
    const seed=new T.Mesh(own(new T.IcosahedronGeometry(.052,1)),own(new T.MeshBasicMaterial({color:new T.Color(.04,1.05,.44)}))),cage=new T.Mesh(own(new T.TorusGeometry(.115,.0055,10,56)),look.surface('gold')),cage2=new T.Mesh(own(new T.TorusGeometry(.150,.0045,10,60)),look.surface('steel')),halo=new T.Sprite(own(new T.SpriteMaterial({map:ink(128,128,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'#1fd07a5c');q.addColorStop(.35,'#0f8a4c22');q.addColorStop(1,'#00000000');g.fillStyle=q;g.fillRect(0,0,w,w);}),blending:T.AdditiveBlending,depthWrite:false,transparent:true})));halo.scale.setScalar(.75);orb.add(seed,cage,cage2,halo);doom.props.add(map,orb);scene.add(doom.props);Object.assign(doom,{map,orb,seed,cage,cage2});}
  const chart={group:new T.Group(),pins:[]};{
    const k=.030,p=(x,z,y=.935)=>new T.Vector3(x*k,y,8+(z+7.2)*k),path=new T.CatmullRomCurve3(tour.points.filter((_,i)=>i%6===0).map(q=>p(q[0],q[1])));chart.at=p;
    chart.group.add(new T.Mesh(own(new T.TubeGeometry(path,420,.0022,5)),own(new T.MeshBasicMaterial({color:new T.Color(.10,.85,.42)}))));
    for(const l of lights){const o=new T.Mesh(own(new T.ConeGeometry(.016,.085,10).rotateX(Math.PI).translate(0,.043,0)),own(new T.MeshBasicMaterial({color:new T.Color(...l.rgb)})));o.position.copy(p(l.p[0],l.p[2]));chart.group.add(o);chart.pins.push(o);}
    chart.you=new T.Mesh(own(new T.SphereGeometry(.013,14,10)),own(new T.MeshBasicMaterial({color:new T.Color(2.4,2.1,1.5)})));chart.group.add(chart.you);scene.add(chart.group);}
  async function apparatus(){const g=await get('exhibits');if(dead)return;await Promise.all(['400 40px Marcellus','600 30px Manrope'].map(f=>document.fonts?.load(f).catch(()=>{})));exhibits=createExhibits({parts:g.scene,plan,data:{...data.demos,chambers:data.chambers,names:data.names},look,ink,own,compact,still});exhibits.root.visible=!late;scene.add(exhibits.root);for(const [id,s] of asked)exhibits.put(id,s);
    for(const s of stops)if(s.kind==='exhibit'){const p=A['ex_'+s.id].p;pick([p[0],1.02,p[2]],1.0,{go:s.id,body:true});const b=A['sign_'+s.id];if(b)pick(b.p,.8,{go:s.id});}dirty=10;}
  pick([0,2.1,-11.4],1.4,{go:'throne'});pick([0,.95,8],1.2,{go:'hall'});pick(A.gate.p,1.3,{leave:true});

  // ---- reflected surroundings, captured once per room
  const blankCube=()=>{const rt=new T.WebGLCubeRenderTarget(compact?64:128,{type:T.HalfFloatType}),cam=new T.CubeCamera(.1,2,rt),s=new T.Scene();s.background=new T.Color(.05,.06,.055);cam.update(renderer,s);const gen=new T.PMREMGenerator(renderer),e=gen.fromCubemap(rt.texture);gen.dispose();rt.dispose();return e;};
  const blank=blankCube(),mark=n=>performance.mark('fortress-'+n);scene.environment=blank.texture;scene.environmentIntensity=1.8;look.placeholder(blank.texture);own(blank);
  const envs={};function capture(name,at){if(dead||renderer.getContext().isContextLost())return;const vis=[shafts,dust,gate.root,flames[0],exhibits?.root,chart.group].map(o=>o&&[o,o.visible]);vis.forEach(v=>v&&(v[0].visible=false));const show=Object.entries(rooms).map(([n,o])=>[o,o.visible]);show.forEach(([o])=>o.visible=o===rooms[name]||name==='nave'&&o!==rooms.crypt);
    const rt=new T.WebGLCubeRenderTarget(compact?64:128,{type:T.HalfFloatType}),cube=new T.CubeCamera(.1,40,rt),tm=renderer.toneMapping,haze=scene.fog.density,m=look.mirror.on.value;look.mirror.on.value=0;scene.fog.density=0;cube.position.set(...at);scene.add(cube);renderer.toneMapping=T.NoToneMapping;cube.update(renderer,scene);renderer.toneMapping=tm;scene.fog.density=haze;look.mirror.on.value=m;scene.remove(cube);
    const gen=new T.PMREMGenerator(renderer),next=gen.fromCubemap(rt.texture);gen.dispose();rt.dispose();vis.forEach(v=>v&&(v[0].visible=v[1]));show.forEach(([o,v])=>o.visible=v);envs[name]?.dispose();envs[name]=next;look.setEnvironment(name,next.texture,1);if(name===zone||name==='nave')surround(name);dirty=10;}
  function surround(name){const e=envs[name]?.texture;if(!e)return;const k=name==='crypt'?1.35:1;look.setEnvironment('relic',e,2.5*k);look.setEnvironment('live',e,name==='crypt'?3.2:6);scene.environment=e;scene.environmentIntensity=1.8*k;}
  const centres={nave:[0,3,2],west:[-7.2,2,0],east:[7.2,2,0],crypt:[0,1.9,-23.6]};

  // ---- planar reflection for the polished floor
  const mirror=compact?null:createMirror({renderer,scene,camera,look,hide:()=>[dust]}),up=new T.Vector3(),dir=new T.Vector3(),v=new T.Vector3(),q=new T.Vector3();

  let composer=null,glare=null;if(!compact){composer=new EffectComposer(renderer,new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4}));composer.addPass(new RenderPass(scene,camera));composer.addPass(glare=new UnrealBloomPass(new T.Vector2(8,8),.34,.62,.92));composer.addPass(new OutputPass());}
  // The last quality step keeps the same chain without glow and edge smoothing. Drawing straight to the canvas instead would recompile every shader on a device that is already slow.
  function plain(){level=3;if(!composer)return;glare.enabled=false;for(const t of [composer.renderTarget1,composer.renderTarget2]){t.samples=0;t.dispose();}}
  function draw(){renderer.info.reset();if(mirror?.on&&camera.position.y<6)mirror.draw(floors);else look.mirror.on.value=0;if(composer)composer.render();else renderer.render(scene,camera);veil.draw(renderer,W/H);}
  function resize(){W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);composer?.setPixelRatio(dpr);composer?.setSize(W,H);mirror?.size(W*dpr*.5,H*dpr*.5);camera.aspect=W/H;dust.material.uniforms.scale.value=H*dpr*.012;shift.x=NaN;dirty=8;}

  // ---- where the visitor is. Scrolling moves along one continuous walk; walking and links leave it and return to it.
  const pose={x:0,y:3.1,z:13.7,yaw:0,pitch:-.02},shift={x:0,y:0},sight={yaw:0,pitch:0},pointer={x:0,y:0},walk={x:0,z:0},rail={on:false,u:0,goal:0,v:0,dir:1,touched:-9};let waiting=0,index=Math.max(0,tour.index.get(at)??0),trip=null,inspecting=false,settled=0,zone='nave',arriving=null,presence=0,told='';
  const current=()=>stops[index],legOf=u=>{let i=0;while(i<U.length-2&&u>U[i+1])i++;return i;};
  function framing(){if(!W||!H)return {x:0,y:0};const wide=W/H>1,s=current();if(s.kind!=='exhibit')return wide?{x:s.kind==='throne'?Math.min(.10,150/W):Math.min(.06,90/W),y:-.02}:{x:0,y:-.13};if(inspecting)return wide?{x:-Math.min(.17,220/W),y:-.01}:{x:0,y:-.24};return wide?{x:Math.min(.035,60/W),y:-.065}:{x:0,y:-.15};}
  function lens(){const r=W&&H?W/H:1.6,s=current();if(s.kind!=='exhibit')return r>1.25?48:r>1?54:clamp(50+(1-r)*34,50,70);return r>1.25?46:r>1?52:clamp(48+(1-r)*40,48,71);}
  function travel(to,look,{instant=false,speed=1,done}={}){
    const end={x:to[0],y:to[1],z:to[2]},[yaw,pitch]=facing(to,look);walk.x=walk.z=0;settled=0;rail.on=false;sight.yaw=sight.pitch=0;
    if(instant||still){Object.assign(pose,end,{yaw,pitch});trip=null;dirty=14;done?.();return;}
    const points=route([pose.x,pose.z],[end.x,end.z]).map(p=>new T.Vector3(p[0],0,p[1])).filter((p,i,a)=>!i||p.distanceTo(a[i-1])>.05);if(points.length<2)points.push(new T.Vector3(end.x,0,end.z+.001));
    const curve=new T.CatmullRomCurve3(points,false,'centripetal'),length=curve.getLength();trip={curve,length,t:0,time:clamp(1.05+length/4.6,1.25,6.4)/speed,start:{...pose},end:{...end,yaw,pitch},done,cruise:length>3?1.66:null};
  }
  const board=i=>{index=i;rail.on=true;rail.u=rail.goal=U[i];rail.v=0;if(waiting&&!still&&U[i+waiting]!==undefined){rail.goal=U[i]+waiting*1.2;rail.dir=waiting;rail.touched=elapsed;}waiting=0;};
  function assist(dt){   // when the visitor stops scrolling, the walk carries on to the next view in that direction
    if(elapsed-rail.touched<.42)return;const i=legOf(rail.goal),t=(rail.goal-U[i])/(U[i+1]-U[i]);if(t<.0005||t>.9995)return;const to=rail.dir>0?(t>.07?i+1:i):(t<.93?i:i+1),d=U[to]-rail.goal,k=3.3*dt;rail.goal=Math.abs(d)<k?U[to]:rail.goal+Math.sign(d)*k;}
  function moveCamera(dt){
    if(arriving){arriving.t+=dt;if(arriving.t>arriving.hold){const a=arriving;arriving=null;a.go();}else{const k=arriving.t/arriving.hold;pose.z=13.9-.75*smooth(k*.6);pose.y=3.0-.25*smooth(k*.6);}}
    if(trip){const c=trip;c.t=Math.min(1,c.t+dt/c.time);const u=Math.min(1,c.t*c.t*c.t*(c.t*(c.t*6-15)+10)),p=c.curve.getPointAt(u);pose.x=p.x;pose.z=p.z;
      const mid=Math.sin(Math.PI*u);pose.y=mix(c.start.y,c.end.y,u);if(c.cruise)pose.y=mix(pose.y,c.cruise,mid*.8);
      let yaw=turn(c.start.yaw,c.end.yaw,smooth(u*1.05)),pitch=mix(c.start.pitch,c.end.pitch,smooth(u*1.05));
      if(c.length>3.2){const a=c.curve.getPointAt(Math.min(1,u+2.4/c.length)),ahead=Math.hypot(a.x-p.x,a.z-p.z)>.25?Math.atan2(-(a.x-p.x),-(a.z-p.z)):c.end.yaw,out=smooth(c.t/.32),home=smooth((c.t-.52)/.42);yaw=turn(turn(c.start.yaw,ahead,out),c.end.yaw,home);pitch=mix(mix(c.start.pitch,-.02,out),c.end.pitch,home);}
      pose.yaw=yaw;pose.pitch=pitch;if(c.t>=1){trip=null;c.done?.();}}
    else if(rail.on&&!arriving){assist(dt);const want=clamp((rail.goal-rail.u)*3.6,-9,9);rail.v=damp(rail.v,want,8,dt);rail.u=clamp(rail.u+rail.v*dt,0,tour.total);if(Math.abs(rail.goal-rail.u)<.002&&Math.abs(rail.v)<.01){rail.u=rail.goal;rail.v=0;}
      const p=tour.pose(rail.u);pose.x=p.x;pose.y=p.y;pose.z=p.z;pose.yaw=p.yaw;pose.pitch=p.pitch;if(p.i!==index){index=p.i;arrive();}if(!dragging&&Math.abs(rail.v)>.25){sight.yaw=damp(sight.yaw,0,2.6,dt);sight.pitch=damp(sight.pitch,0,2.6,dt);}}
    else if(walk.x||walk.z){const s=Math.sin(pose.yaw+sight.yaw),c=Math.cos(pose.yaw+sight.yaw),k=2.5*dt,[x,z]=step(pose.x,pose.z,(walk.x*c+walk.z*s)*k,(-walk.x*s+walk.z*c)*k);pose.x=x;pose.z=z;pose.y=damp(pose.y,1.68,4,dt);pose.yaw+=sight.yaw;sight.yaw=0;pose.pitch=damp(pose.pitch,-.05,2,dt);report();}
    const moving=trip||arriving||rail.on&&Math.abs(rail.v)>.05;settled=moving?0:Math.min(1,settled+dt*.8);const idle=still?0:settled,px=idle*pointer.x*.035,py=idle*pointer.y*.018,breathe=idle*Math.sin(elapsed*.55)*.0035;
    camera.position.set(pose.x+Math.cos(pose.yaw)*pointer.x*.06*idle,pose.y+breathe,pose.z-Math.sin(pose.yaw)*pointer.x*.06*idle);camera.rotation.set(pose.pitch+sight.pitch+py,pose.yaw+sight.yaw-px,0,'YXZ');
    const f=framing(),fov=lens(),k=still||Number.isNaN(shift.x)?1:1-Math.exp(-dt*3);shift.x=(Number.isNaN(shift.x)?f.x:shift.x)+(f.x-(shift.x||0))*k;shift.y+=(f.y-shift.y)*k;camera.fov+=(fov-camera.fov)*k;camera.setViewOffset(W,H,-shift.x*W,-shift.y*H,W,H);camera.updateMatrixWorld();tell();
  }
  function arrive(){callbacks.station?.(current().id);exhibits?.shadows(current().id);renderer.shadowMap.needsUpdate=true;}
  function report(){const n=tour.nearest(pose.x,pose.z);if(n!==index){index=n;arrive();}}
  // The page fades its captions with this value: 1 in front of a view, 0 between two views.
  function tell(){let k=0;const s=current();if(arriving)k=0;else if(trip)k=trip.keep||0;else if(rail.on){const i=index,span=rail.u<U[i]?U[i]-U[i-1]:(U[i+1]??U[i]+8)-U[i];k=1-smooth((Math.abs(rail.u-U[i])/span-.10)/.17);}else k=smooth((4.4-Math.hypot(s.at[0]-pose.x,s.at[2]-pose.z))/1.4);presence=k;
    const u=rail.on?rail.u:trip?NaN:U[index],line=k.toFixed(2)+'|'+(Number.isNaN(u)?'':(u/tour.total).toFixed(4));if(line!==told){told=line;callbacks.progress?.({presence:+k.toFixed(2),u:Number.isNaN(u)?null:u/tour.total});}}

  function lamps(dt,snap){const s=current(),k=snap?1:1-Math.exp(-dt*3.4);let kp,kt,ki,ka,rp,ri;
    if(s.kind==='exhibit'&&zone===wing(s.at)){const {p,f}=A['ex_'+s.id];kp=v.set(p[0]+f[0]*1.75+f[2]*1.2,3.75,p[2]+f[2]*1.75-f[0]*1.2);kt=up.set(p[0],.95,p[2]);ki=66;ka=.40;rp=q.set(p[0]-f[0]*1.0-f[2]*.5,2.15,p[2]-f[2]*1.0+f[0]*.5);ri=3.2;}
    else if(s.kind==='hall'&&pose.z>5.5){kp=v.set(1.6,5.6,10.2);kt=up.set(0,.9,8);ki=95;ka=.34;rp=q.set(-1.4,2.3,6.6);ri=3;}
    else{kp=v.set(2.5,6.9,-5.4);kt=up.set(0,1.95,-11.35);ki=185;ka=.30;rp=q.set(-1.9,3.9,-13.3);ri=20;}
    if(glare)glare.strength+=((s.kind==='exhibit'?.24:.34)-glare.strength)*k;
    const far=key.position.distanceTo(kp)>7,j=far?1:k;key.position.lerp(kp,j);key.target.position.lerp(kt,j);key.intensity=far?ki*.05:key.intensity+(ki-key.intensity)*k;key.angle+=(ka-key.angle)*j;rim.position.lerp(rp,j);rim.intensity+=(ri-rim.intensity)*k;if(far||s.kind==='exhibit'||doom.moving)renderer.shadowMap.needsUpdate=true;key.target.updateMatrixWorld();}
  const seen=p=>{const w=area(p.x,p.z);return w==='crypt'?zone==='crypt'||pose.z<-11.5:zone!=='crypt'&&(w==='nave'||(w==='west'?pose.x<7:pose.x>-7));};
  function animate(dt){
    look.time.value=elapsed;look.wake.value=still?1:damp(look.wake.value,arriving?0:1,.95,dt);
    const next=area(pose.x,pose.z);if(next!==zone){zone=next;surround(zone);}
    const crypt=zone==='crypt',z=pose.z,x=pose.x;if(rooms.nave)rooms.nave.visible=true;if(rooms.west)rooms.west.visible=!crypt&&x<7;if(rooms.east)rooms.east.visible=!crypt&&x>-7;if(rooms.crypt)rooms.crypt.visible=crypt||z<-6;shafts.visible=level<4;flames[0].visible=!crypt;gate.root.visible=!crypt;chart.group.visible=!crypt&&z>-2;
    if(gate.root.visible)gate.set(1,1,.62+.06*Math.sin(elapsed*1.3));
    if(chart.group.visible){chart.you.position.copy(chart.at(x,z,.95+.004*Math.sin(elapsed*3)));chart.pins.forEach((o,i)=>o.scale.setScalar(lights[i].id===current().id?1.5:1+.12*Math.max(0,Math.sin(elapsed*1.5-i*.45))));}
    if(doom.root){doom.root.visible=doom.props.visible=!crypt;const goal=still?(current().kind==='throne'?1:0):(z<3&&zone==='nave'&&!arriving?1:0),old=doom.rise;doom.rise=still?goal:damp(doom.rise,goal,1.15,dt);doom.moving=Math.abs(old-doom.rise)>.0002;for(const n of idle)doom.bones[n]&&doom.pose[n]&&doom.bones[n].quaternion.copy(doom.pose[n]);doom.action.time=clamp(doom.rise,0,.9999)*doom.length;doom.mixer.update(0);for(const n of idle)if(doom.bones[n])(doom.pose[n]??=new T.Quaternion()).copy(doom.bones[n].quaternion);
      const b=doom.bones,w=elapsed;if(!still){if(b.head)b.head.rotateX(.018*Math.sin(w*.7)),b.head.rotateY(.035*Math.sin(w*.31)+clamp(Math.atan2(pose.x,pose.z+11.4),-.5,.5)*.45*doom.rise);if(b.armL)b.armL.rotateZ(.012*Math.sin(w*.9));if(b.armR)b.armR.rotateZ(-.012*Math.sin(w*.9+.4));}
      const show=smooth((doom.rise-.62)*3);doom.props.visible=!crypt&&show>.01;if(doom.props.visible){doom.root.updateMatrixWorld(true);b.handL.getWorldPosition(v);doom.map.position.set(v.x+.10,v.y+.94+.02*Math.sin(w*.8),v.z+.10);doom.map.scale.setScalar(Math.max(.001,show));doom.map.rotation.set(-.04,-.20+.16*Math.sin(w*.23),0);doom.stars.forEach((o,i)=>o.scale.setScalar(1+.55*Math.max(0,Math.sin(w*1.2-i*.45))**6));b.handR.getWorldPosition(v);doom.orb.position.set(v.x-.06,v.y+.34+.02*Math.sin(w*1.1),v.z+.06);doom.orb.scale.setScalar(Math.max(.001,show)*1.25);doom.seed.rotation.set(w*.4,w*.7,0);doom.cage.rotation.set(w*.5,w*.3,0);doom.cage2.rotation.set(1.2-w*.35,w*.45,0);}}
    exhibits?.update(still?4:dt,elapsed,camera,seen);lamps(dt,still);
  }

  // ---- loop and quality
  let sample=performance.now(),sampleFrames=0,bad=0,good=0,restored=false;
  function govern(now){sampleFrames++;if(now-sample<1000)return;const fps=sampleFrames*1000/(now-sample);sampleFrames=0;sample=now;canvas.dataset.fps=fps.toFixed(0);canvas.dataset.dpr=String(dpr);canvas.dataset.level=String(level);canvas.dataset.effects=String(Boolean(composer&&level<3));canvas.dataset.mirror=String(Boolean(mirror?.on));if(still||!canvas.dataset.complete)return;   // loading stutter says nothing about the device
    if(fps<38){good=0;if(++bad>=2){bad=0;if(mirror?.on){mirror.on=false;level=1;}else if(dpr>minDpr+.3){dpr=+(dpr-.2).toFixed(2);resize();}else if(level<3)plain();else if(dpr>minDpr){dpr=Math.max(minDpr,+(dpr-.15).toFixed(2));resize();}else level=4;}}else{bad=0;if(fps>56&&!restored&&level===1&&++good>=4){restored=true;level=0;mirror.on=true;}}}
  function render(now){if(dead||paused)return;frame=requestAnimationFrame(render);const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;if(still&&dirty<=0&&veil.uniforms.outer.value<0)return;dirty--;if(!still)elapsed+=dt;tickVeil(dt);moveCamera(dt);animate(dt);draw();frames++;govern(now);
    if(frames%12===0||still)Object.assign(canvas.dataset,{frames:String(frames),station:current().id,presence:presence.toFixed(2),rail:rail.on?(rail.u/tour.total).toFixed(4):'',zone,camera:camera.position.toArray().map(n=>n.toFixed(2)).join(','),calls:String(renderer.info.render.calls),triangles:String(renderer.info.render.triangles),geometries:String(renderer.info.memory.geometries),textures:String(renderer.info.memory.textures),travelling:String(Boolean(trip||arriving||rail.on&&Math.abs(rail.v)>.05)),inspecting:inspecting?current().id:'',turn:(exhibits?.items.get(current().id)?.turn||0).toFixed(2),rise:doom.rise.toFixed(2)});}
  const u=veil.uniforms;let sweep=null;function tickVeil(dt){if(!sweep)return;sweep.t+=dt/sweep.time;const k=smooth(sweep.t);u[sweep.name].value=sweep.from+(sweep.to-sweep.from)*k;if(sweep.t>=1){const d=sweep.done;if(sweep.name==='inner'){u.inner.value=-1;u.outer.value=-1;}sweep=null;d();}}
  const wipe=(name,from,to,time)=>new Promise(done=>{sweep={name,from,to,time,t:0,done};});
  function wake(){cancelAnimationFrame(frame);last=0;sample=performance.now();sampleFrames=0;dirty=8;if(!dead&&!paused&&!document.hidden)frame=requestAnimationFrame(render);}

  // ---- hands
  const undo=[],listen=(n,t,f,o)=>{n.addEventListener(t,f,o);undo.push(()=>n.removeEventListener(t,f,o));},pointers=new Map(),ray=new T.Raycaster(),ball=new T.Sphere(),hit=new T.Vector3(),ground=new T.Plane(new T.Vector3(0,1,0),0);let dragging=false,moved=0,mode='';
  function aim(e){const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);
    let best=null,dist=1e9;for(const p of picks){const [x,y,z]=p.at,w=area(x,z);if(w!==zone&&!(zone==='nave'&&w!=='crypt')&&!(w==='nave'&&zone!=='crypt'))continue;ball.center.set(x,y,z);ball.radius=p.r;if(!ray.ray.intersectSphere(ball,hit))continue;const d=hit.distanceTo(camera.position);if(p.go===current().id&&!p.body)continue;if(d<dist){dist=d;best={...p,d};}}
    if(ray.ray.intersectPlane(ground,hit)&&hit.distanceTo(camera.position)<9&&free(hit.x,hit.z)&&(!best||hit.distanceTo(camera.position)<best.d-.6))best={walk:[hit.x,hit.z]};return best;}
  const mine=t=>t?.body&&t.go===current().id&&presence>.5;
  listen(canvas,'pointerdown',e=>{canvas.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=0;dragging=true;mode=e.pointerType==='touch'?'':mine(aim(e))?'spin':'look';callbacks.touch?.();});
  listen(canvas,'pointermove',e=>{const old=pointers.get(e.pointerId);if(e.pointerType==='mouse'){pointer.x=clamp(e.clientX/innerWidth*2-1,-1,1);pointer.y=clamp(1-e.clientY/innerHeight*2,-1,1);}
    if(!old){if(!still&&e.pointerType==='mouse'){const t=aim(e);canvas.style.cursor=mine(t)?'grab':t?(t.walk?'default':'pointer'):'';}return;}
    if(pointers.size>1)return;const dx=e.clientX-old[0],dy=e.clientY-old[1];moved+=Math.abs(dx)+Math.abs(dy);if(!mode){if(moved<9)return;mode=Math.abs(dy)>Math.abs(dx)?'travel':mine(aim(e))?'spin':'look';}pointers.set(e.pointerId,[e.clientX,e.clientY]);dirty=10;
    if(mode==='travel')callbacks.swipe?.(-dy);else if(mode==='spin'){exhibits?.push(current().id,dx*.0085);canvas.style.cursor='grabbing';}else if(moved>4&&!trip){sight.yaw+=dx*.0032;sight.pitch=clamp(sight.pitch+dy*.0024,-.75-pose.pitch,.8-pose.pitch);canvas.style.cursor='grabbing';}});
  const release=e=>{const had=pointers.delete(e.pointerId);if(pointers.size)return;dragging=false;if(mode==='travel')callbacks.swipe?.(0);if(!had||e.type==='pointercancel'||moved>8||trip&&trip.t<.8||arriving)return;const t=aim(e);if(!t)return;if(mine(t))callbacks.open?.(t.go);else if(t.go)callbacks.go?.(t.go);else if(t.leave)callbacks.leave?.();else if(t.walk){callbacks.walked?.();const y=1.68,to=[t.walk[0]-Math.sin(pose.yaw+sight.yaw)*3,y-.12,t.walk[1]-Math.cos(pose.yaw+sight.yaw)*3];pose.yaw+=sight.yaw;pose.pitch+=sight.pitch;travel([t.walk[0],y,t.walk[1]],to,{speed:1.15,done:report});}};
  listen(canvas,'pointerup',release);listen(canvas,'pointercancel',release);listen(canvas,'pointerleave',()=>{pointer.x=pointer.y=0;});listen(document,'visibilitychange',wake);
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();paused=true;cancelAnimationFrame(frame);callbacks.contextLost?.();});listen(canvas,'webglcontextrestored',()=>{if(!dead)callbacks.contextRestored?.();});
  const observer=new ResizeObserver(resize);observer.observe(host);

  function dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer.disconnect();undo.forEach(f=>f());doom.mixer?.stopAllAction();const geo=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>mats.add(m));o.skeleton?.dispose?.();});geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());gate.dispose();veil.dispose();mirror?.dispose();look.dispose();owned.forEach(o=>o.dispose());Object.values(envs).forEach(e=>e.dispose());key.shadow.map?.dispose();composer?.passes.forEach(p=>p.dispose?.());composer?.dispose();draco.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
  function go(id,{instant=false}={}){waiting=0;const i=tour.index.get(id);if(i===undefined)return;const s=stops[i],w=wing(s.at),next=rail.on&&Math.abs(i-legOf(rail.u))<=1&&Math.abs(U[i]-rail.u)<14;arriving=null;if(w!=='nave'&&!rooms[w])room(w).catch(()=>callbacks.assetError?.());
    if(next&&!instant&&!still){rail.goal=U[i];rail.dir=Math.sign(U[i]-rail.u)||1;rail.touched=-9;dirty=10;return;}
    pose.yaw+=sight.yaw;pose.pitch+=sight.pitch;const same=i===index;index=i;if(!same||instant)arrive();travel(s.at,s.to,{instant,done:()=>board(i)});}
  // Scrolling. Distances are in screen pixels; the walk decides how far that is.
  function scroll(px){if(!px)return;if(arriving||trip){waiting=Math.sign(px);return;}if(!rail.on){const i=tour.nearest(pose.x,pose.z);go(stops[i].id);return;}rail.dir=Math.sign(px);rail.touched=elapsed;rail.goal=clamp(rail.goal+px*.0125,Math.max(0,rail.u-7),Math.min(tour.total,rail.u+7));}
  // Desktop draws into the post-processing target, phones straight to the canvas; captures always use a target.
  let entered;const inside=new Promise(r=>entered=r);
  async function compile(){const jobs=[];if(compact)jobs.push(renderer.compileAsync(scene,camera));renderer.setRenderTarget(composer?composer.renderTarget1:probe);jobs.push(renderer.compileAsync(scene,camera));renderer.setRenderTarget(null);await Promise.allSettled(jobs);}
  const probe=own(new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}));
  // On a slow connection (the site's own scripts took over a second to arrive) the hall opens first and the exhibits follow. Someone going straight to an exhibit waits for it.
  let late=false;
  async function follow(ready){await ready;if(dead)return;if(missing||!exhibits){callbacks.assetError?.();return;}await look.ready();await compile();if(dead)return;exhibits.root.visible=true;exhibits.shadows(current().id);renderer.shadowMap.needsUpdate=true;dirty=10;}
  try{
    resize();const first=wing(current().at);zone=first;
    mark('start');const hall=room('nave'),weak=performance.getEntriesByType('resource').some(e=>e.name.includes('/js/')&&e.transferSize>5e4&&e.duration>1200),ready=(weak&&current().kind!=='exhibit'?hall:Promise.resolve()).then(apparatus).catch(()=>{missing=true;});await Promise.all([hall,character(),first!=='nave'&&room(first),current().kind==='exhibit'&&ready]);await Promise.race([ready,new Promise(r=>setTimeout(r,1200))]);if(dead)return null;late=!exhibits&&!missing;mark('models');
    // Compile in parallel first; the captures then reuse every program.
    Object.values(rooms).forEach(r=>r.visible=true);exhibits?.items.forEach(x=>x.hold.visible=true);exhibits?.shadows(current().id);
    await Promise.all([look.ready(),compile(),veil.warmUp(renderer)]);if(dead)return null;mark('compiled');
    capture('nave',centres.nave);if(first!=='nave')capture(first,centres[first]);mark('captured');
    // The other wings arrive while the visitor is looking around.
    const rest=['west','east','crypt'].filter(n=>n!==first);(async()=>{await inside;if(late)await follow(ready);for(const n of rest){try{await room(n);await look.ready();if(dead)return;rooms[n].visible=true;await compile();if(dead)return;capture(n,centres[n]);if(n!=='crypt'&&zone!=='crypt')capture('nave',centres.nave);surround(zone);}catch{if(!dead)callbacks.assetError?.();}}if(!dead){canvas.dataset.complete='true';callbacks.complete?.();}})();
  }catch(e){dispose();throw e;}
  return {canvas,dispose,go,scroll,
    // Arrive through the gate: the tunnel opens, the hall is seen whole, then the walk begins.
    async enter(id,{direct=false}={}){if(missing)callbacks.assetError?.();setTimeout(entered,still?0:direct?300:1200);const start=()=>go(id,{instant:direct});if(still){go(id,{instant:true});wake();return;}
      look.wake.value=0;if(direct){start();u.outer.value=2;u.inner.value=0;wake();await wipe('inner',0,1.75,1.5);return;}
      Object.assign(pose,{x:0,y:3,z:13.9,yaw:0,pitch:-.035});rail.on=false;u.outer.value=2;u.inner.value=-1;arriving={t:0,hold:2.6,go:start};wake();await wipe('inner',0,1.75,1.7);},
    async leave(){if(still)return;const gateSeen=zone==='nave'&&pose.z>5;arriving=null;inspecting=false;if(gateSeen){trip=null;travel([0,2.35,13.2],[0,2.5,15.6],{speed:1.25});await new Promise(r=>setTimeout(r,900));}u.warm.value=1;u.centre.value.set(0,0);u.inner.value=-1;await wipe('outer',0,1.75,.95);},
    show(id,state){asked.set(id,state);exhibits?.put(id,state);dirty=70;},inspect(on){inspecting=on;dirty=40;},spin(x){exhibits?.push(current().id,x);dirty=30;},
    walk(x,z){if(trip||arriving)return;if((x||z)&&rail.on){rail.on=false;pose.yaw+=sight.yaw;pose.pitch+=sight.pitch;sight.yaw=sight.pitch=0;callbacks.walked?.();}walk.x=x;walk.z=z;if(still&&(x||z)){const s=Math.sin(pose.yaw+sight.yaw),c=Math.cos(pose.yaw+sight.yaw),[a,b]=step(pose.x,pose.z,(x*c+z*s)*.5,(-x*s+z*c)*.5);pose.x=a;pose.z=b;walk.x=walk.z=0;report();dirty=8;}},
    turn(a){if(!trip){sight.yaw+=a;dirty=8;}},
    setStill(on){still=on;exhibits?.freeze(on);if(on){if(trip){const t=trip;trip=null;Object.assign(pose,t.end);t.done?.();}else if(rail.on){const i=index;board(i);}arriving=null;u.inner.value=u.outer.value=-1;sweep=null;}dirty=16;},
    pause(on){paused=on;wake();},get station(){return current().id;},get stops(){return stops.map(s=>s.id);},marks:U.map(x=>x/tour.total),
    ear(){camera.getWorldDirection(dir);return {at:camera.position.toArray(),forward:dir.toArray()};}};
}
