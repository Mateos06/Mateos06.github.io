import * as T from 'three';
// Projected displays: a smoked film with bright ink, and figures drawn in light.
export const cyan='#a9e6ff',pale='#eaf7ff',dim='#7fb0c6',amber='#ffc98a',quiet='#4c7a90',face='DM, "DM Sans", Arial, sans-serif';
export function createHolograms({time,own}){
  // A display unfolds from its lower edge. power 0 is off, 1 is steady.
  function pane(map,w,h,{film=.78,curve=0}={}){
    const uniforms={map:{value:map},time,power:{value:0},film:{value:film}},m=own(new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 u;varying vec3 vN,vE;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vE=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:`varying vec2 u;varying vec3 vN,vE;uniform sampler2D map;uniform float time,power,film;float h(float n){return fract(sin(n)*43758.5453);}
      void main(){if(power<.003)discard;float open=smoothstep(0.,1.,power),y=u.y;if(y>open*1.02)discard;
        float jitter=(1.-open)*.02*sin(y*90.+time*60.);vec2 q=vec2(u.x+jitter,y);vec4 t=texture2D(map,q);vec2 e=min(u,1.-u);float edge=smoothstep(.0,.006,min(e.x,e.y*1.6)),scan=.93+.07*sin(y*900.),sweep=exp(-256.*(y-fract(time*.11)*1.3+.15)*(y-fract(time*.11)*1.3+.15));
        float front=exp(-3600.*(y-open)*(y-open))*(1.-smoothstep(.96,1.,open));float n=abs(dot(normalize(vN),normalize(vE)));
        vec3 ink=t.rgb*t.a;float a=max(film*edge*(.86+.14*n),t.a);vec3 c=mix(vec3(.004,.012,.020)+vec3(.010,.034,.052)*sweep,ink*1.28,t.a);c=c*scan*(.97+.03*h(floor(time*24.)))+vec3(.30,.85,1.25)*front*1.4;
        a=max(a,front);gl_FragColor=vec4(c,a*smoothstep(0.,.15,power));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})),g=curve?new T.CylinderGeometry(curve,curve,h,24,1,true,Math.PI-w/curve/2,w/curve).scale(-1,1,1).translate(0,0,curve):new T.PlaneGeometry(w,h),o=new T.Mesh(own(g),m);o.renderOrder=7;o.userData.power=uniforms.power;return o;}
  const lines=(color,opacity=1)=>own(new T.LineBasicMaterial({color:new T.Color(...color),transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),
    solid=(color,opacity=1)=>own(new T.MeshBasicMaterial({color:new T.Color(...color),transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  function strokes(paths,material){const p=[];for(const path of paths)for(let i=1;i<path.length;i++)p.push(...path[i-1],...path[i]);const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));const o=new T.LineSegments(g,material);o.renderOrder=8;return o;}
  // Light rising from a projector towards what it draws.
  function beam(r0,r1,h,color=[.10,.34,.46]){const m=own(new T.ShaderMaterial({uniforms:{time,power:{value:0},tone:{value:new T.Vector3(...color)}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec2 u;varying vec3 n,e;uniform float time,power;uniform vec3 tone;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.6),s=.72+.28*sin(u.x*180.+time*1.4);gl_FragColor=vec4(tone*f*s*pow(max(1.-u.y,0.),1.5)*power,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})),o=new T.Mesh(own(new T.CylinderGeometry(r1,r0,h,40,1,true).translate(0,h/2,0)),m);o.renderOrder=6;o.userData.power=m.uniforms.power;return o;}
  return {pane,lines,solid,strokes,beam};
}
// Drawing helpers for display text.
export const type=(g,text,x,y,size,{color=pale,weight=400,align='left',max}={})=>{let s=size;g.textAlign=align;g.fillStyle=color;do g.font=`${weight} ${s}px ${face}`;while(max&&g.measureText(text).width>max&&--s>12);g.fillText(text,x,y);return s;};
export const wrap=(g,text,x,y,width,size,{color=pale,weight=400,leading=1.36,most=9}={})=>{g.textAlign='left';g.fillStyle=color;g.font=`${weight} ${size}px ${face}`;let line='',n=0;for(const w of String(text).split(' ')){const t=line?line+' '+w:w;if(g.measureText(t).width>width&&line){if(n<most)g.fillText(line,x,y+n*size*leading);n++;line=w;}else line=t;}if(n<most)g.fillText(line,x,y+n*size*leading);return y+(n+1)*size*leading;};
export const rule=(g,x,y,w,color=quiet,h=2)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
