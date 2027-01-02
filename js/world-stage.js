// The Crossroads Stage: a carpenter's stage in timber and iron, with what the town's sign painter and tailor made of it. Load after world-props.js.
// It is carried the way it looks: six posts in the ground, a beam across each pair, rafters on the beams, battens on the rafters, iron on the battens. The roof
// falls to the back and ends behind the painted board at the front. Floor, steps and the painted wall stand where people walk and play the story: don't move them.
(() => {
  "use strict";
  const SK = window.SK, { hex, TAU, random, lerp } = SK.math, G = SK.marketProps, { raw, sheet, C } = G, PI = Math.PI, M = () => SK.kit.mesh();
  const WOOD = "#8a5230", DARK = "#6f4026", PALE = "#b9794a", PLUM = "#4a2350", FIELD = ["#5f2f63", "#552a5a"], PAINT = [C.yellow, C.red, C.teal, C.cream];
  const SLOPE = 0.055, TOP = 5.65, Z_MID = -36.985, ROOF_L = 7.53;

  // s: where the floor is (js/world.js). Gives the set, the painted wall (it holds light of its own) and where the strings of bulbs are tied.
  const stage = (s, P) => {
    const k = M(), b = M(), h = s.h, W = s.x1 - s.x0, r = random(61), roofY = z => h + TOP + (z - Z_MID) * SLOPE;
    const flat = (m, pts, z, color, ink = false) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const way = a > 0 ? [...pts] : [...pts].reverse(), bend = ([p, q, r]) => (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); for (let i = 0; i < way.length && bend(way) <= 0; i++) way.push(way.shift()); // the first corner decides which way it faces
      m.face({ points: way.map(([x, y]) => [x, y, z]), color, ink }); };
    const disc = (m, x, y, R, z, color, n = 14, ink = false, squash = 1) => flat(m, Array.from({ length: n }, (_, i) => [x + Math.cos(TAU * i / n) * R, y + Math.sin(TAU * i / n) * R * squash]), z, color, ink);
    const lens = (x, z, half, wide, color, y = 0.0035) => { const n = 6, e = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; e.push([x + wide * (1 - t * t) * (1 + 0.25 * Math.sin(i * 2.3)), z + half * t]); } for (let i = n - 1; i > 0; i--) { const t = i / n * 2 - 1; e.push([x - wide * (1 - t * t), z + half * t]); } k.face({ points: e.map(([a, c]) => [a, h + y, c]).reverse(), color, ink: false }); };

    // ---- the floor: boards a hand and a half wide, each in two lengths, on a frame --------------------------------------
    k.box({ size: [W - 0.02, h - 0.09, s.z1 - s.z0 - 0.04], at: [0, (h - 0.09) / 2, (s.z0 + s.z1) / 2 - 0.01], color: PLUM });
    const n = 26, w = W / n, za = s.z0 + 0.02, zb = s.z1 + 0.02, tone = ["#b9713a", "#c27a42", "#ae6935", "#c98449", "#b5703d"];
    // Worn where feet have been: before the microphone, along the front, at the head of the steps. What lies on a board is drawn straight after it, so it has no outline.
    const worn = (x, z) => Math.max(0, 1 - Math.hypot((x + 0.9) / 2.2, (z + 35.1) / 1.0), 0.9 - Math.hypot((x - 1.8) / 2.4, (z + 34.5) / 0.7), 1 - Math.hypot((x + 4.3) / 0.9, (z + 36.5) / 1.1));
    for (let i = 0; i < n; i++) {
      const x = s.x0 + (i + 0.5) * w, cut = lerp(za, zb, [0.36, 0.62, 0.48, 0.70, 0.30][i * 3 % 5] + r() * 0.05);
      [[za, cut - 0.004], [cut + 0.004, zb]].forEach(([p, q], j) => {
        k.box({ size: [w - 0.009, 0.08, q - p], at: [x, h - 0.04, (p + q) / 2], color: tone[(i * 2 + j * 3 + (i >> 2)) % 5] });
        for (const z of j ? [cut + 0.07, zb - 0.14] : [cut - 0.07]) for (const e of [-1, 1]) k.face({ points: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, c]) => [x + e * w * 0.28 + a * 0.011, h + 0.0025, z + c * 0.011]), color: "#5b3526", ink: false });
        for (let z = p + 0.3; z < q - 0.3; z += 0.34 + r() * 0.3) { const a = worn(x, z), e = (r() - 0.5) * w * 0.45; if (r() < a) lens(x + e, z, 0.20 + a * 0.28, 0.012 + a * 0.026, "#d2935a"); else if (r() < 0.16) lens(x + e, z, 0.16 + r() * 0.2, 0.006 + r() * 0.006, "#96582f"); }
      });
    }
    // The front edge: a heavy board, rubbed pale where people sit down on it.
    k.box({ size: [W + 0.06, 0.13, 0.10], at: [0, h - 0.065, s.z1 + 0.075], color: WOOD, bevel: 0 });
    for (const [x, l] of [[-3.1, 0.7], [-0.4, 1.0], [2.6, 0.8], [4.2, 0.4]]) { const q = [[x - l / 2, h - 0.004], [x + l / 2, h - 0.004], [x + l * 0.38, h - 0.045], [x + l * 0.1, h - 0.028], [x - l * 0.22, h - 0.050]]; flat(k, q, s.z1 + 0.1275, PALE); }

    // ---- below it: twelve painted panels ----------------------------------------------------------------------------------
    const z1 = s.z1 - 0.03, m = 12, p = W / m; k.box({ size: [W + 0.02, 0.10, 0.05], at: [0, 0.07, z1 + 0.030], color: "#3a1b40" }).box({ size: [W + 0.02, 0.055, 0.045], at: [0, h - 0.185, z1 + 0.026], color: C.yellow });
    for (let i = 0; i < m; i++) {
      const x = s.x0 + (i + 0.5) * p, c = PAINT[i % 4], c2 = PAINT[(i + 1) % 4], c3 = PAINT[(i + 2) % 4], y0 = 0.14, y1 = 0.86;
      flat(k, [[x - p / 2, 0.02], [x + p / 2, 0.02], [x + p / 2, h - 0.15], [x - p / 2, h - 0.15]], z1 + 0.006, FIELD[i % 2], true);
      k.plate({ outline: [[x - 0.37, y0], [x + 0.37, y0], [x, y1]], depth: 0.03, at: [0, 0, z1 + 0.014], color: c });
      const z = z1 + 0.029; flat(k, [[x - 0.245, y0 + 0.075], [x + 0.245, y0 + 0.075], [x, y0 + 0.55]], z + 0.0025, c2); flat(k, [[x - 0.135, y0 + 0.13], [x + 0.135, y0 + 0.13], [x, y0 + 0.39]], z + 0.005, PLUM); disc(k, x, y0 + 0.205, 0.036, z + 0.0075, c3, 9);
      // Between two of them a small one hangs upside down, with a row of dots under the yellow.
      if (i) { const X = x - p / 2; flat(k, [[X - 0.17, y1 - 0.005], [X, y1 - 0.34], [X + 0.17, y1 - 0.005]], z1 + 0.010, c2, true); flat(k, [[X - 0.085, y1 - 0.05], [X, y1 - 0.215], [X + 0.085, y1 - 0.05]], z1 + 0.0125, PLUM); }
      // What shoes, rain and a football did to the paint.
      if (i % 3 !== 1) { const X = x - 0.25 + r() * 0.3, l = 0.14 + r() * 0.16; flat(k, [[X, y0 + 0.001], [X + l, y0 + 0.001], [X + l * 0.8, y0 + 0.035], [X + l * 0.45, y0 + 0.022], [X + l * 0.2, y0 + 0.055]], z + 0.0095, "#a9745a"); }
    }

    // ---- lamps along the front edge, made from cooking-oil tins cut in half --------------------------------------------------
    for (let i = 0; i < 8; i++) {
      const x = -3.5 + i, z = s.z1 - 0.06, c = [C.red, C.yellow, C.teal, C.pink, C.sky][i * 2 % 5], half = (R, y0, y1, col, ink, flip) => sheet({ nu: 8, nv: 1, both: false, flip, color: col, ink, f: (u, v) => { const a = u * PI; return [x + Math.cos(a) * R * (1 + v * 0.10), h + lerp(y0, y1, v), z + Math.sin(a) * R * (1 + v * 0.10)]; } });
      k.add(half(0.105, 0, 0.165, c, 1, true)).add(half(0.1065, 0.045, 0.125, C.cream, 2, true)).add(half(0.099, 0.0, 0.165, "#ffe7a6", 3, false)).cyl({ r: 0.03, h: 0.04, at: [x, h + 0.02, z + 0.02], sides: 7, color: C.ink }).ball({ r: 0.042, at: [x, h + 0.075, z + 0.02], sides: 7, rings: 5, color: "#fff0b8", glow: 1.6 });
      k.tube({ path: [[x - 0.116, h + 0.002, z], ...Array.from({ length: 9 }, (_, j) => { const a = PI - PI * j / 8; return [x + Math.cos(a) * 0.112, h + 0.166, z + Math.sin(a) * 0.112]; }), [x + 0.116, h + 0.002, z]], r: 0.008, sides: 4, color: "#b9c3c6" });
      if (i) k.tube({ path: [[x - 1, h + 0.012, z - 0.03], [x - 0.5, h + 0.012, z - 0.075], [x, h + 0.012, z - 0.03]], r: 0.009, sides: 4, color: C.ink });
    }

    // ---- the steps: treads on a closed case, every riser another colour ------------------------------------------------------
    const five = 5, run = (s.x0 - s.foot) / five, sw = s.s1 - s.s0, sm = (s.s0 + s.s1) / 2;
    // The worn patch of a step stays on its own half: two that cross where the boards meet tangle the ink. Its long straight edge comes first, because the first corner decides which way it faces.
    const tread = (x, y, z, i) => { const e = [], x0 = x - run / 2 - 0.033, L = Math.min(0.30 + (i % 3) * 0.06, Math.abs(z - sm) - 0.025); for (let j = 0; j <= 10; j++) { const t = j / 10 * 2 - 1; e.push([x0 + Math.pow(1 - t * t, 0.7) * 0.15 * (1 + 0.18 * Math.sin(j * 2.1 + i)), z + t * L]); } k.face({ points: [[x0, z - L], [x0, z + L], ...e.slice(1, -1).reverse()].map(([a, c]) => [a, y + 0.003, c]), color: "#d2935a", ink: false }); };
    for (let i = 0; i < five; i++) {
      const y = h * (i + 1) / five, x = s.foot + (i + 0.5) * run; k.box({ size: [run, y - 0.05, sw - 0.05], at: [x, (y - 0.05) / 2, sm], color: PLUM });
      k.box({ size: [run + 0.035, 0.05, (sw + 0.03) / 2 - 0.004], at: [x - 0.0175, y - 0.025, sm - (sw + 0.03) / 4], color: tone[i % 5] }); tread(x, y, sm - 0.42 + r() * 0.2, i); k.box({ size: [run + 0.035, 0.05, (sw + 0.03) / 2 - 0.004], at: [x - 0.0175, y - 0.025, sm + (sw + 0.03) / 4], color: tone[(i + 2) % 5] }); tread(x, y, sm + 0.40 - r() * 0.2, i);
      const fx = s.foot + i * run - 0.006, y0 = h * i / five + 0.012, y1 = y - 0.056, face = (pts, out, col, ink) => k.face({ points: pts.map(([z, v]) => [fx - out, v, sm + z]), color: col, ink }); // seen from the left
      face([[-sw / 2 + 0.05, y0], [sw / 2 - 0.05, y0], [sw / 2 - 0.05, y1], [-sw / 2 + 0.05, y1]], 0, [C.teal, C.red, C.yellow, "#8a4a9a", C.teal][i], undefined);
      for (let j = 0; j < 9; j++) { const z = (j - 4) * 0.215; face([[z - 0.07, y0 + 0.02], [z + 0.07, y0 + 0.02], [z, y1 - 0.02]], 0.003, i === 2 ? PLUM : C.cream, false); }
      
    }
    // A rail on the far side of them.
    { const z = s.s0 + 0.05, A = [s.foot + run * 0.5, h / five], B = [s.x0 - run * 0.5, h]; for (const [x, y] of [A, [(A[0] + B[0]) / 2, h * 3 / five], B]) k.box({ size: [0.07, 0.86, 0.07], at: [x, y + 0.43, z], color: C.teal }).ball({ r: 0.05, at: [x, y + 0.895, z], sides: 8, rings: 5, color: C.yellow });
      const a = Math.atan2(B[1] - A[1], B[0] - A[0]), l = Math.hypot(B[0] - A[0], B[1] - A[1]); for (const [up, t, c] of [[0.76, 0.06, PALE], [0.42, 0.045, C.yellow]]) k.box({ size: [l, t, 0.035], at: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + up, z + 0.055], rot: [0, 0, a], color: c }); }

    // ---- posts, beams, rafters, battens, iron ---------------------------------------------------------------------------------
    const X = W / 2 + 0.13, front = s.z1 - 0.14, rear = s.z0 + 0.31, middle = s.s0 - 0.28, // the middle pair stands clear of the steps
       RAFTER = 0.14, BATTEN = 0.06, under = z => roofY(z) - 0.025 - BATTEN;
    for (const z of [front, middle, rear]) for (const e of [-1, 1]) {
      const x = e * X, top = under(z) - RAFTER - 0.18, t = z === middle ? top + 0.18 : top; k.box({ size: [0.19, t, 0.19], at: [x, t / 2, z], color: C.teal });
      // Hands have worn the paint at the height of hands; the foot is splashed.
      for (const f of [-1, 1]) { const y = h + 0.35 + r() * 0.3, pts = [[-0.02, 0], [0.03, 0.06], [0.045, 0.18], [0.03, 0.31], [0.0, 0.40], [-0.03, 0.30], [-0.045, 0.15]]; k.face({ points: (f > 0 ? pts : pts.map(([a, c]) => [-a, c])).map(([a, c]) => [x + a, y + c, z + f * 0.0975]), color: "#3fb5a8", ink: false }); }
      k.box({ size: [0.30, 0.16, 0.30], at: [x, 0.08, z], color: "#a88f86" }).box({ size: [0.21, 0.05, 0.21], at: [x, h + 0.95, z], color: C.cream }).box({ size: [0.21, 0.30, 0.21], at: [x, h + 1.14, z], color: C.yellow }).box({ size: [0.21, 0.05, 0.21], at: [x, h + 1.33, z], color: C.red });
      for (const f of [0, 1]) { const at = f ? z + 0.1065 : z - 0.1065; k.face({ points: (f ? [[0, -0.085], [0.065, 0], [0, 0.085], [-0.065, 0]] : [[0, -0.085], [-0.065, 0], [0, 0.085], [0.065, 0]]).map(([a, c]) => [x + a, h + 1.14 + c, at]), color: PLUM, ink: false }); }
      for (const f of z === front ? [-1] : z === rear ? [1] : [-1, 1]) k.tube({ path: [[x, t - 0.72, z + f * 0.08], [x, t - 0.28, z + f * 0.28], [x, under(z + f * 0.62) - RAFTER + 0.02, z + f * 0.66]], r: 0.045, sides: 4, color: WOOD });
    }
    for (const z of [front, rear]) { const y = under(z) - RAFTER - 0.09; k.box({ size: [W + 0.62, 0.18, 0.15], at: [0, y, z], color: z === front ? WOOD : DARK }); for (const e of [-1, 1]) k.cyl({ r: 0.026, h: 0.02, at: [e * X, y, z + 0.085], rot: [PI / 2, 0, 0], sides: 6, color: C.iron }).box({ size: [0.05, 0.34, 0.012], at: [e * X + 0.0, y - 0.06, z + 0.103], color: C.iron }); }
    const zf = Z_MID + ROOF_L / 2, zr = Z_MID - ROOF_L / 2;
    for (let i = 0; i < 7; i++) { const x = lerp(-X, X, i / 6); k.box({ size: [0.09, RAFTER, ROOF_L - 0.16], at: [x, roofY(Z_MID) - 0.025 - BATTEN - RAFTER / 2, Z_MID], rot: [-SLOPE, 0, 0], color: i % 2 ? WOOD : DARK }); }
    for (let i = 0; i < 8; i++) { const z = lerp(zr + 0.12, zf - 0.12, i / 7); k.box({ size: [W + 1.26, BATTEN, 0.08], at: [0, roofY(z) - 0.025 - BATTEN / 2, z], rot: [-SLOPE, 0, 0], color: i % 2 ? PALE : WOOD }); }
    for (const e of [-1, 1]) k.box({ size: [0.045, 0.24, ROOF_L + 0.10], at: [e * (W / 2 + 0.735), roofY(Z_MID) - 0.05, Z_MID], rot: [-SLOPE, 0, 0], color: C.teal }).box({ size: [0.055, 0.045, ROOF_L + 0.11], at: [e * (W / 2 + 0.735), roofY(Z_MID) + 0.075, Z_MID], rot: [-SLOPE, 0, 0], color: C.yellow });
    // What keeps the sheets down in a storm.
    for (const [x, z, a] of [[-3.3, -38.9, 0.3], [2.1, -37.2, 1.2], [3.9, -39.6, 2.0]]) k.ring({ r: 0.25, tube: 0.1, at: [x, roofY(z) + 0.125, z], rot: [PI / 2 - SLOPE, 0, a], sides: 14, around: 6, color: C.tyre });
    for (const [x, z, R] of [[-1.2, -36.1, 0.17], [-4.6, -35.9, 0.15], [0.6, -39.8, 0.19], [4.7, -36.6, 0.16]]) k.ball({ r: R, squash: 0.68, at: [x, roofY(z) + R * 0.60, z], rot: [0, x, 0], sides: 7, rings: 4, color: "#a0928c" });
    const iron = [G.iron(W + 1.4, ROOF_L, "#c6d0d2", "#8c9fab", 0.4, 21), 0, roofY(Z_MID), Z_MID, 0, 1, { rx: -SLOPE }];

    // ---- the front: a painted board the whole width, the sign on it, a half sun on top -----------------------------------------
    const fz = s.z1 + 0.455, fy = h + 5.40, FW = W + 1.62, scal = []; { const q = 23, a = FW / q; for (let i = 0; i < q; i++) for (let j = 0; j < 4; j++) { const t = j / 4; scal.push([-FW / 2 + (i + t) * a, fy - Math.sin(t * PI) * 0.15]); } scal.push([FW / 2, fy]); }
    for (const e of [-1, 1]) { // the two ends of it that show beside the sign
      const o = scal.filter(q => e > 0 ? q[0] > 4.0 : q[0] < -4.0), lo = e > 0 ? o : o, x0 = lo[0][0], x1 = lo[lo.length - 1][0]; k.plate({ outline: [...lo, [x1, fy + 0.60], [x0, fy + 0.60]], depth: 0.045, at: [0, 0, fz], color: C.teal });
      k.box({ size: [Math.abs(x1 - x0) + 0.03, 0.06, 0.06], at: [(x0 + x1) / 2, fy + 0.61, fz + 0.004], color: C.yellow }); flat(k, [[x0, fy + 0.065], [x1, fy + 0.065], [x1, fy + 0.10], [x0, fy + 0.10]], fz + 0.0255, C.yellow);
      for (let i = 0; i < 4; i++) { const x = e * (4.62 + i * 0.353); disc(k, x, fy - 0.015, 0.045, fz + 0.0255, C.cream, 10); flat(k, [[x, fy + 0.17], [x + 0.13, fy + 0.33], [x, fy + 0.49], [x - 0.13, fy + 0.33]], fz + 0.0255, i % 2 ? C.red : C.cream); flat(k, [[x, fy + 0.25], [x + 0.065, fy + 0.33], [x, fy + 0.41], [x - 0.065, fy + 0.33]], fz + 0.028, i % 2 ? C.yellow : PLUM); }
      k.ball({ r: 0.085, at: [e * (FW / 2 - 0.02), fy + 0.72, fz], sides: 9, rings: 6, color: C.red }).cyl({ r: 0.05, h: 0.06, at: [e * (FW / 2 - 0.02), fy + 0.645, fz], sides: 8, color: C.yellow });
    }
    k.box({ size: [7.9, 0.10, 0.045], at: [0, fy + 0.10, fz], color: WOOD });
    const sy = h + 5.05, sz = s.z1 + 0.56, SW = 8.7, SH = 1.42, z2 = sz + 0.085; k.box({ size: [SW, SH, 0.13], at: [0, sy, sz + 0.01], color: C.ink }).picture({ patch: P.stage, w: 8.5, at: [0, sy, z2 - 0.006] });
    // Its back, which everybody on the stage looks at: raw boards, three battens, and the iron straps that hold it to the beam.
    for (let i = 0; i < 4; i++) k.box({ size: [SW - 0.06, 0.335, 0.014], at: [0, sy - SH / 2 + 0.19 + i * 0.345, sz - 0.063], color: ["#b9834e", "#c99a62", "#ad7844", "#c08c55"][i] }); for (const x of [-3.2, 0, 3.2]) k.box({ size: [0.12, SH - 0.10, 0.03], at: [x, sy - 0.02, sz - 0.083], color: DARK }).cyl({ r: 0.02, h: 0.012, at: [x, sy + 0.25, sz - 0.102], rot: [PI / 2, 0, 0], sides: 6, color: C.iron }).cyl({ r: 0.02, h: 0.012, at: [x, sy - 0.4, sz - 0.102], rot: [PI / 2, 0, 0], sides: 6, color: C.iron });
    // Its frame stands proud, with a bulb in a tin cup every half metre, along the top and down the sides.
    for (const e of [-1, 1]) { k.box({ size: [SW + 0.24, 0.13, 0.19], at: [0, sy + e * (SH / 2 + 0.005), sz + 0.05], color: e > 0 ? C.red : "#b8341f" }).box({ size: [0.13, SH - 0.12, 0.19], at: [e * (SW / 2 + 0.055), sy, sz + 0.05], color: C.red }); k.box({ size: [0.24, 0.24, 0.22], at: [e * (SW / 2 + 0.05), sy + SH / 2, sz + 0.045], color: C.yellow }).box({ size: [0.24, 0.24, 0.22], at: [e * (SW / 2 + 0.05), sy - SH / 2, sz + 0.045], color: C.yellow });
      for (const f of [-1, 1]) disc(k, e * (SW / 2 + 0.05), sy + f * SH / 2, 0.07, sz + 0.1585, C.red, 10); }
    const bulb = (x, y, c, up) => k.cyl({ r: 0.062, h: 0.05, at: up ? [x, y + 0.02, sz + 0.045] : [x, y, sz + 0.165], rot: up ? [0, 0, 0] : [PI / 2, 0, 0], sides: 8, color: C.ink }).ball({ r: 0.085, at: up ? [x, y + 0.115, sz + 0.045] : [x, y, sz + 0.235], sides: 8, rings: 6, color: ["#fff0b8", "#ff9a6b", "#8fe6dc"][c % 3], glow: 2 });
    for (let i = 0; i < 18; i++) { const x = -4.25 + i * 0.5; if (Math.abs(x) > 1.05) bulb(x, sy + SH / 2 + 0.07, i, true); } for (const e of [-1, 1]) for (let i = 0; i < 2; i++) bulb(e * (SW / 2 + 0.055), sy - 0.24 + i * 0.48, i + 1, false);
    // The half sun: the town's two roads cross in it.
    { const cy = sy + SH / 2 + 0.07, cz = sz + 0.045, arc = (R, n, f = () => 1) => Array.from({ length: n + 1 }, (_, i) => { const a = PI * i / n; return [Math.cos(a) * R * f(i), cy + Math.sin(a) * R * f(i)]; });
      k.plate({ outline: arc(0.98, 26, i => i % 2 ? 1 : 0.80), depth: 0.05, at: [0, 0, cz - 0.03], color: C.yellow }).plate({ outline: arc(0.74, 20), depth: 0.06, at: [0, 0, cz], color: C.red }).plate({ outline: arc(0.64, 20), depth: 0.03, at: [0, 0, cz + 0.03], color: "#5a2f86" }); const z = cz + 0.0475;
      for (const e of [-1, 1]) { const a = [e * 0.47, cy + 0.03], c = [-e * 0.30, cy + 0.53], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l * 0.072, ny = (c[0] - a[0]) / l * 0.072; flat(k, [[a[0] + nx, a[1] + ny], [c[0] + nx, c[1] + ny], [c[0] - nx, c[1] - ny], [a[0] - nx, a[1] - ny]], z + (e > 0 ? 0.002 : 0.0045), e > 0 ? "#e6b878" : "#f2cd92"); }
      disc(k, 0.085 * 0, cy + 0.335, 0.085, z + 0.007, C.red, 12); disc(k, 0, cy + 0.335, 0.045, z + 0.0095, C.cream, 10);
      for (let i = 0; i < 7; i++) { const a = PI * (i + 0.5) / 7; k.ball({ r: 0.052, at: [Math.cos(a) * 0.69, cy + Math.sin(a) * 0.69, cz + 0.055], sides: 7, rings: 5, color: ["#fff0b8", "#ff9a6b", "#8fe6dc"][i % 3], glow: 2 }); } }
    // Flags under the sign, tied to its two lower corners.
    const flags = [G.flagLine(8.6, 0.34, [C.yellow, C.red, C.teal, C.cream, C.pink]), -4.3, sy - SH / 2 - 0.10, sz - 0.02, 0, 1, null]; for (const e of [-1, 1]) k.ring({ r: 0.035, tube: 0.010, at: [e * 4.3, sy - SH / 2 - 0.095, sz - 0.02], sides: 8, around: 4, color: C.iron });

    // ---- curtains: real folds on a rail, a hem, and a cord --------------------------------------------------------------------------
    for (const e of [-1, 1]) {
      const cw = 1.42, ch = 4.92, x0 = e * 4.25, y = h + 5.16, z = s.z1 - 0.36, hem = 0.13, f = (u, v, out = 0) => { const g = Math.pow(v, 6), a = u * 3.5 * TAU + e; return [x0 + (u - 0.5) * cw * (1 - 0.05 * g), y - ch * (1 - v), z + Math.sin(a) * (0.046 - 0.014 * v) + Math.sin(u * 7 + v * 3) * 0.022 * (1 - v) + out]; }, sway = (u, v) => (1 - v) * 0.30;
      k.add(sheet({ nu: 44, nv: 12, patch: P[e < 0 ? "discs" : "suns"], tile: [1, 4], f: (u, v) => f(u, hem / ch + v * (1 - hem / ch)), sway: (u, v) => sway(u, hem / ch + v) })).add(sheet({ nu: 44, nv: 1, color: e < 0 ? C.cobalt : C.yellow, ink: 1, f: (u, v) => f(u, v * hem / ch), sway: (u, v) => sway(u, v * hem / ch) })).add(sheet({ nu: 44, nv: 1, color: C.red, ink: 1, f: (u, v) => { const q = f(u, 1 + v * 0.016); return q; } }));
      k.cyl({ r: 0.022, h: 1.72, at: [x0, y + 0.12, z], rot: [0, 0, PI / 2], sides: 7, color: "#c9a05a" }); for (const q of [-1, 1]) k.ball({ r: 0.045, at: [x0 + q * 0.87, y + 0.12, z], sides: 8, rings: 5, color: "#c9a05a" }).box({ size: [0.03, under(front) - RAFTER - 0.16 - y - 0.12, 0.03], at: [x0 + q * 0.78, (under(front) - RAFTER - 0.16 + y + 0.12) / 2, z + 0.0], color: C.ink }).box({ size: [0.03, 0.03, 0.20], at: [x0 + q * 0.78, under(front) - RAFTER - 0.15, z + 0.08], color: C.ink });
      for (let i = 0; i < 6; i++) k.ring({ r: 0.040, tube: 0.008, at: [x0 + (i - 2.5) * 0.245, y + 0.10, z], rot: [0, PI / 2, 0], sides: 8, around: 4, color: "#e6c27a" });
    }

    // ---- five lamps over the front, in paint tins ------------------------------------------------------------------------------------
    { const y = h + 5.02, z = s.z1 - 0.95; k.cyl({ r: 0.028, h: 6.7, at: [0, y + 0.10, z], rot: [0, 0, PI / 2], sides: 7, color: C.iron }); for (const x of [-3.1, 0, 3.1]) k.tube({ path: [[x, y + 0.10, z], [x, under(z) - 0.02, z]], r: 0.012, sides: 4, color: C.ink });
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.35, a = 0.62, at = d => [x, y - 0.06 - Math.cos(a) * d, z - Math.sin(a) * d], c = [C.sky, C.red, C.yellow, C.teal, C.pink][i]; k.cyl({ r: 0.118, h: 0.27, at: at(0.12), rot: [a, 0, 0], sides: 11, color: c }).cyl({ r: 0.121, h: 0.10, at: at(0.13), rot: [a, 0, 0], sides: 11, color: C.cream, open: true }).cyl({ r: 0.132, h: 0.03, at: at(0.255), rot: [a, 0, 0], sides: 11, color: C.ink }).cyl({ r: 0.105, h: 0.012, at: at(0.274), rot: [a, 0, 0], sides: 11, color: ["#ffd98a", "#ff9ab0", "#fff0b8", "#ffd98a", "#9fe6e0"][i], glow: 0.9 });
        k.tube({ path: [[x - 0.13, y - 0.12, z - 0.05], [x - 0.13, y + 0.05, z], [x, y + 0.13, z], [x + 0.13, y + 0.05, z], [x + 0.13, y - 0.12, z - 0.05]], r: 0.011, sides: 4, color: C.ink }); if (i) k.tube({ path: [0, 0.25, 0.5, 0.75, 1].map(t => [x - 1.35 * t, y + 0.14 - 0.5 * t * (1 - t), z + 0.03]), r: 0.010, sides: 4, color: C.ink }); } }

    // ---- the microphone and its cable ------------------------------------------------------------------------------------------------
    { const x = -1.5, z = s.z1 - 0.9; k.lathe({ points: [[0, 0], [0.17, 0], [0.165, 0.022], [0.06, 0.045], [0.026, 0.07], [0, 0.07]], at: [x, h, z], sides: 14, color: C.ink }).tube({ path: [[x, h + 0.05, z], [x, h + 0.86, z]], r: 0.018, sides: 7, color: C.steel }).cyl({ r: 0.027, h: 0.07, at: [x, h + 0.87, z], sides: 8, color: C.ink }).tube({ path: [[x, h + 0.88, z], [x, h + 1.35, z], [x + 0.045, h + 1.455, z + 0.055]], r: 0.0135, sides: 6, color: C.steel });
      k.tube({ path: [[x + 0.035, h + 1.43, z + 0.04], [x + 0.10, h + 1.515, z + 0.145]], r: [0.017, 0.025], sides: 7, color: C.ink }).ball({ r: 0.056, at: [x + 0.125, h + 1.545, z + 0.185], sides: 9, rings: 7, color: "#8d98a3" }).ring({ r: 0.056, tube: 0.007, at: [x + 0.125, h + 1.545, z + 0.185], rot: [-0.75, 0.55, 0], sides: 10, around: 4, color: C.ink });
      k.tube({ path: [[x + 0.035, h + 1.43, z + 0.03], [x - 0.03, h + 1.28, z + 0.02], [x + 0.03, h + 1.0, z + 0.02], [x - 0.028, h + 0.6, z + 0.018], [x - 0.03, h + 0.25, z + 0.02], [x - 0.06, h + 0.035, z + 0.17], [x - 0.22, h + 0.011, z + 0.34], [x - 0.85, h + 0.011, z + 0.55], [x - 1.55, h + 0.011, z + 0.50], [x - 2.1, h + 0.011, z + 0.28], [x - 2.3, h + 0.011, z + 0.02]], r: 0.0095, sides: 5, color: C.ink }); k.box({ size: [0.05, 0.004, 0.16], at: [x - 1.2, h + 0.0225, z + 0.525], color: C.steel }); } // to the left: the evening's cables (js/evening.js) go to the right

    // ---- the painted wall ---------------------------------------------------------------------------------------------------------------
    { const z = s.z0 + 0.2, BW = W + 0.4, y0 = h + 0.1; b.box({ size: [BW, 5.2, 0.2], at: [0, h + 2.6, s.z0 + 0.1], color: "#6a3a86" });
      const ray = (a, c, R, out, color, R0 = 0) => { const lim = (t, q) => [Math.max(-4.98, Math.min(4.98, Math.cos(t) * q)), y0 + Math.max(0, Math.min(4.9, Math.sin(t) * q))]; flat(b, R0 ? [lim(a, R0), lim(a, R), lim(c, R), lim(c, R0)] : [[0, y0], lim(a, R), lim(c, R)], z + out, color, out < 0.006); };
      for (let i = 0; i < 11; i++) { const a = PI * (i + 0.22) / 11, c = PI * (i + 0.78) / 11, t = (a + c) / 2; ray(a, c, 4.7, 0.005, i % 2 ? "#d98a4a" : "#c9624a"); ray(t, c, 4.7, 0.0075, i % 2 ? "#e39c58" : "#d4705a", 0.01); disc(b, Math.cos(t) * 4.98 > 4.7 ? 4.7 : Math.cos(t) * 4.98 < -4.7 ? -4.7 : Math.cos(t) * 4.98, y0 + Math.min(4.78, Math.sin(t) * 4.98), 0.085, z + 0.0075, i % 2 ? "#c9624a" : "#e0b04e", 12); }
      // The sun they come from, in rings.
      for (const [i, [R, c]] of [[1.55, "#4a2468"], [1.43, "#e0b04e"], [1.16, "#c9503e"], [0.90, "#e8c98a"], [0.64, "#d98a4a"]].entries()) flat(b, Array.from({ length: 21 }, (_, j) => [Math.cos(PI * j / 20) * R, y0 + Math.sin(PI * j / 20) * R]), z + 0.010 + i * 0.0025, c);
      for (let i = 0; i < 13; i++) { const t = PI * (i + 0.5) / 13; disc(b, Math.cos(t) * 1.295, y0 + Math.sin(t) * 1.295, 0.055, z + 0.0155, "#6a3a86", 9); }
      // The joints of the six sheets, a skirting, a frame with diamonds, and corners where the boards show.
      for (let i = 1; i < 6; i++) flat(b, [[-BW / 2 + i * BW / 6 - 0.004, h + 0.1], [-BW / 2 + i * BW / 6 + 0.004, h + 0.1], [-BW / 2 + i * BW / 6 + 0.004, h + 5.05], [-BW / 2 + i * BW / 6 - 0.004, h + 5.05]], z + 0.0265, "#4a2468");
      b.box({ size: [BW, 0.10, 0.03], at: [0, h + 0.05, z + 0.015], color: "#3f1f58" }).box({ size: [BW + 0.04, 0.11, 0.27], at: [0, h + 5.20, s.z0 + 0.11], color: "#e0b04e" }); for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 0.4; flat(b, [[x, h + 5.155], [x + 0.07, h + 5.20], [x, h + 5.245], [x - 0.07, h + 5.20]], s.z0 + 0.2475, i % 2 ? "#c9503e" : "#4a2468"); }
      for (const [x, y, q, t] of [[-4.95, h + 0.12, 1, 0.30], [4.95, h + 0.12, -1, 0.42], [1.9, h + 0.12, 1, 0.20], [-1.9, h + 4.85, 1, 0.16]]) { flat(b, [[x, y], [x + q * t, y], [x + q * t * 0.72, y + t * 0.22], [x + q * t * 0.5, y + t * 0.20], [x + q * t * 0.3, y + t * 0.62], [x, y + t * 0.9]], z + 0.029, "#bd8a52"); } }

    return { set: [[k.done(), 0, 0, 0, 0, 1, null], iron, flags], back: b.done(), ties: [[-FW / 2 + 0.25, fy + 0.46, fz + 0.03], [FW / 2 - 0.25, fy + 0.46, fz + 0.03]] };
  };
  SK.stageSet = stage;
})();
