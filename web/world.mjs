import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createAssistantController } from '../assets/models/intelligence-assistant/assistant-controller.mjs';
import { createLook, engraver } from './fortress-look.mjs';
import { createMirror } from './mirror.mjs';
import { createSky, sun } from './sky.mjs';
import { createHolograms, type, wrap, rule, cyan, pale, dim, amber, quiet } from './hologram.mjs';
import { createFigures } from './lab-figures.mjs';
import { instruments } from './lab-instruments.mjs';
import { createCabinet } from './trophies.mjs';
import { createVeil, tunnelGLSL } from './portal.mjs';
import { stops, rail, walk, presence, anchors as A, layout } from './workshop-tour.mjs';

const base='/assets/environments/laboratory/',models='/assets/models/',metals='/assets/models/doom/',damp=T.MathUtils.damp,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
// The same surface shader as the fortress, with this building's materials, lamps and colour.
const beamGlow=(c,extra='1.')=>({code:`c3=vec3(${c})*(${extra});`});
const theme={sets:{metal:metals,stone:metals,cloth:metals},rooms:{hall:l=>l[0]<8.2,vault:l=>l[0]>8.2&&l[1]>4.4,lab:l=>l[0]>8.2&&l[1]<4.4},skip:[5.36,4.08],grade:'baked=mix(vec3(bl),baked,.86)*pow(clamp(bl/.30,.02,3.),.22);',gain:{lab:.60},calm:true,haze:[.030,.030,.045],thin:'.00012',glass:0xbfd6e6,wave:[.16,.62,.95],
  jewel:{mask:{tint:[.40,.42,.43],rough:.34,metal:1}},
  // Clean machined metal: the brushed grain of the floor texture, not the aged plates of the fortress.
  surfaces:{steel:{set:'floor',tint:[.92,.95,1.0],rough:[.55,.10],bump:.25,metal:1},gunmetal:{set:'floor',tint:[.31,.33,.37],rough:[.55,.16],bump:.25,metal:1},iron:{set:'floor',tint:[.135,.142,.155],rough:[.6,.20],bump:.3,metal:1},velvet:{set:'cloth',plain:true,tint:[.004,.010,.007],rough:[1,.1],sheen:.5,bump:.8},
    concrete:{set:'wall',tint:[.31,.345,.395],rough:[1,0],bump:.9},floor:{set:'floor',tint:[.115,.122,.134],rough:[.45,.02],bump:.7,mirror:true},labfloor:{set:'floor',tint:[.29,.30,.31],rough:[.45,.05],bump:.6,mirror:true},floorstep:{set:'floor',tint:[.15,.155,.165],rough:[.6,.1],bump:.7},deck:{set:'floor',tint:[.27,.27,.28],rough:[.9,.1],bump:.9},
    wood:{set:'metal',tint:[.30,.155,.080],rough:[.5,.30],bump:.6},white:{tint:[.40,.42,.445],rough:.42},gloss:{tint:[.010,.013,.018],rough:.10},red:{tint:[.24,.013,.016],rough:.28},gold:{set:'floor',tint:[1.25,.84,.38],rough:[.5,.12],bump:.2,metal:1}},
  glow:{cool:beamGlow('.62,1.55,2.05'),coolpipe:beamGlow('.18,.62,.90'),warm:beamGlow('2.6,1.62,.86'),neutral:beamGlow('2.3,2.15,1.95'),softbox:beamGlow('.92,1.0,1.08'),
    emerald:{code:`float s=fract(vW.x*.32-vW.y*.2-time*.16);c3=vec3(.05,.86,.38)*(.32+.28*sin(time*1.1+vW.z*2.)+(.5+1.9*wake)*smoothstep(.55,1.,s));`},
    runway:{code:`float s=fract((vW.z+vW.x*.0)*.055+time*.10);c3=vec3(.30,.92,1.30)*(.42+1.2*smoothstep(.82,1.,s)+2.4*wake);`},
    coolled:{code:`float h=fract(sin(dot(floor(vW*23.),vec3(12.98,78.23,37.71)))*43758.5453);c3=vec3(.35,1.25,1.65)*(.30+.70*step(.35,fract(time*(.25+h*.8)+h)));`},warmled:{code:`float h=fract(sin(dot(floor(vW*23.),vec3(12.98,78.23,37.71)))*43758.5453);c3=vec3(1.9,.75,.20)*(.35+.65*step(.5,fract(time*(.2+h*.5)+h)));`},
    screen:{code:`vec2 p=vec2(vW.x+vW.z,vW.y)*vec2(9.,38.);float r=floor(p.y),h=fract(sin(r*12.98)*43758.5),l=step(fract(p.x*.12+h),.25+.6*h)*step(.25,fract(p.y))*step(fract(p.y),.72);c3=vec3(.03,.10,.15)+vec3(.16,.62,.90)*l*(.35+.65*step(.12,fract(time*.21+h)));`}}};
const arms=['PICK_UP','ROTATE_COMPONENT','PRECISION_INSPECTION','ASSEMBLY','RELEASE','RETURN_HOME'],tasks={handle:[0,2],inspect:[1,3],assemble:[0,6]};

export async function createWorld(host,callbacks,{config,still=false,progress=0,arrive=false}){
  const compact=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches&&innerWidth<1100;
  const renderer=new T.WebGLRenderer({antialias:compact,powerPreference:'high-performance'}),canvas=renderer.domElement;canvas.dataset.renderer='workshop';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive three-dimensional workshop and research laboratory');host.append(canvas);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.info.autoReset=false;renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.05,80);scene.background=new T.Color(.02,.02,.03);scene.add(camera);
  const owned=new Set(),own=x=>(owned.add(x),x),look=createLook({compact,plan:layout,base,theme,failed:()=>callbacks.assetError?.(0)}),ink=engraver({own,compact}),holo=createHolograms({time:look.time,own}),figures=createFigures({holo,own}),veil=createVeil();
  const draco=new DRACOLoader().setDecoderPath('/decoders/').setWorkerLimit(compact?1:3),loader=new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder),load=u=>loader.loadAsync(u).then(g=>g.scene?g:Promise.reject(Error(u)));
  draco.preload();look.warm('hall','wall','floor','metal');
  const minDpr=compact?.8:.7,maxDpr=Math.min(devicePixelRatio||1,compact?1.6:1.5);let dpr=maxDpr,level=0,pinned=false,dead=false,paused=false,frame=0,last=0,elapsed=0,frames=0,dirty=8,W=1,H=1;look.wake.value=0;try{pinned=sessionStorage.getItem('workshop-quality')==='full';}catch{}   // set by the photographer of the still pictures, so quality does not adapt

  // ---- light and air
  const key=new T.SpotLight(0xfff0dc,0,14,.42,.7,2);key.castShadow=!compact;key.shadow.mapSize.set(1536,1536);key.shadow.camera.near=.2;key.shadow.camera.far=13;key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=3;
  const rim=new T.PointLight(0x8fd4ff,0,9,2),dusk=new T.DirectionalLight(0xff9a58,0);dusk.position.copy(sun).multiplyScalar(20);scene.add(key,key.target,rim,dusk);
  const sky=createSky({compact,time:look.time});own(sky.geometry);own(sky.material);scene.add(sky);
  const shafts=(()=>{const m=own(new T.ShaderMaterial({uniforms:{time:look.time},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:`varying vec2 u;varying vec3 w;uniform float time;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
      void main(){float e=smoothstep(0.,.10,u.y)*smoothstep(1.,.90,u.y),v=pow(max(1.-u.x,0.),1.6)*smoothstep(0.,.04,u.x),d=distance(cameraPosition,w);gl_FragColor=vec4(vec3(1.,.47,.20)*e*v*(.30+.9*n(w*.6+vec3(time*.05,-time*.02,time*.03)))*.030*smoothstep(1.2,4.5,d),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`})),pos=[],uv=[],index=[],L=11;for(let i=0;i<10;i++)for(const o of compact?[0]:[-.55,.55]){const z=11.5-i*2.2+o,k=pos.length/3;for(const [x,y,u,v] of[[0,.2,0,0],[L,.2,1,0],[L,5.3,1,1],[0,5.3,0,1]]){pos.push(-7.95+x,y+x*(-sun.y/-sun.x),z-x*(sun.z/-sun.x)*-1*-1);uv.push(u,v);}index.push(k,k+1,k+2,k,k+2,k+3);}
    const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);const o=new T.Mesh(g,m);o.renderOrder=5;scene.add(o);return o;})();
  const dust=(()=>{const n=compact?140:460,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();const g=own(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(p,3));const m=own(new T.ShaderMaterial({uniforms:{time:look.time,scale:{value:1},tone:{value:new T.Vector3(.60,.42,.28)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'uniform float time,scale;varying float a;void main(){vec3 box=vec3(9.,5.,9.),q=position*box+vec3(sin(time*.11+position.y*40.)*.4,time*.04*(position.x+.3),cos(time*.09+position.x*40.)*.4);q=mod(q-cameraPosition,box)-box*.5+cameraPosition;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;a=smoothstep(.5,1.4,-v.z)*(1.-smoothstep(3.,4.5,-v.z))*(.4+.6*sin(time*.7+position.z*60.));gl_PointSize=min(4.,scale*(.4+position.y*.7)/max(.6,-v.z));}',
    fragmentShader:'varying float a;uniform vec3 tone;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tone*a*.42*smoothstep(.5,.1,d),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return o;})();

  // ---- rooms and machines
  const rooms={},floors=[],jobs=new Map(),picks=[],pick=(at,r,o)=>picks.push({at:new T.Vector3(...at),r,...o}),players={},steel=look.surface('steel'),iron=look.surface('iron'),gun=look.surface('gunmetal'),brass=look.surface('gold');
  function once(name,make){if(!jobs.has(name))jobs.set(name,make().catch(e=>{jobs.delete(name);throw e;}));return jobs.get(name);}
  const room=name=>once(name,async()=>{const g=await load(base+name+'.glb');if(dead)return;g.scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;o.material=look.surface(n,name);o.matrixAutoUpdate=false;o.updateMatrix();if(n==='floor'||n==='labfloor')floors.push(o);if(n==='clear')o.renderOrder=4;});g.scene.visible=false;scene.add(g.scene);rooms[name]=g.scene;dirty=10;});
  function mixer(g){const m=new T.AnimationMixer(g.scene);let lastClip,action;return {pose(name,t){const clip=g.animations.find(c=>c.name===name);if(!clip)return;if(name!==lastClip){m.stopAllAction();action=m.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();action.paused=true;lastClip=name;}action.time=clamp(t,0,.99999)*clip.duration;m.update(0);},dispose(){m.stopAllAction();m.uncacheRoot(g.scene);}};}
  // A material with transmission makes three.js draw the whole room twice more per frame. Two small smoked lenses do not need that.
  const glaze=m=>{if(!m.transmission)return;m.opacity=1-m.transmission;m.transmission=0;m.transparent=true;m.needsUpdate=true;};
  async function machine(url,at,scale,rot){const g=await load(url);if(dead)return null;const hold=new T.Group(),spin=new T.Group();hold.position.set(...at);hold.rotation.set(...rot);spin.scale.setScalar(scale);spin.add(g.scene);hold.add(spin);g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=!compact;[o.material].flat().forEach(glaze);}});scene.add(hold);dirty=10;return {hold,spin,scene:g.scene,animations:g.animations,...mixer(g)};}
  const list=(title,rows,w=640,h=420)=>ink(w,h,g=>{type(g,title,36,64,34,{color:cyan,weight:500});rule(g,36,84,w-72,quiet,2);let y=134;for(const [a,b] of rows){const end=wrap(g,a,36,y,w-72,29,{color:'#ffffff',most:2});if(b)y=wrap(g,b,36,end-4,w-72,23,{color:'#d3e6ee',most:2})+20;else y=end+14;}});
  const panes=[];function display(map,w,h,at,face,stop,o){const p=holo.pane(map,w,h,o);p.position.set(...at);p.rotation.y=Math.atan2(face[0]-at[0],face[2]-at[2]);p.userData.stop=stop;scene.add(p);panes.push(p);return p;}
  const cable=(a,b,r=.004,m=iron)=>{const x=new T.Vector3(...a),y=new T.Vector3(...b),o=new T.Mesh(own(new T.CylinderGeometry(r,r,x.distanceTo(y),8)),m);o.position.copy(x).lerp(y,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),y.sub(x).normalize());scene.add(o);return o;};

  const doors=[];{const face=ink(512,1024,(g,w,h)=>{g.fillStyle='#15181c';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#23282e');q.addColorStop(.5,'#191d22');q.addColorStop(1,'#2a3037');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#3b434c';g.lineWidth=5;for(const y of[120,470,900])g.strokeRect(36,y===120?40:y===470?300:760,w-72,y===120?220:y===470?420:220);});
    for(const s of[-1,1]){const g=new T.Group(),w=2.13,p=new T.Mesh(own(new T.BoxGeometry(w,3.78,.12)),own(new T.MeshStandardMaterial({map:face,metalness:.85,roughness:.42})));p.position.y=1.90;g.add(p);const l=new T.Mesh(own(new T.BoxGeometry(.014,3.5,.02)),look.surface('warm'));l.position.set(-s*(w/2-.03),1.9,.062);g.add(l);const l2=l.clone();l2.position.z=-.062;g.add(l2);g.position.set(s*w/2,0,14.02);scene.add(g);doors.push({g,s,w});}}

  async function helmet(){const h=config.helmet,p=A.helmet.p,g=await machine(compact?h.mobile:h.desktop,p,h.scale,[0,.62,0]);if(!g)return;players.helmet=g;g.scene.traverse(n=>{if(n.material?.name.includes('phosphor'))g.optic=n.material;});pick([p[0],p[1]+.32,p[2]],.42,{stop:'about',body:'helmet'});
    g.scan=holo.solid([.25,.95,1.3],.8);const ring=new T.Mesh(own(new T.TorusGeometry(.40,.0022,6,80).rotateX(Math.PI/2)),g.scan);ring.position.set(p[0],p[1]+.1,p[2]);scene.add(ring);g.ring=ring;
    const c=stops[1].at;display(list('Education',config.panels.education),1.02,.67,[-2.98,1.70,7.58],c,'about',{film:.94});}
  const engine={charge:0,power:0,apart:0,want:0};
  async function reactor(){const p=A.reactor.p,g=await machine(compact?config.engine.mobile:config.engine.desktop,[p[0],p[1],p[2]+.02],.485,[Math.PI/2,0,0]);if(!g)return;players.engine=g;g.core=new Map();g.scene.traverse(n=>{const m=n.material;if(m?.emissive&&m.emissive.getHex()&&m.emissiveIntensity>0)g.core.set(m,m.emissiveIntensity);});pick([p[0],p[1],p[2]+.1],1.25,{stop:'heart',body:'engine'});
    const halo=own(new T.ShaderMaterial({uniforms:{time:look.time,power:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float time,power;void main(){float r=length(q),a=atan(q.y,q.x);float rays=.55+.45*sin(a*12.+time*.7)*sin(a*7.-time*.5);float g=exp(-r*3.4)*.55+exp(-81.*(r-1.34)*(r-1.34))*.16*(1.+power*3.)*rays+exp(-49.*(r-fract(time*.45)*2.3)*(r-fract(time*.45)*2.3))*power*.32;gl_FragColor=vec4(vec3(.22,.78,1.12)*g*(.42+power*1.7)*smoothstep(2.35,1.6,r),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}));const o=new T.Mesh(own(new T.CircleGeometry(2.36,72)),halo);o.position.set(p[0],p[1],p[2]+.36);o.renderOrder=8;scene.add(o);engine.halo=halo;display(list('Current work',config.panels.work,640,290),1.10,.50,[1.42,1.62,-9.2],stops[2].at,'heart',{film:.92});}
  const cell={task:null,t:0,watch:0};
  async function manipulator(){const p=A.arm.p,g=await machine(compact?config.arm.mobile:config.arm.desktop,p,.66,[0,.75,0]);if(!g)return;players.arm=g;g.scene.traverse(o=>{const m=o.material;if(m?.emissiveIntensity&&!m.userData.calm){m.userData.calm=true;m.emissiveIntensity*=.28;}});g.pose('PICK_UP',0);pick([p[0]+.3,1.45,p[2]],1.1,{stop:'arm',body:'arm'});display(list('Capabilities',config.panels.skills,760,640),1.16,.977,[-4.15,1.77,-6.12],stops[3].at,'arm',{film:.9});}
  const shrine={open:0,eyes:0};
  async function mask(){
    const g=await load(base+'mask.glb');if(dead)return;const p=A.mask.p,hold=new T.Group(),m=g.scene;m.traverse(o=>{if(o.isMesh){o.material=look.surface('mask','relic');o.castShadow=o.receiveShadow=!compact;shrine.mesh=o;}});hold.position.set(p[0],p[1]+.088,p[2]);hold.scale.setScalar(1.18);hold.rotation.y=-Math.PI/2+.14;hold.add(m);scene.add(hold);shrine.hold=hold;
    // brass cradle, and the light behind the eyes
    const rod=(a,b,r)=>{const x=new T.Vector3(...a),y=new T.Vector3(...b),o=new T.Mesh(own(new T.CylinderGeometry(r,r*1.15,x.distanceTo(y),12)),brass);o.position.copy(x).lerp(y,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),y.sub(x).normalize());o.castShadow=!compact;hold.add(o);};rod([0,-.075,-.02],[0,.20,-.02],.007);rod([0,.20,-.02],[-.06,.25,.03],.004);rod([0,.20,-.02],[.06,.25,.03],.004);
    const ray=new T.Raycaster(),glow=own(new T.MeshBasicMaterial({color:0x000000}));shrine.glow=glow;hold.updateMatrixWorld(true);for(const s of[-1,1]){const from=hold.localToWorld(new T.Vector3(s*.062,.266,.6)),to=hold.localToWorld(new T.Vector3(s*.062,.266,-.6));ray.set(from,to.sub(from).normalize());const hit=ray.intersectObject(m,true)[0],q=hold.worldToLocal((hit?.point||from).clone()),e=new T.Mesh(own(new T.PlaneGeometry(.046,.013)),glow);e.position.set(s*.062,.266,(hit?q.z:.08)+.0035);e.rotation.z=s*.16;hold.add(e);}
    pick([p[0],p[1]+.33,p[2]],.40,{stop:'work',body:'mask'});dirty=10;}
  // The arch looks into the fortress: a dim view of its hall behind drifting mist, until somebody asks for it to open.
  const view=own(new T.DataTexture(new Uint8Array([2,8,5,255]),1,1));view.needsUpdate=true;const portal=own(new T.ShaderMaterial({uniforms:{time:look.time,view:{value:view},near:{value:0},open:{value:0},eye:{value:new T.Vector3()}},vertexShader:'varying vec2 q;varying vec3 w;void main(){q=position.xy;vec4 v=modelMatrix*vec4(position,1.);w=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
    fragmentShader:'varying vec2 q;varying vec3 w;uniform float time,near,open;uniform sampler2D view;'+tunnelGLSL+`
    void main(){vec3 r=normalize(w-cameraPosition);vec2 far=q+vec2(r.z,r.y)/max(r.x,.2)*3.2,m=vec2(fbm(q*1.5+vec2(time*.05,-time*.12)),fbm(q*1.9-vec2(time*.07,time*.10)));vec2 uv=vec2(.5+far.x/7.4,.47+(far.y-.05)/4.16)+(m-.5)*.022;
      vec3 scene=pow(texture2D(view,clamp(uv,.002,.998)).rgb,vec3(1.35))*vec3(.70,.92,.78);float mist=smoothstep(.34,.80,fbm(q*1.3+vec2(time*.06,-time*.15)+m));float rim=smoothstep(.55,1.45,length(q*vec2(.92,.60)));
      vec3 c=scene*(.28+.62*near)*(1.-.55*mist)+vec3(.012,.13,.065)*mist*(.6+near)+vec3(.02,.42,.19)*rim*rim*(.18+.5*near);c=mix(c,tunnel(q*.42,time,0.)*1.5,smoothstep(0.,1.,open));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));{const w=1.25,sp=1.95-1.75,h=1.55,c=(h*h-w*w)/(2*w),R=c+w,s=new T.Shape();s.moveTo(-w,-1.75);s.lineTo(w,-1.75);s.lineTo(w,sp);for(let i=1;i<=16;i++){const a=Math.asin(h/R)*i/16;s.lineTo(-c+R*Math.cos(a),sp+R*Math.sin(a));}for(let i=16;i>=0;i--){const a=Math.asin(h/R)*i/16;s.lineTo(c-R*Math.cos(a),sp+R*Math.sin(a));}s.closePath();const o=new T.Mesh(own(new T.ShapeGeometry(s,8)),portal);o.position.set(17.32,1.75,-8.6);o.rotation.y=-Math.PI/2;scene.add(o);shrine.arch=o;pick([17.0,1.8,-8.6],1.25,{stop:'work',body:'arch'});}
  let sighted=false;function lookThrough(){if(sighted)return;sighted=true;new T.TextureLoader().load('/media/fortress-throne.webp',t=>{if(dead){t.dispose();return;}own(t);t.colorSpace=T.SRGBColorSpace;portal.uniforms.view.value=t;dirty=10;},undefined,()=>{sighted=false;});}

  const lab=new Map();
  function laboratory(){
    stops.forEach((s,k)=>{if(!s.study)return;const i=k-stops.findIndex(x=>x.study),I=instruments[s.study],P=A['r'+i],t=A['t'+i],state=I.start(config.lab),map=ink(1024,660,()=>{}),title=config.studies[s.study].title,p=display(map,1.70,1.096,[P.p[0]+P.f[0]*.035,1.945,P.p[2]+P.f[2]*.035],[P.p[0]+P.f[0],0,P.p[2]+P.f[2]],s.id,{film:.80});
      const f=figures(I.figure,config.lab),hold=new T.Group();hold.position.set(t.p[0]+t.f[0]*.05,t.p[1]+.045,t.p[2]+t.f[2]*.05);hold.rotation.y=Math.atan2(t.f[0],t.f[2]);hold.add(f.root);scene.add(hold);const beam=holo.beam(.10,.27,.30,[.05,.17,.23]);beam.position.set(hold.position.x,t.p[1]+.012,hold.position.z);scene.add(beam);
      const x={id:s.study,stop:s.id,at:new T.Vector3(P.p[0],1.6,P.p[2]),I,state,map,pane:p,figure:f,hold,beam,on:0,draw(){map.userData.redraw((g,W,H)=>{const bind=fn=>(...a)=>fn(g,...a),kit={g,W,H,type:bind(type),rule:bind(rule),wrap:bind(wrap),c:{cyan,pale,dim,amber,quiet}};if(wide()){type(g,title,60,86,42,{color:pale,weight:500,max:W-120});type(g,I.title,60,130,27,{color:dim,max:W-120});}I.chart(kit,x.state,config.lab);});dirty=20;}};x.draw();lab.set(s.study,x);pick([P.p[0],1.6,P.p[2]],.95,{stop:s.id,body:'study',study:s.study});});}
  async function assistant(){const p=A.jarvis.p,g=await load(config.assistant);if(dead)return;const hold=new T.Group();hold.position.set(p[0],1.52,p[2]);hold.rotation.y=.62;hold.scale.setScalar(.285);hold.add(g.scene);scene.add(hold);players.jarvis=createAssistantController(g,{initial:jarvisState});players.jarvisHold=hold;pick([p[0],1.5,p[2]],.55,{stop:'jarvis',body:'jarvis'});
    const mat=holo.lines([.18,.60,.86],.9),faint=holo.lines([.06,.24,.36],.9),ring=(r,n,gap=0)=>{const a=[];for(let i=0;i<n;i++){if(gap&&i%gap===0)continue;const q=i/n*6.2832,w=(i+1)/n*6.2832;a.push([[r*Math.cos(q),0,r*Math.sin(q)],[r*Math.cos(w),0,r*Math.sin(w)]]);}return a;},ticks=(r,l,n)=>Array.from({length:n},(_,i)=>{const q=i/n*6.2832;return [[r*Math.cos(q),0,r*Math.sin(q)],[(r+l)*Math.cos(q),0,(r+l)*Math.sin(q)]];});
    players.rings=[[ring(.62,96,8),mat,.10,.20],[ticks(.70,.035,72),faint,.10,-.12],[ring(.44,72,6),mat,.62,-.35],[[...ring(.86,120),...ticks(.86,.05,24)],faint,.03,.05]].map(([paths,m,y,w])=>{const o=holo.strokes(paths,m);o.position.set(p[0],p[1]+y,p[2]);o.userData.w=w;scene.add(o);return o;});const beam=holo.beam(.50,.66,.62,[.08,.30,.42]);beam.position.set(p[0],p[1]+.03,p[2]);beam.userData.power.value=1;scene.add(beam);
    display(list('Ask me about',config.panels.questions,600,280),.90,.42,[.98,1.86,1.86],stops[stops.findIndex(s=>s.id==='jarvis')].at,'jarvis',{film:.92});dirty=10;}
  let jarvisState='DORMANT';
  function trophies(){const c=createCabinet(config.awards,{compact,own}),p=A.cabinet.p;c.root.position.set(p[0]-.02,0,p[2]);c.root.rotation.y=-Math.PI/2;scene.add(c.root);const l=new T.PointLight(0xffd9a6,2.2,3.4,1.8);l.position.set(p[0]-1.0,2.3,p[2]);scene.add(l);pick([p[0]-.1,1.35,p[2]],.95,{stop:'recognition',body:'awards'});}

  // ---- reflected surroundings, captured once per room
  const centres={hall:[0,2.2,1],vault:[12.0,1.9,-7.2],lab:[13.1,1.9,3.2]},gen0=(()=>{const rt=new T.WebGLCubeRenderTarget(32,{type:T.HalfFloatType}),cam=new T.CubeCamera(.1,2,rt),s=new T.Scene();s.background=new T.Color(.06,.06,.075);cam.update(renderer,s);const g=new T.PMREMGenerator(renderer),e=g.fromCubemap(rt.texture);g.dispose();rt.dispose();return e;})();scene.environment=gen0.texture;look.placeholder(gen0.texture);own(gen0);
  const envs={};function capture(name){if(dead||renderer.getContext().isContextLost())return;const off=[shafts,dust,...panes].map(o=>[o,o.visible]);off.forEach(([o])=>o.visible=false);const show=Object.values(rooms).map(o=>[o,o.visible]);show.forEach(([o])=>o.visible=true);
    const rt=new T.WebGLCubeRenderTarget(compact?64:128,{type:T.HalfFloatType}),cube=new T.CubeCamera(.1,80,rt),tm=renderer.toneMapping,m=look.mirror.on.value;look.mirror.on.value=0;cube.position.set(...centres[name]);scene.add(cube);renderer.toneMapping=T.NoToneMapping;cube.update(renderer,scene);renderer.toneMapping=tm;look.mirror.on.value=m;scene.remove(cube);
    const g=new T.PMREMGenerator(renderer),next=g.fromCubemap(rt.texture);g.dispose();rt.dispose();off.forEach(([o,v])=>o.visible=v);show.forEach(([o,v])=>o.visible=v);envs[name]?.dispose();envs[name]=next;look.setEnvironment(name,next.texture,1);if(name===zone)surround(name);dirty=10;}
  function surround(name){const e=envs[name]?.texture;if(!e)return;scene.environment=e;scene.environmentIntensity=name==='vault'?3.0:name==='lab'?1.05:1.5;look.setEnvironment('live',e,name==='vault'?3.0:1.6);look.setEnvironment('relic',e,name==='vault'?4.2:2);}

  const mirror=compact?null:createMirror({renderer,scene,camera,look,hide:()=>[dust,shafts,...panes]});
  let composer=null,glare=null;if(!compact){composer=new EffectComposer(renderer,new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4}));composer.addPass(new RenderPass(scene,camera));composer.addPass(glare=new UnrealBloomPass(new T.Vector2(8,8),.28,.55,1.0));composer.addPass(new OutputPass());}
  // The last quality step keeps the same chain without glow and edge smoothing. Drawing straight to the canvas instead would recompile every shader on a device that is already slow.
  function plain(){level=3;if(!composer)return;glare.enabled=false;for(const t of [composer.renderTarget1,composer.renderTarget2]){t.samples=0;t.dispose();}}
  function draw(){renderer.info.reset();if(mirror?.on&&zone!=='terrace')mirror.draw(floors);else look.mirror.on.value=0;if(composer)composer.render();else renderer.render(scene,camera);veil.draw(renderer,W/H);}
  // Titles and side displays need a wide window; on a phone the caption below already carries them.
  const wide=()=>W/H>1.05;let broad=wide();
  function resize(){W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);composer?.setPixelRatio(dpr);composer?.setSize(W,H);mirror?.size(W*dpr*.5,H*dpr*.5);camera.aspect=W/H;dust.material.uniforms.scale.value=H*dpr*.012;shift.x=NaN;dirty=8;if(wide()!==broad){broad=wide();lab.forEach(x=>x.draw());}}

  // ---- the visitor
  const pose={x:0,y:1.7,z:15.7,yaw:0,pitch:0},shift={x:NaN,y:0},sight={yaw:0,pitch:0},pointer={x:0,y:0};let goal=walk(progress),u=goal.u,v=0,index=goal.stop,settled=0,zone='hall',flight=null,dip=null,touched=-9,visor=0,visorOn=false,wave=0,waving=false,entered=0;
  const current=()=>stops[index];
  function framing(){const s=current();if(!W||!H)return {x:0,y:0};if(s.id==='entrance')return wide()?{x:0,y:-.02}:{x:0,y:.02};if(s.id==='contact')return {x:0,y:wide()?0:-.05};if(!wide())return {x:0,y:s.study?-.215:-.17};return s.study?{x:Math.min(.165,250/W),y:-.015}:s.id==='heart'?{x:.10,y:-.01}:{x:Math.min(.135,200/W),y:-.03};}
  function lens(){const r=W&&H?W/H:1.6,s=current();return r>1.25?(s.study?45:48):r>1?54:s.study?clamp(54+(1-r)*46,50,80):clamp(50+(1-r)*36,50,72);}
  const pathOut=new T.CatmullRomCurve3([[11.15,1.60,-8.38],[11.7,1.60,-7.5],[13.2,1.62,-6.85],[15.2,1.70,-7.6],[16.5,1.76,-8.5],[17.25,1.78,-8.6]].map(p=>new T.Vector3(...p)));
  function moveCamera(dt){
    if(dip){dip.t+=dt/.30;const k=dip.t<1?1-smooth(dip.t):smooth(dip.t-1);if(dip.t>=1&&!dip.done){dip.done=true;u=goal.u;v=0;sight.yaw=sight.pitch=0;arriveAt(goal.stop);}canvas.style.opacity=k.toFixed(3);if(dip.t>=2){dip=null;canvas.style.opacity='';}}
    else if(!flight&&Math.abs(goal.u-u)>30&&!still)dip={t:0};
    if(flight){const f=flight;f.t=Math.min(1,f.t+dt/f.time);const e=f.back?1-smooth(f.t):Math.pow(smooth(f.t),1.15),p=pathOut.getPoint(e),a=pathOut.getPoint(Math.min(1,e+.10)),end=stops[4];pose.x=p.x;pose.y=p.y;pose.z=p.z;
      const mask=[Math.atan2(-(13.3-p.x),-(-8.6-p.z)),Math.atan2(1.46-p.y,Math.hypot(13.3-p.x,-8.6-p.z))],arch=[Math.atan2(-(17.6-p.x),-(-8.6-p.z)),Math.atan2(1.85-p.y,Math.max(.8,Math.hypot(17.6-p.x,-8.6-p.z)))],k=smooth((e-.05)/.45);pose.yaw=turn(mask[0],arch[0],k);pose.pitch=mix(mask[1],arch[1],k);if(f.t>=1){flight=null;f.done?.();}}
    else{if(!dip||dip.done){const d=goal.u-u,want=clamp(d*4.2,-26,26);v=still?0:damp(v,want,9,dt);u=still?goal.u:u+v*dt;if(Math.abs(goal.u-u)<.0015&&Math.abs(v)<.01){u=goal.u;v=0;}}
      const p=rail.pose(u);Object.assign(pose,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch});if(p.i!==index)arriveAt(p.i);if(!dragging&&Math.abs(v)>.35){sight.yaw=damp(sight.yaw,0,3,dt);sight.pitch=damp(sight.pitch,0,3,dt);}}
    settled=Math.abs(v)>.12||flight?Math.max(0,settled-dt*2):Math.min(1,settled+dt*.8);const idle=still?0:settled,px=idle*pointer.x*.040,py=idle*pointer.y*.020;
    camera.position.set(pose.x+Math.cos(pose.yaw)*pointer.x*.075*idle,pose.y+idle*(Math.sin(elapsed*.55)*.004+pointer.y*.03),pose.z-Math.sin(pose.yaw)*pointer.x*.075*idle);camera.rotation.set(pose.pitch+sight.pitch+py,pose.yaw+sight.yaw-px,idle*pointer.x*-.004,'YXZ');
    const f=flight?{x:0,y:0}:framing(),fov=flight?58:lens(),k=still||Number.isNaN(shift.x)?1:1-Math.exp(-dt*3);shift.x=(Number.isNaN(shift.x)?f.x:shift.x)+(f.x-(shift.x||0))*k;shift.y+=(f.y-shift.y)*k;camera.fov+=(fov-camera.fov)*k;camera.setViewOffset(W,H,-shift.x*W,-shift.y*H,W,H);camera.updateMatrixWorld();tell();}
  let told='';function tell(){const q=presence(u),n=flight||dip&&!dip.done?0:q.near,line=q.stop+'|'+n.toFixed(2);if(line!==told){told=line;callbacks.progress?.({stop:q.stop,near:n,side:q.side});}}
  function arriveAt(i){index=i;renderer.shadowMap.needsUpdate=true;if(i>=2)lookThrough();callbacks.station?.(stops[i].id);}
  // One key light for whatever the visitor is looking at.
  const L={entrance:[[1.5,5.4,10.5],[-3.9,1.4,8.2],60,.4,[-4.6,2.2,6.8],3],about:[[-1.6,4.6,10.6],[-3.9,1.5,8.2],52,.26,[-5.0,2.2,7.2],7],heart:[[1.8,4.8,-7.5],[0,2.5,-12.3],34,.42,[0,2.6,-11.1],7],arm:[[-.5,4.8,-7.6],[-5.0,1.4,-4.8],34,.40,[-6.6,2.6,-6.2],4],work:[[11.0,4.3,-7.0],[13.3,1.42,-8.6],60,.20,[14.6,2.1,-9.6],5],recognition:[[5.0,4.6,10.4],[7.5,1.3,11.6],38,.34,[6.2,2.2,12.8],2],jarvis:[[1.6,4.6,4.6],[0,1.4,2.6],46,.34,[-1.0,2.2,1.4],4],contact:[[-7,4.6,3],[-11,.5,2],0,.4,[-9,2,1],0]},kp=new T.Vector3(),kt=new T.Vector3(),rp=new T.Vector3();
  function lights(dt,snap){const s=current();let q=L[s.id];if(s.study){const {p,f}=A['r'+(index-stops.findIndex(x=>x.study))];q=[[p[0]+f[0]*1.6,3.7,p[2]+f[2]*1.6],[p[0],1.0,p[2]],20,.42,[p[0]+f[0]*.6,1.5,p[2]+f[2]*.6],.8];}
    kp.set(...q[0]);kt.set(...q[1]);rp.set(...q[4]);const k=snap?1:1-Math.exp(-dt*3.4),far=key.position.distanceTo(kp)>5,j=far?1:k;key.position.lerp(kp,j);key.target.position.lerp(kt,j);key.intensity=far?q[2]*.05:key.intensity+(q[2]-key.intensity)*k;key.angle+=(q[3]-key.angle)*j;rim.position.lerp(rp,j);rim.intensity+=(q[5]*(s.id==='heart'?1+engine.power*2:1)-rim.intensity)*k;rim.color.setHex(s.id==='work'?0x4dffa0:0x8fd4ff);dusk.intensity+=((zone==='hall'?1.7:0)-dusk.intensity)*k;key.target.updateMatrixWorld();}
  const near=(id,r=1)=>{const s=stops.find(x=>x.id===id);return Math.hypot(s.at[0]-pose.x,s.at[2]-pose.z)<r;};

  function animate(dt){
    look.time.value=elapsed;const x=pose.x,z=pose.z,next=x>8.3?(z<-4.4?'vault':'lab'):'hall';if(next!==zone){zone=next;surround(zone);}
    if(rooms.hall)rooms.hall.visible=!(zone==='vault'&&x>12.6);if(rooms.vault)rooms.vault.visible=zone!=='hall'||z<-1;if(rooms.lab)rooms.lab.visible=true;shafts.visible=level<4&&zone==='hall';sky.visible=zone!=='vault';
    entered=still?1:Math.min(1,entered+dt/2.4);for(const {g,s,w} of doors){g.position.x=s*(w/2+smooth((entered-.12)/.88)*(w+.04));g.visible=z>9;}
    const st=current(),snap=still;
    // helmet: it follows the visitor, a ring of light reads it, the visor answers
    const h=players.helmet;if(h){h.hold.visible=zone==='hall'&&z>-4;visor=still?+visorOn:damp(visor,visorOn?1:0,3.2,dt);h.pose('FACEPLATE_OPEN',visor*.9999);h.turn=(h.turn||0)+(h.push||0)*dt;h.push=damp(h.push||0,0,2.2,dt);if(!dragging)h.turn=damp(h.turn,0,.55,dt);h.hold.rotation.y=.62+h.turn+(still?0:.05*Math.sin(elapsed*.4)+pointer.x*.10*settled);if(h.optic)h.optic.emissiveIntensity=damp(h.optic.emissiveIntensity,(st.id==='about'?config.helmet.glow:.45)*(1-.85*Math.min(1,visor*2.2)),4,dt);const q=(elapsed*.16)%1;h.ring.position.y=A.helmet.p[1]+.02+.62*(.5-.5*Math.cos(q*6.2832));h.ring.visible=!still&&z>4;h.scan.opacity=.35+.4*Math.sin(q*6.2832)**2;}
    // reactor: charge builds, then a wave of light runs through the hall
    engine.charge=waving?Math.min(1,engine.charge+dt*1.1):damp(engine.charge,0,1.1,dt);if(waving&&engine.charge>=1){waving=false;wave=.01;}
    if(wave>0){wave+=dt*11;const f=smooth(wave/2)*(1-smooth((wave-14)/16));look.wave.value.set(0,2.6,-12.2,f*2.6);look.reach.value=wave;if(wave>31){wave=0;look.wave.value.w=0;}}engine.power=Math.max(engine.charge,wave>0?1-smooth(wave/22):0);look.wake.value=zone==='vault'?damp(look.wake.value,Math.max(shrine.open,st.id==='work'?.25:0),2.5,dt):engine.power;
    engine.apart=still?engine.want:damp(engine.apart,engine.want,2.6,dt);const e=players.engine;if(e){e.hold.visible=zone==='hall';if(e.hold.visible){engine.apart>.004?e.pose('EXPLODE',engine.apart*.9999):e.pose('IDLE',(elapsed*(.10+engine.power*.35))%1);for(const [m,b] of e.core)m.emissiveIntensity=b*(.9+.1*Math.sin(elapsed*1.7)+engine.power*2.2);e.hold.rotation.set(Math.PI/2+(still?0:pointer.y*.05*settled*(st.id==='heart')),0,(still?0:pointer.x*.08*settled*(st.id==='heart')));}engine.halo.uniforms.power.value=engine.power;}
    // manipulator: runs a task, otherwise keeps an eye on the pointer
    const a=players.arm;if(a){a.hold.visible=zone==='hall';if(cell.task){const [from,to]=tasks[cell.task];cell.t+=dt/2.1;const step=from+cell.t;if(step>=to){cell.task=null;callbacks.task?.(null);a.pose(arms[to-1],.9999);}else a.pose(arms[Math.floor(step)],step%1);renderer.shadowMap.needsUpdate=true;}cell.watch=damp(cell.watch,!cell.task&&!still&&st.id==='arm'?pointer.x*.42:0,2.4,dt);a.hold.rotation.y=.75+cell.watch;if(Math.abs(cell.watch)>.001&&st.id==='arm')renderer.shadowMap.needsUpdate=true;}
    // mask and arch
    const vaultNear=smooth((6.2-Math.hypot(x-13.3,z+8.6))/3.6);shrine.eyes=damp(shrine.eyes,(vaultNear*.55+shrine.open*2.4)*(still?1:.82+.18*Math.sin(elapsed*1.9)),3,dt);if(shrine.hold){shrine.hold.visible=rooms.vault?.visible??true;shrine.glow.color.setRGB(.06*shrine.eyes,1.9*shrine.eyes,.85*shrine.eyes);shrine.turn=(shrine.turn||0)+(shrine.push||0)*dt;shrine.push=damp(shrine.push||0,0,2.2,dt);if(!dragging)shrine.turn=damp(shrine.turn,0,.55,dt);shrine.hold.rotation.y=-Math.PI/2+.14+shrine.turn+(still?0:.10*Math.sin(elapsed*.35)+pointer.x*.12*settled*(st.id==='work'));}portal.uniforms.near.value=vaultNear;portal.uniforms.open.value=shrine.open;
    // displays, instruments, assistant
    for(const p of panes){const on=st.id===p.userData.stop&&settledNear(p.userData.stop)&&(st.study||wide())?1:0,q=p.userData.power;q.value=still?on:damp(q.value,on,on?3.2:5,dt);p.visible=q.value>.004;}
    const inLab=zone==='lab';for(const q of lab.values()){const here=st.id===q.stop;q.on=still?+here:damp(q.on,here?1:.32,4,dt);q.hold.visible=q.beam.visible=inLab||x>5;q.pane.visible=q.pane.visible||inLab;if(inLab){const w=q.pane.userData.power;w.value=still?1:damp(w.value,1,2.6,dt);q.pane.visible=true;q.pane.material.uniforms.film.value=here?.86:.62;}if(q.hold.visible){q.beam.userData.power.value=.45+q.on*.9;if(here||frames%3===0||still){q.figure.update(here?dt:dt*3,elapsed,q.state,config.lab,q.I);}q.hold.scale.setScalar(.90+.24*q.on);}}
    if(players.jarvis){const on=zone==='hall';players.jarvisHold.visible=on;if(on){players.jarvis.update(still?0:dt,jarvisState==='SPEAKING'?.48+.35*Math.sin(elapsed*6):.05);players.jarvisHold.rotation.y=.62+(still?0:pointer.x*.22*settled*(st.id==='jarvis'));players.jarvisHold.position.y=1.52+(still?0:.012*Math.sin(elapsed*.9));const speed=jarvisState==='THINKING'?3.4:jarvisState==='SPEAKING'?1.8:jarvisState==='LISTENING'?1.3:1;players.rings.forEach((o,i)=>{o.visible=on;o.rotation.y+=still?0:dt*o.userData.w*speed;o.scale.setScalar(jarvisState==='SPEAKING'?1+.035*Math.sin(elapsed*6+i):1);});}else players.rings.forEach(o=>o.visible=false);}
    lights(dt,snap);
  }
  const settledNear=id=>flight?false:near(id,1.9);

  // ---- loop and quality
  let sample=performance.now(),sampleFrames=0,bad=0,good=0,restored=false;
  function govern(now){sampleFrames++;if(now-sample<1000)return;const fps=sampleFrames*1000/(now-sample);sampleFrames=0;sample=now;Object.assign(canvas.dataset,{fps:fps.toFixed(0),dpr:String(dpr),level:String(level),effects:String(Boolean(composer&&level<3)),mirror:String(Boolean(mirror?.on))});if(still||pinned||!canvas.dataset.complete)return;
    if(fps<38){good=0;if(++bad>=2){bad=0;if(mirror?.on){mirror.on=false;level=1;}else if(dpr>minDpr+.3){dpr=+(dpr-.2).toFixed(2);resize();}else if(level<3)plain();else if(dpr>minDpr){dpr=Math.max(minDpr,+(dpr-.15).toFixed(2));resize();}else level=4;}}else{bad=0;if(fps>56&&!restored&&level===1&&++good>=4){restored=true;level=0;mirror.on=true;}}}
  const uni=veil.uniforms;let sweep=null;function tickVeil(dt){if(!sweep)return;sweep.t+=dt/sweep.time;uni[sweep.name].value=sweep.from+(sweep.to-sweep.from)*smooth(sweep.t);if(sweep.t>=1){const d=sweep.done;if(sweep.name==='inner'){uni.inner.value=uni.outer.value=-1;}sweep=null;d();}}
  const wipe=(name,from,to,time)=>new Promise(done=>{sweep={name,from,to,time,t:0,done};});
  function render(now){if(dead||paused)return;frame=requestAnimationFrame(render);const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;if(still&&dirty<=0&&uni.outer.value<0)return;dirty--;if(!still)elapsed+=dt;tickVeil(dt);if(rift.on)shrine.open=Math.min(1,shrine.open+dt/1.6);else shrine.open=damp(shrine.open,0,2,dt);moveCamera(dt);animate(dt);draw();frames++;govern(now);
    if(frames%12===0||still)Object.assign(canvas.dataset,{frames:String(frames),station:current().id,rail:(u/rail.total).toFixed(4),zone,camera:camera.position.toArray().map(n=>n.toFixed(2)).join(','),calls:String(renderer.info.render.calls),triangles:String(renderer.info.render.triangles),geometries:String(renderer.info.memory.geometries),textures:String(renderer.info.memory.textures),travelling:String(Boolean(flight||dip||Math.abs(v)>.05)),visor:visor.toFixed(2),apart:engine.apart.toFixed(2),power:engine.power.toFixed(2),task:cell.task||'',portal:shrine.open.toFixed(2)});}
  function wake(){cancelAnimationFrame(frame);last=0;sample=performance.now();sampleFrames=0;dirty=12;if(!dead&&!paused&&!document.hidden)frame=requestAnimationFrame(render);}

  // ---- hands
  const undo=[],listen=(n,t,f,o)=>{n.addEventListener(t,f,o);undo.push(()=>n.removeEventListener(t,f,o));},ray=new T.Raycaster(),ball=new T.Sphere(),hit=new T.Vector3();let dragging=false,drag=null;
  function aim(e){const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);let best=null,dist=1e9;for(const p of picks){const w=p.at.x>8.3?(p.at.z<-4.4?'vault':'lab'):'hall';if(w!==zone&&p.at.distanceTo(camera.position)>7.5)continue;ball.center.copy(p.at);ball.radius=p.r;if(!ray.ray.intersectSphere(ball,hit))continue;const d=hit.distanceTo(camera.position);if(d<dist){dist=d;best=p;}}return best;}
  const turns={helmet:()=>players.helmet,mask:()=>shrine};
  listen(canvas,'pointerdown',e=>{const t=aim(e),here=t?.stop===current().id;canvas.setPointerCapture?.(e.pointerId);dragging=true;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,target:t,spin:here&&turns[t.body]?.()};});
  listen(canvas,'pointermove',e=>{if(e.pointerType==='mouse'){pointer.x=clamp(e.clientX/innerWidth*2-1,-1,1);pointer.y=clamp(1-e.clientY/innerHeight*2,-1,1);}
    if(!drag||drag.id!==e.pointerId){if(!still&&e.pointerType==='mouse'){const t=aim(e);canvas.style.cursor=t?(t.stop===current().id&&turns[t.body]?'grab':'pointer'):'';}return;}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;dirty=10;if(drag.moved<5)return;canvas.style.cursor='grabbing';
    if(drag.spin){drag.spin.turn=(drag.spin.turn||0)+dx*.0085;drag.spin.push=dx*.18;}else if(!flight){sight.yaw=clamp(sight.yaw+dx*.0030,-1.5,1.5);if(e.pointerType==='mouse')sight.pitch=clamp(sight.pitch+dy*.0022,-.5,.5);}});
  const release=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;dragging=false;canvas.style.cursor='';if(e.type!=='pointerup'||d.moved>8||!d.target||flight)return;callbacks.touch?.(d.target,d.target.stop===current().id);};
  listen(canvas,'pointerup',release);listen(canvas,'pointercancel',release);listen(canvas,'pointerleave',()=>{pointer.x=pointer.y=0;});listen(document,'visibilitychange',wake);
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();paused=true;cancelAnimationFrame(frame);callbacks.contextLost?.();});listen(canvas,'webglcontextrestored',()=>{if(!dead)callbacks.contextRestored?.();});
  const observer=new ResizeObserver(resize);observer.observe(host);
  function dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer.disconnect();undo.forEach(f=>f());players.jarvis?.dispose();['helmet','engine','arm'].forEach(n=>players[n]?.dispose());const geo=new Set(),mats=new Set(),maps=new Set();scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>mats.add(m));});mats.forEach(m=>{for(const x of Object.values(m))if(x?.isTexture&&!owned.has(x))maps.add(x);m.dispose();});geo.forEach(g=>g.dispose());maps.forEach(t=>t.dispose());veil.dispose();mirror?.dispose();look.dispose();owned.forEach(o=>o.dispose());Object.values(envs).forEach(e=>e.dispose());key.shadow.map?.dispose();composer?.passes.forEach(p=>p.dispose?.());composer?.dispose();draco.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}

  const rift={on:false},probe=own(new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}));
  async function compile(){const jobs=[];if(compact)jobs.push(renderer.compileAsync(scene,camera));renderer.setRenderTarget(composer?composer.renderTarget1:probe);jobs.push(renderer.compileAsync(scene,camera));renderer.setRenderTarget(null);await Promise.allSettled(jobs);}
  const parts={helmet,reactor,arm:manipulator,mask,assistant},stage={about:'helmet',heart:'reactor',arm:'arm',work:'mask',jarvis:'assistant'},piece=n=>once(n,parts[n]).catch(()=>{if(!dead)callbacks.assetError?.(n);});
  try{
    resize();await Promise.all(['400 26px DM','500 31px DM'].map(f=>document.fonts?.load(f).catch(()=>{})));if(dead)return null;
    const at=stops[index],first=at.at[0]>8.3?(at.at[2]<-4.4?'vault':'lab'):'hall';zone=first;trophies();laboratory();
    // The first view needs its own room and its own machine; the rest arrive while the visitor looks around.
    await Promise.all([room('hall'),first!=='hall'&&room(first),stage[at.id]?piece(stage[at.id]):piece('helmet'),piece('reactor')]);if(dead)return null;
    Object.values(rooms).forEach(r=>r.visible=true);if(arrive)lookThrough();panes.forEach(p=>p.visible=true);await Promise.all([look.ready(),compile(),veil.warmUp(renderer)]);if(dead)return null;capture('hall');if(first!=='hall')capture(first);surround(zone);
    arriveAt(index);
    (async()=>{for(const n of ['arm','assistant','vault','mask','lab','helmet']){if(dead)return;try{if(centres[n]){await room(n);await look.ready();if(dead)return;rooms[n].visible=true;await compile();if(dead)return;capture(n);if(n==='lab')capture('hall');}else{await piece(n);if(dead)return;await compile();}}catch{if(!dead)callbacks.assetError?.(n);}renderer.shadowMap.needsUpdate=true;}if(!dead){surround(zone);canvas.dataset.complete='true';callbacks.complete?.();}})();
  }catch(e){dispose();throw e;}
  if(arrive&&!still){entered=1;uni.outer.value=2;uni.inner.value=0;uni.warm.value=1;shrine.open=1;flight={t:0,time:3.0,back:true};wake();wipe('inner',0,1.75,1.5);}else wake();
  return {canvas,dispose,
    position(p){const g=walk(p);if(g.u!==goal.u){goal=g;dirty=14;if(still){u=g.u;if(g.stop!==index)arriveAt(g.stop);}}},
    snap(){u=goal.u;v=0;arriveAt(goal.stop);dirty=14;},
    toggleVisor(on=!visorOn){visorOn=on;dirty=60;return visorOn;},separate(){engine.want=engine.want?0:1;dirty=60;return Boolean(engine.want);},charge(){if(waving||wave>0)return false;waving=true;dirty=60;return true;},
    run(task){if(!players.arm||cell.task)return false;cell.task=task;cell.t=0;return true;},
    study(id,state){const x=lab.get(id);if(!x)return;x.state=state;x.draw();},setJarvis(s){jarvisState=s;players.jarvis?.setState(s);dirty=20;},
    // Through the arch: light runs along the cracks, the view behind it turns into the tunnel, and the tunnel covers the screen.
    async breach(){if(rift.on)return;rift.on=true;await Promise.race([Promise.all([room('vault'),piece('mask')]),new Promise(r=>setTimeout(r,4000))]).catch(()=>{});u=goal.u=rail.U[4];v=0;sight.yaw=sight.pitch=0;if(still)return;await new Promise(r=>setTimeout(r,650));uni.warm.value=0;uni.centre.value.set(0,0);uni.inner.value=-1;const fly=new Promise(done=>{flight={t:0,time:2.9,done};});await new Promise(r=>setTimeout(r,2050));await wipe('outer',0,1.75,.85);await fly;},
    setStill(on){still=on;if(on){flight=null;dip=null;canvas.style.opacity='';uni.inner.value=uni.outer.value=-1;}dirty=20;wake();},pause(on){paused=on;wake();},
    get station(){return current().id;},ear(){const d=camera.getWorldDirection(new T.Vector3());return {at:camera.position.toArray(),forward:d.toArray()};}};
}
