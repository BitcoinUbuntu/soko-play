// The last evening at the stage: a table with a cash box and a man in a red shirt, Mzee Kito beside his blackboard with
// Chisomo on the ground by him, a crowd, a queue, and behind them Bosco's coffee lorry parked across the front of a white van.
// All of it is built with the market and kept out of sight. It comes and goes as one thing, and never while it is in the picture.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, random } = SK.math, PI = Math.PI, STAGE = { x: 0, z: -36 };
  const facing = (x, z, tx = STAGE.x, tz = STAGE.z) => Math.atan2(tx - x, tz - z);

  // ---- What stands there: model, x, z, height, yaw, other colours ----
  const PLAIN = { "245,185,46": "#f1ede2", "31,156,146": "#8d97a1", "216,67,58": "#8d97a1", "207,58,48": "#3f3b48" }; // the taxi without its band, its gems and its red flaps
  const TABLE = { x: -4.7, z: -31.5, yaw: 0.10 }, BOARD = { x: 5.7, z: -31.7, yaw: -0.42 }, LORRY = { x: -1.9, z: -18.7, yaw: PI }, VAN = { x: 2.05, z: -19.3, yaw: -PI / 2 + 0.03 }, MIXER = { x: 2.90, y: 1.1, z: -33.84 }; // the last: on the front edge of the stage, to be worked from the ground
  const GOAT = [STAGE.x - 1.32, STAGE.z + 3.16, PI + 0.10]; // where Bosco's goat lies down: against PoWBoT's left wheel
  const by = (at, x, z) => [at.x + x * Math.cos(at.yaw) + z * Math.sin(at.yaw), at.z - x * Math.sin(at.yaw) + z * Math.cos(at.yaw)]; // x to its left as it faces you, z out to its front
  const THINGS = [
    ["table", TABLE.x, TABLE.z, 0, TABLE.yaw], ["cashbox", ...by(TABLE, -0.22, 0.02), 0.70, TABLE.yaw + 0.06], ["stool-red", ...by(TABLE, 0, -0.74), 0, 0],
    ["blackboard", BOARD.x, BOARD.z, 0, BOARD.yaw], ["lorry", LORRY.x, LORRY.z, 0, LORRY.yaw], ["van-white", VAN.x, VAN.z, 0, VAN.yaw, PLAIN],
    ["mixer", MIXER.x, MIXER.z, MIXER.y, 0]
  ];
  // Nobody walks through them: middle, half the width, half the depth, turn.
  const SOLID = [[...by(TABLE, 0, -0.3), 0.72, 0.68, TABLE.yaw], [BOARD.x, BOARD.z, 0.92, 0.28, BOARD.yaw], [LORRY.x, LORRY.z, 1.2, 3.25, LORRY.yaw], [VAN.x, VAN.z, 0.9, 2.2, VAN.yaw], SK.eveningHands.SOLID];

  // ---- Mzee Kito and Chisomo. While the evening stands, this is where they are to be found and spoken to ----
  const kito = { x: 4.1, z: -31.05 }, chiso = { x: 3.1, z: -30.75 };
  const SEATS = { kito: { ...kito, yaw: facing(kito.x, kito.z, 0.6, -36) }, chiso: { ...chiso, yaw: facing(chiso.x, chiso.z, 0.2, -36) } };
  SEATS.kito.front = { x: SEATS.kito.x + Math.sin(SEATS.kito.yaw) * 1.9, z: SEATS.kito.z + Math.cos(SEATS.kito.yaw) * 1.9 };

  // ---- The people: where, what they do, and what they look like where that matters ----
  const FOLK = [];
  const man = (x, z, yaw, o = {}) => FOLK.push({ x, z, yaw, act: "watch", ...o });
  { const [x, z] = by(TABLE, 0, -0.74); man(x, z, TABLE.yaw, { act: "sit", seat: 0.45, sit: true, fem: false, face: 3, wear: "crop", cloth: "#d8352a", print: 0 }); }
  { const [x, z] = by(LORRY, 0.10, 2.955); man(x, z, LORRY.yaw, { act: "sit", up: 0.745, seat: 0.715, step: 0.235, sit: true, fem: false, face: 6, wear: "straw", cloth: "#d8432f", print: 0, peels: true }); } // Bosco, on the bonnet with his feet on the bumper, peeling an onion
  // The crowd: two rows on an arc with gaps to walk through, and a few at the sides. Turned to the stage, not one of them quite straight.
  { const r = random(37), ring = (from, to, n, dist, skip, kids) => { for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const a = from + (to - from) * i / (n - 1) + (r() - 0.5) * 0.045, d = dist + (r() - 0.5) * 0.45, x = STAGE.x + Math.sin(a) * d, z = STAGE.z + Math.cos(a) * d; man(x, z, facing(x, z) + (r() - 0.5) * 0.3, { fem: i % 2 === 0, kid: kids.includes(i) }); } };
    ring(-0.56, 0.60, 11, 11.4, [5], [3, 8]); ring(-0.46, 0.54, 9, 12.6, [3, 5], []); ring(0.36, 0.66, 5, 13.8, [], [2]); ring(-0.56, -0.36, 3, 13.8, [], []); }
  for (const [x, z, o] of [[6.9, -29.5, { fem: true }], [7.7, -28.7, { fem: false }], [7.9, -30.6, { fem: false, kid: true }], [8.7, -29.9, { fem: true }]]) man(x, z, facing(x, z, 0, -36.5), o);
  man(4.1, -26.9, facing(4.1, -26.9), { fem: false, face: 5, wear: "cap", cloth: "#6b7f4a", print: 0 }); // Baba Tunde, near Sunday
  // The queue, from the table outwards. Until it forms its first seven stand in the crowd: `from` is their place there. The rest of the
  // way is where it grows: between the stalls and past the baobab, 46 metres, until it reaches Njeri's.
  const FIRST = [[-4.62, -30.45], [-5.02, -29.66], [-5.54, -28.92], [-6.12, -28.2], [-6.78, -27.54], [-7.5, -26.96], [-8.28, -26.5]], FROM = [[-6.0, -28.9], [-6.9, -29.4], [-6.6, -28.3], [-7.6, -28.6], [-7.3, -27.6], [-8.3, -27.8], [-8.1, -26.9]];
  const WAY = [[-8.28, -26.5], [-9.16, -24.54], [-10.04, -22.58], [-10.92, -20.62], [-11.79, -18.67], [-12.65, -16.72], [-13.51, -14.77], [-13.91, -12.71], [-14.28, -10.65], [-14.99, -8.73], [-15.52, -6.76], [-15.68, -4.71], [-15.64, -2.66], [-15.59, -0.62], [-15.51, 1.39], [-15.41, 3.39], [-15.3, 5.37], [-15.22, 7.33], [-15.17, 9.27], [-15.12, 11.2], [-15.07, 13.12], [-15.74, 14.93], [-16.78, 16.58], [-17.3, 17.4]];
  const QUEUE = FIRST.map(q => [...q]);
  { const r = random(53); let left = 0.92; for (let i = 1; i < WAY.length; i++) { const [ax, az] = WAY[i - 1], [bx, bz] = WAY[i], l = Math.hypot(bx - ax, bz - az); let d = left; for (; d < l; d += 0.86 + r() * 0.16) { const o = (r() - 0.5) * 0.2; QUEUE.push([ax + (bx - ax) * d / l + (bz - az) / l * o, az + (bz - az) * d / l - (bx - ax) / l * o]); } left = d - l; } }
  QUEUE.forEach((q, i) => { const [tx, tz] = i ? QUEUE[i - 1] : [TABLE.x, TABLE.z]; q[2] = facing(q[0], q[1], tx, tz); });
  FIRST.forEach((q, i) => { const [x, z] = FROM[i]; man(x, z, facing(x, z), { fem: i % 3 !== 1, first: true }); });
  // Who joins, the nearest to its end first; and whoever comes from the rest of the market, only for the longest queue.
  const JOIN = FOLK.map((f, i) => ({ f, i })).filter(({ f }) => f.act === "watch" && !f.first).sort((a, b) => Math.hypot(a.f.x + 9, a.f.z + 24) - Math.hypot(b.f.x + 9, b.f.z + 24)).map(({ i }) => i);
  for (let i = FIRST.length + JOIN.length; i < QUEUE.length - 1; i++) { const [x, z, yaw] = QUEUE[i]; man(x, z, yaw, { fem: i % 2 === 0, late: true }); } // one fewer than there are places: Adjoa stands in it too
  // Bosco once he has climbed down, behind the Professor at the blackboard. He comes last, so that everybody else keeps the looks they had.
  { const [x, z] = by(BOARD, 2.15, -0.10); man(x, z, facing(x, z, ...by(BOARD, 1.2, 0.5)), { fem: false, face: 6, wear: "straw", cloth: "#d8432f", print: 0, out: true }); }
  // The man at the back who nearly goes home, his basket on the ground beside him.
  const LEAVER = [3.3, -22.3, facing(3.3, -22.3)]; man(...LEAVER, { fem: false, face: 1, wear: "crop", cloth: "#4f9a6a", print: 0, leaves: true });
  for (const f of SK.eveningHands.FOLK) FOLK.push(f); for (const f of SK.eveningMorning.CHOIR) FOLK.push(f); for (const f of SK.marketPeople.FOLK) FOLK.push(f); // and those who come for the hands (js/evening-hands.js): last, for the same reason

  // ---- Building ----
  // All of it, or what is there the morning after: the table, empty but for a paper pinned to it (`"left"`, the bad ending), or the
  // blackboard with every name on it, under a sheet of plastic (`"names"`).
  const build = ({ root, G }) => {
    const group = node({ visible: false }), gone = [], tables = [], wheels = [], mixer = {}; let lorry = null, slate = null, box = null, stool = null; const solids = SOLID.map(([x, z, hw, hd, yaw]) => ({ x, z, hw, hd, c: Math.cos(yaw), s: Math.sin(yaw), r: 0, off: true }));
    const dress = g => G.merge([G.place(g, 0, 0, 0, 0, 1, { glow: 0.2 })]);
    for (const [name, x, z, y, yaw, swap] of THINGS) {
      const stand = node({ position: vec(x, y, z), rotation: vec(0, yaw, 0) }); add(group, stand);
      (name !== "table" && name !== "stool-red" ? gone : tables).push(stand);
      if (name === "stool-red") stool = stand;
      if (name === "cashbox") { const [money, names] = SK.eveningCash.split(SK.ours.shape(name).find(s => !s.name).g), book = node({ position: vec(x, y, z), rotation: vec(0, yaw, 0) }); add(stand, node({ geometry: dress(money) })); add(book, node({ geometry: dress(names) })); add(group, book); gone.push(book); box = stand; continue; }
      for (const s of SK.ours.shape(name, swap)) {
        const part = node({ geometry: s.name === "Lamps" ? G.merge([G.place(s.g, 0, 0, 0, 0, 1, { glow: 0.9 })]) : dress(s.g) }); if (!s.name) { add(stand, part); continue; }
        const axle = node({ matrix: s.home }); add(axle, part); add(stand, axle); if (/wheel/.test(s.name)) wheels.push(part); if (name === "mixer") { mixer[s.name] = part; mixer.at = [x + s.home[12], y + s.home[13], z + s.home[14]]; mixer.press = s.name === "Switch" ? mixer.at : mixer.press; }
      }
      if (name === "lorry") lorry = stand; if (name === "blackboard") slate = stand;
    }
    // Vusi's cables along the boards: from his desk to the loudspeaker behind it, and to the microphone.
    {
      const c = SK.clay.clay(), X = MIXER.x, Z = MIXER.z, y = MIXER.y + 0.014;
      const bent = P => { const o = [], at = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6; o.push([0, 1, 2].map(a => { const [p, q, u, v] = [at(i - 1)[a], at(i)[a], at(i + 1)[a], at(i + 2)[a]]; return Math.max(a === 1 ? y : -99, 0.5 * (2 * q + (u - p) * t + (2 * p - 5 * q + 4 * u - v) * t * t + (3 * q - p - 3 * u + v) * t * t * t)); })); } return [...o, P[P.length - 1]]; };
      c.tube({ path: bent([[X + 0.05, y + 0.13, Z - 0.21], [X + 0.055, y + 0.05, Z - 0.29], [X + 0.12, y, Z - 0.42], [X + 0.38, y, Z - 0.52], [X + 0.62, y, Z - 0.86], [X + 1.00, y, Z - 1.10]]), r: 0.0095, sides: 6, color: "#4f8fd9", id: 190 });
      c.tube({ path: bent([[X - 0.05, y + 0.13, Z - 0.21], [X - 0.055, y + 0.05, Z - 0.28], [X - 0.16, y, Z - 0.38], [X - 0.62, y, Z - 0.22], [X - 1.40, y, Z + 0.06], [X - 2.40, y, Z + 0.02], [X - 3.40, y, Z + 0.09], [X - 4.05, y, Z - 0.14], [X - 4.30, y, Z - 0.52]]), r: 0.0095, sides: 6, color: "#ee8a2c", id: 193 });
      const wires = node({ geometry: c.done() }); add(group, wires); gone.push(wires);
    }
    // Adjoa's tin beside the Professor's shoes, once she has put it there.
    const tin = node({ geometry: tinShape(), position: vec(TIN[0], TIN[1], TIN[2]), rotation: vec(0, 0.6, 0), visible: false }); add(group, tin);
    // Mulenga's loudspeaker on the stage, his tape player on it and the wire between them, once he has brought them.
    const loud = node({ position: vec(LOUD.x, 1.1, LOUD.z), rotation: vec(0, LOUD.yaw, 0), visible: false }); let cone = null; add(group, loud);
    for (const s of SK.ours.shape("speaker-bass")) { const part = node({ geometry: dress(s.g) }); if (!s.name) { add(loud, part); continue; } const axle = node({ matrix: s.home }); add(axle, part); add(loud, axle); cone = part; }
    const tapes = node({ position: vec(...LOUD.player), rotation: vec(0, LOUD.turn, 0) }); add(loud, tapes); for (const s of SK.ours.shape("radio-cassette")) add(tapes, node({ geometry: dress(s.g) }));
    add(loud, node({ geometry: SK.clay.clay().tube({ path: [[-0.10, 0.90, -0.03], [-0.20, 0.87, -0.05], [-0.31, 0.815, -0.02], [-0.392, 0.79, 0.02], [-0.415, 0.66, 0.03], [-0.40, 0.47, 0.01], [-0.36, 0.40, 0]], r: 0.0085, sides: 6, color: "#ee8a2c", id: 193 }).done() }));
    const paper = node({ position: vec(TABLE.x, 0, TABLE.z), rotation: vec(0, TABLE.yaw, 0), geometry: SK.kit.mesh().picture({ patch: SK.marketPaint().saturday, w: 0.50, at: [0.04, 0.545, 0.366], rot: [0, 0, 0.05] }).done() });
    add(group, paper); add(root, group);
    const board = SK.eveningBoard.build(slate), sheet = SK.eveningBoard.sheet(slate);
    // Ziada's tin on her bench, across its end: open the morning after the bad ending, tied shut with wire from then on.
    const [open, shut] = ["ziada-tin-open", "ziada-tin-shut"].map(name => { const n = node({ position: vec(-13.245, 0.92, 33.495), rotation: vec(0, PI / 2, 0), geometry: dress(SK.ours.shape(name).find(s => !s.name).g), visible: false }); add(root, n); return n; });
    const goat = SK.eveningGoat.create({ root: group, shape: SK.ours.shape, dress, bed: GOAT }); solids.push(goat.solid);
    const show = up => { const all = !!up && up !== "left"; group.visible = !!up; paper.visible = up === "left"; for (const n of gone) n.visible = all; if (up === "names") { for (const n of group.children) n.visible = n === slate; } else for (const n of tables) n.visible = !!up; slate.visible = all || up === "names"; sheet.visible = up === "names"; if (up === "names") tin.visible = false; solids.forEach((s, i) => { s.off = !(all || i === (up === "left" ? 0 : up === "names" ? 1 : -1)); }); };
    return { solids, show, moves: { lorry, box, stool, wheels, tin, board, open, shut, loud, cone, mixer, goat } };
  };
  // What Adjoa carries: the blue tin from her chop bar, and a roll of banknotes with a rubber band.
  const TIN = [-0.40, 1.1, -35.52];
  const LOUD = { x: -3.15, z: -34.5, yaw: 0.12, player: [0.10, 0.795, 0.02], turn: 0.06 }; // on the stage, left of the microphone
  let tinOf = null, rollOf = null;
  const tinShape = () => tinOf ||= dressed("tin");
  const dressed = name => { const G = SK.marketProps; return G.merge([G.place(SK.ours.shape(name).find(s => !s.name).g, 0, 0, 0, 0, 1, { glow: 0.2 })]); };
  const rollShape = () => rollOf ||= (() => { const c = SK.clay.clay(); c.cyl({ r: 0.021, h: 0.124, sides: 12, at: [0, 0, 0], color: "#a9c48f", id: 190 }); c.cyl({ r: 0.0225, h: 0.012, sides: 12, at: [0, 0.006, 0], color: "#c9472f", id: 191 }); c.cyl({ r: 0.013, h: 0.126, sides: 10, at: [0.003, 0, 0], color: "#6f9468", id: 192 }); return c.done(); })();

  // A broom as they are made in Nigeria: no stick, only the ribs of palm leaves, tied together near the top. It points along z, and he holds it at 0.
  let broomOf = null;
  const broomShape = () => broomOf ||= (() => {
    const c = SK.clay.clay(), r = random(71), TONES = ["#d9b56c", "#c79a52", "#b98745", "#e3c583"];
    c.tube({ path: [[0, 0, -0.13], [0, 0, 0.05], [0, 0, 0.40], [0, 0, 0.70]], r: [0.017, 0.018, 0.030, 0.040], sides: 9, color: "#b98745", id: 190 });
    for (let i = 0; i < 34; i++) { const a = i * 2.39996, k = Math.sqrt((i + 6) / 40), q = 0.017 + 0.004 * k, w = 0.026 + 0.052 * k, x = Math.cos(a), y = Math.sin(a), l = 0.70 + r() * 0.12, b = (r() - 0.5) * 0.02; c.tube({ path: [[x * q, y * q, -0.14 - r() * 0.03], [x * q, y * q, 0.06], [x * (q + w * 0.42), y * (q + w * 0.42), 0.38], [x * (q + w) + b, y * (q + w) - b, l]], r: [0.0048, 0.0052, 0.0050, 0.0030], sides: 4, color: TONES[i % 4], id: 190 }); }
    for (const [z, k] of [[-0.075, 0.0265], [-0.060, 0.0268], [0.085, 0.0300]]) c.cyl({ r: k, h: 0.013, sides: 12, at: [0, 0, z], rot: [PI / 2, 0, 0], color: "#7a3b26", id: 191 });
    return c.done();
  })();
  // Sunday's red towel once it is off his shoulder: a net of points, laid anew whenever it moves. It hangs from his fingers, or lies on a round head.
  const towel = () => {
    const NU = 8, NV = 16, W = NU + 1, N = W * (NV + 1), F = SK.kit.FLOATS, d = new Float32Array(N * 2 * F), I = [], P = new Float32Array(N * 3), RED = SK.math.hex("#b3202f"), CREAM = SK.math.hex("#fff1d6"), V = [0, 0, 0];
    for (let s = 0; s < 2; s++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const o = (s * N + j * W + i) * F, c = j === 1 || j === NV - 1 ? CREAM : RED; for (let a = 0; a < 3; a++) d[o + 6 + a] = c[a]; d[o + 9] = 0.2; d[o + 10] = 190; d[o + 12] = d[o + 13] = -1; }
    for (let s = 0; s < 2; s++) for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = s * N + j * W + i, b = a + 1, c = a + W, e = c + 1; I.push(...(s ? [a, c, b, b, c, e] : [a, b, c, b, e, c])); }
    const geometry = { data: d, index: Uint32Array.from(I), count: I.length, version: 0, x: 0, y: 1.1, z: 0.3, r: 1 }, LONG = 0.36, HALF = 0.088, R = 0.352;
    // `at`: where his fingers hold it; `on`: the head, the way up from its middle to his hand, and the way of his fingers; `k`: 0 hanging, 1 on the head.
    const lay = (at, on, k, t) => {
      let s = null; if (on) { const { up: u, f } = on; s = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]; }
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const u = i / NU * 2 - 1, v = j / NV, o = (j * W + i) * 3, open = 0.30 + 0.70 * Math.sqrt(v), fold = Math.sin(u * 7.5 + 0.6), sway = Math.sin(t * 2.1) * 0.012 * v * v;
        V[0] = at[0] + u * HALF * open * 0.9 + sway; V[1] = at[1] + 0.012 - v * LONG; V[2] = at[2] + fold * 0.016 * (0.4 + 0.6 * v) - 0.02 * v;
        if (k > 0) { // over the crown: the middle under his hand, both ends hanging a little way down
          const a = (v - 0.45) * 0.27, b = u * HALF * (1.05 - 0.25 * Math.abs(v - 0.45)), l = Math.hypot(a, b) || 1e-5, w = l / R, c = Math.cos(w), q = Math.sin(w) / l, h = R + 0.011 + Math.max(0, l - 0.055) * (0.10 + 0.07 * Math.sin(u * 8 + v * 5));
          for (let n = 0; n < 3; n++) V[n] += (on.mid[n] + (on.up[n] * c + (on.f[n] * a + s[n] * b) * q) * h - V[n]) * k;
        }
        P[o] = V[0]; P[o + 1] = V[1]; P[o + 2] = V[2];
      }
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const o = (j * W + i) * 3, l = i ? o - 3 : o, r = i < NU ? o + 3 : o, a = j ? o - W * 3 : o, b = j < NV ? o + W * 3 : o, ux = P[r] - P[l], uy = P[r + 1] - P[l + 1], uz = P[r + 2] - P[l + 2], vx = P[b] - P[a], vy = P[b + 1] - P[a + 1], vz = P[b + 2] - P[a + 2];
        let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const q = 1 / (Math.hypot(x, y, z) || 1); x *= q; y *= q; z *= q;
        for (let s = 0; s < 2; s++) { const g = (s * N + j * W + i) * F, m = s ? -1 : 1; d[g] = P[o] + x * m * 0.004; d[g + 1] = P[o + 1] + y * m * 0.004; d[g + 2] = P[o + 2] + z * m * 0.004; d[g + 3] = x * m; d[g + 4] = y * m; d[g + 5] = z * m; }
      }
      geometry.version++;
    };
    // The same towel on his shoulder is part of his clothes: shown, or folded away to nothing.
    let mine = null, there = true;
    const worn = (c, on) => {
      if (there === on) return; there = on; const g = c.flesh.geometry, D = g.data;
      if (!mine) { mine = []; const id = +Object.entries(c.flesh.model.pieces.body.parts).find(([, n]) => n === "Towel")[0]; for (let v = 0; v < D.length; v += F) if (D[v + 10] === id) mine.push([v, D[v], D[v + 1], D[v + 2]]); }
      for (const [v, x, y, z] of mine) { D[v] = on ? x : 0; D[v + 1] = on ? y : 1.2; D[v + 2] = on ? z : 0; } g.version++;
    };
    return { geometry, lay, worn };
  };

  // ---- Coming and going ----
  // `want` asks; `update` waits until neither the stage nor the two empty places can be seen, or does it at once when told to.
  const direct = ({ world, people, where, you, click }) => {
    const { crowd, cast } = people, folk = crowd.evening, own = world.stalls.kito, kept = own && { x: own.x, z: own.z, yaw: own.yaw, front: own.front }, home = {};
    let on = "", asked = "", inLine = 0, turns = 0;
    const first = folk.filter(p => p.first), JOINS = JOIN.map(i => folk[i]), late = folk.filter(p => p.late), MOST = 24;
    // Whoever is in the queue, or would be next, in this order. While the traders stand at the stage, Adjoa is the third.
    let all = [...first, ...JOINS, ...late];

    // ---- Adjoa in the queue, with her tin under one arm and the banknotes in her other hand ----
    const adjoa = cast.adjoa, tin = node({ geometry: tinShape(), visible: false }), roll = node({ geometry: rollShape(), visible: false }); add(adjoa.body, tin, roll);
    const DESK = (([x, z]) => [x, z, facing(x, z, ...by(TABLE, -0.22, 0))])(by(TABLE, -0.34, 0.66)); // at the table, before the cash box
    const hers = { row: null, holds: "", reach: 0, aside: 0 }; // holds: "" nothing, "tin", "both"; reach: how far the roll is out over the cash box
    const unit = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
    const load = (r, t, talks) => {
      const D = SK.move.drift; tin.position.x = 0.232; tin.position.y = 1.015; tin.position.z = 0.165; tin.rotation.x = 0.10; tin.rotation.z = -0.10; tin.rotation.y = 0.5;
      r.plant(1, [[0.262, 1.055, 0.268], unit([-0.93, -0.05, -0.12]), unit([-0.25, -0.12, -1]), "lap", 1.5]);
      if (hers.holds !== "both") return;
      const k = hers.reach, w = talks ? D(t * 1.6, 3) * 0.035 : D(t * 0.4, 3) * 0.008, p = [-0.150 + 0.10 * k, 1.150 - 0.055 * k + w, 0.300 + 0.215 * k];
      r.touch(-1, p, unit([0.30, 0.55 - 0.5 * k, 0.80]), unit([0.86, -0.25 - 0.4 * k, -0.15]), "pinch", 0.8); if (!talks) r.gaze(-0.10, 0.42);
      r.after = () => { const [x, y, z] = r.pinch(-1); roll.position.x = x; roll.position.y = y; roll.position.z = z; roll.rotation.x = 0.25 + k * 0.9; roll.rotation.z = -0.25; };
    };
    const hold = what => { hers.holds = what; hers.reach = 0; tin.visible = !!what; roll.visible = what === "both"; adjoa.load = what ? load : null; };
    const stands = (x, z, yaw) => { const n = adjoa.node; n.position.x = x; n.position.z = z; n.position.y = world.groundAt(x, z); n.rotation.y = yaw; hers.yaw = yaw; };

    // ---- Ziada and her tin: tied shut under her arm, or open in both arms, its lid under it ----
    const ziada = cast.ziada, [under, held] = ["ziada-tin-shut", "ziada-tin-held"].map(name => { const n = node({ geometry: dressed(name), visible: false }); add(ziada.body, n); return n; });
    const BESIDE = [0.42, -32.55], UP = [-0.55, -34.25], z = { row: null, at: "", t: -1, yaw: 0, press: 0, from: [0, 0, 0] };
    const lay = (n, p, q) => { [n.position.x, n.position.y, n.position.z] = p; [n.rotation.x, n.rotation.y, n.rotation.z] = q; };
    // Where the tin is, how it is turned, and each hand: its place, the way of its fingers, the way of its palm. `b`: a finger on the tape player's button.
    const P = { up: [0.180, 1.060, 0.060], ur: [-1.45, -1.45, 0], h: [0.225, 0.935, -0.015], hf: [-0.35, 0.08, 0.93], hq: [-0.05, 1, 0],
      op: [0, 1.045, 0.300], or: [0.12, 0, 0], l: [0.03, 1.010, 0.295], lf: [-0.95, 0, 0.30], lq: [0, 1, 0], r: [-0.168, 1.080, 0.315], rf: [0.55, -0.15, 0.8], rq: [0.9, 0.3, -0.3], b: [-0.045, 1.125, 0.360], bf: [0.45, -0.60, 0.66], bq: [0.05, -0.75, -0.66] };
    const bears = r => {
      if (held.visible) {
        lay(held, P.op, P.or); r.plant(1, [P.l, unit(P.lf), unit(P.lq), "flat", 1]);
        const k = z.press, m = (a, b) => a.map((v, i) => v + (b[i] - v) * k); r.touch(-1, m(P.r, P.b), unit(m(P.rf, P.bf)), unit(m(P.rq, P.bq)), "point", 0.9); r.gaze(-0.04, 0.42 + 0.1 * k);
      } else { lay(under, P.up, P.ur); r.plant(1, [P.h, unit(P.hf), unit(P.hq), "lap", 2.6]); }
    };
    const carries = what => { under.visible = what === "under"; held.visible = what === "open"; z.press = 0; ziada.load = what ? bears : null; };
    // Where she is: among the traders, beside PoWBoT, or up on the stage. She walks there only when she comes through the crowd.
    const isAt = (at, walks) => {
      if (!z.row) return; const n = ziada.node, to = at === "row" ? z.row : at === "stage" ? [...UP, 0.12] : [...BESIDE, facing(...BESIDE, -0.6, -36)];
      z.at = at; z.yaw = to[2]; z.t = -1; ziada.led = false; ziada.setWalk(0);
      if (walks) { z.from = [n.position.x, n.position.z, n.rotation.y]; z.t = 0; ziada.led = true; } else goes(ziada, ...to);
    };
    const comes = dt => {
      const [x, zz] = z.from, dx = BESIDE[0] - x, dz = BESIDE[1] - zz, far = Math.hypot(dx, dz), n = ziada.node, d = Math.hypot(n.position.x - x, n.position.z - zz), left = far - d;
      z.t += dt; const v = Math.min(1.15, 0.12 + z.t * 1.6, 0.10 + left * 1.7), go = Math.min(left, v * dt), done = left < 0.02;
      if (!done) { n.position.x += dx / far * go; n.position.z += dz / far * go; n.position.y = world.groundAt(n.position.x, n.position.z); ziada.setWalk((Math.sqrt(0.3025 + 2.535 * v) - 0.55) / 0.9); } else ziada.setWalk(0);
      const want = left < 0.35 ? -1.15 : Math.atan2(dx, dz), off = SK.math.turn(want - n.rotation.y); n.rotation.y = SK.math.turn(n.rotation.y + off * SK.math.damp(6, dt)); if (done && Math.abs(off) < 0.02) { z.t = -1; ziada.led = false; }
    };

    // ---- Mulenga, with his tape player on a big loudspeaker: a finger on its key, his eyes on his shoes until he is asked to speak up ----
    const mulenga = cast.mulenga, { loud, cone } = world.evening, mu = { row: null, up: false, shy: 0, press: 0, t: -1 };
    const KEY = (() => { const c = Math.cos(LOUD.turn), s = Math.sin(LOUD.turn), [x, y, z] = LOUD.player, C = Math.cos(LOUD.yaw), Q = Math.sin(LOUD.yaw), k = 0.048, kx = x + k * c + 0.0255 * s, kz = z - k * s + 0.0255 * c; return [LOUD.x + kx * C + kz * Q, 1.1 + y + 0.2425, LOUD.z - kx * Q + kz * C]; })();
    const Y = { at: [-2.34, -34.66, 0.02], f: [-0.55, -0.60, 0.55], q: [-0.30, -0.55, -0.75], up: 0.03 }; // where he stands, the way of his fingers and of his palm, how far over the key
    const plays = (r, t, talks) => {
      const n = mulenga.node, dx = KEY[0] - n.position.x, dz = KEY[2] - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y);
      r.touch(-1, [dx * c - dz * s, KEY[1] - n.position.y + Y.up * (1 - mu.press), dx * s + dz * c], unit(Y.f), unit(Y.q), "point", 0.9);
      if (mu.shy) r.gaze(-0.05, 0.62); else if (!talks && mu.press) r.gaze(-0.55, 0.35);
    };
    const brings = up => { if (!mu.row) return; mu.up = up; mu.shy = mu.press = cone.position.z = 0; mu.t = -1; books.load = mulenga.load = up ? (r, t, talks) => { books.bears(r, t, talks); plays(r, t, talks); } : books.bears; if (up) loud.visible = true; goes(mulenga, ...(up ? Y.at : mu.row)); };
    // The cone goes with the words, three slow ones, and then the hum of the tape. It runs until he has said what he heard.
    const beats = dt => { mu.t += dt; const u = mu.t % 6.5, w = [0.5, 2.0, 3.1].reduce((a, s, i) => a + Math.max(0, 1 - Math.abs((u - s - 0.45) / (i === 1 ? 0.35 : 0.55))), 0.10); cone.position.z = Math.sin(mu.t * 44) * 0.011 * w; };

    // ---- Vusi at his mixing desk: one finger on the switch, and the loudspeakers stop. The desk's lamps stay out for the rest of the evening ----
    const vusi = cast.vusi, { mixer } = world.evening, vu = { row: null, up: false, t: 0, off: false }, V = { at: [2.82, -33.29, -2.80], f: [-0.10, -0.60, 0.80], q: [0.10, -0.80, -0.58] };
    const turned = off => { vu.off = off; mixer.Lamps.visible = !off; mixer.Switch.rotation.x = off ? 0.15 : -0.15; };
    const fingers = (r, t, talks) => {
      const M = SK.math, n = vusi.node, [x, y, z] = mixer.press, dx = x - n.position.x, dz = z + 0.012 - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), up = 0.055 * (1 - M.smooth(0.60, 0.88, vu.t));
      r.touch(1, [dx * c - dz * s, y + 0.016 + up - n.position.y, dx * s + dz * c], unit(V.f), unit(V.q), "point", 0.9);
      const k = talks ? 1 : M.smooth(1.4, 2.1, vu.t); r.gaze(0.10 + 0.32 * k, 0.42 - 0.47 * k); // down at the switch, then up at the Professor
    };
    const switches = up => { if (vu.up === up || !vu.row) return; vu.up = up; vu.t = 0; vusi.load = up ? fingers : null; goes(vusi, ...(up ? V.at : vu.row)); };
    const clicks = dt => { vu.t += dt; if (vu.t > 0.88 && !vu.off) { turned(true); click(); } };

    // ---- The man with the basket. He bends down for it and turns to go, or puts it down again, or walks out with it ----
    const leaver = folk.find(p => p.leaves), POT = 0.86, TALL = 0.398 * POT, pot = node({ geometry: dressed("basket"), scale: vec(POT, POT, POT), visible: false }), k = { does: "", t: 0, held: 0, has: false }, ASIDE = [4.75, -21.45, 1.25]; add(crowd.root, pot);
    leaver.spot = [-0.33, TALL / leaver.size + 0.036, 0.31]; leaver.holds = [0, 0, 0]; leaver.wide = 0.33;
    const GROUND = (([x, , z], s, a) => [LEAVER[0] + (x * Math.cos(a) + z * Math.sin(a)) * s, LEAVER[1] + (z * Math.cos(a) - x * Math.sin(a)) * s])(leaver.spot, leaver.size, LEAVER[2]), LIES = world.groundAt(...GROUND);
    const grips = on => { if (k.has !== on) crowd.grip(leaver, on ? "fist" : "rest", 1); k.has = on; };
    leaver.after = (p, dt) => {
      if (k.does === "up" || k.does === "down") {
        const up = k.does === "up", s = up ? 0.15 : 0.55; k.t += dt; p.stoop = SK.math.smooth(s, s + 0.95, k.t) * (1 - SK.math.smooth(s + 1.25, s + 2.2, k.t)); if (k.t > s) p.bag = 1; if (k.t > s + 1.08) grips(up);
        if (k.t > s + 2.25) { k.does = ""; p.stoop = 0; if (up) p.trek = { to: ASIDE, wait: 0, by: [], turn: turns++ }; else { p.bag = undefined; p.does.way = "hang"; p.does.t = 6; } }
      }
      if (k.to === "held" && !k.does && !p.trek) p.eyes = [STAGE.x, STAGE.z]; // one more look at the stage
      k.held = Math.max(0, Math.min(1, k.held + (k.has ? dt : -dt) * 7)); const w = k.held, a = p.yaw, s = p.size, [x, y, z] = p.holds, n = p.node.position, c = Math.cos(a), q = Math.sin(a), o = pot.position, sway = w * p.w * Math.sin(p.ph) * 0.07;
      const hx = n.x + (x * c + z * q) * s - q * Math.sin(sway) * TALL, hz = n.z + (z * c - x * q) * s - c * Math.sin(sway) * TALL, hy = n.y + y * s - TALL * Math.cos(sway);
      o.x = GROUND[0] + (hx - GROUND[0]) * w; o.y = LIES + (hy - LIES) * w; o.z = GROUND[1] + (hz - GROUND[1]) * w; pot.rotation.y = w > 0 && k.does !== "down" || w === 1 ? a + PI / 2 : LEAVER[2] + PI / 2; pot.rotation.z = -sway;
    };
    // How it is at once: "" standing with the basket on the ground, "held" aside and about to go, "gone".
    const basketIs = how => {
      const p = leaver, gone = how === "gone", held = how === "held"; k.does = ""; p.stoop = 0; p.trek = null; p.eyes = null; grips(held); k.held = +held; p.bag = held ? 1 : undefined; crowd.hide(p, gone); pot.visible = on === "evening" && !gone; k.is = how;
      crowd.place(p, ...(held ? ASIDE : LEAVER), true); if (held) p.eyes = [STAGE.x, STAGE.z];
    };
    const rests = () => { if (k.is !== k.to) basketIs(k.to); };
    const leaves = does => {
      const p = leaver; if (does === "out") { basketIs("held"); p.eyes = null; p.trek = { to: [1.4, -9.0, 0], wait: 0.5, by: [[4.9, -20.4], [4.75, -17.2], [3.4, -13.6]], turn: turns++ }; k.to = "gone"; return; }
      basketIs(""); if (does === "down") { grips(true); k.held = 1; p.bag = 1; } k.is = "moves"; k.does = does; k.t = 0; k.to = does === "up" ? "held" : "";
    };

    // ---- Bosco and his lorry, and where the Professor goes ----
    const baba = folk.find(p => p.act === "watch" && Math.hypot(p.from[0] - 4.1, p.from[1] + 26.9) < 0.01), hands = SK.eveningHands.create({ crowd, folk, world, baba }), cash = SK.eveningCash.create({ crowd, folk, world, baba, box: world.evening.box, stool: world.evening.stool });
    const { lorry, wheels, goat, tin: putDown } = world.evening, books = SK.eveningBook.create({ prof: cast.professor, mulenga, root: crowd.root, goes: (...v) => goes(...v), robot: cast.other.node }), tells = SK.eveningReader.create({ njeri: cast.njeri, prof: cast.professor, speciose: cast.speciose, books, goes: (...v) => goes(...v) }), bosco = folk.find(p => p.peels), below = folk.find(p => p.out), prof = cast.professor, WAY_OUT = 6.4; // metres it backs away
    const drive = { t: -1 };
    // ---- The names on the blackboard. He stands at its right end and writes with his left hand: the other one keeps the cane. ----
    const { board, open, shut } = world.evening, chalk = node({ geometry: SK.clay.clay().cyl({ r: 0.0062, h: 0.058, sides: 8, at: [0, 0, 0], color: "#f4f2e8", id: 190 }).done(), visible: false }), WRITES = by(BOARD, 0.845, 0.50), wrote = { back: 1, p: [0.20, 1.2, 0.35] }; add(prof.body, chalk);
    const toHim = (x, y, z) => { const [wx, wz] = by(BOARD, x, z), n = prof.node, dx = wx - n.position.x, dz = wz - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y); return [dx * c - dz * s, y - n.position.y, dx * s + dz * c]; };
    const writing = r => {
      const pen = board.pen(); if (pen) wrote.p = toHim(pen[0], pen[1], 0.03 + pen[2]); else if ((wrote.back -= 0.02) < 0) { chalk.visible = false; prof.load = null; return; }
      const p = wrote.p, k = pen ? 1 : wrote.back; r.touch(1, [p[0], p[1] - (1 - k) * 0.25, p[2] - (1 - k) * 0.10], unit([-0.35, 0.42, 0.84]), unit([-0.80, -0.55, -0.10]), "pinch", 0.9);
      r.fixed = true; r.gaze(Math.atan2(p[0], p[2]) * 0.9, Math.atan2(1.62 - p[1], Math.hypot(p[0], p[2])) * 0.8);
      r.after = () => { const [x, y, z] = r.pinch(1); chalk.position.x = x; chalk.position.y = y; chalk.position.z = z; chalk.rotation.x = 1.25; chalk.rotation.y = -0.5; };
    };
    const write = () => { board.set("write"); wrote.back = 1; chalk.visible = true; prof.load = writing; const [x, z] = WRITES; goes(prof, x, z, facing(x, z, ...by(BOARD, 0.30, -0.10))); };
    const written = lied => { board.set("full", lied); chalk.visible = false; prof.load = null; };
    // ---- Mzee Kito gets up from his stool, goes to his blackboard and writes his sum. Then he turns round to them, and stays until he has been heard ----
    const kito = cast.kito, bit = node({ geometry: chalk.geometry, visible: false }), SUMS = (([x, z]) => [x, z, facing(x, z, ...by(BOARD, -0.30, 0))])(by(BOARD, -0.78, 0.50)), FACES = by(BOARD, -1.02, 0.42), SPEAKS = BOARD.yaw - 0.12; add(kito.body, bit);
    const KNOCKS = (([x, z]) => [x, z, BOARD.yaw + PI - 0.75])(by(BOARD, -1.06, 0.36)), ks = { what: "sum", does: "", t: 0, p: [-0.17, 1.0, 0.30], at: [0, 0] };
    const toKito = (x, y, z) => { const [wx, wz] = by(BOARD, x, z), n = kito.node, dx = wx - n.position.x, dz = wz - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y); return [dx * c - dz * s, y - n.position.y, dx * s + dz * c]; };
    const chalks = (r, t, talks) => {
      const hit = ks.t % 0.42 / 0.42, nib = ks.does === "write" ? board.nib() : ks.does === "knock" ? [-0.70, 1.22, ks.t > 0.5 && ks.t < 2.18 ? 0.085 * Math.pow(Math.abs(Math.cos(hit * PI)), 0.7) : 0.10] : null, D = SK.move.drift;
      if (nib) { ks.p = toKito(nib[0], nib[1], 0.026 + nib[2]); r.touch(-1, ks.p, unit([0.35, 0.42, 0.84]), unit([0.80, -0.55, -0.10]), "pinch", 0.9); r.fixed = true; r.gaze(Math.atan2(ks.p[0], ks.p[2]) * 0.9, Math.atan2(1.60 - ks.p[1], Math.hypot(ks.p[0], ks.p[2])) * 0.8); r.bow = Math.max(0, 1.12 - nib[1]) * 0.5; }
      else { const w = talks ? 1 : 0.15; r.touch(-1, [-0.215 + D(t * 1.3, 4) * 0.030 * w, 1.03 + D(t * 1.8, 5) * 0.045 * w, 0.290 + D(t * 1.1, 6) * 0.025 * w], unit([0.35, 0.45, 0.80]), unit([0.85, -0.35, -0.15]), "pinch", 0.8); }
      r.after = () => { const [x, y, z] = r.pinch(-1); bit.position.x = x; bit.position.y = y; bit.position.z = z; bit.rotation.x = 1.25; bit.rotation.y = 0.5; };
    };
    // "" on his stool, "rise" from there to the board, "said" everything written and his face to the market.
    const sums = (how, what = ks.what) => {
      if (how === "" && !ks.does) return; ks.what = what; const s = SEATS.kito; ks.does = how; ks.t = 0; kito.led = !!how; kito.setWalk(0); kito.load = null; bit.visible = false;
      if (how !== "said") { kito.stand(0); if (on === "evening") goes(kito, s.x, s.z, s.yaw); if (how === "knock") { kito.stand(1, s); goes(kito, ...KNOCKS); kito.load = chalks; bit.visible = true; } else board.sum(how ? "begin" : board.wrote ? "done" : "", how ? what : board.wrote || "sum"); }
      else { board.sum("done", what); board.wrote = what; kito.stand(1, s); goes(kito, ...FACES, SPEAKS); kito.load = chalks; bit.visible = true; }
    };
    const rising = dt => {
      const s = SEATS.kito, n = kito.node, M = SK.math; ks.t += dt;
      if (ks.does === "rise") {
        const u = M.smooth(0.35, 1.55, ks.t), a = kito.ahead * u; kito.stand(u, s); goes(kito, s.x + Math.sin(s.yaw) * a, s.z + Math.cos(s.yaw) * a, s.yaw); if (ks.t > 0.8 && !kito.load) { kito.load = chalks; bit.visible = true; } if (ks.t > 1.6) { ks.does = "go"; ks.t = 0; }
      } else if (ks.does === "go") {
        const dx = SUMS[0] - n.position.x, dz = SUMS[1] - n.position.z, left = Math.hypot(dx, dz), way = left < 0.22 ? SUMS[2] : Math.atan2(dx, dz), off = M.turn(way - n.rotation.y), v = Math.min(0.85, 0.05 + ks.t * 1.2, 0.08 + left * 1.8) * Math.max(0.12, 1 - Math.abs(off) * 0.6), go = Math.min(left, v * dt);
        if (left > 0.004) { n.position.x += dx / left * go; n.position.z += dz / left * go; n.position.y = world.groundAt(n.position.x, n.position.z); }
        n.rotation.y = M.turn(n.rotation.y + off * M.damp(5, dt)); const w = left > 0.03 ? v : Math.min(0.3, Math.abs(off) * 0.8); kito.setWalk(w < 0.03 ? 0 : (Math.sqrt(0.3025 + 2.535 * w) - 0.55) / 0.9);
        if (left < 0.01 && Math.abs(off) < 0.04) { kito.setWalk(0); ks.does = "write"; ks.t = 0; board.sum("go", ks.what); }
      } else if (ks.does === "write" && board.summed) { board.wrote = ks.what; ks.does = "turn"; ks.t = 0; }
      else if (ks.does === "turn" && ks.t > 0.5) { const off = M.turn(SPEAKS - n.rotation.y), dx = FACES[0] - n.position.x, dz = FACES[1] - n.position.z, left = Math.hypot(dx, dz), go = Math.min(left, 0.22 * dt); if (left > 1e-4) goes(kito, n.position.x + dx / left * go, n.position.z + dz / left * go, n.rotation.y); n.rotation.y = M.turn(n.rotation.y + Math.sign(off) * Math.min(Math.abs(off), Math.min(1.5, 0.2 + Math.abs(off) * 2.2) * dt)); kito.setWalk(Math.abs(off) > 0.05 || left > 0.02 ? 0.22 : 0); if (Math.abs(off) < 0.002 && left < 0.001) ks.does = "said"; }
    };
    // The chalk is heard as long as it is on the board, pull after pull.
    let pull = 0; const pulls = dt => { const n = board.nib() || board.pen(); if (!n || n[2] > 0.015) { pull = 0; return; } if ((pull -= dt) <= 0) { pull = 0.15 + Math.random() * 0.09; SK.sceneSound.beat("chalk", 0.85); } };
    const heard = () => { if (ks.does === "knock") sums(""); else if (ks.does && ks.what === "both") { board.wrote = "both"; sums(""); } else if (ks.does && ks.does !== "said") sums("said"); }; // on to the next line: he has finished
    // ---- Sunday with his broom of palm ribs. He walks past the Professor to PoWBoT, puts the broom down, takes the towel from his shoulder and polishes PoWBoT's head ----
    const sunday = cast.sunday, YOU = [STAGE.x - 0.9, STAGE.z + 3.1, PI], SHINES = [0.54, -34.88, 0.10], STOPS = [-0.04, -35.02], TALKS = [-0.30, -34.98], FROM_STEPS = [-2.35, -35.20], BACK = [-0.62, -0.50], DOWN = [[-0.534, 1.134, -34.693], [-0.39, -0.004, -0.921]], FLOOR = 0.034, OUT = [1.25, 2.72, -31.4]; // the last: where he looks while he is polished
    const held2 = node({ geometry: broomShape(), matrix: SK.math.mat4.create(), visible: false }), lying = node({ geometry: held2.geometry, matrix: SK.math.mat4.create(), visible: false }), cloth = towel(), rag = node({ geometry: cloth.geometry, visible: false }); add(sunday.body, held2, rag); add(crowd.root, lying);
    const su = { does: "", t: 0, lay: -1, take: -1, has: false, fell: -1, a: null, b: null };
    // The broom lies in his fist as the Professor's cane does in that one's.
    const LIE = (() => { const H = c => c.flesh.model.heads[c.flesh.model.at["wrist.R"]], a = H(prof), b = H(sunday), m = [...SK.cast.CAST.professor.lie.R]; for (let i = 0; i < 3; i++) m[12 + i] += b[i] - a[i]; return m; })();
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], toWorld = (c, p) => { const n = c.node, C = Math.cos(n.rotation.y), S = Math.sin(n.rotation.y); return [n.position.x + p[0] * C + p[2] * S, n.position.y + p[1], n.position.z + p[2] * C - p[0] * S]; };
    const grip = (r, p, tip) => { // its ribs point down, and back by `tip`
      const c = Math.cos(tip), s = Math.sin(tip), back = ([x, y, z]) => [x, y * c - z * -s, z * c + y * s]; r.lies = LIE; r.wield(-1, p, unit(back([-0.10, -1, 0])), unit(back([-0.55, 0, 0.85])), "cane", 0.7); r.lies = null;
      r.after = () => { const B = sunday.flesh.bones, k = sunday.flesh.model.at["wrist.R"] * 12, o = held2.matrix; for (let c = 0; c < 4; c++) for (let q = 0; q < 3; q++) o[c * 4 + q] = B[k + q * 4] * LIE[c * 4] + B[k + q * 4 + 1] * LIE[c * 4 + 1] + B[k + q * 4 + 2] * LIE[c * 4 + 2] + (c === 3 ? B[k + q * 4 + 3] : 0); o[3] = o[7] = o[11] = 0; o[15] = 1; };
    };
    const laid = u => { // from where he lets go of it to flat on the boards
      const k = SK.math.smooth(0, 0.24, u), at = mix(su.a[0], su.b[0], k * k), z = unit(mix(su.a[1], su.b[1], k)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), m = lying.matrix; for (let i = 0; i < 3; i++) { m[i] = x[i]; m[4 + i] = y[i]; m[8 + i] = z[i]; m[12 + i] = at[i]; }
    };
    const drops = () => {
      const m = held2.matrix, n = sunday.node, p = toWorld(sunday, [m[12], m[13], m[14]]), o = toWorld(sunday, [m[12] + m[8], m[13] + m[9], m[14] + m[10]]), z = [o[0] - p[0], o[1] - p[1], o[2] - p[2]];
      su.a = [p, z]; su.b = [[p[0], n.position.y + FLOOR, p[2]], unit([z[0], -0.004, z[2]])]; su.fell = 0; laid(0); held2.visible = false; lying.visible = true;
    };
    const CARRY = [-0.262, 0.930, 0.190], LOW = [-0.335, 0.300, 0.235], HEAD = 0.352, SHOULDER = [0.135, 1.225, 0.165];
    const sweeps = (r, t, talks) => {
      const M = SK.math, D = SK.move.drift;
      if (su.lay >= 0 && su.lay < 2.4) {
        const u = su.lay, k = M.smooth(0, 1.0, u) * (1 - M.smooth(1.35, 2.3, u)); r.bow = 0.92 * k; r.sink = 0.30 * k; if (u < 2.0) r.gaze(-0.35 * k, 0.35 + 0.3 * k);
        if (held2.visible) { grip(r, mix(CARRY, LOW, M.smooth(0.05, 1.05, u)), 0.34 + 1.02 * M.smooth(0.05, 1.05, u)); const go = r.after; r.after = () => { go(); if (su.lay > 1.3) drops(); }; }
        return;
      }
      if (held2.visible) { const w = talks ? D(t * 1.5, 4) * 0.02 : 0; return grip(r, [CARRY[0], CARRY[1] + w, CARRY[2] + w], 0.34 + w); }
      if (su.take < 0) return;
      // The towel: off his shoulder, and round and round on PoWBoT's head.
      const u = su.take, side = [-0.215 + D(t * 1.2, 4) * 0.02, 1.02 + (talks ? D(t * 1.8, 5) * 0.03 : 0), 0.30];
      if (su.does === "proud") { r.touch(-1, side, unit([0.25, -0.15, 0.95]), unit([0.85, -0.45, -0.10]), "pinch", 0.7); r.after = () => cloth.lay(r.pinch(-1), null, 0, t); return; }
      const n = sunday.node, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), ahead = Math.atan2(OUT[0] - SHINES[0], OUT[2] - SHINES[1]), dx = SHINES[0] - Math.sin(ahead) * 0.09 - n.position.x, dz = SHINES[1] - Math.cos(ahead) * 0.09 - n.position.z, mid = [dx * c - dz * s, 0.912, dx * s + dz * c];
      const a = Math.max(0, u - 1.5) * 6.6, wide = 0.30 * M.smooth(1.5, 2.3, u), up = unit([mid[0] * -0.2 - 0.20 + Math.cos(a) * wide + D(u * 0.5, 2) * 0.10, 1, -0.16 + Math.sin(a) * wide * 0.8 + D(u * 0.4, 3) * 0.08]);
      const f = unit(cross(cross(up, unit([0.35, 0, 1])), up)), on = mid.map((v, i) => v + up[i] * HEAD), hand = on.map((v, i) => v + up[i] * 0.040 - f[i] * 0.088), k = M.smooth(0.75, 1.45, u);
      r.gaze(-0.05, 0.62 * M.smooth(0.5, 1.4, u)); r.bow = 0.16 * M.smooth(0.7, 1.4, u);
      if (u < 0.75) r.touch(-1, SHOULDER, unit([0.80, 0.30, -0.25]), unit([0.10, -0.35, -0.90]), "pinch", 0.9);
      else { const l = M.smooth(0.75, 1.35, u); r.plant(-1, [mix([-0.02, 1.36, 0.27], hand, l), unit(mix([0.35, 0.10, 0.9], f, l)), unit(mix([0.2, -0.9, -0.3], up.map(v => -v), l)), "flat", 0.9]); if (u > 1.2) sunday.arm[1].sure = 1; }
      if (u > 0.62) { if (!su.has) { su.has = true; cloth.worn(sunday, false); rag.visible = true; } r.after = () => cloth.lay(r.pinch(-1), { mid, up, f }, k, t); }
    };
    const paces = (n, to, dt, most) => { const M = SK.math, dx = to[0] - n.position.x, dz = to[1] - n.position.z, left = Math.hypot(dx, dz), v = Math.min(most, 0.35 + su.t * 1.2, 0.08 + left * 1.8), go = Math.min(left, v * dt); if (left > 1e-4) { n.position.x += dx / left * go; n.position.z += dz / left * go; } return [left, v, Math.atan2(dx, dz)]; };
    const pace = v => v < 0.03 ? 0 : (Math.sqrt(0.3025 + 2.535 * v) - 0.55) / 0.9;
    const AT = Math.atan2(SHINES[0] - STOPS[0], SHINES[1] - STOPS[1]), ASKS = -0.30, BENDS = 0.30; // he looks at PoWBoT; and while he speaks we see his face
    // "" back among the traders, "walk" over the stage, "here" before PoWBoT with his broom, "rub", "proud" with the towel in his hand.
    const steps = k => { const h = prof.home, s = SK.cast.CAST.professor.hat; if (on === "evening") goes(prof, h.x + BACK[0] * k, h.z + BACK[1] * k, h.yaw); prof.sack.position.x = s.x - BACK[0] * k; prof.sack.position.z = s.z - BACK[1] * k; }; // the Professor steps back; his bag stays where it is
    const polish = how => {
      if (how === "" && !su.does) return; su.does = how; su.t = 0; su.lay = su.take = su.fell = -1; su.has = how === "proud"; sunday.led = !!how; prof.led = how === "walk"; sunday.setWalk(0); prof.setWalk(0);
      held2.visible = how !== "proud"; lying.visible = how === "proud"; if (lying.visible) { su.a = su.b = DOWN; laid(1); } rag.visible = how === "proud"; cloth.worn(sunday, how !== "proud");
      if (how) you(...SHINES); else you(...YOU);
      steps(how && how !== "walk" ? 1 : 0);
      if (!how) { if (su.row) goes(sunday, ...su.row); } else if (how === "walk") goes(sunday, ...FROM_STEPS, PI / 2 - 0.1); else goes(sunday, ...TALKS, how === "rub" ? BENDS : ASKS);
      if (how === "rub") su.lay = 0; if (how === "proud") su.take = 9;
    };
    const shines = dt => {
      const n = sunday.node, M = SK.math; su.t += dt;
      if (su.lay >= 0) su.lay += dt; if (su.fell >= 0) { su.fell += dt; laid(su.fell); }
      if (su.does === "walk") {
        const [left, v, way] = paces(n, STOPS, dt, 0.95), off = M.turn((left < 0.25 ? AT : way) - n.rotation.y); n.position.y = world.groundAt(n.position.x, n.position.z);
        n.rotation.y = M.turn(n.rotation.y + off * M.damp(5, dt)); sunday.setWalk(pace(left > 0.02 ? v : Math.min(0.25, Math.abs(off)))); steps(M.smooth(0.5, 1.9, su.t)); prof.setWalk(su.t > 0.5 && su.t < 1.8 ? 0.3 : 0);
      } else if (su.does === "rub") {
        if (su.lay > 1.75) { const [left, v] = paces(n, STOPS, dt, 0.32), off = M.turn(AT - n.rotation.y); n.rotation.y = M.turn(n.rotation.y + Math.sign(off) * Math.min(Math.abs(off), Math.min(1.6, 0.15 + Math.abs(off) * 2.6) * dt)); sunday.setWalk(left > 0.02 || Math.abs(off) > 0.06 ? 0.24 : 0); } // one step nearer
        if (su.lay > 2.15 && su.take < 0) su.take = 0; if (su.take >= 0) su.take += dt; }
    };
    // Whoever speaks next: he has got there, or has finished; for anybody else he is back in his place.
    const shone = who => { if (!su.does) return; if (who !== "sunday") polish(""); else if (su.does === "walk") polish("here"); else if (su.does === "rub") polish("proud"); };
    // A woman out of the crowd, at the names of those he owes.
    const reader = folk.find(p => p.act === "watch" && p.fem && !p.kid && !p.first), NAME = [0.16, 0.47];
    const reads = up => { if (reader.touches === up) return; reader.touches = up; const [x, z] = up ? by(BOARD, ...NAME) : reader.from; crowd.place(reader, x, z, up ? facing(x, z, ...by(BOARD, NAME[0], 0)) : reader.from[2], true); };
    let done = false, secret = false, lied = false, tied = false;
    // What the story has come to: it says what is left the day after.
    const know = (...v) => { [done, secret, lied] = v; if (!secret) tied = false; else if (done) tied = true; bench(); if (on === "names") written(lied); };
    const bench = () => { open.visible = on === "left" && !tied; shut.visible = on === "left" && tied; };
    const drives = m => { lorry.position.z = LORRY.z + m; for (const w of wheels) w.rotation.x = -m / 0.47; };
    const peels = on => { bosco.peels = on ? 1 : 0.001; bosco.eyes = null; };
    const goes = (c, x, z, yaw) => { const n = c.node; n.position.x = x; n.position.z = z; n.position.y = world.groundAt(x, z); n.rotation.y = yaw; };
    // Everything as it is when the evening begins.
    const fresh = () => {
      cash.off(!done); goat.off(); night.clear(); scene.off(); acts.clear(); hands.down(); hands.away(false); hands.bread.eyes = null; k.to = ""; basketIs(""); board.wrote = false; sums(""); board.sum(""); written(false); board.set(""); reads(false); drive.t = -1; drives(0); peels(true); crowd.hide(bosco, false); crowd.hide(below, true); putDown.visible = loud.visible = false; cone.position.z = 0; turned(false); books.begin(on === "evening"); const h = prof.home; goes(prof, h.x, h.z, h.yaw);
      for (const p of folk) if (p.act === "watch" && !p.trek) p.yaw = p.node.rotation.y = p.from[2];
    };
    // The crowd turns round to what happens behind it, or at the blackboard; not one of them quite straight.
    const turns2 = (x, z) => { hands.bread.eyes = [x, z]; for (const p of folk) if (p.act === "watch" && !p.out && !p.bread) crowd.place(p, p.from[0], p.from[1], facing(p.from[0], p.from[1], x, z) + (p.seed % 1 - 0.5) * 0.4, true); };
    const seat = up => {
      for (const id in SEATS) {
        const c = cast[id], n = c.node, s = SEATS[id];
        if (up) home[id] = { x: n.position.x, y: n.position.y, z: n.position.z, yaw: n.rotation.y };
        const to = up ? { ...s, y: world.groundAt(s.x, s.z) } : { ...c.home, y: home[id].y, yaw: id === "kito" ? home[id].yaw : c.home.yaw };
        n.position.x = to.x; n.position.y = to.y; n.position.z = to.z; n.rotation.y = to.yaw;
      }
      if (own) Object.assign(own, up ? { x: SEATS.kito.x, z: SEATS.kito.z, yaw: SEATS.kito.yaw, front: SEATS.kito.front } : kept);
      cast.chiso.ground(up);
    };
    const begins = () => first.length + (hers.row ? 1 : 0); // how many it begins with
    // The first `n` of them stand in the queue, everybody else where they stood before. They walk there, one after another, or are there at once.
    const stretch = (n, slowly, again) => {
      const was = inLine; inLine = n; let k = 0;
      // Of those who stand nearest, the one with the furthest to go sets off first: nobody has to squeeze past.
      const near = all.slice(0, begins()).map((p, i) => [p, i]).reverse(), rest = all.slice(begins()).map((p, i) => [p, i + begins()]);
      [...near, ...rest].forEach(([p, i]) => {
        if (!again && i < n === i < was && (slowly || !p.trek)) return;
        if (p === adjoa) { if (i < n) { stands(...(i ? QUEUE[i] : DESK)); hold("both"); } else if (hers.row) { stands(...hers.row); hold("tin"); } return; } // she is there at once: it happens at a cut
        const to = i < n ? QUEUE[i] : p.from;
        // Between the crowd and the far part of the queue stands the cloth stall: they go round the front of it, then along beside the
        // queue, and step in at their own place. Whoever leaves goes the same way back.
        const [x, z, yaw] = QUEUE[i], by = i < begins() ? [] : [[-7.9, -25.0], [x - Math.cos(yaw) * 0.95, z + Math.sin(yaw) * 0.95]];
        if (i >= n) by.reverse();
        if (slowly && on) p.trek = { to, wait: 0.2 + k++ * 0.55, by, turn: turns++ }; else { p.trek = null; crowd.place(p, ...to, true); }
      });
    };
    // Those in front of her have paid and gone: she is at the table, and everybody behind her two places further on.
    const atTable = () => { if (!hers.row || all[0] === adjoa) return; const [a, b] = first; all = [adjoa, ...first.slice(2), ...JOINS, a, b, ...late]; for (const p of all) if (p.trek) p.trek = null; stretch(Math.max(inLine, begins()), false, true); };
    // The traders come to the stage, or go home again.
    const gathered = on => {
      let n = inLine; if (n > MOST) { n = first.length + (on ? 0 : 1); crowd.setLong(null); } hers.row = null; stretch(0); // the queue as far as Njeri's is only there while it is told
      books.load = books.bears; books.traders(on); tells.traders(on); if (!on) { mulenga.load = vusi.load = null; mu.up = vu.up = false; mu.t = -1; } vu.row = on ? [vusi.node.position.x, vusi.node.position.z, vusi.node.rotation.y] : null; mu.row = on ? [mulenga.node.position.x, mulenga.node.position.z, mulenga.node.rotation.y] : null; z.row = on ? [ziada.node.position.x, ziada.node.position.z, ziada.node.rotation.y] : null; z.t = -1; ziada.led = false; ziada.setWalk(0); carries(on ? "under" : ""); su.row = null; polish(""); su.row = on ? [sunday.node.position.x, sunday.node.position.z, sunday.node.rotation.y] : null; sunday.load = on ? sweeps : null; su.lay = su.fell = -1; held2.visible = on; lying.visible = false; hers.row = on ? [adjoa.node.position.x, adjoa.node.position.z, adjoa.node.rotation.y] : null; fresh();
      all = [...first, ...JOINS, ...late]; if (on) all.splice(2, 0, adjoa); hold(on ? "tin" : ""); stretch(n && n + (on ? 1 : -1));
    };
    // Whoever speaks in the queue turns out of it, so that we see her face.
    const speaks = who => {
      if (who && waits) waits = false; // his own line, told with no picture of its own: what comes later still comes
      else if (who) { dayOver(); if (later) { const f = later[1]; later = null; f(); } armDown(); scene.speaks(who); if (who === "speciose") cash.stop([1.95, -27.73]); else if (who !== "you") cash.homewards(); hands.down(); tells.heard(who); books.heard(who); night.speaks(who); rests(); heard(); shone(who); if (who !== "vusi") switches(false); else if (vu.up && !vu.off) vu.t = 0.9; }
      if (mu.up && who === "mulenga") mu.shy = 0;
      if (z.at === "beside" && z.row) { if (z.t >= 0 && who) isAt("beside"); if (z.t < 0) ziada.node.rotation.y = who === "ziada" ? -0.95 : z.yaw; }
      if (hers.row && all.indexOf(adjoa) < inLine && adjoa.load) adjoa.node.rotation.y = who !== "adjoa" ? hers.yaw : all[0] === adjoa ? 2.05 : 3.55; };
    const line = up => { if (!up) stretch(0); else if (!inLine) stretch(first.length); };
    const set = up => {
      asked = up; if (on === up) return;
      const was = on === "evening", is = up === "evening"; on = up;
      world.setEvening(up); bench(); if (up === "names") written(lied); if (was !== is) { crowd.setLong(null); stretch(0); fresh(); crowd.setEvening(is); seat(is); basketIs(""); hands.update(0); }
    };
    // What a line of the story does to it: people join the queue and leave it. For some lines the picture shows something other than
    // whoever speaks: where the eye is, what it looks at, and the same for an upright window.
    const SIGHTS = {
      under: { eye: [-6.3, 0.95, -20.6], look: [-3.0, 0.55, -19.0], tall: { eye: [-6.9, 1.2, -21.2], look: [-3.0, 0.65, -19.0] }, at: [-3.4, -19.1], key: [-4.4, 1.9, -20.6] },
      lies: { eye: [-3.05, 1.30, -33.30], look: [-1.02, 0.56, -32.42], tall: { eye: [-4.05, 1.75, -33.35], look: [-1.10, 0.36, -32.80] }, at: [-1.2, -31.5], key: [-2.2, 1.9, -33.0] },
      ear: { eye: [-2.15, 0.98, -33.48], look: [-1.22, 0.47, -32.98], tall: { eye: [-2.45, 1.05, -33.45], look: [-1.26, 0.40, -33.06] }, at: [-1.3, -32.8], key: [-1.9, 1.6, -34.2] },
      arm: { eye: [0.42, 2.05, -33.0], look: [0.72, 1.90, -34.9], tall: { eye: [-0.35, 2.3, -31.6], look: [0.42, 1.55, -34.9] }, at: [0.4, -34.6], key: [0.0, 2.9, -33.4] },
      stands: { eye: [-2.7, 2.2, -29.6], look: [0.1, 2.0, -35.4], tall: { eye: [-2.2, 2.2, -29.0], look: [0.4, 1.7, -35.4] }, at: [0.4, -34.6] },
      oversees: { eye: [-0.25, 2.75, -37.3], look: [0.75, 1.55, -31.5], tall: { eye: [-0.1, 2.95, -37.7], look: [0.75, 1.2, -31.5] } },
      greets: { eye: [-0.10, 2.05, -32.75], look: [0.45, 1.76, -34.9], tall: { eye: [-0.35, 2.3, -31.6], look: [0.42, 1.55, -34.9] }, at: [0.4, -34.6] },
      hands: { eye: [3.72, 2.10, -29.05], look: [3.35, 1.50, -25.5], tall: { eye: [4.95, 2.25, -29.0], look: [3.35, 1.42, -26.2] } },
      bread: { eye: [-3.95, 1.95, -24.95], look: [-4.30, 1.42, -21.7], tall: { eye: [-3.5, 2.1, -26.0], look: [-3.95, 1.30, -21.7] }, at: [-3.8, -21.8], key: [-2.4, 2.8, -23.6] },
      count: { eye: [-0.5, 3.0, -34.6], look: [0.5, 1.0, -24.0], tall: { eye: [-0.6, 3.4, -35.4], look: [2.9, 0.7, -25.5] } },
      comes: { eye: [-0.80, 2.25, -35.1], look: [0.42, 1.20, -31.0], tall: { eye: [-1.6, 2.75, -36.4], look: [0.15, 0.70, -31.3] } },
      waits: { eye: [-0.9, 1.7, -30.2], look: [0.3, 1.25, -32.6], tall: { eye: [-1.0, 1.7, -29.8], look: [0.35, 0.9, -32.6] } },
      climbs: { eye: [1.9, 1.9, -30.2], look: [-0.75, 1.75, -34.2], tall: { eye: [1.6, 2.0, -29.2], look: [-0.7, 1.4, -34.2] } },
      inside: { eye: [-0.27, 2.86, -33.36], look: [-0.64, 2.24, -34.00], tall: { eye: [-0.10, 3.0, -32.95], look: [-0.52, 2.05, -34.02] } },
      plays: { eye: [0.75, 2.45, -31.75], look: [-0.78, 1.90, -34.0], tall: { eye: [0.9, 2.3, -30.4], look: [-0.7, 1.4, -34.0] } },
      shoes2: { eye: [-1.15, 2.35, -31.3], look: [-2.62, 1.75, -34.55], tall: { eye: [-1.5, 2.3, -30.4], look: [-2.62, 1.55, -34.55] } },
      slow: { eye: [-2.05, 2.30, -31.75], look: [-2.98, 2.02, -34.5], tall: { eye: [-2.2, 2.4, -30.9], look: [-2.72, 1.75, -34.5] } },
      rain: { eye: [1.75, 2.3, -33.1], look: [0.05, 1.95, -36.0], tall: { eye: [2.05, 2.4, -31.9], look: [1.30, 1.65, -36.3] } },
      choir: { eye: [0.75, 1.70, -27.0], look: [-0.35, 1.25, -23.5], tall: { eye: [0.75, 1.75, -27.0], look: [0.45, 0.95, -23.5] } },
      basket: { eye: [3.7, 1.75, -26.2], look: [4.15, 0.92, -22.2], tall: { eye: [3.6, 1.95, -28.0], look: [4.08, 0.55, -22.3] }, at: [4.0, -22.0] },
      goes: { eye: [3.7, 1.80, -25.8], look: [4.55, 1.05, -20.5], tall: { eye: [3.9, 1.9, -26.5], look: [4.55, 0.65, -20.5] }, at: [4.6, -21.2] },
      long: { eye: [-14.9, 6.7, 26.0], look: [-13.7, 0.4, 2.4], tall: { eye: [-15, 9.5, 28], look: [-15, -3, 8] } }, // from Njeri's, along it to the stage
      desk: { eye: [-2.2, 2.1, -32.6], look: [-5.4, 0.5, -30.1], tall: { eye: [-1.5, 2.7, -33.2], look: [-5.05, -0.3, -30.35] } },
      knocks: { eye: [4.35, 1.62, -29.35], look: [4.95, 1.22, -31.6], tall: { eye: [4.10, 1.75, -29.25], look: [5.0, 1.0, -31.6] }, at: [4.9, -31.5], key: [4.4, 2.2, -29.8] },
      sums: { eye: [5.45, 1.80, -28.9], look: [4.72, 1.13, -31.6], tall: { eye: [5.6, 3.0, -26.9], look: [4.75, 0.5, -31.6] }, at: [4.7, -31.5], key: [5.0, 2.2, -30.0] },
      strides: { eye: [-0.75, 2.75, -31.0], look: [-0.55, 1.80, -35.2], tall: { eye: [-0.55, 3.1, -28.2], look: [-0.38, 1.15, -35.2] }, at: [0.0, -35.0], key: [0.6, 3.0, -33.2] },
      shines: { eye: [1.35, 3.05, -32.50], look: [0.02, 1.92, -35.0], tall: { eye: [1.45, 3.1, -31.6], look: [0.22, 1.55, -35.0] }, at: [0.0, -35.0], key: [1.1, 3.0, -33.6] },
      clicks: { eye: [1.42, 2.12, -34.50], look: [2.66, 1.44, -33.50], tall: { eye: [1.05, 2.40, -34.75], look: [2.86, 1.10, -33.66] }, at: [2.84, -33.2], key: [2.2, 2.7, -34.0] },
      raises: { eye: [0.95, 2.20, -33.15], look: [0.02, 2.36, -36.0], tall: { eye: [0.85, 2.3, -32.5], look: [0.16, 2.02, -36.0] }, at: [0, -36], key: [1.4, 3.0, -33.8] },
      folds: { eye: [-1.30, 1.62, -30.05], look: [-1.46, 1.36, -28.0], tall: { eye: [-1.7, 1.75, -30.9], look: [-1.52, 1.05, -28.0] }, at: [-1.86, -28.1], key: [-1.0, 2.6, -30.0] },
      picks: { eye: [2.70, 2.15, -33.45], look: [1.00, 1.74, -36.0], tall: { eye: [2.6, 2.4, -32.4], look: [0.98, 1.55, -36.0] }, at: [1.1, -35.9], key: [2.2, 3.0, -34.0] },
      reads: { eye: [2.70, 2.15, -33.45], look: [1.05, 1.74, -36.0], tall: { eye: [2.7, 2.4, -32.4], look: [1.42, 1.55, -36.0] }, at: [1.1, -35.9], key: [2.2, 3.0, -34.0] },
      types: { eye: [-5.10, 1.82, -29.00], look: [-3.93, 1.40, -29.29], tall: { eye: [-5.22, 1.95, -28.93], look: [-3.98, 1.13, -29.26] }, at: [-4.16, -29.05], key: [-3.4, 2.3, -29.6] },
      names: { eye: [4.52, 1.62, -30.00], look: [5.72, 1.31, -31.72], tall: { eye: [4.85, 1.80, -28.4], look: [6.10, 0.62, -31.6] }, at: [5.55, -31.3], key: [4.9, 2.2, -30.3] },
      owed: { eye: [4.35, 1.70, -29.1], look: [5.15, 1.25, -31.95], tall: { eye: [4.85, 1.9, -28.3], look: [5.72, 0.5, -31.7] }, at: [5.55, -31.3], key: [4.7, 2.2, -29.8] },
      told2: { eye: [5.05, 1.12, -30.55], look: [5.45, 0.92, -31.62], tall: { eye: [4.40, 1.60, -28.2], look: [5.62, 0.40, -31.7] }, at: [5.55, -31.3], key: [4.9, 1.9, -30.4] },
      finds: { eye: [7.35, 1.78, -29.3], look: [5.78, 1.16, -31.45], tall: { eye: [6.9, 2.0, -28.9], look: [5.4, 0.62, -31.4] }, at: [5.55, -31.3], key: [5.9, 2.2, -30.2] },
      sheet: { eye: [4.2, 1.75, -28.6], look: [5.6, 0.98, -31.7], tall: { eye: [4.0, 2.0, -27.4], look: [5.7, 0.35, -31.7] } },
      tin: { eye: [-12.02, 1.93, 34.02], look: [-13.24, 1.20, 33.30], tall: { eye: [-11.35, 2.1, 34.45], look: [-13.13, 0.80, 33.10] } },
      shut: { eye: [-14.42, 1.92, 34.12], look: [-13.19, 1.14, 33.20], tall: { eye: [-13.95, 2.1, 35.2], look: [-13.1, 0.75, 33.3] } },
      paper: { eye: [-4.0, 1.5, -28.9], look: [-4.72, 0.18, -31.4], tall: { eye: [-3.9, 1.9, -28.2], look: [-4.7, -0.35, -31.4] } },
      queue: { eye: [-8.0, 1.9, -32.6], look: [-5.1, 1.0, -29.6], tall: { eye: [-9.5, 2.9, -33.4], look: [-5.35, -0.4, -30.0] } }, // from beside the table: Adjoa is the third
      shoes: { eye: [0.35, 2.3, -31.8], look: [-1.25, 1.85, -35.5], tall: { eye: [0.3, 2.7, -30.3], look: [-0.75, 1.0, -35.5] } },
      lorry: { eye: [3.0, 3.7, -27.2], look: [-0.5, 1.0, -19.6], tall: { eye: [0.6, 4.2, -29.2], look: [-1.35, -0.4, -20.0] } },
      bosco: { eye: [-0.7, 1.75, -24.3], look: [-1.75, 1.25, -21.4], tall: { eye: [-0.9, 1.95, -25.4], look: [-1.9, 0.75, -21.4] }, at: [-2.0, -21.5], key: [-1.5, 2.5, -23.0] },
      leaves: { eye: [-7.6, 2.9, -24.6], look: [-0.6, 0.9, -16.6], tall: { eye: [-6.4, 3.6, -27.0], look: [-0.2, -0.9, -17.8] } },
      board: { eye: [4.9, 2.0, -27.9], look: [6.2, 1.0, -31.7], tall: { eye: [5.7, 2.5, -26.6], look: [6.95, 0.0, -31.6] }, key: [6.0, 2.05, -30.2] },
      told: { eye: [-6.0, 2.2, -25.0], look: [-2.7, 1.2, -21.9], tall: { eye: [-6.7, 2.4, -25.7], look: [-3.0, 0.75, -21.95] }, at: [-2.0, -21.5], key: [-2.4, 2.5, -23.0] },
      sits: { eye: [-3.30, 1.55, -34.1], look: [-2.58, 0.88, -31.0], tall: { eye: [-3.05, 1.62, -33.75], look: [-2.80, 0.72, -31.0] }, at: [-3.3, -31.25], key: [-2.4, 2.6, -33.0] },
      empty: { eye: [0.7, 2.7, -38.7], look: [0.9, 0.9, -30], tall: { eye: [1.5, 2.95, -39.4], look: [2.2, 0.43, -31.4] } }
    };
    // Bosco's goat, in the true ending: out from under the lorry between the cab and the tank; then to PoWBoT's left wheel, for the rest of the evening.
    const BED = GOAT, UNDER = [LORRY.x - 0.18, LORRY.z - 0.33, -PI / 2], OUTSIDE = [[-4.05, -19.05], [-4.75, -20.4], [-5.0, -22.0]], NEAR = [-1.42, -30.7, PI], UPTO = [[-1.46, -32.02], [BED[0] - 0.10, BED[1]]];
    // PoWBoT's right arm (js/people-bot-reach.js). For this he stands on the stage, where he can be seen, and at the next cut he is back on the ground.
    const arm = SK.botReach.create(people.bot), POST = [0.54, -34.88, 0.10], OVER = [0.15, 1.95, -31.5]; let came = null;
    const arms = (does, sight) => { if (!came) came = where(); you(...POST); arm.set(does); people.bot.feel(does === "rises" || does === "held" ? "Surprised" : null); return sight; };
    const armDown = () => { if (!came) return false; arm.set(""); you(...came); came = null; return true; };
    let clock = 0, waits = false, later = null; // [seconds, what the picture shows from then on]
    let turned2 = null; // the picture that comes in the middle of a line
    const WORDS = { two: 2, three: 3, four: 4, six: 6 };
    const acts = SK.acts.create({ root: crowd.root }), morn = SK.eveningMorning.create({ world, cast, crowd, folk, hands, acts, root: crowd.root }), night = SK.eveningNight.create({ world, cast, crowd, acts, root: crowd.root, goes, arm }), scene = SK.eveningStage.create({ world, cast, crowd, folk, acts, arm, you, goes, where, root: people.crowd.root, hands, table: TABLE }); Object.assign(world.evening, { morn, acts, night, scene });
    // LOST, on the notice about the goat at the signpost by the gate (2.3, 35.3 in world-ours.js): somebody has been there with a pen, and so has the goat.
    let pen = null; const found = () => {
      const X = 2.3, Z = 35.3, H = 1.42, yaw = -0.2, c = Math.cos(yaw), s = Math.sin(yaw), out = d => [X + s * d, Z + c * d];
      if (!pen) {
        // The notice hangs 2.5 degrees askew. Its own places: x to the right, y up, from its middle.
        const A = SK.acts, k = SK.kit.mesh(), m = SK.math.mat4.create(), a = 2.5 * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), ink = "#2457c5"; A.upright(m, out(0.1105)[0], H, out(0.1105)[1], yaw);
        m[0] = c * C; m[1] = S; m[2] = -s * C; m[8] = c * S; m[9] = -C; m[10] = -s * S;
        A.letters(k, "FOUND", -0.028, -0.098, 0.050, 0, ink, 0.0105); for (const [x0, y0, x1, y1] of [[-0.128, 0.208, 0.128, 0.228], [-0.122, 0.234, 0.132, 0.210]]) A.line(k, [[x0, -y0], [x1, -y1]], 0.009, 0.0004, ink);
        // The bites: one piece of the board's colour over the corner, with a row of round hollows along the paper.
        const bite = [[-0.228, -0.288]], from = [-0.228, -0.150], to = [-0.070, -0.288]; for (let i = 0; i < 4; i++) for (let j = i ? 1 : 0; j <= 6; j++) { const t = (i + j / 6) / 4, q = Math.sin(j / 6 * Math.PI) * 0.016; bite.push([from[0] + (to[0] - from[0]) * t + q * 0.66, from[1] + (to[1] - from[1]) * t + q * 0.75]); }
        k.face({ points: bite.reverse().map(([x, y]) => [x, 0.0012, -y]), color: "#a9794c", ink: false });
        pen = node({ geometry: k.done(), matrix: m, castShadow: false }); add(crowd.root, pen);
      }
      pen.visible = true; const e = out(1.15), t = out(1.9), l = out(0.1); return { eye: [e[0], 1.50, e[1]], look: [l[0] - 0.05, 1.44, l[1]], tall: { eye: [t[0], 1.50, t[1]], look: [l[0], 1.30, l[1]] }, at: out(1.0), key: [1.3, 3.0, 37.5] };
    };
    // The day after the bad ending, from stall to stall. Nobody has much to say to him. Each is one picture, and gone at the next line.
    const day = { out: null, busy: null }, dayOver = () => { if (day.busy) { acts.stop(day.busy); acts.gone("broomPalm"); day.busy = null; } if (day.out) { const p = day.out; p.always = p.shown = p.posed = false; p.eyes = null; crowd.hide(p, true); crowd.place(p, ...p.from, true); day.out = null; } };
    const at2 = (c, x, y, z) => { const h = c.home, a = h.yaw || 0; return [h.x + x * Math.cos(a) + z * Math.sin(a), (h.y || 0) + y, h.z - x * Math.sin(a) + z * Math.cos(a)]; };
    const calls = (c, x, z, sight) => { const p = at2(c, x, 0, z), q = at2(c, 0, 0, 0); if (!came) came = where(); you(p[0], p[2], Math.atan2(q[0] - p[0], q[2] - p[2])); const v = at2(c, sight[3], sight[4], sight[5]), e = at2(c, sight[0], sight[1], sight[2]), up = at2(c, sight[0] * 1.2, sight[1] + 0.15, sight[2] * 1.45); return { eye: e, look: v, tall: { eye: up, look: [v[0], v[1] - 0.12, v[2]] }, at: [q[0], q[2]], key: at2(c, 0.6, 2.3, 1.8) }; };
    const brooms = c => { day.busy = c; const S = i => { const x = Math.sin(i * PI / 2) * 0.10; return [[0.105 - x, 0.92, 0.300], [-0.10, -0.80, 0.58], [-0.94, 0.10, -0.10], "cane", 0.8]; }, L = i => { const x = Math.sin(i * PI / 2) * 0.07; return [[0.030 + x, 1.10, 0.235], [-0.55, -0.35, 0.75], [-0.30, -0.80, -0.50], "cane", 0.8]; }; acts.play(c, { stays: true, looks: true, keys: Array.from({ length: 24 }, (_, i) => [i * 0.42, { R: S(i), L: L(i), gaze: [Math.sin(i * PI / 2) * 0.12, 0.52], bow: 0.22 }]), things: [{ of: "broomPalm", in: [0, 0, 0, PI, 0, 0], keys: [[0, "R"]] }] }); };
    const tells2 = text => {
      if (/^Njeri says it to her customer/.test(text)) { const c = cast.njeri, p = day.out = folk.find(q => q.comes === "first"), a = at2(c, 0.55, 0, 1.25), b = at2(c, 0, 0, 0); crowd.place(p, a[0], a[2], Math.atan2(b[0] - a[0], b[2] - a[2]), true); p.always = p.shown = p.posed = true; p.act = "watch"; p.trek = null; p.hands = null; p.eyes = [b[0], b[2]]; crowd.hide(p, false); return calls(c, -1.15, 1.35, [-0.9, 1.75, 3.7, -0.45, 1.12, 0.4]); }
      if (/^You go from stall to stall/.test(text)) return calls(cast.graca, -0.95, 0.95, [0.7, 1.55, 3.3, -0.75, 1.10, 0.3]);
      if (/^Sunday does not shout/.test(text)) { brooms(cast.sunday); return calls(cast.sunday, -0.95, 1.05, [0.6, 1.55, 3.2, -0.72, 1.06, 0.3]); }
      if (/^By evening the orange stickers are still/.test(text)) return calls(cast.sunday, -0.75, 1.9, [0.9, 1.60, 4.3, -0.55, 1.45, -0.5]);
      return null;
    };
    const tell = text => {
      const early = morn.tell(text); if (early !== undefined) return early;
      if (on === "names") return /^The blackboard is still here/.test(text) ? SIGHTS.sheet : /^Somebody has crossed out the word LOST/.test(text) ? found() : null;
      if (on === "left") cast.ziada.attend?.(true); // she has put her work down before he gets to her
      if (on === "left") { dayOver(); armDown(); const d = tells2(text); if (d) return d; }
      if (on === "left" && /^At her bench, Ziada is not humming/.test(text)) return SIGHTS.tin;
      if (on === "left" && /^Ziada puts the screw back into the tin/.test(text)) { tied = true; bench(); return SIGHTS.shut; }
      if (on === "left") return /^It is the next morning|^The paper on the table/.test(text) ? SIGHTS.paper : /orange robot is still on its box/.test(text) ? (cast.other.spends(true), SIGHTS.empty) : null;
      if (!on) {
        if (/^The stage is empty\. You go up the steps/.test(text)) return arms("", SIGHTS.stands);
        if (/^From the stage you can see all seven/.test(text)) return arms("", SIGHTS.oversees);
        if (/^You lift your right arm, and you wave\. Your arm/.test(text)) return arms("waves", SIGHTS.greets);
        if (/^You put your arm down\./.test(text) && came) { arm.set("lowers"); return SIGHTS.greets; }
        if (/^You keep both arms at your sides/.test(text)) return arms("", SIGHTS.greets);
        return null;
      }
      armDown(); turned2 = later = null;
      if (/^Adjoa has carried a plate of rice/.test(text)) { const [x, z] = by(BOARD, 1.25, 0.45), yaw = facing(x, z, 2, -25); goes(prof, x, z, yaw); hold(""); const s = night.serves(x, z, yaw); hers.yaw = adjoa.node.rotation.y; /* or she turns back to the queue with the plate in her hands */ return s; }
      if (/^Somebody turns the music on/.test(text)) { written(false); return night.washes(); }
      if (/^Njeri puts a bag of onions/.test(text)) { came = where(); you(...night.YOU); return night.onions(); }
      if (/^The Professor takes his hand off the microphone/.test(text)) return scene.frees();
      if (/^The loose screw lies in your hand/.test(text)) return scene.palm();
      if (/^Chisomo holds out a yellow bow tie/.test(text)) return scene.gives();
      if (/^The Professor does not take the banknotes/.test(text)) return scene.lays();
      scene.back();
      if (/^Graça climbs onto the stage/.test(text)) return scene.tapes();
      if (/^Sunday starts towards the stage/.test(text)) { later = [3.4, () => { scene.back(); prof.setMood("laugh"); return "professor"; }]; return scene.holds(); }
      if (/\bputs the hat on\b/.test(text)) { later = [3.0, () => scene.recoils()]; waits = true; return null; }
      if (/^"Trust the rain!" says the orange robot, and it waves/.test(text)) { cast.other.setTalking(true); return SIGHTS.rain; }
      if (/^Njeri shuts her mouth hard/.test(text)) { cast.njeri.setMood("busy"); return "njeri"; }
      if (/^Njeri holds up her phone with a bill/.test(text)) { later = [3.0, () => { scene.back(); tells.looks(true); return "professor"; }]; return scene.bill(); }
      if (/^The Professor bows to Vusi/.test(text)) { later = [3.3, () => { scene.back(); stretch(Math.min(MOST, inLine + 2), true); return SIGHTS.queue; }]; return scene.bows(); }
      if (/^Sunday comes to the front/.test(text)) return scene.front();
      if (/^In the front row, Mzee Kito puts down his chalk/.test(text)) return scene.chalk(true, SEATS);
      if (/^The Professor does not answer\. Mzee Kito picks up/.test(text)) { later = [2.2, () => scene.chalk(false, SEATS)]; waits = true; prof.setMood("wary"); return "professor"; }
      if (books.noting) books.book("");
      if (/^Chisomo has a folded banknote in his hand/.test(text)) return scene.pockets(SEATS.chiso);
      if (/says a woman with a child/.test(text)) return scene.mother();
      if (/^You go up onto the stage\. The Professor puts his hand/.test(text)) return scene.hush();
      if (/^You speak into the microphone, and/.test(text)) return scene.micro();
      if (/^You speak into the microphone\. The Professor stops/.test(text)) { later = [2.4, () => { scene.back(); prof.setMood("wary"); return "professor"; }]; return scene.micro(); }
      if (/^The Professor stops smiling/.test(text)) { prof.setMood("wary"); return "professor"; }
      if (/^(Nobody in the crowd moves\. (A|The) woman picks up)/.test(text)) return scene.child();
      if (/^For a long time nobody answers\. Then Chisomo/.test(text)) return scene.climbs();
      if (night.does) { night.clear(); if (/blackboard|sentence/.test(text)) { const s = SEATS.chiso; goes(cast.chiso, s.x, s.z, s.yaw); cast.chiso.ground(true); } }
      let m;
      if (/^Baba Tunde puts up his hand/.test(text)) { hands.up(1); return SIGHTS.hands; }
      if (/^At the back, the bread man/.test(text)) { hands.up(2); return SIGHTS.bread; }
      if (/^Forty-three hands/.test(text)) { hands.up(3); return SIGHTS.count; }
      hands.down(); cash.homewards(); if (goat.on) goat.rests(BED);
      if (/^A brown goat with one bad ear walks out/.test(text)) { goat.comes(UNDER, OUTSIDE); return SIGHTS.under; }
      if (/^The goat has one bad ear/.test(text)) { goat.rests(BED); goat.looks(-0.30, 0.55); return SIGHTS.ear; }
      if (/^"That is my goat!" says Bosco/.test(text)) { bosco.eyes = [BED[0], BED[1]]; return SIGHTS.bosco; }
      hers.reach = 0; tells.heard("*"); books.heard("*"); if (books.works === "shuts" || /^(Spéciose puts her telephone back|Adjoa puts her roll)/.test(text)) books.laptop(""); rests(); heard();
      if (/^Njeri folds her arms/.test(text)) { tells.waits(true); tells.acts("phones"); return SIGHTS.folds; }
      if (/^The Professor takes out his telephone/.test(text)) { tells.looks(true); return "professor"; }
      if (/^Spéciose puts her telephone back/.test(text)) { tells.acts("takes"); return SIGHTS.picks; }
      if (/^Adjoa puts her roll/.test(text)) { tells.waits(false); tells.acts(""); }
      if (/^The Professor holds up a thick book/.test(text)) { polish(""); books.book("up"); return SIGHTS.raises; }
      if (/He opens his thick book at the last page/.test(text)) { polish(""); switches(false); books.book("read"); return SIGHTS.reads; }
      if (/^Mulenga opens his old laptop/.test(text)) { books.laptop("types"); return SIGHTS.types; }
      if (/Mulenga stands in the crowd with his laptop open/.test(text)) { later = [2.4, () => { armDown(); books.laptop("shuts"); return "mulenga"; }]; return arms("waves", SIGHTS.arm); }
      if (/^Mzee Kito stands up from his chair/.test(text)) { sums("rise", "sum"); return SIGHTS.sums; }
      if (/^In the front row, Mzee Kito writes two sentences/.test(text)) { sums("rise", "both"); return SIGHTS.sums; }
      if (/^In the front row, Mzee Kito knocks/.test(text)) { sums("knock"); return SIGHTS.knocks; }
      if (/^Sunday climbs onto the stage/.test(text)) { sums(""); polish("walk"); return SIGHTS.strides; } // Mzee Kito has been heard: at this cut he sits down again, and the sum stays
      if (/^Sunday puts down the broom\. He takes the cloth/.test(text)) { polish("rub"); return SIGHTS.shines; }
      polish("");
      if (/^Click\. The loudspeakers stop/.test(text)) { switches(true); return SIGHTS.clicks; }
      switches(false);
      if (/^Sunday puts down his broom\./.test(text) && held2.visible) su.lay = 0; // where he stands, among the traders
      if (/^Ziada comes through the crowd/.test(text)) { isAt("row"); isAt("beside", true); return SIGHTS.comes; }
      if (/^Ziada climbs onto the stage/.test(text)) { isAt("stage"); return SIGHTS.climbs; }
      if (/^Ziada unties the wire/.test(text)) { isAt("stage"); carries("open"); return SIGHTS.inside; }
      if (/^Ziada presses a button/.test(text)) { isAt("stage"); carries("open"); z.press = 1; later = [2.6, () => arms("rises", SIGHTS.arm)]; return SIGHTS.plays; }
      if (/^Your right arm shakes/.test(text)) { isAt("stage"); carries("open"); return arms("held", SIGHTS.arm); }
      if (/^Your right arm goes up/.test(text)) { isAt("stage"); carries("open"); return arms("waves then", SIGHTS.arm); }
      if (/^You lift your right arm, and you begin to wave/.test(text)) return arms("waves", SIGHTS.arm);
      if (/^Mulenga has carried his own/.test(text)) { isAt("row"); carries("under"); brings(true); mu.shy = 1; return SIGHTS.shoes2; }
      if (/^Mulenga plays the tape that he found/.test(text)) { brings(true); mu.press = 1; mu.t = 0; return SIGHTS.slow; }
      if (/^"Trust the rain!" says the Professor's orange robot, in the same/.test(text)) { brings(true); mu.press = 1; cast.other.setTalking(true); return SIGHTS.rain; }
      if (/^"And that is our choir/.test(text)) return SIGHTS.choir;
      if (/^"The robot on wheels was the Professor's once/.test(text)) { brings(false); leaves("up"); return SIGHTS.basket; } // at this cut Mulenga goes back to the traders; his loudspeaker stays
      if (/^The man at the back puts his basket down/.test(text)) { leaves("down"); return SIGHTS.basket; }
      if (/The man at the back walks out with his basket/.test(text)) { leaves("out"); stretch(Math.min(MOST, inLine + 4), true); return SIGHTS.goes; }
      if (/^Ziada (is standing where you left|stands in front of the stage with)/.test(text)) { isAt("beside"); z.yaw = -1.55; return SIGHTS.waits; }
      if (/^Behind the crowd, Bosco's coffee lorry/.test(text)) return SIGHTS.lorry;
      if (/^A queue forms at the table/.test(text)) { if (inLine < 3) stretch(3); stretch(Math.max(begins(), inLine), true); return SIGHTS.queue; }
      else if ((m = /\b(two|three|four|six) more people join the queue/i.exec(text))) stretch(Math.min(MOST, inLine + WORDS[m[1].toLowerCase()]), true) || /behind Adjoa/.test(text) ? SIGHTS.queue : null;
      else if (/Four people leave the queue/.test(text)) { stretch(Math.max(begins(), inLine - 4), true); return SIGHTS.queue; }
      else if (/goes to join the queue/.test(text)) { stretch(Math.min(MOST, inLine + 1), true); return SIGHTS.queue; }
      else if (/^Adjoa turns round in the queue/.test(text)) return "adjoa";
      else if (/Adjoa has reached the table/.test(text)) { atTable(); hers.reach = 1; return SIGHTS.desk; }
      else if (/walk back to the table/.test(text)) { atTable(); stretch(Math.min(MOST, inLine + 3), true); return SIGHTS.desk; }
      else if (/^Adjoa puts her roll of banknotes back/.test(text)) { atTable(); hold("tin"); return SIGHTS.desk; }
      else if (/^Adjoa climbs onto the stage/.test(text)) { hold(""); putDown.visible = true; stands(-1.15, -35.25, 0.22); return SIGHTS.shoes; }
      // The Professor at the door of his van, and Bosco, who has not tried to start his lorry.
      else if (/the Professor has walked away from the stage/.test(text)) { stretch(0); hold(""); if (hers.row) stands(...hers.row); goes(prof, 1.0, -20.85, PI + 0.1); turns2(0, -19.5); cash.sit(); return SIGHTS.lorry; }
      else if (/^The man in the red shirt has run away/.test(text)) { cash.walk(); return SIGHTS.sits; }
      else if (/^"My lorry will not start/.test(text)) { bosco.eyes = [1.0, -20.85]; return SIGHTS.bosco; }
      else if (/Bosco stops peeling his onion/.test(text)) { peels(false); bosco.eyes = [1.0, -20.85]; return SIGHTS.bosco; }
      else if (/\bsays Bosco\b/.test(text) || /^"The robot said that a sat/.test(text)) return SIGHTS.bosco;
      else if (/^Bosco climbs down from his lorry/.test(text)) { crowd.hide(bosco, true); crowd.hide(below, false); const [x, z] = by(BOARD, 1.25, 0.45); goes(prof, x, z, facing(x, z, 2, -25)); turns2(BOARD.x, BOARD.z); return SIGHTS.board; }
      // The last five names are written while we look on; then every name is there, and what he has paid.
      else if (/^So the people say their names/.test(text)) { write(); return SIGHTS.names; }
      else if (/^The people who paid a fee tonight/.test(text)) { cash.off(); written(false); const [x, z] = by(BOARD, 1.25, 0.45); goes(prof, x, z, facing(x, z, 2, -25)); return SIGHTS.owed; }
      else if (/^Chisomo picks up his two banknotes/.test(text)) { acts.gone("stamp"); written(false); reads(true); const [x, z] = by(BOARD, 2.3, 2.2); goes(prof, x, z, facing(x, z, ...by(BOARD, 0, 0))); return SIGHTS.finds; }
      else if (/^(Baba Tunde nods)/.test(text)) { if (reader.touches) { const [x, z] = by(BOARD, 1.25, 0.45); goes(prof, x, z, facing(x, z, 2, -25)); } reads(false); written(false); return null; }
      else if (/^(At the bottom of the blackboard|Under your sentence are two)/.test(text)) { reads(false); written(true); return SIGHTS.told2; }
      else if (/^"Move your lorry, Bosco/.test(text)) { peels(false); const x = -4.0, z = -22.3; goes(cast.njeri, x, z, facing(x, z, -2.0, -21.5)); bosco.eyes = [x, z]; return SIGHTS.told; }
      else if (/^Bosco drives his coffee lorry/.test(text)) { crowd.hide(bosco, true); drive.t = 0; return SIGHTS.leaves; }
      else if (/^You go on waving\. The queue grows/.test(text)) { later = [2.6, () => { armDown(); crowd.setLong(QUEUE); hands.away(true); stretch(all.length); return SIGHTS.long; }]; return arms("waves", SIGHTS.arm); }
      else if (/^Adjoa pays the fee/.test(text)) { atTable(); hers.reach = 1; later = [3.0, () => { later = [3.2, () => scene.pays(hands.bread)]; return scene.pays(baba); }]; return SIGHTS.desk; }
      else if (/^The Professor writes every payment/.test(text)) { if (all[0] === adjoa) hold("tin"); books.book("notes"); return "professor"; } // the picture goes to him, though he says nothing
      return null;
    };
    // Is anything of it in the picture? Three round patches of ground, against the way the eye looks; walls in between don't count.
    const SPOTS = [[0, -25, 13], [3, 5, 4], [2.4, 27, 6]];
    const seen = (eye, look) => { const lx = look.x - eye.x, lz = look.z - eye.z, l = Math.hypot(lx, lz) || 1; return SPOTS.some(([x, z, r]) => { const dx = x - eye.x, dz = z - eye.z, d = Math.hypot(dx, dz); return d < r + 1 || Math.acos(Math.max(-1, Math.min(1, (dx * lx + dz * lz) / (d * l)))) < 0.95 + Math.asin(Math.min(1, r / d)); }); };
    return {
      morn, acts, hands, arm, folk, get on() { return on === "evening"; }, get asked() { return asked === "evening"; }, get inLine() { return inLine; }, YOU, get small() { return on === "evening" && vu.off; }, get looks() { return came ? OVER : goat.on ? goat.face : su.does === "rub" ? OUT : su.does ? [sunday.node.position.x, sunday.node.position.y + sunday.headY, sunday.node.position.z] : null; }, know, set, line, tell, gathered, speaks,
      want(up) { asked = up; }, pats: p => goat.on === "rests" || goat.S.lies > 0.75 && goat.on ? Math.hypot(p.x - YOU[0], p.z - YOU[1]) < 0.1 && Math.abs(SK.math.turn(p.yaw - YOU[2])) < 0.1 : false, over() { dayOver(); later = null; waits = false; scene.back(); return armDown(); }, next() { const s = turned2; turned2 = null; return s; },
      update(eye, look, dt) {
        acts.update(dt); night.update(dt); scene.update(dt); morn.update(dt, clock += dt); board.update(dt); pulls(dt); if (ks.does && ks.does !== "said") rising(dt); if (z.t >= 0) comes(dt); if (su.does || su.lay >= 0) shines(dt); if (mu.t >= 0) beats(dt); if (vu.up) clicks(dt); books.update(dt); tells.update(dt); hands.update(dt); goat.update(dt); arm.update(dt); if (arm.S.does === "waves then" && arm.S.t > 3.3) people.bot.feel("Surprised"); if (later && (later[0] -= dt) < 0) { const f = later[1]; later = null; turned2 = f(); }
        if (goat.on === "out" && goat.S.t > 3.0) { goat.nears(NEAR, UPTO, BED); turned2 = SIGHTS.lies; }
        // It shakes as the engine starts, gathers way backwards, and stops where the van can pass. On to the next line, and it is there already.
        if (drive.t >= 0) { drive.t += dt; const u = Math.min(1, Math.max(0, drive.t - 0.7) / 4.6), k = u * u * u * (u * (6 * u - 15) + 10); drives(WAY_OUT * k); lorry.position.y = Math.sin(drive.t * 46) * 0.004; lorry.rotation.x = Math.sin(Math.PI * 2 * u) * -0.010; }
        if (asked !== on && !seen(eye, look)) { set(asked); return true; } return false; }
    };
  };
  SK.evening = { build, direct, FOLK, SEATS, broomShape };
})();
