const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const COLORS = Object.fromEntries(PILLARS.map(p => [p.id, p.color]));
/* turns "{W:some words}" into plain text plus the marked parts */
const parse = note => note.split(/(\{\w-?:[^}]*\})/).filter(Boolean).map(s => { const m = s.match(/^\{(\w)(-?):([^}]*)\}$/); return m ? {text: m[3], id: m[1], grow: !!m[2]} : {text: s}; });
const DATA = NOTES.map(parse), of = id => DATA.map((parts, i) => ({parts, i})).filter(n => n.parts.some(p => p.id === id));

/* ---------- opening ---------- */
{
  const DULL = ['Good job', 'Well done', 'Great work', 'Good job', 'Nice one', 'All good', 'Good job', 'Well done'], USEFUL = ['Stayed calm when the plan changed', 'Found every mistake', 'Share a first draft sooner', 'Asked what she could do better', 'Tells you when something won’t work', 'Keeps the tracker easy to read', 'Raise the risk earlier', 'Helped two new people settle in'];
  const wall = $('#slips'), W = 168, rows = 8, cols = Math.ceil(innerWidth / W) + 2; let used = 0;
  for (let r = 0; r < rows; r++) { const d = el('div'); d.style.setProperty('--x', -((r * 97) % 150) - 20 + 'px'); for (let c = 0; c < cols; c++) { const s = el('span', DULL[(r * 3 + c * 5) % 8]); d.append(s); } wall.append(d); }
  const turn = s => { if (!s || s.className) return; const i = used++; s.textContent = USEFUL[i % 8]; s.style.setProperty('--c', PILLARS[i % 6].color); s.className = 'on'; sfx.pop(i, .2); };
  wall.onpointerover = e => turn(e.target.closest('span'));
  const near = () => $$('#slips span').filter(s => { const b = s.getBoundingClientRect(); return !s.className && b.left > 10 && b.right < innerWidth - 10 && b.bottom < innerHeight; });
  if (calm) { const n = near(); [1, 4, 9].forEach(i => turn(n[i])); } else { let left = 5; const t = setInterval(() => { const n = near(); turn(n[Math.floor(Math.random() * n.length)]); if (!--left) clearInterval(t); }, 850); }
}

/* ---------- one year of feedback, 1,150 marks ---------- */
{
  const c = $('#year'), g = c.getContext('2d');
  const draw = () => { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; c.width = w * r; c.height = h * r; g.scale(r, r); let cols = Math.ceil(Math.sqrt(1150 * w / h * 1.4)); const rows = Math.ceil(1150 / cols), sx = w / cols, sy = h / rows; g.fillStyle = '#c5c8d1'; for (let i = 0; i < 1150; i++) { const x = (i % cols) * sx, y = Math.floor(i / cols) * sy; g.fillRect(x, y, sx * .68, Math.max(1.5, sy * .14)); g.fillRect(x, y + sy * .3, sx * .42, Math.max(1.5, sy * .14)); } };
  new ResizeObserver(draw).observe(c);
}

/* ---------- drag to write more ---------- */
{
  const TEXT = 'Good job. You ran the client workshop calmly when the plan changed, and explained the new timeline so clearly that everyone left knowing what to do. Next time, share the notes a little sooner.';
  const FINDS = [['calmly when the plan changed', 'Strength: stays calm', '#36c3cc'], ['explained the new timeline so clearly', 'Strength: explains things clearly', '#5a94ff'], ['everyone left knowing what to do', 'Theme: leads others', '#fff0cf'], ['share the notes a little sooner', 'Growth: share notes sooner', '#bad2ff']].map(([q, t, c]) => ({q, t, c, a: TEXT.indexOf(q), z: TEXT.indexOf(q) + q.length}));
  const list = $('#found ul'), items = FINDS.map(f => { const l = el('li', f.t); l.style.setProperty('--c', f.c); l.setAttribute('aria-hidden', 'true'); list.append(l); return l; }), range = $('#len');
  range.max = TEXT.length;
  const show = () => { const n = +range.value, said = $('#said'); said.textContent = ''; let at = 0; FINDS.forEach((f, i) => { const on = n >= f.z; if (on) { said.append(TEXT.slice(at, f.a)); const m = el('mark', f.q); m.style.setProperty('--c', f.c); said.append(m); at = f.z; } if (items[i].classList.contains('on') !== on) { items[i].classList.toggle('on', on); items[i].setAttribute('aria-hidden', String(!on)); } }); said.append(TEXT.slice(at, n)); $('#n').textContent = n + (n === 1 ? ' character' : ' characters'); range.setAttribute('aria-valuetext', `${n} characters, ${items.filter(i => i.className).length} of 4 found`); };
  const more = counted(() => sfx.key()), hits = counted((n, was) => { if (n > was) sfx.yes(n + 1); }); range.oninput = () => { show(); more(+range.value); hits(items.filter(i => i.className).length); }; show(); more(+range.value); hits(0);
}

/* ---------- the prototype ---------- */
const lab = $('#try'), notes = $('#notes'), board = $('#board'), rows = $('#rows'), side = $('#side'), fly = $('#fly');
let pick = null, thin = false, bricks = [], clock = 0, spent = 0;
DATA.forEach(n => notes.append(el('p', n.map(p => p.text).join(''))));
PILLARS.forEach(p => {
  const b = el('button', '', 'row'), t = el('span', '', 'track'), peers = el('em'); b.type = 'button'; b.dataset.id = p.id; peers.style.setProperty('--p', p.peers * 5 + '%'); t.append(peers); b.append(el('b', p.name), t, el('strong')); b.onclick = () => { if (!thin) { sfx.pop(PILLARS.indexOf(p) + 2); open(pick === p.id ? null : p.id, true); } }; rows.append(b); p.row = b; p.track = t; p.hits = of(p.id);
  p.hits.forEach((n, k) => { const i = el('i'); i.style.setProperty('--c', p.color); fly.append(i); bricks.push({i, p, k, n: n.i}); });
});
const say = (title, line) => { $('#ask').textContent = title; $('#say').textContent = line; };
function label() { PILLARS.forEach(p => { const v = thin ? 0 : p.hits.length * 5; p.row.querySelector('strong').textContent = v + '%'; p.row.setAttribute('aria-label', `${p.name}: in ${v}% of Priya’s feedback, ${p.peers * 5}% for her peers`); p.row.setAttribute('aria-pressed', String(pick === p.id)); p.row.disabled = thin; }); }
/* each brick is one piece of feedback; this puts them in their rows */
function settle() { const o = board.getBoundingClientRect(); bricks.forEach(b => { const t = b.p.track.getBoundingClientRect(), w = t.width / 20; b.w = w - 2; b.h = t.height; b.i.style.width = b.w + 'px'; b.i.style.height = b.h + 'px'; b.x = t.left - o.left - 2 + b.k * w + 1; b.y = t.top - o.top - 2; if (!thin) b.i.style.transform = `translate(${b.x}px,${b.y}px)`; b.i.style.opacity = thin ? 0 : 1; }); }
function open(id, focus) {
  pick = id; side.textContent = ''; side.scrollTop = 0; label();
  if (thin) { side.append(el('h3', 'Themes'), el('p', 'No clear theme.'), el('h3', 'Strengths'), el('p', 'None found.'), el('h3', 'Growth area'), el('p', 'None found.')); return; }
  if (!id) { side.append(el('h3', 'Strengths'), el('p', 'Priya brings teams together and keeps calm when plans change. People trust her numbers and her clear explanations.'), el('h3', 'Growth area'), el('p', 'People would like to see her work earlier, and hear about risks before they affect the date.'), el('p', 'Tap a theme to read the words behind it.', 'small')); return; }
  const p = PILLARS.find(x => x.id === id); side.style.setProperty('--c', p.color); side.append(el('h3', p.name), el('p', `These are the words behind this theme: ${p.hits.length} of 20.`));
  p.hits.forEach(n => { const q = el('blockquote'); n.parts.forEach(s => q.append(s.id === id ? el('mark', s.text) : s.text)); side.append(q); });
  const back = el('button', 'Back to the summary', 'back'); back.onclick = () => { open(null); p.row.focus({preventScroll: true}); }; side.append(back);
  if (focus && innerWidth <= 820) side.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'});
}
const stop = () => { clearInterval(clock); $('#pace')?.remove(); };
function start() { stop(); lab.dataset.step = 'start'; thin = false; $('#min').setAttribute('aria-checked', 'true'); notes.hidden = false; board.hidden = $('#rule').hidden = true; $('.acts').hidden = false; $('#readall').hidden = false; say('You’re Priya’s career coach.', 'Her review is tomorrow, and she has 20 pieces of feedback.'); }
function readAll() {
  lab.dataset.step = 'read'; say('20 to read.', 'What are her strengths? Where should she grow?'); $('.acts').hidden = true; spent = 0;
  const bar = el('div'), t = el('span', 'Reading for 0:00'), b = el('button', 'Show me the insights'); bar.id = 'pace'; b.type = 'button'; b.onclick = insights; bar.append(t, b); $('#stage').append(bar); clock = setInterval(() => { spent++; sfx.tick(spent % 2 * .4, .5); t.textContent = `Reading for ${Math.floor(spent / 60)}:${String(spent % 60).padStart(2, '0')}`; }, 1000); notes.setAttribute('tabindex', '-1'); notes.style.outline = 'none'; notes.focus({preventScroll: true});
}
const LANDS = 600;
function insights() {
  const from = [...notes.children].map(n => n.getBoundingClientRect()), took = spent; stop(); lab.dataset.step = 'insights'; $('.acts').hidden = true; notes.hidden = true; board.hidden = $('#rule').hidden = false;
  say('Here’s what people keep saying about Priya.', 'Each block is one piece of feedback. The black line shows her peers.'); $('#moral').textContent = 'Now swap her feedback for “good job”.'; open(null); label();
  if (lab.getBoundingClientRect().top < -40 || took) lab.scrollIntoView({behavior: 'instant', block: 'start'});
  $('#ask').focus({preventScroll: true}); settle(); if (calm) { sfx.done(); return; } sfx.swish(.3, .4); PILLARS.forEach((p, i) => p.hits.forEach((n, k) => sfx.later(k * 35 + i * 60 + LANDS, s => s.knock(i + k % 3, .16)))); sfx.later(2100, s => s.done());
  const o = board.getBoundingClientRect(); bricks.forEach(b => { const r = from[b.n], y = Math.max(-60, Math.min(o.height, r.top - o.top + 40)); b.i.style.transition = 'none'; b.i.style.transform = `translate(${Math.max(0, Math.min(o.width - 40, r.left - o.left + 40))}px,${y}px) scale(1.6) rotate(${(b.n * 37) % 24 - 12}deg)`; }); void fly.offsetWidth;
  bricks.forEach(b => { b.i.style.transition = ''; b.i.style.transitionDelay = b.k * 35 + PILLARS.indexOf(b.p) * 60 + 'ms'; b.i.style.transform = `translate(${b.x}px,${b.y}px)`; }); setTimeout(() => bricks.forEach(b => b.i.style.transitionDelay = ''), 1900);
}
$('#readall').onclick = readAll; $('#show').onclick = insights; $('#over').onclick = () => { start(); lab.scrollIntoView({behavior: calm ? 'auto' : 'smooth'}); $('#show').focus({preventScroll: true}); };
$('#min').onclick = () => {
  thin = !thin; $('#min').setAttribute('aria-checked', String(!thin)); open(null); label(); $('#moral').textContent = thin ? 'That’s why the 180 characters came first.' : 'Now swap her feedback for “good job”.';
  thin ? say('Twenty people said “good job”.', 'There’s nothing here to learn from.') : say('Here’s what people keep saying about Priya.', 'Each block is one piece of feedback. The black line shows her peers.');
  if (lab.getBoundingClientRect().top < -160) lab.scrollIntoView({behavior: 'instant', block: 'start'});
  if (thin) { sfx.swish(.3, .3); for (let i = 0; i < 6; i++) sfx.later(140 + i * 80, s => s.block(5 - i)); } else { for (let i = 0; i < 8; i++) sfx.later(120 + i * 55, s => s.knock(i, .22)); sfx.later(700, s => s.yes()); }
  if (thin) bricks.forEach(b => { b.i.style.transitionDelay = b.k * 18 + 'ms'; b.i.style.transform = `translate(${b.x}px,${b.y + 260}px) rotate(${(b.k * 53) % 80 - 40}deg)`; b.i.style.opacity = 0; }); else { bricks.forEach(b => b.i.style.transitionDelay = b.k * 18 + 'ms'); settle(); }
};
new ResizeObserver(() => { if (!board.hidden) settle(); }).observe(rows);

/* ---------- result ---------- */
{ const r = $('#result'); if (!calm) { r.classList.add('wait'); const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { r.classList.remove('wait'); o.disconnect(); sfx.swish(.3, .7); sfx.later(800, s => s.done()); } }, {threshold: .4}); o.observe($('#bars')); } }
