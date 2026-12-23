// One continuous walk through a list of stops, shared by both universes. Pure functions in metres; x across, y up, z towards the entrance.
const lerp=(a,b,t)=>a+(b-a)*t,turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
export const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
export const facing=(from,to)=>{const x=to[0]-from[0],y=to[1]-from[1],z=to[2]-from[2];return [Math.atan2(-x,-z),Math.atan2(y,Math.hypot(x,z))];};
// way(a,b,i) returns the corner points between two standing places; keep(a,b) says when to look from one view straight to the next.
export function createRail(stops,{way,keep=()=>false,least=5.5,most=13,dip=.10}){
  const pts=[],S=[0],push=(x,z)=>{const l=pts.at(-1);if(l){const d=Math.hypot(x-l[0],z-l[1]);if(d<1e-4)return;pts.push([x,z,l[2]+d]);}else pts.push([x,z,0]);};
  const soften=way=>{let p=way.filter((q,i)=>!i||Math.hypot(q[0]-way[i-1][0],q[1]-way[i-1][1])>.02);for(let k=0;k<2;k++)p=p.flatMap((q,i)=>i===0||i===p.length-1?[q]:[[lerp(p[i-1][0],q[0],.72),lerp(p[i-1][1],q[1],.72)],[lerp(q[0],p[i+1][0],.28),lerp(q[1],p[i+1][1],.28)]]);return p;};
  stops.forEach((s,i)=>{if(!i){push(s.at[0],s.at[2]);return;}const a=stops[i-1].at,line=soften(way([a[0],a[2]],[s.at[0],s.at[2]],i));
    for(let k=1;k<line.length;k++){const [x0,z0]=line[k-1],[x1,z1]=line[k],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/.15));for(let j=1;j<=n;j++)push(lerp(x0,x1,j/n),lerp(z0,z1,j/n));}S.push(pts.at(-1)[2]);});
  // Scrolling moves through u. Every leg takes a deliberate push: short ones are stretched, long ones do not drag.
  const effort=S.slice(1).map((s,i)=>Math.min(most,Math.max(least,s-S[i]))),U=[0];effort.forEach(e=>U.push(U.at(-1)+e));const total=U.at(-1);
  function at(s){let lo=0,hi=pts.length-1;while(hi-lo>1){const m=lo+hi>>1;if(pts[m][2]<=s)lo=m;else hi=m;}const a=pts[lo],b=pts[hi],t=b[2]>a[2]?Math.min(1,Math.max(0,(s-a[2])/(b[2]-a[2]))):0;return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)];}
  const aim=stops.map(s=>facing(s.at,s.to)),leg=u=>{let i=0;while(i<U.length-2&&u>U[i+1])i++;return i;};
  function pose(u){u=Math.min(total,Math.max(0,u));const i=leg(u),L=S[i+1]-S[i],t=(u-U[i])/effort[i],s=S[i]+t*L,[x,z]=at(s),a=stops[i],b=stops[i+1],near=keep(a,b)||L<4;let yaw,pitch;
    if(near){const k=smooth(t);yaw=turn(aim[i][0],aim[i+1][0],k);pitch=lerp(aim[i][1],aim[i+1][1],k);}
    else{const r=Math.min(3.4,L*.42),q=at(Math.min(S[i+1],s+1.9)),p=at(Math.max(S[i],s-.4)),ahead=Math.atan2(-(q[0]-p[0]),-(q[1]-p[1])),out=smooth((s-S[i])/r),home=smooth(1-(S[i+1]-s)/r);yaw=turn(turn(aim[i][0],ahead,out),aim[i+1][0],home);pitch=lerp(lerp(aim[i][1],-.015,out),aim[i+1][1],home);}
    return {x,z,y:lerp(a.at[1],b.at[1],smooth(t))-(near?0:dip*Math.sin(Math.PI*t)),yaw,pitch,i:t<.5?i:i+1,leg:i,t,away:Math.min(t,1-t)};}
  return {stops,index:new Map(stops.map((s,i)=>[s.id,i])),S,U,total,pose,leg,points:pts};
}
