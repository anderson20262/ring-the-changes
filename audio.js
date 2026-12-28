// Everything you hear is computed here: bells, harp, strings, choir, organ, rain. There are no sound files.
const Sound = (() => {
  let ctx, SR, master, room, buses = [], bank = {}, loops = [];
  const TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- building blocks ----------
  const buffer = (...ch) => { const b = ctx.createBuffer(ch.length, ch[0].length, SR); ch.forEach((c, i) => b.copyToChannel(c, i)); return b; };
  const level = (x, peak) => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] *= peak / m; return x; };

  // A struck object is a handful of sine waves dying at different speeds. partials: [Hz, level, seconds to fade by 60 dB]
  function struck(partials, dur, attack = 0.0012) {
    const x = new Float32Array(dur * SR | 0);
    for (const [f, a, t60] of partials) {
      if (f > SR * 0.45) continue;
      const r = 10 ** (-3 / (t60 * SR)), c = Math.cos(TAU * f / SR) * r, s = Math.sin(TAU * f / SR) * r, p = rnd() * TAU;
      let u = a * Math.cos(p), v = a * Math.sin(p);
      for (let i = 0; i < x.length; i++) { x[i] += v; const n = u * c - v * s; v = u * s + v * c; u = n; }
    }
    for (let i = 0; i < x.length; i++) x[i] *= (1 - Math.exp(-i / SR / attack)) * Math.min(1, (x.length - i) / (0.05 * SR));
    return x;
  }

  function burst(x, a, t60, lo, hi) { // filtered click, added on top of x
    let l = 0, h = 0; const kl = 1 - Math.exp(-TAU * hi / SR), kh = 1 - Math.exp(-TAU * lo / SR);
    for (let i = 0; i < Math.min(x.length, t60 * SR * 1.5); i++) { l += kl * (rnd() * 2 - 1 - l); h += kh * (l - h); x[i] += a * (l - h) * 10 ** (-3 * i / (t60 * SR)); }
    return x;
  }

  function ifft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1, wr = Math.cos(TAU / len), wi = Math.sin(TAU / len);
      for (let i = 0; i < n; i += len) for (let k = 0, cr = 1, ci = 0; k < h; k++) {
        const a = i + k, b = a + h, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }

  // Paint a spectrum, give every bin a random phase, invert: a lush sound that loops with no seam.
  // Real and imaginary parts are two different-sounding halves, so it comes out in stereo for free.
  function cloud(paint) {
    const n = 1 << 17, re = new Float32Array(n), im = new Float32Array(n);
    paint((i, g) => { if (i > 0 && i < n / 2) { const p = rnd() * TAU; re[i] += g * Math.cos(p); im[i] += g * Math.sin(p); } }, n);
    ifft(re, im);
    return buffer(level(re, 0.5), level(im, 0.5));
  }
  const voices = (f0, count, amp, cents, spread = 1) => cloud((put, n) => {
    for (let h = 1; h <= count && f0 * h < 15000; h++) {
      const c = f0 * h * n / SR, w = Math.max(1.2, (2 ** (cents / 1200) - 1) * f0 * h ** spread * n / SR), a = amp(h, f0 * h) / Math.sqrt(w);
      for (let i = Math.floor(c - 3 * w); i < c + 3 * w; i++) put(i, a * Math.exp(-(((i - c) / w) ** 2)));
    }
  });
  const peakAt = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));

  // ---------- instruments ----------
  // Church bell: hum, prime, minor-third tierce, quint, nominal and up. Each partial is a close pair, which makes it shimmer.
  const BELL = [[.5, .22, 6], [1, .42, 3.6], [1.19, .26, 3], [1.5, .1, 1.7], [2, .8, 2.4], [2.51, .24, 1.3], [2.98, .5, 1.5], [4.1, .42, 1], [5.35, .3, .7], [6.7, .2, .48], [8.1, .13, .34], [9.7, .08, .24]];
  const make = {
    bell: m => { const f = hz(m), k = Math.sqrt(587 / f); return buffer(level(burst(struck(BELL.flatMap(([r, a, t]) => [[f * r * 1.0006, a * .55, t * k], [f * r * .9994, a * .45, t * k * .9]]), 4.2), .5, .018, 2500, 9000), .9)); },
    harp: m => { const f = hz(m); return buffer(level(burst(struck(Array.from({ length: 14 }, (_, i) => [f * (i + 1) * (1 + .00025 * i * i), Math.abs(Math.sin(Math.PI * (i + 1) * .21)) / (i + 1) ** .95, 2.6 * (261 / f) ** .35 / (1 + .4 * i)]), 2.4, .002), .08, .02, 800, 5000), .8)); },
    bass: m => { const f = hz(m); return buffer(level(struck([[f, 1, 1.9], [f * 2, .45, 1.2], [f * 3, .2, .8], [f * 4, .1, .5], [f * 5, .05, .35]], 1.8, .006), .85)); },
    glint: m => { const f = hz(m); return buffer(level(struck([[f, 1, 1], [f * 2.76, .3, .5], [f * 5.4, .12, .25]], 1.1, .001), .7)); },
    strings: m => voices(hz(m), 40, (h, f) => h ** -1.05 * (.25 + peakAt(f, 480, 300) + .9 * peakAt(f, 1700, 900)) / (1 + (f / 5200) ** 4), 22),
    choir: m => voices(hz(m), 60, (h, f) => h ** -.35 * (peakAt(f, 640, 170) + .55 * peakAt(f, 1080, 190) + .16 * peakAt(f, 2650, 330) + .1 * peakAt(f, 3500, 420) + .25 * peakAt(f, 280, 160)), 26),
    organ: m => voices(hz(m), 8, h => [0, 1, .55, .22, .34, .06, .14, 0, .12][h], 5, .4),
    step: () => { const x = burst(new Float32Array(.4 * SR), .35, .09, 40, 500); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += TAU * (48 + 60 * Math.exp(-t * 38)) / SR; x[i] += Math.sin(p) * Math.exp(-t * 15) * (1 - Math.exp(-t * 900)); } return buffer(level(x, .9)); },
    tom: () => { const x = burst(new Float32Array(.9 * SR), .2, .06, 80, 900); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += TAU * (82 + 40 * Math.exp(-t * 20)) / SR; x[i] += (Math.sin(p) + .3 * Math.sin(p * 1.59)) * Math.exp(-t * 6.5) * (1 - Math.exp(-t * 700)); } return buffer(level(x, .9)); },
    knock: () => buffer(level(burst(struck([[415, 1, .16], [930, .6, .09], [1730, .25, .05]], .25, .0006), .5, .012, 900, 6000), .8)),
    rope: () => { const x = burst(new Float32Array(.16 * SR), 1, .12, 1800, 6500); for (let i = 0; i < x.length; i++) x[i] *= 1 - Math.exp(-i / SR / .012); return buffer(level(x, .6)); },
    clap: () => { const x = new Float32Array(.3 * SR); for (const d of [0, .011, .021]) { const y = burst(new Float32Array(.25 * SR), 1, d < .02 ? .03 : .16, 750, 3400), o = d * SR | 0; for (let i = 0; i + o < x.length && i < y.length; i++) x[i + o] += y[i]; } return buffer(level(x, .7)); },
    boom: () => { const x = burst(burst(new Float32Array(3 * SR), 1, 2.6, 25, 160), .25, .5, 100, 700); for (let i = 0; i < x.length; i++) x[i] *= (1 - Math.exp(-i / SR / .02)) * (1 + .5 * Math.sin(i / SR * 9)); return buffer(level(x, .9)); },
    swell: () => { const x = burst(new Float32Array(3.2 * SR), 1, 30, 2600, 12000); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= t < 1.6 ? (t / 1.6) ** 3 : Math.exp(-(t - 1.6) * 2.6); } return buffer(level(x, .5)); },
    page: () => { const x = burst(new Float32Array(.5 * SR), 1, 3, 900, 7000); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= Math.exp(-(((t - .12) / .05) ** 2)) + .7 * Math.exp(-(((t - .28) / .06) ** 2)); } return buffer(level(x, .4)); },
    wind: () => cloud((put, n) => { for (let f = 60; f < 2400; f += SR / n) put(Math.round(f * n / SR), peakAt(Math.log2(f), Math.log2(320), .75) / Math.sqrt(f)); }),
    rain: () => cloud((put, n) => { for (let f = 500; f < 14000; f += SR / n) put(Math.round(f * n / SR), .02 * peakAt(Math.log2(f), Math.log2(4200), 1.3)); }),
  };
  const STEP = { harp: 3, bass: 3, strings: 4, choir: 4, organ: 6, glint: 3 }; // one recording per few notes, retuned in between
  function get(name, m = 0) {
    const root = STEP[name] ? Math.round(m / STEP[name]) * STEP[name] : m, key = name + root;
    return [bank[key] ||= make[name](root), STEP[name] ? 2 ** ((m - root) / 12) : 1];
  }

  // ---------- the room ----------
  function impulse(sec) {
    const n = sec * SR | 0, ch = [0, 1].map(() => { const x = new Float32Array(n); let l = 0;
      for (let i = 0; i < n; i++) { const t = i / SR, k = 1 - Math.exp(-TAU * (900 + 7000 * Math.exp(-t * 2.2)) / SR); l += k * (rnd() * 2 - 1 - l); x[i] = l * 10 ** (-3 * t / sec) * (t < .018 ? 0 : 1); } return x; });
    return buffer(level(ch[0], .5), level(ch[1], .5));
  }

  function init(context) {
    ctx = context; SR = ctx.sampleRate; bank = {}; seed = 7;
    const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = .003; limit.release.value = .18;
    const soft = ctx.createWaveShaper(); soft.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, y = Math.abs(x) * 1.5; return Math.sign(x) * (y < .7 ? y : .7 + .28 * Math.tanh((y - .7) / .28)); }); // the last few decibels bend instead of breaking
    const into = ctx.createGain(); into.gain.value = 1 / 1.5; master = ctx.createGain(); master.connect(limit); limit.connect(into); into.connect(soft); soft.connect(ctx.destination);
    const conv = ctx.createConvolver(); conv.normalize = true; conv.buffer = impulse(3.6);
    const back = ctx.createGain(); back.gain.value = .85; room = ctx.createGain(); room.connect(conv); conv.connect(back); back.connect(master);
    buses = [1, 0, 0, 0].map(g => { const b = ctx.createGain(); b.gain.value = g; b.connect(master); const s = ctx.createGain(); s.gain.value = .45; b.connect(s); s.connect(room); return b; });
    buses[4] = ctx.createGain(); buses[4].connect(room); // bus 4 is the street outside: echo only
  }

  const MIX = { bell: .24, harp: .26, bass: .30, glint: .09, strings: .13, choir: .17, organ: .12, step: .32, tom: .38, knock: .16, rope: .13, clap: .16, boom: .6, swell: .2, page: .5, wind: .16, rain: .1 };

  // One note. bus 0 is always heard; buses 1 to 3 fade in as the band warms up.
  function play(name, m, t, { vel = 1, dur, pan = 0, bus = 0, attack = .5, release = 1 } = {}) {
    const [buf, rate] = get(name, m), src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), a = vel * MIX[name];
    src.buffer = buf; src.playbackRate.value = rate; p.pan.value = pan;
    t = Math.max(t, ctx.currentTime);
    if (dur) { // held: strings, choir, organ, weather
      src.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.setValueAtTime(a, Math.max(t + attack, t + dur)); g.gain.linearRampToValueAtTime(0, Math.max(t + attack, t + dur) + release);
      src.start(t, rnd() * buf.duration); src.stop(Math.max(t + attack, t + dur) + release + .05);
    } else { g.gain.value = a; src.start(t); }
    src.connect(g); g.connect(p); p.connect(buses[bus]);
    if (dur) { loops = loops.filter(l => l.end > ctx.currentTime); loops.push({ g, src, end: t + dur + release }); }
    return { src, g };
  }

  const ringing = {}; // a bell struck again stops its old note, as a real one does
  function bell(m, t, vel = 1, pan = 0, bus = 0) {
    const old = ringing[m], n = play('bell', m, t, { vel, pan, bus });
    if (old) old.g.gain.setTargetAtTime(0, Math.max(t, ctx.currentTime), .05);
    ringing[m] = n; return n;
  }

  return {
    init, play, bell,
    warm: list => list.forEach(([n, m]) => get(n, m)),
    heat: (h, t = ctx.currentTime) => [1, 2, 3].forEach(i => buses[i].gain.setTargetAtTime(h >= i ? 1 : 0, t, h >= i ? .5 : .25)),
    volume: v => master.gain.setTargetAtTime(v, ctx.currentTime, .03),
    hush: (s = .6) => { for (const l of loops) { l.g.gain.cancelScheduledValues(ctx.currentTime); l.g.gain.setTargetAtTime(0, ctx.currentTime, s / 3); try { l.src.stop(ctx.currentTime + s * 2); } catch {} } loops = []; },
    get ctx() { return ctx; },
  };
})();
