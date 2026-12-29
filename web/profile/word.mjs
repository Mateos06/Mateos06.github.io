// The word “portfolio” as one joined-up stroke, in a 760 × 300 box, and the arithmetic of a slanted nib.
const list=s=>s.trim().split(/\s+/).map(p=>p.split(',').map(Number));
export const strokes={
  main:list(`14,212 40,190 62,140 72,116 69,170 64,232 59,284 66,236 71,176 76,146 96,122 122,119 137,142 131,176 107,197 80,192 98,202 130,200 160,178 180,126 160,121 148,150 154,189 178,203 202,189 208,152 196,124 181,122 195,131 222,124 240,106 246,126 263,117 268,146 266,200 284,196 302,166 316,96 322,44 316,108 313,170 319,198 340,202 358,182 376,128 394,62 392,38 378,42 371,84 369,152 366,222 360,282 374,270 381,236 386,206 404,199 426,182 446,124 426,122 414,150 419,189 442,203 465,189 470,152 459,124 445,122 459,131 486,124 506,96 526,56 528,36 515,36 505,66 502,126 502,182 510,200 530,200 548,180 560,148 566,120 564,162 566,196 584,203 604,186 622,124 602,121 590,150 595,189 618,203 641,189 646,152 635,124 621,122 636,130 668,124 700,112`),
  cross:list('296,96 318,92 343,90'),
  dot:list('563,85 566,90 569,95'),
  swoosh:list('700,112 726,140 724,180 706,224 640,248 480,258 300,256 150,250 70,244'),
};
export const nib={main:13,cross:13,dot:13,swoosh:5};
// Centripetal Catmull-Rom through the points, resampled at an even step.
export function curve(p,step=1){
  if(p.length<2)return p;const dense=[],at=i=>p[Math.max(0,Math.min(p.length-1,i))];
  for(let i=0;i<p.length-1;i++){
    const [a,b,c,d]=[i?at(i-1):[2*p[0][0]-p[1][0],2*p[0][1]-p[1][1]],at(i),at(i+1),i+2<p.length?at(i+2):[2*at(i+1)[0]-at(i)[0],2*at(i+1)[1]-at(i)[1]]];
    const k=(u,v)=>Math.max(1e-3,Math.hypot(u[0]-v[0],u[1]-v[1])**.5),t1=k(a,b),t2=t1+k(b,c),t3=t2+k(c,d),n=Math.max(4,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/Math.max(.5,step/2)));
    for(let j=0;j<n;j++){const t=t1+(t2-t1)*j/n,mix=(u,v,s,e)=>[0,1].map(q=>((e-t)*u[q]+(t-s)*v[q])/(e-s)),A=mix(a,b,0,t1),B=mix(b,c,t1,t2),D=mix(c,d,t2,t3),E=mix(A,B,0,t2),F=mix(B,D,t1,t3);dense.push(mix(E,F,t1,t2));}
  }
  dense.push(p.at(-1));const out=[dense[0]];let left=step;
  for(let i=1;i<dense.length;i++){let [x,y]=dense[i-1];const [u,v]=dense[i];let l=Math.hypot(u-x,v-y);while(l>=left){x+=(u-x)*left/l;y+=(v-y)*left/l;out.push([x,y]);l-=left;left=step;}left-=l;}
  const e=dense.at(-1),o=out.at(-1);if(Math.hypot(e[0]-o[0],e[1]-o[1])>.05)out.push(e);return out;
}
// A hand slows down where the line turns: how much of the writing time has passed at every sample, from 0 to 1.
export function pace(p,bend=9){const cost=[0];for(let i=1;i<p.length;i++){const a=p[Math.max(0,i-3)],b=p[i],c=p[Math.min(p.length-1,i+3)],turn=i<3||i>p.length-4?0:Math.abs(Math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])));cost.push(cost[i-1]+Math.hypot(b[0]-p[i-1][0],b[1]-p[i-1][1])*(1+turn*bend));}const all=cost.at(-1)||1;return cost.map(c=>c/all);}
export const slant=width=>[Math.SQRT1_2*width/2,-Math.SQRT1_2*width/2];
