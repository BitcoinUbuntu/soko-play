// Njeri waits for the Professor's lawyers, he looks at his telephone, and Spéciose, who has been on hers, climbs onto the stage and
// reads his thick book to the market. Her bag is on her right arm all evening; afterwards the book is in it. Used by js/evening.js.
(() => {
  "use strict";
  const SK = window.SK, { node, add, smooth } = SK.math, { unit, mix, cross, frame, put, at } = SK.eveningBook.ways;
  const HALF = Math.PI / 2, loose = geometry => node({ geometry, matrix: SK.math.mat4.create(), visible: false });
  // Hung from its handles: 0 is the middle of the arm that goes through them, z the way the arm goes.
  const bagShape = () => {
    const W = [[0, 0.132, 0.050], [0.14, 0.150, 0.066], [0.60, 0.146, 0.060], [1, 0.128, 0.040]], w = (v, k) => { let i = 0; while (i < 2 && v > W[i + 1][0]) i++; return W[i][k] + (W[i + 1][k] - W[i][k]) * smooth(W[i][0], W[i + 1][0], v); }, p = (v, e) => v < 0 ? -Math.pow(-v, e) : Math.pow(v, e);
    const LOW = -0.350, TOP = -0.112, wall = (inn, low) => (u, v, o) => { o[0] = p(Math.sin(u), 0.5) * (w(v, 1) - inn); o[1] = low + v * (TOP - low); o[2] = p(Math.cos(u), 0.5) * (w(v, 2) - inn); }, c = SK.clay.clay();
    c.surf({ at: wall(0, LOW), nu: 28, nv: 7, color: "#1b7f86", id: 182 }).surf({ at: (u, v, o) => wall(0.009, LOW + 0.012)(-u, v, o), nu: 28, nv: 2, color: "#123038", id: 183 });
    for (const m of [1, -1]) {
      c.tube({ path: [[-0.128, TOP, m * 0.006], [-0.105, TOP + 0.002, m * 0.038], [0.105, TOP + 0.002, m * 0.038], [0.128, TOP, m * 0.006]], r: 0.007, color: "#f2c14a", id: 184 });
      c.tube({ path: [[-0.072, TOP - 0.022, m * 0.052], [-0.070, TOP + 0.060, m * 0.050], [-0.040, 0.034, m * 0.046], [0, 0.052, m * 0.044], [0.040, 0.034, m * 0.046], [0.070, TOP + 0.060, m * 0.050], [0.072, TOP - 0.022, m * 0.052]], r: 0.0085, color: "#0f4d55", id: 185 });
    }
    return c.done();
  };
  // Its middle at 0, its screen up (y) and its foot towards z, as a hand lies under it.
  const phoneShape = (back, side) => SK.kit.mesh().box({ size: [0.074, 0.010, 0.152], at: [0, 0, 0], color: side }).box({ size: [0.066, 0.003, 0.144], at: [0, -0.006, 0], color: back }).box({ size: [0.062, 0.003, 0.128], at: [0, 0.0062, -0.003], color: "#a9e4f7", glow: 0.85 }).box({ size: [0.046, 0.002, 0.022], at: [0, 0.0086, -0.040], color: "#2f6f9a", glow: 0.6 }).done();

  const create = ({ njeri, prof, speciose, books, goes, me }) => {
    const bag = loose(bagShape()), kept = node({ geometry: books.shape, position: { x: 0.004, y: -0.186, z: -0.028 }, rotation: { x: HALF, y: 0, z: 0 }, visible: false }), hers = loose(phoneShape("#e0453a", "#8f2748")), his = loose(phoneShape("#f2c14a", "#1d1a28")), open = loose(books.open);
    add(bag, kept); add(speciose.body, bag, hers, open); add(prof.body, his);
    const s = { does: "", t: 0, row: null, has: false }, w = { waits: false, looks: false, t: 0 };
    // Bones as they are after everything has moved.
    const bone = (c, name) => { const B = c.flesh.bones, m = c.flesh.model, i = m.at[name] * 12, h = m.heads[m.at[name]]; return [0, 1, 2].map(q => B[i + q * 4] * h[0] + B[i + q * 4 + 1] * h[1] + B[i + q * 4 + 2] * h[2] + B[i + q * 4 + 3]); };
    const inHand = (c, o, far) => { // the telephone lies in the left hand, whatever that does
      const W = bone(c, "wrist.L"), K = bone(c, c.flesh.model.at["finger3-1.L"] !== undefined ? "finger3-1.L" : "wrist.L"), B = c.flesh.bones, i = c.flesh.model.at["wrist.L"] * 12, P = c.flesh.arms[0].palm, q = unit([0, 1, 2].map(r => B[i + r * 4] * P[0] + B[i + r * 4 + 1] * P[1] + B[i + r * 4 + 2] * P[2])), f = unit(K.map((v, n) => v - W[n])), F = frame([0, 0, 0], q, f.map(v => -v));
      F.p = W.map((v, n) => v + f[n] * far + F.Y[n] * 0.030); put(o.matrix, F);
    };
    const hangs = () => { const e = bone(speciose, "lowerarm01.R"), W = bone(speciose, "wrist.R"), d = W.map((v, i) => v - e[i]), z = unit([d[0], 0, d[2]]); put(bag.matrix, frame(e.map((v, i) => v + d[i] * 0.66), [0, 1, 0], z)); };
    const ARM = [[-0.125, 1.105, 0.315], unit([0.62, 0.10, 0.78]), unit([0.45, 0.80, -0.40]), "lap", 1.2];
    const EAR = [[0.150, 1.505, 0.115], unit([-0.12, 0.93, -0.34]), unit([-0.97, -0.10, 0.10])];

    // ---- Spéciose ----
    const FROM = [0.42, -35.12, 2.1], THERE = [1.10, -35.90, 1.42], FACES = 0.30;
    const carries = (r, t, talks) => {
      const D = SK.move.drift, u = s.t; r.plant(-1, ARM); r.after = hangs;
      if (s.does === "phones") { r.gaze(0.12, 0.30 + D(t * 0.5, 3) * 0.05); r.plant(1, [EAR[0].map((v, i) => v + D(t * 0.7, i) * 0.003), EAR[1], EAR[2], "piece", 1.1]); r.after = () => { hangs(); inHand(speciose, hers, 0.070); }; return; }
      if (s.does !== "takes" && s.does !== "reads") return;
      const k = 1 - smooth(3.15, 4.35, u), low = smooth(1.75, 2.9, u) * (1 - smooth(3.25, 4.3, u)), hold = { p: [0.0, 1.150 + D(t * 0.9, 2) * 0.006, 0.350], y: [-0.03, 0.80, -0.60], z: [0, -0.60, -0.80] }, to = books.near(speciose.node, books.REST);
      r.bow = 0.98 * low; r.sink = 0.44 * low; r.plant(-1, [mix(ARM[0], [-0.215, 0.660, 0.500], low), unit(mix(ARM[1], [0.20, -0.25, 0.95], low)), ARM[2], "lap", 1.2]); // the bag stays low with her
      if (u < 1.6) { // the telephone goes into the bag
        const i = smooth(0.15, 0.85, u), o = smooth(1.05, 1.6, u); r.gaze(-0.25 * i * (1 - o), 0.45 * (1 - o));
        r.plant(1, [mix(mix([0.120, 1.270, 0.300], [-0.105, 1.090, 0.235], i), [0.24, 1.02, 0.22], o), unit(mix(mix([-0.35, 0.60, 0.70], [-0.45, -0.88, 0.10], i), [0, -0.6, 0.8], o)), unit(mix([-0.75, 0.10, -0.65], [-0.60, 0.30, -0.74], i)), "piece", 0.9]);
        hers.visible = u < 1.0; r.after = () => { hangs(); inHand(speciose, hers, 0.130); }; return;
      }
      hers.visible = false; const f = frame(mix(hold.p, to.p, k), unit(mix(hold.y, unit(to.y), k)), unit(mix(hold.z, unit(to.z), k))), hand = at(f, mix([-0.095, -0.030, 0.035], [-0.130, 0.020, -0.235], k));
      const go = smooth(1.6, 2.6, u); r.plant(1, [mix([0.24, 1.02, 0.22], hand, go), unit(mix(f.X, f.Z, k)), unit(mix(f.Y, f.Y.map(v => -v), smooth(0.45, 0.55, k))), "flat", 0.9]);
      if (u >= 3.1) { put(open.matrix, f); open.visible = true; books.take(); s.has = true; }
      const on = smooth(4.2, 4.9, u); if (on > 0) r.plant(-1, [mix(ARM[0], at(f, [0.190, -0.032, 0.055]), on), unit(mix(ARM[1], f.X.map((v, i) => -v * 0.75 - f.Z[i] * 0.65), on)), unit(mix(ARM[2], f.Y, on)), "flat", 1.1]);
      // She reads: along the lines, and up at the market now and then.
      const up = talks || u > 5 ? smooth(0.35, 0.75, D(t * 0.55, 7)) : 0; r.gaze(u < 4.4 ? 0.15 * low : Math.sin(t * 1.9) * 0.07 * (1 - up), u < 4.4 ? 0.15 + 0.35 * low : 0.52 - 0.50 * up);
    };
    const acts = how => {
      if (s.does === how) return; s.does = how; s.t = 0; const on = !!s.row; speciose.led = how === "takes" || how === "reads"; speciose.setWalk(0); speciose.settle(); hers.visible = on && how === "phones"; open.visible = false;
      if (how === "phones") { goes(speciose, -0.98, -27.05, 2.95); speciose.setTalking(true); } else if (how === "takes") { goes(speciose, ...FROM); hers.visible = true; } else if (how === "reads") { s.t = 9; goes(speciose, THERE[0], THERE[1], FACES); open.visible = true; books.take(); s.has = true; } else if (on) goes(speciose, ...s.row);
      kept.visible = on && s.has && how === "";
    };
    const climbs = dt => {
      s.t += dt; if (s.does !== "takes") return; const u = s.t, k = smooth(0, 1.8, u), n = speciose.node, a = smooth(3.7, 5.0, u);
      n.position.x = FROM[0] + (THERE[0] - FROM[0]) * k; n.position.z = FROM[1] + (THERE[1] - FROM[1]) * k; n.rotation.y = FROM[2] + (THERE[2] - FROM[2]) * smooth(0.9, 1.9, u) + (FACES - THERE[2]) * a; speciose.setWalk(u < 1.6 ? 0.55 : u > 3.8 && u < 4.8 ? 0.28 : 0);
    };

    // ---- The Professor's telephone: out of his jacket pocket, a look, and back ----
    const peeks = (r, t) => {
      const u = w.t, out = smooth(0.45, 1.15, u) * (1 - smooth(3.3, 4.0, u)), in_ = smooth(0, 0.45, u) * (1 - smooth(4.1, 4.6, u)); if (u > 4.6) return;
      const p = mix(mix([0.300, 0.930, 0.060], [0.225, 1.090, 0.150], in_), [0.120, 1.190, 0.320], out), f = unit(mix([-0.35, -0.90, 0.20], [-0.30, 0.86, 0.42], out)), q = unit(mix([-0.80, 0.25, -0.50], [-0.30, 0.42, -0.86], out));
      r.plant(1, [p, f, q, "piece", 1.0]); his.visible = u > 0.45 && u < 4.0; if (out > 0.3) r.gaze(0.10, 0.52 * out); r.after = () => inHand(prof, his, 0.150);
    };
    const looks = on => { w.looks = on; w.t = 0; prof.settle(); if (on) prof.load = peeks; else { if (prof.load === peeks) prof.load = null; his.visible = false; } };
    // Njeri with her arms folded. When she speaks, her hands are her own.
    const folded = (r, t, talks) => { if (!talks) r.pose("crossed", t); };
    const waits = on => { w.waits = on; if (on) njeri.load = folded; else if (njeri.load === folded) njeri.load = null; };

    return {
      get does() { return s.does; }, acts, looks, waits,
      // The traders come to the stage, or go home; the evening is at its beginning.
      traders(on) { waits(false); looks(false); s.row = null; s.has = false; acts(""); speciose.led = false; const n = speciose.node; if (on) s.row = [n.position.x, n.position.z, n.rotation.y]; bag.visible = on; kept.visible = false; speciose.load = on ? carries : speciose.load === carries ? null : speciose.load; },
      heard(who) { if (w.looks && w.t > 0.1) looks(false); if (s.does === "takes") acts("reads"); },
      update(dt) { if (w.looks) w.t += dt; if (s.does) climbs(dt); }
    };
  };
  SK.eveningReader = { create };
})();
