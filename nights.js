// The five nights: what is rung, what the band plays underneath, and what people say.
// Gran's bell is always the same note, D. The key moves around it (B flat, A, G, D minor) and on the last night it is home.
const Nights = (() => {
  const x = (s, k) => Array(k).fill(s);
  const MAJOR = 'x18x18x18x18x18x18x18x', BOB = MAJOR + '14', SINGLE = MAJOR + '1234';

  const nights = [
    {
      title: 'Three bells', when: 'The first night', n: 3, blow: .4, bells: [74, 72, 70],
      leads: ['123.123.123.123.123.123', '3.1.3.1.3.1', '3.1.3.1.3.1'], nod: [[], [], []], heads: ['key', 'pike', 'teapot'],
      story: ['Gran rang the treble at Long Hallow for forty-one years. It is the lightest bell, so it goes first.', 'After she died the tower went quiet. She left me a key, and a notebook full of numbers.', 'Mr Pike and Dilys were already on the stairs. “Three’s enough to start,” he said.'],
      note: 'Ring when the light gets to you. Not when you think it should.',
      after: ['There are six ways to order three bells. That was all of them, twice.'],
      chords: 'Bb:2 Eb:2 F7sus F | Bb Bb/D Eb Cm7 F7sus F | Gm7 Eb Bb/D Cm7 F7sus F', end: 'Bb',
      tune: { 2: [[1, 74], [1, 79], [1, 77], [1, 75], [1, 77], [1, 81]] }, last: 82, air: { wind: .7 },
    },
    {
      title: 'Four bells', when: 'The second night', n: 4, blow: .27, bells: [74, 73, 71, 69],
      leads: x('x14x14x14x12', 3), nod: [[], [], []], heads: ['pike', 'teapot', 'bus'],
      story: ['Ama drives the number 9. She heard us from the bus stop and came straight up.', 'She had left the engine running.'],
      note: 'Never the same order twice. That is the only rule there is.',
      after: ['Four bells can go in twenty-four orders. That was every one.'],
      chords: 'A:2 F#m7:2 Dmaj7:2 E:2 | A/C#:2 D:2 Bm7:2 Esus:2 | F#m7:2 D:2 E:2 A:2', end: 'A',
      tune: { 2: [[1, 73], [1, 76], [2, 78], [1, 76], [1, 80], [2, 81]] }, last: 81, air: { wind: .5 },
    },
    {
      title: 'Five bells', when: 'The third night', n: 5, blow: .25, bells: [74, 72, 71, 69, 67],
      leads: x('5.1.5.1.5.1.5.1.5.125', 4), nod: x([2], 4), heads: ['pike', 'teapot', 'bus', 'robin'],
      story: ['Robin is eleven. She can pull a bell all right. She can’t yet tell when.', 'So you nod, and she pulls.'],
      note: 'A learner watches your face, not her rope.',
      after: ['Five bells, a hundred and twenty orders. You rang forty and nobody fell over.'],
      chords: 'Gadd9:2 Em7:2 Cmaj7:2 G/B:2 Dsus:2 | Em7:2 Cmaj7:2 G/B:2 Am7:2 Dsus:2 | Cmaj7:2 D:2 Bm7:2 Em7:2 D:2 | Cmaj7:2 D:2 G/B:2 Cmaj7:2 Dsus D', end: 'G',
      tune: { 3: [[1, 76], [1, 79], [1, 78], [1, 81], [2, 83], [1, 79], [1, 76], [1, 79], [1, 78]] }, last: 79, air: { wind: .35 },
    },
    {
      title: 'Six bells', when: 'The fourth night', n: 6, blow: .225, bells: [74, 72, 70, 69, 67, 65],
      leads: x('x16x16x16x16x16x12', 5), nod: [[2], [2], [2], [2, 5], [2, 5]], dark: 2, heads: ['teapot', 'bus', 'bolt', 'robin', 'loaf'],
      story: ['Robin’s dad came to fetch her home, and stayed.', 'Halfway through, the storm took out the lights.'],
      note: 'If you can’t see, count the bells in front of you. There is a gap exactly your size.',
      after: ['Col came about the lights. The vicar came about the noise.', 'They both stayed.'],
      chords: 'Dm:4 Bbmaj7:4 Gm7:2 Am7:2 | Dm:2 C:2 Bbmaj7:2 F/A:2 Gm7:2 Am7:2 | Dm:12 | Bbmaj7:2 C:2 Dm:2 F/A:2 Gm7:2 Am7:2 | Bb:2 C:2 F:2 Gm7:2 Bb C Am7:2', end: 'Dm',
      tune: { 3: [[1, 74], [1, 77], [1, 76], [1, 79], [2, 81], [1, 81], [1, 77], [1, 79], [1, 74], [2, 76]], 4: [[1, 77], [1, 74], [1, 79], [1, 76], [2, 81], [1, 82], [1, 79], [1, 77], [1, 76], [1, 72], [1, 76]] }, last: 74, air: { wind: 1.3, rain: 1 },
    },
    {
      title: 'Eight bells', when: 'New Year’s Eve', n: 8, blow: .19, bells: [74, 73, 71, 69, 67, 66, 64, 62],
      leads: [SINGLE, BOB, BOB, BOB, SINGLE], calls: ['Single!', 'Bob!', 'Bob!', 'Bob!', 'Single!'], nod: [[2], [2], [2, 6], [2, 6], [2, 4, 6]], heads: ['loaf', 'bulb', 'bicycle', 'robin', 'key'], wait: true,
      story: ['The last page in the notebook has eighty rows on it and no date. All the others have a date.', 'She wrote this one herself. Nobody has ever rung it.'],
      note: 'For eight. When there are eight.',
      after: ['Eight bells can go in 40,320 orders. In 1963 eight people in Loughborough rang the lot. It took them eighteen hours.', 'We’ve done eighty.', 'Practice is on Tuesdays. There’s always a rope.'],
      chords: 'D:4 Bm7:4 Gmaj7:4 Asus:2 A:2 | D/F#:2 G:2 A:2 Bm7:2 G:2 D/F#:2 Em7:2 A:2 | Bm7:2 F#m7:2 G:2 D:2 Em7:2 Bm7:2 G:2 A:2 | G:2 A:2 F#m7:2 Bm7:2 Em7:2 G:2 Asus:2 A:2 | D:2 A/C#:2 Bm7:2 F#m/A:2 G:2 D/F#:2 Em7:2 A:2', end: 'D',
      tune: {
        2: [[2, 78], [1, 76], [1, 73], [2, 74], [2, 81], [1, 79], [1, 76], [2, 78], [1, 79], [1, 74], [2, 76]],
        3: [[2, 83], [1, 81], [1, 76], [2, 81], [1, 78], [1, 74], [2, 79], [1, 74], [1, 79], [2, 81], [1, 81], [1, 79]],
        4: [[1, 78], [1, 81], [2, 76], [1, 74], [1, 78], [2, 81], [1, 83], [1, 79], [2, 81], [1, 79], [1, 76], [1, 73], [1, 76]],
      }, last: 74, air: { wind: .3 },
    },
  ];

  // ---------- the band ----------
  const PC = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, A: 9, Bb: 10, B: 11 };
  const KIND = { '': [0, 4, 7], m: [0, 3, 7], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus: [0, 5, 7], '7sus': [0, 5, 7, 10], add9: [0, 2, 4, 7] };
  const fold = (pc, low) => low + (((pc - low) % 12) + 12) % 12; // the one copy of this note inside [low, low + 12)
  function chord(name) {
    const [, root, kind, bass] = name.match(/^([A-G][b#]?)([^/]*)(?:\/(.+))?$/);
    return { tones: KIND[kind].map(i => (PC[root] + i) % 12), bass: PC[bass || root] };
  }

  // Which beats each kind of row leans on. Five is 3+2, six is 3+3, eight is 3+3+2.
  const GROOVE = {
    3: { bass: [0], step: [0], knock: [], rope: [1, 2] },
    4: { bass: [0, 3], step: [0], knock: [2], rope: [1, 3] },
    5: { bass: [0, 3], step: [0], knock: [3], rope: [1, 2, 4] },
    6: { bass: [0, 3], step: [0], knock: [], tom: [3], rope: [1, 2, 4, 5] },
    8: { bass: [0, 3, 6], step: [0], knock: [4], rope: [1, 3, 5, 7] },
  };

  // Every note of a night as { t, name, m, o }, t in seconds from the first row in the glass. Two rows of rounds come before it.
  function score(night) {
    const { n, blow, leads } = night, ev = [], rowT = n * blow, len = Method.steps(leads[0]).length, total = len * leads.length, last = leads.length - 1, big = n === 8;
    let arc = 1;
    const add = (name, m, t, o) => ev.push({ t, name, m, o: { ...o, vel: (o.vel ?? 1) * arc } }), g = GROOVE[n], span = 1 + leads.length * rowT * len;
    for (const [k, v] of Object.entries(night.air)) add(k, 0, -2 * rowT - 3, { vel: v, dur: span + 6 * rowT, attack: 2.5, release: 3 });

    const parts = night.chords.split('|').map(p => p.trim().split(/\s+/).map(c => { const [name, r] = c.split(':'); return [chord(name), +(r || 1)]; }));
    parts.push([[chord(night.end), 3]]); // the rows of rounds after "That's all"
    parts.unshift([[parts[0][0][0], 2]]); // and the two before
    let row = -2;
    parts.forEach((part, p) => {
      const L = p - 1, dark = L === night.dark, outro = L > last;
      arc = L < 0 ? .5 : outro ? 1.1 : .5 + .65 * (last ? L / last : 1); // every night starts almost bare and grows
      for (const [c, rows] of part) {
        const t = row * rowT, dur = rows * rowT, pad = c.tones.map(q => fold(q, 53)), hi = c.tones.map(q => fold(q, 60));
        if (dark) { add('strings', 38, t, { vel: .8, dur, attack: 1.5, release: 1 }); for (let r = 0; r < rows; r++) add('step', 0, t + r * rowT, { vel: .5 }); row += rows; continue; }
        pad.forEach((m, i) => add('strings', m, t, { vel: (L < 0 ? .5 : .8) * (outro ? 1.2 : 1), dur: dur - .1, attack: .35, release: outro ? 4 : .7, pan: (i - 1.2) * .3 }));
        if (L >= 1 || big) hi.slice(0, 3).forEach((m, i) => add('choir', m, t, { vel: .75, dur: dur - .15, attack: .5, release: outro ? 4 : .8, bus: 3, pan: (1 - i) * .35 }));
        if (big && (L === last || outro)) { [fold(c.bass, 36), ...pad, ...hi.slice(0, 2)].forEach(m => add('organ', m, t, { vel: .8, dur: dur - .05, attack: .06, release: outro ? 3 : .25, bus: 3 })); }
        for (let r = 0; r < rows; r++) {
          const s = t + r * rowT, up = [...pad, ...pad.map(m => m + 12)], walk = [0, 2, 1, 3, 2, 4, 3, 1];
          if (outro) { if (!r) { add('bass', fold(c.bass, 33), s, { vel: 1 }); up.slice(0, 6).forEach((m, i) => add('harp', m, s + i * .07, { vel: .7, pan: -.3 + i * .12 })); } continue; }
          if (L < 0) { add('harp', pad[0], s, { vel: .5 }); continue; }
          for (let i = 0; i < n; i++) if (n < 6 || i % (big && L < 1 ? 4 : n === 8 ? 2 : 1) === 0) add('harp', up[walk[i] % up.length], s + i * blow, { vel: i ? .42 : .7, pan: -.35 });
          if (L === 0 && n === 3) continue; // the very first window is only you, the harp and two friends
          for (const i of g.bass) add('bass', fold(c.bass, 33) + (i && n > 5 ? 12 : 0), s + i * blow, { vel: i ? .6 : .95, bus: 1 });
          for (const i of g.step) add('step', 0, s + i * blow, { vel: .8, bus: 1 });
          for (const i of g.knock) add(n === 5 ? 'clap' : 'knock', 0, s + i * blow, { vel: .8, bus: 1, pan: .2 });
          for (const i of g.tom || []) add('tom', 0, s + i * blow, { vel: .5, bus: 1 });
          for (const i of g.rope) add('rope', 0, s + i * blow, { vel: i % 2 ? .8 : .5, bus: 1, pan: .3 });
          if (big && L >= 3) for (const i of [0, 3, 6]) add('tom', 0, s + i * blow, { vel: i ? .35 : .7, bus: 2 });
          if (L >= 1) for (let i = 0; i < n; i += n > 5 ? 1 : 2) pad.slice(1, 3).forEach(m => add('strings', m + 12, s + i * blow, { vel: i ? .32 : .5, dur: .05, attack: .02, release: .12, bus: 2, pan: .4 }));
        }
        row += rows;
      }
      if (L >= 0 && L < last) add('swell', 0, (L + 1) * len * rowT - 1.6, { vel: dark ? 0 : .8, bus: 1 });
    });

    arc = 1;
    // Gran's tune, a little more of it every night
    for (const [L, notes] of Object.entries(night.tune)) {
      let r = L * len;
      for (const [rows, m] of notes) { add('strings', m, r * rowT, { vel: 1.5, dur: rows * rowT - .12, attack: .12, release: .35, bus: 2, pan: -.1 }); if (big && L == last) add('choir', m - 12, r * rowT, { vel: 1.2, dur: rows * rowT - .12, attack: .15, release: .4, bus: 3 }); r += rows; }
    }
    add('strings', night.last, total * rowT, { vel: 1.4, dur: 2 * rowT, attack: .1, release: 4, bus: 2 });
    if (night.dark != null) { add('boom', 0, night.dark * len * rowT - .15, { vel: 1.2 }); add('boom', 0, (night.dark + .62) * len * rowT, { vel: .55, pan: -.6 }); }
    if (big) for (let i = 0; i < 9; i++) add('boom', 0, (total + .5) * rowT + i * .62 + (i % 3) * .13, { vel: .45 + (i % 2) * .2, pan: Math.sin(i * 2.4) * .8 });
    return ev.sort((a, b) => a.t - b.t);
  }

  // After the ringing: Gran's tune once more on the harp, slowly, so that its last note lands with the last thing anybody says.
  // On New Year's Eve that note is her own bell. Seconds are counted from the moment the words begin.
  function epilogue(night, lastLine) {
    const tune = Object.values(night.tune)[0], { tones, bass } = chord(night.end), beat = (lastLine - .6) / tune.reduce((s, [r]) => s + r, 0), ev = []; let t = .6;
    for (const m of [fold(bass, 38), fold(bass + 7, 45), fold(bass, 50)]) ev.push({ t: 0, name: 'strings', m, o: { vel: .5, dur: lastLine + 3, attack: 1.8, release: 7 } });
    ev.push({ t: 0, name: 'wind', m: 0, o: { vel: .35, dur: lastLine + 8, attack: 2, release: 8 } });
    for (const [r, m] of tune) { ev.push({ t, name: 'harp', m, o: { vel: .85, pan: -.1 } }, { t, name: 'harp', m: m - 12, o: { vel: .3, pan: .2 } }); t += r * beat; }
    [fold(bass, 38), ...tones.map(q => fold(q, 57))].forEach((m, i) => ev.push({ t: t + i * .09, name: 'harp', m, o: { vel: .6, pan: -.3 + i * .15 } }));
    ev.push({ t, name: night.last === night.bells[0] && night.n === 8 ? 'bell' : 'harp', m: night.last, o: { vel: .8 } });
    return ev.sort((a, b) => a.t - b.t);
  }

  return { list: nights, score, epilogue };
})();
if (typeof module !== 'undefined') module.exports = Nights;
