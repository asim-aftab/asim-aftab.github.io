const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const btn = (text, fn, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b; };
const C = {sun: '#ffc53d', sky: '#2cbccb', mint: '#d9f3f5', pink: '#28a9b7', orange: '#ffe7ae', lilac: '#8b98ff'};
const tint = (e, c) => { e.style.setProperty('--c', c); return e; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, clamp = t => Math.max(0, Math.min(1, t));

/* ---------- opening: each small door hides one thing, the front door has them all ---------- */
{
  const street = $('#doors'), THINGS = [['Benefits', 'Your health', 'Covered', C.lilac], ['Pay', 'Your payslip', '3,800', C.sun], ['Leave', 'You have left', '12 days', C.mint], ['Learning', 'Courses due', '2', C.pink], ['Records', 'Your address', 'Up to date', C.orange], ['Goals', 'This year', '3 goals', C.sky]], doors = [];
  const fact = ([, line, big], tag) => { const f = el('div', '', tag); f.append(el('span', line), el('b', big)); return f; };
  const add = (name, c, inside, label) => { const d = tint(el('div', '', 'door'), c), room = el('div', '', 'room'), leaf = tint(el('div', '', 'leaf'), c), hit = btn('', () => { stop(); sfx.door(); open(d.classList.contains('on') ? null : d); }, 'knock'); leaf.append(el('span', name)); room.append(inside); hit.setAttribute('aria-label', label); hit.setAttribute('aria-expanded', 'false'); d.append(room, leaf, hit); street.append(d); doors.push(d); return d; };
  const small = t => add(t[0], t[3], tint(fact(t, 'one'), t[3]), `${t[0]}. ${t[1]}: ${t[2]}`);
  THINGS.slice(0, 3).forEach(small);
  const all = el('div', '', 'all'); [1, 2, 3, 4, 5, 0].forEach((k, i) => { const f = tint(fact(THINGS[k], ''), THINGS[k][3]); f.style.setProperty('--i', i); all.append(f); });
  const main = add('What do you need?', '#ffffff', all, 'The front door. ' + THINGS.map(t => `${t[1]}: ${t[2]}`).join('. ')); main.classList.add('main');
  THINGS.slice(3).forEach(small);
  const open = d => doors.forEach(x => { x.classList.toggle('on', x === d); x.lastChild.setAttribute('aria-expanded', String(x === d)); });
  /* plays by itself, one door after another, until someone opens a door */
  let timer = 0, at = 0, seen = true, rang = 0; /* left to themselves, the doors are only heard once round */ const stop = () => { clearTimeout(timer); timer = -1; };
  const next = () => { if (timer === -1) return; const turn = [...doors.filter(d => d !== main && d.offsetWidth), main]; if (seen && !document.hidden) { if (sfx.on() && rang < turn.length) { rang++; sfx.door(); if (at === turn.length - 1) sfx.later(300, s => s.done()); } open(turn[at % turn.length]); at = (at + 1) % turn.length; } timer = setTimeout(next, at === 0 ? 4600 : 1500); };
  if (calm) { open(main); timer = -1; } else { new IntersectionObserver(e => seen = e[0].isIntersecting).observe(street); timer = setTimeout(next, 500); }
}

/* ---------- twelve things move house as you scroll ---------- */
const scrolled = [];
{
  const box = $('#move'), was = box.querySelector('.was>div'), now = box.querySelector('.now>div'), T = ['Payslip', 'Leave', 'Address', 'Learning', 'Goals', 'Benefits', 'Tax form', 'Sick days', 'Job history', 'Certificates', 'Reviews', 'Insurance'], cols = Object.values(C), order = [3, 0, 4, 2, 5, 1];
  const rooms = Array.from({length: 6}, () => { const r = el('section'); r.append(el('div'), el('div')); now.append(r); return r; });
  const items = T.map((t, i) => { const a = el('div'); was.append(a); const e = tint(el('em', t), cols[i % 6]); box.append(e); return {e, a, b: rooms[order[i % 6]].children[i < 6 ? 0 : 1], d: ((i * 5) % 12) / 12}; });
  const home = counted((n, was) => { if (n > was) n === T.length ? sfx.done() : sfx.knock(n, .28); });
  scrolled.push(() => { let there = 0; const o = box.getBoundingClientRect(), p = calm ? 1 : clamp((innerHeight * .5 - o.top) / (innerHeight * .44)); items.forEach(({e, a, b, d}) => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), t = ease(clamp(p * 1.7 - d * .7)), m = (x, y) => x + (y - x) * t; if (t > .97) there++; e.style.width = m(A.width, B.width) + 'px'; e.style.height = m(A.height, B.height) + 'px'; e.style.transform = `translate(${m(A.left, B.left) - o.left}px,${m(A.top, B.top) - o.top}px) rotate(${Math.sin(t * Math.PI) * (d * 16 - 8)}deg)`; }); home(there); });
}

/* ---------- words, then prototypes ---------- */
$$('.tabs button').forEach((b, i, all) => b.onclick = () => { sfx.swish(.24, .2); sfx.pop(i * 2 + 2); $('#proof').dataset.level = i; all.forEach(x => x.setAttribute('aria-pressed', String(x === b))); });

/* ---------- 250 people, one door ---------- */
{
  const c = $('#crowd'), g = c.getContext('2d'), rnd = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); }, cols = Object.values(C).filter(x => x !== C.sky);
  const steps = counted((n, was) => { if (n > was) n === 24 ? sfx.done() : sfx.pop(n % 5 + n / 6 | 0, .14); });
  scrolled.push(() => {
    const box = c.getBoundingClientRect(); if (box.bottom < -50 || box.top > innerHeight + 50) return;
    const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
    const p = calm ? .45 : clamp((innerHeight * .85 - box.top) / (innerHeight * .75)); steps(Math.floor(p * 24)); const dh = h * .86, dw = Math.min(w * .34, dh * .62), dx = w - dw - 4, s = w < 600 ? .62 : 1;
    g.fillStyle = '#14182b'; g.beginPath(); g.roundRect(dx, h - dh, dw, dh + 10, [10, 10, 0, 0]); g.fill();
    const folk = Array.from({length: 250}, (_, i) => { const x0 = rnd(i) * (dx - 30 * s) + 8, y0 = h - 6 - rnd(i + 400) * h * .62, t = ease(clamp(p * 1.55 - (1 - x0 / dx) * .5 - rnd(i + 90) * .05)), k = i % 25, x1 = dx + dw * .1 + (k % 13) / 12 * dw * .8, y1 = h - 8 - Math.floor(i / 13) / 19 * dh * .72; return {x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.abs(Math.sin(t * 22)) * 4 * (t < 1), c: cols[i % 5]}; }).sort((a, b) => a.y - b.y);
    folk.forEach(f => { g.fillStyle = f.c; g.strokeStyle = '#14182b'; g.lineWidth = 1.6 * s; g.beginPath(); g.roundRect(f.x - 7 * s, f.y - 17 * s, 14 * s, 17 * s, [7 * s, 7 * s, 2, 2]); g.fill(); g.stroke(); g.beginPath(); g.arc(f.x, f.y - 22 * s, 5.5 * s, 0, 7); g.fill(); g.stroke(); });
  });
}
{ let due = 0; const run = () => { due = 0; scrolled.forEach(f => f()); }, ask = () => { if (!due) due = requestAnimationFrame(run); }; addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask); new ResizeObserver(ask).observe(document.body); run(); }

/* ---------- the demo: one Monday, from Sam to Maya to Leo ---------- */
const stage = $('#stage'), steps = $$('.steps button'), SAM = ['Find Sam’s payslip.', 'Book two days off.', 'Change Sam’s address.'];
let before = 0;
function part(i, moved) { steps.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); stage.replaceChildren(); [oldWay, newWay, manager, joiner][i](); if (moved) { stage.scrollIntoView({behavior: calm ? 'instant' : 'smooth', block: innerWidth <= 820 ? 'start' : 'nearest'}); stage.querySelector('h3').focus({preventScroll: true}); } }
steps.forEach((b, i) => b.onclick = () => part(i, true));
/* one task at a time; every tile answers on itself */
function run(tasks, tiles, bar, finish) {
  let n = 0, taps = 0; const title = el('h3'), note = el('p'), text = el('div'), count = el('output'); title.tabIndex = -1; title.setAttribute('aria-live', 'polite'); text.append(title, note); bar.append(text, count);
  const ask = () => { title.textContent = tasks[n]; note.textContent = `Task ${n + 1} of ${tasks.length}`; }; ask(); count.textContent = '0 taps';
  return (job, answer, reset) => {
    if (n === tasks.length) { sfx.pop(3); answer(false); return; }
    taps++; count.textContent = taps === 1 ? '1 tap' : taps + ' taps';
    if (job !== n) { sfx.no(); answer(false); return; }
    sfx.yes(n + 3); answer(true); tiles().forEach(t => t.disabled = true); n++;
    setTimeout(() => {
      tiles().forEach(t => t.disabled = false); reset(); if (n < tasks.length) { ask(); return; } sfx.done();
      count.remove(); const [t, l, label, next] = finish(taps); title.textContent = t; note.textContent = l; const b = btn(label, next, 'solid'); bar.append(b); if (stage.contains(b)) { b.focus({preventScroll: true}); if (innerWidth <= 820) stage.scrollIntoView({behavior: calm ? 'instant' : 'smooth'}); }
    }, 1100);
  };
}
function oldWay() {
  const bar = el('div', '', 'task'), six = el('div', '', 'six'); stage.append(bar, six);
  const tap = run(SAM, () => [...six.children], bar, t => { before = t; return [`Done, in ${t} taps.`, 'Sam had to guess which system to open.', 'Now try the new way', () => part(1, true)]; });
  [['Pay Centre', C.sun], ['My Records', C.pink, 0], ['Time Sheets', C.mint], ['My Profile', C.lilac], ['Team Calendar', C.sky, 1], ['Service Desk', C.orange, 2]].forEach(([name, c, job]) => { const b = tint(btn('', () => { if (b.className) return; tap(job, ok => { b.lastChild.textContent = ok ? 'Found it' : 'Not here'; b.className = ok ? 'yes' : 'no'; }, () => [...six.children].forEach(x => { x.className = ''; x.lastChild.textContent = ''; })); }), c); b.append(el('span', name), el('em')); six.append(b); });
}
/* a home page: every card opens. [name, first line, what it shows when opened, colour, task number] */
function home(hello, cards, tasks, finish) {
  const bar = el('div', '', 'task'), zone = el('div', '', 'zone'), hi = el('div', '', 'hi'), grid = el('div', '', 'cards'); hi.append(el('h3', hello), el('b', 'HR Zone')); zone.append(hi, grid); stage.append(bar, zone);
  const tap = run(tasks, () => [...grid.children], bar, finish);
  cards.forEach(([name, line, shows, c, job], i) => { const k = tint(btn('', () => { if (k.classList.contains('done')) return; if (k.classList.contains('peek')) { k.classList.remove('peek'); k.lastChild.textContent = line; return; } tap(job, ok => { k.lastChild.textContent = shows; k.classList.add(ok ? 'done' : 'peek'); }, () => {}); }, 'card fill'), c); k.style.setProperty('--i', i); k.append(el('b', name), el('small', line)); grid.append(k); });
}
const newWay = () => home('Good morning, Sam', [['My payslip', 'December is ready', 'You get 3,800', C.sun, 0], ['Book leave', '12 days left', '24 and 25 December, sent to Maya', C.mint, 1], ['Change my address', 'Last changed in 2021', 'New address saved', C.orange, 2], ['My learning', '2 courses due', 'Security, then Presenting', C.pink], ['My goals', '3 this year', '1 done, 2 to go', C.lilac], ['My benefits', 'Choose by 31 January', 'Health, dental, travel', C.sky]], SAM,
  t => [before > t ? `${t} taps. The old way took ${before}.` : `Done, in ${t} taps.`, 'Sam’s two days off now need a yes from Maya, Sam’s manager.', 'Open Maya’s page', () => part(2, true)]);
const manager = () => home('Good morning, Maya', [['My team', '6 people', '5 in today, 1 on leave', C.orange], ['Leave to approve', '1 request', 'Sam, 24 and 25 December. Approved', C.mint, 0], ['Team goals', '2 need a check-in', 'Priya and Tom, this week', C.lilac], ['New joiner', '1 person today', 'Leo starts today', C.sky, 1], ['My payslip', 'December is ready', 'Opened', C.sun], ['Team learning', '4 courses due', 'All due in January', C.pink]], ['Approve Sam’s two days off.', 'See who joins Maya’s team today.'],
  () => ['Sam gets the two days off.', 'It’s the same home page, but Maya’s has what a manager needs. Now see what Leo gets on day one.', 'Open Leo’s page', () => part(3, true)]);
const joiner = () => home('Welcome, Leo', [['Sign your contract', 'Waiting for you', 'Signed', C.sky, 0], ['Your first course', 'Takes an hour', 'Security training', C.pink], ['Meet your buddy', 'Someone from your team', 'Sam, at 10 am', C.mint, 1], ['Bank details', 'Needed for your pay', 'Added', C.sun], ['Your address', 'Check it’s right', 'It’s right', C.orange], ['Your benefits', 'Choose in 30 days', 'Health, dental, travel', C.lilac]], ['Sign Leo’s contract.', 'Find out who Leo’s buddy is.'],
  () => ['Leo’s buddy is Sam.', 'Sam, Maya and Leo all used one home page, and each saw what they needed.', 'Start again', () => { before = 0; part(0, true); }]);
part(0);
