import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createAssistantController } from '../assets/models/intelligence-assistant/assistant-controller.mjs';
import { exhibits, drawerModel, roomFiles } from './design.mjs';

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
 [.829,[5.03,1.70,-3.82],[5.94,1.66,-5.7]],[.851,[3.66,1.93,-1.69],[1.82,1.64,.45]],
 [.885,[2.77,1.77,-.90],[1.82,1.58,.48]],[.926,[2.98,1.67,-.57],[1.82,1.58,.48]],
 [.951,[3.03,2.19,2.46],[-1.2,1.47,-2.5]],[1,[1.07,2.78,6.49],[-1.23,1.55,-3.56]]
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
export function instrumentTexture(index, label, experiment='h5') {
  return inkTexture((g,w,h)=>{
    const gold='#dec48c',paper='#f0eadb',red='#ac6257';
    g.fillStyle='#18201f';g.fillRect(0,0,w,h);
    g.strokeStyle='#40504c';g.lineWidth=1;
    for(let x=32;x<w;x+=40){g.beginPath();g.moveTo(x,30);g.lineTo(x,h-24);g.stroke();}
    for(let y=40;y<h;y+=40){g.beginPath();g.moveTo(20,y);g.lineTo(w-20,y);g.stroke();}
    g.fillStyle=paper;g.font='500 30px sans-serif';g.fillText(label,30,47);
    g.font='18px monospace';g.fillStyle=gold;
    if(index===2||index===3||index===8){
      if(index===3||experiment==='white'){
        g.fillText('EXPECTED SCORE  /  95% INTERVAL',30,98);
        const pos=v=>70+(v-50)*310;
        g.fillStyle=gold;g.fillRect(pos(51.653),174,pos(51.899)-pos(51.653),10);
        g.fillStyle=paper;g.beginPath();g.arc(pos(51.776),179,10,0,Math.PI*2);g.fill();
        g.fillText('50%',60,252);g.fillText('51.776%',pos(51.776)-50,223);g.fillText('52%',665,252);
      }else{
        const values=experiment==='h20'?[.46345,.45104,.47510]:[.19481,.18772,.18710];
        ['AR(2)','Binary LIF','Hybrid LIF'].forEach((name,i)=>{
          const y=97+i*65;g.fillStyle=paper;g.fillText(name,30,y);
          g.fillStyle=i===1?gold:'#798a83';g.fillRect(158,y-16,values[i]/(experiment==='h20'?.52:.22)*410,14);
          g.fillStyle=paper;g.fillText(values[i].toFixed(5),594,y);
        });g.fillText('Historical EUR/ALL · MAE (ALL)',30,295);
      }
    }else{
      // Project emblems are editorial diagrams, independent of application imagery.
      const motifs=['furrows','branches','','','contours','links','signal','documents'];
      g.strokeStyle=gold;g.lineWidth=3;
      for(let i=0;i<9;i++){
        g.beginPath();
        for(let j=0;j<=80;j++){const t=j/80,x=92+570*t;
          let y;
          switch(motifs[index]){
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
  let dpr=Math.min(devicePixelRatio,compact?1.35:1.55),dead=false,paused=false,frame=0,prev=0,frames=0;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;
  const reflectionRoom=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(reflectionRoom,.045);
  scene.environment=env.texture;scene.environmentIntensity=.63;pmrem.dispose();reflectionRoom.dispose();
  scene.background=new T.Color(0xb9a991);scene.fog=new T.FogExp2(0x887967,.023);
  const hemi=new T.HemisphereLight(0xf9edcf,0x544145,.91);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffdfbb,1.8);sun.position.set(-7,8,-9);scene.add(sun);
  const fill=new T.DirectionalLight(0xd8deec,1.04);fill.position.set(5,4,8);scene.add(fill);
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
  const groups=[],players={},doors=[],chambers=[],chamberPlayers=[],meshes=[],focus=new T.Vector3(),pos=new T.Vector3(),look=new T.Object3D(),point=new T.Vector3();
  const pointer=new T.Vector2(),hover=new T.Vector2(),ray=new T.Raycaster();
  const geometry=new T.BoxGeometry(1,1,1),round=new T.CylinderGeometry(1,1,1,64);
  const surface=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const graphite=surface(0x393a3a,.73,.33),bronze=surface(0xae8b59,.79,.32),burgundy=surface(0x662e37,.7,.28);
  const line=new T.MeshBasicMaterial({color:0xf7d997});
  const root=new T.Group();scene.add(root);
  function box(parent,name,at,scale,mat,geo=geometry){const o=new T.Mesh(geo,mat);o.name=name;o.position.fromArray(at);o.scale.fromArray(scale);parent.add(o);return o;}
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
  for(const [x,z,w,h] of [[1.82,.48,1.65,1.65],[-2.4,1.56,5.9,2.4],[.51,-5.62,4.8,3.9],[-5.8,-3.5,4.2,4.5],[7.12,.68,2.9,3.8],[7.12,4.22,2.9,3.8]]){
    const o=new T.Mesh(new T.PlaneGeometry(w,h),shadowMaterial);o.position.set(x,.019,z);o.rotation.x=-Math.PI/2;root.add(o);
  }
  const stagePoints=[null,[-3.42,1.55,1.56],[.51,1.47,-5.63],[-5.65,2.0,-3.47],[7.10,1.4,.68],[6.06,1.67,-5.65],[1.82,1.58,.48],null];
  function mark(o,k,id){o.traverse(n=>{if(n.isMesh){n.userData.station=k;n.userData.project=id;meshes.push(n);}});}
  function get(url){if(!cache.has(url))cache.set(url,loader.loadAsync(url).catch(e=>{cache.delete(url);throw e;}));return cache.get(url);}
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
  const galleryNames=JSON.parse(document.querySelector('#project-list').textContent);
  function chart(index){const tex=instrumentTexture(index,index===8?(experiment==='white'?'White Lies':'TEI-SNN / EUR–ALL'):galleryNames[index],experiment);ownedTextures.add(tex);return tex;}
  const charts=new T.MeshBasicMaterial({map:chart(8),toneMapped:false});
  box(root,'Research / terminal case',[6.06,1.65,-5.78],[1.01,.55,.10],graphite);
  const screen=new T.Mesh(new T.PlaneGeometry(.96,.494),charts);screen.position.set(6.06,1.65,-5.72);root.add(screen);mark(screen,5);
  async function exhibit(k){
    if(k===1){const g=await instance('/assets/models/mechanical-helmet/vesper'+(compact?'-mobile':'')+'.glb','Vesper optical rig',[-3.42,1.322,1.56],1.88,[0,.33,0],k);if(!g)return;
      players.helmet=player(g);g.scene.traverse(n=>{if(n.material?.name.includes('phosphor'))players.optic=n.material;});}
    if(k===2){const g=await instance(modelUrl(0),'Aurel cradle',[.51,1.31,-5.63],.485,[.349,0,0],k);if(g)players.heart=player(g);}
    if(k===3){const g=await instance(modelUrl(1),'Kestrel cell',[-6.35,.222,-3.47],1.03,[0,.15,0],k);if(g)players.arm=player(g);}
    if(k===4){
      const gltf=await get(exhibits[2].mobile);if(dead)return;
      for(let i=0;i<8;i++){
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
  function preload(k){
    if(![1,2,3,4,6].includes(k)||jobs.has(k))return;
    jobs.set(k,exhibit(k).catch(()=>{jobs.delete(k);if(!dead)callbacks.error('An exhibit could not load. Select Retry 3D to reload.');}));
  }
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=w<h?64:48;camera.setViewOffset(w,h,w<h?0:-w*.12,w<h?h*.14:-h*.035,w,h);camera.updateProjectionMatrix();}
  const size=new ResizeObserver(resize);size.observe(host);resize();
  function progress(value,k,projectIndex){goal=value;station=k;selected=projectIndex;preload(k);if(k<6)preload(k+1);if(k>1)preload(k-1);if(k===7)[1,2,3,4,6].forEach(preload);}
  function moveCamera(dt,immediate=false){
    const rail=railTime(p);camRail.getPoint(rail,pos);aimRail.getPoint(rail,focus);
    if(p>=.55&&p<=.745&&chambers.length){const weight=Math.min(1,(p-.55)/.012,(.745-p)/.012);const f=clamp((p-.55)/.025-.5,0,7),i=Math.floor(f),o=chambers[i],next=chambers[Math.min(7,i+1)],u=T.MathUtils.smootherstep(f-i,0,1);
      const y=T.MathUtils.lerp(o.position.y,next.position.y,u),z=T.MathUtils.lerp(o.position.z,next.position.z,u);
      point.set(7.1,y+.53,z);focus.lerp(point,weight);
      point.set(4.47,y+1.04,z+.77);pos.lerp(point,weight);}
    if(!still){hover.lerp(pointer,1-Math.exp(-6*dt));pos.x+=hover.x*.072;pos.y+=hover.y*.046;}
    camera.position.copy(pos);look.position.copy(pos);look.lookAt(focus);look.rotateY(Math.PI);
    if(immediate)camera.quaternion.copy(look.quaternion);else camera.quaternion.slerp(look.quaternion,1-Math.exp(-11*dt));
  }
  const armClips=['PICK_UP','ROTATE_COMPONENT','PRECISION_INSPECTION','ASSEMBLY','RELEASE','RETURN_HOME'];
  function render(now){
    if(dead||paused||document.hidden)return;
    const dt=Math.min(.12,Math.max(.001,(now-(prev||now-16))/1000));prev=now;
    elapsed+=still?0:dt;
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
    vis=T.MathUtils.damp(vis,visor?1:(station===1?.13:0),5,dt);
    players.helmet?.pose('FACEPLATE_OPEN',vis);
    if(players.optic)players.optic.emissiveIntensity=T.MathUtils.damp(players.optic.emissiveIntensity,station===1?3.3:.14,4,dt);
    if(players.heart&&Math.abs(p-.32)<.19)players.heart.pose(inspect>.003?'EXPLODE':p<.30?'ACTIVATE':'IDLE',inspect>.003?inspect:p<.30?clamp((p-.245)/.04,0,1):(elapsed*.12)%1);
    if(players.arm&&station===3){let step=armRun>=0?(elapsed-armRun)/2.15:clamp((p-.40)/.15,0,.999)*6;
      if(step>=6){armRun=-1;step=5.999;}players.arm.pose(armClips[Math.floor(step)],step%1);}
    if(station===4)chamberPlayers.forEach((a,i)=>a.pose('CHAMBER_OPEN',i===selected?1:0));
    jarvis?.update(still?0:dt,jarvisState==='SPEAKING'?.48+.35*Math.sin(elapsed*6):.05);
    moveCamera(dt,still||!frames);
    const pin=stagePoints[station];
    if(pin){point.fromArray(pin);if(station===4&&chambers[selected])point.copy(chambers[selected].position).y+=.52;
      point.project(camera);callbacks.pin((point.x+1)/2,(1-point.y)/2,point.z<1&&point.z>0);}
    else callbacks.pin(0,0,false);
    renderer.render(scene,camera);frames++;
    if(frames%24===0){
      if(!still&&now-startSample>1450&&dpr>.82){dpr=Math.max(.80,dpr-.18);resize();}startSample=now;
      Object.assign(canvas.dataset,{frames:String(frames),progress:p.toFixed(4),camera:camera.position.toArray().map(v=>v.toFixed(3)).join(','),calls:String(renderer.info.render.calls),triangles:String(renderer.info.render.triangles),assets:[...exhibitsLoaded].sort().join(','),geometries:String(renderer.info.memory.geometries),textures:String(renderer.info.memory.textures)});
    }
    frame=requestAnimationFrame(render);
  }
  let startSample=performance.now();
  const listeners=[];function listen(node,type,fn,options){node.addEventListener(type,fn,options);listeners.push(()=>node.removeEventListener(type,fn,options));}
  let down,drag=false;
  listen(canvas,'pointerdown',e=>{down=[e.clientX,e.clientY];drag=false;});
  listen(canvas,'pointermove',e=>{if(e.pointerType==='touch'&&!down)return;
    pointer.set(clamp(e.clientX/host.clientWidth*2-1,-1,1),clamp(1-e.clientY/host.clientHeight*2,-1,1));
    if(down&&Math.abs(e.clientX-down[0])>9){drag=true;pointer.x=clamp((e.clientX-down[0])*.032,-2.5,2.5);}});
  listen(canvas,'pointerleave',()=>{pointer.set(0,0);down=null;});
  listen(canvas,'pointercancel',()=>{pointer.set(0,0);down=null;});
  listen(canvas,'pointerup',e=>{if(down&&!drag&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<9){
    ray.setFromCamera(new T.Vector2(2*e.clientX/host.clientWidth-1,1-2*e.clientY/host.clientHeight),camera);
    const hit=ray.intersectObjects(meshes,false).find(h=>h.object.userData.station===station&&h.distance<9);
    if(hit)callbacks.inspect(station,hit.object.userData.project);}
    down=null;});
  function wake(){cancelAnimationFrame(frame);prev=0;startSample=performance.now();if(!dead&&!paused&&!document.hidden)frame=requestAnimationFrame(render);}
  listen(document,'visibilitychange',wake);
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();paused=true;wake();callbacks.error('The graphics context was interrupted.');});
  function dispose(){dead=true;cancelAnimationFrame(frame);size.disconnect();listeners.forEach(fn=>fn());jarvis?.dispose();
    [...Object.values(players),...chamberPlayers].forEach(a=>a?.dispose?.());const geo=new Set(),mats=new Set(),textures=new Set(ownedTextures);
    scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
    geo.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());textures.forEach(x=>x.dispose());env.dispose();draco.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
  try {
    async function attachRoom(url){const gltf=await get(url.includes('exterior.glb')?url:url.replace('/modules/','/lit/'));if(!dead){
      gltf.scene.traverse(o=>{
        const m=o.material;
        if(m?.name.includes('distant ridge layer')){o.visible=false;return;}
        if(url.includes('exterior')&&m?.name.includes('basalt')&&o.geometry?.index){const geo=o.geometry,i=geo.index,pos=geo.getAttribute('position'),keep=[];for(let j=0;j<i.count;j+=3){const a=i.getX(j),b=i.getX(j+1),c=i.getX(j+2);if(Math.min(pos.getZ(a),pos.getZ(b),pos.getZ(c))>-20)keep.push(a,b,c);}geo.setIndex(keep);}
        if(!m?.emissiveMap||m.emissiveMap.channel!==1)return;
        m.lightMap=m.emissiveMap;m.emissiveMap=null;m.emissive.set(0);
        m.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
            'vec3 bakedRoom=texture2D(lightMap,vLightMapUv).rgb; outgoingLight=diffuseColor.rgb*(0.034+1.52*bakedRoom)*(1.0-metalnessFactor)+(reflectedLight.directSpecular+reflectedLight.indirectSpecular)*(.33+.67*max(bakedRoom.r,bakedRoom.b))+totalEmissiveRadiance;\n#include <opaque_fragment>');
        };m.needsUpdate=true;
      });root.add(gltf.scene);}}
    const important=new Set([0,1,4,...(station===1?[2]:station===2||station===4?[5]:station===3?[6]:station===5?[3]:[])]);
    await Promise.all([...important].map(i=>attachRoom(roomFiles[i])));
    Promise.all(roomFiles.filter((_,i)=>!important.has(i)).map(attachRoom)).catch(()=>{if(!dead)callbacks.error('A workshop section could not load.');});
    await Promise.all([1,2,3,4,6].filter(k=>k===station||k===station+1).map(k=>{preload(k);return jobs.get(k);}));
    progress(p,station,selected);moveCamera(.016,true);render(performance.now());
  }catch(err){dispose();throw err;}
  return {progress,dispose,setStill(v){still=v;},pause(v){paused=v;wake();},setJarvis(v){jarvisState=v;jarvis?.setState(v);if(v!=='DORMANT')preload(6);},
    experiment(v){experiment=v;const old=charts.map;charts.map=chart(8);old.dispose();ownedTextures.delete(old);},
    toggleVisor(){visor=!visor;return visor;},toggleExplosion(){explode=!explode;return explode;},cycle(){armRun=elapsed;}};
}
