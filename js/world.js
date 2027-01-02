// The market itself: ground, plaza, gate, stage, terrace, the ring of town round it, and everything that moves without
// legs. `SK.world.create()` bakes it all into a few dozen drawables and answers for the ground, the walls and the lamps.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, TAU, vec, node, add, random, clamp, lerp, smooth, damp } = SK.math;
  const G = SK.marketProps, { C } = G, PI = Math.PI, LIGHTS = 24;

  // Where the traders stand and which way they face. The stalls are built round these.
  const SPOTS = {
    ziada: { x: -13, z: 33, yaw: 1.15, front: 2.3 }, njeri: { x: -20, z: 17, yaw: 0.92, front: 2.3 }, vusi: { x: 20, z: 17, yaw: -0.85, front: 2.3 },
    adjoa: { x: -29, z: -2, yaw: 1.15, front: 2.3 }, sunday: { x: 29, z: -2, yaw: -0.95, front: 2.3 }, graca: { x: -20, z: -22, yaw: 0.75, front: 2.3 },
    mulenga: { x: 20, z: -22, yaw: -0.75, front: 2.3 }, speciose: { x: -37, z: -20, yaw: PI / 2, front: 2.3 }
  };
  const TERRACE = { x0: -47, x1: -31.6, z0: -28.5, z1: -12.5, h: 2.4, s0: -19.1, s1: -15.9, foot: -27.4 };
  const STAGE = { x0: -5, x1: 5, z0: -40, z1: -33.6, h: 1.1, s0: -37.6, s1: -35.4, foot: -7.4 };
  const YARD = { x: 43.5, z: -66.2 }; // the pump of the borehole yard, over the railway
  const BOUND = { x0: -44.6, x1: 44.6, z0: -42.2, z1: 45 };

  const level = (x, z) => {
    const t = TERRACE, s = STAGE;
    if (z > t.z0 && z < t.z1 && x < t.foot) { if (x <= t.x1) return t.h; if (z > t.s0 && z < t.s1) return t.h * Math.ceil((t.foot - x) / (t.foot - t.x1) * 8) / 8; }
    if (z > s.z0 && z < s.z1 && x > s.foot && x < s.x1) { if (x >= s.x0) return s.h; if (z > s.s0 && z < s.s1) return s.h * Math.ceil((x - s.foot) / (s.x0 - s.foot) * 5) / 5; }
    return z < -46 ? SK.station.height(x, z) : 0;
  };
  const groundAt = (x, z) => level(x, z) || SK.ours.floor(x, z);

  const create = () => {
    const P = SK.marketPaint(), kit = SK.kit, rnd = random(2024), root = node();
    const chunks = new Map(), solids = [], lamps = [], smokes = [], seats = [], strings = [];
    const chunk = key => { let c = chunks.get(key); if (!c) chunks.set(key, c = []); return c; };
    // Places a prop in the baked chunk that covers its spot, or in a named one. Drawn things give way where ours stand (world-ours.js).
    const put = (g, x, y, z, yaw = 0, s = 1, o = null, key = null) => { if (!key && SK.ours.gives(x, z)) return; chunk(key || `${Math.floor((x + 48) / 19)},${Math.floor((z + 48) / 19)}`).push(g = G.place(g, x, y, z, yaw, s, o)); return g; };
    // `wall` always stands. `solid` belongs to something drawn and goes with it where a place of ours has taken over.
    const wall = (x, z, hw, hd, yaw = 0) => solids.push({ x, z, hw, hd, c: Math.cos(yaw), s: Math.sin(yaw), r: 0 }), solid = (...v) => SK.ours.gives(v[0], v[1]) || wall(...v);
    const round = (x, z, r) => SK.ours.gives(x, z) || solids.push({ x, z, hw: 0, hd: 0, c: 1, s: 0, r });
    const lamp = (x, y, z, reach, r, g, b, fire = false, string = null, stall = null) => { const l = { x, y, z, reach, r, g, b, fire, string, stall, bias: stall ? 6 : string ? 0 : 2, seed: lamps.length * 1.7 }; lamps.push(l); return l; };
    const flat = (g, x, y, z, yaw, s, o, key) => put(g, x, y, z, yaw, s, o, key);

    // ---- ground -----------------------------------------------------------------------------------------------------
    const ground = G.raw();
    {
      const cell = new Map(), h = (i, j) => { const k = i * 1009 + j; let v = cell.get(k); if (v === undefined) cell.set(k, v = random(k * 31 + 7)()); return v; };
      const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
      const A = hex("#cf8850"), B = hex("#e2a263"), D = hex("#bd7748"), mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
      const tone = (x, z) => { const n = noise(x * 0.09 + 40, z * 0.09 + 40) * 0.7 + noise(x * 0.31, z * 0.31) * 0.3; return n > 0.5 ? mix(A, B, (n - 0.5) * 2.4) : mix(A, D, (0.5 - n) * 2.2); };
      const N = 34, S = 4, half = N * S / 2, first = [];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = i * S - half, z = j * S - half; first.push(ground.v(x, 0, z, 0, 1, 0, tone(x, z), 1)); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = first[j * (N + 1) + i], b = a + 1, c = a + N + 1; ground.quad(a, c, c + 1, b); }
      const far = 260, F = hex("#c98652"); for (const [x0, z0, x1, z1] of [[-far, -far, far, -half], [-far, half, far, far], [-far, -half, -half, half], [half, -half, far, half]]) ground.flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, F, 1);

      const blob = (x, z, r, y, c, ink, sq = 1, jag = 0.35, n = 14, yaw = 0) => ground.flat(G.circle(r, n, jag, rnd).map(([a, b]) => [x + a * Math.cos(yaw) + b * sq * Math.sin(yaw), z - a * Math.sin(yaw) + b * sq * Math.cos(yaw)]), y, c, ink, x, z);
      // Worn ways, each a ribbon that wanders; all one ink, so they join without a seam.
      const way = (pts, w, y = 0.010, c = hex("#efbd7c"), ink = 2) => {
        const path = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6)); for (let k = 0; k < n; k++) path.push([lerp(x0, x1, k / n), lerp(z0, z1, k / n)]); } path.push(pts[pts.length - 1]);
        let last = null; path.forEach(([x, z], i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = 1 / Math.hypot(dx, dz), wl = w / 2 * (1 + 0.10 * Math.sin(i * 0.9 + x) + rnd() * 0.05), wr = w / 2 * (1 + 0.10 * Math.sin(i * 0.7 + z) + rnd() * 0.05); const L = ground.v(x + dz * l * wl, y, z - dx * l * wl, 0, 1, 0, c, ink), R = ground.v(x - dz * l * wr, y, z + dx * l * wr, 0, 1, 0, c, ink); if (last) ground.quad(last[0], last[1], R, L); last = [L, R]; });
        for (const e of [path[0], path[path.length - 1]]) blob(e[0], e[1], w * 0.5, y, c, ink, 1, 0.1, 12);
        return path;
      };
      const ways = [
        way([[0, 45], [0.4, 30], [-0.3, 9]], 6.2), way([[-2, 37], [-6, 32.5], [-14.5, 19]], 4), way([[2, 37], [6, 32.5], [14.5, 19]], 4), way([[-3, 37], [-9.5, 34.5]], 4.4), way([[3, 38], [13, 36], [24, 32.5]], 4.4),
        way([[-6, 6], [-16.5, 15.5]], 4), way([[6, 6], [16.5, 15.5]], 4), way([[-8, -0.5], [-26, -1.4]], 4.4), way([[8, -0.5], [26, -1.4]], 4.4), way([[-6, -5], [-17.6, -19.4]], 4), way([[6, -5], [17.6, -19.4]], 4), way([[-13, -12.5], [-22, -15.6], [-27.6, -17.5]], 3.6), way([[0, -8], [0, -31]], 7),
        way([[-9, 35], [-24, 33], [-35, 22], [-37, 8], [-36, -8], [-29.5, -13], [-28, -19], [-28.5, -30], [-14, -33], [-6, -31.5], [7, -30], [18, -31.5], [28, -28], [27.8, -22], [31, -15.5], [37, -9.5], [38, 0], [37, 14], [33, 24], [22, 33]], 3.8), way([[-15.5, -33], [-15, -42]], 3.2), way([[37, 14], [44.5, 17]], 3), way([[25, -30], [27, -36], [27, -52]], 5.2)
      ];
      blob(-18, 16, 4.2, 0.0101, hex("#efbd7c"), 2, 0.9, 0.12); blob(18, 16, 4.2, 0.0101, hex("#efbd7c"), 2, 0.9, 0.12); blob(-26.5, -1.5, 4.4, 0.0101, hex("#efbd7c"), 2, 0.9, 0.12); blob(26.5, -1.5, 4.4, 0.0101, hex("#efbd7c"), 2, 0.9, 0.12); blob(-18, -20, 4.2, 0.0101, hex("#efbd7c"), 2, 0.9, 0.12); blob(18, -20, 4.2, 0.0101, hex("#efbd7c"), 2, 0.9, 0.12); blob(12, -30, 5.6, 0.0101, hex("#efbd7c"), 2, 0.7, 0.12); blob(0, -30, 7, 0.0101, hex("#efbd7c"), 2, 0.6, 0.12); blob(27, 33, 8, 0.0114, hex("#d9a066"), 3, 0.7, 0.16, 20); blob(YARD.x + 1.5, YARD.z + 0.3, 5, 0.0114, hex("#b9764a"), 4, 0.9, 0.2);
      ground.flat(G.circle(11.6, 44, 0.05, rnd), 0.012, hex("#f3c88b"), 2, 0, 0);
      // Traffic on the ways: scuffs, wheel lines, sweepings. No outline, only colour.
      // Two patches that overlap never lie at nearly the same height, or they flicker: the next layer that is two steps from all its neighbours', or as far as there is room.
      const free = (laid, x, z, r, n, count) => { const near = laid.filter(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r).map(q => q[3]), gap = m => near.reduce((g, q) => Math.min(g, Math.abs(q - m)), 9); let best = n; for (let i = 0; i < count; i++) { const m = (n + i) % count; if (gap(m) >= 2) { best = m; break; } if (gap(m) > gap(best)) best = m; } laid.push([x, z, r, best]); return best; }, scuffs = [], dried = [];
      let layer = 0; const scuff = [hex("#dda468"), hex("#f8d59a"), hex("#d49658")];
      for (const p of ways) for (const [x, z] of p) for (let k = 0; k < 2; k++) { const r = 0.12 + rnd() * 0.5, u = x + (rnd() - 0.5) * 3.4, v = z + (rnd() - 0.5) * 3.4; blob(u, v, r, 0.0125 + free(scuffs, u, v, r * 2.2, layer++ % 11, 11) * 0.0002, scuff[Math.floor(rnd() * 3)], 2, 0.25 + rnd() * 0.3, 0.3, 8, rnd() * 3); }
      const dry = [hex("#b9764a"), hex("#dfa36a"), hex("#a8683f"), hex("#d99355")];
      for (let i = 0; i < 230; i++) { const x = (rnd() - 0.5) * 92, z = (rnd() - 0.5) * 92; const r = 0.3 + rnd() * rnd() * 2.4; blob(x, z, r, 0.004 + free(dried, x, z, r * 1.25, i % 21, 21) * 0.0002, dry[i % 4], 1, 0.35 + rnd() * 0.4, 0.4, 11, rnd() * 3); }
      // Grass at the edges of things.
      const grass = []; for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 38 + rnd() * 14, x = Math.cos(a) * r, z = Math.sin(a) * r, s = 1 + rnd() * 2.2, turn = rnd() * 3; if (grass.some(g => Math.hypot(g[0] - x, g[1] - z) < (g[2] + s) * 1.5)) continue; grass.push([x, z, s]); blob(x, z, s, 0.0085, hex(i % 2 ? "#8fa04a" : "#a3ad55"), 5, 0.6, 0.45, 13, turn); } // never one over another: they would flicker
      // Puddles: sky in the low places, by the pump. Two went with the drains (null): their random numbers are still drawn, so that everything after them stays where it is.
      for (const wet of [[YARD.x - 2.2, YARD.z + 2.0, 1.5, 0.55, 0.4], [YARD.x + 2.4, YARD.z + 2.2, 1.0, 0.6, 1.2], null, null, [-11.4, -4.6, 0.8, 0.55, 2.0], [30, 30.5, 1.3, 0.5, 0.2], [-28.6, 27, 1.1, 0.5, 0.9]]) { for (let i = 0; i < 38; i++) rnd(); if (!wet) continue; const [x, z, r, s, y] = wet;
        // A damp edge with a shore that wanders, the water with its deeper side, and the sky in it: three long streaks, brightest at the heart.
        const at = (a, b) => [x + a * Math.cos(y) + b * Math.sin(y), z - a * Math.sin(y) + b * Math.cos(y)], lake = (k, h, c, ink, a0 = 0, b0 = 0, p = x + z) => ground.flat(Array.from({ length: 30 }, (_, i) => { const t = TAU * i / 30, q = r * k * (1 + 0.13 * Math.sin(2 * t + p) + 0.09 * Math.sin(3 * t + p * 1.7) + 0.045 * Math.sin(5 * t + p * 2.9)); return at(a0 + Math.cos(t) * q, b0 + Math.sin(t) * q * s); }), h, hex(c), ink, ...at(a0, b0));
        const streak = (a0, b0, l, w, h, c) => ground.flat(Array.from({ length: 12 }, (_, i) => { const t = TAU * i / 12; return at(a0 + Math.cos(t) * l + Math.sin(t) * w * 0.8, b0 + Math.sin(t) * w); }), h, hex(c), 7, ...at(a0, b0));
        lake(1.30, 0.0150, "#b9774a", 6, 0.03 * r, 0.02 * r); lake(1.14, 0.0165, "#97593a", 6, 0.02 * r); lake(1, 0.0180, "#5fabbd", 7); lake(0.70, 0.0195, "#86c9d3", 7, -0.10 * r, -0.07 * r * s);
        streak(-0.18 * r, -0.16 * r * s, 0.36 * r, 0.055 * r, 0.0210, "#d3f0ee"); streak(0.10 * r, 0.10 * r * s, 0.24 * r, 0.038 * r, 0.0210, "#d3f0ee"); streak(-0.30 * r, 0.30 * r * s, 0.12 * r, 0.026 * r, 0.0210, "#b7e2e4"); }

      // The plaza floor: broken tile laid in rings round the baobab, one ring for every year the market argued about it.
      const ring = (r0, r1, n, y, ca, cb, kind, i0, cx = 0, cz = 0) => {
        const a = hex(ca), b = hex(cb), off = p => [p[0] + cx, p[1] + cz], base = G.circle(r1, 48).map(off), hole = G.circle(Math.max(0.01, r0), 48).map(off);
        for (let i = 0; i < 48; i++) { const j = (i + 1) % 48; const q = [[hole[i][0], hole[i][1]], [base[i][0], base[i][1]], [base[j][0], base[j][1]], [hole[j][0], hole[j][1]]]; ground.flat(q, y, a, i0); }
        const at = (r, t) => [cx + Math.cos(t) * r, cz + Math.sin(t) * r], m = (r0 + r1) / 2, e = (r1 - r0) * 0.12;
        for (let i = 0; i < n; i++) { const t = TAU * i / n, w = TAU / n;
          if (kind === "tooth") ground.flat([at(r0 + e, t), at(r1 - e, t + w / 2), at(r0 + e, t + w)], y + 0.003, b, i0 + 1);
          else if (kind === "gem") ground.flat([at(r0 + e, t + w / 2), at(m, t + w * 0.95), at(r1 - e, t + w / 2), at(m, t + w * 0.05)], y + 0.003, b, i0 + 1);
          else if (kind === "check") { if (i % 2) ground.flat([at(r0, t), at(r1, t), at(r1, t + w), at(r0, t + w)], y + 0.003, b, i0 + 1); }
          else { const [x, z] = at(m, t); ground.flat(G.circle((r1 - r0) * 0.30, 9).map(p => [p[0] + x, p[1] + z]), y + 0.003, b, i0 + 1); } }
      };
      ring(2.2, 4.0, 22, 0.022, "#d8432e", "#ffc233", "tooth", 20); ring(4.0, 4.45, 56, 0.022, "#fff1d6", "#2b1a33", "check", 24); ring(4.45, 6.1, 24, 0.022, "#17918a", "#ffe08a", "gem", 28); ring(6.1, 6.5, 40, 0.022, "#fff1d6", "#e8432e", "dot", 32); ring(6.5, 7.9, 30, 0.022, "#4a2a78", "#ff8a3d", "tooth", 36); ring(7.9, 8.4, 64, 0.022, "#ffc233", "#2b1a33", "check", 40);
      // And a smaller one to be welcomed on.
      ring(0, 0.9, 1, 0.022, "#ffc233", "#ffc233", "check", 50, 0, 39.6); ring(0.9, 1.9, 12, 0.022, "#d8432e", "#fff1d6", "tooth", 54, 0, 39.6); ring(1.9, 2.5, 20, 0.022, "#17918a", "#ffe08a", "gem", 58, 0, 39.6); ring(2.5, 2.8, 32, 0.022, "#fff1d6", "#2b1a33", "check", 62, 0, 39.6);
    }
    add(root, node({ geometry: ground.done(), fixed: true, castShadow: false }));

    // Whitewashed kerb round the plaza, open where the ways come in.
    const LANES = [90, 139.6, 184, 210, 228, 270, 312, -4, 40].map(d => d * PI / 180), apart = (a, b) => Math.abs(SK.math.turn(a - b));
    for (let i = 0; i < 60; i++) { const a = TAU * i / 60; if (LANES.some(l => apart(l, a) < 0.19)) continue; put(G.near.kerb(i % 2 ? "#f0a24a" : "#fff6e6", i % 7), Math.cos(a) * (8.75 + (i % 3) * 0.015), 0, Math.sin(a) * 8.75, -a + PI / 2 + ((i * 7) % 5 - 2) * 0.012); }

    // ---- the baobab and Mzee Kito's corner ---------------------------------------------------------------------------
    const tree = G.baobab();
    add(root, node({ geometry: tree.wood, fixed: true }), node({ geometry: tree.leaf, fixed: true }));
    round(0, 0, 3.0);
    for (const [x, y, z] of [[2.2, 4.4, 1.6], [-2.3, 4.5, 1.2]]) put(G.lantern(2), x, y + 0.6, z);
    for (const [x, y, z, reach, g, b] of [[0.6, 3.6, 4.6, 9, 0.62, 0.3], [-4.6, 3.4, 0.6, 8, 0.56, 0.3], [4.2, 3.4, -2.6, 8, 0.52, 0.42], [-1.2, 3.4, -4.6, 8, 0.56, 0.34], [3.4, 6.4, 3.6, 8.5, 0.66, 0.34], [-3.8, 6.4, 2.6, 8.5, 0.6, 0.4]]) lamp(x, y, z, reach, 1.1, g, b).bias = 24;
    { // The bao board lives on its own bench, close by his right side: he turns to it on his stool. Its seeds are real (js/people-bao.js). A stool waits across from him.
      const b = kit.mesh(); b.box({ size: [1.25, 0.08, 0.5], at: [0, 0.44, 0], color: C.wood }); for (const x of [-0.5, 0.5]) b.box({ size: [0.1, 0.42, 0.4], at: [x, 0.21, 0], color: C.bark }); b.box({ size: [0.98, 0.09, 0.42], at: [0, 0.52, 0], color: "#8a4b2a" }).picture({ patch: P.bao, size: [0.96, 0.41], at: [0, 0.568, 0], rot: [-PI / 2, 0, 0] });
      const f = 0.54, X = (lx, lz) => 3 + lx * Math.cos(f) + lz * Math.sin(f), Z = (lx, lz) => 5 - lx * Math.sin(f) + lz * Math.cos(f);
      put(b.done(), X(-0.74, 0), 0, Z(-0.74, 0), f + PI / 2); solid(X(-0.74, 0), Z(-0.74, 0), 0.62, 0.28, f + PI / 2);
      put(G.stool(C.wood, C.red), X(-1.40, 0.66), 0, Z(-1.40, 0.66)); /* beside PoWBoT's place across the board */ solid(X(0.2, -0.75), Z(0.2, -0.75), 0.95, 0.18, f);
      put(G.radio(C.red, 0.4, 0.26, 0), X(0.85, -0.75), 0.46, Z(0.85, -0.75), f); put(G.jar(0.2, 0.46, C.clay, C.cream), X(1.55, -0.9), 0, Z(1.55, -0.9));
      seats.push({ x: X(-1.40, 0.66), z: Z(-1.40, 0.66), yaw: f + PI / 2, h: 0.45 });
    }
    for (const d of [66, 158, 246, 340]) { const a = d * PI / 180, x = Math.cos(a) * 6.9, z = Math.sin(a) * 6.9, y = PI / 2 - a; solid(x, z, 1.1, 0.2, y); for (const k of [-0.6, 0.55]) seats.push({ x: x + Math.cos(y) * k, z: z - Math.sin(y) * k, yaw: y, h: 0.46 }); }

    // ---- the hero stalls ---------------------------------------------------------------------------------------------
    const stalls = {}, takers = {};
    // The bitcoin mark, 1 across: a flat printed sticker, and a round light box whose face comes on with the lamps (glow 3).
    const stickerShape = kit.mesh().picture({ patch: P.btc, w: 1, glow: 0.2 }).done();
    const boxShape = kit.mesh().cyl({ r: 0.55, h: 0.12, at: [0, 0, 0.06], sides: 32, rot: [PI / 2, 0, 0], color: "#3b2a4d" }).ring({ r: 0.52, tube: 0.05, at: [0, 0, 0.15], sides: 32, around: 6, color: "#4a3560" }).picture({ patch: P.btc, w: 1.02, at: [0, 0, 0.18], glow: 3 }).done();
    const satsShape = kit.mesh().box({ size: [1.56, 0.6, 0.05], at: [0, -0.32, 0], color: C.ink }).picture({ patch: P.sats, w: 1.5, at: [0, -0.32, 0.03], both: false, glow: 0.25 }).tube({ path: [[-0.6, 0.06, 0], [-0.6, -0.05, 0]], r: 0.012, sides: 3, color: C.ink }).tube({ path: [[0.6, 0.06, 0], [0.6, -0.05, 0]], r: 0.012, sides: 3, color: C.ink }).done();
    for (const id of Object.keys(SPOTS)) {
      const s = SPOTS[id], y0 = groundAt(s.x, s.z), cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), X = (x, z) => s.x + x * cy + z * sy, Z = (x, z) => s.z - x * sy + z * cy, items = [], hold = node({ position: vec(s.x, y0, s.z), rotation: vec(0, s.yaw, 0) });
      const stall = stalls[id] = { x: s.x, z: s.z, yaw: s.yaw, front: { x: X(0, s.front), z: Z(0, s.front) }, screen: null }, take = takers[id] = { t: 0, lit: false, stickers: [], sats: null };
      const S = {
        k: kit.mesh(), i: kit.mesh(), put: (g, x, y, z, yaw = 0, sc = 1, o = null) => { items.push(G.place(g, x, y, z, yaw, sc, o)); },
        solid: (x, z, hw, hd, yaw = 0) => solid(X(x, z), Z(x, z), hw, hd, s.yaw + yaw), round: (x, z, r) => round(X(x, z), Z(x, z), r),
        light: (x, y, z, reach, r, g, b, fire) => lamp(X(x, z), y0 + y, Z(x, z), reach, r, g, b, fire), smoke: (x, y, z, size) => smokes.push({ x: X(x, z), y: y0 + y, z: Z(x, z), size }),
        seat: (x, z, yaw, h) => seats.push({ x: X(x, z), z: Z(x, z), yaw: s.yaw + yaw, h }), screen: (x, z, yaw, y, w) => { stall.screen = { x: X(x, z), z: Z(x, z), y: y0 + y, yaw: s.yaw + yaw, w }; },
        meat: (g, x, y, z, yaw, [a, b, c]) => { const n = node({ geometry: g, position: vec(a, b, c) }), q = node({ position: vec(x, y, z), rotation: vec(0, yaw, 0) }); n.lies = [a, b, c]; add(hold, q); add(q, n); (stall.meat ||= []).push(n); },
        // Stuck on in turn when the trader starts taking bitcoin; `turn` is how crooked it went on.
        stick: (x, y, z, size, turn = 0, rx = 0, box = false) => { const n = node({ geometry: box ? boxShape : stickerShape, position: vec(x, y, z), rotation: vec(rx, 0, turn), visible: false }); add(hold, n); take.stickers.push({ n, z, size, turn }); },
        box: (x, y, z, size, turn, rx) => S.stick(x, y, z, size, turn, rx, true),
        sats: (x, y, z, yaw) => { add(hold, take.sats = node({ geometry: satsShape, position: vec(x, y, z), rotation: vec(0, yaw, 0), visible: false, glow: 0.4 })); lamp(X(x, z + 0.9), y0 + y - 0.3, Z(x, z + 0.9), 5, 0, 0, 0, false, null, take); }
      };
      SK.marketStalls.build[id](S);
      items.push(G.place(S.k.done(), 0, 0, 0), G.place(S.i.done(), 0, 0, 0, 0, 1, { glow: 0.3 }));
      add(hold, node({ geometry: G.merge(items), fixed: true })); add(root, hold);
    }
    stalls.kito = { x: 3, z: 5, yaw: 0.54, front: { x: 3 + Math.sin(0.54) * 2.3, z: 5 + Math.cos(0.54) * 2.3 }, screen: null };
    stalls.professor = { x: 0, z: -36, yaw: 0, front: { x: 0, z: -31.8 }, screen: null };

    // ---- the terrace -------------------------------------------------------------------------------------------------
    {
      const t = TERRACE, k = kit.mesh(), key = "terrace", D = t.z1 - t.z0, zm = (t.z0 + t.z1) / 2;
      k.box({ size: [t.x1 - t.x0, t.h - 0.04, D], at: [(t.x0 + t.x1) / 2, t.h / 2 - 0.02, zm], color: "#d98a5a" }).box({ size: [t.x1 - t.x0 + 0.24, 0.16, D + 0.24], at: [(t.x0 + t.x1) / 2, t.h - 0.09, zm], color: "#f0d9b0" }); k.box({ size: [4.1, t.h - 0.04, D], at: [t.x0 - 2.05, t.h / 2 - 0.02, zm], color: "#d98a5a" }); // under the shops that stand up here; the brown block ends under the cream slab: level with it, the two flicker through each other
      // Tiled floor and a painted face to the street.
      const fl = G.raw(); for (let i = 0; i < 11; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) { const x = t.x1 - 0.2 - (i + 1) * 1.3, z = t.z0 + 0.25 + j * 1.3; fl.flat([[x, z], [x + 1.3, z], [x + 1.3, z + 1.3], [x, z + 1.3]], t.h + 0.004, hex("#d9764a"), 3); } put(fl.done(), 0, 0, 0, 0, 1, null, key);
      for (const [z0, z1] of [[t.z0, t.s0 - 0.3], [t.s1 + 0.3, t.z1]]) { const n = Math.round((z1 - z0) / 0.8), w = (z1 - z0) / n; for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * w; k.plate({ outline: [[-w * 0.46, 0.35], [w * 0.46, 0.35], [0, 1.15]], depth: 0.05, at: [t.x1 + 0.02, 0, z], rot: [0, PI / 2, 0], color: [C.teal, C.yellow, C.plum, C.red][i % 4] }).plate({ outline: [[-w * 0.46, 2.0], [0, 1.25], [w * 0.46, 2.0]], depth: 0.05, at: [t.x1 + 0.02, 0, z], rot: [0, PI / 2, 0], color: [C.cream, C.orange, C.cream, C.teal][i % 4] }); } }
      const n = 8, run = (t.foot - t.x1) / n; for (let i = 0; i < n; i++) k.box({ size: [run, t.h * (n - i) / n, t.s1 - t.s0], at: [t.x1 + (i + 0.5) * run, t.h * (n - i) / n / 2, (t.s0 + t.s1) / 2], color: i % 2 ? "#e6c79c" : "#d9b587" });
      for (const z of [t.s0 - 0.18, t.s1 + 0.18]) { k.face({ both: true, color: "#17807a", points: [[t.x1, 0, z], [t.foot + 0.2, 0, z], [t.foot + 0.2, 0.5, z], [t.x1, t.h + 0.55, z]] }); { const side = Math.sign(z - (t.s0 + t.s1) / 2), top = x => lerp(t.h + 0.55, 0.5, (x - t.x1) / (t.foot + 0.2 - t.x1)), on = (pts, c) => k.face({ points: (side > 0 ? pts : [...pts].reverse()).map(([x, y]) => [x, y, z + side * 0.006]), color: c, ink: false }), x1 = t.foot + 0.2; on([[t.x1, 0], [x1, 0], [x1, 0.16], [t.x1, 0.16]], "#b9542f"); on([[t.x1, top(t.x1) - 0.50], [x1, top(x1) - 0.27], [x1, top(x1) - 0.22], [t.x1, top(t.x1) - 0.45]], C.yellow);
        for (let i = 0; i < 9; i++) { const q = x => top(x) - lerp(0.50, 0.27, (x - t.x1) / (x1 - t.x1)), a = t.x1 + 0.12 + i * 0.44, b = a + 0.38, c = (a + b) / 2, d = lerp(0.40, 0.24, i / 8); if (q(c) - d > 0.2) on([[a, q(a)], [c, q(c) - d], [b, q(b)]], [C.cream, C.orange, C.red, C.teal][i % 4]); } for (const [x, y, a] of [[t.x1 + 0.7, 0.34, 0.2], [t.x1 + 1.9, 0.30, 0.15]]) on([[x - a, y], [x - a * 0.2, y - a * 0.5], [x + a, y - a * 0.2], [x + a * 0.5, y + a * 0.5], [x - a * 0.5, y + a * 0.45]], "#d98a5a"); } for (let i = 0; i < 5; i++) { const u = i / 4, x = lerp(t.x1, t.foot, u), y = lerp(t.h, 0, u); k.box({ size: [0.14, 1.0, 0.14], at: [x, y + 0.5, z], color: C.cream }); } k.tube({ path: [[t.x1, t.h + 1, z], [t.foot, 1.0, z]], r: 0.05, sides: 6, color: C.red }); solid((t.x1 + t.foot) / 2, z, (t.foot - t.x1) / 2 + 0.1, 0.12); for (const e of [0]) put(G.near.can(C.yellow, C.leaf, 1, 7), t.foot + 0.3, 0, z + Math.sign(z - (t.s0 + t.s1) / 2) * 0.45); }
      const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), m = Math.round(l / 0.5); for (let i = 0; i <= m; i++) { const u = i / m, x = lerp(x0, x1, u), z = lerp(z0, z1, u); k.box({ size: i % 4 ? [0.076, 0.896, 0.076] : [0.08, 0.9, 0.08], at: [x, t.h + 0.45, z], color: i % 4 ? "#17807a" : C.cream, ink: i % 2 === 0 }); } k.box({ size: [Math.abs(x1 - x0) + 0.12, 0.09, Math.abs(z1 - z0) + 0.12], at: [(x0 + x1) / 2, t.h + 0.94, (z0 + z1) / 2], color: C.red }); solid((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2 + 0.16, Math.abs(z1 - z0) / 2 + 0.16); };
      rail(t.x1 - 0.12, t.z0 + 0.1, t.x1 - 0.12, t.s0 - 0.18); rail(t.x1 - 0.12, t.s1 + 0.18, t.x1 - 0.12, t.z1 - 0.12); rail(-46.5, t.z1 - 0.12, t.x1 - 0.12, t.z1 - 0.12); rail(-46.7, t.z0 + 0.1, t.x1 - 0.12, t.z0 + 0.1);
      const cafe = (x, z, c, u) => { put(G.table(0.8, 0.8, 0.72, c, C.bark), x, t.h, z, 0.3, 1, null, key); for (const a of [0.6, 2.6, 4.4]) { const sx = x + Math.cos(a) * 0.85, sz = z + Math.sin(a) * 0.85, yaw = Math.atan2(x - sx, z - sz); seats.push({ x: sx, z: sz, yaw, h: 0.44 }); } if (u) put(G.umbrella(1.6, 2.4, u), x, t.h, z, 0, 1, null, key); put(G.jar(0.09, 0.22, C.cream, C.red), x, t.h + 0.72, z, 0, 1, null, key); round(x, z, 0.62); };
      cafe(-33.6, -26.4, C.yellow, ["#17807a", C.cream]); cafe(-33.5, -13.9, C.orange, [C.red, C.cream]); cafe(-37.6, -27, C.red, null);
      put(G.near.banana(2.8, 3, true), -32.4, t.h, -20.2, 0, 0.62, null, key); put(G.near.can(C.red, C.leaf, 0, 5), -32.5, t.h, -14.9, 0, 1, null, key); put(G.near.can(C.teal, C.leaf, 1, 6), -32.4, t.h, -24.6, 0, 1.1, null, key);
      // The south face carries a painting (world-mural.js). It is part of its wall: one ink number, the wall's own, so no pen line goes round every shape.
      // Round the corner, beside the water kiosk, an advert for the honey badger's matches (world-signs.js).
      const wall = k.done(), look = wall.data[10], wide = SK.mural.size[0];
      put(G.painting(SK.mural, look, wide), t.x1 - 0.04 - wide / 2, 0.02, t.z1 + 0.012, 0, 1, null, key);
      put(G.painting(SK.signs.dgaf, look, 1.95), -42.1, 0.55, t.z0 - 0.012, PI, 1, { glow: 0.2 }, key);
      put(wall, 0, 0, 0, 0, 1, null, key);
      lamp(-33.6, t.h + 2.2, -26.2, 5, 1, 0.62, 0.32); lamp(-33.5, t.h + 2.2, -14.2, 5, 1, 0.62, 0.32); lamp(-28.5, 1.8, -17.5, 5, 1, 0.6, 0.3);
    }

    // ---- the stage and the night cinema -------------------------------------------------------------------------------
    const goodwill = node({});
    {
      const s = STAGE, k = kit.mesh(), key = "stage", W = s.x1 - s.x0, D = s.z1 - s.z0, zm = (s.z0 + s.z1) / 2;
      k.box({ size: [W - 0.02, s.h - 0.08, D], at: [0, (s.h - 0.08) / 2, zm], color: "#5a2f56" }); for (let i = 0; i < 12; i++) k.box({ size: [W / 12, 0.09, D + 0.16], at: [s.x0 + (i + 0.5) * W / 12, s.h - 0.045, zm], color: ["#c07a3c", "#b06a34", "#cf8a4c"][i % 3] });
      for (let i = 0; i < 12; i++) k.plate({ outline: [[-0.38, 0.12], [0.38, 0.12], [0, 0.88]], depth: 0.04, at: [s.x0 + (i + 0.5) * W / 12, 0, s.z1 + 0.02], color: [C.yellow, C.red, C.teal, C.cream][i % 4] });
      const n = 5, run = (s.x0 - s.foot) / n; for (let i = 0; i < n; i++) k.box({ size: [run, s.h * (i + 1) / n, s.s1 - s.s0], at: [s.foot + (i + 0.5) * run, s.h * (i + 1) / n / 2, (s.s0 + s.s1) / 2], color: i % 2 ? C.plank : C.wood });
      // Back wall: a painted sunburst gone chalky, and his face-shaped hole in everyone's year.
      const back = kit.mesh(); back.box({ size: [W + 0.4, 5.2, 0.2], at: [0, s.h + 2.6, s.z0 + 0.1], color: "#6a3a86" }); for (let i = 0; i < 11; i++) { const a = PI * (i + 0.25) / 11, b = PI * (i + 0.75) / 11, R = 4.7, lim = t => [clamp(Math.cos(t) * R, -5, 5), clamp(Math.sin(t) * R, 0, 5)]; const p = lim(a), q = lim(b); back.face({ points: [[0, s.h + 0.1, s.z0 + 0.215], [p[0], s.h + 0.1 + p[1], s.z0 + 0.215], [q[0], s.h + 0.1 + q[1], s.z0 + 0.215]], color: i % 2 ? "#d98a4a" : "#c96a4a" }); }
      const post = (name, x, y, rz, w = 1.25, z = s.z0 + 0.25) => back.picture({ patch: P[name], w, at: [x, y, z], rot: [0, 0, rz] });
      post("poster2", 0, s.h + 2.35, -0.03, 2.1); post("poster1", -2.3, s.h + 1.8, 0.06); post("poster3", 2.3, s.h + 1.9, -0.05); post("poster4", -3.9, s.h + 1.7, -0.04); post("poster5", 3.85, s.h + 1.65, 0.1); put(back.done(), 0, 0, 0, 0, 1, { glow: 0.32 }, key);
      // Dr Goodwill's, pasted over the middle one (setGoodwill).
      goodwill.geometry = G.merge([G.place(kit.mesh().picture({ patch: P.goodwill, w: 2.1, at: [0, s.h + 2.35, s.z0 + 0.275], rot: [0, 0, -0.03] }).done(), 0, 0, 0, 0, 1, { glow: 0.32 })]); goodwill.visible = false; add(root, goodwill);
      // Behind it, what the audience never sees: plywood sheets on a frame of poles and battens, purple that ran over the edges, cable, and boards round the foot with a door to put the chairs away.
      { const q = kit.mesh(), z = s.z0, H = 5.2, L = -(W + 0.4) / 2, sw = (W + 0.4) / 6, r2 = random(88), flat = (pts, out, color) => q.face({ points: pts.map(([x, y]) => [x, y, z - out]), color, ink: false });
        for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x0 = L + i * sw, y0 = s.h + 0.02 + j * (H / 2), w = sw - 0.015, h = H / 2 - 0.02; q.box({ size: [w, h, 0.02], at: [x0 + sw / 2, y0 + h / 2, z - 0.012], color: ["#c99a62", "#bd8a52", "#d3a871", "#c4935a"][(i * 3 + j * 2 + i * j) % 4] });
          for (let n = 0; n < 3; n++) { const x = x0 + 0.2 + r2() * (w - 0.5), y = y0 + 0.3 + r2() * (h - 0.9), a = 0.008 + r2() * 0.010; flat([[x + a * 0.2, y], [x - a * 0.2, y], [x - a, y + 0.22], [x - a * 0.2, y + 0.5], [x + a * 0.2, y + 0.5], [x + a, y + 0.26]], 0.0255, "#a97843"); }
          if ((i + j) % 3 === 0) { const x = x0 + (i % 2 ? 0.02 : w - 0.20); flat([[x + 0.16, y0 + 0.01], [x, y0 + 0.01], [x + 0.03, y0 + h * 0.3], [x + 0.01, y0 + h * 0.62], [x + 0.07, y0 + h - 0.01], [x + 0.16, y0 + h - 0.01]], 0.0265, "#6a3a86"); } }
        const wood = "#8a5230", dark = "#6f4026"; for (let i = 0; i <= 3; i++) q.box({ size: [0.11, H + 0.02, 0.09], at: [L + i * sw * 2 + (i ? i === 3 ? -0.06 : 0 : 0.06), s.h + H / 2, z - 0.070], color: wood });
        for (const y of [0.12, H / 2, H - 0.10]) q.box({ size: [W + 0.36, 0.10, 0.05], at: [0, s.h + y, z - 0.142], color: y > 1 && y < 3 ? dark : wood }); for (const m of [-1, 1]) q.box({ size: [0.09, 3.55, 0.04], at: [m * sw * 1.99, s.h + 1.28, z - 0.188], rot: [0, 0, m * 0.83], color: dark });
        for (let i = 0; i <= 3; i++) for (const y of [0.12, H / 2, H - 0.10]) q.cyl({ r: 0.022, h: 0.02, at: [L + i * sw * 2 + (i ? i === 3 ? -0.06 : 0 : 0.06), s.h + y, z - 0.172], rot: [PI / 2, 0, 0], sides: 6, color: C.iron });
        // The lights' cable, tied up at every post, down to a box on the boards.
        for (let i = 0; i < 3; i++) { const a = L + i * sw * 2, b = a + sw * 2; q.tube({ path: [0, 0.25, 0.5, 0.75, 1].map(t => [lerp(a, b, t), s.h + H - 0.28 - 0.5 * 4 * t * (1 - t) * (i % 2 ? 0.5 : 0.8), z - 0.13]), r: 0.014, sides: 4, color: C.ink }); }
        q.tube({ path: [[-L - 0.06, s.h + H - 0.28, z - 0.13], [-L - 0.12, s.h + 3.2, z - 0.13], [-L - 0.35, s.h + 1.9, z - 0.13], [-L - 0.35, s.h + 1.62, z - 0.10]], r: 0.014, sides: 4, color: C.ink }).box({ size: [0.34, 0.44, 0.12], at: [-L - 0.35, s.h + 1.40, z - 0.085], color: "#7f8f9a" }).box({ size: [0.27, 0.35, 0.012], at: [-L - 0.35, s.h + 1.40, z - 0.150], color: "#9fb0ba" }).face({ points: [[-0.03, 0.07], [-0.05, -0.02], [0.0, -0.01], [-0.02, -0.10], [0.06, 0.03], [0.01, 0.02], [0.03, 0.07]].map(([a, b]) => [-L - 0.35 - a, s.h + 1.42 + b, z - 0.158]).reverse(), color: C.yellow, both: true });
        // Boards round the foot, back and sides; two of them are a door.
        const boards = (x0, z0, x1, z1, n, yaw, door) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, w = Math.hypot(x1 - x0, z1 - z0) / n, g = 0.02 + r2() * 0.03; q.box({ size: [w - 0.018, s.h - 0.13 - g, 0.025], at: [lerp(x0, x1, t), g + (s.h - 0.13 - g) / 2, lerp(z0, z1, t)], rot: [0, yaw, 0], color: door?.includes(i) ? "#17807a" : ["#6d3a66", "#5f3159", "#76426e"][(i * 2 + (i >> 2)) % 3] }); } };
        boards(-5, z - 0.013, 5, z - 0.013, 22, 0, [13, 14, 15]); boards(5.013, s.z0, 5.013, s.z1, 14, PI / 2); boards(-5.013, s.z0, -5.013, s.s0, 5, PI / 2); boards(-5.013, s.s1, -5.013, s.z1, 4, PI / 2);
        for (const y of [0.24, 0.74]) q.box({ size: [1.28, 0.07, 0.02], at: [-5 + 14.5 * 10 / 22, y, z - 0.036], color: "#0f6a66" }); q.box({ size: [0.05, 0.09, 0.03], at: [-5 + 13.15 * 10 / 22, 0.50, z - 0.04], color: C.iron });
        put(q.done(), 0, 0, 0, 0, 1, null, key); }
      for (const x of [s.x0, s.x1]) for (const z of [s.z0 + 0.2, s.z1 - 0.2]) k.cyl({ r: 0.12, h: 5.4, at: [x, s.h + 2.7, z], sides: 8, color: C.teal }).cyl({ r: 0.125, h: 0.4, at: [x, s.h + 1.2, z], sides: 8, open: true, color: C.yellow });
      put(G.iron(W + 1.4, D + 1.6, "#c6d0d2", "#8c9fab", 0.4, 21), 0, s.h + 5.5, zm + 0.2, 0, 1, { rx: 0.08 }, key);
      for (const x of [-1, 1]) { put(G.drape(x < 0 ? "discs" : "suns", 1.4, 4.9, 4, 0.35), x * 4.25, s.h + 5.2, s.z1 - 0.35, 0, 1, null, key); solid(x * 4.1, s.z1 - 1.0, 0.55, 0.45); }
      k.cyl({ r: 0.17, h: 0.05, at: [-1.5, s.h + 0.03, s.z1 - 0.9], sides: 10, color: C.ink }).tube({ path: [[-1.5, s.h, s.z1 - 0.9], [-1.5, s.h + 1.35, s.z1 - 0.9], [-1.4, s.h + 1.5, s.z1 - 0.75]], r: 0.02, sides: 5, color: C.steel }).ball({ r: 0.065, at: [-1.38, s.h + 1.54, s.z1 - 0.7], sides: 7, rings: 5, color: C.ink });
      k.box({ size: [8.7, 1.42, 0.12], at: [0, s.h + 5.05, s.z1 + 0.55], color: C.ink }).picture({ patch: P.stage, w: 8.5, at: [0, s.h + 5.05, s.z1 + 0.62] }); for (let i = 0; i < 18; i++) k.ball({ r: 0.09, at: [-4.25 + i * 0.5, s.h + 5.9, s.z1 + 0.55], sides: 6, rings: 4, color: ["#fff0b8", "#ff9a6b", "#8fe6dc"][i % 3], glow: 2 });
      put(k.done(), 0, 0, 0, 0, 1, null, key);
      const e = (x0, z0, x1, z1) => solid((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2 + 0.15, Math.abs(z1 - z0) / 2 + 0.15);
      e(s.x0, s.z1, s.x1, s.z1); e(s.x1, s.z0, s.x1, s.z1); e(s.x0, s.z0, s.x1, s.z0); e(s.x0, s.s1 + 0.15, s.x0, s.z1); e(s.x0, s.z0, s.x0, s.s0 - 0.15); e(s.foot, s.s1 + 0.15, s.x0, s.s1 + 0.15); e(s.foot, s.s0 - 0.15, s.x0, s.s0 - 0.15);
      put(G.flagLine(8.6, 0.35, [C.yellow, C.red, C.teal, C.cream, C.pink]), -4.3, s.h + 4.35, s.z1 + 0.5, 0, 1, null, key);
      for (const l of [lamp(0, s.h + 3.6, s.z1 - 1.5, 10, 1.1, 0.74, 0.46), lamp(-4.6, 3.4, s.z1 + 1.8, 7, 1.0, 0.42, 0.6), lamp(4.6, 3.4, s.z1 + 1.8, 7, 0.4, 0.8, 0.85)]) l.bias = 16;

      const m = kit.mesh(), cx = 12, cz = -37, w = 7.6, h = w / P.cinema.aspect, y = 3.25;
      for (const x of [-1, 1]) { m.cyl({ r: 0.1, h: 6, at: [cx + x * (w / 2 + 0.45), 3, cz - 0.1], sides: 7, color: C.bark }).tube({ path: [[cx + x * (w / 2 + 0.45), 5.8, cz], [cx + x * (w / 2 + 1.5), 0, cz - 1.8]], r: 0.02, sides: 3, color: C.ink }); round(cx + x * (w / 2 + 0.45), cz, 0.25); for (let i = 0; i < 5; i++) m.tube({ path: [[cx + x * w / 2, y - h / 2 + i * h / 4, cz], [cx + x * (w / 2 + 0.42), y - h / 2 + i * h / 4 + 0.1, cz]], r: 0.015, sides: 3, color: C.ink }); }
      // The back of the sheet: three widths sewn together, a hem all round, a patch, and what the rain left.
      { const zb = cz - 0.0495, on = (x0, y0, x1, y1, c, lean = 0) => m.face({ points: [[x1, y0], [x0, y0], [x0 + lean, y1], [x1 + lean, y1]].map(([a, b]) => [cx + a, y + b, zb]), color: c, ink: false }), X = w / 2 + 0.08, Y = h / 2 + 0.08;
        for (const a of [-w / 6, w / 6]) { on(a - 0.045, -Y, a + 0.045, Y, "#e0cfae"); for (let i = 0; i < 26; i++) m.face({ points: [[a + 0.004, 0], [a - 0.004, 0], [a - 0.004, 0.07], [a + 0.004, 0.07]].map(([u, v]) => [cx + u, y - Y + 0.06 + i * (2 * Y - 0.1) / 26 + v, zb - 0.0015]), color: "#a8875e", ink: false }); }
        on(-X, -Y, X, -Y + 0.13, "#dcc9a4"); on(-X, Y - 0.13, X, Y, "#dcc9a4"); on(-X, -Y + 0.13, -X + 0.12, Y - 0.13, "#dcc9a4"); on(X - 0.12, -Y + 0.13, X, Y - 0.13, "#dcc9a4");
        for (const [a, b, r, c] of [[-2.7, 1.0, 0.42, "#eadbba"], [2.3, -0.9, 0.55, "#eadbba"], [0.5, 1.2, 0.3, "#ead9b6"]]) { const P0 = Array.from({ length: 12 }, (_, i) => { const t = -TAU * i / 12, e = r * (0.9 + 0.09 * Math.sin(t * 2 + a) + 0.04 * Math.sin(t * 3)); return [cx + a + Math.cos(t) * e * 1.4, y + b + Math.sin(t) * e, zb]; }); m.face({ points: P0, color: c, ink: false }); }
        m.face({ points: [[2.75, 0.55], [2.15, 0.6], [2.2, 1.05], [2.78, 1.0]].map(([a, b]) => [cx + a, y + b, zb - 0.002]), color: "#c9d3cf" }); for (const a of [-1, 1]) for (let i = 0; i < 5; i++) m.ring({ r: 0.035, tube: 0.010, at: [cx + a * (w / 2 + 0.02), y - h / 2 + i * h / 4, zb - 0.002], sides: 8, around: 4, color: C.iron }); }
      m.box({ size: [w + 1.2, 0.12, 0.12], at: [cx, 5.72, cz - 0.1], color: C.bark }).box({ size: [w + 0.16, h + 0.16, 0.03], at: [cx, y, cz - 0.03], color: C.cream }).picture({ patch: P.cinema, w, at: [cx, y, cz], glow: 0.25 }).box({ size: [w, 0.05, 0.05], at: [cx, y - h / 2 - 0.1, cz], color: C.bark }); solid(cx, cz, w / 2, 0.2);
      put(m.done(), 0, 0, 0, 0, 1, null, key); lamp(cx, y, cz + 1.8, 7.5, 0.85, 0.8, 0.62).bias = 16;
      for (const z of [-32.6, -30.9, -29.2]) for (const x of [10.3, 13.7]) { solid(x, z, 1.3, 0.2); for (const q of [-0.8, 0, 0.8]) seats.push({ x: x + q, z, yaw: PI, h: 0.46 }); }
      put(G.near.soda(C.red), 7.6, 0, -30, 0.3, 1, null, key); put(G.drum(C.sky), 17.2, 0, -35.2, 0, 1, null, key); round(17.2, -35.2, 0.35);
    }

    // ---- the gate, the portal, the notice board ----------------------------------------------------------------------
    const portal = [];
    {
      const k = kit.mesh(), key = "gate", z = 44;
      for (const s of [-1, 1]) {
        const x = s * 3.7; k.box({ size: [1.9, 0.5, 1.9], at: [x, 0.25, z], color: "#a88f86" });
        for (let i = 0; i < 6; i++) k.box({ size: [1.45 - (i % 2) * 0.12, 0.74, 1.45 - (i % 2) * 0.12], at: [x, 0.87 + i * 0.74, z], bevel: 0.1, color: ["#c9a58c", "#b98f7c", "#d6b498"][i % 3] });
        // Each course is laid of cut stones: joints that do not line up, a few strokes of the chisel, a knocked edge here and there. A band of paint goes round the foot.
        const cut = random(s + 31), on = (q, half, y, u0, v0, u1, v1, c, slant = 0) => { const S = Math.sin(q * PI / 2), K = Math.cos(q * PI / 2), P = ([u, v]) => [x + u * K + (half + 0.005) * S, y + v, z - u * S + (half + 0.005) * K]; k.face({ points: [[u0, v0], [u1, v0], [u1 + slant, v1], [u0 + slant, v1]].map(P), color: c, ink: false }); };
        for (let i = 0; i < 6; i++) { const w = 1.45 - (i % 2) * 0.12, half = w / 2, y = 0.87 + i * 0.74, tone = ["#c9a58c", "#b98f7c", "#d6b498"][i % 3], dark = ["#9c7a68", "#8f6a5b", "#a98a74"][i % 3], pale = ["#e0c2a8", "#d2aa94", "#ecd2b6"][i % 3]; for (let q = 0; q < 4; q++) {
          const j = (i % 2 ? 0.24 : -0.30) + cut() * 0.1, e = half - 0.1; on(q, half, y, j, -0.37, j + 0.022, 0.37, dark); on(q, half, y, -e, 0.335, e, 0.37, pale); on(q, half, y, -e, -0.37, e, -0.345, dark);
          for (let n = 0; n < 4; n++) { const u = (cut() - 0.5) * 1.0, v = (cut() - 0.5) * 0.5; if (Math.abs(u) > e - 0.12 || Math.abs(u - j) < 0.09) continue; on(q, half, y, u, v, u + 0.018, v + 0.07 + cut() * 0.05, n % 2 ? dark : pale, 0.035); }
        } }
        for (let q = 0; q < 4; q++) { on(q, 0.95, 0.25, -0.95, 0.02, 0.95, 0.20, C.plum); for (let n = 0; n < 9; n++) { const u = -0.88 + n * 0.22, S = Math.sin(q * PI / 2), K = Math.cos(q * PI / 2); k.face({ points: [[u - 0.085, 0.29], [u + 0.085, 0.29], [u, 0.43]].map(([a, b]) => [x + a * K + 0.9585 * S, b, z - a * S + 0.9585 * K]), color: [C.yellow, C.cream, C.red][n % 3], ink: false }); } }
        for (let i = 0; i < 4; i++) k.plate({ outline: [[0, -0.27], [0.4, 0], [0, 0.27], [-0.4, 0]], depth: 0.06, at: [x, 1.25 + i * 0.95, z - 0.72], rot: [0, PI, 0], color: [C.teal, C.yellow, C.red, C.plum][i] });
        k.box({ size: [1.8, 0.28, 1.8], at: [x, 5.4, z], color: C.plum }); put(G.lantern(2), x, 6.35, z - 0.2, 0, 1.3, null, key); k.tube({ path: [[x, 5.5, z], [x, 6.4, z]], r: 0.04, sides: 5, color: C.ink }); put(G.near.can(s < 0 ? C.red : C.teal, C.leaf, 1, 8), s * 2.35, 0, z - 1.3, 0, 1.3, null, key); solid(x, z, 0.98, 0.98); round(s * 2.35, z - 1.3, 0.25);
        put(G.near.palm(7.5, s + 3), s * 8.5, 0, z + 1.4, 0, 1, null, key); put(G.near.banana(2.6, s + 4), s * 6.4, 0, z + 0.6, 0, 1, null, key); lamp(x, 5.8, z - 1.6, 6.5, 1.0, 0.64, 0.32);
      }
      const arc = r => Array.from({ length: 13 }, (_, i) => { const a = PI * i / 12; return [Math.cos(a) * r, 5.4 + Math.sin(a) * r * 0.42, z]; });
      k.tube({ path: arc(3.7), r: 0.09, sides: 7, color: C.ink }).tube({ path: arc(3.05), r: 0.07, sides: 7, color: C.brick }); arc(3.7).forEach((p, i) => { if (i % 2) k.tube({ path: [p, arc(3.05)[i]], r: 0.04, sides: 5, color: C.steel }); });
      const sh = 6.6 / P.gate.aspect; k.box({ size: [6.8, sh + 0.2, 0.2], at: [0, 5.55, z - 0.25], color: C.ink }).picture({ patch: P.gate, w: 6.6, at: [0, 5.55, z - 0.36], rot: [0, PI, 0] }).picture({ patch: P.gate, w: 6.6, at: [0, 5.55, z - 0.14] });
      // The doorway home: a ring of worked metal, and inside it ink that will not settle.
      k.ring({ r: 2.42, tube: 0.16, at: [0, 2.6, z], sides: 36, around: 7, color: "#4a3560" }).ring({ r: 2.62, tube: 0.07, at: [0, 2.6, z], sides: 36, around: 5, color: C.yellow }); for (let i = 0; i < 12; i++) { const a = TAU * i / 12; k.box({ size: [0.2, 0.34, 0.42], at: [Math.cos(a) * 2.52, 2.6 + Math.sin(a) * 2.52, z], rot: [0, 0, a + PI / 2], color: i % 3 ? C.teal : C.red }); }
      put(k.done(), 0, 0, 0, 0, 1, { glow: 0.16 }, key);
      const spiral = (r0, r1, arms, twist, width, c, ink) => { const g = G.raw(), H = hex(c), n = 12; for (const f of [1, -1]) for (let a = 0; a < arms; a++) { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, r = lerp(r0, r1, t), b = TAU * a / arms + t * twist, w = width * Math.sin(Math.min(1, t * 1.02 + 0.05) * PI), q = [g.v(Math.cos(b - w) * r, Math.sin(b - w) * r, 0, 0, 0, f, H, ink + a, 0, -1, -1, 1), g.v(Math.cos(b + w) * r, Math.sin(b + w) * r, 0, 0, 0, f, H, ink + a, 0, -1, -1, 1)]; if (p) f > 0 ? g.quad(p[0], q[0], q[1], p[1]) : g.quad(p[0], p[1], q[1], q[0]); p = q; } } return g.done(); };
      const face = kit.mesh().cyl({ r: 2.4, h: 0.05, rot: [PI / 2, 0, 0], sides: 36, color: "#2a1458", glow: 1 }).done();
      add(root, node({ geometry: face, position: vec(0, 2.6, z), fixed: true, castShadow: false }));
      for (const [g, dz, rate] of [[spiral(0.25, 2.3, 5, 2.6, 0.30, "#17a69b", 60), 0.05, 0.35], [spiral(0.15, 2.0, 4, 3.4, 0.22, "#ff5d8f", 80), 0.08, 0.62], [spiral(0.1, 1.5, 3, 4.2, 0.2, "#ffd35c", 90), 0.11, 1.0], [spiral(0.05, 0.8, 3, 3.6, 0.3, "#fff6e0", 100), 0.14, 1.7]]) for (const s of [-1, 1]) { const n = node({ geometry: g, position: vec(0, 2.6, z + s * dz), castShadow: false }); portal.push({ n, rate }); add(root, n); }
      lamp(0, 2.6, z - 1.6, 7, 0.35, 0.85, 0.85);
      // Notice board, facing people as they come in.
      const b = kit.mesh(); b.box({ size: [3.5, 1.98, 0.1], at: [0, 1.75, 0], color: C.brick }).picture({ patch: P.notices, w: 3.36, at: [0, 1.75, 0.056] }); for (const x of [-1.5, 1.5]) b.box({ size: [0.14, 3.1, 0.14], at: [x, 1.55, -0.1], color: C.bark }); b.box({ size: [4.1, 0.1, 0.6], at: [0, 3.02, 0.28], rot: [0.35, 0, 0], color: C.teal }).box({ size: [4.1, 0.1, 0.6], at: [0, 3.02, -0.26], rot: [-0.35, 0, 0], color: C.deep });
      b.box({ size: [3.5, 1.98, 0.02], at: [0, 1.75, -0.06], color: C.plank }).picture({ patch: P.poster1, w: 1.0, at: [-0.9, 1.75, -0.08], rot: [0, PI, 0.05] }).picture({ patch: P.poster2, w: 1.0, at: [0.3, 1.72, -0.08], rot: [0, PI, -0.06] }).picture({ patch: P.poster3, w: 1.0, at: [1.05, 1.78, -0.075], rot: [0, PI, 0.08] }); put(b.done(), 6.6, 0, 37.2, -0.45, 1, { glow: 0.2 }); solid(6.6, 37.2, 1.8, 0.2, -0.45); put(G.near.can(C.pink, C.leaf, 0, 9), 8.4, 0, 38.2); put(G.stool(), 4.9, 0, 36.2); lamp(6, 2.9, 38.4, 4.5, 1, 0.7, 0.4);
    }

    // The stalls, shops and carts are ours: world-ours.js.
    const tones = [[C.red, C.cream], [C.teal, C.cream], [C.yellow, C.violet], [C.pink, C.cream], [C.cobalt, C.yellow], [C.orange, C.cream], [C.forest, C.yellow], [C.violet, C.pink]];
    const E = PI / 2;
    // ---- filling: what a working place leaves about --------------------------------------------------------------------
    const at = (g, x, z, yaw = 0, s = 1, r = 0, y = 0) => { put(g, x, y, z, yaw, s); if (r) round(x, z, r); };
    // Minibus rank: the posters in the shelter. The shelter and the buses are ours.
    { const k = kit.mesh(); k.picture({ patch: P.poster3, w: 0.75, at: [-1.3, 1.55, -1.383], rot: [0, 0, 0.05] }).picture({ patch: P.poster5, w: 0.75, at: [1.2, 1.5, -1.383], rot: [0, 0, -0.08] }).picture({ patch: P.poster4, w: 0.95, at: [-0.9, 1.5, -1.465], rot: [0, PI, 0.04] }).picture({ patch: P.poster1, w: 0.95, at: [0.5, 1.55, -1.465], rot: [0, PI, -0.05] }); put(k.done(), 17.6, 0, 34.2, 0.9, 1, { glow: 0.15 }); lamp(18, 2.3, 34.6, 5, 0.95, 0.75, 0.45); }
    at(G.stackTyres(5), 36.4, 31, 0, 1, 0.4); at(G.stackTyres(3), 37.2, 30.2, 0, 1, 0.4); at(G.stackTyres(4), 25.4, 41, 0, 1, 0.4);
    // The borehole yard, over the railway since 1 Jan 2027 (Glenn: dead space where it was). The jerrycans queue at the pump; the same random numbers as before, so that everything after them stays.
    round(YARD.x, YARD.z, 1.48); solid(YARD.x + 2.5, YARD.z - 0.5, 1.05, 0.32, 0.2); for (let i = 0; i < 9; i++) at(G.jerry([C.yellow, C.sky, C.yellow, C.red, C.white][i % 5]), YARD.x - 1.6 - i * 0.62 + rnd() * 0.1, YARD.z + 0.9 + i * 0.16, rnd() * 3, 1.1); { const b = kit.mesh(); for (const x of [-1, 1]) b.box({ size: [0.1, 3.1, 0.1], at: [x * 1.5, 1.55, 0], color: C.cobalt }); b.box({ size: [3.1, 0.92, 0.08], at: [0, 2.8, 0], color: C.ink }).picture({ patch: P.water, w: 2.95, at: [0, 2.8, 0.05] }).picture({ patch: P.water, w: 2.95, at: [0, 2.8, -0.05], rot: [0, PI, 0] }); put(b.done(), YARD.x - 1.6, 0, YARD.z - 3.4, -0.15); }
    { const k = kit.mesh(), H = 7; for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) k.tube({ path: [[x * 1.35, 0, z * 1.35], [x, H, z]], r: 0.1, sides: 6, color: C.rust }); for (const y of [2.2, 4.6]) for (const s of [-1, 1]) k.box({ size: [2.9, 0.1, 0.1], at: [0, y, s * 1.45], color: C.rust }).box({ size: [0.1, 0.1, 2.9], at: [s * 1.45, y, 0], color: C.rust }); for (const s of [-1, 1]) k.tube({ path: [[-1.6, 0.4, s * 1.6], [1.4, 4.6, s * 1.4]], r: 0.05, sides: 4, color: C.rust }).tube({ path: [[s * 1.6, 4.6, -1.4], [s * 1.35, 6.9, 1.3]], r: 0.05, sides: 4, color: C.rust }); k.cyl({ r: 2.05, h: 0.16, at: [0, H, 0], sides: 18, color: C.bark }).lathe({ points: [[1.8, 0], [1.8, 2.5]], at: [0, H + 0.1, 0], sides: 20, color: C.sky }).lathe({ points: [[1.81, 0.8], [1.81, 1.7]], at: [0, H + 0.1, 0], sides: 20, color: C.cream }).lathe({ points: [[1.95, 2.5], [1.0, 3.2], [0, 3.5]], at: [0, H + 0.1, 0], sides: 20, color: C.red }); for (let i = 0; i < 10; i++) { const a = TAU * i / 10; k.plate({ outline: [[-0.36, -0.36], [0.36, -0.36], [0, 0.36]], depth: 0.05, at: [Math.cos(a) * 1.83, H + 1.35, Math.sin(a) * 1.83], rot: [0, PI / 2 - a, 0], color: i % 2 ? C.cobalt : C.orange }); } k.tube({ path: [[1.9, 0, 0], [1.9, H, 0]], r: 0.03, sides: 4, color: C.steel }); put(k.done(), YARD.x - 6.6, 0, YARD.z - 3.6, 0.2); solid(YARD.x - 6.6, YARD.z - 3.6, 1.9, 1.9, 0.2); }
    // Trees, and what gathers under them.
    const grove = [[G.near.mango(7.4, "#3f9148", "#23603f", "#ffb52e", 1), -36, 27.5, 0.5], [G.near.mango(6.8, "#4c9b45", "#2a6a40", null, 2, true), 40.6, 13, 0.45], [G.near.mango(7, "#3a8a4e", "#1f5b42", "#e8632e", 3, true), -39.4, -6.6, 0.45], [G.near.acacia(7, "#7fae45", "#4a7a3a", 1), 33.2, -14, 0.4], [G.near.acacia(6.4, "#8fb84a", "#55803a", 2), -25.4, -34.8, 0.4], [G.near.mango(6.6, "#4c9b45", "#2a6a40", null, 5, true), 33.6, 19, 0.4], [G.near.palm(8, 5), -26.4, 24.6, 0.35], [G.near.palm(7.2, 7), 26.2, 21.4, 0.35], [G.near.palm(8.4, 8), 12.5, -40.4, 0.35], [G.near.palm(7.6, 9), -4.3, -45.2, 0.35], [G.near.acacia(5.6, "#7fae45", "#4a7a3a", 4), 20.4, 27.0, 0.35], [G.near.mango(6.4, "#5da447", "#2f6d43", "#ffc233", 6), -30.6, 14.4, 0.4], [G.near.palm(6.8, 11), 32.4, -30.6, 0.35], [G.near.acacia(6, "#8fb84a", "#55803a", 6), 41, -8, 0.4]];
    for (const [g, x, z, r] of grove) at(g, x, z, x, 1, r);
    for (let i = 0; i < 4; i++) { const a = TAU * i / 4; seats.push({ x: -36 + Math.cos(a) * 1.66, z: 27.5 + Math.sin(a) * 1.66, yaw: PI / 2 - a, h: 0.46 }); } round(-36, 27.5, 1.95); // the seat round the mango is ours
    // A pen for whoever brings goats. They and their breakfast are in world-ours.js.
    { const k = kit.mesh(), w = 5.4, d = 4, X = -39.2, Z = 19; for (let i = 0; i < 26; i++) { const u = i / 26 * 2 * (w + d); let x, z; if (u < w) { x = u - w / 2; z = d / 2; } else if (u < w + d) { x = w / 2; z = d / 2 - (u - w); } else if (u < 2 * w + d) { x = w / 2 - (u - w - d); z = -d / 2; } else { x = -w / 2; z = -d / 2 + (u - 2 * w - d); } if (i === 7) continue; k.tube({ path: [[x, 0, z], [x + (rnd() - 0.5) * 0.1, 0.95 + rnd() * 0.25, z]], r: 0.045, sides: 5, color: i % 3 ? C.wood : C.bark }); } for (const y of [0.4, 0.8]) for (const s of [-1, 1]) k.box({ size: [w, 0.07, 0.05], at: [0, y, s * d / 2], color: C.wood }).box({ size: [0.05, 0.07, d], at: [s * w / 2, y, 0], color: C.wood }); put(k.done(), X, 0, Z); solid(X, Z + d / 2, w / 2, 0.12); solid(X, Z - d / 2, w / 2, 0.12); solid(X - w / 2, Z, 0.12, d / 2); solid(X + w / 2, Z, 0.12, d / 2); }
    // Charcoal, crates, planters, gossip chairs. The washing is ours.
    const loose = [
      [G.near.buckets(C.pink, C.sky, C.yellow, C.lime), -8, 17.4], [G.sack("#e2c08a", null, C.red), -5.2, 21.4, 0.3], [G.sack("#e2c08a", null, C.cobalt), -5.4, 21.9, 0.3], [G.near.soda(C.red), 5.3, 25.4, 0, 0], [G.near.soda(C.cobalt), 5.3, 25.4, 0, 0, 0.42], [G.near.soda(C.yellow), 5.35, 25.9, 0], [G.basket(), 5.4, 21.6], [G.drum(C.orange), -11.2, 27.8, 0, 0.35], [G.drum(C.sky), -11.9, 28.2, 0, 0.35], [G.drum(C.cobalt, C.ink), 15.9, 33.4, 0, 0.35],
      [G.near.can(C.red, C.leaf, 0, 1), -13.3, 13.8], [G.near.can(C.teal, C.leaf, 1, 2), 13.4, 13.2], [G.near.can(C.yellow, C.leaf, 0, 3), -11.2, 11.6],
      [G.tyre(), 14.2, 30.4], [G.stackTyres(3), -34.6, -4.2, 0, 0.35], [G.drum(C.rust), 35.6, -5.4, 0, 0.35], [G.sack("#4a3f52", null, C.yellow), -23.4, -31.4, 0, 0.3], [G.sack("#4a3f52", null, C.red), -22.8, -31.2, 0, 0.3], [G.lying("#4a3f52", C.yellow), -23.1, -31.3, 0.2, 0, 0.65], [G.broom(C.lime), -10.4, 15.9], [G.broom(C.pink), 24.4, -3.9], 
      [G.near.ours("jerrycan"), 28.2, 6.6], [G.near.ours("jerrycan"), 28.6, 6.9, -0.5], [G.near.ours("jerrycan"), 28.3, 7.4, 0.9], [G.near.can(C.cobalt, C.leaf, 1, 4), 33.2, 3.6, 0, 0.25, 0, 1.3], [G.near.can(C.pink, C.leaf, 0, 5), -33.6, 3.4, 0, 0.25, 0, 1.2], [G.near.can(C.red, C.leaf, 1, 3), 7.3, -32.5], [G.near.can(C.yellow, C.leaf, 0, 3), -6.8, -32.6],
      [G.near.banana(2.6, 1), -29.4, 11.6, 0, 0.3], [G.near.banana(2.9, 2), -28.4, 10.8, 1, 0.3], [G.near.banana(2.5, 3), 33.7, -32, 0, 0.3], [G.near.banana(2.8, 4), 13.2, 41.4, 0, 0.3], [G.near.banana(2.4, 5), 14.6, 41, 1, 0.3], [G.near.banana(2.7, 6), -7.6, 43.4, 0, 0.3], [G.drum(C.yellow), 40.2, 1.6, 0, 0.35], [G.drum(C.sky, C.cream), 40.9, 2.2, 0, 0.35]
    ];
    for (const [g, x, z, yaw = 0, r = 0, y = 0, s = 1] of loose) at(g, x, z, yaw, s, r, y);
    // Boards: the Professor on one side, and since he ran away somebody else has used the other. The one by Ziada keeps him to the front: Ziada has it read out.
    const paper = (k, n, side) => k.picture({ patch: P[n] || SK.ours.poster(n), w: 0.98, at: [0, 1.06, 0.04 * side], rot: [0, side > 0 ? 0 : PI, 0] });
    for (const [x, z, yaw, name, behind] of [[-8.6, 29.5, 0.6, "poster1", "poster-sunday"], [15.6, 20.2, -0.7, "poster-football-board", "poster3"], [-25.4, 12.6, 1.2, "poster-football-print", "poster2"], [31.8, 5.2, -1.2, "poster-bao", "poster5"], [10.2, -20.4, -0.5, "poster2", "poster-ziada"], [-9.8, -18.6, 0.5, "poster-bus", "poster4"]]) { const k = kit.mesh(); k.box({ size: [1.1, 1.62, 0.07], at: [0, 1.05, 0], color: C.wood }); paper(k, name, 1); paper(k, behind, -1); for (const s of [-0.5, 0.5]) k.box({ size: [0.08, 1.9, 0.08], at: [s, 0.95, 0], color: C.bark }); put(k.done(), x, 0, z, yaw); solid(x, z, 0.55, 0.12, yaw); }
    for (let i = 0; i < 110; i++) { const a = rnd() * TAU, r = 14 + rnd() * 30, x = Math.cos(a) * r, z = Math.sin(a) * r; if (level(x, z) || LANES.some(l => apart(l, a) < 1.8 / r)) continue; const s = 0.8 + rnd() * 0.7; if (SK.road.off(x, z) > 0.3) put(G.near.grass(i % 2, i % 5), x, 0, z, a, s); }
    const pebble = G.rock(); for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = 10 + rnd() * 34, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!level(x, z)) put(pebble, x, 0, z, a, 0.4 + rnd() * 0.9); }

    // ---- the town that holds it in ------------------------------------------------------------------------------------
    {
      const walls = ["#e8a05a", "#f0c987", "#5fb0a8", "#e07a5a", "#8a6bb0", "#f2dcb4", "#6aa3c8", "#d9688a", "#c9b04a", "#7fb58a"], bands = [C.brick, C.deep, C.violet, C.cobalt, C.forest, "#8c1f4a"], trims = [C.cream, C.yellow, "#5e2f3f", C.white], doors = [C.teal, C.red, C.cobalt, C.violet, C.forest, C.orange];
      const signs = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"]; let sn = 0, seed = 1;
      const row = (n0, n1, place, special) => { let u = n0; while (u < n1 - 3) { const sp = special && special(u), left = n1 - u, wide = sp?.w || 5 + rnd() * 3.2, w = sp || left > wide + 3.2 ? wide : left > 8.8 ? left / 2 : left, two = rnd() < 0.42, h = sp?.h || (two ? 5.8 + rnd() * 1.2 : 3.5 + rnd() * 0.7); seed++;
        const roof = ["flat", "tin", "flat", "step", "flat"][Math.floor(rnd() * 5)], o = { w, h, d: 5, a: walls[(seed * 7) % 10], b: bands[(seed * 5) % 6], c: trims[seed % 4], door: doors[(seed * 3) % 6], seed, roof, tank: rnd() < 0.4, dish: rnd() < 0.5, solar: rnd() < 0.3, wash: rnd() < 0.45, balcony: rnd() < 0.7, ac: rnd() < 0.4, shop: rnd() < 0.6, sign: rnd() < 0.72 ? signs[sn++ % 10] : null, awning: rnd() < 0.45 ? tones[seed % 8] : null, poster: rnd() < 0.55, ...sp };
        const [x, z, yaw] = place(u + w / 2); put(G.house(o), x, 0, z, yaw, 1, { glow: 0.2 }, `town${Math.floor((x + 60) / 24)},${Math.floor((z + 60) / 24)}`); if (rnd() < 0.3) (SK.ours.inFlats(x - Math.sin(yaw) * 7, z - Math.cos(yaw) * 7, 5.5) ? () => {} : put)(rnd() < 0.5 ? G.acacia(8, "#7fae45", "#4a7a3a", 1 + seed % 4) : G.palm(9, 1 + seed % 6), x - Math.sin(yaw) * 7, 0, z - Math.cos(yaw) * 7, 0, 1, null, `town${Math.floor((x + 60) / 24)},${Math.floor((z + 60) / 24)}`); rnd(); u += w + 0.05; } };
      // The north and south sides are all ours. The road to the town leaves in the north-east.
      // The south side is all ours. A corner cut off (js/world-ours.js) takes the place of the drawn houses in the south.
      // A row fills its stretch exactly, so that no house reaches into ours. The two painted walls have a stretch of their own.
      const west = u => [-46.2, u, E], east = u => [46.2, u, -E];
      row(2, 10.4, west, () => ({ w: 8.4, h: 5.6, mural: "muralSun", sign: null, awning: null, balcony: false, poster: false, shop: false, roof: "flat", wash: true }));
      row(-3, 5.4, east, () => ({ w: 8.4, h: 5.6, mural: "muralHands", sign: null, awning: null, balcony: false, poster: false, shop: false, roof: "flat", tank: true }));
      // Behind the gate the wall drops, so the hills look in. It runs into the red gate's post on one side and the mosque's tower on the other: no gap to squeeze through.
      const k = kit.mesh(); k.box({ size: [18.21, 1.5, 0.4], at: [-0.345, 0.75, 47], color: "#d98a5a" }).box({ size: [18.29, 0.16, 0.6], at: [-0.305, 1.56, 47], color: C.cream }); for (let i = -1; i < 21; i++) k.plate({ outline: [[-0.36, 0.3], [0.36, 0.3], [0, 1.2]], depth: 0.04, at: [-7.6 + i * 0.8, 0, 46.79], rot: [0, PI, 0], color: [C.teal, C.yellow, C.plum, C.cream][(i + 4) % 4] }); put(k.done(), 0, 0, 0, 0, 1, null, "gate");
    }

    // ---- the horizon --------------------------------------------------------------------------------------------------
    {
      // A few near roofs, plain blocks cut from flat colour and kept low with gaps between, so the country behind them shows (world-land.js).
      // They stand on a circle and the town is square: nearer than 57 m either way, one would stand in a corner of the town.
      const near = [], cols = ["#d9925a", "#c9704f", "#6aa39c", "#a987b0", "#e0b878", "#c98a70", "#8fa8b8"], tins = ["#a8623a", "#8c9fab", "#b5522f", "#7a5a86"];
      const block = kit.mesh().box({ size: [1, 1, 1], at: [0, 0.5, 0], color: "#ffffff" }).done(), lid = kit.mesh().box({ size: [1.12, 0.12, 1.12], at: [0, 1.0, 0], color: "#ffffff" }).done(), gable = kit.mesh().plate({ outline: [[-0.56, 0], [0.56, 0], [0, 0.42]], depth: 1.1, at: [0, 1, 0], color: "#ffffff" }).done(), pane = kit.mesh().box({ size: [0.14, 0.2, 1.02], at: [0, 0.62, 0], color: "#ffcf6b", glow: 2 }).done();
      { const ringN = 0, n = 46; for (let i = 0; i < n; i++) { const a = TAU * (i + rnd() * 0.5) / n, r = 63 + ringN * 13 + rnd() * 5; if (Math.abs(apart(a, PI / 2)) < 0.24 || Math.sin(i * 1.9) > 0.1 || Math.abs(apart(a, -1.12)) < 0.2) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r, w = 5 + rnd() * 5, h = 3.6 + rnd() * 2.2, d = 6, yaw = -a - PI / 2 + (rnd() - 0.5) * 0.3, key = "far" + Math.floor(a / TAU * 6), lay = Math.max(Math.abs(x), Math.abs(z)) < 57 || SK.ours.flats(x, z) || SK.rail.near(x, z, 6) ? () => {} : put; const p = (g, sc, t, y = 0) => lay(g, x, y, z, yaw, sc, { tint: t }, key);
        p(block, [w, h, d], cols[i % 7]); rnd() < 0.5 ? p(gable, [w, h, d].map((v, q) => q === 1 ? h : v), tins[i % 4]) : p(lid, [w, h, d], tins[(i + 1) % 4]); if (rnd() < 0.7) p(pane, [w, h, d], null); if (rnd() < 0.3) { lay(G.tank("#2a2f45", 1, 1.6), x, h + 1.4, z, 0, 1, null, key); p(block, [0.3, 1.5, 0.3], C.rust, h); } if (rnd() < 0.25) lay(rnd() < 0.5 ? G.palm(10, 1 + i % 4) : G.acacia(9, "#7fae45", "#4a7a3a", 1 + i % 3), Math.cos(a + 0.05) * (r - 5), 0, Math.sin(a + 0.05) * (r - 5), a, 1.1, null, key); } }
      const mast = kit.mesh(); for (const [x, z] of [[-1, -1], [1, -1], [0, 1]]) mast.tube({ path: [[x * 1.6, 0, z * 1.6], [x * 0.15, 30, z * 0.15]], r: 0.16, sides: 4, color: C.red }); for (let i = 1; i < 10; i++) { const k = 1.6 * (1 - i / 10); mast.box({ size: [k * 2.1, 0.22, k * 2.1], at: [0, i * 3, 0], color: i % 2 ? C.white : C.red }); } mast.ball({ r: 0.5, at: [0, 30.4, 0], sides: 7, rings: 4, color: "#ff4a3a", glow: 2 }); put(mast.done(), 91, 0, -19, 0, 1, null, "far5");
      SK.land.build({ root, put, P, lamp });
    }

    // ---- strings of bulbs, poles, wires -------------------------------------------------------------------------------
    const bulbShape = kit.mesh().lathe({ points: [[0.045, 0], [0.045, -0.07]], sides: 6, color: C.ink }).lathe({ points: [[0.035, -0.07], [0.11, -0.17], [0.095, -0.27], [0, -0.33]].reverse(), sides: 7, color: "#ffffff" }).done(), BULB = ["#ffd35c", "#fff0c8", "#ff9a5c", "#7fe0d6", "#ffd35c", "#ff8fb0"].map(hex), bulbs = node();
    add(root, bulbs);
    const wire = (a, b, sag, r = 0.016, c = C.ink) => { const n = 10; put(kit.mesh().tube({ path: Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * sag * u * (1 - u), lerp(a[2], b[2], u)]; }), r, sides: 3, color: c }).done(), 0, 0, 0, 0, 1, null, `wire${Math.floor((a[0] + b[0] + 100) / 70)}${Math.floor((a[2] + b[2] + 100) / 70)}`); };
    const string = (a, b, sag = 0.9) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(4, Math.round(l / 1.15)), s = { on: 0, set: false, list: [], x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, group: node({ fixed: true }) }; strings.push(s); add(bulbs, s.group); wire(a, b, sag); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, nd = node({ geometry: bulbShape, position: vec(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * sag * u * (1 - u), lerp(a[2], b[2], u)), scale: vec(0.8, 0.8, 0.8), tint: BULB[(i + strings.length) % 6], fixed: true, castShadow: false }); s.list.push(nd); add(s.group, nd); } if (l > 5) lamp((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag - 0.4, (a[2] + b[2]) / 2, 7.5, 0.95, 0.60, 0.30, false, s); };
    const pole = (x, z, h = 5) => { put(G.pole(h, "#17807a"), x, 0, z); round(x, z, 0.24); return [x, h - 0.05, z]; };
    {
      const plaza = [24, 63, 117, 160, 197, 247, 293, 338].map(d => { const a = d * PI / 180; return pole(Math.cos(a) * 13.2, Math.sin(a) * 13.2, 5.4); });
      plaza.forEach((p, i) => { const a = Math.atan2(p[2], p[0]); string([Math.cos(a) * 2.0, 7.1, Math.sin(a) * 2.0], p, 1.0); const q = plaza[(i + 1) % 8]; string(p, q, 1.0); });
      const L = [38.5, 32, 25.4, 18].map(z => pole(-4.1, z, 5.2)), R = [38.5, 32, 25.4, 18].map(z => pole(4.1, z, 5.2));
      string([-3.2, 6.6, 43.6], L[0], 0.5); string([3.2, 6.6, 43.6], R[0], 0.5); for (let i = 0; i < 4; i++) { string(L[i], R[i], 0.65); if (i < 3) string(L[i], R[i + 1], 0.9); } string(L[3], plaza[2], 0.6); string(R[3], plaza[1], 0.6);
      const by = (id, x, y, z) => { const q = SPOTS[id], c = Math.cos(q.yaw), e = Math.sin(q.yaw); return [q.x + x * c + z * e, y, q.z - x * e + z * c]; };
      string(plaza[3], by("njeri", -3.6, 3.7, -2.4), 0.8); string(plaza[0], by("vusi", 2.6, 3.25, -2.75), 0.8); string(plaza[4], by("adjoa", 0, 5.4, -1.4), 0.8); string(plaza[7], by("sunday", -1.68, 5.1, -2.1), 0.9); string(plaza[5], by("graca", 3.76, 5.6, -0.6), 0.8); string(plaza[6], by("mulenga", -3.9, 3.7, -2.3), 0.8); string(plaza[5], [-4.2, 6.6, -33.2], 1.4); string(plaza[6], [4.2, 6.6, -33.2], 1.4);
      const T1 = [-31.9, 6.9, -12.9], T2 = [-31.9, 6.9, -28.1]; for (const [x, , z] of [T1, T2]) put(G.pole(4.6), x, TERRACE.h, z); string(T1, T2, 0.7); string(T1, [-39.4, 6.6, -16.8], 0.6); string(T2, [-39.4, 6.6, -23.2], 0.6);
      for (const [i, y] of [[1, 4.9], [3, 4.9]]) put(G.flagLine(8.2, 0.5, [C.yellow, C.red, C.teal, C.cream, C.pink, C.cobalt], 0.42), L[i][0], y, L[i][2], 0, 1, null, "wire");
      // Over the lane at the station, from the shops' backs to posts by the line.
      const S = [-24, -15.2, -6.4].map(x => pole(x, -57.5, 5.2)), B = [[-19.8, 4.3, -46.75], [-11.2, 4.3, -47.3]]; string(S[0], B[0], 0.7); string(B[0], S[1], 0.7); string(S[1], B[1], 0.7); string(B[1], S[2], 0.7);
      const far = [pole(26, 26, 5.4), pole(36.4, 34.0, 5.4), pole(16.6, 39.6, 5.4), pole(-29, 30, 5), pole(-20, 37.4, 5), pole(33.8, 12.6, 5.2), pole(35.4, -3.4, 5.2), pole(31.4, -15.9, 5.2)]; string(far[0], far[1], 1); string(far[1], far[2], 1); string(far[2], far[0], 1); string(far[3], far[4], 1); string(far[3], [-35.6, 4.6, 26.6], 0.4); string(far[5], far[6], 1.2); string(far[6], far[7], 1.4);
      // The grid, such as it is.
      const U = [[-42.6, 37.55], [-42.8, 12], [-42.6, -6.1], [-21.35, -41.6], [21.9, -41.3], [43, -32.55], [43, -8.9], [42.8, 23.95], [44.1, 43.0], [14.75, 44.4], [-16.25, 44.4]].map(([x, z], i) => { put(G.utility(8.4), x, 0, z, i > 2 && i < 5 || i > 8 ? E : 0); round(x, z, 0.25); return [x, 8.1, z]; });
      for (let i = 0; i < U.length; i++) { if (i === 9) continue; const a = U[i], b = U[(i + 1) % U.length]; wire(a, b, 1.1, 0.02); wire([a[0], a[1] - 0.65, a[2]], [b[0], b[1] - 0.65, b[2]], 1.4, 0.02); }
      for (const [i, x, y, z] of [[1, -31, 4.6, -4], [3, -22, 3.6, -25], [4, 22.6, 3.95, -24.6], [7, 32, 6.2, -1], [10, -17.3, 3.5, 34.2], [8, 36.4, 5.3, 34.0]]) wire(U[i], [x, y, z], 0.8, 0.014);
    }

    SK.ours.build({ put, solid, lamp, root, smoke: (x, y, z, size) => smokes.push({ x, y, z, size }) });
    SK.road.build({ root, G }); SK.rail.build({ put, lamp }); SK.train.build({ put, lamp, solid, root, smokes, G, kit });
    SK.station.build({ put, solid, wall, lamp, root, P, kit, G });
    const evening = SK.evening.build({ root, G }); solids.push(...evening.solids); // in nobody's way until it stands
    // Bake.
    // The town and the wires cast nothing: a low sun has to reach the market floor.
    for (const [key, items] of chunks) add(root, node({ geometry: G.merge(items), fixed: true, castShadow: !/^(town|far|wire)/.test(key) }));

    // ---- things that move ----------------------------------------------------------------------------------------------
    const puffShape = kit.mesh().ball({ r: 0.40, squash: 0.8, sides: 14, rings: 8, color: "#fff6e6", glow: 0.3 }).ball({ r: 0.31, at: [0.34, 0.02, 0.08], sides: 12, rings: 7, color: "#fff6e6", glow: 0.3, ink: false }).ball({ r: 0.29, at: [-0.33, 0.06, -0.06], sides: 12, rings: 7, color: "#fff6e6", glow: 0.3, ink: false }).ball({ r: 0.24, at: [0.05, 0.27, 0.05], sides: 12, rings: 7, color: "#fff6e6", glow: 0.3, ink: false }).done(), puffs = [];
    for (const s of smokes) for (let i = 0; i < 4; i++) { const n = node({ geometry: puffShape, castShadow: false }); puffs.push({ n, s, at: i / 4, turn: i * 2.4 }); add(root, n); }
    const birdBody = kit.mesh().ball({ r: 0.16, squash: 0.7, scale: [1, 1, 2.4], sides: 7, rings: 4, color: "#4a3350" }).done(), birdWing = (() => { const g = G.raw(), c = hex("#5a3f60"), d = hex("#ffe9c8"); for (const s of [1, -1]) { const a = g.v(0, 0, 0.26, 0, s, 0, c, 3), b = g.v(1.1, 0, 0.1, 0, s, 0, c, 3), e = g.v(1.5, 0, -0.18, 0, s, 0, d, 3), f = g.v(0, 0, -0.26, 0, s, 0, c, 3); s > 0 ? g.quad(a, b, e, f) : g.quad(a, f, e, b); } return g.done(); })(), birds = [];
    for (let i = 0; i < 6; i++) { const b = node({ geometry: birdBody, castShadow: false }), l = node({ geometry: birdWing, castShadow: false }), r = node({ geometry: birdWing, rotation: vec(0, PI, 0), castShadow: false }); add(b, l, r); add(root, b); birds.push({ b, l, r, a: i * 0.5, rad: i < 4 ? 15 + i * 2.2 : 34 + i * 3, h: i < 4 ? 19 + i : 24 + i, v: i < 4 ? 0.19 : -0.12, cx: i < 4 ? 0 : 22, cz: i < 4 ? 0 : -18 }); }
    const leafShape = (() => { const g = G.raw(), a = hex("#e9b84a"), b = hex("#cf8a2f"); for (const s of [1, -1]) { const p = [g.v(0, 0, 0.13, 0, s, 0, a, 5), g.v(0.05, 0.02, 0, 0, s, 0, a, 5), g.v(0, 0, -0.13, 0, s, 0, b, 5), g.v(-0.05, 0.02, 0, 0, s, 0, b, 5)]; s > 0 ? g.quad(...p) : g.quad(p[0], p[3], p[2], p[1]); } return g.done(); })(), leaves = [];
    for (let i = 0; i < 18; i++) { const n = node({ geometry: leafShape, castShadow: false }); leaves.push({ n, a: rnd() * TAU, r: 3 + rnd() * 10, at: rnd(), v: 0.05 + rnd() * 0.04 }); add(root, n); }

    // ---- standing room -------------------------------------------------------------------------------------------------
    // A grid of 4 m cells; each solid is listed wherever a body up to REACH wide could touch it.
    const CELL = 4, W = 31, REACH = 1.0, grid = Array.from({ length: W * W }, () => []), cellOf = v => clamp(Math.floor((v + 66) / CELL), 0, W - 1);
    for (const s of solids) { const e = s.r || Math.hypot(s.hw, s.hd), i0 = cellOf(s.x - e - REACH), i1 = cellOf(s.x + e + REACH), j0 = cellOf(s.z - e - REACH), j1 = cellOf(s.z + e + REACH); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) grid[j * W + i].push(s); }
    const HOME = [BOUND.x0, BOUND.x1, BOUND.z0, BOUND.z1], held = { x: 0, z: 0 };   // outside the north wall the station says where one may be
    const resolve = (x, z, r, out) => {
      for (let pass = 0; pass < 5; pass++) {
        let moved = false;
        if (z < -40) { HOME[0] = BOUND.x0; SK.station.hold(x, z, r, HOME, held); x = held.x; z = held.z; }
        else { x = clamp(x, (z > TERRACE.z0 && z < TERRACE.z1 ? -45.6 : BOUND.x0) + r, BOUND.x1 - r); z = clamp(z, BOUND.z0 + r, BOUND.z1 - r); }
        const list = grid[cellOf(z) * W + cellOf(x)];
        for (let i = 0; i < list.length; i++) {
          const s = list[i], dx = x - s.x, dz = z - s.z; if (s.off) continue;
          if (s.r) { const d = Math.hypot(dx, dz), m = s.r + r; if (d < m - 1e-5) { const k = d > 1e-4 ? m / d : 0; x = k ? s.x + dx * k : s.x + m; z = k ? s.z + dz * k : s.z; moved = true; } continue; }
          const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c, qx = clamp(lx, -s.hw, s.hw), qz = clamp(lz, -s.hd, s.hd);
          let ex = lx - qx, ez = lz - qz; const d = Math.hypot(ex, ez);
          if (d >= r - 1e-5) continue;
          if (d > 1e-5) { ex = qx + ex / d * r; ez = qz + ez / d * r; }
          else if (s.hw - Math.abs(lx) < s.hd - Math.abs(lz)) { ex = (lx < 0 ? -1 : 1) * (s.hw + r); ez = lz; } else { ex = lx; ez = (lz < 0 ? -1 : 1) * (s.hd + r); }
          x = s.x + ex * s.c + ez * s.s; z = s.z - ex * s.s + ez * s.c; moved = true;
        }
        if (!moved) break;
      }
      out.x = x; out.z = z;
      return out;
    };

    // ---- every frame -----------------------------------------------------------------------------------------------------
    let time = 0, night = -1;
    // The haze starts inside the walls, so each row of stalls steps back a tone. Push it out for a view from the air.
    const haze = { near: 26, far: 138 };
    const pick = new Array(LIGHTS).fill(null);
    const gap = new Float64Array(LIGHTS);
    const light = env => {
      const px = env.shadowX, pz = env.shadowZ; let n = 0;
      for (let i = 0; i < lamps.length; i++) {
        const l = lamps[i];
        if (l.string && l.string.on < 0.02 || l.stall && l.stall.t < 0.02) continue;
        const dx = l.x - px, dz = l.z - pz, d = Math.max(0, Math.sqrt(dx * dx + dz * dz) - l.reach * 0.35 - l.bias);
        if (n === LIGHTS && d >= gap[n - 1]) continue;
        let j = n < LIGHTS ? n++ : LIGHTS - 1;
        while (j > 0 && gap[j - 1] > d) { pick[j] = pick[j - 1]; gap[j] = gap[j - 1]; j--; }
        pick[j] = l; gap[j] = d;
      }
      // The last few fade by distance, so a lamp never blinks as another takes its place.
      const edge = n === LIGHTS ? gap[n - 1] : 1e9, L = env.lights;
      for (let i = 0; i < n; i++) {
        const l = pick[i], o = i * 8; let k = n === LIGHTS ? 1 - smooth(edge * 0.8, edge, gap[i]) : 1;
        if (l.fire) k *= 0.92 + 0.10 * Math.sin(time * 9 + l.seed) + 0.06 * Math.sin(time * 23 + l.seed * 3);
        if (l.string) k *= l.string.on; let r = l.r, g = l.g, b = l.b;
        if (l.stall) { k *= smooth(0.15, 0.5, l.stall.t); r = 1.15; g = 0.74; b = 0.3; }
        L[o] = l.x; L[o + 1] = l.y; L[o + 2] = l.z; L[o + 3] = l.reach; L[o + 4] = r * k; L[o + 5] = g * k; L[o + 6] = b * k; L[o + 7] = 0;
      }
      env.lightCount = n;
    };
    const pop = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
    const takerIds = Object.keys(takers);
    const update = (dt, env) => {
      time += dt;
      env.fogNear = haze.near; env.fogFar = haze.far;
      const k = night < 0 ? smooth(0.2, 0.8, env.lamp) : night, n = strings.length;
      for (let i = 0; i < n; i++) { const s = strings[i], want = clamp(k * (n + 5) - (i * 7 % n), 0, 5) / 5; s.group.visible = !SK.math.PHONE || s.on > 0.05 || Math.abs(s.x - env.shadowX) + Math.abs(s.z - env.shadowZ) < 38; // on a phone, unlit and far off, a bulb is only a blot of ink
        if (Math.abs(want - s.on) < 1e-3 && s.set) continue; s.on += (want - s.on) * (s.set ? damp(6, dt) : 1); s.set = true; for (let j = 0; j < s.list.length; j++) s.list[j].glow = s.on; }
      for (let i = 0; i < puffs.length; i++) { const p = puffs[i], t = (p.at + time * 0.16) % 1, s = !p.s.moves ? p.s : t < p.t || !p.born ? p.born = { ...p.s } : p.born, a = (p.t = t, s.size) * (t < 0.2 ? smooth(0, 0.2, t) * 0.62 : 0.62 + t * 0.95) * (1 - smooth(0.62, 1, t)); p.n.visible = a > 0.02; p.n.position.x = s.x + Math.sin(p.turn + t * 5) * 0.16 * t + t * t * 1.5 * env.wind; p.n.position.y = s.y + t * 3.6 * s.size; p.n.position.z = s.z + Math.cos(p.turn + t * 4) * 0.2 * t + t * t * 0.5; p.n.scale.x = p.n.scale.y = p.n.scale.z = a * 0.8; p.n.rotation.y = p.turn + t * 1.5; }
      for (let i = 0; i < portal.length; i++) portal[i].n.rotation.z = time * portal[i].rate;
      for (let i = 0; i < birds.length; i++) { const b = birds[i]; b.a += b.v * dt; const f = Math.sin(time * 5 + i * 2), flap = (Math.sin(time * 0.4 + i) > 0.2 ? f * 0.5 : 0.12); b.b.position.x = b.cx + Math.cos(b.a) * b.rad; b.b.position.z = b.cz + Math.sin(b.a) * b.rad; b.b.position.y = b.h + Math.sin(time * 0.3 + i) * 1.2; b.b.rotation.y = -b.a + (b.v < 0 ? PI : 0); b.b.rotation.z = b.v * -1.2; b.l.rotation.z = flap; b.r.rotation.z = flap; }
      for (let i = 0; i < leaves.length; i++) { const l = leaves[i], t = (l.at + time * l.v) % 1, a = l.a + t * 1.2; l.n.position.x = Math.cos(a) * l.r + Math.sin(time * 1.3 + i) * 0.4; l.n.position.z = Math.sin(a) * l.r + Math.cos(time * 1.1 + i) * 0.3; l.n.position.y = 0.05 + (1 - t) * 8; l.n.rotation.x = Math.sin(time * 2 + i) * 0.9; l.n.rotation.y = time + i; }
      for (let i = 0; i < takerIds.length; i++) { const s = takers[takerIds[i]]; if (!s.lit && !s.t) continue; s.t = clamp(s.t + (s.lit ? dt / 2.4 : -dt / 0.8)); const t = s.t, c = pop((t - 0.5) * 2.4);
        for (let j = 0; j < s.stickers.length; j++) { const p = s.stickers[j], u = clamp((t - j * 0.22) * 7), k = p.size * (1.7 - 0.7 * u); p.n.visible = u > 0; p.n.scale.x = p.n.scale.y = p.n.scale.z = k; p.n.position.z = p.z + (1 - u) * 0.5; p.n.rotation.z = p.turn + (1 - u) * 0.6; } // slapped on, one after another
        s.sats.visible = t > 0.5; s.sats.scale.x = s.sats.scale.y = s.sats.scale.z = Math.max(0.01, c); s.sats.rotation.x = Math.sin(time * 4) * 0.35 * (1 - t); }
      SK.ours.update(time, k); SK.train.update(dt, env.botX, env.botZ);
      light(env);
    };

    // The loops people walk, resampled and nudged clear of whatever has been put down beside them.
    const clear = loop => { const out = [], o = { x: 0, z: 0 }; loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9)); for (let k = 0; k < n; k++) { resolve(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), 0.75, o); const p = out[out.length - 1]; if (!p || Math.hypot(p[0] - o.x, p[1] - o.z) > 0.5) out.push([o.x, o.z]); } }); return out; };

    Object.assign(SK.station.land, { resolve, groundAt }); SK.station.settle(root);
    return {
      root, groundAt, resolve, update, stalls, seats, haze, spawn: { x: 0, z: 37, yaw: PI },
      places: [
        { name: "The station", x: 3, z: -54, r: 16 }, { name: "The gate", x: 0, z: 42, r: 6 }, { name: "Information", x: 34, z: -23.6, r: 6 }, { name: "The avenue", x: 0, z: 25, r: 6 }, { name: "The baobab", x: 0, z: 0, r: 12 }, { name: "Fundi Ziada, mender", x: -13, z: 33, r: 7 }, { name: "Njeri Greens", x: -20, z: 17, r: 7 }, { name: "Vusi's spaza", x: 20, z: 17, r: 7 }, { name: "Adjoa's chop bar", x: -29, z: -2, r: 8 }, { name: "Sunday Best, barbers", x: 29, z: -2, r: 8 }, { name: "Capulanas da Graça", x: -20, z: -22, r: 7 }, { name: "The radio and phone hospital", x: 20, z: -22, r: 7 }, { name: "The coffee terrace", x: -37, z: -20, r: 9 }, { name: "The stage", x: 0, z: -34, r: 8 }, { name: "The stage", x: 0, z: -40, r: 7 }, { name: "The night cinema", x: 12, z: -32, r: 7 }, { name: "The minibus rank", x: 27, z: 34, r: 9 }, { name: "The borehole", x: 44, z: -66.5, r: 8 }
      ],
      walkways: [
        [[0, 36], [0.8, 26], [1, 15], [6.6, 9.4], [9.8, 2], [9.4, -5], [4, -10.4], [-4, -10.4], [-9.4, -5], [-9.8, 2], [-6.6, 9.4], [-1, 15], [-0.8, 26]],
        [[10.3, 0], [7.4, 7.6], [0, 10.6], [-7.4, 7.6], [-10.3, 0], [-7.4, -7.6], [0, -10.6], [7.4, -7.6]],
        [[-2, 34], [-10, 26.6], [-15.6, 18.6], [-15.8, 14.8], [-9.4, 8.6], [-2.4, 11.4], [-1.6, 24]],
        [[2, 34], [10, 27.6], [15.6, 18.6], [15.8, 14.8], [9.4, 8.6], [2.4, 11.4], [1.6, 24]],
        [[-10.4, -1], [-24.4, -1.4], [-25.2, -4.6], [-27.6, -12.4], [-22, -15.4], [-14, -13.2], [-9.4, -7]],
        [[10.4, -1], [22.6, -2], [24.6, -8.6], [27.4, -12.4], [28.4, -16.6], [17.6, -17.4], [11, -11]],
        [[-1.8, -12], [-2, -29], [-7, -30.6], [-16.4, -18.4], [-9.4, -9.6]], [[1.8, -12], [2, -28.4], [8, -26.6], [16.4, -18.4], [9.4, -9.6]],
        [[-20, 32.4], [-28.4, 27.8], [-34.6, 21.4], [-35.4, 10.8], [-34.8, 0.6], [-32.4, 9], [-27.4, 18.8], [-22.4, 27.4]],
        [[20, 32], [26.4, 31.4], [33.4, 23.4], [37, 13.4], [37.6, 1], [35.6, 8.4], [29.4, 17.8], [23, 26]]
      ].map(clear).map(clear),
      setTaking(id, lit, instant) { const s = takers[id]; if (!s) return; s.lit = !!lit; if (instant) s.t = lit ? 1 : 0; if (!lit && instant) { s.sats.visible = false; for (const p of s.stickers) p.n.visible = false; } },
      setNight(k) { night = clamp(k); },
      setGoodwill(on) { goodwill.visible = on; },
      setEvening: evening.show, evening: evening.moves,
      counts: { lamps: lamps.length, solids: solids.length, bulbs: strings.reduce((n, s) => n + s.list.length, 0), chunks: chunks.size }
    };
  };
  SK.world = { create };
})();
