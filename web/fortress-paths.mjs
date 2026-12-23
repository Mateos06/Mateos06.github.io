// Where a visitor may stand, and how to walk between any two places. Pure functions in metres; x across, z towards the gate.
export const places={
  terminal:{at:[0,1.78,10.85],to:[0,1.36,7.9],shift:.17,lift:-.18},data:{at:[-5.75,1.80,2.35],to:[-8.35,1.12,5.35]},lab:{at:[5.85,2.02,2.35],to:[8.75,.98,5.15]},
  core:{at:[-5.45,1.72,-2.35],to:[-8.75,1.95,-5.35]},control:{at:[5.5,1.72,-2.45],to:[11,2.02,-5.75],fov:57,shift:.07},throne:{at:[0,1.62,-5.3],to:[0,2.42,-11.4]},
  archives:{at:[-2.55,1.72,-19.1],to:[-5.2,1.02,-22.6]},reliquary:{at:[.55,1.86,-18.75],to:[.1,1.28,-23.7]},
};
export const order=Object.keys(places);
const zones=[[-4.25,4.25,-8.15,14.5],[-6.6,-4,1.2,3.8],[-6.6,-4,6.2,8.8],[4,6.6,1.2,3.8],[4,6.6,6.2,8.8],[-6.6,-4,-3.8,-1.2],[-6.6,-4,-8.8,-6.2],[4,6.6,-3.8,-1.2],[4,6.6,-8.8,-6.2],
  [-11.1,-6.1,.45,9.5],[6.1,11.1,.45,9.5],[-11.1,-6.1,-9.3,-.45],[6.1,10.9,-9.5,-.45],[-4.1,-2.95,-17.6,-7.5],[2.95,4.1,-17.6,-7.5],[-4.1,-2.6,-8.85,-7.9],[2.6,4.1,-8.85,-7.9],[-7.0,7.4,-29.2,-17.35]];
const blocks=[['c',0,8,1.45],['c',-3.75,-7.3,.62],['c',3.75,-7.3,.62],['c',-3.75,12.4,.62],['c',3.75,12.4,.62],
  ['b',-8.9,-7.6,1.1,9.3],['b',6.9,10.2,2.0,7.9],['c',-8.75,-5,2.05],['b',-6.95,-6.1,-7.1,-2.9],['c',7.05,-5,.5],['c',0,-23.5,.75],['b',-5.7,-4.35,-28.6,-18.3],['c',5,-19.3,.85],['b',-1.15,1.15,-17.6,-17.0],
  ...Array.from({length:7},(_,i)=>{const a=(i+1)*Math.PI/4;return ['c',Math.sin(a)*2.05,-23.5+Math.cos(a)*2.05,.5];}),...[[-3.55,-28.35],[-1.8,-28.75],[0,-28.9],[1.8,-28.75],[3.55,-28.35]].map(([x,z])=>['c',x,z,.5])];
export function free(x,z){if(!zones.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))return false;return !blocks.some(b=>b[0]==='c'?Math.hypot(x-b[1],z-b[2])<b[3]:x>b[1]&&x<b[2]&&z>b[3]&&z<b[4]);}
export function step(x,z,dx,dz){if(free(x+dx,z+dz))return [x+dx,z+dz];if(free(x+dx,z))return [x+dx,z];if(free(x,z+dz))return [x,z+dz];return [x,z];}
export const area=(x,z)=>z<-16.6?'crypt':x<-4.6?'west':x>4.6?'east':'nave';
export function near(x,z){const a=area(x,z);if(a==='west')return z>0?'data':'core';if(a==='east')return z>0?'lab':'control';if(a==='crypt')return x<-2.4?'archives':'reliquary';return z>5?'terminal':z<-2?'throne':null;}
// Shortest clear walk on a fine grid, then pulled straight wherever the floor between two points is open.
const X0=-11.4,Z0=-29.6,G=.35,NX=66,NZ=127,cell=(x,z)=>[Math.round((x-X0)/G),Math.round((z-Z0)/G)],at=(i,j)=>[X0+i*G,Z0+j*G];let grid=null;
function build(){grid=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const [x,z]=at(i,j);if(!free(x,z))continue;let tight=0;for(let k=0;k<8;k++){const a=k*Math.PI/4;if(!free(x+Math.cos(a)*.34,z+Math.sin(a)*.34))tight++;}grid[j*NX+i]=1+tight*.35;}}
function clear(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);for(let k=1;k<n;k++)if(!free(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true;}
function snap(p){const [i,j]=cell(...p);let best=-1,far=1e9;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const u=i+a,w=j+b;if(u<0||w<0||u>=NX||w>=NZ||!grid[w*NX+u])continue;const q=at(u,w),e=Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<far){far=e;best=w*NX+u;}}return best;}
export function route(a,b){
  if(clear(a,b))return [a,b];if(!grid)build();const s=snap(a),e=snap(b);if(s<0||e<0)return [a,b];
  const cost=new Float32Array(NX*NZ).fill(Infinity),from=new Int32Array(NX*NZ).fill(-1),ei=e%NX,ej=e/NX|0,open=[[0,s]];cost[s]=0;
  while(open.length){let m=0;for(let k=1;k<open.length;k++)if(open[k][0]<open[m][0])m=k;const n=open[m][1];open[m]=open[open.length-1];open.pop();if(n===e)break;const i=n%NX,j=n/NX|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const u=i+di,w=j+dj,k=w*NX+u;if(u<0||w<0||u>=NX||w>=NZ||!grid[k])continue;const c=cost[n]+Math.hypot(di,dj)*grid[k];if(c<cost[k]-1e-4){cost[k]=c;from[k]=n;open.push([c+Math.hypot(u-ei,w-ej),k]);}}}
  const steps=[b];for(let n=e;n>=0;n=from[n])steps.push(at(n%NX,n/NX|0));steps.push(a);steps.reverse();
  const path=[a];let k=0;while(k<steps.length-1){let q=k+1;for(let t=steps.length-1;t>q;t--)if(clear(steps[k],steps[t])){q=t;break;}path.push(steps[q]);k=q;}
  // Extra points keep the smoothed curve close to the straight, clear legs.
  return path.flatMap((p,n)=>{if(!n)return [p];const o=path[n-1],l=Math.hypot(p[0]-o[0],p[1]-o[1]),m=Math.floor(l/1.5);return [...Array.from({length:m},(_,h)=>[o[0]+(p[0]-o[0])*(h+1)/(m+1),o[1]+(p[1]-o[1])*(h+1)/(m+1)]),p];});
}
