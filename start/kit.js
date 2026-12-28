/* small helpers shared by the project pages */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = () => innerWidth <= 820;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const btn = (text, fn, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b; };
const C = {ink: '#14182b', sun: '#30c088', sky: '#ffd23f', mint: '#dcf4ea', pink: '#2bad7a', orange: '#ffecae', lilac: '#5a94ff'}, HUES = [C.sun, C.sky, C.mint, C.pink, C.orange, C.lilac];
const tint = (e, c) => { e.style.setProperty('--c', c); return e; };
const clamp = t => Math.max(0, Math.min(1, t)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
/* a canvas that keeps its own size right; draw(g, width, height, seconds) */
function board(c, draw, always) {
  const g = c.getContext('2d'); let on = false, id = 0, first = 0;
  const paint = now => { id = 0; first = first || now; const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h, Math.max(0, now - first) / 1000); if (on && always && !calm) ask(); };
  const ask = () => { if (!id) id = requestAnimationFrame(paint); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) ask(); }, {rootMargin: '60px'}).observe(c); new ResizeObserver(ask).observe(c);
  if (!always) addEventListener('scroll', () => { if (on) ask(); }, {passive: true});
  return ask;
}
/* how far a block has travelled up the screen, 0 to 1 */
const travelled = (e, from = .85, span = .7) => calm ? 1 : clamp((innerHeight * from - e.getBoundingClientRect().top) / (innerHeight * span));
/* one small person, feet at x, y */
function person(g, x, y, c, s = 1) { g.fillStyle = c; g.strokeStyle = C.ink; g.lineWidth = 1.7 * s; g.beginPath(); g.roundRect(x - 7 * s, y - 17 * s, 14 * s, 17 * s, [7 * s, 7 * s, 2, 2]); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y - 22 * s, 5.6 * s, 0, 7); g.fill(); g.stroke(); }
/* demo frame: numbered parts, one instruction bar, one body */
function demo(box, tabs, parts) {
  const go = (i, moved) => { tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); box.replaceChildren(); parts[i](); if (moved) look(); };
  const look = () => { const top = box.getBoundingClientRect().top; if (phone() || top < 0 || top > innerHeight * .5) box.scrollIntoView({behavior: calm ? 'instant' : 'smooth', block: 'start'}); box.querySelector('h3')?.focus({preventScroll: true}); };
  tabs.forEach((b, i) => b.onclick = () => go(i, true)); return {go, look};
}
function bar(title, note, side) { const b = el('div', '', 'task'), t = el('div'), h = el('h3', title), p = el('p', note); h.tabIndex = -1; h.setAttribute('aria-live', 'polite'); t.append(h, p); b.append(t); if (side) b.append(side); b.set = (x, y, z) => { h.textContent = x; p.textContent = y; if (z !== undefined) { while (b.children.length > 1) b.lastChild.remove(); if (z) b.append(z); } }; return b; }
