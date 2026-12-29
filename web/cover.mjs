// The ink cover between the front page and the workshop. One page lets ink grow from the pressed link until it fills the
// screen, leaves a note for the next page, and goes there. The next page finds the note before its first paint, starts
// under the same ink, and lifts it when it has something to show. No note, no cover: direct visits never see it.
export const NOTES = { workshop: 'from-profile', profile: 'from-workshop' };
const BLUE_BLACK = '#1b2560', SLOW = 1000, GIVE_UP = 6000, STALE = 15000;

// ---- before the first paint: inline in <head>, so it must stay small and depend on nothing
const label = { workshop: 'opening the workshop…', profile: 'turning the page…' };
export function head(here) {
  const script = `(function(d,k){var v;try{v=(sessionStorage.getItem(k)||'').split('|');sessionStorage.removeItem(k)}catch(e){v=[]}
if(!/^#[0-9a-f]{6}$/.test(v[0])||Math.abs(Date.now()-v[1])>${STALE})return;
var c=parseInt(v[0].slice(1),16),light=(c>>16)*.3+(c>>8&255)*.59+(c&255)*.11>120,on=1;
d.style.setProperty('--cover',v[0]);d.style.setProperty('--cover-text',light?'#16161a':'#f6f2e9');d.dataset.cover='on';
function lift(){if(!on)return;on=0;clearTimeout(slow);clearTimeout(stop);d.dataset.cover='lift';setTimeout(function(){delete d.dataset.cover},520)}
var slow=setTimeout(function(){if(on)d.dataset.cover='slow'},${SLOW}),stop=setTimeout(lift,${GIVE_UP});
addEventListener('cover-lift',lift);addEventListener('pageshow',function(e){if(e.persisted){on=0;delete d.dataset.cover}})})(document.documentElement,'${NOTES[here]}')`;
  const style = `@font-face{font-family:Caveat;src:url(/fonts/caveat.woff2) format("woff2");font-weight:400 700;font-display:swap}
html[data-cover]::before{content:"";position:fixed;inset:0;z-index:2147483000;background:var(--cover);transition:opacity .5s ease}
html[data-cover=slow]::after{content:"${label[here]}";position:fixed;z-index:2147483001;left:50%;top:50%;transform:translate(-50%,-50%);padding-bottom:12px;white-space:nowrap;color:var(--cover-text);font:600 34px/1.2 Caveat,cursive;background:linear-gradient(currentColor,currentColor) 0 100%/100% 3px no-repeat;animation:cover-write 1.5s cubic-bezier(.45,0,.25,1) infinite}
html[data-cover=lift]::before{opacity:0;pointer-events:none}
@keyframes cover-write{from{background-size:0 3px}70%,to{background-size:100% 3px}}
@media (prefers-reduced-motion:reduce){html[data-cover]::before,html[data-cover]::after{display:none}}`;
  return `<style>${style}</style><script>${script}</script>`;
}

// ---- at run time
export const lift = () => dispatchEvent(new Event('cover-lift'));
const ink = () => { try { const v = localStorage.getItem('profile-ink'); if (/^#[0-9a-f]{6}$/.test(v)) return v; } catch {} return BLUE_BLACK; };
let blot = null, going = false, bail = 0;
export function reset() {
  clearTimeout(bail); blot?.remove(); blot = null; going = false;
  try { for (const k of Object.values(NOTES)) sessionStorage.removeItem(k); } catch {}
}
// Ink spreading over paper: a wobbling edge that smooths out as it reaches the corners, with a few drops ahead of it.
function grow(from, ms, colour) {
  const box = from.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + box.height / 2, w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 2);
  blot = document.createElement('canvas');
  blot.width = w * k; blot.height = h * k; blot.className = 'ink-blot'; blot.setAttribute('aria-hidden', 'true');
  blot.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000';
  document.documentElement.append(blot);
  const c = blot.getContext('2d'), far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.12;
  const drops = Array.from({ length: 9 }, (_, i) => ({ a: i * 2.4 + 1, d: 1.1 + (i * 37 % 17) / 70, r: 4 + (i * 53 % 11) }));
  c.scale(k, k); c.fillStyle = colour;
  return new Promise((done) => {
    const start = performance.now();
    const step = (now) => {
      if (!blot) return;
      const t = Math.min(1, Math.max(0, now - start) / ms), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, r = 6 + far * e;
      c.clearRect(0, 0, w, h); c.beginPath();
      for (let i = 0; i <= 150; i++) {
        const a = i / 150 * 2 * Math.PI, edge = r * (1 + .055 * Math.sin(3 * a + 1 + t) + .035 * Math.sin(7 * a - 2 * t) + .018 * Math.sin(13 * a + 4));
        c.lineTo(x + Math.cos(a) * edge, y + Math.sin(a) * edge);
      }
      c.fill();
      for (const q of drops) { c.beginPath(); c.arc(x + Math.cos(q.a) * r * q.d, y + Math.sin(q.a) * r * q.d, q.r * Math.min(1, t * 5), 0, 7); c.fill(); }
      if (t < 1) return requestAnimationFrame(step);
      c.fillRect(0, 0, w, h);
      requestAnimationFrame(() => done());
    };
    requestAnimationFrame(step);
  });
}
const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Plain left clicks and the Enter key only. Everything else, and every visitor who prefers less motion, gets an ordinary link.
export function connect(path, there, ms) {
  const link = (e) => { const a = e.target.closest?.('a[href]'); return a && a.getAttribute('href') === path && (!a.target || a.target === '_self') ? a : null; };
  document.addEventListener('click', async (e) => {
    const a = link(e);
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || quiet()) return;
    e.preventDefault();
    if (going) return;
    going = true;
    const colour = ink();
    await grow(a, ms, colour);
    if (!going) return;
    try { sessionStorage.setItem(NOTES[there], colour + '|' + Date.now()); } catch {}
    bail = setTimeout(reset, GIVE_UP);
    location.href = path;
  });
  // A visitor who points at the link will probably follow it: fetch that page's HTML, and nothing else.
  let fetched = false;
  const prefetch = (e) => {
    if (fetched || !link(e) || navigator.connection?.saveData) return;
    fetched = true;
    const l = document.createElement('link');
    if (l.relList?.supports?.('prefetch')) { l.rel = 'prefetch'; l.href = path; document.head.append(l); } else fetch(path, { priority: 'low' }).catch(() => {});
  };
  document.addEventListener('pointerover', prefetch, { passive: true });
  document.addEventListener('focusin', prefetch);
  document.addEventListener('touchstart', prefetch, { passive: true });
  addEventListener('pageshow', reset);
}
