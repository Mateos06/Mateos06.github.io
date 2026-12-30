import { mountJarvis } from './jarvis.mjs';
const $=s=>document.querySelector(s);
const menu=$('#menu-button'),list=$('#menu-list');
if(menu){
  const close=()=>{menu.setAttribute('aria-expanded','false');list.hidden=true;};
  menu.onclick=()=>{const open=list.hidden;list.hidden=!open;menu.setAttribute('aria-expanded',String(open));};
  list.addEventListener('click',close);document.addEventListener('click',e=>{if(!e.target.closest('header'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){close();menu.focus();}});
}
const chat=$('#guide')&&mountJarvis(state=>window.dispatchEvent(new CustomEvent('jarvis-state',{detail:state})));
if($('[data-play]'))import('./pages/play.mjs');
if($('#journey'))import('./journey.mjs').then(m=>m.start(chat));
if($('#fortress')&&!$('#journey'))import('./fortress-ui.mjs').then(m=>m.mount());
