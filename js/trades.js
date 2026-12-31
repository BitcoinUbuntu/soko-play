// The market's own sounds, worked out in code: what no recording has replaced yet. No people and no animals.
// Each recipe gives one mono loop (or a short cry) that joins up with its own beginning: whatever runs over the end is
// laid over the start, and every filter goes round twice so that it has settled.
(() => {
  "use strict";
  const SK = self.SK = self.SK || {};
  const RATE = 32000, PI2 = Math.PI * 2, { sin, exp, max, min, floor, round, abs } = Math;
  const make = sec => new Float32Array(round(sec * RATE));
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const between = (r, a, b) => a + r() * (b - a);

  // ---- tools ----
  const lay = (out, x, t, gain = 1) => { const n = out.length; let i = ((round(t * RATE) % n) + n) % n; for (let k = 0; k < x.length; k++) { out[i] += x[k] * gain; if (++i === n) i = 0; } };
  const hiss = (r, sec) => { const x = make(sec); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; };
  // kind: "band", "low" or "high". round: the sound is a loop, so the filter starts as it ended.
  const filter = (x, kind, freq, q = 0.7, loop = true) => {
    const w = PI2 * min(freq, RATE * 0.45) / RATE, c = Math.cos(w), al = sin(w) / (2 * q), a0 = 1 + al, y = new Float32Array(x.length);
    const b0 = (kind === "band" ? al : kind === "low" ? (1 - c) / 2 : (1 + c) / 2) / a0, b1 = (kind === "band" ? 0 : kind === "low" ? 1 - c : -1 - c) / a0, b2 = kind === "band" ? -b0 : b0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let pass = loop ? 0 : 1; pass < 2; pass++) for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; }
    return y;
  };
  const shape = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= f(i / RATE, i / x.length); return x; };
  // Something struck: tones that die away one by one. tones: [hz, loudness, seconds to die]
  const struck = (tones, sec, bend = 0) => { const x = make(sec); for (const [f, g, d] of tones) { let p = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; p += PI2 * f * (1 + bend * exp(-t * 28)) / RATE; x[i] += sin(p) * g * exp(-t / d) * min(1, t * 1500); } } return x; };
  const puff = (r, sec, freq, q, die) => shape(filter(hiss(r, sec), "band", freq, q, false), t => exp(-t / die) * min(1, t * 1200));
  // Every loop leaves here equally loud, so that the places below set the balance. top: no peak above this.
  const level = (x, loud = 0.11, top = 0.85) => { let s = 0, p = 0, m = 0; for (const v of x) m += v; m /= x.length; for (let i = 0; i < x.length; i++) { x[i] -= m; s += x[i] * x[i]; p = max(p, abs(x[i])); } const g = min(loud / Math.sqrt(s / x.length || 1), top / (p || 1)); for (let i = 0; i < x.length; i++) x[i] *= g; return x; };

  // ---- the recipes ----
  const LOOPS = {
    // A small radio with a guitar band on it, drifting off its station and back.
    radio: () => {
      const r = seeded(71), x = make(18.461538), beat = 60 / 104, root = [57, 62, 64, 57], hz = n => 440 * 2 ** ((n - 69) / 12), pluck = (f, g, d) => { const n = make(d), size = round(RATE / f), line = new Float32Array(size); for (let i = 0; i < size; i++) line[i] = r() * 2 - 1; for (let i = 0, k = 0; i < n.length; i++) { const j = (k + 1) % size; n[i] = line[k] * g; line[k] = (line[k] + line[j]) * 0.4985; k = j; } return n; };
      for (let bar = 0; bar < 8; bar++) { const b = root[bar % 4]; [7, 12, 16, 12, 19, 16, 12, 14].forEach((d, i) => { if (r() < 0.9) lay(x, pluck(hz(b + d), 0.5, 0.5), (bar * 4 + i * 0.5) * beat + between(r, 0, 0.012)); }); [0, 0, 7, 0].forEach((d, i) => lay(x, pluck(hz(b - 12 + d), 0.8, 0.5), (bar * 4 + i + (i === 1 ? 0.5 : 0)) * beat)); for (let i = 0; i < 8; i++) lay(x, puff(r, 0.05, 6000, 0.8, 0.012), (bar * 4 + i * 0.5) * beat, i % 2 ? 0.5 : 0.25); }
      level(x, 0.2, 2); const noise = hiss(r, x.length / RATE + 0.01), L = x.length / RATE;
      for (let i = 0; i < x.length; i++) { const t = i / RATE, off = exp(-(((t - L * 0.62) / 0.9) ** 2)); x[i] = Math.tanh(x[i] * 2.2) * (1 - 0.85 * off) + noise[i] * (0.02 + 0.3 * off); }
      return level(filter(filter(filter(x, "high", 380), "high", 380), "low", 3100), 0.07);
    },
  };
  // Heard now and then: a few of each, so that the same one doesn't come twice running.
  const CRIES = {};
  SK.trades = { RATE, LOOPS, CRIES };
  // Started as a worker (SK.soundscape.warm), it works everything out away from the page and sends each sound over, then null.
  if (typeof document === "undefined") {
    const send = (key, x) => postMessage([key, x], [x.buffer]);
    for (const name in LOOPS) send(name, LOOPS[name]()); for (const name in CRIES) CRIES[name].forEach((f, i) => send(name + i, f()));
    postMessage(null);
  }
})();
