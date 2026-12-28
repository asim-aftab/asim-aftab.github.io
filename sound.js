/* Sound for every page. Everything is made here, in the browser: wooden knocks, soft pops, short notes. No audio files.
   Use: sfx.pop(3), sfx.yes(), or sfx.later(300, s => s.pop(3)). Nothing plays before the visitor's first tap, or while the sound is off. */
const sfx = (() => {
  const LOUD = .8, HZ = n => 261.63 * 2 ** (n / 12), SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], note = i => HZ(SCALE[((Math.round(i) % 11) + 11) % 11]);
  function kit(ctx) {
    const all = ctx.createGain(), press = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain(); all.gain.value = LOUD; press.threshold.value = -14; press.ratio.value = 5; wet.gain.value = .16;
    const n = ctx.sampleRate, noise = ctx.createBuffer(1, n * 2, n), hall = ctx.createBuffer(2, n * .7, n); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } for (let c = 0; c < 2; c++) { const d = hall.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4; } room.buffer = hall;
    all.connect(press); all.connect(room); room.connect(wet); wet.connect(press); press.connect(ctx.destination);
    const shape = (v, at, hold, rise = .003) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + rise); g.gain.exponentialRampToValueAtTime(.0004, at + rise + hold); g.connect(all); return g; };
    const tone = (at, f0, f1, v, hold, type = 'sine', bend = .06) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + bend); o.connect(shape(v, at, hold)); o.start(at); o.stop(at + hold + .1); };
    const hiss = (at, f0, f1, v, hold, rise = .003, q = 1) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, at); b.frequency.exponentialRampToValueAtTime(f1, at + rise + hold); s.connect(b); b.connect(shape(v, at, hold, rise)); s.start(at, Math.random()); s.stop(at + rise + hold + .1); };
    const now = () => ctx.currentTime + .005;
    return {all,
      /* the opening */
      block(i, big) { const at = now(), f = [98, 110, 131, 82][i % 4]; tone(at, f * 1.9, f, big ? .85 : .6, big ? .34 : .22); hiss(at, 1500, 500, .4, .05); tone(at, note(i), note(i), .13, .2, 'triangle'); },
      knock(i, v = .3) { const at = now(), f = note(i); tone(at, f * 1.25, f, v, .16, 'triangle', .02); hiss(at, 2600, 1300, v * .8, .03); },
      pop(i, v = .28) { const at = now(), f = note(i); tone(at, f * .6, f * 1.2, v, .13, 'sine', .05); },
      thud(v = .8) { const at = now(); tone(at, 150, 58, v, .32); hiss(at, 700, 220, v * .6, .1); },
      press() { const at = now(); hiss(at, 3200, 1600, .5, .03); tone(at, 210, 105, .7, .18); hiss(at + .11, 4200, 2600, .22, .025); },
      tick(k = .5, v = 1) { const at = now(); hiss(at, 2400 + k * 1500, 2000 + k * 1200, .5 * v, .022, .002, 4); tone(at, 620 + k * 420, 600 + k * 400, .13 * v, .05); },
      roll(long) { const at = now(); hiss(at, 240, 420, .5, long * .5, long * .45, 2); for (let i = 0; i < 9; i++) tone(at + long * (i / 9) ** .8, 130, 92, .16, .09); },
      swish(v = .3, long = .2) { const at = now(); hiss(at, 500, 2100, v, long, long * .6, 1.2); },
      chord(notes, v = .16) { const at = now(); notes.forEach((k, i) => { tone(at + i * .07, HZ(k), HZ(k), v, 1); tone(at + i * .07, HZ(k + 12), HZ(k + 12), v * .3, .5); }); },
      /* the demos: the same few meanings on every page */
      tap() { const at = now(); hiss(at, 2800, 1700, .2, .02); tone(at, 420, 300, .15, .06); },
      key() { const at = now(), k = Math.random(); hiss(at, 2100 + k * 900, 1500, .3, .018, .002, 2); tone(at, 270 + k * 70, 210, .08, .035); },
      yes(i = 4) { const at = now(); tone(at, note(i), note(i), .2, .16, 'triangle'); tone(at + .08, note(i + 2), note(i + 2), .22, .3, 'triangle'); },
      no() { const at = now(); for (const d of [0, .11]) { tone(at + d, 190 - d * 260, 140 - d * 200, .34, .09, 'triangle'); hiss(at + d, 700, 400, .2, .03); } },
      msg() { const at = now(); tone(at, HZ(12), HZ(12), .12, .16); tone(at + .09, HZ(16), HZ(16), .13, .28); },
      pass() { const at = now(); hiss(at, 600, 2000, .2, .16, .08, 1.2); tone(at + .16, HZ(9), HZ(9), .14, .16); tone(at + .25, HZ(7), HZ(7), .14, .26); },
      door() { const at = now(); tone(at, 190, 110, .34, .1); hiss(at, 1700, 900, .24, .03); hiss(at + .04, 420, 1300, .15, .2, .12, 1.4); },
      done() { this.chord([0, 4, 7, 12], .13); }};
  }

  const Ctx = window.AudioContext || window.webkitAudioContext, last = {}; let ctx, s, open = false, on = true, made = 0;
  /* the choice follows the visitor from page to page; window.name is the spare for places that block storage */
  const keep = v => { try { localStorage.setItem('sound', v); } catch { window.name = 'sound-' + v; } };
  try { on = localStorage.getItem('sound') !== 'off'; } catch { on = window.name !== 'sound-off'; }
  const button = document.createElement('button'), label = document.createElement('span');
  const show = () => { const live = on && open; label.textContent = live ? 'Sound on' : on ? 'Tap for sound' : 'Sound off'; button.setAttribute('aria-pressed', live); button.setAttribute('aria-label', live ? 'Sound is on. Turn it off' : 'Turn the sound on'); button.title = button.getAttribute('aria-label'); };
  const wake = () => { if (!ctx) { ctx = new Ctx(); s = kit(ctx); } if (ctx.state !== 'running') ctx.resume(); open = true; s.all.gain.setTargetAtTime(on ? LOUD : 0, ctx.currentTime, .02); show(); };
  const live = () => on && open && !document.hidden, api = {on: live, later: (ms, f) => { if (live()) setTimeout(f, ms, api); }};
  for (const name of ['block', 'knock', 'pop', 'thud', 'press', 'tick', 'roll', 'swish', 'chord', 'tap', 'key', 'yes', 'no', 'msg', 'pass', 'door', 'done']) api[name] = (...a) => { made++; const t = performance.now(); if (!live() || t - (last[name] ?? -99) < 24) return; last[name] = t; s[name](...a); window.sfxLog?.push(name); };
  if (!Ctx) return api;

  button.type = 'button'; button.id = 'mute'; button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z"/><path class="w" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.4a8 8 0 0 1 0 11.2"/><path class="x" d="m16 9.5 5 5m0-5-5 5"/></svg>'; button.append(label); document.body.prepend(button);
  button.onclick = () => { on = !(on && open); keep(on ? 'on' : 'off'); wake(); if (on && dispatchEvent(new Event('soundon', {cancelable: true}))) api.yes(); };
  /* on the homepage it sits in the opening; everywhere else it floats in the corner */
  const hero = document.querySelector('#hero'), drift = v => button.classList.toggle('float', v); hero ? new IntersectionObserver(e => drift(!e.at(-1).isIntersecting), {threshold: .15}).observe(hero) : drift(true);
  /* browsers keep a page silent until its first tap or key press */
  for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(type, e => { if (on && !button.contains(e.target) && (!open || ctx.state !== 'running') && (navigator.userActivation?.isActive ?? true)) wake(); }, {capture: true});
  /* a button with no sound of its own still clicks */
  let before = 0; addEventListener('click', () => before = made, {capture: true}); addEventListener('click', e => { if (made === before && !button.contains(e.target) && e.target.closest?.('button, .go, .pickfile')) api.tap(); });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  if (on && navigator.userActivation?.hasBeenActive) wake();
  show(); return api;
})();
/* calls f(new, old) each time a whole number moves on; for things driven by a slider or by scrolling */
const counted = f => { let was; return n => { if (n === was) return; const old = was; was = n; if (old !== undefined) f(n, old); }; };
