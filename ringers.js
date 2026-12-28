// The people, their ropes and the bells above them, drawn as shapes against the light. The room shader adds the coloured edges.
// Sizes are in "one adult tall", y grows upward from the floor.
const People = (() => {
  const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, ease = k => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k));
  const CAST = {
    you: { tall: .97, coat: '#8a94a8', long: .3, hair: '#5a3c2a', head: 'bob', scarf: '#ffb21a' },
    gran: { tall: .9, coat: '#ffffff', long: .62, hair: '#ffffff', head: 'bun', scarf: '#ffffff' },
    pike: { tall: 1.08, coat: '#6d6a5c', long: .55, hair: '#cfcac0', head: 'cap', thin: .86 },
    dilys: { tall: .84, coat: '#a06a8c', long: .5, hair: '#d8d4cc', head: 'bun', thin: 1.18 },
    ama: { tall: 1, coat: '#4c78a8', long: .12, hair: '#241c1a', head: 'puff', thin: 1.02 },
    robin: { tall: .7, coat: '#c25a4a', long: .16, hair: '#a5562c', head: 'tails', box: .14 },
    dad: { tall: 1.06, coat: '#c8bfae', long: .1, hair: '#7a4426', head: 'short', thin: 1.28 },
    col: { tall: 1.02, coat: '#d0862e', long: .08, hair: '#e8c33a', head: 'helmet', thin: 1.1 },
    vicar: { tall: 1.01, coat: '#3a3644', long: .93, hair: '#8a7a6a', head: 'monk', thin: 1.05 },
  };

  // Where hands and bell are between one stroke (u = 0) and the next (u = 1). The bell speaks just after the pull begins.
  const hands = u => u < .2 ? mix(.6, 0, ease(u / .2)) : u < .74 ? mix(0, 1, ease((u - .2) / .54)) : u < .87 ? 1 : mix(1, .6, ((u - .87) / .13) ** 2);
  const sally = (u, back) => back ? mix(2.3, hands(u), ease((u - .25) / .55)) : u < .2 ? hands(u) : mix(0, 2.3, ease((u - .2) / .6));
  const swing = u => u < .16 ? mix(.8, 1, ease(u / .16)) : u < .42 ? 1 : mix(1, -.8, ease((u - .42) / .58) * .55 + ((u - .42) / .58) * .45); // in half turns, 1 = mouth up

  function limb(g, x1, y1, x2, y2, a, b, side, w) { // two-bone arm; the elbow takes whichever bend is lower and further out
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), d = Math.min(L, (a + b) * .999), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k));
    const [ex, ey] = [1, -1].map(o => [x1 + dx / L * k - dy / L * h * o, y1 + dy / L * k + dx / L * h * o]).sort((p, q) => (q[0] * side - q[1] * 1.3) - (p[0] * side - p[1] * 1.3))[0];
    g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(ex, ey); g.lineTo(x2, y2); g.stroke();
  }

  function person(g, who, u, back, colour, top, time, seed, rest, rope) { // rest: 0 ringing, 1 arms down. rope: is it hanging there at all
    const p = CAST[who], w = p.thin || 1, up = hands(u) * (1 - rest), hy = mix(mix(.52, 1.2, up), .44, rest), lift = up * .015, lean = Math.sin(time * .9 + seed) * .004;
    const Y = p.box || 0, s = p.tall, sy = mix(.52, 1.2, sally(u, back)), hr = mix(.52, 1.2, hands(u));
    if (Y) { g.fillStyle = '#6a4a30'; g.fillRect(-.17, 0, .34, Y); g.fillStyle = '#402c1e'; g.fillRect(-.17, Y * .45, .34, .012); }
    g.save(); g.translate(lean, Y); g.scale(s, s); const roof = (top - Y) / s;
    // rope, tail and sally
    if (rope) { g.save(); g.globalAlpha = rope; g.strokeStyle = '#c9b48a'; g.lineWidth = .009; g.beginPath(); g.moveTo(0, roof); g.lineTo(0, hr); g.bezierCurveTo(.02, hr - .3, .15, .15, .05, .06 + up * .22); g.stroke();
    if (sy < roof + .2) { g.save(); g.beginPath(); g.roundRect(-.019, sy - .1, .038, .23, .018); g.clip(); g.fillStyle = colour; g.fillRect(-.03, sy - .1, .06, .24); g.fillStyle = '#fff3d8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-.03, sy - .08 + i * .062); g.lineTo(.03, sy - .055 + i * .062); g.lineTo(.03, sy - .03 + i * .062); g.lineTo(-.03, sy - .055 + i * .062); g.fill(); } g.restore(); } g.restore(); }
    // arms first: we stand behind them. Then legs, coat and head
    g.lineCap = g.lineJoin = 'round'; const skin = { ama: '#6b432e', gran: '#ffffff' }[who] || '#c99a78', reach = .118 * w - .012, fore = 1 - .74 * Math.exp(-(((hy - .92) / .17) ** 2)) * (1 - rest), side = mix(.02, .118 * w + .035, rest);
    g.strokeStyle = p.coat; for (const k of [-1, 1]) limb(g, k * reach, .79 + lift, k * side, hy + (k < 0 ? .035 : -.01) * (1 - rest), .185 * fore, .19 + .02 * (1 - fore), k, .056);
    g.fillStyle = skin; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * (side - .006), hy + (k < 0 ? .035 : -.01) * (1 - rest), .027, 0, TAU); g.fill(); }
    const hem = Math.max(.02, .47 - p.long * .5), a = .118 * w, b = (.092 + p.long * .09) * w, c = .098 * w;
    g.fillStyle = '#2b2a33'; if (hem > .06) for (const k of [-1, 1]) { g.beginPath(); g.roundRect(k * .052 * w - .038 * w, .02, .076 * w, .5, .03); g.fill(); }
    g.fillStyle = '#1d1a1f'; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(k * .055 * w - .045, 0, .09, .04, .018); g.fill(); }
    g.fillStyle = p.coat; g.beginPath(); g.moveTo(-.04, .855 + lift); g.quadraticCurveTo(-a, .85 + lift, -a - .012, .79 + lift); g.quadraticCurveTo(-c, .66, -c * .92, .57); g.lineTo(-b, hem); g.quadraticCurveTo(0, hem - .02, b, hem); g.lineTo(c * .92, .57); g.quadraticCurveTo(c, .66, a + .012, .79 + lift); g.quadraticCurveTo(a, .85 + lift, .04, .855 + lift); g.fill();
    if (who === 'dad') { g.strokeStyle = '#8f8674'; g.lineWidth = .012; g.beginPath(); g.moveTo(-c, .6); g.lineTo(c, .6); g.moveTo(0, .6); g.lineTo(-.03, .5); g.moveTo(0, .6); g.lineTo(.035, .49); g.stroke(); }
    if (who === 'col') { g.fillStyle = '#4a2f1a'; g.fillRect(-c, .53, 2 * c, .035); g.fillRect(c * .6, .45, .05, .1); }
    if (who === 'vicar') { g.fillStyle = '#e9e4da'; g.fillRect(-.035, .845 + lift, .07, .016); }
    g.fillStyle = skin; const hd = .93 + lift; g.fillRect(-.022, .84 + lift, .044, .05); g.beginPath(); g.ellipse(0, hd, .054, .068, 0, 0, TAU); g.fill();
    if (p.scarf) { g.fillStyle = p.scarf; g.beginPath(); g.roundRect(-.058, .845 + lift, .116, .036, .018); g.fill(); g.beginPath(); g.moveTo(.02, .86 + lift); g.lineTo(.062, .70 + Math.sin(time * 1.7 + seed) * .008); g.lineTo(.026, .69); g.lineTo(-.005, .85 + lift); g.fill(); }
    g.fillStyle = p.hair; const cap = (r, dy = 0) => { g.beginPath(); g.ellipse(0, hd + .012 + dy, .058 * r, .066 * r, 0, 0, TAU); g.fill(); };
    if (p.head === 'bob') { cap(1.06); g.beginPath(); g.roundRect(-.066, hd - .058, .132, .085, .03); g.fill(); }
    if (p.head === 'bun') { cap(1.02); g.beginPath(); g.arc(0, hd + .082, .034, 0, TAU); g.fill(); }
    if (p.head === 'cap') { cap(1.0, -.012); g.fillStyle = '#55524a'; g.beginPath(); g.ellipse(.008, hd + .046, .076, .034, -.12, 0, TAU); g.fill(); }
    if (p.head === 'puff') { cap(1); for (const [x, y, r] of [[0, .098, .056], [-.036, .083, .038], [.036, .083, .038]]) { g.beginPath(); g.arc(x, hd + y, r, 0, TAU); g.fill(); } }
    if (p.head === 'tails') { cap(1.05); for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * .082, hd - .02 + Math.sin(time * 3 + k) * .004, .021, .058, k * .35, 0, TAU); g.fill(); } }
    if (p.head === 'short') cap(1.04, .006);
    if (p.head === 'helmet') { g.fillStyle = '#5b3d28'; cap(1, -.01); g.fillStyle = p.hair; g.beginPath(); g.ellipse(0, hd + .03, .07, .056, 0, 0, Math.PI); g.fill(); g.fillRect(-.083, hd + .02, .166, .014); }
    if (p.head === 'monk') { g.beginPath(); g.ellipse(0, hd - .012, .062, .04, 0, 0, TAU); g.fill(); }
    g.restore();
  }

  function tower(g, x, y, r, turn, colour, glow) { // a bell on its wheel, seen edge on to the swing
    g.save(); g.translate(x, y); g.fillStyle = '#3b2a20'; g.fillRect(-r * 1.35, -r * .1, r * 2.7, r * .2); g.rotate(turn * Math.PI);
    g.strokeStyle = '#5a4330'; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.lineWidth = r * .045; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-Math.cos(i * TAU / 8) * r, -Math.sin(i * TAU / 8) * r); g.lineTo(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); g.stroke(); }
    g.fillStyle = colour; g.beginPath(); g.moveTo(-r * .2, r * .08); g.bezierCurveTo(-r * .36, r * .16, -r * .3, r * .62, -r * .56, r * .92); g.quadraticCurveTo(0, r * 1.04, r * .56, r * .92); g.bezierCurveTo(r * .3, r * .62, r * .36, r * .16, r * .2, r * .08); g.fill();
    g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(0, r * .95, r * .5, r * .07, 0, 0, TAU); g.fill(); g.fillStyle = colour; g.beginPath(); g.arc(0, r * 1.02, r * .1, 0, TAU); g.fill();
    if (glow > .01) { g.globalAlpha = glow; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, r * .55, r * .3, 0, TAU); g.fill(); }
    g.restore();
  }

  // spots: [{ x, scale, who, u, back, colour, glow, near, rest, rope, alpha, bell }], x and floor in pixels
  function draw(g, w, h, spots, { floor, bellY, bellR, time }) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    spots.forEach((s, i) => {
      if (s.bell !== false) tower(g, s.x, bellY + (s.drop || 0), bellR * (s.big || 1), swing(s.u) * (s.back ? -1 : 1), s.metal || '#a8803c', s.glow || 0);
      const roof = (floor + (s.near || 0) - bellY - (s.drop || 0) - (bellR || 0)) / s.scale;
      g.fillStyle = `rgba(0,0,0,${.45 * (s.alpha ?? 1)})`; g.beginPath(); g.ellipse(s.x, floor + (s.near || 0), s.scale * .2, s.scale * .028, 0, 0, TAU); if (s.who) g.fill();
      g.save(); g.translate(s.x, floor + (s.near || 0)); g.scale(s.scale, -s.scale); g.globalAlpha = s.alpha ?? 1;
      if (s.who) person(g, s.who, s.u, s.back, s.colour, roof, time, i * 1.7, s.rest || 0, s.rope ?? 1); g.restore();
    });
  }
  return { draw, CAST };
})();
