/* what sounds when: `hello` runs with the entrance, `run` with the chain reaction */
export function score(K, LAND, crowd) {
  const first = (a, b, f) => Array.from({length: a}, (_, i) => [b(i), f(i)]);
  return {
    hello: [...first(4, i => LAND(i) - .3, i => s => s.swish(.1, .1)), ...first(4, LAND, i => s => s.block(i, i === 3)), [1.86, s => s.pop(4)]],
    run: [...first(4, i => .68 + (3 - i) * .07, i => s => s.block(i, false)), [.6, s => s.swish(.16, .2)], [K.press, s => s.press()], [K.tile, s => s.knock(0, .5)], ...first(6, i => K.tile + ((i + 1) / 6) ** (1 / .85) * (K.last - K.tile), i => s => s.knock(i + 1, .42)), [K.last + .4, s => s.thud()],
      ...first(15, i => { let a = 0, b = 1; const w = (i + .5) / 15; for (let n = 0; n < 24; n++) { const m = (a + b) / 2; m * m * (3 - 2 * m) < w ? a = m : b = m; } return K.grip + a * (K.ring - K.grip); }, i => s => s.tick(i / 14)), [K.ring, s => { s.knock(3, .4); s.roll(1.35); }], [K.wave - .25, s => s.thud(.45)],
      ...crowd.map((at, i) => [K.wave + at + .06, s => s.pop(i % 11, .2)]), [K.ask, s => s.swish(.3, .35)], [K.ask + .5, s => s.pop(5, .4)], [K.door, s => s.swish(.26, .6)], [K.door + .12, s => s.chord([0, 4, 7, 12])], [K.fly + .5, s => s.swish(.3, .8)]].sort((a, b) => a[0] - b[0])};
}
