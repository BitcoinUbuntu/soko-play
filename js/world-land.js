// The country round the market: a dry plain, rolling hills, flat-topped acacias, one great mountain with old snow on it, seen as
// from Amboseli, its broken neighbour on the left, and across from it the town where the market's people live, up its own hill. Drawn in the round, so it takes the day's light and the night like everything else.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, TAU, node, add, random, clamp, lerp, smooth } = SK.math;
  const G = SK.marketProps;
  // The mountain: which way it lies from the middle of the market, how far off, how high.
  const PEAK = { a: -2.02, r: 296, h: 86 };
  PEAK.x = Math.cos(PEAK.a) * PEAK.r; PEAK.z = Math.sin(PEAK.a) * PEAK.r;

  // The town, and the road to it from the gap in the north wall.
  const TOWN = { x: 80, z: -146 }, ROAD = [[27, -50], [27, -58], [27.2, -65], [32.4, -75], [47, -86], [50, -101], [63, -112], [84, -119], [88, -130], [72, -140], [66, -152], [80, -162], [100, -167]];

  const cells = new Map(), corner = (i, j) => { const k = (i + 500) * 1009 + j + 500; let v = cells.get(k); if (v === undefined) cells.set(k, v = random(k * 17 + 3)()); return v; };
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(corner(i, j), corner(i + 1, j), a), lerp(corner(i, j + 1), corner(i + 1, j + 1), a), b); };

  // Where the town's streets lie (world-city.js) the land only slopes gently: east, south and west, clear of the railway's cuttings and tunnels.
  const streets = (x, z, r) => smooth(-44, -26, z) * Math.max(smooth(-104, -90, x), smooth(44, 62, z)) * smooth(172, 142, r);
  // How high the plain and its hills stand at a place: flat under the town, rolling behind it, higher further off.
  const wild = (x, z) => {
    const r = Math.hypot(x, z), near = smooth(84, 150, r), far = smooth(150, 255, r);
    return near * lerp(3 + 17 * Math.pow(noise(x / 46 + 9, z / 46 + 4), 1.3) + 5 * noise(x / 17, z / 17), 5.5 + 1.5 * noise(x / 30 + 3, z / 30 + 7), streets(x, z, r)) + far * (6 + 40 * Math.pow(noise(x / 74 + 31, z / 74 + 17), 1.5)) - (1 - near) * 0.4;
  };
  const ground = (x, z) => SK.rail.cut(x, z, hills(x, z));
  const hills = (x, z) => {
    const d = Math.hypot(x - TOWN.x, z - TOWN.z), k = smooth(96, 50, d); if (!k) return wild(x, z);
    const r = Math.hypot(x, z); return lerp(wild(x, z), 5 + 36 * smooth(104, 196, r) + 3 * noise(x / 19 + 5, z / 19 + 5), k * smooth(84, 112, r));
  };
  // The mountain, by the way round it and the distance from its middle: a broad cone, hollow-sided, its top cut off flat.
  const rise = (t, d) => {
    const gully = Math.abs(Math.sin(t * 6.5 + noise(Math.cos(t) * 3 + 8, Math.sin(t) * 3 + 8) * 6)), out = smooth(36, 80, d) * (1 - smooth(120, 190, d));
    const cone = d < 34 ? 1 - 0.05 * (d / 34) * (d / 34) : 0.95 * (0.72 * Math.exp(-(d - 34) / 46) + 0.28 * Math.exp(-(d - 34) / 120));
    return PEAK.h * cone * (1 - out * 0.17 * gully) + smooth(16, 0, Math.abs(d - 24)) * 4 * noise(Math.cos(t) * 4 + 20, Math.sin(t) * 4 + 20);
  };

  // A net of points into faces, each face one flat colour, the light running smoothly over them.
  const net = (g, rows, cols, at, paint, ink) => {
    const p = [], up = []; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) p.push(at(i, j));
    const id = (i, j) => i * (cols + 1) + j, wrap = j => (j + cols) % cols;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const a = p[id(Math.max(0, i - 1), j)], b = p[id(Math.min(rows, i + 1), j)], c = p[id(i, wrap(j - 1))], e = p[id(i, wrap(j + 1))];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const s = (n[1] < 0 ? -1 : 1) / Math.hypot(...n); up.push(n.map(q => q * s));
    }
    const face = q => {
      const m = [0, 1, 2].map(k => (p[q[0]][k] + p[q[1]][k] + p[q[2]][k]) / 3), c = paint(m[0], m[1], m[2]); if (!c) return;
      const [a, b, e] = q.map(k => g.v(...p[k], ...up[k], c, ink)), A = p[q[0]], B = p[q[1]], E = p[q[2]];
      (B[2] - A[2]) * (E[0] - A[0]) - (B[0] - A[0]) * (E[2] - A[2]) > 0 ? g.tri(a, b, e) : g.tri(a, e, b);
    };
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = id(i, j), b = id(i, j + 1), c = id(i + 1, j), e = id(i + 1, j + 1); if ((i + j) % 2) { face([a, b, c]); face([b, e, c]); } else { face([a, b, e]); face([a, e, c]); } }
  };

  const ROWS = 34, COLS = 230, reach = i => 80 * Math.pow(330 / 80, i / ROWS);
  // The same height, but on the flat faces the land is really drawn with.
  const net0 = (i, j) => { const a = TAU * j / COLS, r = reach(i), x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, ground(x, z), z]; };
  const height = (x, z) => {
    const r = Math.hypot(x, z); if (r < 80) return 0;
    const u = (Math.atan2(z, x) / TAU + 1) % 1 * COLS, j = Math.floor(u), i = Math.min(ROWS - 1, Math.floor(Math.log(r / 80) / Math.log(330 / 80) * ROWS));
    for (let q = i - 1; q <= i + 1; q++) { if (q < 0 || q >= ROWS) continue; const a = net0(q, j), b = net0(q, j + 1), c = net0(q + 1, j), e = net0(q + 1, j + 1);
      for (const [A, B, E] of (q + j) % 2 ? [[a, b, c], [b, e, c]] : [[a, b, e], [a, e, c]]) { const D = (B[2] - E[2]) * (A[0] - E[0]) + (E[0] - B[0]) * (A[2] - E[2]), s = ((B[2] - E[2]) * (x - E[0]) + (E[0] - B[0]) * (z - E[2])) / D, t = ((E[2] - A[2]) * (x - E[0]) + (A[0] - E[0]) * (z - E[2])) / D; if (s > -0.001 && t > -0.001 && s + t < 1.001) return Math.max(0, s * A[1] + t * B[1] + (1 - s - t) * E[1]); } }
    return Math.max(0, ground(x, z));
  };

  // The town: homes climbing the hill in rows that look down on the market, close in the middle and thinning out, and the road up to them.
  const town = ({ root, put, P, lamp }, rnd) => {
    const kit = SK.kit, K = "farTown";
    const road = []; for (let i = 0; i < ROAD.length - 1; i++) { const p = k => ROAD[clamp(i + k, 0, ROAD.length - 1)], [a, b, c, d] = [p(-1), p(0), p(1), p(2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.6); for (let s = 0; s < n; s++) { const t = s / n; road.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } }
    const way = G.raw(), sand = hex("#efbd7c"); let last = null;
    road.forEach(([x, z], i) => { const a = road[Math.max(0, i - 1)], b = road[Math.min(road.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, w = 2.6 - 0.7 * i / road.length; const e = [-1, 0, 1].map(s => { const u = x - dz * s * w, v = z + dx * s * w; return way.v(u, height(u, v) + (Math.hypot(u, v) < 78 ? 0.03 : 0.35), v, 0, 1, 0, sand, 2); }); if (last) for (const s of [0, 1]) way.quad(last[s], last[s + 1], e[s + 1], e[s]); last = e; });
    add(root, node({ geometry: way.done(), fixed: true, castShadow: false }));
    // Thirteen kinds of home made in Blender (the studio's 017-soko-town), each in a few coats of paint. They stand on a foot FOOT deep, because the hill
    // falls away in front: [half width with its terrace, how far back, low enough for the front row]. Nothing here casts a shadow, so their eaves are shaded by paint.
    const FOOT = 5, near = (x, z, m) => road.some(([a, b]) => Math.hypot(a - x, b - z) < m), nearRoad = near, { shape, athome } = SK.ours, coats = SK.townModels.paints;
    const KINDS = { tana: [3.9, 7], eave: [4.8, 6.2], villa: [5.2, 7.6], kivu: [4.6, 6.6], stairs: [5.0, 6.2], kigali: [5.6, 6.4, 1], flat: [4.4, 6.4], lamu: [4.4, 6.8], rising: [4.5, 6.4], row: [5.2, 5, 1], asmara: [4.7, 6.6], shop: [4.5, 6.2], hut: [4.7, 5.4, 1] };
    const key = (x, z) => K + Math.floor((Math.atan2(z, x) + 1.6) * 2.2), stand = (name, x, z, yaw, coat, up = 0) => { for (const s of shape("town-" + name, coat || undefined)) put(athome("town-" + name, s.g, 4, random(Math.round(x * 31 + z * 7) + 9000)), x, height(x, z) - FOOT + 0.35 + up, z, yaw, 1, { glow: 0.2 }, key(x, z)); };
    // What a town is known by from far off: a church, a mosque and a water tank on legs. Then the homes, row above row, no two alike side by side.
    const taken = [[84, -141, 10.5], [80, -133, 7], [57, -138, 9], [104, -158, 5]], homes = [];
    // Whoever stands keeps the next one off: outlines as [middle x, z, turn, half width, half depth].
    const stood = [[86.7, -145.4, -0.52, 5.2, 10], [60.1, -138.4, -0.39, 7, 5], [104, -158, 0, 3.6, 3.6]];
    const clash = A => stood.some(B => [A[2], A[2] + TAU / 4, B[2], B[2] + TAU / 4].every(t => { const c = Math.cos(t), e = Math.sin(t), wide = q => q[3] * Math.abs(Math.cos(q[2] - t)) + q[4] * Math.abs(Math.sin(q[2] - t)); return Math.abs((A[0] - B[0]) * c - (A[1] - B[1]) * e) < wide(A) + wide(B) + (A[5] || 0); }));
    stand("church", 83.2, -139.4, -0.52); stand("mosque", 58.4, -134.6, -0.39); stand("water", 104, -158, 0);
    const names = Object.keys(KINDS), used = {}, last3 = []; let below = [];
    for (let r = 101; r < 224; r += 9.8) {
      const row = []; let a = -1.54 + rnd() * 0.05;
      while (a < -0.62) {
        const low = r < 105, pick = names.filter(n => (!low || KINDS[n][2]) && !last3.includes(n) && !below.some(q => q.name === n && Math.abs(q.a - a) * r < 13)).sort((p, q) => (used[p] || 0) - (used[q] || 0)), name = pick[Math.floor(rnd() * Math.min(4, pick.length))], [half, back] = KINDS[name];
        const step = (half * 2 + 0.5 + rnd() * 1.6) / r, m = a + half / r, q = r + (rnd() - 0.5) * 2.2, x = Math.cos(m) * q, z = Math.sin(m) * q, d = Math.hypot(x - TOWN.x, z - TOWN.z), lone = rnd(), lean = (rnd() - 0.5) * 0.26; a += step;
        if (lone > (low ? 0.3 : smooth(76, 34, d) * 1.2) || near(x, z, half + 2.6) || SK.rail.near(x, z, 8) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + half * 0.55)) { if (d < 74 && !near(x, z, 4)) homes.push([x, z, 0]); continue; }
        const yaw = Math.atan2(-x, -z) + lean, box = [x + Math.sin(yaw) * 0.5, z + Math.cos(yaw) * 0.5, yaw, half, back / 2 + 1.3, 0.4];
        if (clash(box) || road.some(([u, v]) => Math.hypot(u - x, v - z) < 11 && Math.abs((u - x) * Math.cos(yaw) - (v - z) * Math.sin(yaw)) < half + 1.9 && Math.abs((u - x) * Math.sin(yaw) + (v - z) * Math.cos(yaw)) < back / 2 + 2.4)) { a = m - half / r + 0.4 / r; continue; }
        stood.push(box); const n = used[name] = (used[name] || 0) + 1, coat = [null, ...(coats["town-" + name] || [])][(n - 1) % ((coats["town-" + name] || []).length + 1)];
        stand(name, x + Math.sin(yaw) * back / 2, z + Math.cos(yaw) * back / 2, yaw, coat); row.push({ name, a: m }); last3.push(name); if (last3.length > 3) last3.shift(); homes.push([x, z, half, yaw]);
      }
      below = row;
    }
    // Green between them: broad trees, bananas, palms and low bushes, in the gaps, at the houses' corners and in clumps on the slope before the first row.
    const free = (x, z, m) => !near(x, z, m + 1.2) && !SK.rail.near(x, z, m + 2) && !clash([x, z, 0, m, m, 0.3]) && !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] - 1 + m);
    const tree = [0, 1, 2].map(n => {               // lighter than the market's mango: nobody comes near these
      const m = kit.mesh().cyl({ r: 0.24, r2: 0.15, h: 2.9, at: [0, 1.45, 0], sides: 6, color: "#7d5440" }), [top, under] = [["#5da447", "#2d6e45"], ["#4f9a48", "#2a6547"], ["#7fae45", "#4a7a3a"]][n];
      for (let i = 0; i < 5; i++) { const t = i * 1.3 + n, d = i ? 1.35 : 0, y = i ? 3.3 + (i % 2) * 0.45 : 4.35, r = i ? 1.3 + (i * 7 + n) % 3 * 0.14 : 1.55; m.ball({ r, squash: 0.62, at: [Math.cos(t) * d, y, Math.sin(t) * d], sides: 9, rings: 4, color: top, ink: n * 5 + i + 1 }).ball({ r: r * 0.94, squash: 0.5, at: [Math.cos(t) * d, y - 0.36, Math.sin(t) * d], sides: 9, rings: 4, color: under, ink: n * 5 + i + 1 }); }
      return m.done();
    });
    const bush = [0, 1, 2].map(n => {
      const m = kit.mesh(), [top, under] = [["#5da447", "#2f6d43"], ["#7fae45", "#4a7a3a"], ["#4f9a48", "#2a6547"]][n];
      for (let i = 0; i < 4; i++) { const t = i * 1.7 + n, r = 0.62 - i * 0.07; m.ball({ r, squash: 0.85, at: [Math.cos(t) * 0.55 * (i ? 1 : 0.2), r * 0.62, Math.sin(t) * 0.45], sides: 7, rings: 4, color: i % 2 ? under : top, ink: 20 + i }); }
      return m.done();
    });
    const pick = list => list[Math.floor(rnd() * list.length)], plants = { tree: () => pick(tree), bush: () => pick(bush), banana: () => G.banana(2.2, 1 + Math.floor(rnd() * 3)), palm: () => G.palm(7.5, 2 + Math.floor(rnd() * 3)) };
    const grow = (x, z, kind) => put(plants[kind](), x, height(x, z) - 0.12, z, rnd() * TAU, (kind === "bush" ? 1.1 : 0.85) + rnd() * 0.45, null, key(x, z));
    for (const [x, z, half, yaw] of homes) {
      if (!half) { if (free(x, z, 1.6)) grow(x, z, pick(["tree", "banana", "banana", "palm", "bush"])); continue; }
      for (const s of [-1, 1]) { const u = x + Math.cos(yaw) * s * (half + 1.6) + Math.sin(yaw) * 2.4, v = z - Math.sin(yaw) * s * (half + 1.6) + Math.cos(yaw) * 2.4; if (rnd() < 0.7 && free(u, v, 0.9)) grow(u, v, pick(["banana", "banana", "bush", "bush", "palm", "tree"])); }
    }
    for (let i = 0; i < 46; i++) {                  // on the slope before the town
      const a = -1.5 + rnd() * 0.86, r = 84 + rnd() * 26, x = Math.cos(a) * r, z = Math.sin(a) * r, kind = rnd() < 0.09 ? "tree" : pick(["banana", "bush", "bush"]);
      for (let k = 0, n = kind === "tree" ? 1 : 2 + Math.floor(rnd() * 3); k < n; k++) { const wide = kind === "banana" ? 2.6 : 4.4, u = x + (rnd() - 0.5) * wide, v = z + (rnd() - 0.5) * wide * 0.7; if (free(u, v, kind === "tree" ? 2 : 0.8) && !SK.rail.near(u, v, 9)) grow(u, v, kind); }
    }
    // Street lamps on posts along the road, as at the station, so at night it still leads there.
    const post = kit.mesh().cyl({ r: 0.09, h: 3.9, at: [0, 1.75, 0], sides: 6, color: "#2f5d57" }).box({ size: [0.11, 0.11, 0.75], at: [0, 3.55, 0.3], color: "#2f5d57" }).cyl({ r: 0.17, h: 0.6, at: [0, 0.05, 0], sides: 6, color: "#2f5d57" }).done(), glass = shape("street-lamp")[0].g;
    for (let i = 8; i < road.length - 2; i += 8) {
      const [x, z] = road[i], [u, v] = road[i + 1], l = Math.hypot(u - x, v - z), px = x - (v - z) / l * 3.3, pz = z + (u - x) / l * 3.3, yaw = Math.atan2(x - px, z - pz), y = height(px, pz);
      if (!SK.rail.near(px, pz, 1)) { put(post, px, y, pz, yaw, 1, null, key(px, pz)); put(glass, px + Math.sin(yaw) * 0.55, y + 3.0, pz + Math.cos(yaw) * 0.55, yaw, 1, { glow: 0.2 }, key(px, pz)); }
    }
    // Where the market ends: two pillars, and a sign.
    { const k = kit.mesh(); for (const x of [-4.9, 4.9]) k.box({ size: [0.9, 1.5, 0.5], at: [x, 0.75, 0], color: "#d98a5a" }).box({ size: [1.1, 0.16, 0.7], at: [x, 1.56, 0], color: "#fff1d6" });
      put(k.done(), 27, 0, -43.2, 0, 1, null, "gateTown");
      const s = kit.mesh(); for (const x of [-1, 1]) s.box({ size: [0.12, 2.9, 0.12], at: [x, 1.45, -0.08], color: "#6a4632" }); s.box({ size: [2.5, 1.12, 0.08], at: [0, 2.3, 0], color: "#1d1026" }).picture({ patch: P.town, w: 2.4, at: [0, 2.3, 0.05] }); put(s.done(), 32.6, 0, -41.4, -0.3, 1, { glow: 0.2 }, "gateTown"); lamp(31.8, 2.9, -40, 5.5, 1, 0.7, 0.4); }
    return { road, nearRoad };
  };

  const build = tools => {
    const { root, put } = tools;
    const rnd = random(4711), gold = ["#d9a552", "#cf9546", "#c98a4c"].map(hex), green = ["#8f9a4a", "#7c9048"].map(hex), blue = ["#8b8a6c", "#7f8a78"].map(hex);
    const land = G.raw();
    net(land, ROWS, COLS, net0, (x, y, z) => {
      const n = noise(x / 34 + 60, z / 34 + 60), r = Math.hypot(x, z), set = r > 215 ? blue : n > 0.6 ? green : gold; return set[Math.floor(noise(x / 40 + 90, z / 40 + 90) * set.length * 0.999)];
    }, 9);
    // The mountain: forest at its foot, moor, bare rock, then snow whose edge runs down the gullies. Its skirt dips under the hills well before it ends, or the edge comes up through them.
    const wood = hex("#6f8458"), moor = hex("#a08a6a"), rock = hex("#8d7484"), bare = hex("#7a6480"), snow = hex("#fdf6ea");
    const big = G.raw(); net(big, 30, 132, (i, j) => { const t = TAU * j / 132, d = i < 6 ? 5.7 * i : 34 + 175 * Math.pow((i - 6) / 24, 1.4); return [PEAK.x + Math.cos(t) * d, rise(t, d) - 2 - 10 * smooth(140, 172, d), PEAK.z + Math.sin(t) * d]; }, (x, y, z) => {
      const t = Math.atan2(z - PEAK.z, x - PEAK.x), tongue = noise(Math.cos(t) * 9 + 40, Math.sin(t) * 9 + 40), k = y / PEAK.h; return k > 0.84 - 0.36 * Math.pow(tongue, 1.4) ? snow : k > 0.56 ? bare : k > 0.36 ? rock : k > 0.2 ? moor : wood;
    }, 13);
    // Its older neighbour: worn down to teeth.
    const side = PEAK.a - 0.42, cx = Math.cos(side) * 285, cz = Math.sin(side) * 285; net(big, 18, 84, (i, j) => { const t = TAU * j / 84, d = 120 * Math.pow(i / 18, 1.4), teeth = smooth(44, 8, d) * 22 * (noise(Math.cos(t) * 2.4 + d / 7 + 70, Math.sin(t) * 2.4 + d / 7 + 70) - 0.35); return [cx + Math.cos(t) * d, 56 * Math.exp(-d / 46) + teeth - 2, cz + Math.sin(t) * d]; }, (x, y) => y > 40 ? bare : y > 24 ? rock : y > 13 ? moor : wood, 14);
    add(root, node({ geometry: land.done(), fixed: true, castShadow: false }), node({ geometry: big.done(), fixed: true, castShadow: false }));

    const { nearRoad } = town(tools, random(91)); SK.city.build(tools);

    // Acacias on the plain and along the hills, and a few clumps of bush.
    const kinds = [1, 2, 3, 4].map(s => G.acacia(6 + s * 0.6, s % 2 ? "#7fae45" : "#93a94a", "#4a7a3a", s)), bush = [G.clump(1.6, 0.6, "#7d9a48", "#4d7040", 3, 9), G.clump(1.3, 0.7, "#a59a4c", "#75703e", 5, 9)];
    for (let i = 0; i < 150; i++) {
      const a = rnd() * TAU, r = 90 + Math.pow(rnd(), 0.8) * 105, x = Math.cos(a) * r, z = Math.sin(a) * r, tree = i % 5 < 3;
      if (nearRoad(x, z, 7) || Math.hypot(x - TOWN.x, z - TOWN.z) < 66) continue;
      (SK.ours.inFlats(x, z, 6) || SK.rail.near(x, z, 7) || SK.city.near(x, z, tree ? 5 : 2) ? () => {} : put)(tree ? kinds[i % 4] : bush[i % 2], x, height(x, z) - (tree ? 0.15 : -0.5), z, a, (tree ? 1.0 : 1.2) + rnd() * 0.9, null, "far" + Math.floor(a / TAU * 6));
    }
  };

  SK.land = { build, ground, height };
})();
