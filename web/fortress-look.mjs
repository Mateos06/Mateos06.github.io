import * as T from 'three';
// Surfaces for both universes; the fortress is the default theme. Diffuse light is baked in Cycles; the shaders below recover relief, sheen and reflections from it.
const V=(...a)=>new T.Vector3(...a),rgb=(r,g,b)=>new T.Color().setRGB(r,g,b);
const common={
  wall:{set:'wall',tint:[.33,.365,.385],rough:[1,0],bump:.95},stone:{set:'stone',tint:[.32,.345,.36],rough:[.9,.05],bump:1.1},web:{set:'stone',tint:[.28,.29,.295],rough:[1,.05],bump:.9},
  floor:{set:'floor',tint:[.20,.215,.215],rough:[.55,.05],bump:.8,mirror:true},
  steel:{set:'metal',tint:[1.05,1.08,1.08],rough:[.6,.12],metal:1},gunmetal:{set:'metal',tint:[.42,.45,.46],rough:[.6,.14],metal:1},iron:{set:'metal',tint:[.22,.23,.235],rough:[.7,.18],metal:1},gold:{set:'metal',tint:[1.62,1.10,.47],rough:[.5,.14],metal:1},
  velvet:{set:'cloth',plain:true,tint:[.0026,.030,.015],rough:[1,.1],sheen:2.6,bump:.8},wood:{set:'metal',tint:[.11,.068,.043],rough:[.6,.25],bump:.5},
  leather:{tint:[.050,.027,.016],rough:.58},bookdark:{tint:[.017,.020,.020],rough:.6},bookred:{tint:[.075,.017,.014],rough:.58},dark:{tint:[.004,.005,.005],rough:.35},rubber:{tint:[.012,.013,.013],rough:.55},
  ivory:{tint:[.60,.52,.38],inRoom:[.30,.26,.185],cap:1.1,rough:.40},ebony:{tint:[.018,.016,.014],rough:.24},copper:{tint:[.66,.31,.16],rough:.30,metal:1},enamel:{tint:[.003,.046,.024],rough:.16},bark:{set:'stone',tint:[.20,.115,.065],rough:[1,.1],bump:1},leaf:{tint:[.050,.165,.042],rough:.5,double:true},soil:{tint:[.030,.019,.012],rough:.95},stem:{tint:[.10,.17,.05],rough:.55},
  greenglass:{tint:[.02,.30,.16],rough:.06,glow:[.012,.16,.08]},rose:{tint:[.42,.06,.13],rough:.3},pageL:{tint:[.62,.56,.45],rough:.8},pageR:{tint:[.62,.56,.45],rough:.8},steel_flat:{set:'metal',tint:[1.05,1.08,1.08],rough:[.6,.12],metal:1,flat:true},
};
// Exhibits are polished. The worn plate texture belongs to architecture.
const jewel={steel:{tint:[.52,.53,.52],rough:.36,metal:1},steel_flat:{tint:[.50,.51,.50],rough:.38,metal:1,flat:true},gold:{tint:[.80,.54,.21],rough:.33,metal:1},gunmetal:{tint:[.17,.19,.195],rough:.40,metal:1},iron:{tint:[.075,.080,.080],rough:.42,metal:1}};
const lights={
  glass:{code:`vec3 n=abs(vN);vec2 p=n.x>.5?vW.zy:vW.xy;vec2 d=vec2(p.x+p.y,p.x-p.y)*3.6,c=floor(d),f=fract(d);float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453),k=fract(h*57.31),lead=smoothstep(.0,.055,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    vec3 g=mix(vec3(.030,.40,.205),vec3(.085,.66,.40),h);g=mix(g,vec3(.02,.27,.23),step(.80,k));g=mix(g,vec3(.62,.46,.15),step(.972,k)*.8);float body=.62+.38*sin(p.x*2.1+sin(p.y*1.7)*1.4)*sin(p.y*1.3);c3=g*(.40+.75*h)*body*lead*GAIN;`,gain:1.55},
  conduit:{code:`float s=15.-vW.z+abs(vW.x)*1.0,w=fract(s*.16-time*.24);float pulse=smoothstep(.55,.98,w)*(1.-smoothstep(.98,1.,w));c3=vec3(.012,.23,.10)*(.38+3.0*pulse*wake);`},
  glasspipe:{code:`float w=fract(vW.y*.7+time*.35);c3=vec3(.03,.36,.17)*(.45+1.3*smoothstep(.5,1.,w)*wake);`},
  led:{code:`float h=fract(sin(dot(floor(vW*23.),vec3(12.98,78.23,37.71)))*43758.5453);c3=vec3(.12,1.5,.70)*(.35+.65*step(.35,fract(time*(.25+h*.8)+h)));`},
  ledgold:{code:`float h=fract(sin(dot(floor(vW*23.),vec3(12.98,78.23,37.71)))*43758.5453);c3=vec3(1.7,.90,.26)*(.4+.6*step(.5,fract(time*(.2+h*.5)+h)));`},
  phosphor:{code:`c3=vec3(.12,1.9,.88);`},
  lamp:{code:`c3=vec3(3.4,1.85,.78)*(.92+.08*sin(time*3.1+vW.x*5.+vW.z*3.)*sin(time*7.7+vW.z));`},
  ember:{code:`vec2 p=vW.xz*26.;float h=fract(sin(dot(floor(p),vec2(127.1,311.7)))*43758.5);float q=.5+.5*sin(time*(.6+h*1.7)+h*40.);c3=mix(vec3(.10,.012,.003),vec3(3.0,.80,.13),q*q*h);`},
};
// One invalid pixel would spread through the bloom and black out the frame.
const guard=s=>{s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','if(!(dot(gl_FragColor,gl_FragColor)<1e8))gl_FragColor=vec4(0.,0.,0.,1.);\n#include <tonemapping_fragment>');};
const fortress={rooms:{nave:l=>Math.abs(l[0])<5.2&&l[1]<15.2,west:l=>l[0]<-5.5&&l[1]<12,east:l=>l[0]>5.5&&l[1]<12,crypt:l=>l[1]>16},skip:[11.5,12,6.2,4.9,4.6],grade:'baked=mix(vec3(bl),baked,.56)*vec3(.98,.99,1.05)*pow(clamp(bl/.34,.02,2.4),.62);',haze:[.006,.012,.010],thin:.00030,glass:0x9fd9bd,jewel:'relic'};
export function createLook({compact,plan,base,failed,theme=fortress}){
  const surfaces={...common,...theme.surfaces},glow={...lights,...theme.glow},{inRoom}={inRoom:theme.rooms};
  let blank=null;const textures=new Set(),materials=new Map(),jobs=[],users=new Map(),loader=new T.TextureLoader(),time={value:0},wake={value:0},fine=compact?'m/':'',dir=base+'tex/'+fine;
  function texture(url,{srgb=false,repeat=true}={}){let done;jobs.push(new Promise(r=>done=r));const t=loader.load(url,()=>done(),undefined,()=>{for(const [m,slot] of users.get(t)||[]){m[slot]=null;m.needsUpdate=true;}failed?.(url);done();});
    t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:8;textures.add(t);users.set(t,[]);return t;}
  const use=(m,slot,t)=>{m[slot]=t;users.get(t)?.push([m,slot]);};
  const sets=new Map(),set=n=>{if(!sets.has(n)){const d=theme.sets?.[n]?theme.sets[n]+'tex/'+fine:dir;sets.set(n,{map:texture(d+n+'-diff.webp',{srgb:true}),normalMap:texture(d+n+'-nor.webp'),roughnessMap:texture(d+n+'-arm.webp')});}return sets.get(n);};
  // Which baked lamps matter in a room; used only for the direction of light, never for its amount.
  const N=compact?5:12,high=new Set(theme.skip||[]);
  const lampSets=Object.fromEntries(Object.keys(inRoom).map(r=>{const rows=plan.lights.filter(l=>inRoom[r](l)&&!high.has(l[2])).sort((a,b)=>b[3]-a[3]).slice(0,N);const pos=Array.from({length:N},(_,i)=>rows[i]?new T.Vector4(rows[i][0],rows[i][2],-rows[i][1],rows[i][3]):new T.Vector4(0,-50,0,0));return [r,{value:pos}];}));
  const wave={value:new T.Vector4(0,-50,0,0)},reach={value:0},waveColour={value:rgb(...(theme.wave||[0,0,0]))},lightMaps={},mirror={map:{value:null},matrix:{value:new T.Matrix4()},on:{value:0}};
  const bakedLight=room=>lightMaps[room]??=texture(base+'light/'+(compact?'m/':'')+room+'.webp',{repeat:false});
  // Ask for a room's pictures before its model has arrived and named them.
  const warm=(room,...names)=>{bakedLight(room);names.forEach(set);};
  function relief(shader,{room,bump=1,sheen=0,rough,reflect,cap=0}){guard(shader);
    shader.uniforms.lamps=lampSets[room];if(theme.wave){shader.uniforms.wave=wave;shader.uniforms.reach=reach;shader.uniforms.waveColour=waveColour;}
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    if(reflect){shader.uniforms.mirrorMap=mirror.map;shader.uniforms.mirrorMatrix=mirror.matrix;shader.uniforms.mirrorOn=mirror.on;}
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;uniform vec4 lamps[${N}];${theme.wave?'uniform vec4 wave;uniform float reach;uniform vec3 waveColour;':''}${reflect?'uniform sampler2D mirrorMap;uniform mat4 mirrorMatrix;uniform float mirrorOn;':''}`);
    if(rough)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`vec3 arm=texture2D(roughnessMap,vRoughnessMapUv).rgb;float roughnessFactor=clamp(arm.g*${rough[0].toFixed(3)}+${rough[1].toFixed(3)},.05,1.);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 lm=texture2D(lightMap,vLightMapUv).rgb,baked=lm*lm*8.;${cap?`baked/=1.+baked*${cap.toFixed(2)};`:''}float bl=dot(baked,vec3(.30,.52,.18));${theme.grade}${theme.gain?.[room]?`baked*=${theme.gain[room].toFixed(3)};baked/=1.+baked*.55;`:''}${rough?'baked*=mix(1.,arm.r,.8);':''}
      vec3 ng=inverseTransformDirection(nonPerturbedNormal,viewMatrix),nd=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-vW),acc=ng*1e-4;
      for(int i=0;i<${N};i++){vec3 d=lamps[i].xyz-vW;float q=dot(d,d);d*=inversesqrt(q);acc+=d*lamps[i].w/(q+.8)*max(dot(ng,d)+.22,0.);}
      vec3 L=normalize(acc),H=normalize(L+eye);float flatLit=max(dot(ng,L),.0),nv=clamp(dot(nd,eye),0.,1.),shade=clamp(1.+(dot(nd,L)-dot(ng,L))*${bump.toFixed(2)}/max(flatLit,.42),.12,2.2);
      float a2=max(.012,pow(roughnessFactor,4.)),nh=max(dot(nd,H),0.),den=nh*nh*(a2-1.)+1.,lobe=min(a2/(3.14159*den*den),24.);vec3 f0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
      float open=clamp(dot(baked,vec3(.45)),0.,1.);
      vec3 lit=diffuseColor.rgb*(1.-metalnessFactor)*baked*shade*3.9+diffuseColor.rgb*metalnessFactor*baked*shade*2.1+f0*lobe*baked*max(dot(nd,L),0.)*1.9+reflectedLight.indirectSpecular*(.55+2.2*open);
      ${sheen?`lit+=diffuseColor.rgb*baked*pow(1.-nv,3.)*2.*${sheen.toFixed(2)};`:''}
      ${reflect?`if(mirrorOn>.5&&vW.y<.03&&ng.y>.8){vec4 rc=mirrorMatrix*vec4(vW,1.);vec2 ruv=rc.xy/rc.w+nd.xz*vec2(.045,.03);float far=clamp(distance(cameraPosition,vW)*.06,.15,1.);vec3 mr=vec3(0.);for(int i=0;i<7;i++){float k=float(i)/6.-.5;mr+=min(texture2D(mirrorMap,ruv+vec2(k*.006,k*.030)*roughnessFactor*2.4*far).rgb,vec3(4.));}mr/=7.;lit+=mr*(.05+.80*pow(1.-nv,4.2))*(1.-.45*roughnessFactor);}`:''}
      ${theme.wave?`if(wave.w>.001){vec3 wd=wave.xyz-vW;float wr=length(wd),front=(wr-reach)/(.5+reach*.10);lit+=(diffuseColor.rgb+.03)*waveColour*wave.w*(exp(-front*front)+.35*exp(-wr*.16))*(.35+.65*max(dot(nd,wd/wr),0.));}`:''}
      outgoingLight=lit+totalEmissiveRadiance;
      #include <opaque_fragment>`);
  }
  // room given: baked surface. No room: a moving object lit by the captured room and the few live lamps.
  function surface(name,room=null){
    const key=name+'|'+(room||'live');if(materials.has(key))return materials.get(key);
    const g=glow[name];if(g){const m=new T.ShaderMaterial({uniforms:{time,wake,fogColour:{value:rgb(...theme.haze)}},side:name==='glass'?T.DoubleSide:T.FrontSide,vertexShader:'varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:`varying vec3 vW,vN;uniform float time,wake;uniform vec3 fogColour;void main(){vec3 c3=vec3(0.);{${g.code.replace('GAIN',(g.gain||1).toFixed(2))}}float d=distance(cameraPosition,vW);c3=mix(fogColour,c3,exp(-d*d*${theme.thin}));gl_FragColor=vec4(c3,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});m.name=name;materials.set(key,m);return m;}
    if(name==='clear'){const m=new T.MeshStandardMaterial({color:theme.glass,roughness:.04,metalness:0,transparent:true,opacity:.10,depthWrite:false,envMapIntensity:theme.calm?.6:1.6});m.onBeforeCompile=s=>{if(theme.calm)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=vec3(0.);');s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);diffuseColor.a=clamp(.055+edge*'+(theme.calm?'.20':'.62')+'+dot(reflectedLight.indirectSpecular+reflectedLight.directSpecular,vec3(.5)),0.,.9);\n#include <opaque_fragment>');};m.name=name;materials.set(key,m);return m;}
    const d=room==='relic'&&(theme.jewel==='relic'?jewel[name]:{...jewel,...theme.jewel}[name])||surfaces[name]||surfaces.steel,m=new T.MeshStandardMaterial({color:rgb(...(room&&room!=='relic'&&d.inRoom||d.tint)),metalness:d.metal||0,roughness:Array.isArray(d.rough)?1:d.rough,flatShading:Boolean(d.flat),side:d.double?T.DoubleSide:T.FrontSide});m.name=name;
    if(d.glow)m.emissive=rgb(...d.glow);
    if(d.set){const t=set(d.set);if(!d.plain)use(m,'map',t.map);use(m,'normalMap',t.normalMap);use(m,'roughnessMap',t.roughnessMap);}
    if(room){m.envMap=blank;m.envMapIntensity=1;}const relic=room==='relic';if(relic)m.vertexColors=true;   // artifacts carry baked contact shading per vertex
    if(room&&!relic){use(m,'lightMap',bakedLight(room));m.lightMap.channel=1;const o={room,bump:d.bump,sheen:d.sheen,rough:d.set&&d.rough,reflect:d.mirror&&!compact,cap:d.cap};m.customProgramCacheKey=()=>'fort-'+[Boolean(d.set),d.bump||1,d.sheen||0,d.rough,Boolean(o.reflect),d.cap||0,theme.gain?.[room]||1,N].join();m.onBeforeCompile=s=>relief(s,o);}
    else if(d.set){const r=d.rough;m.customProgramCacheKey=()=>'fort-live-'+r+relic;m.onBeforeCompile=s=>{guard(s);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(texture2D(roughnessMap,vRoughnessMapUv).g*${r[0].toFixed(3)}+${r[1].toFixed(3)},.05,1.);`);};}
    else if(relic){m.customProgramCacheKey=()=>'fort-relic';m.onBeforeCompile=s=>{guard(s);   // hand-finished surface: cloudy polish, fine wear, no two highlights alike
      s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
      s.fragmentShader='varying vec3 vO;float hO(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float nO(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hO(i),hO(i+vec3(1,0,0)),f.x),mix(hO(i+vec3(0,1,0)),hO(i+vec3(1,1,0)),f.x),f.y),mix(mix(hO(i+vec3(0,0,1)),hO(i+vec3(1,0,1)),f.x),mix(hO(i+vec3(0,1,1)),hO(i+1.),f.x),f.y),f.z);}\n'+s.fragmentShader
        .replace('#include <roughnessmap_fragment>','float cloud=nO(vO*7.)*.6+nO(vO*21.)*.4,wear=nO(vO*vec3(150.,22.,150.));float roughnessFactor=clamp(roughness*(.72+.62*cloud)+.10*(wear-.5),.12,1.);diffuseColor.rgb*=.80+.28*cloud;')
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+.028*(vec3(nO(vO*62.),nO(vO*62.+31.),nO(vO*62.+67.))-.5));');};}
    materials.set(key,m);return m;
  }
  function figure(){
    const m=new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:1,envMapIntensity:1.15,side:T.DoubleSide}),orm=texture(dir+'figure-orm.webp',{repeat:false}),weave=set('cloth').normalMap;
    use(m,'map',texture(dir+'figure-albedo.webp',{srgb:true,repeat:false}));use(m,'normalMap',texture(dir+'figure-normal.webp',{repeat:false}));use(m,'roughnessMap',orm);use(m,'metalnessMap',orm);use(m,'aoMap',orm);m.aoMapIntensity=1;m.name='figure';
    m.onBeforeCompile=s=>{guard(s);s.uniforms.time=time;s.uniforms.weave={value:weave};
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 color;uniform float time;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sway=color.r*color.r;transformed.x+=sway*(.030*sin(time*.9+position.y*2.6+position.x*1.8)+.012*sin(time*2.1+position.y*5.));transformed.z-=sway*(.026+.030*sin(time*.72+position.x*4.2+position.y*1.4));');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D weave;')
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat cloth=1.-smoothstep(.25,.6,metalnessFactor);vec3 wv=texture2D(weave,vMapUv*34.).xyz*2.-1.;normal=normalize(normal+tbn[0]*wv.x*.42*cloth+tbn[1]*wv.y*.42*cloth);')
        .replace('#include <opaque_fragment>','float edge=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight+=diffuseColor.rgb*edge*cloth*(reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.002))*.35+vec3(.10,.22,.16));\n#include <opaque_fragment>');};
    materials.set('figure',m);return m;
  }
  return {warm,placeholder(t){blank=t;},time,wake,mirror,wave,reach,surface,figure,texture,rgb,V,ready:()=>Promise.all(jobs),setEnvironment(room,env,k=1){for(const [key,m] of materials)if(key.endsWith('|'+room)&&m.isMeshStandardMaterial){if(!m.envMap)m.needsUpdate=true;m.envMap=env;m.envMapIntensity=k;}},
    dispose(){materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
// Text is engraved at run time, so plates stay sharp and always match the content file.
export function engraver({own,compact}){
  return function ink(w,h,draw,{srgb=true}={}){const c=document.createElement('canvas'),k=compact?.6:1;c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.scale(k,k);draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=compact?2:8;own(t);t.userData={redraw(fn){g.clearRect(0,0,w,h);fn(g,w,h);t.needsUpdate=true;}};return t;};
}
