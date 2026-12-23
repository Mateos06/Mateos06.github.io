// Glass record panels that hang in the room beside an exhibit. Their text comes from approved content records,
// and the same records are always available as HTML in the station sheets, so the panels are decorative to assistive tech.
import * as T from 'three';
const FONT='DM, Arial, sans-serif';
function sheet({title,rows}){
  const c=document.createElement('canvas');const step=rows.some(r=>r[1])?100:68;c.width=600;c.height=104+rows.length*step;const g=c.getContext('2d'),w=c.width,h=c.height;
  g.fillStyle='rgba(20,21,21,.84)';g.fillRect(0,0,w,h);g.strokeStyle='rgba(236,217,182,.38)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);
  g.fillStyle='#c9a868';g.fillRect(0,0,6,h);const fit=(text,size,weight,x,y,max)=>{do g.font=weight+' '+size--+'px '+FONT;while(g.measureText(text).width>max&&size>12);g.fillText(text,x,y);};
  g.fillStyle='#dcc08a';fit(title,30,500,36,58,w-72);
  rows.forEach(([head,sub],i)=>{const y=84+i*step;g.fillStyle='rgba(236,217,182,.2)';g.fillRect(36,y,w-72,1.5);g.fillStyle='#fbf5e9';fit(head,34,500,36,y+45,w-72);if(sub){g.fillStyle='#d6cfc2';fit(sub,26,420,36,y+80,w-72);}});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return {t,ratio:h/w};
}
// slots: [{place, at (scroll progress), x, y (screen position, -1..1), width (share of screen width), anchor (point on the exhibit)}]
export function createPanels(root,data,slots,pose){
  const items=slots.filter(s=>data[s.place]).map(s=>{
    const {t,ratio}=sheet(data[s.place]),mat=new T.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,toneMapped:false}),mesh=new T.Mesh(new T.PlaneGeometry(1,ratio),mat);
    const wire=new T.LineBasicMaterial({color:0xdcc08a,transparent:true,opacity:0,depthWrite:false}),line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),wire);
    mesh.renderOrder=6;line.renderOrder=5;line.frustumCulled=false;mesh.visible=line.visible=false;root.add(mesh,line);return {s,t,ratio,mesh,mat,line,wire,level:0};
  });
  const a=new T.Vector3(),b=new T.Vector3(),anchor=new T.Vector3();let wide=false;
  return {
    // Panels are placed for the resting camera of their station, so they hold still in the room while the visitor moves.
    layout(camera){wide=camera.aspect>1.3;if(!wide)return;const eye=camera.clone();
      for(const {s,ratio,mesh,line} of items){pose(s.at,eye);eye.updateMatrixWorld(true);anchor.fromArray(s.anchor);const depth=anchor.clone().applyMatrix4(eye.matrixWorldInverse).z;
        const at=(x,y,out)=>{out.set(x,y,.5).unproject(eye).sub(eye.position);const d=out.clone().transformDirection(eye.matrixWorldInverse).z;return out.normalize().multiplyScalar(depth/d).add(eye.position);};
        at(s.x-s.width,s.y,a);at(s.x+s.width,s.y,b);const width=a.distanceTo(b);mesh.scale.setScalar(width);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.copy(eye.quaternion);mesh.rotateY(s.x>0?-.14:.14);mesh.updateMatrixWorld();
        const from=new T.Vector3(s.x>0?-.5:.5,-ratio/2,0).applyMatrix4(mesh.matrixWorld),p=line.geometry.attributes.position;p.setXYZ(0,...from);p.setXYZ(1,...anchor);p.needsUpdate=true;}},
    update(place,p,dt,still){let shown=-1;for(const o of items){const goal=wide&&place===o.s.place?T.MathUtils.smoothstep(1-Math.abs(p-o.s.at)/.045,0,.55):0;o.level=still?goal:T.MathUtils.damp(o.level,goal,5,dt);
      o.mesh.visible=o.line.visible=o.level>.01;o.mat.opacity=o.level*.94;o.wire.opacity=o.level*.5;if(o.level>.5)shown=o.s.place;}return shown;},
    dispose(){for(const o of items)o.t.dispose();}
  };
}
