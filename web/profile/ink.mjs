// The pen. It writes the greeting and the word once, by the clock; after that, scrolling is what moves it.
// Positions are document coordinates throughout, so the pen and its ink scroll with the paper and never slide apart.
import points from './props/points.json';
import { ICONS } from './content.mjs';
import { strokes, nib, curve, pace, slant } from './word.mjs';
import { connect, lift as liftCover } from '../cover.mjs';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(pointer: fine)').matches;
const INKS = [['blueblack', '#1b2560'], ['cobalt', '#2343c4'], ['tomato', '#ff5a36'], ['emerald', '#1f6f54']];
const store = { get(s, k) { try { return s().getItem(k); } catch { return null; } }, set(s, k, v) { try { s().setItem(k, v); } catch {} } };
const local = () => localStorage, session = () => sessionStorage;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
let ink = Math.max(0, INKS.findIndex(([, c]) => c === store.get(local, 'profile-ink')));
const colour = () => INKS[ink][1];

// ---- the paper: letters, layers, places
for (const el of $$('[data-write]')) {
  const text = el.textContent, hidden = document.createElement('span'), read = document.createElement('span');
  read.className = 'sr'; read.textContent = text; hidden.setAttribute('aria-hidden', 'true');
  text.split(' ').forEach((word, i) => {
    if (i) hidden.append(' ');
    const w = document.createElement('span'); w.className = 'w';
    for (const ch of word) { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; w.append(c); }
    hidden.append(w);
  });
  el.replaceChildren(read, hidden); el.classList.add('split');
}
const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), layer = document.createElement('div'), pen = new Image(), drop = document.createElement('i');
svg.setAttribute('class', 'ink-layer'); svg.setAttribute('aria-hidden', 'true');
layer.className = 'pen-layer'; layer.setAttribute('aria-hidden', 'true');
pen.className = 'pen'; pen.alt = ''; pen.src = '/profile/props/pen.webp'; drop.className = 'drop'; layer.append(pen, drop); document.body.append(svg, layer);
const hero = $('.hero'), hi = $('.hi'), word = $('.word'), doodle = $('.doodle'), bottle = $('.bottle'), clear = $('.clear'), seal = $('.seal');
// Layout places, untouched by tilts, rises and other transforms.
function place(el) { let x = 0, y = 0, e = el; for (; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight, r: x + el.offsetWidth, b: y + el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 }; }
let W = innerWidth, H = innerHeight, docH = 0, size = { k: 1 };
function measurePen() {
  const long = W < 760 ? 150 : W < 1100 ? 190 : 240, p = points.pen;
  size.k = long / Math.hypot(p.end[0] - p.nib[0], p.end[1] - p.nib[1]); size.w = p.width * size.k; size.h = p.height * size.k; size.x = p.nib[0] * size.k; size.y = p.nib[1] * size.k;
  pen.style.width = size.w + 'px'; pen.style.height = size.h + 'px'; pen.style.transformOrigin = `${size.x}px ${size.y}px`;
}

// ---- writing a line of letters: small cursive loops along the line, and each letter appears as the pen passes it
function lines(el) {
  const rows = [];
  for (const c of $$('.c', el)) { const p = place(c); let row = rows.at(-1); if (!row || Math.abs(row.y - p.y) > p.h * .5) rows.push(row = { y: p.y, h: p.h, x: p.x, chars: [] }); row.chars.push([c, p.cx]); row.end = p.r; }
  for (const r of rows) { r.len = r.end - r.x; r.mid = r.y + r.h / 2; r.r = r.h * .13; }
  return rows;
}
const loops = (l, t) => { const d = l.len * t, a = d / (1.15 * l.r); return [l.x + d - .45 * l.r * Math.sin(a), l.mid + l.r * Math.cos(a) - .3 * l.r]; };
function letters(l, t) { const at = l.x + l.len * t; for (const [c, x] of l.chars) { const on = t > 0 && (t >= 1 || at >= x); if (on !== c.on) { c.on = on; if (on) c.style.color = colour(); c.classList.toggle('on', on); } } }

// ---- the word, drawn with a slanted nib on canvas
const samples = Object.fromEntries(Object.keys(strokes).map((k) => { const p = curve(strokes[k], 1); return [k, { p, t: pace(p), at: 0, ink: null }]; }));
let box = null, wordK = 1;
const c2 = word.getContext('2d');
function ribbon(c, a, b, n, w) { c.beginPath(); c.moveTo(a[0] + n[0], a[1] + n[1]); c.lineTo(b[0] + n[0], b[1] + n[1]); c.lineTo(b[0] - n[0], b[1] - n[1]); c.lineTo(a[0] - n[0], a[1] - n[1]); c.closePath(); c.fill(); c.lineWidth = .7; c.stroke(); c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
const blob = (c, p, r) => { c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); };
function strokeTo(k, t) {
  const s = samples[k], n = slant(nib[k]); let i = s.at; if (t <= 0) return s.p[0];
  s.ink ??= colour(); c2.fillStyle = c2.strokeStyle = s.ink; c2.lineCap = 'round';
  if (!i && k !== 'dot') blob(c2, s.p[0], nib[k] * .2);
  while (i < s.p.length - 1 && s.t[i + 1] <= t + 1e-9) { ribbon(c2, s.p[i], s.p[i + 1], n, 1.6); i++; }
  if (i === s.p.length - 1 && s.at < i && k !== 'dot') blob(c2, s.p[i], nib[k] * .16);
  s.at = i; const a = s.p[i], b = s.p[Math.min(i + 1, s.p.length - 1)], f = b === a ? 0 : (t - s.t[i]) / Math.max(1e-6, s.t[i + 1] - s.t[i]); return [mix(a[0], b[0], f), mix(a[1], b[1], f)];
}
const inWord = ([x, y]) => [box.x + x * wordK, box.y + y * wordK];
function sizeWord() {
  box = place(word); wordK = box.w / 760; const d = Math.min(devicePixelRatio || 1, 2); word.width = Math.round(box.w * d); word.height = Math.round(box.h * d); c2.setTransform(wordK * d, 0, 0, wordK * d, 0, 0);
  for (const k of Object.keys(samples)) { const s = samples[k], t = s.at ? s.t[s.at] : 0; s.at = 0; strokeTo(k, t); }
}

// ---- drawing on the first screen
const dctx = doodle.getContext('2d'), scribbles = []; let drawing = null, hover = null;
const canDraw = mouse && !still;
function sizeDoodle() { const d = Math.min(devicePixelRatio || 1, 2); doodle.width = Math.round(hero.offsetWidth * d); doodle.height = Math.round(hero.offsetHeight * d); dctx.setTransform(d, 0, 0, d, hero.offsetWidth / 2 * d, 0); for (const s of scribbles) s.p.forEach((_, i) => scribble(s, i)); }
function scribble(s, i) { dctx.fillStyle = dctx.strokeStyle = s.ink; dctx.lineCap = 'round'; if (!i) blob(dctx, s.p[0], 2.4); else ribbon(dctx, s.p[i - 1], s.p[i], slant(8), 1.4); }
const onPaper = (e) => [e.pageX - hero.offsetWidth / 2, e.pageY];
if (canDraw) {
  hero.addEventListener('pointerdown', (e) => {
    if (e.button || e.pointerType === 'touch' || e.target.closest('a,button,h1,p')) return;
    e.preventDefault(); finishIntro(); hero.setPointerCapture(e.pointerId); drawing = { ink: colour(), p: [onPaper(e)] }; scribbles.push(drawing); scribble(drawing, 0); hover = [e.pageX, e.pageY]; clear.hidden = false; wake();
  });
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return; hover = [e.pageX, e.pageY];
    if (drawing) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = onPaper(q), l = drawing.p.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .8) { drawing.p.push(p); scribble(drawing, drawing.p.length - 1); } }
    wake();
  });
  for (const t of ['pointerup', 'pointercancel']) hero.addEventListener(t, () => { drawing = null; wake(); });
  hero.addEventListener('pointerleave', () => { hover = null; wake(); });
}
clear.onclick = () => { scribbles.length = 0; dctx.save(); dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, doodle.width, doodle.height); dctx.restore(); clear.hidden = true; };

// ---- everything the pen writes while the visitor scrolls: a list of pieces, one after another
let pieces = [], inks = new Map(), at = [0, 0], end = 0;
// Long lines are paced by how far down they lead, so the pen keeps its height in the window through the flat stretches.
function descent(pts, cum) { let c = 0; const all = [0]; for (let i = 1; i < pts.length; i++) all.push(c += Math.max(0, pts[i][1] - pts[i - 1][1]) + .2 * (cum[i] - cum[i - 1])); return all; }
const find = (list, v) => { let a = 0, b = list.length - 1; while (b - a > 1) { const m = a + b >> 1; list[m] <= v ? a = m : b = m; } return [a, b, clamp((v - list[a]) / Math.max(1e-6, list[b] - list[a]), 0, 1)]; };
function reach(p, t) { if (!p.cost || t <= 0 || t >= 1) return p.len * t; const [a, b, f] = find(p.cost, p.cost.at(-1) * t); return mix(p.cum[a], p.cum[b], f); }
function line(id, pts, more = {}) {
  let len = 0; const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const el = document.createElementNS(NS, 'path'); el.setAttribute('d', 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); el.style.strokeDasharray = `${len} ${len + 20}`; el.style.visibility = 'hidden'; svg.append(el);
  const down = Math.max(0, pts.at(-1)[1] - pts[0][1]), long = down > .45 * len && down > 40, budget = long ? down * .72 + 10 : len * .08 + down * .6;
  pieces.push({ id, kind: 'ink', y: pts[0][1], budget, len, cum, pts, el, ...(long || more.falls ? { fall: pts.at(-1)[1], drop: down, cost: descent(pts, cum) } : {}), ...more }); at = pts.at(-1);
}
function move(id, to) { const from = at, len = Math.hypot(to[0] - from[0], to[1] - from[1]); if (len < 1) return; pieces.push({ id, kind: 'move', y: Math.max(from[1], to[1]), budget: Math.min(12, len * .06), from, to, arc: Math.min(28, len * .2) }); at = to; }
function write(id, el, during) {
  const rows = lines(el), all = rows.reduce((n, r) => n + r.len, 0); let done = 0;
  rows.forEach((row, i) => { const before = done; move(`${id}-to-${i}`, loops(row, 0)); pieces.push({ id: `${id}-${i}`, kind: 'write', y: row.mid, budget: row.len * .17, row, during: during && ((t) => during((before + row.len * t) / all)) }); at = loops(row, 1); done += row.len; });
  return rows;
}
// A loose line to the next thing, swaying left and right, with one loop in the middle of the long ones.
function thread(id, to, { side = -1, via, lane, fromLeft = true, loop = true, above = 0, drop: under = 0 } = {}) {
  // After a line of writing, the ink first turns under it, so it never strikes the words out.
  const from = at, tall = to[1] - from[1], ctrl = under ? [from, [from[0] + under * .34, from[1] + under * .42], [from[0] + under * .1, from[1] + under]] : [from], sway = Math.min(70, W * .06, Math.abs(tall) * .16);
  const goal = fromLeft ? [Math.max(9, to[0] - 58), to[1] - Math.min(64, tall * .22)] : to;
  if (lane !== undefined) { const n = Math.max(2, Math.round(tall / 170)); ctrl.push([mix(from[0], lane, .8), from[1] + under + 9]); for (let i = 1; i <= n; i++) ctrl.push([lane + (i % 2 ? 4 : -4), mix(from[1] + under + 24, to[1] - 70, i / n)]); }
  else if (via) ctrl.push(...via);
  else { const n = Math.max(1, Math.round(tall / 190)); for (let i = 1; i <= n; i++) { const t = i / (n + 1); ctrl.push([clamp(mix(from[0], goal[0], t) + side * (i % 2 ? 1 : -1) * sway, 12, W - 12), mix(from[1] + under, goal[1], t)]); } }
  if (fromLeft) { if (lane === undefined) ctrl.push(goal); ctrl.push([Math.max(8, to[0] - 24), to[1] - 5]); }
  if (above) ctrl.push([to[0] - 4, to[1] - above]);
  ctrl.push(to); let p = curve(ctrl, 5).map(([x, y]) => [clamp(x, 5, W - 5), y]);
  if (loop && lane === undefined && tall > 250 && p.length > 60) {
    const m = Math.round(p.length * (via ? .72 : .5)), R = clamp(W * .03, 15, 24), n = Math.round(R * .36), a = p[m - n], b = p[m + n], d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], ring = [];
    for (let i = 1; i < 64; i++) { const s = i / 64, q = 2 * Math.PI * (s * s * (3 - 2 * s)), u = p[Math.floor(m - n + s * 2 * n)], v = p[Math.ceil(m - n + s * 2 * n)], f = s * 2 * n % 1; ring.push([mix(u[0], v[0], f) + t[0] * R * Math.sin(q) - t[1] * R * (1 - Math.cos(q)), mix(u[1], v[1], f) + t[1] * R * Math.sin(q) + t[0] * R * (1 - Math.cos(q))]); }
    p = [...p.slice(0, m - n + 1), ...ring, ...p.slice(m + n)];
  }
  line(id, p, { falls: tall > 60 });
}
// Once round and a little more, never quite the same radius.
const ring = (cx, cy, rx, ry, start = -Math.PI / 2, seed = 0) => Array.from({ length: 100 }, (_, i) => { const t = i / 99, a = start + t * 1.12 * 2 * Math.PI, k = 1 + .04 * Math.sin(a * 2.3 + seed) + .05 * t; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
const toggle = (el, name) => { let was; return (on) => { if (on !== was) { was = on; el.classList.toggle(name, on); } }; };
const pencil = document.createElementNS(NS, 'path');
const traced = (d) => { pencil.setAttribute('d', d); const n = pencil.getTotalLength(), k = Math.max(2, Math.ceil(n / 1.2)); return Array.from({ length: k + 1 }, (_, i) => { const p = pencil.getPointAtLength(n * i / k); return [p.x, p.y]; }); };

// Where every section lies. The height of the page alone is not enough: one section can lose a line while another gains one.
const shape = () => $$('main>section').map((s) => s.offsetTop + ' ' + s.offsetHeight).join(); let drawn = '';
function build() {
  W = root.clientWidth; H = innerHeight; pieces = []; svg.replaceChildren(); svg.style.height = layer.style.height = '0px'; docH = root.scrollHeight; svg.style.height = layer.style.height = docH + 'px'; measurePen(); sizeWord(); sizeDoodle();
  const phone = W <= 760, lane = phone ? 11 : undefined, left = (row) => [Math.max(phone ? 14 : 20, row.x - (phone ? 6 : 26)), row.mid];
  at = inWord(samples.swoosh.p.at(-1));
  const heading = (id, opts) => { const s = $('#' + id), h = $('h2', s), on = toggle(s, 'on'); thread('thread-' + id, left(lines(h)[0]), { lane, ...opts }); return write('write-' + id, h, (t) => on(t >= .35)); };
  // Who: the heading, a note with an arrow to the photo, a line down past the photo to the ground it stands on, four numbers.
  heading('about');
  const me = place($('.me img')), note = write('note', $('.note'))[0], nose = phone ? [me.x + me.w * .33, me.y + me.w * .26] : [me.x + me.w * .35, me.y + me.w * .26];
  move('nod-to', [note.end + 6, note.mid + 4]); line('nod', curve([[note.end + 6, note.mid + 4], [note.end + 34, note.mid + 10], [nose[0] - 14, nose[1] - 40], nose], 3)); move('nod-head-to', [nose[0] - 15, nose[1] - 7]); line('nod-head', [[nose[0] - 15, nose[1] - 7], nose, [nose[0] + 5, nose[1] - 17]]);
  const side = Math.min(W - 8, me.r + (phone ? 16 : 22)), floor = me.b + 7; move('past-to', [me.x + me.w * .8, me.y + 6]);
  line('past', curve([[me.x + me.w * .8, me.y + 6], [me.r - 4, me.y + me.w * .2], [side, me.y + me.h * .34], [side - 7, me.y + me.h * .62], [side + 3, me.b - 60], [me.r + 3, floor - 4]], 4), { falls: true });
  line('ground', curve([[me.r + 3, floor - 4], [me.cx, floor + 3], [me.x - 14, floor - 3], ...(phone ? [] : [[me.x + 10, floor + 7], [me.cx, floor + 11], [me.r - 22, floor + 6]])], 4));
  const story = place($('.about-text')).b, one = left(lines($('.big'))[0]);
  thread('past-text', one, phone ? { lane } : { loop: false, via: [[me.r + 2, floor + 34], [me.r - 30, mix(floor, story, .6) + 30], [me.cx - 40, Math.max(story, floor + 20) + 38], [mix(me.x, one[0], .5), Math.max(story, floor + 20) + 50]] });
  $$('.numbers li').forEach((li, i) => { const on = toggle(li, 'on'); write('number-' + i, $('.big', li), (t) => on(t > .2)); });
  // The road: a line from year to year, with a ring around every stop.
  // The pen leaves every list from underneath it, so its line never runs through the words.
  const leave = (id, s, x = 46) => { const q = place($(s)); move(id, [q.x + x, q.b + 14]); };
  leave('numbers-end', '.numbers', phone ? 46 : 420); heading('journey', { loop: !phone }); const stops = $$('.stop'), dots = stops.map((s) => place($('.dot', s)));
  stops.forEach((s, i) => {
    const d = dots[i], pts = ring(d.cx, d.cy, 8, 8, -Math.PI / 2, i), on = toggle(s, 'on');
    if (i) { const p = dots[i - 1], tall = d.cy - p.cy, bend = phone ? 3 : 9, from = [p.cx, p.cy + 10]; move('road-to-' + i, from); line('road-' + i, curve([from, [p.cx + bend, p.cy + tall * .3], [d.cx - bend, p.cy + tall * .68], pts[0]], 4), { falls: true }); }
    else { const h = lines($('#journey h2')).at(-1); thread('road-0', pts[0], { side: 1, lane, fromLeft: false, loop: false, above: phone ? 0 : 46, drop: h.h * .6 }); }
    line('stop-' + i, pts); write('year-' + i, $('.year', s)); write('road-title-' + i, $('h3', s), (t) => on(t > .1));
  });
  const past = dots.at(-1); move('road-end', [past.cx, past.cy + 10]);
  heading('process'); const process = lines($('#process h2')).at(-1).h;
  $$('.step').forEach((s, i) => {
    const n = place($('.num', s)), r = 46, pts = ring(n.cx, n.cy, r, r, -Math.PI / 2, i), h = $('h3', s), on = toggle($('p', s), 'on'), b = place($('.icon', s)), k = 2;
    thread('thread-step-' + i, pts[0], { side: i % 2 ? 1 : -1, fromLeft: false, loop: !phone, above: phone ? 0 : 44, drop: i ? 0 : process * .6 }); line('circle-' + i, pts);
    write('step-' + i, h, (t) => on(t > .1));
    ICONS[s.querySelector('.icon').dataset.icon].forEach((d, j) => { const p = traced(d).map(([x, y]) => [b.x + x * k, b.y + y * k]); move(`icon-${i}-${j}-to`, p[0]); line(`icon-${i}-${j}`, p); });
    move(`leave-${i}`, [b.cx + (phone ? 26 : 0), b.b + 8]);
  });
  const rows = heading('work'), last = rows.at(-1), under = last.y + last.h - 2, cards = $$('.card'), wide = place($('.cards'));
  const rule = curve([[last.x - 4, under + 3], [mix(last.x, last.end, .3), under - 2], [mix(last.x, last.end, .65), under + 4], [last.end + 12, under - 3]], 4); move('rule-to', rule[0]); line('rule', rule);
  const edge = phone ? W - 9 : Math.min(W - 16, wide.r + 34); let row = -1;
  cards.forEach((c, i) => {
    const p = place(c), x = p.r - (phone ? 26 : 20), y = p.y - 20, tick = curve([[x - 15, y - 3], [x - 5, y + 9], [x + 17, y - 21]], 2), on = toggle(c, 'in');
    if (p.y > row + 40 && row >= 0) thread('thread-card-' + i, tick[0], { via: phone ? [[edge, at[1] + 60], [edge - 3, mix(at[1], tick[0][1], .55)], [edge, tick[0][1] - 60]] : [[edge, at[1] + 70], [edge - 6, mix(at[1], y, .5)], [edge - 30, y - 34], [mix(edge, x, .5), y - 26]], fromLeft: false, loop: false }); else move('tick-to-' + i, tick[0]);
    row = p.y; line('tick-' + i, tick, { during: (t) => on(t > 0) });
  });
  // Awards: from the last card around the edge to the heading, then place by place.
  const h = $('#awards h2'), first = lines(h)[0], foot = place($('.more')), won = toggle($('#awards'), 'on');
  thread('thread-awards', left(first), { via: phone ? [[edge, at[1] + 70], [edge - 3, mix(at[1], foot.b, .5)], [edge, foot.b - 10], [W * .5, foot.b + 56]] : [[edge, at[1] + 80], [edge - 14, mix(at[1], foot.b, .6)], [edge - 40, foot.b + 14], [mix(edge, first.x, .5), foot.b + 74], [first.x - 70, mix(foot.b + 74, first.mid, .6)]] });
  write('write-awards', h, (t) => won(t >= .35));
  $$('.prize').forEach((li, i) => { const on = toggle(li, 'on'); write('prize-' + i, $('.medal', li), (t) => on(t > .3)); });
  // Papers: a pencil mark down the margin of each.
  leave('awards-end', '.prizes', phone ? 46 : 130); heading('papers');
  $$('.paper').forEach((a, i) => { const q = place(a), x = Math.max(9, q.x - (phone ? 12 : 26)), on = toggle(a, 'on'), top = [x + 2, q.y + 4]; if (i) move('mark-to-' + i, top); else thread('mark-to-0', top, { lane, side: 1, fromLeft: false, loop: false, above: phone ? 0 : 40, drop: lines($('#papers h2')).at(-1).h * .6 }); line('mark-' + i, curve([top, [x - 3, q.y + q.h * .3], [x + 3, q.y + q.h * .66], [x - 1, q.b - 4]], 4), { falls: true, during: (t) => on(t > .02) }); });
  heading('toolbox', { loop: false });
  let shelf = 0;
  $$('.drawer').forEach((d, i) => {
    const on = toggle(d, 'on'), q = place(d), to = left(lines($('h3', d))[0]);
    if (phone) { if (i) move('drawer-side-' + i, [lane - 2, at[1] + 22]); thread('thread-drawer-' + i, to, { lane, drop: i ? 0 : 34 }); }
    else if (i && q.y > shelf + 40) { const rim = Math.min(W - 16, wide.r + 30); thread('thread-drawer-' + i, to, { loop: false, via: [[rim, at[1] + 60], [rim - 5, mix(at[1], q.y, .5)], [rim - 34, q.y - 46], [mix(rim, to[0], .5), q.y - 40], [to[0] + 10, q.y - 34]] }); }
    shelf = q.y; write('drawer-' + i, $('h3', d), (t) => on(t > .2));
  });
  // The CV: a heading and an arrow to the button that downloads it.
  const sheet = place($('.sheet')); leave('toolbox-end', '.drawers', phone ? 46 : 380); heading('cv');
  const get = place($('.cv-links .pill')), words = place($('.cv-text')), aim = [get.x + get.w * .5, get.y - 14], away = [at[0] + 10, at[1] + 6]; move('get-to', away); line('get', curve([away, [mix(away[0], aim[0], .3) + 40, mix(away[1], aim[1], .35)], [aim[0] + 26, mix(away[1], aim[1], .66)], aim], 3)); move('get-head-to', [aim[0] - 9, aim[1] - 14]); line('get-head', [[aim[0] - 9, aim[1] - 14], aim, [aim[0] + 14, aim[1] - 10]]);
  const night = $('.night'), base = phone ? place(night).b + 14 : Math.max(sheet.b, words.b), bye = $('#contact h2'), hello = lines(bye)[0]; move('cv-end', phone ? [W - 9, get.cy] : [words.x + 150, words.b + 18]);
  thread('thread-contact', left(hello), phone ? { via: [[W - 7, mix(get.cy, base, .5)], [W - 11, base + 10], [W * .5, base + 36]] } : {}); const seen = toggle(night, 'on'); pieces.at(-1).during = (t) => seen(t > .3);
  const on = toggle($('#contact'), 'on'); write('write-contact', bye, (t) => on(t >= .35));
  const b = place($('.hello .pill')), tip = [b.cx + b.w * .22, b.y - 27], s = [at[0] + 10, at[1] + 2], swing = clamp(Math.max(s[0], tip[0]) + 54, 0, W - 14);
  move('arrow-to', s); line('arrow', curve([s, [mix(s[0], swing, .8), mix(s[1], tip[1], .22)], [mix(tip[0], swing, .55), mix(s[1], tip[1], .68)], tip], 3)); move('arrow-head-to', [tip[0] - 7, tip[1] - 15]); line('arrow-head', [[tip[0] - 7, tip[1] - 15], tip, [tip[0] + 16, tip[1] - 8]]);
  const loop = ring(b.cx, b.cy, b.w / 2 + (phone ? 13 : 24), b.h / 2 + 15, -1.1, 2); move('hello-to', loop[0]); line('hello', loop);
  const beside = b.r + 190 < W, hx = beside ? b.r + 74 : W / 2 + 62, hy = beside ? b.cy : b.b + 74, q = 1.15;
  // A paper plane, folded in one stroke: the message is on its way. On phones it lands right of the seal, so the resting pen leaves the button free.
  const folds = [[-6, 5], [27, -19], [-25, -5], [-6, 5], [3, 22], [27, -19]], plane = folds.slice(1).flatMap((b, i) => Array.from({ length: 14 }, (_, j) => [hx + q * mix(folds[i][0], b[0], (j + (i ? 1 : 0)) / (i ? 14 : 13)), hy + q * mix(folds[i][1], b[1], (j + (i ? 1 : 0)) / (i ? 14 : 13))]));
  const home = place($('#contact')), press = toggle(seal, 'on'); seal.style.left = hx + (beside ? 78 : -84) - 38 - home.x + 'px'; seal.style.top = hy - 40 - home.y + 'px'; move('plane-to', plane[0]); line('plane', plane, { during: (t) => press(t >= .98) });
  // Lay the pieces end to end along the scroll.
  // Headings, circles and icons cost more scroll than they are tall, so the pen falls behind there. Each long line down then ends
  // exactly level with its place on the page: faster than the scroll when the pen is late, slower when it is early.
  drawn = shape(); end = 0; for (const p of pieces) { p.start = Math.max(end, p.y - 60); if (p.fall) p.budget = clamp(p.fall - 60 - p.start, p.drop * .26, p.drop); end = p.start + p.budget; }
}
function target() { const s = scrollY, most = docH - H; if (s < 2) return -1; return Math.max(s + .62 * H, end - (most - 20 - s) * 2.5); }
function spot(p, t) {
  if (p.kind === 'write') return loops(p.row, t);
  if (p.kind === 'move') { const e = ease(t); return [mix(p.from[0], p.to[0], e), mix(p.from[1], p.to[1], e) - Math.sin(Math.PI * e) * p.arc]; }
  const [a, b, f] = find(p.cum, reach(p, t)); return [mix(p.pts[a][0], p.pts[b][0], f), mix(p.pts[a][1], p.pts[b][1], f)];
}
// Shows every piece as far as the ink has come, and says where that leaves the pen.
function show(v) {
  let now = null, last = null;
  for (const p of pieces) {
    const t = clamp((v - p.start) / p.budget, 0, 1);
    if (t !== p.t) {
      if (p.kind === 'ink') { if (!t) { inks.delete(p.id); p.el.style.visibility = 'hidden'; } else { if (!p.t) { if (!inks.has(p.id)) inks.set(p.id, colour()); p.el.style.stroke = inks.get(p.id); p.el.style.visibility = ''; } p.el.style.strokeDashoffset = p.len - reach(p, t); } }
      else if (p.kind === 'write') letters(p.row, t);
      p.during?.(t); p.t = t;
    }
    if (t >= 1) last = p; else if (t > 0 && !now) now = p;
  }
  if (now) return { p: spot(now, now.t), down: now.kind !== 'move', piece: now.id };
  return last ? { p: spot(last, 1), down: false, piece: last.id } : null;
}

// ---- sequences by the clock: the introduction, and a dip in the bottle
const travel = (a, b, t, arc = 28) => { const e = ease(t); return [mix(a[0], b[0], e), mix(a[1], b[1], e) - Math.sin(Math.PI * e) * arc]; };
let intro = null, dipping = null, rest = null;
function sequence(steps) { let i = 0, from = null; return (dt) => { while (i < steps.length) { from = (from ?? 0) + dt; const s = steps[i], t = Math.min(1, from / s[0]), r = s[1](t); if (t < 1) return r; dt = from - s[0]; from = 0; i++; if (i === steps.length) return r; } return null; }; }
function tilted(p) { const b = place(hi), a = -2 * Math.PI / 180, x = p[0] - b.cx, y = p[1] - b.cy; return [b.cx + x * Math.cos(a) - y * Math.sin(a), b.cy + x * Math.sin(a) + y * Math.cos(a)]; }
const reveal = (now) => $$('.reveal').forEach((e, i) => { e.style.transitionDelay = now ? '0s' : i * .14 + 's'; e.classList.add('in'); });
function finishIntro() { if (!intro) return; intro = null; written(); reveal(true); wake(); }
function written() { for (const r of lines(hi)) letters(r, 1); for (const k of Object.keys(samples)) strokeTo(k, 1); rest = inWord(samples.swoosh.p.at(-1)); store.set(session, 'profile-written', '1'); setTimeout(() => { if (shape() !== drawn) rebuild(); }); }
function startIntro() {
  const row = lines(hi)[0], a = tilted(loops(row, 0)), z = tilted(loops(row, 1)), edge = (k, i) => inWord(samples[k].p.at(i)), from = [W + 130, a[1] - 90];
  const up = (p) => ({ p, down: false }), draw = (k, t) => ({ p: inWord(strokeTo(k, t)), down: true }), hop = (s, p, q, arc) => [s, (t) => up(travel(p, q, t, arc))];
  at = from; set(from);
  intro = sequence([hop(.7, from, a, 40), [1.1, (t) => { letters(row, t); return { p: tilted(loops(row, t)), down: true }; }], hop(.45, z, edge('cap', 0)), [.7, (t) => draw('cap', t)], hop(.2, edge('cap', -1), edge('main', 0)), [3, (t) => draw('main', t)], hop(.22, edge('main', -1), edge('cross', 0)), [.35, (t) => draw('cross', t)], hop(.22, edge('cross', -1), edge('dot', 0)), [.12, (t) => draw('dot', t)], hop(.22, edge('dot', -1), edge('swoosh', 0)), [1, (t) => draw('swoosh', t)]]);
}
const image = (name) => { const i = new Image(); i.src = `/profile/props/bottle-${name}.webp`; return i; };
function dressBottle() { $('img', bottle).src = image(INKS[ink][0]).src; const m = points.bottle, r = $('.ring', bottle); r.style.top = m.ink.c[1] / m.height * 100 + '%'; r.style.left = m.ink.c[0] / m.width * 100 + '%'; r.style.width = m.ink.rx / m.width * 150 + '%'; r.style.height = m.ink.ry / m.height * 150 + '%'; }
function dip() {
  const next = (ink + 1) % INKS.length; if (still) return; if (dipping) return; finishIntro(); image(INKS[next][0]);
  const b = place(bottle), m = points.bottle, k = b.w / m.width, x = b.x + m.ink.c[0] * k, y = b.y + m.ink.c[1] * k, above = [x, y - 74], under = [x, y + 11], ringEl = $('.ring', bottle), from = [...pen.at]; let changed = false;
  const up = (p) => ({ p, down: false, still: true });
  dipping = { surface: y, run: sequence([[.55, (t) => up(travel(from, above, t, 46))], [.26, (t) => up(travel(above, under, t, 0))], [.2, () => {
    if (!changed) { changed = true; ink = next; store.set(local, 'profile-ink', colour()); dressBottle(); ringEl.classList.remove('go'); void ringEl.offsetWidth; ringEl.classList.add('go'); } return up(under); }],
  [.34, (t) => up(travel(under, above, t, 0))], [.42, (t) => { drop.style.visibility = t < 1 ? 'visible' : 'hidden'; drop.style.background = colour(); drop.style.transform = `translate(${x - 4.5}px,${mix(above[1] - 2, y - 10, t * t)}px) scale(${Math.min(1, .4 + t * 3)})`; return up(above); }]]) };
  wake();
}
bottle.onclick = dip;

// ---- the pen itself
let lift = 1, angle = 0, speed = 0, before = null, shade = -1; pen.at = [-400, -400];
function set(p) { pen.at = [...p]; before = null; }
function carry(goal, dt) {
  const f = dt * 60, q = pen.at, old = q[0], keep = .45 ** f;
  // Lifted, it eases after its target like a hand. Pressed down, it stays on the ink; what is left of the last hop fades out.
  if (goal.down && before) { q[0] = goal.p[0] + (q[0] - before[0]) * keep; q[1] = goal.p[1] + (q[1] - before[1]) * keep; } else { q[0] = mix(goal.p[0], q[0], keep); q[1] = mix(goal.p[1], q[1], keep); }
  before = goal.p; pen.gap = goal.down ? Math.hypot(goal.p[0] - q[0], goal.p[1] - q[1]) : 0; const up = goal.down ? 0 : 1; lift = mix(up, lift, .68 ** f); if (Math.abs(up - lift) < .004) lift = up;
  speed = mix((q[0] - old) / Math.max(f, .2), speed, .86 ** f); angle = mix(clamp(goal.still ? 0 : speed * .75, -9, 9), angle, .88 ** f);
  const raise = goal.still ? 0 : lift * 12; pen.style.transform = `translate(${(q[0] - size.x).toFixed(2)}px,${(q[1] - size.y - raise).toFixed(2)}px) rotate(${angle.toFixed(2)}deg)`;
  const s = Math.round(lift * 20) / 20; if (s !== shade) { shade = s; pen.style.filter = `drop-shadow(${(1.5 + 9 * s).toFixed(1)}px ${(2 + 15 * s).toFixed(1)}px ${(1.5 + 6.5 * s).toFixed(1)}px rgba(22,22,26,${(.46 - .24 * s).toFixed(2)}))`; }
  const deep = dipping ? q[1] - dipping.surface : 0; pen.style.clipPath = deep > 0 ? `inset(-60px -60px ${(size.h - size.y + deep).toFixed(1)}px -60px)` : '';
  return Math.hypot(goal.p[0] - q[0], goal.p[1] - q[1]) > .08 || Math.abs(angle) > .05 || lift !== up;
}
let v = -1, ticking = false, clock = 0, state = null;
function wake() { if (ticking || still) return; ticking = true; clock = 0; requestAnimationFrame(frame); }
function frame(now) {
  const dt = clock ? Math.min(.05, (now - clock) / 1000) : 1 / 60; clock = now; let goal = null, busy = false;
  if (intro) { goal = intro(dt); if (goal && samples.swoosh.at >= samples.swoosh.p.length - 1) { intro = null; written(); reveal(false); } busy = true; }
  const to = target(); if (to < 0 && v >= 0) { v = mix(pieces[0].start - 1, v, .78 ** (dt * 60)); if (v < pieces[0].start) v = -1; busy = true; }
  else if (to >= 0) { if (v < 0) v = pieces[0].start; v = mix(to, v, .78 ** (dt * 60)); if (Math.abs(to - v) < .15) v = to; else busy = true; }
  state = show(v);
  if (dipping) { const g = dipping.run(dt); if (g) goal = g; else dipping = null; busy = true; }
  if (!goal) goal = drawing ? { p: hover, down: true } : !state && hover ? { p: hover, down: false } : state || { p: rest, down: false };
  if (carry(goal, dt)) busy = true;
  if (busy || drawing) requestAnimationFrame(frame); else ticking = false;
}
// For the browser checks: where the pen is, and what it is doing.
window.inkState = () => ({ nib: [...pen.at], gap: pen.gap, lift, piece: state?.piece || (intro ? 'intro' : dipping ? 'dip' : 'rest'), goal: state?.p, down: Boolean(state?.down), done: pieces.filter((p) => p.t >= 1).length, of: pieces.length, ink: colour(), inks: Object.fromEntries(inks), intro: Boolean(intro), still });

// ---- start
connect('/workshop/', 'workshop', 600);
const scrolled = () => { root.classList.toggle('scrolled', scrollY > 8); if (scrollY > 2) finishIntro(); wake(); };
addEventListener('scroll', scrolled, { passive: true });
addEventListener('keydown', finishIntro); $('.nav').addEventListener('pointerdown', finishIntro);
dressBottle();
function rebuild() { if (intro) { finishIntro(); } const old = v; build(); rest = inWord(samples.swoosh.p.at(-1)); if (still) { root.classList.add('settled'); show(Infinity); return; } const to = target(); v = to < 0 ? -1 : to; if (old < 0 && to < 0) v = -1; show(v); wake(); }
let timer, width = 0;
addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (root.clientWidth === width && Math.abs(innerHeight - H) < 130) { H = innerHeight; docH = root.scrollHeight; wake(); return; } width = root.clientWidth; rebuild(); }, 150); });
const settle = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await Promise.race([Promise.all([document.fonts.load('600 40px Caveat'), document.fonts.load('400 40px Instrument')]), settle(2500)]).catch(() => {});
  build(); width = root.clientWidth; rest = inWord(samples.swoosh.p.at(-1)); scrolled();
  if (still) { written(); reveal(true); show(Infinity); }
  else {
    const seen = scrollY > 2 || location.hash.length > 1 || store.get(session, 'profile-written');
    if (seen) { written(); set(rest); reveal(true); const to = target(); if (to >= 0) v = to; } else startIntro();
    await Promise.race([pen.decode().catch(() => {}), settle(2500)]); pen.style.visibility = 'visible'; wake();
  }
  requestAnimationFrame(() => requestAnimationFrame(liftCover));
  // Late fonts can move the lines. Measure again when they arrive.
  document.fonts.addEventListener?.('loadingdone', () => { if (!intro && shape() !== drawn) rebuild(); });
})();
const watcher = new ResizeObserver(() => { if (!intro && drawn && shape() !== drawn) { clearTimeout(timer); timer = setTimeout(rebuild, 150); } });
$$('main>section').forEach((s) => watcher.observe(s));
