// Where a visitor may stand, and how to walk between any two places. Pure functions in metres; x across, z towards the gate.
const plinths=[[-8.85,7.5],[-8.85,2.5],[8.85,2.5],[8.85,7.5],[-8.85,-2.5],[-8.85,-7.5],[8.85,-7.5],[8.85,-2.5],[-5.2,-21.35],[-5.2,-27.05],[0,-27.05],[0,-20.75],[5.2,-20.75],[5.2,-27.05]];
const zones=[[-4.25,4.25,-8.15,14.5],...[-7.5,-2.5,2.5,7.5].flatMap(z=>[[-6.6,-4,z-1.3,z+1.3],[4,6.6,z-1.3,z+1.3]]),
  [-10.4,-6.1,.55,9.45],[6.1,10.5,.95,9.05],[-10.6,-6.1,-9.4,-.5],[6.1,10.6,-9.0,-1.0],[-4.1,-2.95,-17.6,-7.5],[2.95,4.1,-17.6,-7.5],[-4.1,-2.6,-8.85,-7.9],[2.6,4.1,-8.85,-7.9],[-6.9,7.3,-29.3,-17.35]];
const blocks=[['c',0,8,1.55],...[[-3.75,-7.3],[3.75,-7.3],[-3.75,12.4],[3.75,12.4]].map(([x,z])=>['c',x,z,.62]),...plinths.map(([x,z])=>['c',x,z,1.62]),
  ['b',-10.7,-8.8,4.5,5.5],['b',8.6,10.6,4.4,5.6],['b',-11.2,-9.9,-6.2,-3.8],['b',10.1,11.2,-6.3,-3.7],['c',-10.75,-.95,.62],['c',-10.75,-9.05,.62],
  ...[-2.5,2.5].flatMap(x=>[['b',x-.46,x+.46,-20.7,-17.2],['b',x-.46,x+.46,-29.9,-26.4],['c',x,-21.33,.56],['c',x,-25.67,.56]]),['b',-7.5,-6.4,-25.5,-22.4],['b',-2.05,-1.2,-29.9,-29.0],['b',1.2,2.05,-29.9,-29.0]];
export function free(x,z){if(!zones.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))return false;return !blocks.some(b=>b[0]==='c'?Math.hypot(x-b[1],z-b[2])<b[3]:x>b[1]&&x<b[2]&&z>b[3]&&z<b[4]);}
export function step(x,z,dx,dz){if(free(x+dx,z+dz))return [x+dx,z+dz];if(free(x+dx,z))return [x+dx,z];if(free(x,z+dz))return [x,z+dz];return [x,z];}
export const area=(x,z)=>z<-16.6?'crypt':x<-4.6?'west':x>4.6?'east':'nave';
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
