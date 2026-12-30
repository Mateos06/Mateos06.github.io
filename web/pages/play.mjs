// Makes the drawings on the project and research pages move: the shared demo controls on one side, the drawing on the other.
import { mountConsole } from '../fortress-console.mjs';
import { chart } from './charts.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, all = JSON.parse(document.querySelector('#play-data').textContent);
let trip = 0;
function drive(van) {
  const track = document.createElementNS('http://www.w3.org/2000/svg', 'path'); track.setAttribute('d', van.dataset.route); const long = track.getTotalLength(), mine = ++trip; let t0;
  const put = (k) => { const p = track.getPointAtLength(long * k); van.setAttribute('transform', `translate(${p.x} ${p.y})`); };
  if (still) return put(1); put(0);
  requestAnimationFrame(function go(t) { if (mine !== trip || !van.isConnected) return; t0 ??= t; const k = Math.min(1, (t - t0) / 1800); put(k * k * (3 - 2 * k)); if (k < 1) requestAnimationFrame(go); });
}
for (const play of document.querySelectorAll('[data-play]')) {
  const id = play.dataset.play, picture = play.querySelector('.chart'), data = all[id];
  mountConsole(play.querySelector('.console'), { id, data, change(s) { picture.innerHTML = chart(id, s, data); const van = s.trips && picture.querySelector('.van'); if (van) drive(van); } });
}
