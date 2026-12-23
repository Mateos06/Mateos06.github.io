import * as T from 'three';
// Dusk over the lake, drawn in one shader: sun, cloud, three ridgelines, a lit far shore and moving water.
export const sun=new T.Vector3(-1,.235,-.42).normalize();
export function createSky({compact,time}){
  const m=new T.ShaderMaterial({uniforms:{time},side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){vec4 w=modelMatrix*vec4(position,1.);d=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 d;uniform float time;const vec3 S=vec3(${sun.x.toFixed(5)},${sun.y.toFixed(5)},${sun.z.toFixed(5)});
    float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
    float f1(vec2 p){float v=0.,a=.5;for(int i=0;i<${compact?3:5};i++){v+=a*n1(p);p=p*2.07+vec2(13.1,7.7);a*=.5;}return v;}
    float ridge(float az,float s,float base,float amp){float v=0.,a=1.;float x=az*s+s*3.1;for(int i=0;i<${compact?3:5};i++){v+=a*abs(n1(vec2(x,s*7.+float(i)*3.7))*2.-1.);x*=2.13;a*=.48;}return base+amp*(1.35-v)*.5;}
    vec3 dome(vec3 r,bool cloud){
      float y=max(r.y,0.),az=pow(max(dot(normalize(r.xz+1e-5),normalize(S.xz))*.5+.5,0.),3.),g=max(dot(r,S),0.);
      vec3 low=mix(vec3(.30,.17,.23),vec3(1.55,.60,.21),az),mid=mix(vec3(.105,.105,.20),vec3(.50,.23,.24),az),top=vec3(.022,.040,.098);
      vec3 c=mix(low,mid,smoothstep(0.,.20,y));c=mix(c,top,smoothstep(.10,.62,y));
      if(cloud){vec2 q=r.xz/(y+.10);float k=f1(q*vec2(.42,.62)+vec2(time*.004,0.)),k2=f1(q*vec2(.9,1.7)+3.+vec2(time*.006,0.)),m=smoothstep(.47,.78,k*.72+k2*.34)*smoothstep(.015,.12,y)*(1.-smoothstep(.45,.95,y));
        vec3 under=mix(vec3(.17,.105,.16),vec3(2.1,.72,.27),pow(az,1.6)*exp(-y*3.2));c=mix(c,mix(under,vec3(.060,.055,.095),smoothstep(.50,.80,k)),m*.80);}
      c+=vec3(2.6,1.05,.38)*pow(g,28.)*.55+vec3(3.2,1.5,.62)*pow(g,420.)*1.6;return c;}
    void main(){vec3 r=normalize(d),c;float az=atan(r.z,-r.x),e=r.y;
      float warm=pow(max(dot(normalize(r.xz+1e-5),normalize(S.xz))*.5+.5,0.),4.);vec3 air=mix(vec3(.105,.090,.155),vec3(.62,.27,.17),warm);
      if(e>-.004){c=dome(r,true);float a=ridge(az,3.1,.062,.075),b=ridge(az,5.3,.038,.052),k=ridge(az,9.7,.012,.030);
        c=mix(c,air*.92,smoothstep(.0016,-.0016,e-a));c=mix(c,mix(air,vec3(.040,.040,.075),.52),smoothstep(.0014,-.0014,e-b));vec3 near=mix(air,vec3(.012,.015,.028),.86);c=mix(c,near,smoothstep(.0012,-.0012,e-k));
        vec2 cell=vec2(az*230.,e*520.);vec2 id=floor(cell),q=fract(cell)-.5;float on=step(.80,h1(id))*step(.42,n1(vec2(az*9.,2.)))*step(e,.013)*step(.0008,e);c+=mix(vec3(1.7,.95,.42),vec3(.75,.95,1.35),step(.8,h1(id+3.)))*on*exp(-dot(q,q)*22.)*(.7+.3*sin(time*(1.+h1(id+9.)*2.)+h1(id)*40.));}
      else{float t=(cameraPosition.y+9.)/-e;vec2 p=cameraPosition.xz+r.xz*t;float far=1./(1.+t*.020),w=time*.22;
        vec2 n=vec2(f1(p*.42+vec2(w,w*.6))-f1(p*.42+vec2(-w*.7,3.+w)),f1(p*.55+vec2(4.-w,w*.8))-f1(p*.55+vec2(w*.5,9.-w)))*.34*far;vec3 nn=normalize(vec3(n.x,1.,n.y)),q=reflect(r,nn);q.y=abs(q.y);
        float fr=.03+.97*pow(clamp(1.-dot(-r,nn),0.,1.),5.);c=dome(normalize(q),false);float edge=smoothstep(.115,.02,q.y);c=mix(c,mix(air,vec3(.030,.032,.058),.6),edge*.72);c=mix(vec3(.010,.017,.028),c,clamp(fr*1.25,.0,1.));
        c+=vec3(3.4,1.45,.52)*pow(max(dot(normalize(q),S),0.),190.)*1.1;c=mix(c,air*.75,smoothstep(.030,.004,-e)*.55);}
      // below the threshold of the glow pass, so only the disc of the sun itself blooms
      c*=min(1.,.92/max(dot(c,vec3(.2126,.7152,.0722)),1e-4));if(e>0.)c+=vec3(3.4,2.5,1.6)*smoothstep(.99955,.99985,dot(r,S));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const o=new T.Mesh(new T.SphereGeometry(58,compact?24:48,compact?16:32),m);o.renderOrder=-10;o.frustumCulled=false;o.onBeforeRender=(_,__,camera)=>{o.position.copy(camera.position).setY(camera.position.y);o.updateMatrixWorld();o.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);};return o;
}
