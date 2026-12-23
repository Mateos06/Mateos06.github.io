// Where a visitor may stand, the order of the visit, and how to walk between any two places. Pure functions in metres; x across, z towards the gate.
import { route, area } from './fortress-paths.mjs';
import { createRail } from './rail.mjs';
export { facing } from './rail.mjs';
// Each stop: where to stand and what to look at. A small step to the side shows depth.
const stand={doom:[3.72,-.62],oncologic:[3.40,.60],agrosmart:[3.45,-.60],kantora:[3.70,.62],'white-lies':[3.50,.55],'brain-drain':[3.45,-.55],vroyt:[3.40,.62],energyshield:[3.60,-.62],graft:[3.62,.85],'smart-ambulance':[3.20,.55],uniassist:[3.36,-.45],paradigmcart:[3.36,-.45],'tei-snn':[3.42,.45],'tipping-point':[3.36,-.45]},
  look={doom:1.42,oncologic:1.12,agrosmart:1.08,kantora:1.30,'white-lies':1.18,'brain-drain':1.10,vroyt:.98,energyshield:1.22,graft:1.30,'smart-ambulance':.66,uniassist:.98,paradigmcart:.98,'tei-snn':1.06,'tipping-point':.88},
  eye={'smart-ambulance':2.02,vroyt:1.86};
export function createTour(plan,chambers){
  const A=plan.anchors,stops=[{id:'hall',kind:'hall',at:[0,1.92,12.05],to:[0,1.62,4.2]}];
  for(const c of chambers)for(const id of c.exhibits){const {p,f}=A['ex_'+id],[d,side]=stand[id];stops.push({id,kind:'exhibit',chamber:c.id,at:[p[0]+f[0]*d+f[2]*side,eye[id]||1.70,p[2]+f[2]*d-f[0]*side],to:[p[0],look[id],p[2]],face:f});}
  stops.push({id:'throne',kind:'throne',at:[0,1.62,-5.3],to:[0,2.42,-11.4]});
  const rail=createRail(stops,{way:route,keep:(a,b)=>a.chamber&&a.chamber===b.chamber});
  const nearest=(x,z)=>{let best=0,far=1e9;stops.forEach((s,i)=>{if(area(s.at[0],s.at[2])!==area(x,z))return;const d=Math.hypot(s.at[0]-x,s.at[2]-z);if(d<far){far=d;best=i;}});return far<1e9?best:stops.reduce((m,s,i)=>Math.hypot(s.at[0]-x,s.at[2]-z)<Math.hypot(stops[m].at[0]-x,stops[m].at[2]-z)?i:m,0);};
  return {...rail,nearest};
}
