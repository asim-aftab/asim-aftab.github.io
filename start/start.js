/* ---------- opening: 45 tangled days, or 30 clear ones ---------- */
{
  const both = $$('#swap button'); let to = calm ? 1 : 0, k = to, before = 0, timer = 0;
  let heard = 0; /* left to itself it is only heard the first time round */
  const pick = (i, tapped) => { if (i !== to && (tapped || sfx.on() && heard++ < 2)) { sfx.swish(.22, .5); for (let d = 0; d < 15; d++) sfx.later(120 + d * 55, s => s.tick(i ? d / 14 : 1 - d / 14, .8)); if (i) sfx.later(1100, s => s.yes()); } to = i; if (calm) k = i; both.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); wake(); };
  const spot = (d, w, h, m) => { const pad = w < 700 ? 24 : 70, W = w - pad * 2, u = d / 44, wild = [pad + W * (u + .055 * Math.sin(u * 40)), h * .55 + h * .29 * Math.sin(u * 17 + .6) * (.7 + .3 * Math.sin(u * 7))], calmly = [pad + W * u, h * .62 - h * .07 * Math.sin(u * 9)]; return [mix(wild[0], calmly[0], m), mix(wild[1], calmly[1], m)]; };
  const wake = board($('#road'), (g, w, h, t) => {
    const dt = Math.min(.05, t - before); before = t; k += Math.sign(to - k) * Math.min(Math.abs(to - k), dt * .9); const m = ease(k), last = mix(44, 29, m), small = w < 700, s = small ? .8 : 1.25, r = small ? 5 : 10;
    g.strokeStyle = C.ink; g.lineWidth = small ? 2 : 3; g.beginPath(); for (let d = 0; d <= last; d += .25) g.lineTo(...spot(d, w, h, m)); g.stroke();
    for (let d = 0; d < 45; d++) { const gone = d > 29 ? clamp(m * 2.2 - (d - 30) * .05) : 0, [x, y] = spot(d, w, h, m); if (gone >= 1) continue; g.globalAlpha = 1 - gone; g.fillStyle = d === 0 ? C.ink : '#fff'; g.beginPath(); g.arc(x, y + gone * 90, r, 0, 7); g.fill(); g.stroke(); }
    g.globalAlpha = 1; const [fx, fy] = spot(last, w, h, m), H = small ? 62 : 104; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - H); g.stroke(); g.font = `800 ${small ? 15 : 22}px "Figtree",sans-serif`; const label = `Day ${Math.round(last + 1)}`, lw = g.measureText(label).width + 20, left = fx + lw > w - 40; g.fillStyle = C.ink; g.fillRect(left ? fx - lw : fx, fy - H, lw, small ? 27 : 38); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(label, (left ? fx - lw : fx) + 10, fy - H + (small ? 14 : 20));
    if (m > .6) { g.globalAlpha = (m - .6) / .4; g.fillStyle = C.ink; g.font = `800 ${small ? 17 : 30}px "Figtree",sans-serif`; const [ex, ey] = spot(37.5, w, h, 1); g.textAlign = 'center'; if (small) { g.fillText('15 days', ex, ey + 14); g.fillText('sooner', ex, ey + 35); } else g.fillText('15 days sooner', ex, ey - 6); g.textAlign = 'left'; g.globalAlpha = 1; }
    const n = 9, day = t * 3.4; Array.from({length: n}, (_, i) => (day + i * 5) % (n * 5)).filter(d => d <= last).map((d, i) => { const [x, y] = spot(d, w, h, m); return [x, y - r + 2 - Math.abs(Math.sin(d * 3.1)) * 5 * s, HUES.slice(1)[(i) % 5]]; }).sort((a, b) => a[1] - b[1]).forEach(p => person(g, p[0], p[1], p[2], s));
  }, true);
  both.forEach((b, i) => b.onclick = () => { clearInterval(timer); pick(i, true); }); if (calm) pick(1); else timer = setInterval(() => { if (!document.hidden) pick(1 - to); }, 5200);
}

/* ---------- many ways come together as you scroll ---------- */
const joined = counted((n, was) => { if (n > was) n === 8 ? sfx.done() : sfx.knock(n, .24); });
board($('#ways'), (g, w, h) => {
  const p = ease(travelled($('#ways'), .62, .5)), n = 8, pad = w < 700 ? 10 : 30, cols = [...HUES, '#ffffff', C.sun];
  const at = (i, u) => { const y0 = h * (.2 + .6 * i / (n - 1)), wob = h * .1 * Math.sin(u * (7 + i * 1.7) + i * 2) + h * .07 * Math.sin(u * 19 + i); return [pad + (w - pad * 2) * u, mix(y0 + wob, h * .52 + h * .03 * Math.sin(u * 6), ease(p * 1.5 - (i % 4) * .12))]; }; joined(Math.floor(p * 8));
  for (let i = 0; i < n; i++) { g.lineJoin = 'round'; for (const [c, lw] of [[C.ink, w < 700 ? 9 : 15], [cols[i], w < 700 ? 5 : 10]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let u = 0; u <= 1.001; u += .01) g.lineTo(...at(i, u)); g.stroke(); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const u = .05 + ((i * .37 + j * .5) % 1) * .9, [x, y] = at(i, u); person(g, x, y - 4, cols[i], w < 700 ? .85 : 1.2); }
});

/* ---------- the demo ---------- */
const stage = $('#stage');
const MONTH = [['Today', 1, [['Sign the contract', 'Signed'], ['Set up the laptop', 'Ready to use'], ['Meet the manager', 'Maya, at 9:30']]], ['This week', 5, [['Meet your buddy', 'Sam, at 10 am'], ['Add bank details', 'Paid on the 28th'], ['Choose benefits', 'Health, dental, travel']]], ['This month', 30, [['Security training', 'Done in 40 minutes'], ['Set your goals', '3 goals, agreed with Maya'], ['First check-in', 'Going well']]]];
function month() {
  let at = 0, left = 3; const day = el('output', 'Day 1'), head = bar('Three things today.', 'The rest can wait. Tap each one to do it.', day), line = el('div', '', 'month'), cols = el('div', '', 'cols pad'); for (let i = 0; i < 30; i++) { const d = el('i'); d.style.setProperty('--i', i); line.append(d); } line.setAttribute('aria-hidden', 'true'); stage.append(head, line, cols);
  const upto = n => { [...line.children].forEach((d, i) => d.className = i < n ? 'on' : ''); day.textContent = 'Day ' + n; };
  const parts = MONTH.map(([name, , jobs], s) => { const box = el('section'), list = el('div'); box.append(el('h4', name), list); jobs.forEach(([what, done]) => { const b = tint(btn('', () => { if (b.classList.contains('done')) return; b.classList.add('done'); sfx.yes(6 - left); b.lastChild.textContent = done; if (--left) return; at++; left = 3; if (at < 3) setTimeout(() => { sfx.swish(.22, .3); for (let d = 0; d < MONTH[at][1] - MONTH[at - 1][1]; d++) sfx.later(d * 32, s => s.tick(d / 25, .8)); upto(MONTH[at][1]); head.set(['', 'Now the first week.', 'And the rest of the month.'][at], ['', 'Leo knows the basics. Three more things.', 'Three last things, and Leo is up to speed.'][at]); open(); }, 700); else setTimeout(() => { sfx.done(); head.set('Leo is up to speed on day 30.', 'It used to take about 45 days. Along the way, Leo had some questions.', btn('Ask AskHR', () => run.go(1, true), 'solid')); }, 700); }, 'job'), [C.sun, C.pink, C.lilac][s]); b.append(el('span', what), el('small', 'Tap to do it')); list.append(b); }); cols.append(box); return box; });
  const open = () => parts.forEach((p, s) => { p.className = s === at ? 'now' : ''; p.querySelectorAll('button').forEach(b => { b.disabled = s > at; if (s > at) b.lastChild.textContent = 'Later'; else if (!b.classList.contains('done')) b.lastChild.textContent = 'Tap to do it'; }); }); upto(1); open();
}
const QA = [['When do I get paid?', 'On the 28th of each month.', 'If you joined after the 15th, your first pay comes the month after.', [0]], ['Where’s my laptop?', 'It arrives two days before you start.', 'If it hasn’t come by day one, raise a ticket and collect a spare.', [2]], ['Who’s my buddy?', 'Their name is on your home page.', 'They’ll message you in week one. You can say hello first.', [3]], ['My contract has a mistake.', '', '', [4]], ['How much leave do I get?', '24 days a year.', 'You earn two days a month, and up to five can move to next year.', [1]], ['How do I pick benefits?', 'Choose them in your first 30 days.', 'Open Benefits, compare the plans, and save. You can change them once a year.', [0, 3]], ['Can I change my start date?', '', '', [4]], ['Which training is first?', 'Security training, in month one.', 'It takes 40 minutes, and you can stop and come back.', [3]], ['Where do I send my ID?', 'Upload it in your day one tasks.', 'A clear photo is fine. It’s checked within one working day.', [2, 3]], ['I need a different chair.', '', '', [4, 2]]];
function askHR() {
  const seen = new Set(), head = bar('What does Leo want to know?', 'Tap a question to ask it.', ''), list = el('div', '', 'asks pad'); stage.append(head, list);
  const how = () => { const b = btn('See how it learned this', () => { $('#sorter').scrollIntoView({behavior: calm ? 'instant' : 'smooth', block: phone() ? 'start' : 'center'}); $('#sorter h3').focus({preventScroll: true}); }, 'solid'); return b; };
  const tell = () => { const n = [...seen]; const bot = n.filter(i => QA[i][1]).length, human = n.length - bot; head.set(n.length === 10 ? 'AskHR answered 7 of 10.' : 'What does Leo want to know?', n.length === 10 ? 'The other three needed a person, so they went to one.' : `AskHR answered ${bot} so far.` + (human ? ` ${human} needed a person.` : ''), n.length > 2 ? how() : ''); };
  QA.forEach(([q, short, long], i) => { const box = el('div', '', 'ask'), b = btn(q, () => { const was = box.classList.contains('on'); [...list.children].forEach(x => { x.classList.remove('on'); x.firstChild.setAttribute('aria-expanded', 'false'); x.children[1]?.remove(); }); if (was) return; short ? sfx.yes(i % 5 + 2) : sfx.pass(); if (seen.size === 9 && !seen.has(i)) sfx.later(450, s => s.done()); seen.add(i); tell(); box.classList.add('on'); b.setAttribute('aria-expanded', 'true'); const a = el('div'), bs = el('div', '', 'bs'); a.setAttribute('aria-live', 'polite');
    if (short) { a.append(el('p', short), bs); bs.append(btn('Tell me more', () => bs.replaceWith(el('p', long)))); } else { a.append(el('p', 'This one needs a person.'), el('p', 'I can raise a ticket for you.'), bs); bs.append(btn('Raise a ticket', () => sfx.pass() || bs.replaceWith(el('p', 'Ticket raised. Someone will get back to Leo.')), 'solid'), btn('Not now', () => bs.replaceWith(el('p', 'No problem. Nothing was sent.')))); } box.append(a); }); b.setAttribute('aria-expanded', 'false'); box.append(b); list.append(box); });
}
/* a button that turns into its answer hands focus back to its question */
stage.addEventListener('click', e => { if (!e.target.isConnected && document.activeElement === document.body) stage.querySelector('.ask.on button')?.focus({preventScroll: true}); });
const run = demo(stage, $$('.steps button'), [month, askHR]); run.go(0);

/* ---------- how the assistant learned: old questions, sorted into groups ---------- */
{
  const box = $('#sorter'), NAMES = ['Money', 'Time off', 'Getting set up', 'First weeks', 'Needs a person'], cols = [C.sun, C.sky, C.pink, C.lilac, C.orange];
  const start = () => {
    let i = 0; const head = bar('', '', btn('Sort the rest for me', () => rest())), bins = el('div', '', 'bins pad'); box.replaceChildren(head, bins);
    const B = NAMES.map((n, k) => { const b = tint(btn(n, () => { if (i > 9) return; if (!QA[i][3].includes(k)) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); sfx.no(); head.set(QA[i][0], `Not ${n}. Try another group.`); return; } drop(b); }, 'bin'), cols[k]); b.dataset.n = 'Empty'; bins.append(b); return b; });
    const next = () => head.set(QA[i][0], `Question ${i + 1} of 10. Which group does it belong to?`);
    const drop = b => { sfx.knock(i, .34); b.append(el('em', QA[i][0])); const n = b.querySelectorAll('em').length; b.dataset.n = n === 1 ? '1 question' : n + ' questions'; i++; if (i < 10) next(); else end(); };
    const rest = async () => { while (i < 10) { drop(B[QA[i][3][0]]); if (!calm) await new Promise(r => setTimeout(r, 220)); } };
    const end = () => { sfx.later(300, s => s.done()); B.forEach(b => b.disabled = true); head.set('AskHR can now answer 7 of 10.', 'Seven have an answer that works for everyone. The other three need a person, so it raises a ticket.', btn('Start again', () => { start(); $('#sorter h3').focus({preventScroll: true}); })); };
    next();
  }; start();
}

/* ---------- result ---------- */
for (let i = 0; i < 45; i++) $('#days').append(el('i'));
