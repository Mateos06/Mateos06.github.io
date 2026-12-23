import * as T from 'three';
// Both worlds draw the same tunnel from the same clock, so one canvas can replace the other while it covers the screen.
const noise=`float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vnoise(p);p=p*2.03+17.;a*=.5;}return v;}`;
// A machined shaft: heavy steel segments rush past, each lit from the light at the far end, with current running deep in the joints.
export const tunnelGLSL=noise+`
vec3 tunnel(vec2 p,float t,float warm){
  float r=length(p)+.0008,a=atan(p.y,p.x),z=.42/r+t*1.35;a+=.10*sin(z*.35);
  float ring=floor(z),f=fract(z),turn=(hash(vec2(ring,3.))-.5)*1.4+t*.12*(mod(ring,2.)*2.-1.);
  float n=mod(ring,3.)<1.?10.:16.,s=(a/6.28318+.5)*n+turn*n*.2,seg=mod(floor(s),n),g=fract(s);
  // Distance to the nearest joint in wall units: along the ring, and along the shaft.
  float across=min(g,1.-g)*6.2831/n*2.2,along=min(f,1.-f)*1.15,gap=min(across,along);vec2 o=vec2(cos(a),sin(a));
  float h=hash(vec2(seg,ring)),h2=hash(vec2(ring,seg+9.)),depth=exp(-.055/r),near=smoothstep(.95,.12,r);
  float brushed=fbm(vec2(s*9.+seg*5.,z*46.)),stain=fbm(o*4.+vec2(z*2.6,ring*3.1));
  float fine=smoothstep(.16,.30,r),plate=mix(.72,1.,fine)*mix(1.,smoothstep(.030,.040,gap),fine),bevel=fine*plate*(1.-smoothstep(.040,.066,gap)),inset=fine*smoothstep(.105,.112,gap)*(1.-smoothstep(.118,.128,gap));
  vec3 e=mix(vec3(.05,.80,.36),vec3(1.,.55,.20),warm),light=mix(vec3(.40,1.,.64),vec3(1.,.78,.50),warm);
  // Light grazes the plates from the far end; the edge that faces it catches most.
  float faces=f>.5?1.:.22,graze=(.16+.84*h)*(.45+.75*brushed)*(.45+.8*stain);
  vec3 steel=mix(vec3(.050,.056,.054),vec3(.080,.074,.060),h2*.6);
  vec3 c=steel*graze*(.05+.95*near)*.62+steel*light*graze*pow(near,2.2)*1.15;
  c*=plate*(1.-.75*inset);c+=steel*light*bevel*(along<across?faces:.45)*(.6+2.6*near)*(.6+.6*h);
  vec2 rv=vec2((abs(g-.5)-.40)*6.2831/n*2.2,(abs(f-.5)-.40)*1.15);float rr=length(rv);c=mix(c,steel*(.35+1.5*near)*smoothstep(-.02,.02,rv.y*sign(f-.5)*-1.+.006),smoothstep(.024,.019,rr)*plate);c*=1.-.6*smoothstep(.034,.024,rr)*smoothstep(.019,.024,rr);
  // Current: a hot thread in the bottom of a dark joint, in moving surges.
  float surge=pow(fbm(vec2(a*2.2+ring*1.7,z*.8-t*2.6)),2.6)*4.2,px=fwidth(r),wa=max(.0105,px*2.4/r),wz=max(.0105,px*.55/(r*r)),thread=max(exp(-across*across/(wa*wa))*.0105/wa,exp(-along*along/(wz*wz))*.0105/wz);   // never thinner than a pixel, so distant joints do not sparkle
  c+=mix(e,light,.35)*thread*(.05+.95*surge)*(.35+near)+e*exp(-gap*34.)*.10*surge*(.3+near);
  c+=e*exp(-r*5.2)*.20+light*exp(-r*21.)*.95;c+=e*pow(fbm(o*1.8+vec2(t*.3,.64/r+t*1.9)),5.)*.35*near;
  return c*smoothstep(1.7,.25,r);
}`;
export const clock=()=>(performance.now()/1000)%600;
export function createVeil(){
  const uniforms={time:{value:0},inner:{value:-1},outer:{value:-1},warm:{value:0},aspect:{value:1},centre:{value:new T.Vector2()}};
  const material=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 q;uniform float time,inner,outer,warm,aspect;uniform vec2 centre;'+tunnelGLSL+`
    void main(){vec2 k=vec2(max(aspect,1.),max(1./aspect,1.)),p=q*.5*k,c=(q-centre)*.5*k;float r=length(c),a=atan(c.y,c.x),ragged=.035*(fbm(vec2(a*2.+9.,time*.8))+fbm(vec2(-a*5.,time*1.7))-.9);
      float o=smoothstep(outer,outer-.018,r+ragged),i=smoothstep(inner-.018,inner,r+ragged),m=o*i;if(m<.004)discard;
      float rim=max(smoothstep(.09,0.,abs(r+ragged-outer))*step(outer,1.6),smoothstep(.09,0.,abs(r+ragged-inner))*step(.0,inner));
      vec3 e=mix(vec3(.10,.95,.48),vec3(1.,.66,.30),warm),col=tunnel(p,time,warm)+e*rim*rim*1.5;gl_FragColor=vec4(col,m);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;const scene=new T.Scene(),camera=new T.Camera();scene.add(mesh);
  return {uniforms,get covering(){return uniforms.outer.value>1.45&&uniforms.inner.value<=0;},
    draw(renderer,aspect){if(uniforms.outer.value<=Math.max(0,uniforms.inner.value))return;uniforms.time.value=clock();uniforms.aspect.value=aspect;
      const auto=renderer.autoClear,exposure=renderer.toneMappingExposure;renderer.autoClear=false;renderer.toneMappingExposure=1.15;renderer.setRenderTarget(null);renderer.render(scene,camera);renderer.autoClear=auto;renderer.toneMappingExposure=exposure;},
    warmUp(renderer){return renderer.compileAsync(scene,camera).catch(()=>{});},
    dispose(){geometry.dispose();material.dispose();}};
}
// A clockwork aperture: segments fly out of the source machine, lock into a ring, and eight blades draw back from the current.
export function createAperture({radius=.8,compact=false,warm=0}={}){
  const root=new T.Group(),steel=new T.MeshStandardMaterial({color:0x6f7573,metalness:1,roughness:.34}),dark=new T.MeshStandardMaterial({color:0x2a2f2e,metalness:1,roughness:.42}),gold=new T.MeshStandardMaterial({color:0xa5803f,metalness:1,roughness:.32});
  const made=[],own=g=>(made.push(g),g),segments=[],blades=[],N=8;
  const arc=(r0,r1,a0,a1,depth,bevel)=>{const s=new T.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);s.closePath();return own(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:14}).translate(0,0,-depth/2));};
  const step=Math.PI*2/N,plate=arc(radius*1.02,radius*1.20,.03,step-.03,.07,.010),tooth=arc(radius*1.215,radius*1.30,.16,step-.16,.10,.012),trim=arc(radius*1.075,radius*1.092,.02,step-.02,.094,.002),boss=own(new T.CylinderGeometry(.022*radius/.8,.026*radius/.8,.05,12).rotateX(Math.PI/2));
  for(let i=0;i<N;i++){const g=new T.Group();g.add(new T.Mesh(plate,steel),new T.Mesh(tooth,dark),new T.Mesh(trim,gold));
    for(const a of [.12,.5,.88]){const b=new T.Mesh(boss,a===.5?gold:dark);b.position.set(Math.cos(a*step)*radius*1.145,Math.sin(a*step)*radius*1.145,.045);g.add(b);}
    g.userData.angle=i*step;segments.push(g);root.add(g);}
  const blade=new T.Shape();blade.moveTo(radius*1.02,-.10*radius);blade.absarc(0,0,radius*1.03,-.10,step*1.28,false);blade.quadraticCurveTo(radius*.46,radius*.46,-.03*radius,.01*radius);blade.quadraticCurveTo(radius*.5,-.16*radius,radius*1.02,-.10*radius);
  const bladeGeometry=own(new T.ExtrudeGeometry(blade,{depth:.006,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:12}).translate(-radius*1.02,0,0));
  for(let i=0;i<N;i++){const h=new T.Group(),b=new T.Mesh(bladeGeometry,i%2?dark:steel);h.rotation.z=i*step;b.position.set(radius*1.02,0,-.012-.0016*i);h.add(b);blades.push(b);root.add(h);}
  const uniforms={time:{value:0},power:{value:0},warm:{value:warm}};
  const disc=new T.Mesh(own(new T.CircleGeometry(radius*1.02,72)),new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 q;varying vec3 w;void main(){q=position.xy;vec4 v=modelMatrix*vec4(position,1.);w=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
    fragmentShader:'varying vec2 q;uniform float time,power,warm;'+tunnelGLSL+`void main(){vec3 c=tunnel(q/${(radius*2).toFixed(3)},time,warm)*power*1.5;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));disc.position.z=-.03;root.add(disc);
  // Current leaping from the machine to the ring.
  const bolts=[],count=compact?5:9;for(let i=0;i<count;i++){const g=own(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(new Float32Array(15*2*3),3));const index=[];for(let j=0;j<14;j++)index.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);g.setIndex(index);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(.25,2.2,1.05),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;m.userData.seed=i*7.13;bolts.push(m);root.add(m);}
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},v=new T.Vector3();
  let last=-1;
  function arcs(level,time,origin){const tick=Math.floor(time*17);for(const m of bolts){m.material.opacity=level*(.35+.65*Math.abs(Math.sin(time*23+m.userData.seed)));}if(tick===last||level<.02)return;last=tick;
    bolts.forEach((m,i)=>{const p=m.geometry.attributes.position,a=(i/count+Math.sin(tick*1.7+i)*.06)*Math.PI*2,ex=Math.cos(a)*radius*1.12,ey=Math.sin(a)*radius*1.12;let ox=0,oy=0;
      for(let j=0;j<15;j++){const u=j/14,w=Math.sin(u*Math.PI);ox+=(Math.random()-.5)*.09;oy+=(Math.random()-.5)*.09;v.set(origin.x+(ex-origin.x)*u+ox*w,origin.y+(ey-origin.y)*u+oy*w,origin.z*(1-u)+.12*w);const t=.0045*(1-u*.4);p.setXYZ(j*2,v.x-t,v.y+t,v.z);p.setXYZ(j*2+1,v.x+t,v.y-t,v.z);}p.needsUpdate=true;});}
  const source=new T.Vector3(0,-.12,-.45);
  // build: 0 parts inside the machine, 1 locked ring. open: 0 closed iris, 1 clear.
  function set(build,open,power){const time=clock();uniforms.time.value=time;uniforms.power.value=power;disc.visible=open>.002;
    segments.forEach((g,i)=>{const u=ease(build*1.45-i*.055),a=g.userData.angle+(1-u)*(1.9+i*.2);g.rotation.set((1-u)*1.6,(1-u)*(i%2?1.2:-1.2),a+Math.sin(time*.6)*.004);const k=u;g.scale.setScalar(.12+.88*k);g.position.set(source.x*(1-u),source.y*(1-u),source.z*(1-u)+Math.sin(u*Math.PI)*.30);g.visible=build>.01;});
    const swing=ease(open)*1.18;blades.forEach((b,i)=>{b.visible=build>.8;b.rotation.z=swing;b.scale.setScalar(ease((build-.75)*4));});arcs(Math.min(1,build*3)*(1-ease((open-.55)*2.2))*.9,time,source);}
  set(0,0,0);
  return {root,set,uniforms,dispose(){made.forEach(g=>g.dispose());[steel,dark,gold,disc.material,...bolts.map(b=>b.material)].forEach(m=>m.dispose());}};
}
