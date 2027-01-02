// The market's own trees, the ones people stand under: mango, banana, palm and acacia, drawn closer than those in the country round it
// (world-props.js keeps the plain ones for the hills). Each stands on y = 0. Load after world-props.js.
(() => {
  "use strict";
  const SK = window.SK, { hex, TAU, random, lerp, clamp } = SK.math, G = SK.marketProps, { raw, sheet, bit } = G, PI = Math.PI, M = () => SK.kit.mesh();
  const shade = (c, k) => hex(c).map(v => v * k), once = (f, kept = new Map()) => (...a) => { const key = a.join("|"); if (!kept.has(key)) kept.set(key, f(...a)); return kept.get(key); };

  // A trunk: its middle line `at(v)`, its thickness `r(v)`, and `toes` roots that run out at the foot. `f(u, v, out)` is its skin.
  const trunk = ({ at, r, toes = 5, spread = 0.9, turn = 0.4, ridge = 0.05 }) => (u, v, out = 0) => {
    const a = u * TAU, foot = Math.pow(1 - v, 9), toe = Math.pow(Math.abs(Math.cos((a + turn) * toes / 2)), 2.2), p = at(v), R = r(v) * (1 + foot * spread * toe + ridge * Math.sin(a * 3 + v * 5)) + out;
    return [p[0] + Math.cos(a) * R, p[1], p[2] + Math.sin(a) * R];
  };
  // What is painted or split on that skin: a long thin lens at (u, v), du round and dv up.
  const split = (k, f, u, v, du, dv, color, lean = 0) => k.add(sheet({ nu: 1, nv: 4, both: false, flip: true, color, f: (a, b) => f(u + lean * (b - 0.5) + (a - 0.5) * du * Math.sin(PI * (0.03 + b * 0.94)), v + dv * b, 0.009) }));
  const bark = (k, f, rnd, n, color, v0 = 0.05, v1 = 0.9, du = 0.016) => { for (let i = 0; i < n; i++) split(k, f, (i * 0.382 + rnd() * 0.1) % 1, lerp(v0, v1, rnd()), du * (0.6 + rnd() * 0.8), 0.09 + rnd() * 0.15, color, (rnd() - 0.5) * 0.05); };
  const skin = (k, f, color, nu = 12, nv = 8, v0 = null, v1 = null) => k.add(sheet({ nu, nv, both: false, flip: true, color, f: (u, v) => f(u, lerp(v0 ? v0(u) : 0, v1 ? v1(u) : 1, v)) }));

  // One leaf: `len` long along a line that leaves at the slope `up` and ends at `down`, `w` half as wide. `torn`: how much the wind has had of it.
  const line = (x, y, z, a, len, up, down, n) => { const P = [[x, y, z]]; let q = 0, h = y; for (let i = 0; i < n; i++) { const e = lerp(up, down, Math.pow((i + 0.5) / n, 1.15)), l = len / n; q += Math.cos(e) * l; h += Math.sin(e) * l; P.push([x + Math.cos(a) * q, h, z + Math.sin(a) * q]); } return P; };
  const along = (P, t) => { const s = clamp(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), k = s - i; return [0, 1, 2].map(j => lerp(P[i][j], P[i + 1][j], k)); };
  const blade = (k, rnd, { x, y, z, a, len, up, down, w, color, rib = "#c9d67a", torn = 1, from = 0.14, sway = 0.25, fold = 0.35 }) => {
    const P = line(x, y, z, a, len, up, down, 7), g = raw(), n = 9, sx = -Math.sin(a), sz = Math.cos(a), wide = t => w * Math.min(1, 0.10 + t * 4) * Math.pow(Math.max(0, 1 - Math.pow(t, 3.2)), 0.6);
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, rip = torn && rnd() < 0.5 * torn && i && i < n - 1, hang = rip ? rnd() * 0.5 : 0, c = shade(color, (side > 0 ? 1 : 0.84) * (rip ? 0.95 : 1)), T = t => from + (1 - from) * t;
      const edge = (t, slip) => { const p = along(P, T(clamp(t + slip))), W = wide(t); return [p[0] + sx * W * side, p[1] - W * (fold + hang), p[2] + sz * W * side]; };
      const A = along(P, T(t0)), B = along(P, T(t1)), D = edge(t0, rip ? 0.045 : 0.02), E = edge(t1, rip ? 0.0 : 0.02), ink = side > 0 ? 1 : 2;
      for (const s of [1, -1]) { const v = (p, t) => g.v(p[0], p[1], p[2], sx * side * 0.3 * s, 0.95 * s, sz * side * 0.3 * s, s > 0 ? c : c.map(q => q * 0.78), ink, sway * t), q = [v(A, t0), v(B, t1), v(E, t1), v(D, t0)]; side * s < 0 ? g.quad(q[0], q[3], q[2], q[1]) : g.quad(...q); }
    }
    k.add(g.done()); k.tube({ path: P.filter((_, i) => i < 7).map(p => [p[0], p[1] + 0.006, p[2]]), r: P.slice(0, 7).map((_, i) => w * lerp(0.13, 0.03, i / 6)), sides: 4, color: rib, sway: sway * 0.5 });
  };

  const banana = once((h = 2.6, seed = 1, pot = false) => {
    const k = M(), rnd = random(seed * 9 + 2), H = h * 0.62, stem = (x, z, H, R, lean) => {
      const f = trunk({ at: v => [x + lean * v * v, H * v, z], r: v => R * (1 - 0.42 * v), toes: 3, spread: 0.25, ridge: 0.03 }); skin(k, f, "#a8b95a", 10, 5);
      // The stem is nothing but the feet of leaves, one round the other, and the outermost are dry.
      for (let i = 0; i < 4; i++) split(k, f, i * 0.27 + rnd() * 0.1, 0.02 + i * 0.13, 0.20, 0.75 - i * 0.12, i % 2 ? "#8d7440" : "#c3cd78", 0.10); return [x + lean, H, z];
    };
    const [tx, ty, tz] = stem(0, 0, H, h * 0.062, 0.05), n = 8;
    for (let i = 0; i < n; i++) { const old = i / (n - 1), a = i * 2.4 + rnd() * 0.3; blade(k, rnd, { x: tx, y: ty - old * 0.10, z: tz, a, len: h * (0.62 + rnd() * 0.12), up: lerp(1.38, 0.75, old), down: lerp(0.15, -1.15, old), w: h * 0.085, color: ["#8ccf4d", "#6fbd4a", "#5fb548"][i % 3], torn: old }); }
    blade(k, rnd, { x: tx, y: ty, z: tz, a: 1, len: h * 0.5, up: 1.5, down: 1.35, w: h * 0.022, color: "#b7e06a", torn: 0, fold: 0.1 }); // the newest, still rolled up
    for (let i = 0; i < 3; i++) blade(k, rnd, { x: tx, y: ty - 0.16, z: tz, a: i * 2.1 + 0.9, len: h * 0.46, up: 0.1, down: -1.9, w: h * 0.045, color: i % 2 ? "#b08a4a" : "#96703c", rib: "#7a5630", torn: 1, fold: 0.7, sway: 0.1 });
    if (!pot) { const [sx, sy, sz] = stem(h * 0.13, h * 0.09, H * 0.34, h * 0.03, 0.04); for (let i = 0; i < 4; i++) blade(k, rnd, { x: sx, y: sy, z: sz, a: i * 1.7 + 0.4, len: h * 0.28, up: 1.3, down: -0.1, w: h * 0.04, color: i % 2 ? "#a4da5c" : "#8ccf4d", torn: 0.3 }); }
    if (!pot && seed % 3 === 1) { // a bunch, hands pointing up, and the purple flower at the end of it
      const a = 2.0, X = q => tx + Math.cos(a) * q, Z = q => tz + Math.sin(a) * q; k.tube({ path: [[tx, ty, tz], [X(0.16), ty + 0.16, Z(0.16)], [X(0.33), ty - 0.02, Z(0.33)], [X(0.36), ty - 0.80, Z(0.36)]], r: [0.04, 0.035, 0.03, 0.018], sides: 5, color: "#9bb04e" });
      for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const b = TAU * i / 7 + j * 0.4, q = 0.05, R = 0.135 - j * 0.014, y = ty - 0.14 - j * 0.115; k.tube({ path: [[X(0.345) + Math.cos(b) * q, y, Z(0.345) + Math.sin(b) * q], [X(0.345) + Math.cos(b) * R, y + 0.005, Z(0.345) + Math.sin(b) * R], [X(0.345) + Math.cos(b) * R * 1.12, y + 0.09, Z(0.345) + Math.sin(b) * R * 1.12]], r: [0.014, 0.024, 0.010], sides: 5, color: j < 1 ? "#c6d24a" : "#8fbf3f" }); }
      k.ball({ r: 0.065, squash: 1.9, at: [X(0.36), ty - 0.88, Z(0.36)], sides: 8, rings: 5, color: "#8a3560" });
    }
    return k.done();
  });

  // The great baobab in the middle of the market. Its wood is one skin from root to limb, made in the studio (js/baobab-model.js); twigs, leaves, fruit,
  // flowers and the cloth are drawn here. Of all baobabs only Africa's hangs its fruit on long stalks: big velvet eggs, green when young and tan when
  // ripe, one to a stalk, with the dried flower's cap on top; the flowers hang too, white, with a ball of threads.
  const baobab = () => {
    const B = SK.baobabModel, wood = M(), leaf = M(), rnd = random(41), bytes = (t, T) => { const b = atob(t), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
    const P = bytes(B.pos, Int16Array), N = bytes(B.nor, Int8Array), T = bytes(B.tri, Uint16Array), I = bytes(B.ink, Uint8Array), TONE = ["#9c897c", "#ab998a", "#7b675d", "#33262b"].map(hex), g = raw(), made = new Map();
    for (let i = 0; i < B.f; i++) g.tri(...[0, 1, 2].map(j => { const v = T[i * 3 + j], key = v * 256 + I[i]; if (!made.has(key)) { const tone = I[i] >> 4; made.set(key, g.v(P[v * 3] / 2000, P[v * 3 + 1] / 2000, P[v * 3 + 2] / 2000, N[v * 3] / 127, N[v * 3 + 1] / 127, N[v * 3 + 2] / 127, TONE[tone], [1, 1, 30, 31][tone])); } return made.get(key); }));
    wood.add(g.done());
    for (const [pts, r, k] of B.twigs) wood.tube({ path: r.map((_, i) => pts.slice(i * 3, i * 3 + 3)), r, sides: 6, color: "#9c897c" });
    // Wrinkles lie across the way each limb grows, as on an elephant; two iron pegs hold the lanterns.
    const w = raw(), FOLD = ["#75615a", "#bcab9a"].map(hex); B.wrinkles.forEach(([pale, n, p], i) => { let a, b; for (let j = 0; j < 9; j++) { const q = j * 6, c = w.v(p[q], p[q + 1], p[q + 2], ...n, FOLD[pale], 1), d = w.v(p[q + 3], p[q + 4], p[q + 5], ...n, FOLD[pale], 1); if (j) { const o = (j - 1) * 6, X = [p[q] - p[o], p[q + 1] - p[o + 1], p[q + 2] - p[o + 2]], Y = [p[o + 3] - p[o], p[o + 4] - p[o + 1], p[o + 5] - p[o + 2]], out = (X[1] * Y[2] - X[2] * Y[1]) * n[0] + (X[2] * Y[0] - X[0] * Y[2]) * n[1] + (X[0] * Y[1] - X[1] * Y[0]) * n[2]; if (Math.abs(out) > 1e-9 || j > 1) out > 0 ? w.quad(a, c, d, b) : w.quad(a, b, d, c); } a = c; b = d; } });
    wood.add(w.done()); for (const [x, y, z, X, Y, Z] of B.pegs) wood.tube({ path: [[x, y, z], [lerp(x, X, 0.9), y + 0.02, lerp(z, Z, 0.9)], [X, Y - 0.01, Z], [X, Y - 0.14, Z]], r: [0.022, 0.020, 0.018, 0.012], sides: 5, color: "#3b2a33" });
    // The cloth is tied tight: from fold to fold it goes straight across, so it takes the widest of what lies near.
    const H = B.hull, m = H.r[0].length, girth = (u, y) => { let j = 0; while (j < H.y.length - 2 && y > H.y[j + 1]) j++; const t = clamp((y - H.y[j]) / (H.y[j + 1] - H.y[j])), at = a => lerp(H.r[j][(a % m + m) % m], H.r[j + 1][(a % m + m) % m], t), x = u * m; let best = 0; for (let d = -4; d <= 4; d++) { const a = Math.round(x) + d, w = (a - x) / m * TAU; best = Math.max(best, at(a) * Math.cos(w) + 0.0); } return best; };
    const soft = (u, y) => { let q = 0; for (let d = -2; d <= 2; d++) q += girth(u + d / 60, y); return q / 5; }, paint = SK.marketPaint();
    const band = (name, y0, y1, n, ink) => sheet({ nu: n * 4, nv: 2, both: false, flip: true, patch: paint[name], tile: [n, 1], ink, f: (u, v) => { const y = lerp(y0, y1, v), a = u * TAU, r = Math.max(soft(u, y), soft(u, y + 0.1)) + 0.07; return [Math.cos(a) * r, y + Math.sin(a * 3) * 0.05, Math.sin(a) * r]; } });
    wood.add(band("suns", 2.15, 3.25, 15, 40)).add(band("chevron", 3.25, 3.75, 24, 41)).add(band("lattice", 1.75, 2.15, 30, 42));

    // Leaves: a soft body of them at the end of every twig, and hands of five on and round it.
    const heads = [], bare = []; for (const [x, y, z, dx, dy, dz] of B.tips) { const at = [x + dx * 0.35, y + 0.22 + dy * 0.2, z + dz * 0.35]; if (heads.every(q => Math.hypot(q[0] - at[0], q[1] - at[1], q[2] - at[2]) > 0.95)) heads.push([...at, 0.98 + rnd() * 0.34, x, y, z]); else bare.push([x + dx * 0.04, y + dy * 0.04, z + dz * 0.04, Math.atan2(dz, dx)]); }
    const top = Math.max(...heads.map(q => q[1])), low = Math.min(...heads.map(q => q[1])), GREEN = ["#4f9a45", "#5da447", "#73b04a"], hands = raw();
    const hand = (x, y, z, a, e, l, col, ink) => { // five leaflets from one point, hanging a little
      for (let j = 0; j < 5; j++) { const b = a + (j - 2) * 0.66, L = l * (1 - Math.abs(j - 2) * 0.10), ce = Math.cos(e), dx = Math.cos(b) * ce, dz = Math.sin(b) * ce, dy = Math.sin(e) * (1 - Math.abs(j - 2) * 0.35), w = L * 0.21, sx = -Math.sin(b) * w, sz = Math.cos(b) * w, mid = [x + dx * L * 0.58, y + dy * L * 0.58, z + dz * L * 0.58], tip = [x + dx * L, y + dy * L - L * 0.22, z + dz * L];
        for (const s of [1, -1]) { const c = s > 0 ? col : col.map(q => q * 0.72), v = (p, k) => hands.v(p[0], p[1], p[2], dx * 0.35, 0.9 * s, dz * 0.35, c, ink, 0.20 * k), q = [v([x, y, z], 0.9), v([mid[0] - sx, mid[1], mid[2] - sz], 1), v(tip, 1), v([mid[0] + sx, mid[1], mid[2] + sz], 1)]; s > 0 ? hands.quad(q[0], q[3], q[2], q[1]) : hands.quad(...q); } } };
    heads.forEach(([x, y, z, s], i) => {
      const up = (y - low) / (top - low), c = up > 0.62 && i % 2 ? "#86ba4c" : GREEN[i % 3]; leaf.add(G.clump(1, 0.60, c, "#2c6340", 1 + i % 7, 10), { at: [x, y, z], rot: [0, i * 1.7, 0], scale: s });
      for (let j = 0; j < 14; j++) { const a = j * 2.4 + i, e = -0.95 + 1.9 * ((j * 5 + i) % 14) / 13, R = s * 1.02; hand(x + Math.cos(a) * Math.cos(e) * R, y + Math.sin(e) * R * 0.62, z + Math.sin(a) * Math.cos(e) * R, a, 0.25 + e * 0.5, 0.44 + rnd() * 0.14, shade(e > 0.35 ? "#9ccb5a" : e < -0.25 ? "#3a7a45" : c, 0.96 + rnd() * 0.16), 50 + (i * 14 + j) % 150); }
    });
    // A twig whose end has no body of leaves to itself carries a tuft.
    bare.forEach(([x, y, z, a], i) => { for (let j = 0; j < 6; j++) hand(x, y, z, a + j * 1.05, 0.15 + (j % 3) * 0.35, 0.50 + rnd() * 0.12, shade(GREEN[(i + j) % 3], 1 + rnd() * 0.12), 50 + (i * 6 + j + 7) % 150); });
    leaf.add(hands.done());
    heads.forEach(([x, y, z, s, tx, ty, tz], i) => {
      const a = i * 2.4, X = tx + Math.cos(a) * 0.30, Z = tz + Math.sin(a) * 0.30, drop = s * 0.60 + 0.25 + rnd() * 0.55, Y = ty - drop, tie = (r, col) => leaf.tube({ path: [[tx, ty, tz], [X, ty - 0.10, Z], [X, Y + 0.02, Z]], r: [r, r, r * 1.25], sides: 4, color: col, sway: 0.08 });
      if (i % 5 < 2) { // fruit
        const ripe = i % 3, q = 0.88 + rnd() * 0.3, col = ["#a8955a", "#8d9a50", "#b39c68"][ripe]; tie(0.016, "#6d6a3e");
        leaf.lathe({ points: [[0, -0.43], [0.035, -0.42], [0.085, -0.35], [0.118, -0.24], [0.120, -0.15], [0.085, -0.05], [0.040, -0.01], [0, 0]].map(([r, h]) => [r * q, h * q]), at: [X, Y, Z], rot: [0.06 * Math.sin(i), 0, 0.08 * Math.cos(i)], sides: 10, color: col, sway: 0.08 });
        leaf.lathe({ points: [[0.075, -0.045], [0.060, 0.0], [0.022, 0.035], [0, 0.04]].map(([r, h]) => [r * q, h * q]), at: [X, Y, Z], sides: 6, color: "#5c4a35", sway: 0.08 });
      } else if (i % 5 === 3) { // a flower, its petals turned back
        tie(0.011, "#7f9a4c"); const f = raw(), white = hex("#fff8e8"); for (let j = 0; j < 5; j++) { const b = TAU * j / 5 + i, c = Math.cos(b), q = Math.sin(b), sx = -q * 0.095, sz = c * 0.095, pts = [[X, Y, Z], [X + c * 0.14 - sx, Y - 0.08, Z + q * 0.14 - sz], [X + c * 0.25, Y - 0.02, Z + q * 0.25], [X + c * 0.14 + sx, Y - 0.08, Z + q * 0.14 + sz]]; for (const s of [1, -1]) { const v = pts.map(p => f.v(p[0], p[1], p[2], c * 0.3, -0.9 * s, q * 0.3, s > 0 ? white : white.map(t => t * 0.9), 210 + j, 0.08)); s > 0 ? f.quad(...v) : f.quad(v[0], v[3], v[2], v[1]); } }
        leaf.add(f.done()).ball({ r: 0.062, at: [X, Y - 0.15, Z], sides: 7, rings: 5, color: "#f1dba0", sway: 0.08 }).tube({ path: [[X, Y, Z], [X, Y - 0.11, Z]], r: 0.016, sides: 4, color: "#fff1cf", sway: 0.08 }).ball({ r: 0.040, squash: 0.8, at: [X, Y + 0.01, Z], sides: 6, rings: 4, color: "#8aa552", sway: 0.08 });
      }
    });
    return { wood: wood.done(), leaf: leaf.done(), hooks: B.hooks };
  };

  const mango = once((h = 7, c = "#3f9148", under = "#23603f", fruit = null, seed = 1, lime = false) => {
    const k = M(), rnd = random(seed * 3 + 1), fork = h * 0.36, at = v => [0.10 * Math.sin(v * 2.4), fork * v, 0.06 * Math.sin(v * 3)], f = trunk({ at, r: v => h * lerp(0.050, 0.038, v), toes: 5, spread: 0.85, turn: seed });
    // Trunks in towns are limewashed to the height of an arm; rain and goats have been at the foot of it.
    if (lime) { const top = u => 0.43 + 0.014 * Math.sin(u * TAU * 3) + 0.009 * Math.sin(u * TAU * 5 + 1), low = u => 0.035 + 0.015 * Math.sin(u * TAU * 4); skin(k, f, "#6a4636", 20, 1, null, low); skin(k, f, "#efe6d2", 20, 6, low, top); skin(k, f, "#7a5340", 20, 5, top); bark(k, f, rnd, 7, "#c9b795", 0.1, 0.30); } else skin(k, f, "#7a5340", 20, 9);
    bark(k, f, rnd, 20, "#573629", lime ? 0.47 : 0.08, 0.80); bark(k, f, rnd, 9, "#97725a", lime ? 0.47 : 0.1, 0.78);
    const T = at(1), lobes = []; for (let i = 0; i < 6; i++) { const a = TAU * i / 5 + 0.15, q = i === 5 ? 0 : h * 0.24, y = h * (i === 5 ? 0.90 : 0.68 + rnd() * 0.1); lobes.push([Math.cos(a) * q, y, Math.sin(a) * q, a]); }
    lobes.forEach(([x, y, z], i) => { k.tube({ path: [[T[0] * 0.9, fork - 0.12, T[2] * 0.9], [lerp(T[0], x, 0.45), lerp(fork, y, 0.42), lerp(T[2], z, 0.45)], [x * 0.95, y - h * 0.04, z * 0.95]], r: [h * 0.027, h * 0.019, h * 0.010], sides: 6, color: i % 2 ? "#7a5340" : "#6a4636" }); k.add(G.clump(h * 0.225, 0.8, c, under, seed + i, 13), { at: [x, y, z] }); });
    // Mango leaves are long and hang in whorls; the youngest are copper red.
    const g = raw(), leaf = (x, y, z, a, e, col, ink) => { const l = h * 0.052, w = h * 0.011, dx = Math.cos(a) * Math.cos(e), dz = Math.sin(a) * Math.cos(e), dy = Math.sin(e), sx = -Math.sin(a) * w, sz = Math.cos(a) * w, m = [x + dx * l * 0.5, y + dy * l * 0.4, z + dz * l * 0.5], t = [x + dx * l, y + dy * l - l * 0.25, z + dz * l]; for (const s of [1, -1]) { const v = (p, k2) => g.v(p[0], p[1], p[2], dx * 0.3, 0.9 * s, dz * 0.3, s > 0 ? col : col.map(q => q * 0.8), ink, 0.22 * k2), q = [v([x, y, z], 0.9), v([m[0] - sx, m[1], m[2] - sz], 1), v(t, 1), v([m[0] + sx, m[1], m[2] + sz], 1)]; s > 0 ? g.quad(q[0], q[3], q[2], q[1]) : g.quad(...q); } };
    for (let i = 0; i < 84; i++) {
      const low = i > 45, [lx, ly, lz, la] = lobes[low ? i % 5 : i % 6], top = !low && i % 6 === 5, a = top ? rnd() * TAU : la + (rnd() - 0.5) * 2.5, e = low ? -0.35 - rnd() * 0.75 : top ? 0.25 + rnd() * 0.9 : -0.45 + rnd() * 1.1, R = h * 0.225 * 1.06, x = lx + Math.cos(a) * Math.cos(e) * R, y = ly + Math.sin(e) * R * 0.8, z = lz + Math.sin(a) * Math.cos(e) * R, young = i % 9 === 4, col = young ? hex("#b8653a") : shade(c, e > 0.25 ? 1.42 : e > -0.1 ? 1.2 : low && e < -0.7 ? 0.72 : 0.95);
      for (let j = 0; j < 5; j++) leaf(x, y, z, a + (j - 2) * 0.62, 0.35 - Math.abs(j - 2) * 0.22, col, 30 + i % 40);
    }
    k.add(g.done());
    if (fruit) for (let i = 0; i < 16; i++) { const [lx, ly, lz, la] = lobes[i % 5], a = la + (rnd() - 0.5) * 2.2, R = h * 0.20, x = lx + Math.cos(a) * R, z = lz + Math.sin(a) * R, y = ly - h * 0.11, l = h * (0.03 + rnd() * 0.04); k.tube({ path: [[x, y + h * 0.05, z], [x, y - l, z]], r: 0.010, sides: 3, color: "#6f8a3c", sway: 0.1 }); for (let j = 0; j < 1 + i % 2; j++) k.ball({ r: h * 0.0135, squash: 1.35, at: [x + j * h * 0.022, y - l - h * 0.014 - j * 0.05, z], rot: [0, 0, 0.25 - j * 0.5], sides: 7, rings: 5, color: (i + j) % 3 ? fruit : "#a9b53f", sway: 0.1 }); }
    return k.done();
  });

  const palm = once((h = 7.5, seed = 1) => {
    const k = M(), rnd = random(seed), lean = (rnd() - 0.5) * 1.6, f = trunk({ at: v => [lean * v * v, h * v, 0], r: v => 0.135 + 0.10 * Math.pow(1 - v, 3) + 0.03 * Math.max(0, v - 0.9) * 10, toes: 8, spread: 0.35, ridge: 0.02 });
    // Every leaf that fell has left a ring.
    const n = Math.round(h * 3.1); k.add(sheet({ nu: 9, nv: n * 2, both: false, flip: true, color: (u, v) => Math.round(v * n * 2) % 2 ? "#8a5f42" : "#a87a55", f: (u, v) => f(u, v, Math.round(v * n * 2) % 2 ? 0 : 0.016) }));
    const g = raw(), heart = [lean, h, 0]; let ink = 1;
    const frond = (a, len, up, down, col) => {
      const P = line(heart[0] + Math.cos(a) * 0.08, heart[1], Math.sin(a) * 0.08, a, len, up, down, 7), m = 13, sx = -Math.sin(a), sz = Math.cos(a); ink = ink % 60 + 1;
      for (let i = 0; i < m; i++) for (const side of [-1, 1]) {
        const t = 0.16 + 0.84 * i / (m - 1), p = along(P, t), q = along(P, Math.min(1, t + 0.055)), l = len * 0.24 * Math.sin(PI * (0.16 + 0.76 * t)) * (0.9 + rnd() * 0.2), e = along(P, Math.min(1, t + 0.10)), tip = [e[0] + sx * side * l * 0.8, e[1] - l * (0.42 + rnd() * 0.25), e[2] + sz * side * l * 0.8], c = shade(col, side > 0 ? 1 : 0.86);
        for (const s of [1, -1]) { const v = (w, k2) => g.v(w[0], w[1], w[2], sx * side * 0.5 * s, 0.85 * s, sz * side * 0.5 * s, s > 0 ? c : c.map(x => x * 0.8), ink, 0.35 * k2), A = v(p, t), B = v(q, t), D = v(tip, Math.min(1, t + 0.2)); side * s > 0 ? g.tri(A, B, D) : g.tri(A, D, B); }
      }
      k.tube({ path: P, r: P.map((_, i) => lerp(0.035, 0.010, i / 7)), sides: 4, color: "#b9b65c", sway: 0.15 });
    };
    for (let i = 0; i < 15; i++) { const old = (i * 7 % 15) / 14; frond(i * 2.4 + rnd() * 0.25, 2.35 + rnd() * 0.5, lerp(1.35, 0.15, old), lerp(-0.35, -1.45, old), old > 0.93 ? "#b5924a" : ["#4f9d3a", "#6aad40", "#7ab542"][i % 3]); }
    k.add(g.done()); for (let i = 0; i < 6; i++) k.ball({ r: 0.115, squash: 1.15, at: [lean + Math.cos(i * 1.05) * 0.22, h - 0.20 - (i % 2) * 0.10, Math.sin(i * 1.05) * 0.22], sides: 7, rings: 5, color: i % 3 ? "#a8a83c" : "#c98a3a" });
    return k.done();
  });

  const acacia = once((h = 6.5, c = "#7fae45", under = "#4a7a3a", seed = 1) => {
    const k = M(), rnd = random(seed * 5), fork = h * 0.33, at = v => [0.16 * Math.sin(v * 2.6), fork * v, 0.08 * v], f = trunk({ at, r: v => h * lerp(0.044, 0.030, v), toes: 4, spread: 0.7, turn: seed }), T = at(1);
    skin(k, f, "#7a4a35", 16, 8); bark(k, f, rnd, 18, "#56322a", 0.04, 0.78, 0.022); bark(k, f, rnd, 6, "#9a6a4c", 0.1, 0.76);
    const tips = [], n = 5, col = i => i % 2 ? "#7a4a35" : "#6b4030";
    for (let i = 0; i < n; i++) { const a = TAU * i / n + rnd() * 0.8, q = h * (0.30 + rnd() * 0.12), y = h * (0.80 + rnd() * 0.09), m = [lerp(T[0], Math.cos(a) * q, 0.45), h * 0.58, lerp(T[2], Math.sin(a) * q, 0.45)]; k.tube({ path: [[T[0] * 0.9, fork - 0.1, T[2] * 0.9], m, [Math.cos(a) * q, y, Math.sin(a) * q]], r: [h * 0.021, h * 0.014, h * 0.006], sides: 6, color: col(i) }); tips.push([Math.cos(a) * q, y, Math.sin(a) * q, a]);
      for (const s of [-1, 1]) { const b = a + s * 0.55, Q = q * (0.72 + rnd() * 0.4); k.tube({ path: [m, [Math.cos(b) * Q, y + h * 0.01, Math.sin(b) * Q]], r: [h * 0.010, h * 0.004], sides: 5, color: col(i + 1) }); } }
    tips.forEach(([x, y, z], i) => k.add(G.clump(h * 0.27, 0.25, c, under, seed + i, 12), { at: [x, y + h * 0.04, z], scale: 0.85 + rnd() * 0.3 }).add(G.clump(h * 0.10, 0.34, i % 2 ? c : "#9cc155", under, seed + i + 20, 8), { at: [x * 1.72, y + h * (0.01 + rnd() * 0.05), z * 1.72] }));
    k.add(G.clump(h * 0.3, 0.24, c, under, seed + 9, 12), { at: [0, h * 0.96, 0] }).add(G.clump(h * 0.16, 0.30, "#9cc155", under, seed + 4, 9), { at: [h * 0.06, h * 1.015, h * 0.04] });
    // Weavers hang their nests where the cat cannot go.
    for (let i = 0; i < 9; i++) { const [x, y, z, a] = tips[i % 5], b = a + (rnd() - 0.5) * 0.8, q = Math.hypot(x, z) * (1.0 + rnd() * 0.35), l = 0.12 + rnd() * 0.22, X = Math.cos(b) * q, Z = Math.sin(b) * q, Y = y - h * 0.012; k.tube({ path: [[X, Y + 0.1, Z], [X, Y - l, Z]], r: 0.008, sides: 3, color: "#8a6a3a" }).ball({ r: 0.085, squash: 1.2, at: [X, Y - l - 0.09, Z], sides: 7, rings: 5, color: i % 3 ? "#cfa95a" : "#b9913f" }).ball({ r: 0.030, at: [X + 0.045, Y - l - 0.165, Z], sides: 6, rings: 4, color: "#4a3226" }); }
    return k.done();
  });

  // A plant in an old tin: ribs rolled into the tin, a paper label half gone, earth, and mother-in-law's tongue with its yellow edge (kind 1) or a geranium (kind 0).
  const can = once((c = "#e8432e", leaf = "#4f9d3a", kind = 0, seed = 1) => {
    const k = M(), rnd = random(seed * 13 + 3), R = 0.155, label = seed % 2 ? "#f3e3c2" : "#ffd25a";
    k.lathe({ points: [[0, 0.0], [R, 0.0], [R + 0.006, 0.012], [R, 0.024], [R, 0.07], [R + 0.005, 0.08], [R, 0.09], [R, 0.235], [R + 0.005, 0.245], [R, 0.255], [R, 0.295], [R + 0.009, 0.305], [R - 0.004, 0.312], [R - 0.010, 0.300], [R - 0.012, 0.27]], sides: 14, color: c }).lathe({ points: [[R - 0.012, 0.272], [R * 0.5, 0.292], [0, 0.285]], sides: 9, color: "#5a3626" });
    const on = (u, y, out = 0.004) => { const a = (u + seed * 0.37) * TAU; return [Math.cos(a) * (R + out), y, Math.sin(a) * (R + out)]; };
    k.add(sheet({ nu: 9, nv: 1, both: false, flip: true, color: label, f: (u, v) => on(u * 0.64, lerp(0.096 + (u > 0.7 ? 0.05 * (u - 0.7) / 0.3 : 0), 0.229 - 0.008 * Math.abs(Math.sin(u * 9)), v)) })).add(sheet({ nu: 5, nv: 1, both: false, flip: true, color: seed % 3 ? "#1f7a5c" : "#c43b2b", f: (u, v) => on(0.13 + u * 0.24, lerp(0.125, 0.2 - 0.05 * Math.pow(Math.abs(u - 0.5) * 2, 2), v), 0.007) }));
    for (let i = 0; i < 4; i++) k.add(sheet({ nu: 2, nv: 1, both: false, flip: true, color: "#8d4a2c", f: (u, v) => on(0.70 + i * 0.07 + (u - 0.5) * 0.05, lerp(0.027, 0.045 + rnd() * 0.02 * Math.sin(u * PI), v)) }));
    const g = raw(), flat = (pts, col, ink, sway) => { for (const s of [1, -1]) { const [A, B, D] = pts, nx = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), ny = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), nz = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]), l = s / (Math.hypot(nx, ny, nz) || 1), m = pts.map(p => g.v(p[0], p[1], p[2], nx * l, ny * l, nz * l, s > 0 ? col : col.map(q => q * 0.9), ink, sway)); for (let i = 1; i < m.length - 1; i++) s > 0 ? g.tri(m[0], m[i], m[i + 1]) : g.tri(m[0], m[i + 1], m[i]); } };
    if (kind) for (let i = 0; i < 9; i++) { // stiff blades, each a green heart between two yellow edges
      const a = i * 2.4, q = 0.02 + (i % 3) * 0.035, h = 0.74 - (i % 4) * 0.11, t = 0.10 + (i % 3) * 0.10, tw = a + PI / 2 + (rnd() - 0.5) * 0.9, sx = Math.cos(tw), sz = Math.sin(tw), at = (v, w) => [Math.cos(a) * (q + t * v * v) + sx * w, 0.28 + h * v, Math.sin(a) * (q + t * v * v) + sz * w], W = [0.036, 0.056, 0.052, 0.030, 0.003], green = shade(i % 2 ? leaf : "#3f8a45", 1);
      for (let j = 0; j < 4; j++) { const v0 = j / 4, v1 = (j + 1) / 4, w0 = W[j], w1 = W[j + 1], y = hex("#dccb58"); flat([at(v0, -w0), at(v0, -w0 * 0.68), at(v1, -w1 * 0.68), at(v1, -w1)], y, 50 + i, 0.05 * v1); flat([at(v0, -w0 * 0.68), at(v0, w0 * 0.68), at(v1, w1 * 0.68), at(v1, -w1 * 0.68)], j % 2 ? green : green.map(x => x * 1.16), 50 + i, 0.05 * v1); flat([at(v0, w0 * 0.68), at(v0, w0), at(v1, w1), at(v1, w1 * 0.68)], y, 50 + i, 0.05 * v1); }
    } else { // round leaves on stalks, and heads of flowers above them
      for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 0.07 + (i % 5) * 0.038, y = 0.52 - (i % 5) * 0.045 + rnd() * 0.05, x = Math.cos(a) * q, z = Math.sin(a) * q, r = 0.062 + rnd() * 0.02, tip = 0.30 + rnd() * 0.3, pts = Array.from({ length: 8 }, (_, j) => { const b = a + PI + TAU * (j + 0.5) / 8, e = r * (j % 2 ? 1 : 0.93); return [x + Math.cos(b) * e, y - Math.cos(b - a) * e * tip, z + Math.sin(b) * e]; }).reverse(); flat(pts, shade(i % 3 ? leaf : "#7fc24a", 1), 50 + i, 0.08); if (i % 2) k.tube({ path: [[x * 0.25, 0.28, z * 0.25], [x, y - 0.004, z]], r: 0.006, sides: 3, color: "#7a9a48" }); }
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed, q = 0.05 + i * 0.03, x = Math.cos(a) * q, z = Math.sin(a) * q, y = 0.66 + (i % 2) * 0.07, col = ["#ff5d8f", "#ff8a3c", "#e8432e"][seed % 3]; k.tube({ path: [[x * 0.4, 0.3, z * 0.4], [x, y, z]], r: 0.006, sides: 3, color: "#7a9a48", sway: 0.05 }); for (let j = 0; j < 6; j++) { const b = j * 1.05, e = j ? 0.033 : 0; k.ball({ r: 0.022, squash: 0.85, at: [x + Math.cos(b) * e, y + (j ? 0 : 0.022), z + Math.sin(b) * e], sides: 6, rings: 3, color: j % 3 ? col : "#ffb3c6", sway: 0.05 }); } }
    }
    k.add(g.done()); return k.done();
  });

  // Buckets one in the other: thin walls, a rolled rim, two ears and a wire handle lying down.
  const buckets = once((...cols) => { const k = M(); cols.forEach((c, i) => { const y = i * 0.11, t = i * 1.3, X = Math.cos(t), Z = Math.sin(t); k.lathe({ points: [[0, 0], [0.145, 0], [0.15, 0.015], [0.198, 0.285], [0.215, 0.288], [0.222, 0.300], [0.214, 0.312], [0.200, 0.306], [0.188, 0.24], [0.165, 0.12], [0, 0.118]], at: [0, y, 0], sides: 18, color: c }); for (const s of [-1, 1]) k.box({ size: [0.022, 0.05, 0.05], at: [s * X * 0.212, y + 0.262, s * Z * 0.212], rot: [0, -t, 0], color: c }); k.tube({ path: Array.from({ length: 9 }, (_, j) => { const a = t + PI * j / 8; return [Math.cos(a) * 0.232, y + 0.262 - Math.sin(PI * j / 8) * 0.085, Math.sin(a) * 0.232]; }), r: 0.0055, sides: 4, color: "#8f979c" }); }); return k.done(); });

  // Grass in a tuft: folded blades that bend over, each with a light and a dark half, and a few dry stalks with seed heads. kind 0 green, 1 half dry.
  const grass = once((kind = 0, seed = 1) => {
    const k = M(), rnd = random(seed * 31 + kind), g = raw(), cols = (kind ? ["#b9ae4e", "#a89a42", "#9fae44", "#cdbb66"] : ["#8fb53f", "#7aa338", "#a3bf4b", "#5f8f38"]).map(c => [hex(c), shade(c, 0.78)]);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + rnd() * 0.5, h = (i < 5 ? 0.40 : 0.26) * (0.8 + rnd() * 0.45), q = h * (i < 5 ? 0.30 : 0.72) * (0.8 + rnd() * 0.4), w = 0.017 + rnd() * 0.009, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, [la, da] = cols[i % 4];
      const P = [0, 0.4, 0.75, 1].map(t => [dx * (0.02 + q * t * t), h * (1.30 * t - 0.42 * t * t * t * (i < 5 ? 0.7 : 1.15)), dz * (0.02 + q * t * t)]), W = [w, w * 1.25, w * 0.85, 0.001];
      for (const s of [1, -1]) for (let j = 0; j < 3; j++) for (const e of [1, -1]) {
        const col = e > 0 ? la : da, at = (n, o) => g.v(P[n][0] + sx * W[n] * o, P[n][1] + Math.abs(o) * W[n] * 0.5, P[n][2] + sz * W[n] * o, dx * 0.3 * s, 0.9, dz * 0.3 * s, col, 60 + i, 0.10 * P[n][1] / 0.4), A = at(j, 0), B = at(j, e), C2 = at(j + 1, e), D = at(j + 1, 0);
        if (s * e > 0) g.quad(A, B, C2, D); else g.quad(A, D, C2, B);
      }
    }
    k.add(g.done());
    for (let i = 0; i < (kind ? 4 : 2); i++) { const a = i * 2.1 + seed, h = 0.46 + rnd() * 0.12, x = Math.cos(a), z = Math.sin(a); k.tube({ path: [[x * 0.02, 0, z * 0.02], [x * 0.07, h * 0.6, z * 0.07], [x * 0.16, h, z * 0.16]], r: 0.005, sides: 3, color: "#cbb56a" }).lathe({ points: [[0, -0.05], [0.013, -0.02], [0.009, 0.03], [0, 0.055]], at: [x * 0.16, h, z * 0.16], sides: 5, color: "#a8863f" }); }
    return k.done();
  });

  // A kerb stone: rough-hewn, no two alike, its paint worn through to the stone at the corners and along the foot. `c` its paint.
  const kerb = once((c = "#fff6e6", seed = 1) => {
    const k = M(), rnd = random(seed * 17 + 5), L = 0.41, S = [-1, -0.34, 0.36, 1].map(u => u * L), stone = "#b39f8d", dark = "#8f7c70";
    const rings = S.map((x, i) => { const end = i % 3 === 0, d = (end ? 0.135 : 0.150) + rnd() * 0.012, h = (end ? 0.145 : 0.172) + rnd() * 0.018, b = 0.040 + rnd() * 0.012, y = () => (rnd() - 0.5) * 0.008; x += (rnd() - 0.5) * 0.02; return [[x, -0.02, d + 0.004], [x, 0.045 + y(), d], [x, h - b, d - 0.008], [x, h, d - b - 0.01], [x, h + y(), -d + b + 0.01], [x, h - b, -d + 0.008], [x, 0.045 + y(), -d], [x, -0.02, -d - 0.004]]; });
    const face = (pts, col, ink = false) => k.face({ points: pts, color: col, ink });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) face([rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]], j === 0 || j === 6 ? stone : c);
    face(rings[3].slice(1, 7).reverse(), c); face(rings[0].slice(1, 7), c); face([rings[3][0], rings[3][7], rings[3][6], rings[3][1]], stone); face([rings[0][1], rings[0][6], rings[0][7], rings[0][0]], stone);
    // Knocks: on the two long faces, where wheels and feet go.
    for (const s of [1, -1]) for (let n = 0; n < 2; n++) { const x = (n ? 0.5 : -0.5) * L * (0.7 + rnd() * 0.7), w = 0.05 + rnd() * 0.05, z = s * 0.158, y = 0.048, q = [[x - w, y, z], [x + w, y, z], [x + w * 0.55, y + 0.035, z - s * 0.002], [x - w * 0.1, y + 0.022, z - s * 0.001], [x - w * 0.6, y + 0.04, z - s * 0.002]]; face(s > 0 ? q : q.reverse(), n ? dark : stone); }
    return k.done();
  });

  // A crate of sodas: corner posts, slats with a gap between them, hand holes, a painted name plate and twelve bottles with a neck and a cap, one gone.
  const soda = once((c = "#e8432e", bottle = "#5a2a1a", cap = "#ffc93c", seed = 1) => {
    const k = M(), W = 0.46, D = 0.34, rim = hex(c).map(v => v * 0.8);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box({ size: [0.034, 0.25, 0.034], at: [x * (W / 2 - 0.017), 0.125, z * (D / 2 - 0.017)], bevel: 0.004, color: c });
    for (const [y, h] of [[0.045, 0.082], [0.135, 0.066], [0.222, 0.056]]) { for (const z of [-1, 1]) k.box({ size: [W - 0.05, h, 0.016], at: [0, y, z * (D / 2 - 0.010)], color: y === 0.135 ? "#f6ead2" : c }); for (const x of [-1, 1]) if (y !== 0.135) k.box({ size: [0.016, h, D - 0.05], at: [x * (W / 2 - 0.010), y, 0], color: c }); }
    k.box({ size: [W - 0.04, 0.012, D - 0.04], at: [0, 0.012, 0], color: rim });
    for (const z of [-1, 1]) for (let i = 0; i < 5; i++) k.box({ size: [0.030, 0.030, 0.004], at: [(i - 2) * 0.072, 0.135, z * (D / 2 - 0.001)], rot: [0, 0, PI / 4], color: i % 2 ? c : cap });
    for (let i = 0; i < 12; i++) { if (i === (seed * 5) % 12) continue; const x = -0.156 + (i % 4) * 0.104, z = -0.096 + (i / 4 | 0) * 0.096; k.lathe({ points: [[0, 0], [0.034, 0], [0.036, 0.02], [0.036, 0.17], [0.030, 0.20], [0.015, 0.245], [0.014, 0.30], [0, 0.30]], at: [x, 0.02, z], sides: 8, color: bottle }).lathe({ points: [[0.0185, 0], [0.0185, 0.016], [0.013, 0.021], [0, 0.021]], at: [x, 0.312, z], sides: 8, color: cap }).lathe({ points: [[0.0305, 0], [0.022, 0.030]], at: [x, 0.225, z], sides: 8, color: "#f6ead2" }); }
    return k.done();
  });

  // Anything from our own models, all its parts as one: for what stands loose about the place. `swap` gives other colours for some of its own.
  const ours = once((name) => G.merge(SK.ours.shape(name).map(p => G.place(p.g, 0, 0, 0))));

  G.near = { baobab, mango, banana, palm, acacia, can, buckets, grass, kerb, soda, ours };
})();
