const WHO = {
  client: {is: 'A client', c: C.sky, say: 'My company has a problem', to: ['The right help'], ask: ['What’s going wrong?', 'Who does it affect most?', 'What have you tried?', 'What would better look like in six months?'],
    opts: [['People won’t use our new tools', 'Our AI projects go nowhere', 'We’re losing customers'], ['Our own teams', 'Our customers', 'Both'], ['More training', 'A new tool', 'Nothing yet'], ['People use it every week', 'One project that works', 'Customers who stay']],
    head: 'This is where PHQ could help.', end: a => [['Help your people take up the tools you already have.', 'The tools are there and people aren’t using them, so this sounds like an adoption problem.'], ['Turn one AI project into something people use.', 'You have the ideas but no results yet, so one working project comes first.'], ['Look at how you perform with your customers.', 'You’re losing customers, and that is one of the two areas PHQ works on.']][a[0].i] || ['Talk it through with someone at PHQ.', 'You described the problem in your own words, so a person should read it.']},
  partner: {is: 'A partner', c: C.orange, say: 'I want to be a partner', to: ['Partner', 'onboarding'], ask: ['What do you offer?', 'Who uses it today?', 'Where do you work?', 'What would you like to do with PHQ?'],
    opts: [['An AI product', 'Specialist skills', 'A network'], ['Large companies', 'Small companies', 'Nobody yet'], ['India', 'The Middle East', 'Several countries'], ['Solve client problems together', 'Offer our product to clients', 'I’m not sure yet']],
    head: 'This could be your next step.', end: a => ['Start partner onboarding.', ['Impact Leaders bring partners into client work, so that’s where you could fit.', 'Impact Leaders bring AI products with them, so yours could be one to look at.'][a[3].i] || 'The first part of onboarding is working out where you fit.']},
  leader: {is: 'A future Impact Leader', c: C.pink, say: 'I want to be an Impact Leader', to: ['Impact Leader', 'onboarding'], ask: ['What have you led?', 'What changed because of it?', 'Have you worked inside a client’s team before?', 'When could you start?'],
    opts: [['A big transformation', 'A product team', 'A sales team'], ['People worked differently', 'A product took off', 'Sales grew'], ['Yes, often', 'Once or twice', 'Not yet'], ['Now', 'In one to three months', 'Later than that']],
    head: 'This could be your next step.', end: a => ['Start Impact Leader onboarding.', ['Impact Leaders work inside a client’s team, and you’ve done that before.', 'Impact Leaders work inside a client’s team, and you already know a little of what that’s like.'][a[2].i] || 'Impact Leaders work inside a client’s team. Someone at PHQ can talk that part through with you.']}
}, KINDS = Object.values(WHO), NEVER = /\?\s*$|^(what|how|who|which|when|why|where|tell me)\b/i;

/* ---------- opening: everyone meets Playmaker, then takes their own path ---------- */
{
  const c = $('#hall'), extra = []; let now = 9;
  const curve = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  const paint = board(c, (g, w, h, sec) => {
    now = sec + 9; const small = w < 700, edge = small ? 20 : Math.max(28, w * .04), P = small ? [w * .5, h * .4] : [w * .4, h * .56], b = small ? 30 : 42, s = small ? 1.05 : Math.min(1.7, h / 190);
    const outs = KINDS.map((_, i) => small ? [P, [P[0], h * .62], [w * [.17, .5, .83][i], h * .56], [w * [.17, .5, .83][i], h * .8]] : [P, [w * .54, P[1]], [w * .54, h * [.24, .56, .88][i]], [w - edge - 268, h * [.24, .56, .88][i]]]);
    g.lineWidth = 2; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-10, P[1]); g.lineTo(P[0], P[1]); outs.forEach(o => { g.moveTo(...o[0]); g.bezierCurveTo(...o[1], ...o[2], ...o[3]); }); g.stroke();
    KINDS.forEach((k, i) => { const [x, y] = outs[i][3]; g.font = `750 ${small ? 14.5 : 20}px "Figtree",sans-serif`; g.textBaseline = 'middle'; g.textAlign = small ? 'center' : 'left'; g.fillStyle = k.c; g.beginPath(); g.arc(x, y, small ? 8 : 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.ink; k.to.forEach((t, n) => small ? g.fillText(t, x, y + 23 + n * 17) : 0); if (!small) g.fillText(k.to.join(' '), x + 22, y); });
    const bubble = (t, x, y, dark) => { g.font = `750 ${small ? 16 : 20}px "Figtree",sans-serif`; const tw = g.measureText(t).width + 30, H = small ? 38 : 46, X = Math.max(12, Math.min(w - tw - 12, x - tw / 2)); y = Math.max(y, H + 14); g.fillStyle = dark ? C.ink : '#fff'; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(X, y - H - 10, tw, H, 11); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 8, y - 11); g.lineTo(x, y); g.lineTo(x + 8, y - 11); g.closePath(); g.fill(); g.fillStyle = dark ? '#fff' : C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, X + tw / 2, y - H / 2 - 9); };
    const IN = 4, STOP = 1.3, OUT = 3.4, hop = (small ? 1.5 : 2) * s;
    const walk = (k, age) => { if (age < 0 || age > IN + STOP + OUT) return null; let x, y; if (age < IN) { x = mix(-20, P[0] - b - 12 * s, age / IN); y = P[1]; } else if (age < IN + STOP) { x = P[0] - b - 12 * s; y = P[1]; } else { [x, y] = curve(outs[k], ease((age - IN - STOP) / OUT) * .985 + .015); } return [x, y - (age < IN || age > IN + STOP ? Math.abs(Math.sin(age * 7)) * hop : 0)]; };
    for (let i = Math.max(0, Math.floor((now - 9) / 1.5)); i <= now / 1.5; i++) { const k = [0, 2, 1, 0, 1, 2][i % 6], p = walk(k, now - i * 1.5); if (p) person(g, ...p, KINDS[k].c, s); }
    let talking = null, speech = null; extra.forEach(e => { const age = calm ? IN + .5 : now - e.t + 1.6, p = walk(e.k, age); if (!p) return; person(g, ...p, KINDS[e.k].c, s * 1.35); if (age < IN) speech = [KINDS[e.k].say, p[0], p[1] - 40 * s]; else if (age < IN + STOP + 1.8) talking = KINDS[e.k].ask[0]; });
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(P[0] - b, P[1] - b, b * 2, b * 2, b * .42); g.fill(); g.fillStyle = '#fff'; const blink = Math.sin(now * 1.3) > .985 ? .15 : 1; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(P[0] + d * b * .34, P[1] - b * .1, b * .13, b * .2 * blink, 0, 0, 7); g.fill(); });
    if (speech) bubble(...speech); if (talking) bubble(talking, P[0], P[1] - b - 4, true);
    if (!small) { g.font = '750 20px "Figtree",sans-serif'; g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText('Playmaker', P[0], P[1] + b + 20); }
  }, true);
  KINDS.forEach((k, i) => $('#send').append(tint(btn(k.say, () => { extra.length = 0; extra.push({k: i, t: now}); sfx.pop(i + 2); if (!calm) sfx.later(2400, s => s.msg()); paint(); }), k.c)));
}

/* ---------- three visitors: one menu, or three questions ---------- */
{ const box = $('#three'), tabs = $$('#greet button'), show = n => { tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); box.replaceChildren(...KINDS.map(k => { const d = tint(el('div', '', 'door' + (n ? ' asks' : '')), k.c); d.append(el('h3', k.is)); if (n) d.append(el('p', k.ask[0])); else { const u = el('ul'); ['About us', 'Services', 'Contact'].forEach(t => u.append(el('li', t))); d.append(u); } return d; })); }; tabs.forEach((b, i) => b.onclick = () => { for (let k = 0; k < 3; k++) sfx.later(k * 90, s => i ? s.pop(k + 3) : s.knock(0, .24)); show(i); }); show(0); }

/* ---------- a small Playmaker ---------- */
const stage = $('#stage'), DUNNO = 'That isn’t in anything I’ve been given, so I won’t guess.'; let who = null, got = [], redo = false;
const focus = () => { const top = stage.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .5) stage.scrollIntoView({behavior: calm ? 'instant' : 'smooth'}); stage.querySelector('h3').focus({preventScroll: true}); };
const show = (head, ...rest) => { stage.replaceChildren(head, ...rest); };
const restart = w => { who = w; got = []; redo = false; sfx.pop(2); sfx.later(160, s => s.msg()); w ? ask(0) : start(); focus(); };
/* buttons plus a box for the visitor's own words; the answer to a question it can't know appears right there */
function choices(list, own, label) {
  const d = el('div'), picks = el('div', '', 'picks'), form = el('form', '', 'type'), q = el('input'), no = el('p', '', 'nope'); no.hidden = true; no.setAttribute('role', 'status'); list.forEach(b => picks.append(b)); q.placeholder = label; q.maxLength = 90; q.setAttribute('aria-label', label);
  const go = el('button', 'Send'); form.append(q, go); const wont = t => { sfx.no(); no.hidden = false; no.textContent = t || DUNNO; no.scrollIntoView({block: 'nearest', behavior: calm ? 'instant' : 'smooth'}); };
  form.onsubmit = e => { e.preventDefault(); const t = q.value.trim(); if (!t) return; q.value = ''; NEVER.test(t) ? wont() : own(t, wont); }; d.append(picks, form, no); return d;
}
function start() {
  const box = choices(KINDS.map(k => tint(btn(k.say, () => restart(k)), k.c)), (t, wont) => { const k = /impact|leader|consultant/i.test(t) ? WHO.leader : /partner/i.test(t) ? WHO.partner : /problem|help|client|company|team|issue|customer|struggl|tool|ai\b/i.test(t) ? WHO.client : null; k ? restart(k) : wont('I’m not sure I follow. Which of these three is closest?'); }, 'Your own words');
  const odd = btn('What’s PHQ’s revenue?', () => { odd.textContent = DUNNO; odd.classList.add('told'); sfx.no(); }); odd.setAttribute('aria-live', 'polite'); box.firstChild.append(odd); const pad = el('div', '', 'pad talk'); pad.append(box, knows()); show(bar('Hi, I’m Playmaker. What brings you to PHQ Global?', 'Choose one, or ask it something it can’t know.', ''), pad);
}
function knows() { const k = el('div', '', 'knows'), dl = el('dl'); if (who) tint(k, who.c); k.append(el('h4', 'What it knows so far'), dl); const add = (a, b) => { const r = el('div'); r.append(el('dt', a), el('dd', b)); dl.append(r); }; if (!who) add('You are', 'Not told yet'); else { add('You are', who.is); got.forEach((g, i) => g && add(who.ask[i], g.t)); } return k; }
function ask(n) {
  const take = (t, i) => { got[n] = {t, i}; const last = redo || n === 3; sfx.pop(n + 2); sfx.later(160, s => last ? s.yes(5) : s.msg()); redo || n === 3 ? check() : ask(n + 1); focus(); }, pad = el('div', '', 'pad talk');
  pad.append(choices(who.opts[n].map((t, i) => btn(t, () => take(t, i))), t => take(t, -1), 'Your own words'), knows());
  show(bar(who.ask[n], n || redo ? 'Pick the closest one, or type your own.' : 'Tell me a little more. Pick the closest one, or type your own.', el('b', redo ? 'Changing your answer' : `${n + 1} of 4`)), pad);
}
function check() {
  redo = false; const list = el('div', '', 'pad check'); got.forEach((g, i) => { const r = el('div'), b = btn('Change', () => { redo = true; ask(i); focus(); }); b.setAttribute('aria-label', 'Change: ' + who.ask[i]); r.append(el('span', who.ask[i]), el('b', g.t), b); list.append(r); });
  show(bar('Here’s what I understood. Did I get it right?', 'Change anything that’s wrong.', btn('Yes, that’s right', () => { sfx.yes(); offer(); focus(); }, 'solid')), list);
}
function offer() {
  const [what, why] = who.end(got), d = el('div', '', 'pad offer'), acts = el('div', '', 'acts'); acts.append(btn('Send it to PHQ', () => { sfx.swish(.3, .35); sfx.later(420, s => s.done()); sent(); focus(); }, 'solid'), btn('Keep it to myself', () => { kept(); focus(); }), btn('Go back', () => { check(); focus(); })); d.append(el('h4', what), el('p', why), acts); show(bar(who.head, 'Do you want to send this to PHQ? It’s your call.', ''), d);
}
const others = title => { const d = el('div', '', 'after'), p = el('div', '', 'picks'); KINDS.filter(k => k !== who).forEach(k => p.append(tint(btn(k.say, () => restart(k)), k.c))); d.append(el('h4', title), el('p', 'Try it again as someone else.'), p); return d; };
function sent() {
  const pad = el('div', '', 'pad talk'), card = knows(); card.firstChild.textContent = 'A new conversation'; const r = el('div'); r.append(el('dt', 'Playmaker suggested'), el('dd', who.end(got)[0])); card.lastChild.append(r); pad.append(card, others('A good first conversation, before the first meeting.')); show(bar('This is what someone at PHQ would see.', 'They pick it up from here. In this example, nothing was really sent.', ''), pad);
}
function kept() { const pad = el('div', '', 'pad'); pad.append(others('You still have your answers, and you know your next step.')); show(bar('Nothing was sent.', 'You can change your mind.', btn('Send it after all', () => { sfx.swish(.3, .35); sfx.later(420, s => s.done()); sent(); focus(); })), pad); }
start();

/* ---------- the two paths, walked as you scroll ---------- */
{ const sec = $('#joining'); [['Partners', C.orange], ['Impact Leaders', C.pink]].forEach(([n, c], k) => { const p = tint(el('div', '', 'path'), c), l = el('div'), i = el('i'), t = el('p'); t.append(el('span', 'First question'), el('span', 'First day of work')); l.append(i); p.append(el('h3', n), l, t); sec.append(p); const step = counted((n, was) => { if (n > was) n === 8 ? sfx.done() : sfx.knock(n + k, .22); }), go = () => { const p = travelled(l, .95 - k * .05, .6); step(Math.floor(p * 8)); i.style.setProperty('--p', p); }; addEventListener('scroll', go, {passive: true}); go(); }); }
