/* one person, drawn as a profile photo; w is how far the frame is on */
function face(g, x, y, r, c, w, back) { g.lineWidth = Math.max(1.4, r * .06); g.strokeStyle = C.ink; g.fillStyle = back; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = C.ink; g.beginPath(); g.arc(x, y - r * .2, r * .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + r * .82, r * .58, r * .6, 0, 0, 7); g.fill(); g.restore(); if (w > 0) { const t = r * .3 * w; g.strokeStyle = c; g.lineWidth = t; g.beginPath(); g.arc(x, y, r - t / 2, 0, 7); g.stroke(); g.lineWidth = Math.max(1.4, r * .06); g.strokeStyle = C.ink; g.beginPath(); g.arc(x, y, r - t, 0, 7); g.stroke(); } g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }

/* ---------- opening: a frame spreads from person to person ---------- */
{
  const c = $('#wall'), waves = []; let now = 0, turn = 0, last = -9, cell = 100, cols = 1, rows = 1, off = 0;
  const colours = ['#ffd23f', '#5a94ff', '#30c088', '#918ff7', '#36c3cc'];
  let heard = 0; /* one wave that starts by itself is heard, and every tap; the rest stay quiet */
  const start = (col, row, tapped) => { if (tapped || sfx.on() && !heard++) { sfx.roll(.4); for (let i = 0; i < 9; i++) sfx.later(520 + i * i * 9 + i * 170, s => s.pop(i, .22 - i * .015)); } waves.push({col, row, t: now, c: colours[turn++ % 5]}); if (waves.length > 2) waves.shift(); last = now; };
  board(c, (g, w, h, t) => {
    now = t; const small = w < 700; cell = small ? 62 : Math.max(92, w / 15); cols = Math.ceil(w / cell) + 1; rows = Math.ceil(h / (cell * .92)); off = (w - (cols - 1) * cell) / 2;
    if (!waves.length) start(small ? 2 : Math.floor(cols * .3), 1); else if (!calm && now - last > 7.5) start(Math.floor(rnd(turn) * (cols - 2)) + 1, Math.floor(rnd(turn + 50) * Math.max(1, rows - 1)));
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = off + k * cell + (r % 2 ? cell / 2 : 0), y = cell * .52 + r * cell * .92; let col = null, on = 0, pop = 0;
      waves.forEach(v => { const d = Math.hypot(k + (r % 2) / 2 - v.col - (v.row % 2) / 2, r - v.row), a = clamp(((calm ? 2.2 : now - v.t) - d * .52 - (d ? .5 + rnd(k * 9 + r) * .5 : 0)) * 3); if (a > 0) { if (a < 1) pop = Math.sin(a * Math.PI) * .12; if (a >= .5 || !col) { col = v.c; on = a; } } });
      face(g, x, y, cell * .41 * (1 + pop), col || '#fff', on, '#fff');
    }
  }, true);
  c.onclick = e => { const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, row = Math.max(0, Math.min(rows - 1, Math.round((y - cell * .52) / (cell * .92)))); start(Math.round((x - off - (row % 2 ? cell / 2 : 0)) / cell), row, true); };
}

/* ---------- 75 hours, filled as you scroll ---------- */
{ const box = $('#hours'), all = Array.from({length: 75}, () => { const i = el('i'); box.append(i); return i; }), tock = counted((n, was) => { if (n > was) n === 75 ? sfx.done() : sfx.tick(n / 75, .8); }), fill = () => { const n = Math.round(travelled(box, .9, .55) * 75); tock(n); all.forEach((e, i) => e.className = i < n ? 'on' : ''); }; addEventListener('scroll', fill, {passive: true}); fill(); }

/* ---------- the demo ---------- */
const FRAMES = [['Yellow', '#ffd23f'], ['Blue', '#5a94ff'], ['Green', '#30c088'], ['Orange', '#ff8552'], ['Purple', '#918ff7']];
const stage = $('#stage'), mine = {words: 'Learn for 10 minutes a day', c: FRAMES[0][1], round: true, photo: null};
const asim = new Image(); asim.src = 'asim.webp';
/* the frame on a photo: 800 by 800, the photo itself is never changed */
function drawFrame(cv) {
  cv.width = cv.height = 800; const g = cv.getContext('2d'), R = 392, band = 92, pic = mine.photo || (asim.complete && asim.naturalWidth ? asim : null);
  g.save(); g.beginPath(); mine.round ? g.arc(400, 400, R, 0, 7) : g.roundRect(8, 8, 784, 784, 40); g.clip(); g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 800);
  if (pic) { const k = Math.max(800 / pic.naturalWidth, 800 / pic.naturalHeight), w = pic.naturalWidth * k, h = pic.naturalHeight * k; g.drawImage(pic, (800 - w) / 2, (800 - h) * .2, w, h); } g.restore();
  const words = mine.words.trim() || 'Your campaign'; let size = 58; const font = () => g.font = `800 ${size}px "Figtree",sans-serif`; font(); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (mine.round) {
    g.lineWidth = band; g.strokeStyle = mine.c; g.beginPath(); g.arc(400, 400, R - band / 2, 0, 7); g.stroke(); g.lineWidth = 6; g.strokeStyle = C.ink; for (const r of [R, R - band]) { g.beginPath(); g.arc(400, 400, r, 0, 7); g.stroke(); }
    const rad = R - band / 2; while (g.measureText(words).width / rad > 2.75 && size > 26) { size -= 2; font(); } g.fillStyle = C.ink; const total = g.measureText(words).width; let at = 0; for (const ch of words) { const w = g.measureText(ch).width, a = Math.PI / 2 + (total / 2 - at - w / 2) / rad; g.save(); g.translate(400 + Math.cos(a) * rad, 400 + Math.sin(a) * rad); g.rotate(a - Math.PI / 2); g.fillText(ch, 0, 2); g.restore(); at += w; }
  } else {
    g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = mine.c; g.beginPath(); g.roundRect(8, 8, 784, 784, 40); g.roundRect(50, 50, 700, 620, 18); g.fill('evenodd'); g.stroke(); while (g.measureText(words).width > 690 && size > 26) { size -= 2; font(); } g.fillStyle = C.ink; g.fillText(words, 400, 732);
  }
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `A profile photo in a ${mine.round ? 'round' : 'square'} frame that says ${words}`);
}
const press = (box, b) => [...box.children].forEach(x => x.hasAttribute('aria-pressed') && x.setAttribute('aria-pressed', String(x === b)));
function make() {
  const cv = el('canvas'), shot = el('div', '', 'shot'), form = el('div'), grid = el('div', '', 'make pad'); shot.append(cv); grid.append(form, shot);
  const row = title => { const d = el('div', '', 'opts'); form.append(el('h4', title), d); return d; }, redo = () => drawFrame(cv);
  const w = row('What do you want people to do?'), own = el('input'); own.placeholder = 'Or write your own'; own.maxLength = 34; own.setAttribute('aria-label', 'Write your own campaign');
  ['Learn for 10 minutes a day', 'Volunteer one Friday', 'Try one AI tool', 'Welcome someone new'].forEach(t => { const b = btn(t, () => { mine.words = t; own.value = ''; press(w, b); redo(); }); b.setAttribute('aria-pressed', String(mine.words === t)); w.append(b); if (mine.words === t) own.value = ''; });
  if (![...w.children].some(b => b.textContent === mine.words)) own.value = mine.words; own.oninput = () => { sfx.key(); mine.words = own.value; press(w, null); redo(); }; w.append(own);
  const cols = row('Pick a colour'); FRAMES.forEach(([n, c]) => { const b = tint(btn('', () => { sfx.pop(FRAMES.findIndex(f => f[1] === c) + 2); mine.c = c; press(cols, b); redo(); }, 'dot'), c); b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', String(mine.c === c)); cols.append(b); });
  const shape = row('Round or square?'); [['Round', true], ['Square', false]].forEach(([n, r]) => { const b = btn(n, () => { sfx.roll(.35); mine.round = r; press(shape, b); redo(); }); b.setAttribute('aria-pressed', String(mine.round === r)); shape.append(b); });
  stage.append(bar('Give people something to wear.', 'Choose the words, the colour and the shape.', btn('Wear it', () => { sfx.roll(.4); sfx.later(380, s => s.yes()); run.go(1, true); }, 'solid')), grid); redo(); if (!asim.complete) asim.onload = redo; document.fonts?.ready.then(redo);
}
function wear() {
  const cv = document.createElement('canvas'), pic = el('img'), shot = el('div', '', 'shot'), form = el('div'), opts = el('div', '', 'opts'), grid = el('div', '', 'make pad'), label = el('label', 'Use your own photo', 'pickfile'), file = el('input'), msg = el('p'); file.type = 'file'; file.accept = 'image/*'; label.append(file);
  const redo = () => { drawFrame(cv); pic.src = cv.toDataURL('image/png'); pic.alt = cv.getAttribute('aria-label'); };
  file.onchange = () => { const f = file.files[0]; if (!f) return; const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { sfx.yes(); mine.photo = i; msg.textContent = 'That’s you. Nothing was uploaded.'; back.hidden = false; redo(); }; i.onerror = () => sfx.no() || (msg.textContent = 'That file didn’t open as a photo. Try another one.'); i.src = u; };
  const back = btn('Back to Asim’s photo', () => { mine.photo = null; file.value = ''; msg.textContent = ''; back.hidden = true; redo(); }); back.hidden = !mine.photo; msg.setAttribute('aria-live', 'polite');
  opts.append(label, back); form.append(el('h4', 'Whose photo?'), opts, msg, el('h4', 'Keep it'), el('p', 'On a phone, press and hold the picture to save it. On a computer, right-click it.')); shot.append(pic); grid.append(form, shot);
  stage.append(bar('You go first.', 'Someone has to wear it before anyone else will.', btn('Launch it', () => { sfx.swish(.3, .4); run.go(2, true); }, 'solid')), grid); redo(); if (!asim.complete) asim.onload = redo;
}
/* made-up results after eight weeks; "first" is where each launch begins */
const WAYS = [['Email everyone', 12, 'Most people read it. Few did anything.', []], ['Ask one senior leader to wear it', 31, 'People noticed. Those close to the leader joined in.', [4]], ['Ask five people in five teams', 64, 'Everyone knew someone who had joined.', [11, 18, 45, 72, 87]]];
function launch() {
  const seen = {}; let busy = 0; const head = bar('How will you launch it?', 'Pick one and watch 100 people over eight weeks.', ''), ways = el('div', '', 'ways'), town = el('div', '', 'town'), grid = el('div', '', 'launch pad'); town.setAttribute('aria-hidden', 'true'); grid.append(ways, town); stage.append(head, grid);
  const folk = Array.from({length: 100}, () => { const i = tint(el('i'), mine.c); town.append(i); return i; }), gap = (a, b) => Math.hypot(a % 10 - b % 10, Math.floor(a / 10) - Math.floor(b / 10));
  WAYS.forEach(([name, total, why, first], n) => { const b = btn('', async () => {
    const id = ++busy; [...ways.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); folk.forEach(f => f.className = ''); first.forEach(i => folk[i].className = 'on first'); sfx.press(); let on = first.length;
    const order = folk.map((_, i) => [i, first.length ? Math.min(...first.map(f => gap(i, f))) + rnd(i + n * 100) * .9 : rnd(i + 7)]).filter(([i]) => !first.includes(i)).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    if (phone()) stage.scrollIntoView({behavior: calm ? 'instant' : 'smooth'});
    for (let w = 1; w <= 8; w++) { const upto = Math.round(first.length + (total - first.length) * Math.pow(w / 8, first.length ? 1.5 : .5)); for (let i = 0; i < Math.min(6, upto - on); i++) sfx.later(i * 62, s => s.pop(w + i % 3, .2)); on = upto; order.slice(0, upto - first.length).forEach(i => folk[i].classList.add('on')); head.set(`Week ${w}`, `${upto} of 100 people are wearing it.`, ''); if (!calm) await new Promise(r => setTimeout(r, 420)); if (id !== busy || !stage.contains(town)) return; }
    seen[n] = 1; b.lastChild.textContent = `${total} of 100. ${why}`; const all = Object.keys(seen).length === 3; all || n === 2 ? sfx.done() : sfx.yes(n + 1); head.set(all ? 'Nobody was told to join. They saw someone who had.' : `${total} of 100 people joined.`, all ? 'The same frame went from 12 people to 64, because of who wore it first.' : why + ' Now try another way.', all ? btn('Start again', () => run.go(0, true)) : '');
  }); b.setAttribute('aria-pressed', 'false'); b.append(el('span', name), el('em', 'Try it')); ways.append(b); });
}
const run = demo(stage, $$('.steps button'), [make, wear, launch]); run.go(0);
