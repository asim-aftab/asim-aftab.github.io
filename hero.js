import {score} from './score.js';
import cut from './me.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

/* One small push runs through five objects, one per project, and opens the door to the page. */
const hero = document.querySelector('#hero'), canvas = document.querySelector('#scene'), say = document.querySelector('#say1'), sub = document.querySelector('#sub'), push = document.querySelector('#push'), tag = document.querySelector('#tag'), white = document.querySelector('#white'), note = document.querySelector('#note');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, C = {ink: '#14182b', sun: '#ffb627', sky: '#e6eeff', mint: '#2fc292', pink: '#5a94ff', orange: '#5185e6', lilac: '#ffe0a4', paper: '#ffffff', grey: '#e6e7eb'};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, io = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3;
await Promise.all([document.fonts.load('800 100px "Figtree"'), document.fonts.load('700 40px "Figtree"')]).catch(() => {});

const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true}); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 200), res = new THREE.Vector2(1, 1), line = {value: 2.2};
const sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -30, right: 30, top: 14, bottom: -14, near: 1, far: 80}); sun.position.set(0, 24, 14); sun.target.position.set(8, 0, 0); sun.position.x = 0; scene.add(sun, sun.target);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 200), new THREE.ShadowMaterial({color: '#2d4a80', opacity: .3})); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const paint = (color, map, flat) => new THREE.ShaderMaterial({uniforms: {c: {value: new THREE.Color(color)}, map: {value: map || null}}, defines: {...(map && {MAP: 1}), ...(flat && {FLAT: 1})}, transparent: !!map,
  vertexShader: 'varying vec3 n;varying vec2 u;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 c;uniform sampler2D map;varying vec3 n;varying vec2 u;void main(){vec4 k=vec4(c,1.);\n#ifdef MAP\nk*=texture2D(map,u);if(k.a<.02)discard;\n#endif\n#ifndef FLAT\nfloat d=dot(normalize(n),normalize(vec3(-.35,.9,.55)));k.rgb*=d>.5?1.:d>.12?.86:.68;\n#endif\ngl_FragColor=k;\n#include <colorspace_fragment>\n}'});
const ink = new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {res: {value: res}, w: line, c: {value: new THREE.Color(C.ink)}}, vertexShader: 'uniform vec2 res;uniform float w;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec2 n=(normalMatrix*normal).xy;p.xy+=n/max(length(n),.35)*w*2./res*p.w;gl_Position=p;}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
function solid(geo, color, material) { const m = new THREE.Mesh(geo, material || paint(color)); m.castShadow = true; let h = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(h.attributes)) if (k !== 'position') h.deleteAttribute(k); h = mergeVertices(h, 1e-3); h.computeVertexNormals(); m.add(new THREE.Mesh(h, ink)); return m; }
const box = (w, h, d, color, r = .12) => solid(new RoundedBoxGeometry(w, h, d, 3, r), color);
function art(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.redraw = d => { x.clearRect(0, 0, w, h); d(x, w, h); t.needsUpdate = true; }; return t; }
const type = (x, text, size, px, py, color = C.ink) => { x.fillStyle = color; x.font = `800 ${size}px "Figtree"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = -size * .045 + 'px'; x.fillText(text, px, py); };
const decal = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), paint('#fff', tex, true));
const world = new THREE.Group(); scene.add(world); const groups = [0, 1, 2, 3, 4].map(i => { const g = new THREE.Group(); g.userData.i = i; world.add(g); return g; });

/* the ball on its ledge */
const ledge = box(3.6, 3.4, 3.4, C.paper, .2); ledge.position.set(-16, 1.7, 0); world.add(ledge);
const ball = new THREE.Group(), skin = art(1024, 512, (x, w, h) => { x.fillStyle = C.sun; x.fillRect(0, 0, w, h); x.fillStyle = C.ink; x.fillRect(0, h * .44, w, h * .12); }); ball.add(solid(new THREE.SphereGeometry(1, 48, 32), '#fff', paint('#fff', skin))); ball.children[0].rotation.x = .5; world.add(ball);

/* me: the real photo, untouched, on four thick blocks that stack up behind the white one. The head is one whole block. */
const me = new THREE.Group(), card = new THREE.Group(), MH = 9.2, parts = []; me.add(card); world.add(me); me.position.set(-16.6, 0, -4.3);
{ const load = (f, color) => { const x = new THREE.TextureLoader().load(f, () => dirty = true); if (color) x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; }, MW = MH * cut.w, map = {value: load('me.webp', true)}, deep = {value: load('depth.png')}, X = cut.cuts.map((c, i) => i ? c : -.2);
  const clip = (p, at, s) => p.flatMap(([x, y], i) => { const [u, v] = p[(i + p.length - 1) % p.length], a = (y - at) * s >= 0, b = (v - at) * s >= 0, m = [u + (x - u) * (at - v) / (y - v || 1), at]; return a ? b ? [[x, y]] : [m, [x, y]] : b ? [m] : []; });
  for (let i = 0; i < 4; i++) { const lo = Math.max(0, X[i]), hi = Math.min(1, X[i + 1]), mid = (lo + hi) / 2, g = new THREE.Group(), geo = new THREE.ExtrudeGeometry(new THREE.Shape(clip(clip(cut.pts, X[i], 1), X[i + 1], -1).map(([x, y]) => new THREE.Vector2(x * MH - MW / 2, (y - mid) * MH))), {depth: 1.5, bevelEnabled: false}); geo.translate(0, 0, -1.5); g.add(solid(geo, C.paper));
    const pg = new THREE.PlaneGeometry(MW, (hi - lo) * MH, 90, 4 + Math.round((hi - lo) * 90)), uv = pg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, lo + (hi - lo) * uv.getY(k));
    g.add(new THREE.Mesh(pg, new THREE.ShaderMaterial({transparent: true, uniforms: {map, deep}, vertexShader: 'uniform sampler2D deep;varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,0.,.03+texture2D(deep,uv).r*.45),1.);}', fragmentShader: 'uniform sampler2D map;varying vec2 u;void main(){gl_FragColor=texture2D(map,u);if(gl_FragColor.a<.02)discard;\n#include <colorspace_fragment>\n}'}))); g.userData.y = mid * MH + .32; card.add(g); parts.push(g); } }
const HI = {t: 0, up: 0}, hiShape = new THREE.Shape(); { const w = 2.75, h = 1.15, k = .5, q = Math.PI; hiShape.moveTo(-w + k, -h); hiShape.lineTo(-w + .5, -h); hiShape.lineTo(-w - .75, -h - .75); hiShape.lineTo(-w, -h + 1.1); hiShape.lineTo(-w, h - k); hiShape.absarc(-w + k, h - k, k, q, q / 2, true); hiShape.lineTo(w - k, h); hiShape.absarc(w - k, h - k, k, q / 2, 0, true); hiShape.lineTo(w, -h + k); hiShape.absarc(w - k, -h + k, k, 0, -q / 2, true); }
const chat = solid(new THREE.ExtrudeGeometry(hiShape, {depth: .4, bevelEnabled: false, curveSegments: 12}), C.sun), chatText = decal(5.2, 2, art(1040, 400, x => { type(x, 'All built.', 150, 520, 118); type(x, 'Now push it.', 150, 520, 284); })); chatText.position.z = .42; chat.add(chatText); me.add(chat);
/* the blocks drop in one by one, twist into line and settle. A push jolts the stack, then it tumbles off the back, top first. */
const LAND = i => .55 + i * .3, spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(k * 11);
function greet(t) {
  const T = calm ? 99 : HI.t, pop = spring((T - 1.8) / 1), jolt = Math.sin(seg(t, 0, .34) * Math.PI); let squash = 0; for (let i = 0; i < 4; i++) { const a = T - LAND(i); if (a > 0) squash += Math.exp(-a * 9) * Math.sin(a * 26) * .05; }
  me.visible = t < 1.2; me.rotation.y = FACE + (calm ? 0 : px * .3 + Math.sin(idle * .8) * .045); card.scale.y = 1 - squash; card.rotation.z = calm ? 0 : Math.sin(idle * 1.1) * .008;
  parts.forEach((g, i) => { const k = clamp((T - LAND(i) + .42) / .42), a = T - LAND(i), far = 1 - k * k, turn = (i % 2 ? 1 : -1) * (a < 0 ? .75 : .75 * Math.exp(-a * 7) * Math.cos(a * 15)) * (T > 90 ? 0 : 1), f = seg(t, .24 + (3 - i) * .07, .74 + (3 - i) * .07);
    g.visible = k > 0 && f < 1; g.scale.setScalar(Math.min(1, .3 + k * 1.4)); g.position.set((i % 2 ? 1 : -1) * f * 1.4, mix(g.userData.y, .4, f * f) + far * DROP + jolt * i * .17 + Math.sin(f * Math.PI) * .9, -f * (3 + i * 2.2)); g.rotation.set(-f * 1.54, turn, jolt * (i % 2 ? .03 : -.03)); });
  chat.visible = pop > .01 && t < .12; chat.scale.setScalar(Math.max(.001, pop) * CHAT[3]); chat.position.set(CHAT[0], CHAT[1], CHAT[2]);
}
let DROP = 3, FACE = -.75, CHAT = [5.6, 8, .5, 1];

/* 1. feedback: a key that needs 180 characters */
const base = box(3.9, .7, 3.9, C.ink, .2); base.position.set(-11.2, .35, 0); const key = box(3.3, 1.1, 3.3, C.mint, .3), keyTop = decal(3, 3, art(512, 512, x => type(x, '180', 250, 256, 266))); keyTop.rotation.set(-Math.PI / 2, 0, 0); keyTop.position.y = .565; key.add(keyTop); groups[0].add(base, key);

/* 2. too many systems, standing like dominoes */
const H = 3.9, S = 1.3, TH = .3, names = [['Pay & Tax', C.sun], ['Learning', C.mint], ['Help Desk', C.sky], ['Time Off', C.paper], ['Documents', C.sun], ['Benefits', C.orange], ['Org Chart', C.mint]];
const tiles = names.map(([name, tint], i) => { const g = new THREE.Group(), b = box(TH, H, 3.1, C.paper, .1), f = decal(2.96, H - .14, art(456, 578, (x, w, h) => { x.beginPath(); x.roundRect(0, 0, w, h, 22); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = tint; x.fillRect(0, 0, w, 124); x.fillStyle = C.ink; x.fillRect(0, 118, w, 8); type(x, name, 74, w / 2, 64); x.fillStyle = C.grey; for (let k = 0; k < 5; k++) x.fillRect(44, 184 + k * 70, [340, 250, 360, 200, 300][k], 30); })); b.position.set(-TH / 2, H / 2, 0); f.rotation.y = -Math.PI / 2; f.position.x = -TH / 2 - .012; b.add(f); g.add(b); g.position.x = -7.6 + i * S; groups[1].add(g); return g; });
const X6 = -7.6 + 6 * S, step = Math.asin((S - TH) / H);
function topple(p, last) { const a = Array(7).fill(0), k = Math.min(6, Math.floor(p)); a[k] = k === 6 ? last : (p - k) * step; for (let i = k - 1; i >= 0; i--) a[i] = Math.min(Math.acos(TH / S), a[i + 1] + Math.asin((S * Math.cos(a[i + 1]) - TH) / H)); tiles.forEach((g, i) => { g.rotation.z = -Math.min(a[i], Math.PI / 2); }); }

/* 3. onboarding: the slider that turns 45 days into 30 */
const HX = X6 + H * .9 + 1.4, rail = box(7.4, .35, .9, C.ink, .15); rail.position.set(HX + 2.9, .18, 0); const grip = box(2.8, 2.6, 2.6, C.paper, .3), dayArt = art(512, 470, () => {}), days = decal(2.5, 2.3, dayArt), daysTop = decal(2.5, 2.3, dayArt); days.position.z = 1.315; daysTop.rotation.x = -Math.PI / 2; daysTop.position.y = 1.315; const daysBack = decal(2.3, 2.12, dayArt); daysBack.rotation.y = -Math.PI / 2; daysBack.position.x = -1.415; grip.add(days, daysTop, daysBack); groups[2].add(rail, grip); let shown = 0;
const setDays = n => { if (n !== shown) { shown = n; dayArt.redraw(x => type(x, n, 330, 256, 245)); } };

/* 4. frames: one person wears it, then everyone does */
const R = 2.7, r = 2.02, RX = HX + 5 + 1.4 + 2.35, PX = RX + 6, holed = (a, b) => { const s = new THREE.Shape(); s.absarc(0, 0, a, 0, Math.PI * 2); if (b) { const h = new THREE.Path(); h.absarc(0, 0, b, 0, Math.PI * 2, true); s.holes.push(h); } return s; }, slab = (s, d, seg = 64) => { const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: seg}); g.translate(0, 0, -d / 2); return g; };
const face = solid(slab(holed(r + .08), .4), C.paper), photo = new THREE.Mesh(new THREE.CircleGeometry(r, 72), paint('#fff', (() => { const t = new THREE.TextureLoader().load('asim.webp', () => dirty = true); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })(), true)); photo.position.z = .215; face.add(photo); face.position.set(PX, R, -.25); const foot = box(1.6, .7, 1.5, C.ink, .15); foot.position.set(PX, .35, -.4); groups[3].add(foot, face);
const ring = solid(slab(holed(R, r - .06), .5), C.sun), word = decal(R * 2, R * 2, art(1024, 1024, x => { x.font = '800 104px "Figtree"'; x.fillStyle = C.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; const t = 'Super Learner', q = 1024 / 2 / R * ((R + r) / 2 - .02), widths = [...t].map(c => x.measureText(c).width * .97), sum = widths.reduce((a, b) => a + b); let run = -sum / 2; [...t].forEach((c, i) => { const a = (run + widths[i] / 2) / q; run += widths[i]; x.save(); x.translate(512 + Math.sin(a) * q, 512 + Math.cos(a) * q); x.rotate(-a); x.fillText(c, 0, 0); x.restore(); }); })); word.position.z = .262; ring.add(word); groups[3].add(ring);
const crowd = [], tints = [C.sun, C.mint, C.sky, C.orange, C.lilac]; for (let c = 0; c < 6; c++) for (let q = 0; q < 3; q++) { const g = new THREE.Group(), coin = solid(slab(holed(.66), .3, 28), C.grey), halo = solid(slab(holed(.88, .6), .36, 28), tints[(c * 2 + q) % 5]); g.add(coin, halo); g.position.set(PX + 4.1 + c * 1.85 + (q % 2) * .5, .9, 1.9 - q * 1.9); g.userData = {at: c * .16 + q * .05, halo}; groups[3].add(g); crowd.push(g); }

/* 5. the assistant, then the door */
const BX = PX + 17, bubbleShape = new THREE.Shape(); { const w = 2.2, h = 1.35, k = .55; bubbleShape.moveTo(-w + k, -h); bubbleShape.lineTo(-1.1, -h); bubbleShape.lineTo(-1.5, -h - 1); bubbleShape.lineTo(-.1, -h); bubbleShape.lineTo(w - k, -h); bubbleShape.absarc(w - k, -h + k, k, -Math.PI / 2, 0); bubbleShape.lineTo(w, h - k); bubbleShape.absarc(w - k, h - k, k, 0, Math.PI / 2); bubbleShape.lineTo(-w + k, h); bubbleShape.absarc(-w + k, h - k, k, Math.PI / 2, Math.PI); bubbleShape.lineTo(-w, -h + k); bubbleShape.absarc(-w + k, -h + k, k, Math.PI, Math.PI * 1.5); }
const bubble = solid(slab(bubbleShape, .6, 12), C.mint), ask = decal(4, 2.5, art(800, 500, x => type(x, '?', 400, 400, 262))), yes = decal(4, 2.5, art(800, 500, x => type(x, 'Come in', 190, 400, 250))); ask.position.z = .315; yes.position.z = -.315; yes.rotation.y = Math.PI; bubble.add(ask, yes); groups[4].add(bubble);
const DX = BX + 5.5, DW = 4.4, DH = 7; for (const [w, h, y, z] of [[.8, DH + .7, (DH + .7) / 2, -DW / 2 - .35], [.8, DH + .7, (DH + .7) / 2, DW / 2 + .35], [.8, .7, DH + .35, 0]]) { const p = box(w, h, y > DH ? DW + 1.4 : .7, C.paper, .1); p.position.set(DX, y, z); world.add(p); }
const light = new THREE.Mesh(new THREE.PlaneGeometry(DW + .5, DH + .3), paint('#fff', null, true)); light.rotation.y = -Math.PI / 2; light.position.set(DX + .5, DH / 2, 0); const hinge = new THREE.Group(), leaf = box(.3, DH - .08, DW - .08, C.sun, .08), knob = solid(new THREE.SphereGeometry(.24, 24, 16), C.ink); leaf.position.z = -DW / 2; knob.position.set(-.38, -.2, -DW / 2 + .6); leaf.add(knob); hinge.position.set(DX - .2, DH / 2, DW / 2); hinge.add(leaf); world.add(light, hinge);

/* ---------- the whole chain as one function of time ---------- */
const K = {press: 1.15, tile: 1.75, last: 3.25, grip: 3.52, ring: 4.95, wave: 6.35, ask: 7.75, door: 8.2, fly: 8.5, end: 10.1}, lift = [0, 0, 0, 0, 0];
const SAY = [[0, 'It only takes a small push.', ''], [.95, 'What’s more meaningful, 2 words or 20?', 'AI Talent Insights, PwC'], [2.05, 'Bring many systems down to one.', 'SAP Work Zone, IBM'], [3.6, 'Cut 45 days to 30.', 'Start at IBM. 70% of questions answered without a person'], [5.25, 'Let people inspire each other.', 'Campaign catalyst platform, IBM'], [7.2, 'Guide people to their next step.', 'Playmaker, PHQ Global'], [8.72, '', '']];
function pose(t) {
  /* ball */ let bx = -15.2, by = 4.4, bz = 0; if (t < .6) bx = mix(-15.2, -13.9, seg(t, 0, .6) ** 1.6); else if (t < K.press) { const k = seg(t, .6, K.press); bx = mix(-13.9, -11.2, k); by = mix(4.4, 2.55, k * k) + Math.sin(k * Math.PI) * .35; } else if (t < K.tile) { const k = seg(t, K.press, K.tile); bx = mix(-11.2, -8.9, k); by = mix(2.55, 3, k) + Math.sin(k * Math.PI) * 1.5; } else { const k = seg(t, K.tile, K.tile + .5), j = out(seg(t, K.tile, K.tile + 1.7)); bx = -8.9 - j * .6; by = Math.max(1, mix(3, 1, k * k)); bz = j * 4.6; }
  ball.position.set(bx, by, bz); ball.rotation.z = -(bx + 15.2) * .9; ball.rotation.x = bz; const hit = Math.max(0, 1 - Math.abs(t - K.press) / .09); ball.scale.set(1 + hit * .16, 1 - hit * .26, 1 + hit * .16);
  const pk = t < K.press ? 0 : Math.exp(-(t - K.press) * 4) * Math.cos((t - K.press) * 13); key.position.set(-11.2, 1.05 - clamp(pk, -.2, 1) * .42, 0);
  /* tiles */ topple(6 * seg(t, K.tile, K.last) ** .85, Math.PI / 2 * seg(t, K.last, K.last + .42) ** 1.7);
  /* slider */ const u = seg(t, K.grip, K.ring), gx = u * (1.55 - .55 * u); grip.position.set(HX + 5 * gx, 1.68, 0); setDays(Math.round(45 - 15 * io(u)));
  /* frame */ const w = seg(t, K.ring, K.wave), roll = out(w), rock = t > K.wave - .3 ? Math.sin((t - K.wave + .3) * 11) * Math.exp(-(t - K.wave + .3) * 3.6) * .13 : 0; ring.position.set(mix(RX, PX, roll) + rock * R, R, mix(.55, .32, roll)); ring.rotation.z = (1 - roll) * (PX - RX) / R - rock;
  crowd.forEach(g => { const k = seg(t, K.wave + g.userData.at, K.wave + g.userData.at + .5); g.position.y = .9 + Math.sin(k * Math.PI) * 1.3; g.userData.halo.scale.setScalar(k === 0 ? .001 : .4 + .6 * out(k)); g.userData.halo.visible = k > 0; });
  /* bubble and door */ const f = seg(t, K.ask, K.ask + .6); bubble.position.set(BX, 3.1 + Math.sin(f * Math.PI) * 1.1, -3.4 * io(f)); bubble.rotation.y = TURN + Math.PI * io(f) * 1; hinge.rotation.y = -1.7 * io(seg(t, K.door, K.door + .8));
  groups.forEach((g, i) => { g.position.y = lift[i] * .5; });
}
let TURN = -.35; const POSE = [[-54, 23, 13.4], [1, 4.2, -.5]];
/* ---------- camera: far enough to see it all, then beside the action ---------- */
const eye = new THREE.Vector3(), at = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), b1 = new THREE.Vector3(), b2 = new THREE.Vector3(); let tall = false, W = 1, Hh = 1, mx = 0, my = 0, px = 0, py = 0;
const FX = [[0, -13], [K.press, -10], [K.tile, -7], [K.last, 0], [K.ring, HX + 6], [K.wave, PX - .6], [K.wave + .45, PX + 1.6], [K.ask, BX - 2.5], [K.fly, BX + 1], [K.end, DX]];
function focus(t) { let i = 0; while (i < FX.length - 2 && t > FX[i + 1][0]) i++; const [t0, x0] = FX[i], [t1, x1] = FX[i + 1], s = j => { const p = FX[Math.max(0, j - 1)], n = FX[Math.min(FX.length - 1, j + 1)]; return (n[1] - p[1]) / (n[0] - p[0]); }, h = t1 - t0, k = clamp((t - t0) / h); return x0 * (2 * k ** 3 - 3 * k * k + 1) + s(i) * h * (k ** 3 - 2 * k * k + k) + x1 * (-2 * k ** 3 + 3 * k * k) + s(i + 1) * h * (k ** 3 - k * k); }
/* the opening shot: camera, what it looks at, how far to slide the picture (share of the screen), my angle, my bubble.
   On narrow screens I stand in the gap between the words and the project links, whatever its size. */
let gap = [.45, .8];
function SHOT() {
  const wide = W / Hh > 1.35; if (wide) { const z = clamp(1.88 / (W / Hh), .95, 1.35), a = [-12, 5, -3]; return [[a[0] - 29 * z, a[1] + 4 * z, a[2] + 20 * z], a, [.17 + clamp((1200 - W) / 300) * .1, .02 + (z - 1) * .3], -1, [6.4, 7.4, .5, 1]]; }
  const slim = W < 600, a = [-12, 4.2, -3], z = Math.max(slim ? Hh / W / 1.95 : 1, .4 / (gap[1] - gap[0])), e = slim ? [-40, 10, 30] : [-38, 8, 26];
  return [[a[0] + e[0] * z, a[1] + e[1] * z, a[2] + e[2] * z], a, [slim ? .06 : .13, (gap[0] + gap[1]) / 2 - .51], -.92, slim ? [5, 9.1, .5, .85] : [6.4, 7.6, .5, .95]];
}
function look(t) {
  greet(t);
  if (tall) { a1.set(...POSE[0]); a2.set(...POSE[1]); if (W < 600) Hh < 720 ? (a1.set(-78, 25, 18.6), a2.set(1, 7, -.8)) : (a1.set(-62, 23.5, 15.2), a2.set(1, 5.4, -.6)); } else { const z = clamp(1.78 / camera.aspect, .85, 1.5); a1.set(-29 * z - 2, 17.5 * z, 31 * z); a2.set(1.2, 2.1, 0); }
  const V = SHOT(); a1.set(...V[0]); a2.set(...V[1]); FACE = V[3]; CHAT = V[4]; DROP = W < 600 ? 1.6 : 3;
  const x = focus(t), d = tall ? 1.42 : 1; b1.set(x - 12 * d, 8.5 * d, 17 * d); b2.set(x + (tall ? .6 : 1.2), tall ? 2.9 : 3.1, 0); const go = io(seg(t, .15, 1.3)), fly = io(seg(t, K.fly, K.end));
  eye.lerpVectors(a1, b1, go); at.lerpVectors(a2, b2, go); if (fly) { const side = out(seg(t, K.fly, K.end - .3)); eye.set(mix(eye.x, DX - .6, fly), mix(eye.y, DH / 2, fly), mix(eye.z, 0, side)); at.lerp(b2.set(DX + 6, DH / 2, 0), Math.min(1, fly * 1.5)); }
  const free = 1 - go; eye.x += px * 3 * free; eye.y -= py * 2 * free; camera.position.copy(eye); camera.lookAt(at); camera.setViewOffset(W, Hh, -V[2][0] * W * free, -V[2][1] * Hh * free, W, Hh);
}
function size() { W = hero.clientWidth; Hh = hero.clientHeight; tall = W / Hh < .95; renderer.setSize(W, Hh, false); renderer.getDrawingBufferSize(res); line.value = 1.6 * renderer.getPixelRatio(); camera.aspect = W / Hh; camera.fov = tall ? 34 : 30; camera.updateProjectionMatrix(); if (!playing && t === 0) { const h = hero.getBoundingClientRect(); gap = [(document.querySelector('#open').getBoundingClientRect().bottom - h.top) / Hh, (document.querySelector('#ways').getBoundingClientRect().top - h.top) / Hh]; } dirty = true; }

/* ---------- sound ---------- */
const SOUND = score(K, LAND, crowd.filter((g, i) => i % 2 === 0).map(g => g.userData.at)), hear = (list, a, b) => { for (const [at, play] of list) if (at > a && at <= b) play(sfx); };
/* turning the sound on plays the entrance again, so there is something to hear */
addEventListener('soundon', e => { if (calm || playing || t !== 0 || !live) return; e.preventDefault(); HI.t = 0; dirty = true; });

/* ---------- running it ---------- */
var t = 0, playing = false, live = true, dirty = true, last = 0, over = -1, line0 = say.textContent, idle = 0;
function words(text, more) { if (say.textContent === text) return; note.textContent = more || ''; say.textContent = text; say.classList.remove('new'); void say.offsetWidth; say.classList.add('new'); }
function reset() { playing = false; t = 0; hero.classList.remove('run'); words(line0); white.style.opacity = 0; dirty = true; }
function enter() { document.querySelector('#feedback').scrollIntoView({behavior: 'instant'}); reset(); white.style.transition = 'none'; }
function start() { if (calm) { document.querySelector('#feedback').scrollIntoView(); return; } if (playing) return; sfx.press(); playing = true; hero.classList.add('run'); tag.hidden = true; over = -1; }
function draw() { pose(t); look(t); renderer.render(scene, camera); }
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!live) return; requestAnimationFrame(frame); idle += dt; HI.t += dt; if (!playing) hear(SOUND.hello, HI.t - dt, HI.t);
  if (playing) { t += dt * .78; hear(SOUND.run, t - dt * .78, t); const s = SAY.findLast(s => t >= s[0]); if (s) words(s[1], s[2]); white.style.opacity = seg(t, K.end - .35, K.end); if (t >= K.end) enter(); }
  const kx = px + (mx - px) * .06, ky = py + (my - py) * .06; if (Math.abs(kx - px) + Math.abs(ky - py) > .0004) dirty = true; px = kx; py = ky;
  lift.forEach((v, i) => { const n = v + ((over === i && !playing ? 1 : 0) - v) * .2; if (Math.abs(n - v) > .001) dirty = true; lift[i] = n; });
  if (playing || dirty || !calm) { dirty = false; pose(t); if (!playing && !calm) { const n = Math.max(0, Math.sin(idle * 1.6)) * .22; ball.position.x += n; ball.rotation.z -= n * .9; } look(t); renderer.render(scene, camera); }
}
new IntersectionObserver(e => { const on = e[0].intersectionRatio > .05; if (!on && (playing || t)) reset(); if (on && !live) { live = true; last = performance.now(); requestAnimationFrame(frame); } live = on; }, {threshold: [0, .05, .2]}).observe(hero);
new ResizeObserver(size).observe(hero); size(); push.addEventListener('click', start);

/* the objects are doors too: point at one to see which project it is, press it to go there */
const LINKS = [...document.querySelectorAll('#ways a')], ray = new THREE.Raycaster(), spot = new THREE.Vector2(), where = new THREE.Vector3(), MID = [[-11.2, 2.2], [-3.7, 4.6], [HX, 3.9], [PX + 1, 6], [BX, 5]];
function pick(e) { const b = canvas.getBoundingClientRect(); spot.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(spot, camera); if (ray.intersectObjects([ball, ledge, me], true).length) return 'ball'; const h = ray.intersectObjects(groups, true)[0]; if (!h) return -1; let o = h.object; while (o.userData.i === undefined || !groups.includes(o)) o = o.parent; return o.userData.i; }
function show(i) { over = typeof i === 'number' ? i : -1; if (over < 0 || playing) { tag.hidden = true; return; } tag.textContent = LINKS[over].firstChild.textContent; tag.hidden = false; where.set(MID[over][0], MID[over][1] + .6, 0).project(camera); tag.style.transform = `translate(${clamp((where.x + 1) / 2 * W, 80, W - 80)}px,${(1 - where.y) / 2 * Hh}px) translate(-50%,-100%)`; }
hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX / W * 2 - 1; my = e.clientY / Hh * 2 - 1; if (e.target !== canvas) return; const p = pick(e); show(p); canvas.style.cursor = p === -1 ? '' : 'pointer'; });
canvas.addEventListener('click', e => { if (playing) return; const p = pick(e); if (p === 'ball') start(); else if (p >= 0) LINKS[p].click(); }); LINKS.forEach((a, i) => { a.addEventListener('pointerenter', () => show(i)); a.addEventListener('pointerleave', () => show(-1)); a.addEventListener('focus', () => show(i)); a.addEventListener('blur', () => show(-1)); });
hero.classList.add('ready'); requestAnimationFrame(frame);
window.heroAt = v => { live = false; t = v; const s = SAY.findLast(s => t >= s[0]); hero.classList.toggle('run', v > 0); if (s) words(s[1], s[2]); draw(); };
