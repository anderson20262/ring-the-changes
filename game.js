// The evening itself: one clock, your two hands, the story and the menus.
(() => {
  const $ = id => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k;
  const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);

  const saved = { best: [], bias: 0, volume: .9, one: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
  try { Object.assign(saved, JSON.parse(localStorage.ringTheChanges || '{}')); } catch {}
  const save = () => { try { localStorage.ringTheChanges = JSON.stringify(saved); } catch {} };

  // Warm glass is yours: gold for your own bell, ruby for a nod. Cool glass rings itself.
  const GLASS = ['#ffab14', '#1c4fd6', '#0c8f8a', '#6a35c9', '#13924f', '#3f8fe8', '#2b2fb0', '#0f6fa8', '#d3122f'], PAL = new Float32Array(GLASS.flatMap(rgb));
  const CAST = { 3: ['you', 'pike', 'dilys'], 4: ['you', 'pike', 'dilys', 'ama'], 5: ['you', 'robin', 'dilys', 'ama', 'pike'], 6: ['you', 'robin', 'dilys', 'ama', 'dad', 'pike'], 8: ['you', 'robin', 'dilys', 'vicar', 'ama', 'col', 'dad', 'pike'] };
  const PANE = { 3: .8, 4: .7, 5: .66, 6: .63, 8: .6 }, GAP = .9;
  const TRUE = .055, CLOSE = .12, REACH = .2, LAYERS = [3, 8, 16]; // seconds; and how many in a row bring in the next part of the band

  // ---------- one night, laid out as glass ----------
  function build(k, auto) {
    const q = Nights.list[k], { n, blow } = q, leads = Method.ring(n, q.leads), R = leads[0].length, K = leads.length, rows = leads.flat(), rowT = n * blow, first = q.wait ? -2 : 0, blows = [];
    for (let r = -2; r < rows.length + 3; r++) (rows[r] || Method.rounds(n)).forEach((b, p) => {
      const l = clamp(Math.floor(r / R), 0, K - 1), i = r - l * R, yours = !auto && r >= first && r < rows.length;
      const y = l % 2 ? R - 1 - i : i; // read down one light and up the next, so the gold line never breaks
      blows.push({ r, p, b, l, i, y, t: (r * n + p) * blow, hand: !yours ? -1 : b === 1 ? 0 : r >= 0 && q.nod[l].includes(b) ? 1 : -1, inside: r >= 0 && r < rows.length, lit: 0, heat: 0 });
    });
    return { ...q, k, R, K, rows, leads, rowT, auto, paneH: PANE[n], arch: n * .575, blows, mine: blows.filter(b => b.hand >= 0), of: Array.from({ length: n }, (_, i) => blows.filter(x => x.b === i + 1)), notes: Nights.score(q), over: rows.length * rowT, cast: CAST[n] };
  }

  let N, play = null, T = 0, paused = false, clock = 0, sparks = [], fires = [], hot = new Set(), flash = new Float32Array(9), glow = [], last = [];
  const eye = { l: 0, out: 1, power: 1, dawn: 0, fade: 0, rest: 0, tied: 0, x: null }; // where we are looking, and how bright it is

  const paint = b => Glass.cell(b.l * N.R + b.y, b.p, b.b - 1, b.lit * 255, Math.min(1, b.heat) * 255, b.hand + 1 || (b.b === 1 ? 1 : 0));
  const thread = (r, lit) => { const b = N.of[0][r + 2]; Glass.cell(b.l * N.R + b.y, 8, b.p, lit * 255, 255, 0); };
  let flare = [], wave = 0, across = [];
  function stage(k, auto) {
    N = build(k, auto); Glass.window({ n: N.n, rows: N.R, lights: N.K, paneH: N.paneH, arch: N.arch, gap: GAP, pal: PAL, heads: Emblems(N.heads) });
    for (const b of N.blows) if (b.inside) { b.lit = auto ? .8 : 0; paint(b); if (b.b === 1) thread(b.r, b.lit); }
    sparks = []; fires = []; hot.clear(); flash.fill(0); glow = Array(5).fill(auto ? .8 : 0); flare = Array(5).fill(0); last = []; eye.x = null; wave = 0; across = N.blows.filter(b => b.inside).sort((a, b) => place(a)[0] - place(b)[0]);
  }
  const place = b => [b.l * (N.n + GAP) + b.p + .5, (b.y + .5) * N.paneH];

  // ---------- sound: one clock for ears, eyes and hands ----------
  let ctx, slack = null; // slack: the sound card's time minus the page's, for what you are hearing right now
  function sync(ms) {
    const o = ctx.getOutputTimestamp?.(), rough = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0), fine = o?.contextTime ? o.contextTime + (ms - o.performanceTime) / 1000 : rough;
    const d = (Math.abs(fine - rough) < .6 ? fine : rough) - ms / 1000; // just after a pause the browser can be seconds out
    slack = slack === null || Math.abs(d - slack) > .06 ? d : slack + (d - slack) * .04; // the browser reports it in jumps, so follow it gently
  }
  const heard = ms => ms / 1000 + slack, sleep = ms => new Promise(r => setTimeout(r, ms));
  const tuned = [];
  const tune = k => tuned[k] ||= (async () => { // every instrument a night needs, made a few milliseconds at a time
    const q = Nights.list[k], list = new Map([...Nights.score(q).map(e => [e.name, e.m]), ...q.bells.map(m => ['bell', m]), ...Nights.epilogue(q, 9).map(e => [e.name, e.m]), ['glint', 86], ['glint', 90], ['page', 0]].map(e => [e.join(), e])); let t = performance.now();
    for (const e of list.values()) { while (play && !N.auto) await sleep(400); Sound.warm([e]); if (performance.now() - t > 10) { await sleep(0); t = performance.now(); } }
  })();
  let awake = false, street = false; // street: all eight bells are cast, so the front page can ring them, far off
  function wake() { awake = true; ctx.resume(); Sound.volume(saved.volume); }

  // ---------- ringing ----------
  const pan = b => (b - 1) / (N.n - 1) * 1.1 - .55;
  function shine(b, light) { // a bell speaks: its pane lights, its ringer pulls
    b.at = b.hand < 0 ? b.t : T; last[b.b - 1] = b; flash[b.b - 1] = 1;
    if (!b.inside) return;
    b.lit = light; b.heat = light * (saved.calm ? .45 : 1); hot.add(b); paint(b); if (!N.auto) glow[b.l] += light / (N.R * N.n); if (b.p === N.n - 1 && b.i === N.R - 1) flare[b.l] = saved.calm ? .3 : 1; if (b.b === 1) thread(b.r, light > .5 ? 1 : .4);
    if (b.hand >= 0 || N.auto) { const [x, y] = place(b), c = Array.from(PAL.slice(b.hand === 1 ? 24 : (b.b - 1) * 3, b.hand === 1 ? 27 : b.b * 3)); if (b.hand >= 0 || b.b === 1) scatter(x, y, c, light); }
  }
  function scatter(x, y, c, k) { for (let i = 0; i < 12 * k; i++) { const a = Math.random() * 6.283, v = .6 + Math.random() * 2.2; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .8, r: .1 + Math.random() * .22, life: 1, d: 1.1 + Math.random() * 1.6, c: c.map(q => q * 2.2 + .25) }); } }

  function climb() { play.run++; play.top = Math.max(play.top, play.run); if (play.run >= LAYERS[play.heat]) Sound.heat(++play.heat, ctx.currentTime); }
  function slip() { play.heat = Math.max(0, play.heat - 1); play.run = play.heat ? LAYERS[play.heat - 1] : 0; Sound.heat(play.heat, ctx.currentTime); }

  function press(hand, ms) { // hand: 0 gold, 1 red, null either
    if (!play || paused || N.auto) return;
    const now = ctx.currentTime;
    if (play.hold) { // the last night begins when you do
      if (heard(ms) - play.from < 3) return;
      play.hold = false; play.t0 = now + 2 * N.rowT; T = -2 * N.rowT; const b = N.mine[0]; b.done = true; Sound.bell(N.bells[0], now, 1, pan(1)); shine(b, 1); climb(); play.good++; return;
    }
    const t = heard(ms) - play.t0 - saved.bias; if (t > N.over || t < N.mine[0].t - 1) return;
    if (saved.one || !N.nod.flat().length) hand = null;
    const near = N.mine.filter(b => !b.done && (hand === null || b.hand === hand) && Math.abs(t - b.t) <= REACH), b = near.find(b => Math.abs(t - b.t) <= CLOSE) || near.sort((a, b) => Math.abs(t - a.t) - Math.abs(t - b.t))[0];
    if (!b) { const l = clamp(Math.floor(t / N.rowT / N.R), 0, N.K - 1), who = hand === 1 && N.nod[l].length ? N.nod[l][0] : 1; Sound.bell(N.bells[who - 1], now, .55, pan(who)); flash[who - 1] = .5; slip(); return; } // rung, but not in the pattern
    const d = t - b.t, off = Math.abs(d), light = off <= TRUE ? 1 : off <= CLOSE ? .72 : .35;
    b.done = true; saved.bias = clamp(saved.bias + d * .05, -.15, .25); // if you are always a little late, so are your headphones
    Sound.bell(N.bells[b.b - 1], now, .75 + .25 * light, pan(b.b)); if (light === 1) Sound.play('glint', b.hand ? 90 : 86, now, { vel: .5, pan: pan(b.b) });
    shine(b, light); light > .5 ? climb() : slip(); if (light > .5) play.good++; if (b.r >= 0) { play.light += light; play.rung++; play.learnt[b.hand] += light > .5; }
    if (light < 1) { play.hint = { b, text: d < 0 ? 'early' : 'late', t: clock }; }
  }

  function start(k) {
    stage(k); show(null); Sound.hush(.3); wake(); ctx.resume(); Sound.heat(0, ctx.currentTime); sync(performance.now()); document.activeElement?.blur();
    const from = heard(performance.now());
    play = { from, t0: from + 4.2 + 2 * N.rowT, hold: !!N.wait, note: 0, blow: 0, seen: 0, late: 0, run: 0, top: 0, heat: 0, good: 0, light: 0, rung: 0, learnt: [0, 0], said: '' }; T = -2 * N.rowT - 4.2;
    N.booms = N.notes.filter(e => e.name === 'boom'); $('stop').hidden = false;
  }

  // What is said, and when, in seconds from the moment you take hold or from the first row in the glass
  function speak(t) {
    const p = t - play.from, total = N.over, L = N.R * N.rowT;
    let words = '', age = 0, len = 1; const say = (w, a, d) => { if (a >= 0 && a < d) { words = w; age = a; len = d; } };
    say('Look to.', p - .5, 1.3); say('Treble’s going.', p - 1.9, 1.2); say('She’s gone.', p - 3.2, play.hold ? 1e9 : 1.6);
    if (N.calls) N.calls.forEach((c, l) => say(c, T - (l + 1) * L + 1.7 * N.rowT, 1.5));
    if (N.dark != null) { say('There go the lights.', T - N.dark * L, 2.2); say('Listen for the gap.', T - N.dark * L - 2.4, 2.6); }
    say('That’s all.', T - total + .1, 1.9); say('Stand.', T - total - 3 * N.rowT + .3, 2);
    const a = words ? Math.min(1, age / .12, (len - age) / .35) : 0; if (words && play.said !== words) $('say').textContent = play.said = words; if (!words) play.said = '';
    $('say').style.opacity = a; $('say').style.transform = `scale(${1 + .12 * Math.exp(-age * 9)})`;

    const touch = matchMedia('(pointer: coarse)').matches, two = !saved.one; let tip = '';
    if (play.hold && p > 6) tip = 'It starts when you do.';
    else if (N.k === 0 && T > -2 * N.rowT - .8 && T < -.75 * N.rowT) tip = 'Listen first. Gran has these two.';
    else if (N.k === 0 && play.learnt[0] < 3 && T > -.75 * N.rowT && T < total) tip = touch ? 'Tap when the light reaches the gold glass' : 'Press Space when the light reaches the gold glass';
    else if (N.k === 2 && play.learnt[1] < 2 && T > -2 * N.rowT && T < total) tip = !two ? 'Gold is you. Red is a nod to Robin.' : touch ? 'Left thumb for gold. Right thumb nods to Robin: red.' : 'F for gold. J nods to Robin: red.';
    $('tip').hidden = !tip; if (tip && $('tip').textContent !== tip) $('tip').textContent = tip;
    const h = play.hint, k = h ? clamp(1 - (clock - h.t) / .7) : 0; $('hint').style.opacity = k;
    if (k) { const [x, y] = place(h.b); $('hint').textContent = h.text; $('hint').style.transform = `translate(${((x - eye.x) * eye.z + view.width / 2) / view.width * innerWidth}px, ${((y - eye.y) * eye.z + view.height / 2) / view.height * innerHeight - 18 - 22 * (1 - k)}px) translate(-50%, -100%)`; }
    const show = play.run >= 4 && T < total; $('run').style.opacity = +show; if (show) $('run').textContent = `${play.run} in a row`;
  }

  function perform(ms) { // everything that happens on the beat
    const t = heard(ms); if (!play.hold) T = t - play.t0;
    const ahead = ctx.currentTime - play.t0 + .22;
    if (!play.hold) {
      for (let e; (e = N.notes[play.note]) && e.t < ahead; play.note++) Sound.play(e.name, e.m, play.t0 + e.t, e.o);
      for (let b; (b = N.blows[play.blow]) && b.t < ahead; play.blow++) if (b.hand < 0) Sound.bell(N.bells[b.b - 1], play.t0 + b.t, b.b === 1 ? (b.r < 0 ? .5 : 1) : .8, pan(b.b));
      for (let b; (b = N.blows[play.seen]) && b.t <= T; play.seen++) if (b.hand < 0) shine(b, .86 + .14 * Math.random());
      for (let b; (b = N.mine[play.late]) && T - saved.bias > b.t + REACH; play.late++) if (!b.done) { b.done = true; slip(); }
      while (N.booms[0]?.t <= T) { const e = N.booms.shift(); if (saved.calm) continue; const W = N.n * N.K + GAP * (N.K - 1);
        fires.push(N.dark != null ? { x: eye.l * (N.n + GAP) + N.n * .2, y: -2, r: 16, amp: 2.6 * e.o.vel, d: 3.2, c: [.75, .85, 1.1] } : { x: W * (.08 + .84 * Math.random()), y: N.R * N.paneH * (Math.random() * .6 - .1), r: 5, amp: 5, d: 1.3, c: rgb(GLASS[Math.random() * 9 | 0]).map(q => q * 2 + .3) }); }
    } else if (t - play.from > .1 && !play.air) { play.air = true; for (const e of N.notes) if (e.o.dur > 20) Sound.play(e.name, e.m, 0, { ...e.o, dur: 40 }); }
    for (const W = N.n * N.K + GAP * N.K, to = (T - N.over) / 2.2 * W; across[wave] && place(across[wave])[0] < to; wave++) { const b = across[wave]; b.heat = b.lit * (saved.calm ? .15 : .42); hot.add(b); } // one last sweep across everything you lit
    speak(t);
    if (T > N.over + 3 * N.rowT + 2.6) finish();
  }

  function finish() {
    const yours = N.mine.filter(b => b.r >= 0), light = play.light / yours.length, k = N.k; play = null; $('stop').hidden = true; for (const id of ['say', 'hint', 'run']) $(id).style.opacity = 0; $('tip').hidden = true;
    if (light >= (saved.best[k]?.light ?? 0)) saved.best[k] = { light, panes: yours.map(b => Math.round(b.lit * 9)).join('') }; save();
    const word = light >= .97 ? 'Mr Pike took his cap off. He never takes his cap off.' : light >= .85 ? 'Mr Pike said, “That’ll do.” It doesn’t get better than that.' : light >= .6 ? '“A few gaps,” said Dilys. “Everyone has gaps.”' : light >= .2 ? '“Again on Tuesday,” said Dilys, and put the kettle on.' : 'The others rang around the space and left it open for you.';
    const lines = k < 4 ? [...N.after, word] : [word, ...N.after]; tale = { lines, i: -1, from: clock, until: clock + 1, notes: Nights.epilogue(N, 1 + lines.slice(0, -1).reduce((s, l) => s + stay(l), 0)) }; $('after').style.opacity = 0; $('after').textContent = '';
    $('score').textContent = `You rang ${yours.filter(b => b.lit > .5).length} of ${yours.length}. Your glass is ${Math.round(light * 100)}% lit.`;
    $('next').hidden = k > 3; $('next').className = 'gold'; show('end'); if (k < 4) tune(k + 1);
  }

  // ---------- pages ----------
  let page = 'title', from = 'title', tale = null; // tale: what people say afterwards, one line at a time, and the harp under it
  const stay = line => 1.9 + line.length * .05;
  function talk() {
    for (let e; (e = tale.notes[0]) && tale.from + e.t < clock + .1; tale.notes.shift()) { const t = ctx.currentTime + Math.max(0, tale.from + e.t - clock); if (e.name === 'bell') { Sound.bell(e.m, t, e.o.vel); flash[0] = 1; } else Sound.play(e.name, e.m, t, e.o); }
    const n = tale.lines.length - 1, left = tale.until - clock; $('after').style.opacity = tale.i < 0 ? 0 : Math.min(1, (clock - tale.since) / .8, tale.i < n ? left / .5 : 1);
    if (left <= 0 && tale.i < n) { tale.i++; $('after').textContent = tale.lines[tale.i]; tale.since = clock; tale.until = clock + stay(tale.lines[tale.i]); }
  }
  function show(id) {
    for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id;
    if (id === 'options' || id === 'about') from = page; if (page === 'end' && id !== 'end') { tale = null; Sound.hush(1.2); } page = id;
    if (id === 'title' && !(N?.auto && N.k === 4)) { play = null; stage(4, true); T = -2 * N.rowT; }
    if (id === 'nights') nightList(); if (id === 'title') $('begin').textContent = saved.best.length ? 'Carry on' : 'Begin';
  }
  const STAR = '<svg viewBox="-10 -10 20 20"><path d="M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z" fill="#fff"/></svg>', RING = '<svg viewBox="-10 -10 20 20"><circle r="6.5" fill="none" stroke="#fff" stroke-width="3"/></svg>';
  function book(q) { // a page of the method, one bell to a square, with a line through the treble
    const { n, R, K, rows } = build(q), wide = K * (n + 1) - 1, cols = Math.max(18, wide + 3), all = [Method.rounds(n), ...rows]; let s = '';
    for (let l = 0; l < K; l++) { const part = all.slice(l * R, l * R + R + 1), x0 = 1 + l * (n + 1);
      s += `<polyline points="${part.map((r, i) => `${x0 + r.indexOf(1) + .5},${i + .5}`).join(' ')}" fill="none" stroke="#f0a010" stroke-width=".34" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>`;
      part.forEach((r, i) => r.forEach((b, p) => { s += `<text x="${x0 + p + .5 + Math.sin(i * 7 + p * 3 + l) * .05}" y="${i + .8 + Math.cos(i * 5 + p * 11) * .05}">${b}</text>`; })); }
    const el = $('sheet'); el.style.setProperty('--cols', cols);
    el.innerHTML = `<svg viewBox="0 0 ${cols} ${R + 1}" role="img" aria-label="${rows.length} rows of numbers, each a different order of ${n} bells" font-size=".92" text-anchor="middle" fill="#333c5a" font-family="Cedarville Cursive, Bradley Hand, cursive">${s}</svg><figcaption>${Nights.list[q].note}</figcaption>`;
  }
  function open(k) { // the page before a night
    wake(); play = null; stage(k); const q = Nights.list[k], touch = matchMedia('(pointer: coarse)').matches; tune(k).then(() => { if (page === 'page' && N.k === k) greet(); });
    $('when').textContent = q.when; $('story').replaceChildren(...q.story.map(x => Object.assign(document.createElement('p'), { textContent: x })));
    const gold = `<span><i class="key">${STAR}</i>${q.nod.flat().length && !saved.one ? (touch ? 'Gold is you: tap the left side' : 'Gold is you: F, or the left arrow') : (touch ? 'Gold is you: tap' : 'Gold is you: Space')}</span>`, red = `<span><i class="key red">${RING}</i>${saved.one ? 'Red is a nod: the same key' : touch ? 'Red is a nod: tap the right side' : 'Red is a nod: J, or the right arrow'}</span>`;
    $('how').innerHTML = gold + (q.nod.flat().length ? red : ''); book(k); $('hold').disabled = true; $('hold').textContent = 'Tuning the bells…'; tune(k).then(() => { $('hold').disabled = false; $('hold').textContent = 'Take hold'; if (page === 'page') $('hold').focus({ preventScroll: true, focusVisible: false }); }); show('page');
  }
  function greet() { const t = ctx.currentTime + .05; Sound.play('page', 0, t); N.notes.filter(e => e.name === 'strings').slice(0, 3).forEach((e, i) => { Sound.play('strings', e.m, t + .3, { vel: .7, dur: 5, attack: 1.2, release: 4 }); Sound.play('harp', e.m + 12, t + .7 + i * .22, { vel: .6 }); }); }
  function nightList() {
    $('list').replaceChildren(...Nights.list.map((q, k) => {
      const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), m = build(k), g = c.getContext('2d'), W = m.n * m.K + GAP * (m.K - 1), H = m.R * m.paneH + m.arch, got = saved.best[k];
      c.width = 460; c.height = 260; const z = Math.min(450 / W, 250 / H); g.translate(230 - W * z / 2, 130 - H * z / 2 + m.arch * z); g.scale(z, z); m.mine.filter(x => x.r >= 0).forEach((x, i) => x.lit = got ? got.panes[i] / 9 : 0);
      for (let l = 0; l < m.K; l++) { const x = l * (m.n + GAP); g.fillStyle = got ? '#2b4aa8' : '#1c2856'; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x, -m.arch * .7, x + m.n / 2, -m.arch); g.quadraticCurveTo(x + m.n, -m.arch * .7, x + m.n, 0); g.fill(); }
      for (const o of m.blows) if (o.inside) { g.globalAlpha = o.hand < 0 ? (got ? .95 : .4) : got ? .16 + .84 * o.lit : .85; g.fillStyle = GLASS[o.hand === 1 ? 8 : o.b - 1]; g.fillRect(o.l * (m.n + GAP) + o.p + .05, (o.y + .06) * m.paneH, .9, m.paneH * .88); }
      b.append(c, Object.assign(document.createElement('b'), { textContent: q.when }), Object.assign(document.createElement('small'), { textContent: got ? `${q.title}, ${Math.round(got.light * 100)}% lit` : q.title })); b.onclick = () => open(k); li.append(b); return li;
    }));
  }

  // ---------- the picture ----------
  const view = $('view'), sil = document.createElement('canvas'), pen = sil.getContext('2d'); let quality = 1, slow = 0;
  function fit() {
    const r = Math.min(devicePixelRatio || 1, 2), W = innerWidth * r, H = innerHeight * r, k = Math.min(1, Math.sqrt(2.6e6 / (W * H))) * quality;
    view.width = Math.max(2, Math.round(W * k)); view.height = Math.max(2, Math.round(H * k)); Glass.resize(view.width, view.height); const p = Math.min(1, 1500 / Math.max(view.width, view.height)); sil.width = Math.round(view.width * p); sil.height = Math.round(view.height * p); eye.x = null;
  }

  function look(dt) { // the camera: close to one light while you ring, back to see the whole window afterwards
    const w = view.width, h = view.height, tall = h > w, on = play && !N.auto, W = N.n * N.K + GAP * (N.K - 1), H = N.R * N.paneH + N.arch, pull = k => 1 - Math.exp(-dt * k);
    const lead = on ? clamp(Math.floor((T + 2.2 * N.blow) / (N.R * N.rowT)), 0, N.K - 1) : page === 'page' ? 0 : N.K - 1, done = !on && page !== 'page' || on && T > N.over + .4;
    eye.l += (lead - eye.l) * pull(7); eye.out += (done - eye.out) * pull(on ? 1.5 : 2.2); eye.rest += ((!N.auto && (!on || T > N.over + 3 * N.rowT + .3 || heard(before) - play.from < .5)) - eye.rest) * pull(2.5); eye.tied += ((!N.auto && !on && page !== 'page' || on && T > N.over + 3 * N.rowT + .3) - eye.tied) * pull(2.5);
    const lights = N.dark != null && on && T > N.dark * N.R * N.rowT - .15 && T < (N.dark + 1) * N.R * N.rowT - .1; eye.power += (!lights - eye.power) * pull(lights ? 14 : 5);
    eye.dawn += ((N.k === 4 && (done && !N.auto)) * .8 - eye.dawn) * pull(.7); eye.fade += ((page === 'nights' || page === 'options' || page === 'about' || paused ? .5 : 1) - eye.fade) * pull(3);
    const o = ease(eye.out), floor = h * mix(tall ? .80 : .87, tall ? .55 : .63, o), sill = h * .008, top = h * mix(tall ? .105 : .015, .03, o);
    const near = Math.min(w * (tall ? .94 : .44) / (N.n + .6), (floor - sill - top) / H), far = Math.min(w * .94 / W, (floor - sill - top) / H), drift = tall && W * far < w * .95 && H * far < h * .26 ? Math.min((floor - top) / H * .62, w * .9 / (2 * N.n + GAP)) : far; // on a phone, walk along the window instead
    eye.z = near * (mix(1, drift / near, o)); const walk = drift > far ? W / 2 + Math.sin(clock * .16) * Math.max(0, W / 2 - w * .45 / drift) : W / 2;
    eye.x = mix(eye.l * (N.n + GAP) + N.n / 2, walk, o); eye.y = N.R * N.paneH - (floor - sill - h / 2) / eye.z; return { w, h, tall, o, floor };
  }

  function band({ h, w, tall, o, floor }) { // who stands where, and how far through their stroke they are
    const k = sil.width / w, n = N.n, left = Math.ceil(n / 2), gap = n > 6 ? .07 : .078, spots = N.cast.map((who, i) => {
      const b = last[i], next = b ? N.of[i][b.r + 3] : N.of[i][0], u = !b ? .985 : clamp((T - b.at) / ((next ? next.t : b.at + N.rowT) - b.at), 0, .985);
      const x0 = tall ? (i + .5) / n : i < left ? .265 - i * gap : .735 + (i - left) * gap, order = i < left ? left - 1 - i : i, x1 = tall ? (i + .5) / n : .5 + (order - (n - 1) / 2) * Math.min(.085, .62 / n);
      const hand = N.nod[Math.round(eye.l)]?.includes(i + 1);
      return { who, u: next && b ? u : .985, back: !!((b?.r ?? -1) & 1), x: mix(x0, x1, o) * w * k, scale: mix(tall ? .15 : .36, tall ? .11 : .2, o) * h * k, near: mix(tall ? 0 : (i % 2) * .02, (i % 2) * .008, o) * h * k, colour: i === 0 ? GLASS[0] : hand && !N.auto ? GLASS[8] : '#3f7fe8', glow: flash[i] * .8, big: .8 + .4 * i / n, rest: eye.rest, rope: 1 - eye.tied };
    });
    const me = spots[0], ghost = play && !N.auto && !N.wait ? ease((T + 2 * N.rowT + 1.6) / 1.2) * ease(-(T + .15 * N.rowT) / (.6 * N.rowT)) : 0; // she shows you the first two rows, and then it is your turn
    if (ghost > .01) spots.splice(0, 1, { ...me, who: 'gran', rest: 0, alpha: ghost * .7 }, { ...me, x: me.x + ghost * (tall ? .5 / n : .05) * w * k, rest: ghost, rope: 0, bell: false });
    if (N.k === 4 && !N.auto && eye.tied > .01 && page !== 'page') spots.unshift({ ...me, who: 'gran', x: me.x + (tall ? .5 / n : .036) * w * k, near: me.near - h * .012 * k, rope: 0, bell: false, alpha: eye.tied ** 3 * .5 });
    People.draw(pen, sil.width, sil.height, spots, { floor: mix(h * .97, floor + h * (tall ? .05 : .075), o) * k, bellY: h * mix(tall ? .05 : .1, -.16, o) * k, bellR: (tall ? w * .035 : h * .055) * k, time: clock });
  }

  let before = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const gone = ms - before, dt = clamp(gone / 1000, 0, .05); before = ms;
    // a machine that cannot keep up gets a slightly softer picture, never a slower one (and before drawing, or one frame would come out torn)
    slow = gone > 24 && gone < 200 ? slow + 1 : Math.max(0, slow - .5); if (slow > 40 && quality > .45) { quality *= .8; slow = 0; fit(); }
    if (!paused) {
      clock += dt;
      if (N.auto) { T += dt * .8; if (T > N.over + 5) { stage(N.k, true); T = -2 * N.rowT; } for (play = play || { seen: 0 }; N.blows[play.seen]?.t <= T; play.seen++) { const b = N.blows[play.seen]; shine(b, .86 + .14 * Math.random()); if (awake && street) Sound.bell(N.bells[b.b - 1], ctx.currentTime, .5, pan(b.b), 4); } }
      else if (play) { sync(ms); perform(ms); }
      for (const b of hot) { b.heat *= Math.exp(-dt * 4.5); if (b.heat < .01) { b.heat = 0; hot.delete(b); } paint(b); }
      for (let i = 0; i < 9; i++) flash[i] *= Math.exp(-dt * 5);
      sparks = sparks.filter(s => (s.life -= dt * s.d) > 0); for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 2.6 * dt; s.vx *= 1 - dt; }
      fires = fires.filter(f => (f.amp *= Math.exp(-dt * f.d)) > .02); flare = flare.map(f => f * Math.exp(-dt * 1.6));
    }
    if (page === 'end' && tale) talk();
    const s = look(dt); band(s);
    const on = play && !N.auto, r = on || N.auto ? (play?.hold ? -2 : clamp(Math.floor((T / N.blow + .5) / N.n), -3, N.rows.length)) : -9, l = clamp(Math.floor(r / N.R), 0, N.K - 1), i = r - l * N.R, bx = play?.hold ? .5 + .22 * Math.sin(clock * 2.4) - .5 : T / N.blow + .5 - r * N.n;
    const beam = r < -2 || r >= N.rows.length ? 0 : N.auto ? .4 : clamp((T + 2 * N.rowT + .3) * 4) * (saved.calm ? .6 : 1) * (eye.power ** 3);
    Glass.draw({ time: clock, cam: [eye.x, eye.y, eye.z], beam: [l * (N.n + GAP) + bx, ((l % 2 ? N.R - 1 - i : i) + .5) * N.paneH, play?.hold ? .8 : beam], head: glow.map((g, i) => g * (1 + .9 * flare[i])), flash, preview: mix(.75, 1, eye.power) * (page === 'end' ? .3 : 1), sparks: sparks.length > 400 ? sparks.slice(-400) : sparks, people: sil, floorY: s.floor, sun: [.2 + .05 * Math.sin(clock * .05), 1.5], dawn: eye.dawn, fade: eye.fade, focus: [eye.l, 1 - s.o], power: eye.power, fires: fires.slice(-4), haze: mix(1, .6, s.o) });
  }

  // ---------- hands ----------
  const LEFT = ['Space', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'ArrowLeft'], RIGHT = ['KeyJ', 'KeyK', 'KeyL', 'ArrowRight', 'Semicolon'];
  addEventListener('keydown', e => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { if (play && !N.auto) pause(!paused); return; }
    if (!play || N.auto || paused) return;
    const hand = LEFT.includes(e.code) ? 0 : RIGHT.includes(e.code) ? 1 : !N.nod.flat().length && /^Key|^Digit|^Arrow|^Enter/.test(e.code) ? 0 : -1; if (hand < 0) return;
    e.preventDefault(); press(hand, e.timeStamp);
  });
  view.addEventListener('pointerdown', e => { e.preventDefault(); press(e.clientX < innerWidth / 2 ? 0 : 1, e.timeStamp); });
  addEventListener('contextmenu', e => { if (play && !N.auto) e.preventDefault(); });

  async function pause(on) {
    if (on) { paused = true; ctx.suspend(); show('paused'); $('resume').focus({ focusVisible: false }); return; }
    show(null); $('say').textContent = 'Look to.'; $('say').style.opacity = 1; await sleep(700); $('say').style.opacity = 0; await ctx.resume(); slack = null; paused = false;
  }
  function leave() { paused = false; play = null; Sound.hush(.3); ctx.resume(); $('stop').hidden = true; for (const id of ['say', 'hint', 'run']) $(id).style.opacity = 0; $('tip').hidden = true; }
  addEventListener('visibilitychange', () => { if (document.hidden && play && !N.auto && !paused) pause(true); });

  document.addEventListener('click', e => { const to = e.target.closest('[data-show]')?.dataset.show; if (to) show(to === 'back' ? from : to); });
  $('begin').onclick = () => { const k = Nights.list.findIndex((_, i) => !saved.best[i]); open(k < 0 ? 0 : k); };
  $('hold').onclick = () => start(N.k); $('again').onclick = () => start(N.k); $('next').onclick = () => open(N.k + 1); $('stop').onclick = () => pause(true); $('resume').onclick = () => pause(false);
  $('restart').onclick = () => { const k = N.k; leave(); start(k); }; $('leave').onclick = () => { leave(); show('title'); };
  $('volume').value = saved.volume; $('volume').oninput = e => { saved.volume = +e.target.value; Sound.volume(saved.volume); save(); };
  for (const id of ['one', 'calm']) { $(id).checked = saved[id]; $(id).onchange = e => { saved[id] = e.target.checked; save(); }; }

  if (!Glass.init(view)) { show('sorry'); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); Sound.init(ctx);
  fit(); addEventListener('resize', fit); show('title'); requestAnimationFrame(frame);
  (async () => { await sleep(300); for (let k = 0; k < 5; k++) await tune(k); street = true; })();
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, { once: true });
  window.Ring = { get state() { return { page, k: N.k, T, play, paused, mine: N.mine, ready: tuned.length, eye, quality }; }, press, start, open, saved }; // for the test robot and the film
})();
