// The animals that walk about the market. The goats and hens are the ones made in Blender (the studio's 006-soko-props and 016-soko-last-evening, the same as in the pen),
// taken apart at their joints so that they can walk and peck, each in a coat of its own. The dog and the pigeons are drawn here.
// js/people-crowd.js decides where they are and what they do. Everything faces +z and stands on y = 0.
(() => {
  "use strict";
  const SK = window.SK, { smooth, lerp } = SK.math, F = SK.kit.FLOATS, { clay, steps } = SK.clay, PI = Math.PI;

  // ---- The tops of a goat's and a cow's legs stood off the body like cut-off posts: they lean in and taper, so the leg grows out of the flank ----
  const legTops = (name, pieces) => {
    if (!/^(goat|goat-black|goat-brown|cow)$/.test(name)) return;
    for (const { name: part, home, g: { data: d } } of pieces) {
      if (part && !/^(Leg front|Thigh)/.test(part)) continue; const up = part ? 2 : 1, deep = part ? 1 : 2, box = new Map(); // a joint of its own has z up
      for (let i = 0; i < d.length; i += F) { let b = box.get(d[i + 10]); if (!b) box.set(d[i + 10], b = { lo: [9, 9, 9], hi: [-9, -9, -9] }); for (let a = 0; a < 3; a++) { b.lo[a] = Math.min(b.lo[a], d[i + a]); b.hi[a] = Math.max(b.hi[a], d[i + a]); } }
      for (let i = 0; i < d.length; i += F) {
        const b = box.get(d[i + 10]), high = b.hi[up] - b.lo[up]; if (!part && (b.lo[up] > 0.01 || high < 0.4)) continue;
        const side = part ? Math.sign(home[12]) : Math.sign(b.lo[0] + b.hi[0]), tall = part ? 0.49 : high, t = smooth(b.hi[up] - tall * 0.17, b.hi[up], d[i + up]), mid = (b.lo[deep] + b.hi[deep]) / 2;
        d[i] -= side * t * tall * 0.085; d[i + deep] += (mid - d[i + deep]) * t * 0.40;
      }
    }
  };

  // ---- Out of the packed models: pieces of one joint laid together, upright, seen from that joint ----
  const gather = (pieces, pivot, turn) => {
    const nv = pieces.reduce((n, p) => n + p.g.data.length, 0), data = new Float32Array(nv), index = new Uint32Array(pieces.reduce((n, p) => n + p.g.index.length, 0)); let o = 0, q = 0;
    for (const { g, home: m } of pieces) {
      const base = o / F; data.set(g.data, o);
      for (let i = o; i < o + g.data.length; i += F) {
        if (m) for (const [k, w] of [[0, 1], [3, 0]]) { const x = data[i + k], y = data[i + k + 1], z = data[i + k + 2]; for (let a = 0; a < 3; a++) data[i + k + a] = m[a] * x + m[4 + a] * y + m[8 + a] * z + m[12 + a] * w; }
        for (let a = 0; a < 3; a++) data[i + a] -= pivot[a];
        if (turn) turn(data, i);
      }
      for (const i of g.index) index[q++] = i + base; o += g.data.length;
    }
    return SK.marketProps.bounds(data, index);
  };
  const without = (g, colour) => { const is = i => [6, 7, 8].map(a => Math.round(g.data[i * F + a] * 255)).join() === colour, keep = []; for (let t = 0; t < g.index.length; t += 3) if (!is(g.index[t])) keep.push(...g.index.subarray(t, t + 3)); return { data: g.data, index: Uint32Array.from(keep) }; };
  const at = m => [m[12], m[13], m[14]];
  // One shape in two: the pieces that reach the ground, and the rest.
  const feet = g => { const low = new Map(); for (let i = 0; i < g.data.length; i += F) low.set(g.data[i + 10], Math.min(low.get(g.data[i + 10]) ?? 9, g.data[i + 1])); const part = on => { const keep = []; for (let t = 0; t < g.index.length; t += 3) if ((low.get(g.data[g.index[t] * F + 10]) < 0.06) === on) keep.push(...g.index.subarray(t, t + 3)); return { data: g.data, index: Uint32Array.from(keep) }; }; return [part(true), part(false)]; };

  // ---- Hens, as they run about everywhere: no two flocks of one colour. Feathers, their dark side, the neck, the tail ----
  const HEN = ["191,99,48", "138,64,39", "227,160,67", "61,68,80"], coat = (from, to) => Object.fromEntries(from.map((k, i) => [k, to[i]]));
  const COATS = { red: ["#bf6330", "#8a4027", "#e3a043", "#3d4450"], white: ["#f6ecdc", "#dccbb6", "#fff6e6", "#57505e"], black: ["#40384a", "#2c2634", "#b8702c", "#1f4642"], buff: ["#e0aa62", "#b88244", "#f2cf92", "#6e4c34"], grey: ["#9a94a0", "#6a6372", "#dcd6d8", "#45404e"], cock: ["#b0481f", "#6a2a1e", "#f0a832", "#14524a"] };
  const pairs = new Map(); // the legs of one size are one shape: hens of every colour are drawn with them at once
  const hen = name => {
    const all = SK.ours.shape("hen", coat(HEN, COATS[name])), cock = name === "cock", s = cock ? 1.16 : name === "buff" ? 0.94 : 1, head = all.find(p => p.name === "Head"), neck = at(head.home), big = (d, i) => { for (let a = 0; a < 3; a++) d[i + a] *= s; };
    const body = all.filter(p => p !== head).map(p => ({ home: p.home, g: p.g }));
    if (cock) { // The long curved feathers of his tail, in place of a hen's fan; a tall comb.
      const tail = [1, 3, 5].map(a => parseInt(COATS.cock[3].slice(a, a + 2), 16)).join(); for (const p of body) p.g = without(p.g, tail);
      const c = clay(); [[0, 0.455, -0.30, 0.20], [0.018, 0.425, -0.335, 0.20], [-0.018, 0.425, -0.335, 0.20], [0.036, 0.365, -0.335, 0.18], [-0.036, 0.365, -0.335, 0.18], [0.046, 0.300, -0.285, 0.16], [-0.046, 0.300, -0.285, 0.16]].forEach(([x, y, z, low], i) => c.tube({ path: [[x * 0.4, 0.245, -0.090], [x * 0.8, lerp(0.245, y, 0.72), lerp(-0.09, z, 0.30)], [x, y, lerp(-0.09, z, 0.68)], [x * 1.15, y - 0.030, z], [x * 1.25, low + 0.07, z - 0.040]], r: [0.012, 0.025, 0.027, 0.021, 0.003], sides: 7, color: i % 3 ? COATS.cock[3] : "#1d6a58", id: 221 + i % 3 }));
      body.push({ g: c.done() });
    }
    const [legs, trunk] = feet(gather(body, [0, 0, 0])), hip = [0, 0.150, 0.010]; // she tips over at the hip, and her feet stay where they are
    if (!pairs.has(s)) pairs.set(s, gather([{ g: legs }], [0, 0, 0], big)); return { legs: pairs.get(s), body: gather([{ g: trunk }], hip, big), hip: hip.map(v => v * s), head: gather([head], neck, (d, i) => { if (cock && Math.round(d[i + 6] * 255) === 220 && d[i + 1] > 0.10) d[i + 1] = 0.10 + (d[i + 1] - 0.10) * 1.55; big(d, i); }), neck: neck.map((v, i) => (v - hip[i]) * s) };
  };

  // ---- Goats: one white with a red-brown head, as they are bred in the south; one dark with a tan belly and face, as in the west ----
  const BODY = ["138,82,48", "71,45,39", "199,154,104"], FACE = ["201,134,71", "74,52,47", "241,223,192"];
  const GOATS = [{ body: ["#f6efe2", "#dccdb8", "#fffaf0"], face: ["#9a4f2c", "#70341f", "#f6efe2"], s: 1.0 }, { body: ["#4a4350", "#2c2733", "#c09060"], face: ["#4a4350", "#2c2733", "#d0a06c"], s: 0.90 }];
  const goat = k => {
    const { body, face, s } = GOATS[k], all = SK.ours.shape("goat-brown", coat(BODY, body)), head = SK.ours.shape("goat", coat(FACE, face)).find(p => p.name === "Head"), big = (d, i) => { for (let a = 0; a < 3; a++) d[i + a] *= s; }, of = n => all.find(p => p.name === n), joint = n => at(of(n).home).map(v => v * s), neck = at(head.home);
    const legs = [["Leg front left", ["Shin front left"]], ["Leg front right", ["Shin front right"]], ["Thigh left", ["Gaskin left", "Cannon left"]], ["Thigh right", ["Gaskin right", "Cannon right"]]].map(([up, low]) => { const a = joint(up), b = joint(low[0]); return { at: a, upper: gather([of(up)], at(of(up).home), big), knee: b.map((v, i) => v - a[i]), lower: gather(low.map(of), at(of(low[0]).home), big) }; });
    return { body: gather([all.find(p => !p.name), of("Tail")], [0, 0, 0], big), head: gather([head], neck, big), neck: neck.map(v => v * s), legs };
  };

  // ---- The market's dog: lean and tan with a white chest and socks, asleep with the nose on its paws ----
  const dog = () => {
    const c = clay(), TAN = "#c98a4f", DARK = "#9a6236", PALE = "#f3dfc0";
    const P = [[-0.285, 0.030, 0.060, 0.065], [-0.255, 0.085, 0.085, 0.085], [-0.17, 0.112, 0.090, 0.100], [-0.06, 0.098, 0.082, 0.088], [0.05, 0.116, 0.096, 0.104], [0.14, 0.112, 0.102, 0.112], [0.21, 0.078, 0.110, 0.088], [0.265, 0.060, 0.128, 0.066]]; // along the back: z, half its width, its middle, how far up
    const row = (v, i) => { const k = (1 - v) * (P.length - 1), a = Math.min(P.length - 2, Math.floor(k)), f = smooth(0, 1, k - a); return lerp(P[a][i], P[a + 1][i], f); };
    c.surf({ at: (a, v, out) => { const w = row(v, 1), y = row(v, 2), h = row(v, 3), s = Math.sin(a), k = Math.cos(a); out[0] = s * w * (k < 0 ? 1.06 : 1); out[1] = Math.max(0.012, y + k * (k > 0 ? h : y)); out[2] = row(v, 0); return out; }, us: steps(-PI, PI, 16), vs: steps(0, 1, 14), vMin: 0, vMax: 1, color: TAN, id: 240 });
    // The hind leg on this side folded, its long foot along the ground; of the other one only the paw.
    c.ball({ r: 0.100, at: [0.072, 0.100, -0.165], rot: [0.35, 0, 0.25], scale: [0.62, 0.95, 1.15], sides: 12, rings: 8, color: TAN, id: 241 });
    c.tube({ path: [[0.120, 0.050, -0.215], [0.140, 0.030, -0.140], [0.142, 0.022, -0.035]], r: [0.030, 0.022, 0.018], sides: 7, color: TAN, id: 241 }); c.ball({ r: 0.026, at: [0.142, 0.022, -0.010], scale: [1, 0.8, 1.45], sides: 8, rings: 5, color: PALE, id: 246 });
    c.ball({ r: 0.026, at: [-0.118, 0.022, -0.05], scale: [1, 0.8, 1.45], sides: 8, rings: 5, color: PALE, id: 246 });
    for (const m of [-1, 1]) { c.tube({ path: [[m * 0.078, 0.060, 0.135], [m * 0.082, 0.034, 0.215], [m * 0.066, 0.026, 0.335], [m * 0.060, 0.024, 0.400]], r: [0.034, 0.028, 0.021, 0.020], sides: 7, color: TAN, id: 247 + m }); c.ball({ r: 0.027, at: [m * 0.058, 0.023, 0.425], scale: [1, 0.80, 1.40], sides: 8, rings: 5, color: PALE, id: 246 }); }
    c.ball({ r: 0.060, at: [0, 0.075, 0.245], scale: [0.9, 0.85, 0.7], sides: 9, rings: 6, color: PALE, id: 249 });
    // Head: a narrow skull, a long muzzle, ears that fold over.
    c.group({ at: [0, 0.118, 0.300], rot: [0.16, 0.10, 0] }, h => {
      h.ball({ r: 0.066, at: [0, 0, 0], scale: [0.95, 0.88, 1.12], sides: 12, rings: 8, color: TAN, id: 242 });
      h.tube({ path: [[0, -0.006, 0.030], [0, -0.016, 0.085], [0, -0.024, 0.138]], r: [0.044, 0.030, 0.021], sides: 9, color: TAN, id: 242 }); h.tube({ path: [[0, -0.022, 0.070], [0, -0.030, 0.105], [0, -0.032, 0.140]], r: [0.030, 0.026, 0.019], sides: 8, color: PALE, id: 243 });
      h.ball({ r: 0.0135, at: [0, -0.016, 0.158], scale: [1.1, 0.85, 0.8], sides: 7, rings: 5, color: "#241a22", id: 244 });
      for (const m of [-1, 1]) {
        h.tube({ path: [[m * 0.036, 0.046, -0.014], [m * 0.056, 0.074, -0.016], [m * 0.074, 0.064, 0.004], [m * 0.080, 0.030, 0.014]], r: [0.019, 0.019, 0.016, 0.003], sides: 6, color: DARK, id: 245 });
        h.tube({ path: [[m * 0.024, 0.030, 0.0560], [m * 0.036, 0.022, 0.0555], [m * 0.047, 0.024, 0.0440]], r: 0.0032, sides: 4, color: "#241a22", id: 242 }); // an eye, shut
      } });
    c.tube({ path: [[0, 0.060, -0.270], [-0.060, 0.036, -0.335], [-0.135, 0.026, -0.325], [-0.185, 0.022, -0.255]], r: [0.024, 0.020, 0.018, 0.015], sides: 7, color: TAN, id: 248 }); c.tube({ path: [[-0.183, 0.022, -0.262], [-0.196, 0.021, -0.210], [-0.190, 0.020, -0.165]], r: [0.016, 0.014, 0.003], sides: 7, color: PALE, id: 249 });
    return c.done();
  };

  // ---- Pigeons: folded wings with two dark bars, a shining neck, a banded tail ----
  const pigeon = () => {
    const c = clay(); c.ball({ r: 0.060, at: [0, 0.088, 0.004], rot: [-0.26, 0, 0], scale: [0.80, 0.86, 1.45], sides: 11, rings: 8, color: "#a9afc0", id: 250 });
    for (const m of [-1, 1]) {
      const W = (a, v, out) => { const q = v * PI, r = Math.sin(q); out[0] = m * (0.030 + 0.022 * Math.sin(a) * r + 0.006 * (1 - v)); out[1] = 0.098 + Math.cos(a) * r * 0.034 - (v - 0.5) * 0.026; out[2] = 0.060 - v * 0.196; return out; };
      c.ball({ r: 0.046, at: [m * 0.034, 0.096, -0.022], rot: [-0.20, m * 0.07, 0], scale: [0.42, 0.78, 1.75], sides: 9, rings: 8, color: "#8b93a8", id: 251 + (m > 0) });
      for (const z of [-0.036, -0.066]) c.tube({ path: [[m * 0.050, 0.118 + z * 0.15, z + 0.004], [m * 0.0565, 0.095 + z * 0.15, z], [m * 0.050, 0.074 + z * 0.15, z - 0.008]], r: 0.0052, sides: 4, color: "#3b4054", id: 253 });
      c.ball({ r: 0.0060, at: [m * 0.0255, 0.178, 0.084], scale: [0.6, 1, 1], sides: 6, rings: 4, color: "#f08a2e", id: 255 }); c.ball({ r: 0.0032, at: [m * 0.0290, 0.178, 0.085], sides: 5, rings: 3, color: "#1d1220", id: 255 });
      c.cyl({ r: 0.0055, h: 0.045, sides: 5, at: [m * 0.018, 0.024, 0.006], color: "#e8705a", id: 256 }); for (const a of [-0.45, 0, 0.45, PI]) c.tube({ path: [[m * 0.018, 0.006, 0.006], [m * 0.018 + Math.sin(a) * 0.026, 0.004, 0.006 + Math.cos(a) * (a === PI ? 0.016 : 0.028)]], r: [0.0042, 0.0026], sides: 4, color: "#e8705a", id: 256 });
    }
    c.tube({ path: [[0, 0.100, 0.040], [0, 0.130, 0.066], [0, 0.162, 0.074]], r: [0.043, 0.032, 0.024], sides: 9, color: "#3f8a7a", id: 257 }); c.ball({ r: 0.036, at: [0, 0.103, 0.056], scale: [1, 0.72, 0.75], sides: 9, rings: 6, color: "#8a6a9a", id: 258 });
    c.ball({ r: 0.0285, at: [0, 0.176, 0.080], scale: [0.92, 0.96, 1.08], sides: 10, rings: 7, color: "#6b7390", id: 252 }); c.cyl({ r: 0.0072, top: 0.002, h: 0.026, sides: 5, at: [0, 0.171, 0.118], rot: [PI / 2 + 0.18, 0, 0], color: "#4a4450", id: 253 }); c.ball({ r: 0.0065, at: [0, 0.178, 0.109], scale: [1, 0.7, 1], sides: 6, rings: 4, color: "#fff4ea", id: 254 });
    c.box({ size: [0.050, 0.011, 0.085], taper: 0, at: [0, 0.074, -0.108], rot: [-0.20, 0, 0], color: "#8b93a8", id: 254 }); c.box({ size: [0.053, 0.012, 0.022], at: [0, 0.0635, -0.158], rot: [-0.20, 0, 0], color: "#3b4054", id: 255 });
    return c.done();
  };
  const wing = () => { const w = clay(); w.plate({ outline: [[0, 0.058], [0.07, 0.066], [0.14, 0.052], [0.235, -0.014], [0.17, -0.030], [0.12, -0.052], [0.05, -0.060], [0, -0.058]].reverse(), depth: 0.009, rot: [PI / 2, 0, 0], color: "#a5adc2", id: 259 }); w.tube({ path: [[0.05, 0.0065, -0.036], [0.12, 0.0065, -0.026], [0.185, 0.0065, -0.012]], r: 0.005, sides: 4, color: "#3b4054", id: 253 }); return w.done(); };

  SK.beasts = { legTops, hen, goat, dog, pigeon, wing, COATS, FLOCK: ["white", "red", "cock", "black", "buff", "red", "grey", "white", "buff"] };
})();
