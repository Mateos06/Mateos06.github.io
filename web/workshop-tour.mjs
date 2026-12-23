// The walk through the workshop: where a visitor stands at each stop, and how page scrolling maps onto it. No three.js here, so the page can use it before the 3D loads.
import { createRail, smooth } from './rail.mjs';
import plan from './workshop-plan.json';
const A=plan.anchors,desk=i=>{const {p,f}=A['r'+i];return {at:[p[0]+f[0]*2.35,1.64,p[2]+f[2]*2.35],to:[p[0],1.62,p[2]]};};
export const research=['research-agrosmart-paper','research-tei','research-white-lies','research-brain-drain','research-tipping','research-oncologic','research-agrosmart-journal'];
const slugs=['research','tei-snn-study','white-lies-study','brain-drain-study','tipping-point-study','oncologic-study','agrosmart-journal'];
// id is also the address of the stop on the page; group is its entry in the station directory.
export const stops=[
  {id:'entrance',at:[0,1.70,15.7],to:[0,1.95,0]},{id:'about',at:[-1.35,1.60,10.45],to:[-3.9,1.50,8.2]},{id:'heart',at:[0,1.90,-5.7],to:[0,2.45,-12.4]},{id:'arm',at:[-1.15,1.52,-6.1],to:[-4.85,1.50,-4.85]},{id:'work',at:[11.15,1.60,-8.38],to:[13.3,1.47,-8.6]},
  ...slugs.map((id,i)=>({id,study:research[i],group:'research',...desk(i)})),
  {id:'recognition',at:[5.30,1.52,11.12],to:[7.5,1.33,11.6]},{id:'jarvis',at:[1.95,1.66,5.15],to:[0,1.44,2.6]},{id:'contact',at:[-9.5,1.72,.75],to:[-10.5,1.80,.33]}];
const corners={about:[[0,12.6],[-.5,11.4]],heart:[[-.8,8.6],[-1.8,5.2],[-2.0,2.6],[-1.6,0],[-.3,-3.4]],work:[[1.2,-7.6],[5.2,-8.6],[8.6,-8.6]],research:[[11.0,-6.7],[12.4,-5.5],[13.45,-4.6]],recognition:[[12.2,8.6],[9.4,8.55],[7.2,8.6],[5.2,9.6]],jarvis:[[3.2,9.2],[2.3,6.8]],contact:[[0,4.9],[-2.4,3.4],[-5.2,1.0],[-7.4,.5],[-8.6,.5]]};
export const rail=createRail(stops,{way:(a,b,i)=>[a,...(corners[stops[i].id]||[]),b],keep:(a,b)=>a.group&&a.group===b.group,least:6,most:14});
export const marks=rail.U.map(u=>u/rail.total),index=id=>stops.findIndex(s=>s.id===id);
// The camera slows down in front of each view, so scrolling feels like walking up to things rather than past them.
export function walk(p){const v=Math.min(1,Math.max(0,p))*rail.total,i=rail.leg(v),e=rail.U[i+1]-rail.U[i],t=(v-rail.U[i])/e;return {u:rail.U[i]+(t+(smooth(t)-t)*.86)*e,stop:t<.5?i:i+1};}
// 1 in front of a view, 0 between two views. Captions and displays fade with it.
export function presence(u){const i=rail.leg(u),t=(u-rail.U[i])/(rail.U[i+1]-rail.U[i]),near=Math.min(t,1-t);return {stop:t<.5?i:i+1,near:1-smooth((near-.075)/.17),side:t<.5?t:t-1};}
export const lamps=plan.lights,anchors=A,layout=plan;
