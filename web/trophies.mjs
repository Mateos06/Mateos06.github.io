// Recognition cabinet: a glazed vitrine whose pieces and engraved plates come from the achievement records.
import * as T from 'three';
const V=(r,y)=>new T.Vector2(r,y);
export function createCabinet(records,{compact,own}){
  const root=new T.Group(),hit=[],W=1.62,D=.46,shelfY=[.98,1.43],top=1.95,metal=(color,roughness,metalness=1)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const graphite=metal(0x2b2c2d,.42,.8),edge=metal(0xa98955,.3),finish={gold:metal(0xc59b52,.2),silver:metal(0xb9bcbd,.19),bronze:metal(0x9a6440,.26),plain:metal(0x63313a,.3,.75)},stone=metal(0x161718,.24,.1);
  const lamp=new T.MeshBasicMaterial({color:new T.Color(2.1,1.7,1.15)}),glass=new T.MeshStandardMaterial({color:0xdfe8e6,transparent:true,opacity:.045,roughness:.03,metalness:0,depthWrite:false,envMapIntensity:.45});
  const unit=new T.BoxGeometry(1,1,1);
  function box(x,y,z,w,h,d,m){const o=new T.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=!compact&&m!==glass&&m!==lamp;root.add(o);return o;}
  box(0,.44,0,W,.80,D,graphite);box(0,.03,0,W-.08,.06,D-.08,stone);box(0,.853,0,W+.03,.026,D+.03,edge);box(0,top+.03,0,W+.03,.06,D+.03,graphite);box(0,top-.004,.0,W-.08,.008,.03,lamp);
  for(const x of[-1,0,1])box(x*W/3.2,.44,D/2+.002,.004,.74,.004,edge);
  for(const x of[-1,1])for(const z of[-1,1])box(x*(W/2-.012),(top+.86)/2,z*(D/2-.012),.022,top-.86,.022,graphite);
  box(0,shelfY[1]-.012,0,W-.05,.012,D-.05,glass);box(0,shelfY[1]-.012,D/2-.03,W-.05,.014,.006,edge);
  const panes=[box(0,(top+.86)/2,D/2-.004,W-.05,top-.88,.004,glass),box(-W/2+.004,(top+.86)/2,0,.004,top-.88,D-.05,glass),box(W/2-.004,(top+.86)/2,0,.004,top-.88,D-.05,glass)];panes.forEach(p=>p.renderOrder=3);
  // Three original turned forms: a fluted column for competition places, a standing ring for awards, a faceted prism for grants.
  const seg=compact?28:56;
  const column=new T.LatheGeometry([V(0,0),V(.040,0),V(.043,.006),V(.024,.020),V(.013,.050),V(.012,.092),V(.022,.128),V(.045,.176),V(.050,.200),V(.047,.204),V(.040,.196),V(.017,.150),V(0,.142)],seg);
  const ring=new T.TorusGeometry(.066,.0105,compact?10:18,seg),prism=new T.CylinderGeometry(.020,.047,.19,6);prism.computeVertexNormals();const facet=prism.toNonIndexed();facet.computeVertexNormals();
  const plinth=new T.CylinderGeometry(.056,.060,.040,seg),n=records.length,perRow=Math.ceil(n/2);
  const cw=512,ch=150,sheet=document.createElement('canvas');sheet.width=cw*2;sheet.height=ch*perRow;const g=sheet.getContext('2d');
  records.forEach((r,i)=>{const x=(i%2)*cw,y=Math.floor(i/2)*ch;g.fillStyle='#22211f';g.fillRect(x,y,cw,ch);g.strokeStyle='#a98955';g.lineWidth=5;g.strokeRect(x+8,y+8,cw-16,ch-16);g.fillStyle='#ead9b4';
    const [head,tail]=r.title.split(' — ');g.textAlign='center';const fit=(t,size,yy,w)=>{do g.font=w+' '+size--+'px DM, Arial, sans-serif';while(g.measureText(t).width>cw-50&&size>14);g.fillText(t,x+cw/2,y+yy);};fit(head,38,tail?68:88,500);if(tail){g.fillStyle='#c9a868';fit(tail,34,116,400);}});
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;own(tex);const engraved=new T.MeshStandardMaterial({map:tex,roughness:.42,metalness:.35,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.22});
  records.forEach((r,i)=>{
    const row=i<perRow?1:0,k=row?i:i-perRow,count=row?perRow:n-perRow,x=(k-(count-1)/2)*(W-.16)/perRow,y=shelfY[row]-(row?.004:.114),group=new T.Group();group.position.set(x,y,-.02);
    const t=r.title,m=/First/.test(t)?finish.gold:/Second/.test(t)?finish.silver:/Third/.test(t)?finish.bronze:finish.plain,place=/Place/.test(t),grant=/Scholarship|internship|Certificate/i.test(t);
    const add=(geo,mat,py)=>{const o=new T.Mesh(geo,mat);o.position.y=py;o.castShadow=o.receiveShadow=!compact;o.userData.award=i;group.add(o);hit.push(o);return o;};
    add(plinth,stone,.020);if(place)add(column,m,.040);else if(grant)add(facet,m,.135);else add(ring,m,.116);
    const uv=new T.PlaneGeometry(.225,.066),a=uv.attributes.uv,u0=(i%2)/2,v0=1-(Math.floor(i/2)+1)/perRow;for(let q=0;q<4;q++)a.setXY(q,u0+a.getX(q)/2,v0+a.getY(q)/perRow);
    const plate=new T.Mesh(uv,engraved);plate.position.set(0,.028,.112);plate.rotation.x=-.42;plate.userData.award=i;group.add(plate);hit.push(plate);root.add(group);
  });
  const light=new T.PointLight(0xffdcae,compact?.9:1.3,1.7,1.7);light.position.set(0,top-.12,.12);root.add(light);
  return {root,hit};
}
