import { exhibits, interiors } from './design.mjs';
const $ = (q) => document.querySelector(q);
const menu = $('#menu-button'),
  list = $('#menu-list'),
  guide = $('#guide'),
  launch = $('.guide-launch'),
  question = $('#question'),
  answer = $('#answer');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  list.hidden = true;
}
menu.onclick = () => {
  const open = list.hidden;
  menu.setAttribute('aria-expanded', String(open));
  list.hidden = !open;
};
list.addEventListener('click', closeMenu);
document.addEventListener('click', (e) => {
  if (!e.target.closest('header')) closeMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !list.hidden) {
    closeMenu();
    menu.focus();
  }
});
const hero = $('#hero-stage'),
  sculpture = $('#contact-stage'),
  guideStage = $('#guide-stage');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let studio,
  pending,
  epoch = 0,
  index = 0,
  target = '',
  guideState = 'DORMANT',
  records,
  replyId = 0,
  thinkingTimer,
  enterTime = 0;
const room = $('#room-stage');
let tour = false,
  roomIndex = 0,
  exploded = false;
const seen = new Set();
const constrained = navigator.connection?.saveData;
let still = false;
try {
  still = localStorage.getItem('workshop-still') === 'true';
} catch {}
const allowGL = () => !still && !motion.matches && !constrained;
const stillButton = $('.motion-setting');
function syncStill() {
  document.documentElement.toggleAttribute('data-still', still || motion.matches);
  stillButton.setAttribute('aria-pressed', String(still || motion.matches));
  stillButton.disabled = motion.matches;
  if ($('#tour')) $('#tour').hidden = !allowGL();
}
syncStill();
stillButton.onclick = () => {
  still = !still;
  try {
    localStorage.setItem('workshop-still', String(still));
  } catch {}
  syncStill();
  target = '';
  choose();
};
motion.addEventListener('change', syncStill);
function getStudio() {
  return (pending ??= import('./scene.mjs')
    .then((m) => (studio = m.createStudio()))
    .catch(() => null));
}
function status(note) {
  if ($('#interaction-note')) $('#interaction-note').textContent = note;
}
async function choose() {
  const kind = guide.open
    ? 'guide'
    : tour && seen.has(room)
      ? 'room'
      : seen.has(hero)
        ? 'hero'
        : seen.has(sculpture)
          ? 'contact'
          : '';
  const key =
    kind +
    (kind === 'hero' ? index : kind === 'room' ? roomIndex : '') +
    (allowGL() ? '' : 'still');
  if (key === target) return;
  target = key;
  const token = ++epoch;
  if (!kind || !allowGL()) {
    await studio?.show(null);
    if (!allowGL()) status('Studio render · use arrows to explore');
    return;
  }
  if(kind==='hero'&&!pending){await hero.querySelector('img').decode().catch(()=>{});await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));if(token!==epoch)return;}
  const runtime = await getStudio();
  if (token !== epoch) return;
  if (!runtime) {
    status('Studio render · use arrows to explore');
    return;
  }
  const node =
    kind === 'guide' ? guideStage : kind === 'contact' ? sculpture : kind === 'room' ? room : hero;
  if (kind === 'hero') status('Loading interactive exhibit…');
  await runtime.show(node, kind, kind === 'room' ? roomIndex : index);
  if (token !== epoch) return;
  if (kind === 'guide') runtime.state(guideState);
  if (kind === 'hero') runtime.inspect(exploded);
  if (kind === 'hero')
    status(
      node.classList.contains('live')
        ? 'Drag to rotate · Scroll to inspect'
        : 'Studio render · use arrows to explore',
    );
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) seen.add(e.target);
      else seen.delete(e.target);
    }
    choose();
  },
  { threshold: 0.02 },
);
for (const node of [hero, sculpture, room].filter(Boolean)) observer.observe(node);
motion.addEventListener('change', () => {
  target = '';
  choose();
});
if (hero) {
  hero.tabIndex = 0;
  hero.setAttribute('role', 'group');
  hero.setAttribute('aria-label', 'Engine exhibit. Use left and right arrow keys to rotate.');
  hero.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      studio?.turn(e.key === 'ArrowLeft' ? -0.3 : 0.3);
    }
  });
  hero.addEventListener('studio-failed', () => status('Studio render · use arrows to explore'));
  function switchExhibit(direction) {
    index = (index + direction + exhibits.length) % exhibits.length;
    const entry = exhibits[index];
    exploded = false;
    studio?.inspect(false);
    $('#inspect').setAttribute('aria-pressed', 'false');
    $('#inspect').innerHTML = 'Exploded view <span>＋</span>';
    $('#inspect').hidden = index !== 0;
    hero.classList.remove('exploded');
    hero.dataset.exhibit = String(index);
    hero.querySelector('img').srcset = index===0?'/media/aurel-small.webp 520w, /media/aurel.webp 1080w':'';
    hero.querySelector('img').src = entry.image;
    hero.querySelector('img').alt = entry.name + ' studio render';
    hero.setAttribute('aria-label', entry.name + '. Use left and right arrow keys to rotate.');
    $('#exhibit-name').textContent = entry.name;
    $('#exhibit-case').hidden = index !== 2;
    $('#exhibit-index').textContent = '0' + (index + 1) + ' / 03';
    $('#figure-code').textContent = entry.code;
    choose();
  }
  $('#previous').onclick = () => switchExhibit(-1);
  $('#next').onclick = () => switchExhibit(1);
  const inspect = $('#inspect'),
    tourBtn = $('#tour');
  inspect.onclick = () => {
    exploded = !exploded;
    inspect.setAttribute('aria-pressed', String(exploded));
    inspect.innerHTML = exploded
      ? 'Assembled view <span>−</span>'
      : 'Exploded view <span>＋</span>';
    studio?.inspect(exploded);
    hero.querySelector('img').srcset = exploded?'':'/media/aurel-small.webp 520w, /media/aurel.webp 1080w';
    hero.querySelector('img').src = exploded
      ? '/assets/models/intelligence-engine/thumb-exploded.webp'
      : exhibits[index].image;
    hero.classList.toggle('exploded', exploded);
  };
  function tourAvailability() {
    tourBtn.hidden = !allowGL();
  }
  tourAvailability();
  motion.addEventListener('change', tourAvailability);
  tourBtn.onclick = () => {
    tour = !tour;
    tourBtn.textContent = tour ? 'Exit 3D workshop ×' : 'Enter 3D workshop ↗';
    tourBtn.setAttribute('aria-pressed', String(tour));
    choose();
  };
  $('#room-stage').addEventListener('studio-failed', () => {
    tour = false;
    tourBtn.setAttribute('aria-pressed', 'false');
    tourBtn.textContent = 'Retry 3D workshop ↗';
    choose();
  });
  const viewButtons = [...document.querySelectorAll('.room-views button')],
    roomPoster = $('.about-image img');
  viewButtons.forEach(
    (button, i) =>
      (button.onclick = () => {
        roomIndex = i;
        roomPoster.src = interiors[i];
        if (tour) choose();
        roomPoster.alt = button.textContent + ' view of the workshop';
        viewButtons.forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)));
      }),
  );
  let scrollFrame = 0;
  const about = $('#about');
  function scroll() {
    scrollFrame = 0;
    if (!allowGL()) return;
    const rect = about.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0)
      about.style.setProperty(
        '--parallax',
        (((innerHeight / 2 - rect.top - rect.height / 2) / innerHeight) * 4).toFixed(2) + '%',
      );
  }
  addEventListener(
    'scroll',
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(scroll);
    },
    { passive: true },
  );
  if (matchMedia('(pointer:fine)').matches) {
    const feature = $('.feature');
    feature.onpointermove = (e) => {
      if (!allowGL()) return;
      const r = feature.getBoundingClientRect();
      feature.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 12 - 6 + 'px');
      feature.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 10 - 5 + 'px');
    };
    feature.onpointerleave = () => {
      feature.style.removeProperty('--mx');
      feature.style.removeProperty('--my');
    };
    const magnet = $('.actions .primary');
    magnet.onpointermove = (e) => {
      if (!allowGL()) return;
      const r = magnet.getBoundingClientRect();
      magnet.style.transform =
        'translate(' +
        (((e.clientX - r.left) / r.width) * 5 - 2.5) +
        'px,' +
        (((e.clientY - r.top) / r.height) * 4 - 2) +
        'px)';
    };
    magnet.onpointerleave = () => magnet.style.removeProperty('transform');
  }
}
const setState = (name) => {
  guideState = name;
  if (guide.open) studio?.state(name);
};
function lookup() {
  return (records ??= fetch('/knowledge.json')
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .catch((e) => {
      records = null;
      throw e;
    }));
}
launch.onclick = () => {
  guide.showModal();
  guideState = 'INITIALIZING';
  enterTime = performance.now();
  choose();
  lookup().catch(() => {});
  question.focus({ preventScroll: true });
};
guideStage.addEventListener('studio-ready', () => {
  if (performance.now() - enterTime > 2500 && guideState === 'INITIALIZING') guideState = 'IDLE';
});
$('.close-guide').onclick = () => guide.close();
guide.addEventListener('close', () => {
  ++replyId;
  clearTimeout(thinkingTimer);
  guideState = 'DORMANT';
  choose();
  launch.focus({ preventScroll: true });
});
guide.addEventListener('click', (e) => {
  if (e.target === guide) {
    const b = guide.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      guide.close();
  }
});
question.addEventListener('input', () => {
  ++replyId;
  clearTimeout(thinkingTimer);
  setState(question.value ? 'LISTENING' : 'IDLE');
});
const normalize = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const ignore = new Set(
  'what who has have he she his does the about tell me can i is for in a an and of mateos sharka how where you to with'.split(
    ' ',
  ),
);
async function respond(input) {
  const id = ++replyId;
  clearTimeout(thinkingTimer);
  setState('THINKING');
  try {
    const entries = await lookup();
    if (id !== replyId) return;
    const phrase = normalize(input),
      words = phrase.split(' ').filter((w) => w && !ignore.has(w));
    let best = null,
      score = 0;
    for (const r of entries) {
      const title = normalize(r[0]),
        terms = normalize(r[1]).split(' ');
      let value = words.reduce(
        (s, w) => s + (terms.includes(w) ? 2 : 0) + (title.split(' ').includes(w) ? 3 : 0),
        0,
      );
      if (phrase.includes(title)) value += 14;
      if (r[0] === 'About Mateos' && /who.*mateos|who is he|tell me about mateos/.test(phrase))
        value += 12;
      if (r[0] === 'Professional CV' && words.some((w) => ['resume', 'cv'].includes(w)))
        value += 14;
      if (value > score) {
        score = value;
        best = r;
      }
    }
    answer.replaceChildren();
    const p = document.createElement('p');
    p.textContent = best
      ? best[3]
      : 'I couldn’t find that in the portfolio records. Try a project name, research, education or contact.';
    answer.append(p);
    if (best) {
      const a = document.createElement('a');
      a.href = best[2];
      a.textContent = best[0] + ' ↗';
      a.onclick = () => guide.close();
      answer.append(a);
      setState('SPEAKING');
      thinkingTimer = setTimeout(() => {
        if (id === replyId) setState('SUCCESS');
      }, 900);
    } else setState('ERROR');
  } catch {
    if (id !== replyId) return;
    answer.textContent =
      'The portfolio index is unavailable. Use the site navigation or try again.';
    setState('ERROR');
  }
}
$('#guide-form').onsubmit = (e) => {
  e.preventDefault();
  if (question.value.trim()) respond(question.value.trim());
};
for (const b of document.querySelectorAll('.prompts button'))
  b.onclick = () => {
    question.value = b.textContent;
    respond(question.value);
  };
addEventListener('pagehide', (e) => {
  if (!e.persisted) {
    observer.disconnect();
    studio?.dispose();
  }
});

document.querySelectorAll('[data-part]').forEach((item) =>
  item.addEventListener('toggle', () => {
    if (item.open) {
      const n = Number(item.dataset.part),
        pin = $('#part-pin');
      pin.textContent = '0' + (n + 1);
      pin.style.left = [50, 60, 72][n] + '%';
      pin.style.top = [23, 49, 65][n] + '%';
    }
  }),
);
