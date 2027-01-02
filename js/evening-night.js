// How a good evening ends: Adjoa's plate of rice before the Professor, and later, at her chop bar, the Professor washing her twenty-nine
// bowls with his yellow sleeves rolled up while Chisomo counts them. And the bag of onions Njeri puts into PoWBoT's hands.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth } = SK.math, F = SK.kit.FLOATS, PI = Math.PI;
  const BAR = [-29, -2, 1.15], [S, C] = [Math.sin(BAR[2]), Math.cos(BAR[2])], at = (x, z) => [BAR[0] + x * C + z * S, BAR[1] - x * S + z * C]; // from where Adjoa stands: to her left, and forward
  const TABLE = at(1.35, 2.15), HIGH = 0.70;

  // ---- His sleeves. The forearm of the coat is drawn in to nothing, and a thick roll of cloth and his bare arm take its place ----
  const sleeves = prof => {
    const M = prof.flesh.model, g = prof.flesh.geometry, D = g.data, P = M.pieces.body.parts, name = v => P[D[v * F + 10]] || "", was = [], ties = [];
    const tone = part => { for (let v = 0; v < D.length / F; v++) if (name(v) === part) return [D[v * F + 6], D[v * F + 7], D[v * F + 8]]; }, cloth = tone("Cuff"), skin = tone("Arms"), white = tone("Shirt cuff");
    for (const [k, m] of [["L", 1], ["R", -1]]) {
      const E = M.heads[M.at["lowerarm01." + k]], W = M.heads[M.at["wrist." + k]], d = W.map((v, i) => v - E[i]), L2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], on = t => E.map((v, i) => v + d[i] * t);
      for (let v = 0; v < D.length / F; v++) {
        const o = v * F, q = name(v); if (D[o] * m < 0.2 || !/^(Coat|Coat trim\.001|Cuff|Shirt cuff|Button\.00[1-6])/.test(q)) continue;
        const p = [D[o] - E[0], D[o + 1] - E[1], D[o + 2] - E[2]], t = (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / L2, r = Math.hypot(...p.map((c, i) => c - d[i] * t)); if (t < 0.34 || t > 1.4 || r > 0.09) continue;
        was.push([o, D[o], D[o + 1], D[o + 2], ...on(0.36)]);
      }
      ties.push([k, on]);
    }
    // Three rolls of cloth, the shirt's white under them, and the arm.
    const sets = [], piece = (k, w, fn) => { const c = SK.clay.clay(); fn(c); const q = c.done(), n = q.data.length / F, s = new Uint8Array(n * 8), a = M.at["lowerarm01." + k], b = M.at["lowerarm02." + k]; for (let v = 0; v < n; v++) { s[v * 8] = a; s[v * 8 + 1] = b; s[v * 8 + 5] = Math.round(w * 255); s[v * 8 + 4] = 255 - s[v * 8 + 5]; } sets.push([q, s]); };
    const paint = (q, c) => { for (let v = 0; v < q.data.length; v += F) { q.data[v + 6] = c[0]; q.data[v + 7] = c[1]; q.data[v + 8] = c[2]; } };
    for (const [k, on] of ties) {
      piece(k, 0.55, c => c.tube({ path: [on(0.22), on(0.45), on(0.62), on(0.80)], r: [0.040, 0.0405, 0.036, 0.0295], sides: 14, color: "#8f5a3a", id: 90 })); paint(sets[sets.length - 1][0], skin);
      piece(k, 0, c => c.tube({ path: [on(0.440), on(0.462), on(0.478)], r: [0.048, 0.050, 0.043], sides: 16, color: "#ffffff", id: 91 })); paint(sets[sets.length - 1][0], white);
      piece(k, 0, c => { for (const [t, r] of [[0.26, 0.058], [0.335, 0.062], [0.41, 0.059]]) c.tube({ path: [on(t - 0.045), on(t - 0.03), on(t), on(t + 0.03), on(t + 0.045)], r: [r - 0.012, r - 0.003, r, r - 0.003, r - 0.012], sides: 16, color: "#f5c233", id: 92 }); }); paint(sets[sets.length - 1][0], cloth);
    }
    let points = 0, corners = 0; for (const [q] of sets) { points += q.data.length / F; corners += q.index.length; }
    const data = new Float32Array(points * F), wear = new Uint8Array(points * 8), index = new Uint32Array(corners); let p = 0, i = 0;
    for (const [q, s] of sets) { data.set(q.data, p * F); wear.set(s, p * 8); for (let c = 0; c < q.index.length; c++) index[i + c] = q.index[c] + p; p += q.data.length / F; i += q.index.length; }
    const rolls = node({ geometry: { data, skin: wear, index, count: corners, version: 0, x: 0, y: 0.95, z: 0, r: 1.25 }, bones: prof.flesh.bones, visible: false }); add(prof.body, rolls); let up = false;
    return on => { if (!on === !up) return; up = !!on; for (const [o, x, y, z, a, b, c] of was) { D[o] = on ? a : x; D[o + 1] = on ? b : y; D[o + 2] = on ? c : z; } g.version++; rolls.visible = up; prof.arm[1].tool.visible = !up; }; // he can't hold his cane and a bowl
  };

  // ---- The washing-up: a table with an enamel basin of soapy water, dirty bowls on his right, clean ones upside down on his left ----
  const COLORS = ["#e9dcc0", "#d9694a", "#4f9c8f", "#e6b34a"], DIRTY = [7, 6], CLEAN = [6, 5, 4]; // and one in his hands: twenty-nine
  const bowlAt = (k, x, y, z, over, i) => { const c = COLORS[(i * 7 + Math.floor(x * 31)) & 3], q = SK.clay.clay().surf({ at: (u, v, o) => { const a = v * 1.30, r = 0.030 + 0.050 * Math.sin(a), h = 0.058 * (1 - Math.cos(a)) / 0.733; o[0] = Math.sin(u) * r; o[1] = over ? -h : h; o[2] = Math.cos(u) * (over ? -r : r); }, nu: 18, nv: 4, color: c, id: 190 + i % 9, both: true }).cyl({ r: 0.031, h: 0.008, sides: 14, at: [0, over ? 0.002 : -0.002, 0], color: c, id: 190 + i % 9 }).done(); k.push(SK.marketProps.place(q, x, y, z)); };
  const washing = () => {
    const put = g => SK.marketProps.place(g, 0, 0, 0), k = [put(SK.acts.shape("table"))]; let n = 0;
    DIRTY.forEach((h, s) => { for (let i = 0; i < h; i++) bowlAt(k, -0.62 + s * 0.175, HIGH + 0.012 + i * 0.024, 0.12 - s * 0.05, false, n++); });
    CLEAN.forEach((h, s) => { for (let i = 0; i < h; i++) bowlAt(k, 0.30 + s * 0.175, HIGH + 0.066 + i * 0.024, 0.06 + (s % 2) * 0.10, true, n++); });
    const c = SK.clay.clay(); c.surf({ at: (u, v, o) => { const r = 0.175 + 0.065 * v; o[0] = Math.sin(u) * r; o[1] = HIGH + 0.004 + v * 0.125; o[2] = -0.02 + Math.cos(u) * r; }, nu: 28, nv: 3, color: "#f2efe4", id: 180, both: true }).cyl({ r: 0.178, h: 0.006, sides: 26, at: [0, HIGH + 0.005, -0.02], color: "#f2efe4", id: 180 });
    c.tube({ path: Array.from({ length: 29 }, (_, i) => [Math.sin(i / 28 * 2 * PI) * 0.241, HIGH + 0.131, -0.02 + Math.cos(i / 28 * 2 * PI) * 0.241]), r: 0.007, sides: 6, color: "#2f63b0", id: 181 }).cyl({ r: 0.224, h: 0.004, sides: 26, at: [0, HIGH + 0.095, -0.02], color: "#8fc3d6", id: 182 });
    const r = SK.math.random(12); for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = 0.10 + r() * 0.105, b = 0.014 + r() * 0.020; c.ball({ r: b, at: [Math.sin(a) * q, HIGH + 0.100, -0.02 + Math.cos(a) * q], scale: [1, 0.7, 1], sides: 8, rings: 6, color: "#ffffff", id: 183 + i % 5 }); }
    k.push(put(c.done())); return SK.marketProps.merge(k);
  };
  const foam = () => { const c = SK.clay.clay(); [[0, 0, 0, 0.016], [0.022, 0.004, 0.008, 0.012], [-0.018, 0.003, 0.012, 0.013], [0.006, 0.006, -0.018, 0.010]].forEach(([x, y, z, r], i) => c.ball({ r, at: [x, y, z], sides: 8, rings: 6, color: "#ffffff", id: 195 + i })); return c.done(); };

  const create = ({ world, cast, crowd, acts, root, goes, arm }) => {
    // Njeri's onions, in PoWBoT's hands: z is up in the frame of his body, and he faces -y.
    const net = node({ geometry: acts.shape("onionBag"), position: vec(0, -4.05, 1.55), rotation: vec(PI / 2, 0, 0), scale: vec(1 / arm.SIZE, 1 / arm.SIZE, 1 / arm.SIZE), visible: false }); add(arm.chest, net);
    const SITS = at(5.0, 0.0), YOU = [...at(3.95, 1.85), BAR[2] - 0.62];
    const prof = cast.professor, chiso = cast.chiso, adjoa = cast.adjoa, k = { does: "", t: 0 }; let table = null, roll = null, stool = null;
    const suds = node({ geometry: foam(), visible: false }), wet = node({ geometry: acts.shape("bowl"), matrix: SK.math.mat4.create(), visible: false }); add(prof.body, suds, wet);
    const [tx, tz] = TABLE, ground = world.groundAt(tx, tz), H = [...at(1.35, 1.52), BAR[2]], B = [...at(2.47, 2.22), BAR[2] - PI / 2 - 0.10];
    // Both hands at a bowl in the water: the left one holds it, the right one goes round in it with a cloth.
    const washes = (r, t) => {
      const D = SK.move.drift, a = t * 5.2, lift = smooth(0.55, 0.85, 0.5 + 0.5 * Math.sin(t * 0.55)), y = 0.905 + 0.10 * lift, x = 0.02 + D(t * 0.5, 3) * 0.012;
      r.bow = Math.max(r.bow, 0.46 - 0.10 * lift); r.fixed = true; r.gaze(0.02, 0.62 - 0.08 * lift);
      r.plant(1, [[x + 0.105, y + 0.035, 0.435], [-0.45, -0.42, 0.79], [-0.55, 0.80, 0.10], "ease", 1.0]);
      r.plant(-1, [[x - 0.085 + Math.cos(a) * 0.022, y + 0.075, 0.440 + Math.sin(a) * 0.022], [0.40, -0.62, 0.67], [0.30, -0.70, -0.64], "ease", 1.0]);
      wet.visible = true; const w = wet.matrix; SK.math.mat4.compose(w, { x: x + 0.020, y: y + 0.010, z: 0.545 }, { x: -0.25 - 0.35 * lift, y: 0, z: 0.10 }, { x: 0.95, y: 0.95, z: 0.95 });
      suds.position.x = x - 0.02; suds.position.y = y + 0.045; suds.position.z = 0.525;
    };
    // Chisomo's finger goes from bowl to bowl, and he says the number to himself.
    const counts = (r, t) => { const n = Math.floor(t * 1.7) % 6, u = smooth(0, 0.45, (t * 1.7) % 1), w = n + u; r.fixed = true; r.gaze(-0.05 + w * 0.05, 0.48 + (n % 2) * 0.05); r.bow = Math.max(r.bow, 0.16); r.plant(-1, [[-0.080 + w * 0.012, 0.985 - 0.030 * Math.sin(u * PI), 0.305 + w * 0.022], [0.10, -0.42, 0.90], [0.25, -0.88, -0.40], "point", 1.0]); };
    const washUp = on => {
      if (on && !table) { table = node({ geometry: washing(), position: vec(tx, ground, tz), rotation: vec(0, BAR[2], 0), fixed: true, visible: false }); add(root, table); }
      if (on) { roll ||= sleeves(prof); } roll?.(on); if (table) table.visible = on; suds.visible = on; wet.visible = on;
      if (on) { prof.load = washes; chiso.load = counts; } else { if (prof.load === washes) prof.load = null; if (chiso.load === counts) chiso.load = null; } prof.led = chiso.led = on;
    };
    const SIGHTS = {
      onions: { eye: [...at(4.75, 5.15)].flatMap((v, i) => i ? [1.72, v] : [v]), look: [...at(4.30, 1.50)].flatMap((v, i) => i ? [0.95, v] : [v]), tall: { eye: [...at(4.6, 6.4)].flatMap((v, i) => i ? [1.85, v] : [v]), look: [...at(4.35, 1.6)].flatMap((v, i) => i ? [0.80, v] : [v]) }, at: SITS, key: [...at(3.6, 4.6)].flatMap((v, i) => i ? [3.0, v] : [v]) },
      wash: { eye: [...at(0.75, 4.75)].flatMap((v, i) => i ? [1.70, v] : [v]), look: [...at(1.80, 1.75)].flatMap((v, i) => i ? [0.98, v] : [v]), tall: { eye: [...at(0.95, 6.3)].flatMap((v, i) => i ? [1.75, v] : [v]), look: [...at(1.80, 1.8)].flatMap((v, i) => i ? [0.75, v] : [v]) }, at: TABLE, key: [...at(0.6, 4.2)].flatMap((v, i) => i ? [3.0, v] : [v]) }
    };
    const inv = SK.math.mat4.create(), from = SK.math.mat4.create(), HANDS_ON = 1.85; // when the onions change hands
    const api = {
      SIGHTS, get does() { return k.does; },
      washes() { if (k.does === "wash") return SIGHTS.wash; k.does = "wash"; chiso.ground(false); goes(prof, ...H); goes(chiso, ...B); washUp(true); return SIGHTS.wash; },
      // The onions: they are in his hands before he can say anything. Adjoa points at the bench before her chop bar.
      onions() {
        if (k.does !== "wash") api.washes(); k.does = "onions"; k.t = 0; const [ax, az] = at(3.32, 2.72), d = 0.12 / Math.hypot(YOU[0] - ax, YOU[1] - az), nx = ax + (YOU[0] - ax) * d, nz = az + (YOU[1] - az) * d, njeri = cast.njeri; njeri.led = adjoa.led = true; njeri.setWalk(0); adjoa.setWalk(0);
        goes(njeri, nx, nz, Math.atan2(YOU[0] - nx, YOU[1] - nz)); goes(adjoa, ...at(5.62, 1.30), BAR[2] - 0.95);
        const N = (y, z) => { const H = [[0.038, y, z], [-0.15, -0.45, 0.88], [-0.97, 0.05, -0.15], "grip", 1]; return { L: H, R: H }; }, G = { ...N(1.10, 0.330), bow: 0.06, gaze: [0, 0.35] }, P = { ...N(0.60, 0.680), bow: 0.85, sink: 0.10, gaze: [0, 0.42] }; // by its neck, and down into his lap
        acts.play(njeri, { long: 3.4, looks: true, keys: [[0, G], [0.35, G], [1.25, P], [2.0, P], [2.7, { L: null, R: null, bow: 0, gaze: [0, 0.18] }]], things: [{ of: "onionBag", between: [0, -0.115, 0.02], keys: [[0, "LR"], [HANDS_ON, ""]] }] });
        const T = [[-0.36, 0.98, 0.26], [-0.72, -0.40, 0.56], [-0.30, -0.80, -0.52], "point", 1.0].map((v, i) => i < 3 ? [-v[0], v[1], v[2]] : v), J = [[0.36, 0.96, 0.27], [0.70, -0.44, 0.56], [0.30, -0.78, -0.54], "point", 1.0];
        acts.play(adjoa, { stays: true, looks: true, keys: [[0, { R: null }], [1.5, { R: null }], [2.0, { R: J, gaze: [-0.35, 0.10] }], [2.35, { R: T }], [2.7, { R: J }]] });
        net.visible = false; arm.set("holds"); return SIGHTS.onions;
      }, YOU,
      update(dt) { if (k.does !== "onions") return; k.t += dt; if (k.t <= HANDS_ON) { const b = acts.does(cast.njeri)?.things[0].held, m = SK.math.mat4; if (b) { m.invert(inv, arm.chest.world); m.mul(from, inv, b.world); } return; } // where the bag is, as his hands have it
        net.visible = true; const u = smooth(0, 0.22, k.t - HANDS_ON), p = net.position; p.x = from[12] * (1 - u); p.y = from[13] + (-4.05 - from[13]) * u; p.z = from[14] + (1.55 - from[14]) * u; },
      // Adjoa bends and puts the plate down on a stool before him.
      serves(x, z, yaw) {
        k.does = "rice"; adjoa.led = true; adjoa.setWalk(0); const sx = x + Math.sin(yaw) * 0.62, sz = z + Math.cos(yaw) * 0.62, g = world.groundAt(sx, sz); if (!stool) { stool = node({ geometry: acts.shape("stool-red"), visible: false }); add(root, stool); }
        stool.position.x = sx; stool.position.z = sz; stool.position.y = g; stool.visible = true;
        const side = yaw + 1.25, ax = sx + Math.sin(side) * 0.52, az = sz + Math.cos(side) * 0.52; goes(adjoa, ax, az, side + PI);
        const G = SK.acts.carry("rice"), DOWN = SK.acts.carry("rice", -0.479, 0.165), LOW = { bow: 1.00, sink: 0.34 };
        acts.play(adjoa, { long: 3.9, looks: true, keys: [[0, { ...G, bow: 0.25, sink: 0.05, gaze: [0, 0.45] }], [0.5, { ...G, bow: 0.25, sink: 0.05, gaze: [0, 0.45] }], [1.5, { ...DOWN, ...LOW, gaze: [0, 0.6] }], [2.3, { ...DOWN, ...LOW, gaze: [0, 0.5] }], [3.3, { L: null, R: null, bow: 0, sink: 0, gaze: [0, 0.05] }]], things: [{ of: "rice", between: SK.acts.CARRY.rice.between, keys: [[0, "LR"], [2.15, [sx, g + 0.462, sz, 0, yaw, 0]]] }] });
        const c = Math.cos(yaw), q = Math.sin(yaw), P = (a, b, y) => [sx + a * c + b * q, y, sz - a * q + b * c];
        return { eye: P(-1.15, 1.75, 1.72), look: P(0.05, -0.12, 0.92), tall: { eye: P(-1.95, 2.0, 1.75), look: P(0.05, -0.12, 0.82) }, at: [sx, sz], key: P(-0.9, 2.1, 2.6) };
      },
      speaks(who) { if (k.does === "rice" && who === "adjoa") adjoa.led = false; },
      clear() { if (!k.does) return; washUp(false); k.does = ""; if (stool) stool.visible = false; adjoa.led = cast.njeri.led = false; acts.stop(adjoa); acts.stop(cast.njeri); net.visible = false; }
    }; return api;
  };
  SK.eveningNight = { create };
})();
