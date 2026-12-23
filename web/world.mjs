import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createAssistantController } from '../assets/models/intelligence-assistant/assistant-controller.mjs';
import { exhibits, drawerModel, roomFiles } from './design.mjs';
import { createCabinet } from './trophies.mjs';
import { createPanels } from './panels.mjs';

// Physical waypoints use the same metre-based axes as the architectural exports.
const keys=[
 [0,[2.9,2.03,12.65],[.05,1.96,7.1]],[.045,[.55,1.96,9.5],[-.35,1.73,2.3]],
 [.088,[.14,1.88,5.38],[-1.5,1.56,1.35]],[.12,[-2.16,1.72,3.13],[-3.42,1.49,1.56]],
 [.21,[-2.79,1.60,2.68],[-3.42,1.49,1.56]],[.244,[-.02,2.06,2.42],[.05,1.5,-3.92]],
 [.28,[1.68,2.29,-2.36],[.51,1.42,-5.63]],[.36,[1.12,2.33,-3.44],[.51,1.38,-5.63]],
 [.40,[-1.74,2.16,-2.55],[-4.76,1.87,-3.52]],[.44,[-3.06,1.88,-.59],[-5.5,1.96,-3.38]],
 [.505,[-2.11,2.51,-1.34],[-5.48,2,-3.13]],[.531,[.87,2.22,-1.38],[5.6,1.70,1.23]],
 [.55,[4.57,1.68,1.85],[7.1,1.45,-.08]],
 [.745,[4.57,1.68,5.78],[7.1,1.45,4.86]],
 [.769,[3.28,2.02,1.6],[5.42,1.65,-4.36]],[.795,[4.48,1.78,-3.32],[5.85,1.69,-5.64]],
 [.815,[5.03,1.70,-3.82],[5.94,1.66,-5.7]],[.838,[4.10,1.72,-3.72],[3.22,1.40,-5.72]],[.858,[3.56,1.70,-3.62],[3.18,1.41,-5.72]],
 [.880,[3.62,1.93,-1.90],[1.82,1.64,.45]],[.905,[2.77,1.77,-.90],[1.82,1.58,.48]],[.938,[2.98,1.67,-.57],[1.82,1.58,.48]],
 [.957,[3.03,2.19,2.46],[-1.2,1.47,-2.5]],[1,[1.07,2.78,6.49],[-1.23,1.55,-3.56]]
];
const vector=a=>new T.Vector3(...a);
const camRail=new T.CatmullRomCurve3(keys.map(k=>vector(k[1])));
const aimRail=new T.CatmullRomCurve3(keys.map(k=>vector(k[2])));
const clamp=T.MathUtils.clamp;
function railTime(p){
  let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;
  return (i+clamp((p-keys[i][0])/(keys[i+1][0]-keys[i][0]),0,1))/(keys.length-1);
}
function inkTexture(draw,w=768,h=336){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}
// Project emblems are editorial diagrams, independent of application imagery.
const motifs={agrosmart:'furrows',doom:'branches',vroyt:'contours',graft:'links',energyshield:'signal'};
// kind: 'tei' or 'white' draws the research instrument from content data; a slug draws that project's emblem.
export function instrumentTexture(kind, label, experiment, research) {
  return inkTexture((g,w,h)=>{
    const gold='#dec48c',paper='#f0eadb',red='#ac6257';
    g.fillStyle='#18201f';g.fillRect(0,0,w,h);
    g.strokeStyle='#40504c';g.lineWidth=1;
    for(let x=32;x<w;x+=40){g.beginPath();g.moveTo(x,30);g.lineTo(x,h-24);g.stroke();}
    for(let y=40;y<h;y+=40){g.beginPath();g.moveTo(20,y);g.lineTo(w-20,y);g.stroke();}
    g.fillStyle=paper;g.font='500 30px sans-serif';g.fillText(label,30,47);
    g.font='18px monospace';g.fillStyle=gold;
    if(kind==='white'){
      const w=research.white,[lo,hi]=w.interval;
      g.fillText('EXPECTED SCORE  /  '+Math.round(w.level*100)+'% INTERVAL',30,98);
      const pos=v=>70+(v-50)*310;
      g.fillStyle=gold;g.fillRect(pos(lo),174,pos(hi)-pos(lo),10);
      g.fillStyle=paper;g.beginPath();g.arc(pos(w.value),179,10,0,Math.PI*2);g.fill();
      g.fillText('50%',60,252);g.fillText(w.display,pos(w.value)-50,223);g.fillText('52%',665,252);
    }else if(kind==='tei'){
      const t=research.tei,h=t.horizons.some(x=>x.id===experiment)?experiment:t.horizons[0].id,scale=Math.max(...t.models.map(m=>m[h]))*1.1;
      t.models.forEach((m,i)=>{
        const y=97+i*65;g.fillStyle=paper;g.fillText(m.name,30,y);
        g.fillStyle=i===1?gold:'#798a83';g.fillRect(158,y-16,m[h]/scale*410,14);
        g.fillStyle=paper;g.fillText(m[h].toFixed(5),594,y);
      });g.fillText('Historical EUR/ALL · MAE ('+t.unit+') · '+h.toUpperCase(),30,295);
    }else{
      g.strokeStyle=gold;g.lineWidth=3;
      for(let i=0;i<9;i++){
        g.beginPath();
        for(let j=0;j<=80;j++){const t=j/80,x=92+570*t;
          let y;
          switch(motifs[kind]){
            case 'furrows': y=144+i*11+45*Math.sin(t*4+i*.12);break;
            case 'branches': y=155+(i-4)*19*Math.min(1,t*2);break;
            case 'contours': y=151+i*10+33*Math.cos(t*7+i*.22);break;
            case 'links': y=165+54*Math.sin(t*6.28+i*.4);break;
            case 'signal': y=171+i*7+(Math.sin(t*16+i*.2)*36)*(1-t);break;
            default: y=155+i*10+22*Math.max(0,Math.min(1,(t-.4)*7));}
          j?g.lineTo(x,y):g.moveTo(x,y);
        }g.stroke();
      }g.fillStyle=red;g.fillRect(29,287,48,4);
    }
  });
}
export async function createWorld(host, callbacks, initial){
  const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});
  const canvas=renderer.domElement;
  canvas.dataset.renderer='workshop';canvas.setAttribute('aria-label','Interactive three-dimensional workshop');canvas.setAttribute('role','img');
  host.prepend(canvas);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(51,1,.035,95);
  const compact=matchMedia('(max-width:760px)').matches||navigator.connection?.saveData;
  const maxDpr=Math.min(devicePixelRatio,compact?1.35:1.55),minDpr=Math.min(maxDpr,compact?.7:.8);
  let dpr=maxDpr,dead=false,paused=false,frame=0,prev=0,frames=0,lastDraw=0,lastActive=performance.now(),good=0,bad=0,fxTried=false;
  const active=()=>{lastActive=performance.now();};
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;
  const reflectionRoom=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(reflectionRoom,.045);
  scene.environment=env.texture;scene.environmentIntensity=.63;pmrem.dispose();reflectionRoom.dispose();
  scene.background=new T.Color(0xb9a991);scene.fog=new T.FogExp2(0x887967,.023);
  const hemi=new T.HemisphereLight(0xf9edcf,0x544145,.91);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffdfbb,1.8);sun.position.set(-7,8,-9);scene.add(sun);
  const fill=new T.DirectionalLight(0xd8deec,1.04);fill.position.set(5,4,8);scene.add(fill);
  // One shadow-casting key light travels with the visitor, so exhibits shade themselves and their plinths.
  const key=new T.SpotLight(0xffe2bd,0,7,.62,.75,1.6);key.castShadow=!compact;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=5;
  key.shadow.camera.near=.4;key.shadow.camera.far=6;scene.add(key,key.target);
  renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFShadowMap;
  // Desktop post chain: multisampled HDR scene, ambient occlusion, restrained bloom, ACES output. Phones render directly.
  let composer=null,ao=null,fx=!compact;
  if(fx){
    const target=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4});
    composer=new EffectComposer(renderer,target);composer.addPass(new RenderPass(scene,camera));
    ao=new GTAOPass(scene,camera,8,8);ao.blendIntensity=.85;ao.updateGtaoMaterial({radius:.28,distanceExponent:1.4,thickness:.6,scale:1.1,samples:12});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12});composer.addPass(ao);
    composer.addPass(new UnrealBloomPass(new T.Vector2(8,8),.09,.45,2.2));composer.addPass(new OutputPass());
  }
  renderer.info.autoReset=false;
  function draw(){renderer.info.reset();if(!rift?.veil.covering){if(composer&&fx)composer.render();else renderer.render(scene,camera);}rift?.veil.draw(renderer,camera.aspect);}
  // The rift: the D.O.O.M. chamber opens a gate, and a wavefront turns the room into the masonry on the other side.
  let rift=null;const riftUniform={at:{value:new T.Vector4(6.9,1.7,-.03,0)},time:{value:0}},emerald=new T.Color(0x3fe39a),home=new Map();
  const riftShader=`float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float nr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+1.),f.x),f.y);}
    vec3 breach(vec3 lit,vec3 bake,vec3 w){float d=distance(w,riftAt.xyz),wob=.30*sin(w.y*3.1+w.z*2.3+riftTime)+.22*sin(w.x*4.7-w.y*2.9-riftTime*1.7),edge=d+wob-riftAt.w;if(edge>.7)return lit;
      vec3 n=normalize(cross(dFdx(w),dFdy(w)));vec2 b=abs(n.y)>.6?w.xz*vec2(.95,.95):vec2(abs(n.x)>abs(n.z)?w.z:w.x,w.y)*vec2(1.15,2.05);vec2 g=b*7.;float rough=nr(g)*.5+nr(g*2.7)*.3+nr(g*7.)*.2,chip=nr(b*4.+3.)*.09;if(abs(n.y)<=.6)b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b),i=floor(b);
      float m=smoothstep(.01+chip*.4,.05+chip,min(min(f.x,1.-f.x)*1.7,min(f.y,1.-f.y))),grain=.35+1.1*rough,lum=dot(bake,vec3(.333));vec3 stone=vec3(.046,.051,.054)*(.65+.6*hr(i))*mix(.28,1.,m)*grain;
      vec3 l=normalize(riftAt.xyz-w);float face=max(dot(n,l)*sign(dot(n,cameraPosition-w)),0.);vec3 dark=stone*(lum*1.5+vec3(.02,.78,.33)*(.15+face*(.6+.8*rough))*7./(1.+d*d*.8))+vec3(.002,.12,.05)*(1.-m)*exp(-d*.8)*.5;
      vec3 c=mix(dark,lit,smoothstep(-.18,.10,edge));float e=smoothstep(.34,0.,abs(edge))*(.35+1.1*rough);return c+vec3(.015,.72,.30)*e*e*1.2;}`;
  const sky=new T.Mesh(new T.SphereGeometry(66,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 dir;void main(){vec3 d=normalize(dir);float h=smoothstep(-.09,.48,d.y);float sun=pow(max(dot(d,normalize(vec3(-.57,.12,-1.))),0.),40.);vec3 c=mix(vec3(.66,.53,.39),vec3(.16,.235,.285),h)+vec3(.38,.23,.10)*sun;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));scene.add(sky);
  const horizon=new T.TextureLoader().load('/media/workshop-horizon.webp',tex=>{
    if(dead){tex.dispose();return;}
    tex.colorSpace=T.SRGBColorSpace;const original=sky.material;
    sky.material=new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false,toneMapped:false,color:0xe7ded0});
    sky.rotation.y=1.8;original.dispose();
  },undefined,()=>{});
  const draco=new DRACOLoader().setDecoderPath('/decoders/').setWorkerLimit(compact?1:2);
  const loader=new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
  const cache=new Map(), ownedTextures=new Set(), exhibitsLoaded=new Set(), jobs=new Map();
  let p=initial.progress,goal=p,station=initial.station,selected=initial.selected||0,still=initial.still,elapsed=0,inspect=0,explode=false,visor=false,vis=0,armRun=-1,jarvis,jarvisState='DORMANT',experiment='h5';
  const proxyCache=new WeakMap();
  const groups=[],players={},doors=[],chambers=[],chamberPlayers=[],meshes=[],focus=new T.Vector3(),pos=new T.Vector3(),look=new T.Object3D(),point=new T.Vector3(),offset=new T.Vector3();
  const pointer=new T.Vector2(),hover=new T.Vector2(),ray=new T.Raycaster();
  const geometry=new T.BoxGeometry(1,1,1),round=new T.CylinderGeometry(1,1,1,64);
  const surface=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const graphite=surface(0x393a3a,.73,.33),bronze=surface(0xae8b59,.79,.32),burgundy=surface(0x662e37,.7,.28);
  const line=new T.MeshBasicMaterial({color:0xf7d997});
  const root=new T.Group();scene.add(root);
  function box(parent,name,at,scale,mat,geo=geometry){const o=new T.Mesh(geo,mat);o.castShadow=o.receiveShadow=!compact;o.name=name;o.position.fromArray(at);o.scale.fromArray(scale);parent.add(o);return o;}
  function group(name,x,y,z){const o=new T.Group();o.name=name;o.position.set(x,y,z);root.add(o);return o;}
  for(const sign of [-1,1]){
    const door=group('Sliding '+(sign<0?'port':'starboard')+' leaf',0,0,7.42);
    box(door,'Inset steel face',[0,1.87,0],[2.12,3.73,.16],graphite);
    box(door,'Oxide enamel field',[0,2.04,.096],[1.98,2.82,.051],burgundy);
    box(door,'Bronze edging',[-sign*1.012,1.90,.112],[.023,3.55,.031],bronze);
    for(let i=0;i<9;i++)box(door,'Folded rib',[0,.30+i*.36,.134],[1.95,.014,.035],graphite);
    box(door,'Guide light',[-sign*.73,2.02,.142],[.022,2.51,.02],line);
    const bead=surface(0x797267,.72,.38);
    for(const edge of [-1,1]){
      box(door,'Folded perimeter',[edge*.932,1.92,.149],[.035,3.38,.045],graphite);
      for(const y of [.41,.52,2.93,3.07]){
        const bolt=box(door,'Captive edge screw',[edge*.925,y,.175],[.027,.011,.027],bead,round);bolt.rotation.x=Math.PI/2;
      }
    }
    for(let j=0;j<6;j++)box(door,'Lower pressure relief',[sign*.43,.47+j*.042,.152],[.59,.019,.038],graphite);
    const label=inkTexture((g,w,h)=>{g.fillStyle='#262b2a';g.fillRect(0,0,w,h);g.strokeStyle='#b9ad93';g.strokeRect(7,7,w-14,h-14);g.fillStyle='#ddd3bc';g.font='56px monospace';g.fillText(sign<0?'04 / L':'04 / R',20,73);},300,100);
    ownedTextures.add(label);const plate=new T.Mesh(new T.PlaneGeometry(.37,.118),new T.MeshBasicMaterial({map:label}));plate.position.set(sign*.45,2.63,.166);door.add(plate);
    doors.push(door);
  }
  box(root,'Optics / turned riser',[-3.42,1.21,1.56],[.235,.205,.235],graphite,round);
  box(root,'Optics / bronze collar',[-3.42,1.31,1.56],[.21,.018,.21],bronze,round);
  for(const [y,r,h,m] of [[.16,.51,.32,graphite],[.36,.44,.08,bronze],[.71,.295,.65,graphite],[1.06,.42,.06,bronze]])
    box(root,'Nucleus suspension stand',[1.82,y,.48],[r,h,r],m,round);
  const occlusion=inkTexture((ctx,w,h)=>{const a=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);a.addColorStop(0,'rgba(12,9,8,.78)');a.addColorStop(.53,'rgba(15,11,11,.46)');a.addColorStop(1,'rgba(20,15,16,0)');ctx.fillStyle=a;ctx.fillRect(0,0,w,h);},128,128);ownedTextures.add(occlusion);
  const shadowMaterial=new T.MeshBasicMaterial({map:occlusion,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  for(const [x,z,w,h] of [[1.82,.48,1.65,1.65],[-2.4,1.56,5.9,2.4],[.51,-5.62,4.8,3.9],[-5.8,-3.5,4.2,4.5],[7.12,.68,2.9,3.8],[7.12,4.22,2.9,3.8],[3.15,-5.72,2.5,1.4]]){
    const o=new T.Mesh(new T.PlaneGeometry(w,h),shadowMaterial);o.position.set(x,.019,z);o.rotation.x=-Math.PI/2;root.add(o);
  }
  const stagePoints=[null,[-3.42,1.55,1.56],[.51,1.47,-5.63],[-5.65,2.0,-3.47],[7.10,1.4,.68],[6.06,1.67,-5.65],[1.82,1.58,.48],null,[3.15,1.25,-5.56]];   // place 8 is the recognition cabinet
  function mark(o,k,id){o.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=!compact;n.userData.station=k;n.userData.project=id;meshes.push(n);}});}
  let pending=0,loadedAt=0;
  function get(url){if(!cache.has(url)){pending++;cache.set(url,loader.loadAsync(url).catch(e=>{cache.delete(url);throw e;}).finally(()=>{pending--;loadedAt=performance.now();}));}return cache.get(url);}
  function distant(gltf){
    if(proxyCache.has(gltf))return proxyCache.get(gltf).clone(true);
    const proxy=new T.Group(),batches=new Map();
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(o=>{
      if(!o.isMesh||Array.isArray(o.material)||!o.geometry.attributes.position)return;
      const src=o.geometry,g=new T.BufferGeometry();
      for(const [name,n] of [['position',3],['normal',3],['uv',2]]){
        const a=src.getAttribute(name),arr=new Float32Array(src.attributes.position.count*n);
        if(a)for(let i=0;i<a.count;i++){arr[n*i]=a.getX(i);arr[n*i+1]=a.getY(i);if(n===3)arr[n*i+2]=a.getZ(i);}
        g.setAttribute(name,new T.BufferAttribute(arr,n));
      }
      if(src.index)g.setIndex(src.index);else g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
      g.applyMatrix4(o.matrixWorld);if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);
    });
    for(const [mat,parts] of batches){const g=mergeGeometries(parts);if(g)proxy.add(new T.Mesh(g,mat));parts.forEach(x=>x.dispose());}
    proxyCache.set(gltf,proxy);return proxy.clone(true);
  }
  async function instance(url,name,at,scale,rot,k){
    const gltf=await get(url);if(dead)return;
    const obj=gltf.scene.clone(true);const holder=group(name,...at);holder.rotation.set(...rot);holder.scale.setScalar(scale);holder.add(obj);
    mark(obj,k);const far=distant(gltf);holder.add(far);groups.push({obj:holder,near:obj,far,k});return {scene:obj,animations:gltf.animations};
  }
  function player(g){
    const mixer=new T.AnimationMixer(g.scene);let last,action;
    return {pose(name,t){const clip=g.animations.find(c=>c.name===name);if(!clip)return;
      if(name!==last){mixer.stopAllAction();action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();action.paused=true;last=name;}
      action.time=clamp(t,0,.99999)*clip.duration;mixer.update(0);},dispose(){mixer.stopAllAction();mixer.uncacheRoot(g.scene);}};
  }
  const modelUrl=i=>exhibits[i][compact?'mobile':'desktop'];
  const {gallery,research}=initial.config,galleryNames=gallery.titles,slots=Math.min(8,gallery.slugs.length);
  const g0=gallery.start,g1=gallery.end-.005,span=(gallery.end-gallery.start)/gallery.slugs.length;
  function kindOf(slug){return slug==='tei-snn'?'tei':slug==='white-lies'?'white':slug;}
  function chart(index){const bench=index===null,kind=bench?(experiment==='white'?'white':'tei'):kindOf(gallery.slugs[index]);
    const tex=instrumentTexture(kind,bench?(kind==='white'?'White Lies':'TEI-SNN / EUR–ALL'):galleryNames[index],experiment,research);ownedTextures.add(tex);return tex;}
  const charts=new T.MeshBasicMaterial({map:chart(null),toneMapped:false});
  box(root,'Research / terminal case',[6.06,1.65,-5.78],[1.01,.55,.10],graphite);
  const screen=new T.Mesh(new T.PlaneGeometry(.96,.494),charts);screen.position.set(6.06,1.65,-5.72);root.add(screen);mark(screen,5);
  const cabinet=createCabinet(initial.config.awards,{compact,own:t=>ownedTextures.add(t)});cabinet.root.position.set(3.15,0,-5.80);root.add(cabinet.root);
  for(const o of cabinet.hit){o.userData.station=8;meshes.push(o);}
  async function exhibit(k){
    if(k===1){const h=initial.config.helmet,g=await instance(compact?h.mobile:h.desktop,h.name,[-3.42,1.322,1.56],h.scale,[0,h.turn,0],k);if(!g)return;
      players.helmet=player(g);g.scene.traverse(n=>{if(n.material?.name.includes('phosphor'))players.optic=n.material;});}
    if(k===2){const g=await instance(modelUrl(0),'Aurel cradle',[.51,1.31,-5.63],.485,[.349,0,0],k);if(g){players.heart=player(g);const core=new Map();g.scene.traverse(n=>{const m=n.material;if(m?.emissive&&m.emissive.getHex()&&m.emissiveIntensity>0)core.set(m,m.emissiveIntensity);});players.core=core;}}
    if(k===3){const g=await instance(modelUrl(1),'Kestrel cell',[-6.35,.222,-3.47],1.03,[0,.15,0],k);if(g)players.arm=player(g);}
    if(k===4){
      const gltf=await get(exhibits[2].mobile);if(dead)return;
      for(let i=0;i<slots;i++){
        const bank=i<4?0:1,n=i%4,z=(bank?4.22:.68)+(n>1? .71:-.71);
        const y=n===1||n===2?1.42:.245;
        const obj=gltf.scene.clone(true);const holder=group('Chamber / '+galleryNames[i],7.10,y,z);holder.rotation.y=-Math.PI/2;holder.scale.setScalar(.263);holder.add(obj);
        const panel=obj.getObjectByName('Screen_Surface');if(panel){const tex=chart(i);tex.flipY=false;tex.needsUpdate=true;panel.material=new T.MeshBasicMaterial({map:tex,toneMapped:false});}
        mark(obj,4,i);chambers.push(holder);const far=distant(gltf);holder.add(far);groups.push({obj:holder,near:obj,far,k,id:i});chamberPlayers.push(player({scene:obj,animations:gltf.animations}));
      }
      for(const z of [.68,4.22]){box(root,'Display shelf / folded bronze edge',[7.10,1.397,z],[.91,.05,2.81],bronze);for(const dz of [-1.34,1.34])box(root,'Gallery rack upright',[7.42,.83,z+dz],[.065,1.17,.06],graphite);}
    }
    if(k===6){const g=await instance(drawerModel,'JARVIS',[1.82,1.615,.48],.262,[0,-.36,0],k);if(g){jarvis=createAssistantController(g,{initial:jarvisState});}}
    exhibitsLoaded.add(k);
  }
  // One failed exhibit leaves the rest of the workshop running. Retries back off and stop after three attempts.
  const failures=new Map();
  function preload(k){
    if(![1,2,3,4,6].includes(k)||jobs.has(k))return;
    const tries=failures.get(k)||0;if(tries>=3)return;
    jobs.set(k,exhibit(k).catch(()=>{failures.set(k,tries+1);if(dead)return;
      callbacks.assetError(k);setTimeout(()=>{if(!dead)jobs.delete(k);},1500*2**tries);}));
  }
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);composer?.setPixelRatio(dpr);composer?.setSize(w,h);camera.aspect=w/h;
    camera.fov=w<h?64:48;camera.setViewOffset(w,h,w<h?0:-w*.12,w<h?h*.14:-h*.035,w,h);camera.updateProjectionMatrix();panels.layout(camera);}
  await Promise.all(['400 26px DM','500 31px DM'].map(f=>document.fonts?.load(f).catch(()=>{})));
  const panels=createPanels(root,initial.config.panels,compact?[]:[
    {place:1,at:.16,x:.775,y:.38,width:.19,anchor:[-3.36,1.62,1.50]},
    {place:2,at:.315,x:.70,y:.52,width:.20,anchor:[.72,1.52,-5.80]},
    {place:3,at:.466,x:-.13,y:.60,width:.185,anchor:[-5.95,2.02,-3.45]}],
    (at,eye)=>{const r=railTime(at);camRail.getPoint(r,eye.position);const aim=aimRail.getPoint(r);eye.lookAt(aim);});
  const size=new ResizeObserver(resize);size.observe(host);resize();
  function progress(value,k,projectIndex){if(value!==goal||k!==station||projectIndex!==selected)active();goal=value;station=k;selected=projectIndex;preload(k);if(k<6)preload(k+1);if(k===8)preload(6);if(k>1&&k<8)preload(k-1);if(k===7)[1,2,3,4,6].forEach(preload);}
  function moveCamera(dt,immediate=false){
    const rail=railTime(p);camRail.getPoint(rail,pos);aimRail.getPoint(rail,focus);
    if(p>=g0&&p<=g1&&chambers.length){const last=chambers.length-1,weight=Math.min(1,(p-g0)/.012,(g1-p)/.012);const f=clamp((p-g0)/span-.5,0,last),i=Math.floor(f),o=chambers[i],next=chambers[Math.min(last,i+1)],u=T.MathUtils.smootherstep(f-i,0,1);
      const y=T.MathUtils.lerp(o.position.y,next.position.y,u),z=T.MathUtils.lerp(o.position.z,next.position.z,u);
      point.set(7.1,y+.53,z);focus.lerp(point,weight);
      point.set(4.47,y+1.04,z+.77);pos.lerp(point,weight);}
    // Portrait screens are narrow: step back from AUREL so the full ring stays in frame.
    if(camera.aspect<1){const w=T.MathUtils.smoothstep(1-Math.abs(p-.33)/.075,0,1);if(w>0)pos.sub(focus).multiplyScalar(1+.3*w).add(focus);const c=T.MathUtils.smoothstep(1-Math.abs(p-.85)/.024,0,.6);if(c>0)pos.sub(focus).multiplyScalar(1+.45*c).add(focus);}
    if(!still){hover.lerp(pointer,1-Math.exp(-6*dt));pos.x+=hover.x*.072;pos.y+=hover.y*.046;}
    if(vis>.02&&station===1){focus.y+=.17*vis;pos.sub(focus).multiplyScalar(1+.16*vis).add(focus);}
    if(rift?.dive>0){pos.lerp(rift.gate,rift.dive);focus.lerp(rift.beyond,Math.min(1,rift.dive*1.6));}
    camera.position.copy(pos);look.position.copy(pos);look.lookAt(focus);look.rotateY(Math.PI);
    if(immediate)camera.quaternion.copy(look.quaternion);else camera.quaternion.slerp(look.quaternion,1-Math.exp(-11*dt));
  }
  async function gate(){const {createAperture,createVeil}=await import('./portal.mjs');if(dead)return null;
    const c=chambers[initial.config.gallery.slugs.indexOf('doom')],at=c?c.position:new T.Vector3(7.1,1.42,-.03),eye=new T.Vector3(4.47,at.y+1.04,at.z+.77),centre=new T.Vector3(6.05,at.y+.60,at.z+.02),ring=createAperture({radius:camera.aspect<1?.40:.54,compact}),veil=createVeil();
    ring.root.position.copy(centre);ring.root.lookAt(eye);root.add(ring.root);riftUniform.at.value.set(at.x-.2,at.y+.3,at.z,0);const toward=eye.clone().sub(centre).normalize();
    for(const l of [hemi,sun,fill])home.has(l)||home.set(l,[l.intensity,l.color.clone()]);home.fog??=scene.fog.color.clone();home.env??=scene.environmentIntensity;home.sky??=sky.material.color?.clone();
    await Promise.all([veil.warmUp(renderer),renderer.compileAsync(scene,camera).catch(()=>{})]);if(dead){ring.dispose();veil.dispose();return null;}
    return {ring,veil,t:0,dive:0,gate:centre.clone().addScaledVector(toward,.16),beyond:centre.clone().addScaledVector(toward,-2)};}
  const ramp=(x,a,b)=>T.MathUtils.smootherstep(x,a,b),mood=new T.Color();
  // k: 0 workshop, 1 everything lit from the gate.
  function shade(k){for(const [l,[power,colour]] of home){l.intensity=power*(1-.90*k);l.color.copy(colour).lerp(emerald,k);}scene.fog.color.copy(home.fog).lerp(mood.setRGB(.004,.014,.010),k);if(home.sky&&sky.material.color)sky.material.color.copy(home.sky).multiplyScalar(1-.97*k);scene.environmentIntensity=(home.env||1)*(1-.72*k);}
  function tickRift(dt){const r=rift,u=r.veil.uniforms;r.t+=dt;riftUniform.time.value=elapsed;active();let build,open,power,wave;
    if(r.mode==='out'){const t=r.t;build=ramp(t,.55,2.0);open=ramp(t,1.75,2.75);power=.35+1.0*ramp(t,1.8,2.9);wave=t<1.05?0:14*Math.pow((t-1.05)/2.5,1.4);r.dive=ramp(t,2.75,4.0);shade(ramp(t,.5,3.0));
      const v=point.copy(r.ring.root.position).project(camera);u.centre.value.set(v.x*(1-r.dive),v.y*(1-r.dive));u.outer.value=t<3.05?-1:Math.pow(ramp(t,3.05,4.05),1.4)*1.8;if(t>4.1&&!r.reached){r.reached=true;u.outer.value=2;r.done(true);}if(r.reached)u.outer.value=2;}
    else{const t=r.t;u.warm.value=1;u.outer.value=2;u.centre.value.set(0,0);u.inner.value=1.8*ramp(t,.15,1.6);build=1-ramp(t,1.5,2.7);open=1-ramp(t,1.0,1.9);power=1.2*(1-ramp(t,.9,1.9));wave=9*(1-ramp(t,.5,2.5));r.dive=.35*(1-ramp(t,.1,1.9));shade(1-ramp(t,.5,2.6));if(t>2.8){shade(0);riftUniform.at.value.w=0;r.ring.dispose();r.ring.root.removeFromParent();r.veil.dispose();rift=null;r.done?.(true);return;}}
    riftUniform.at.value.w=wave;r.ring.set(build,open,power);}
  const armClips=['PICK_UP','ROTATE_COMPONENT','PRECISION_INSPECTION','ASSEMBLY','RELEASE','RETURN_HOME'];
  function render(now){
    if(dead||paused||document.hidden)return;
    // After eight idle seconds with the camera and exhibits at rest, draw at about 20 fps.
    const settled=p===goal&&Math.abs(inspect-(explode?1:0))<.001&&armRun<0&&jarvisState!=='SPEAKING'&&jarvisState!=='THINKING',idle=settled&&now-lastActive>8000;
    if(idle&&now-lastDraw<48){frame=requestAnimationFrame(render);return;}
    lastDraw=now;if(rift?.reached){draw();frames++;frame=requestAnimationFrame(render);return;}
    const dt=Math.min(.12,Math.max(.001,(now-(prev||now-16))/1000));prev=now;
    elapsed+=still?0:dt;if(rift)tickRift(Math.min(dt,.05));
    p=still?goal:T.MathUtils.damp(p,goal,9,dt);
    if(Math.abs(goal-p)<.00004)p=goal;
    const open=clamp(.32+p/.055,0,1);
    doors.forEach((o,i)=>o.position.x=(i?1:-1)*(1.064+2.14*open));
    sky.position.copy(camera.position);
    const dist=(at)=>camera.position.distanceToSquared(at);
    for(const {obj,near,far,k,id} of groups){
      near.visible=(k===station && (k!==4||id===selected))||(k!==4 && dist(obj.position)<9);
      far.visible=!near.visible;
    }
    inspect=T.MathUtils.damp(inspect,explode?1:0,4,dt);
    vis=T.MathUtils.damp(vis,visor?1:(station===1?initial.config.helmet.rest:0),visor?2.6:3.4,dt);
    players.helmet?.pose('FACEPLATE_OPEN',vis);
    if(players.optic)players.optic.emissiveIntensity=T.MathUtils.damp(players.optic.emissiveIntensity,station===1?initial.config.helmet.glow*(1-.85*Math.min(1,vis*2.2)):.14,4,dt);
    if(players.heart&&Math.abs(p-.32)<.19)players.heart.pose(inspect>.003?'EXPLODE':p<.30?'ACTIVATE':'IDLE',inspect>.003?inspect:p<.30?clamp((p-.245)/.04,0,1):(elapsed*.12)%1);
    // The engine core breathes slowly; everything else on it stays still.
    if(players.core)for(const [m,v] of players.core)m.emissiveIntensity=v*(.86+.14*Math.sin(elapsed*1.7));
    canvas.dataset.panel=String(panels.update(station===1&&vis>.5?-1:station,p,dt,still));
    if(players.arm&&station===3){let step=armRun>=0?(elapsed-armRun)/2.15:clamp((p-.40)/.15,0,.999)*6;
      if(step>=6){armRun=-1;step=5.999;}players.arm.pose(armClips[Math.floor(step)],step%1);}
    if(station===4)chamberPlayers.forEach((a,i)=>a.pose('CHAMBER_OPEN',i===selected?1:0));
    jarvis?.update(still?0:dt,jarvisState==='SPEAKING'?.48+.35*Math.sin(elapsed*6):.05);
    moveCamera(dt,still||!frames);
    const pin=stagePoints[station];
    const lit=pin&&station!==7?point.fromArray(station===4&&chambers[selected]?chambers[selected].position.toArray():pin):null;
    // The window light has no shadow, so it is held back where it would glance off clear coat from behind.
    sun.intensity=T.MathUtils.damp(sun.intensity,station===1?.3:station===2?.9:1.8,4,dt);
    key.intensity=T.MathUtils.damp(key.intensity,lit?(station===4?11:station===5?5:station===8?6:station===1?2.6:12):0,4,dt);
    if(lit){const k=frames?1-Math.exp(-5*dt):1;key.target.position.lerp(lit,k);offset.set(camera.position.x-lit.x,0,camera.position.z-lit.z).normalize();
      offset.set(lit.x+offset.x*.75-offset.z*.95,Math.min(3.35,lit.y+1.75),lit.z+offset.z*.75+offset.x*.95);key.position.lerp(offset,k);}
    if(pin){point.fromArray(pin);if(station===4&&chambers[selected])point.copy(chambers[selected].position).y+=.52;
      point.project(camera);callbacks.pin((point.x+1)/2,(1-point.y)/2,point.z<1&&point.z>0);}
    else callbacks.pin(0,0,false);
    draw();frames++;sampled++;began||=now;
    if(sampled>=24||(sampled>=3&&now-startSample>1500)){
      // Measured over 24 drawn frames, or 1.5 s on a device too slow to draw that many: drop resolution after two samples under ~30 fps, restore it after three above ~55 fps.
      const fps=sampled*1000/Math.max(1,now-startSample);
      // Skip samples while models stream or shaders compile; those stalls say nothing about steady rendering cost.
      if(!idle&&!still&&!pending&&now-loadedAt>1500&&(frames>96||now-began>6000)){
        if(fps<30){good=0;if(++bad>=2&&fx){fx=false;bad=0;}else if(bad>=2&&dpr>minDpr){dpr=Math.max(minDpr,+(dpr-.15).toFixed(2));bad=0;resize();}}
        else if(fps>55){bad=0;if(++good>=3&&dpr>=maxDpr&&composer&&!fx&&!fxTried){fx=fxTried=true;good=0;}else if(good>=3&&dpr<maxDpr){dpr=Math.min(maxDpr,+(dpr+.1).toFixed(2));good=0;resize();}}
        else good=bad=0;
      }
      startSample=now;sampled=0;canvas.dataset.dpr=String(dpr);canvas.dataset.effects=String(Boolean(composer&&fx));
      Object.assign(canvas.dataset,{frames:String(frames),progress:p.toFixed(4),camera:camera.position.toArray().map(v=>v.toFixed(3)).join(','),calls:String(renderer.info.render.calls),triangles:String(renderer.info.render.triangles),assets:[...exhibitsLoaded].sort().join(','),geometries:String(renderer.info.memory.geometries),textures:String(renderer.info.memory.textures)});
    }
    frame=requestAnimationFrame(render);
  }
  let startSample=performance.now(),sampled=0,began=0;
  // Metals reflect this workshop: capture the finished room once and use it as the environment map.
  let roomEnv=null;
  function captureRoom(){
    if(dead)return;const hidden=[];for(const g of groups){hidden.push([g.obj,g.obj.visible]);g.obj.visible=false;}
    const rt=new T.WebGLCubeRenderTarget(compact?128:256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cam=new T.CubeCamera(.1,80,rt);
    cam.position.set(-.6,1.75,-.4);const old=scene.environment,tm=renderer.toneMapping,skyAt=sky.position.clone();sky.position.copy(cam.position);renderer.toneMapping=T.NoToneMapping;cam.update(renderer,scene);renderer.toneMapping=tm;sky.position.copy(skyAt);
    const gen=new T.PMREMGenerator(renderer),next=gen.fromCubemap(rt.texture);gen.dispose();rt.dispose();hidden.forEach(([o,v])=>o.visible=v);
    scene.environment=next.texture;scene.environmentIntensity=initial.envIntensity??1.15;roomEnv?.dispose();roomEnv=next;if(old===env.texture)env.dispose();canvas.dataset.reflections='room';
  }
  const listeners=[];function listen(node,type,fn,options){node.addEventListener(type,fn,options);listeners.push(()=>node.removeEventListener(type,fn,options));}
  let down,drag=false;
  listen(canvas,'pointerdown',e=>{down=[e.clientX,e.clientY];drag=false;});
  listen(canvas,'pointermove',e=>{if(e.pointerType==='touch'&&!down)return;active();
    pointer.set(clamp(e.clientX/host.clientWidth*2-1,-1,1),clamp(1-e.clientY/host.clientHeight*2,-1,1));
    if(down&&Math.abs(e.clientX-down[0])>9){drag=true;pointer.x=clamp((e.clientX-down[0])*.032,-2.5,2.5);}});
  listen(canvas,'pointerleave',()=>{pointer.set(0,0);down=null;});
  listen(canvas,'pointercancel',()=>{pointer.set(0,0);down=null;});
  listen(canvas,'pointerup',e=>{if(down&&!drag&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<9){
    ray.setFromCamera(new T.Vector2(2*e.clientX/host.clientWidth-1,1-2*e.clientY/host.clientHeight),camera);
    const hit=ray.intersectObjects(meshes,false).find(h=>h.object.userData.station===station&&h.distance<9);
    if(hit)callbacks.inspect(station,hit.object.userData.project);}
    down=null;});
  function wake(){cancelAnimationFrame(frame);prev=0;startSample=performance.now();sampled=0;if(!dead&&!paused&&!document.hidden)frame=requestAnimationFrame(render);}
  listen(document,'visibilitychange',wake);
  // The app rebuilds the world on restoration; GPU-side render targets such as the PMREM environment do not survive a loss.
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();paused=true;wake();callbacks.contextLost();});
  listen(canvas,'webglcontextrestored',()=>{if(!dead)callbacks.contextRestored();});
  function dispose(){dead=true;cancelAnimationFrame(frame);rift?.ring.dispose();rift?.veil.dispose();size.disconnect();listeners.forEach(fn=>fn());jarvis?.dispose();
    [...Object.values(players),...chamberPlayers].forEach(a=>a?.dispose?.());concrete.dispose();panels.dispose();const geo=new Set(),mats=new Set(),textures=new Set(ownedTextures);
    scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
    geo.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());textures.forEach(x=>x.dispose());env.dispose();roomEnv?.dispose();composer?.dispose();ao?.dispose?.();key.shadow.map?.dispose();draco.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
  // Close-range concrete: the baked albedo is low resolution, so its broad tone is kept and fine grain comes from a tiling map in world space.
  // Dim areas of the bake are noisy. Average nearby texels of similar brightness only, so shadow edges hold and unrelated charts never mix.
  const smoothBake=`{vec2 px=1./vec2(textureSize(lightMap,0));vec3 sum=bakedRoom;float n=1.,l0=log(dot(bakedRoom,vec3(.333))+.02);
    for(int i=0;i<${compact?8:20};i++){float a=float(i)*2.39996,q=${compact?'1.5+float(i)*.6':'1.2+float(i)*.36'};vec3 t=texture2D(lightMap,vLightMapUv+vec2(cos(a),sin(a))*q*px).rgb;float d=(log(dot(t,vec3(.333))+.02)-l0)/.75,w=exp(-d*d);sum+=t*w;n+=w;}bakedRoom=sum/n;}`;
  const concrete=new T.TextureLoader().load('/media/concrete-detail.webp',undefined,undefined,()=>{});concrete.wrapS=concrete.wrapT=T.RepeatWrapping;concrete.anisotropy=compact?2:8;
  try {
    async function attachRoom(url){const gltf=await get(url.includes('exterior.glb')?url:url.replace('/modules/','/lit/'));if(!dead){
      gltf.scene.traverse(o=>{
        const m=o.material;
        if(m?.name.includes('distant ridge layer')){o.visible=false;return;}
        if(url.includes('exterior')&&m?.name.includes('basalt')&&o.geometry?.index){const geo=o.geometry,i=geo.index,pos=geo.getAttribute('position'),keep=[];for(let j=0;j<i.count;j+=3){const a=i.getX(j),b=i.getX(j+1),c=i.getX(j+2);if(Math.min(pos.getZ(a),pos.getZ(b),pos.getZ(c))>-20)keep.push(a,b,c);}geo.setIndex(keep);}
        if(!m?.emissiveMap||m.emissiveMap.channel!==1)return;
        m.lightMap=m.emissiveMap;m.emissiveMap=null;m.emissive.set(0);
        const grain=/Concrete/.test(m.name)&&m.map;
        m.customProgramCacheKey=()=>'room-'+Boolean(grain);
        m.onBeforeCompile=shader=>{shader.uniforms.riftAt=riftUniform.at;shader.uniforms.riftTime=riftUniform.time;
          shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRift;').replace('#include <project_vertex>','#include <project_vertex>\nvRift=(modelMatrix*vec4(transformed,1.)).xyz;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRift;uniform vec4 riftAt;uniform float riftTime;\n'+riftShader);
          if(grain){shader.uniforms.grainMap={value:concrete};
            shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGrain;').replace('#include <project_vertex>','#include <project_vertex>\nvGrain=(modelMatrix*vec4(transformed,1.)).xyz;');
            shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D grainMap;varying vec3 vGrain;')
              .replace('#include <map_fragment>','diffuseColor*=textureLod(map,vMapUv,7.);vec3 gw=pow(abs(normalize(cross(dFdx(vGrain),dFdy(vGrain)))),vec3(6.));gw/=gw.x+gw.y+gw.z;vec3 gp=vGrain*.55;vec3 gd=texture2D(grainMap,gp.zy).rgb*gw.x+texture2D(grainMap,gp.xz).rgb*gw.y+texture2D(grainMap,gp.xy).rgb*gw.z;diffuseColor.rgb*=pow(gd/.735,vec3(2.0));');}
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
            'vec3 bakedRoom=texture2D(lightMap,vLightMapUv).rgb;'+(grain?smoothBake:'')+' outgoingLight=diffuseColor.rgb*(0.034+1.52*bakedRoom)*(1.0-metalnessFactor)+(reflectedLight.directSpecular+reflectedLight.indirectSpecular)*(.33+.67*max(bakedRoom.r,bakedRoom.b))+totalEmissiveRadiance;if(riftAt.w>.01)outgoingLight=breach(outgoingLight,bakedRoom,vRift);\n#include <opaque_fragment>');
        };m.needsUpdate=true;
      });root.add(gltf.scene);}}
    const important=new Set([0,1,4,...(station===1?[2]:station===2||station===4?[5]:station===3?[6]:station===5?[3]:[])]);
    // Only the architectural shell is essential. Any other section can fail without stopping the tour.
    const shell=await Promise.allSettled([...important].map(i=>attachRoom(roomFiles[i]).catch(e=>{if(i===0)throw e;callbacks.assetError(-1);})));
    if(shell.some(r=>r.status==='rejected'))throw Error('Workshop shell unavailable');
    Promise.allSettled(roomFiles.filter((_,i)=>!important.has(i)).map(url=>attachRoom(url).catch(()=>{if(!dead)callbacks.assetError(-1);}))).then(()=>{if(!dead&&!renderer.getContext().isContextLost())captureRoom();});
    await Promise.all([1,2,3,4,6].filter(k=>k===station||k===station+1).map(k=>{preload(k);return jobs.get(k);}));
    if(initial.arrive){preload(4);await jobs.get(4);if(!dead){const r=await gate();if(r){Object.assign(r,{mode:'in',t:-.05});r.veil.uniforms.warm.value=1;r.veil.uniforms.outer.value=2;rift=r;}}}
    progress(p,station,selected);moveCamera(.016,true);render(performance.now());
  }catch(err){dispose();throw err;}
  return {progress,dispose,
    // Opens the way to the fortress. Resolves once the tunnel covers the view; it keeps drawing until this world is disposed.
    async breach(){if(rift)return false;preload(4);await jobs.get(4);const r=await gate();if(!r)return false;return new Promise(done=>{Object.assign(r,{mode:'out',done});r.t=0;prev=0;rift=r;});},get rift(){return rift?.mode||null;},ear(){camera.getWorldDirection(point);return {at:camera.position.toArray(),forward:point.toArray()};},setStill(v){still=v;},pause(v){paused=v;wake();},setJarvis(v){jarvisState=v;active();jarvis?.setState(v);if(v!=='DORMANT')preload(6);},
    experiment(v){experiment=v;active();const old=charts.map;charts.map=chart(null);old.dispose();ownedTextures.delete(old);},
    toggleVisor(){visor=!visor;active();return visor;},toggleExplosion(){explode=!explode;active();return explode;},cycle(){armRun=elapsed;active();}};
}
