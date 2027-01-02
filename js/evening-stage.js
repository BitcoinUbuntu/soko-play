// What happens on and before the stage while the Professor speaks: Graça's tape measure across his shoulders, Baba Tunde holding Sunday
// back, a bow to Vusi, a hand over the microphone, a woman who picks up her child, and Chisomo with a bow tie and two small banknotes.
(() => {
  "use strict";
  const SK = window.SK, { node, add, smooth } = SK.math, PI = Math.PI;
  const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), UP = 1.1, MIC = [-1.38, 2.64, -34.3];
  const ribbon = (pts, w, color, mark) => { // a tape measure: a band through these points, its marks across it
    const k = SK.kit.mesh(); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = b.map((v, q) => v - a[q]), l = Math.hypot(...d), flat = Math.hypot(d[0], d[2]); k.box({ size: [l * 1.04, w, 0.004], at: a.map((v, q) => (v + b[q]) / 2), rot: [0, -Math.atan2(d[2], d[0]), Math.atan2(d[1], flat)], color, ink: false }); if (i % 2) k.box({ size: [0.004, w * 0.55, 0.0055], at: [a[0], a[1] - w * 0.2, a[2]], rot: [0, -Math.atan2(d[2], d[0]), Math.atan2(d[1], flat)], color: mark, ink: false }); } return k.done(); };

  const create = ({ world, cast, crowd, folk, acts, arm, you, goes, where, root, hands, table }) => {
    const prof = cast.professor, { graca, sunday, chiso, njeri } = cast, baba = folk.find(p => p.act === "watch" && p.from[0] === 4.1), k = { does: "", t: 0, came: null, moved: new Map() };
    // Somebody is put somewhere else for a while; `back` brings them home again.
    const puts = (c, x, z, yaw) => { if (!k.moved.has(c)) { const p = c.node.position; k.moved.set(c, [p.x, p.y, p.z, c.node.rotation.y]); } c.led = true; c.setWalk(0); goes(c, x, z, yaw); c.settle?.(); };
    const S0 = { x: prof.sack.position.x, z: prof.sack.position.z, yaw: prof.sack.rotation.y };
    const bag = () => { const o = prof.sack, h = prof.home, n = prof.node, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), dx = h.x + S0.x - n.position.x, dz = h.z + S0.z - n.position.z; o.position.x = dx * c - dz * s; o.position.z = dx * s + dz * c; o.rotation.y = S0.yaw - n.rotation.y + h.yaw; }; // his bag stays where it is
    const back = () => {
      for (const [c, [x, y, z, yaw]] of k.moved) { c.led = false; const n = c.node; n.position.x = x; n.position.y = y; n.position.z = z; n.rotation.y = yaw; acts.stop(c); c.settle?.(); if (c === chiso) c.ground(true); } k.moved.clear();
      Object.assign(prof.sack.position, { x: S0.x, z: S0.z }); prof.sack.rotation.y = S0.yaw; tape.visible = false; acts.stop(prof); acts.stop(njeri);
      if (k.held) { baba.hands = null; baba.eyes = null; baba.shown = false; crowd.place(baba, ...baba.from, true); k.held = false; }
      if (k.front) { for (const p of k.front) if (!p.trek) crowd.place(p, ...p.from, true); k.front = null; }
      if (k.pays) { red.shown = false; const p = k.pays; p.hands = null; p.eyes = null; p.shown = false; if (p.bread) { hands.home(); crowd.hide(p, true); } else crowd.place(p, ...p.from, true); k.pays = null; paid.visible = false; }
      screw.visible = false; if (k.came) { arm.set(""); you(...k.came); k.came = null; }
    };
    const comes = (x, z, yaw) => { k.came ||= where(); you(x, z, yaw); };

    // ---- The tape measure, over his shoulders from behind; its ends hang down in front ----
    const tape = node({ geometry: ribbon([[-0.195, 1.150, 0.150], [-0.195, 1.260, 0.158], [-0.192, 1.350, 0.140], [-0.182, 1.420, 0.100], [-0.160, 1.455, 0.050], [-0.115, 1.475, 0.005], [-0.055, 1.490, -0.045], [0, 1.492, -0.058], [0.055, 1.488, -0.045], [0.115, 1.470, 0.005], [0.160, 1.448, 0.050], [0.182, 1.410, 0.100], [0.192, 1.335, 0.140], [0.195, 1.235, 0.158], [0.195, 1.120, 0.150]], 0.024, "#f7d33c", "#3a2436"), visible: false }); add(prof.body, tape);

    // ---- The Professor's hand over the microphone, bent down to somebody small ----
    const BY = [-1.02, -34.84, -1.52], hush = { on: 0, to: 0 };
    const covers = (r, t, talks) => {
      const u = hush.on, n = prof.node, dx = MIC[0] - n.position.x, dz = MIC[2] - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), x = dx * c - dz * s, z = dx * s + dz * c, y = MIC[1] - n.position.y, D = SK.move.drift;
      if (u > 0.02) r.plant(1, [[x - 0.075 * u + (1 - u) * -0.10, y - 0.055 - (1 - u) * 0.30, z - 0.040], [0.72, 0.36, 0.60], [0.42, 0.16, 0.89], "ease", 1.0]);
      r.bow = Math.max(r.bow, 0.52 * u); r.fixed = true; r.gaze(-0.05, 0.10 + 0.25 * u + D(t * 0.8, 3) * 0.02);
    };

    // ---- A woman and her child in the crowd: it sits on the ground by her till she takes it on her hip ----
    const she = folk.filter(p => p.act === "watch" && p.fem && !p.kid && !p.baby && !p.first && !p.late && !p.added && !p.sings).sort((a, b) => Math.hypot(a.from[0] - 2.2, a.from[1] + 25) - Math.hypot(b.from[0] - 2.2, b.from[1] + 25))[0], tot = crowd.little(she.ink + 77, "#f6c23a"); add(root, tot.own); she.shown = true;
    const lift = { t: -1, u: 0, c: 0 };
    const picks = (u, t) => { // 0: on the ground before her, 1: on her left hip, a leg on each side of it
      const c = Math.cos(she.yaw), s = Math.sin(she.yaw), w = smooth(0.42, 0.92, u), x = 0.30 - 0.055 * w, z = 0.44 - 0.375 * w, h = 0.80 * smooth(0.38, 0.95, u), o = tot.own, k = she.size;
      o.position.x = she.x + (x * c + z * s) * k; o.position.z = she.z + (-x * s + z * c) * k; o.position.y = world.groundAt(she.x, she.z) + h * k + 0.002; o.rotation.y = she.yaw + 0.35 + (-PI / 2 + 0.45 - 0.35) * w; o.rotation.z = -0.10 * w;
      tot.moves(t, w); tot.legs.forEach((l, i) => { const m = i ? -1 : 1; l.rotation.y = m * (0.26 + 0.62 * w); l.rotation.x += 0.72 * w; }); if (w > 0) { tot.arms[0].up.rotation.x += (-0.9 - tot.arms[0].up.rotation.x) * w; tot.arms[1].up.rotation.x += (-1.1 - tot.arms[1].up.rotation.x) * w; }
      she.stoop = smooth(0, 0.36, u) * (1 - smooth(0.42, 0.95, u)); const e = smooth(0, 0.34, u), y = h + 0.13;
      she.gently = e > 0.02; if (e > 0.02) she.hands = [[x + 0.065 - 0.02 * w, y + (1 - e) * 0.5 - 0.02 * w, z - 0.09 + 0.02 * w, 0.9, -0.3 - 0.5 * w, -0.5], [x - 0.185 - 0.065 * w - 0.10 * Math.sin(Math.PI * w), (y + (1 - e) * 0.5 + 0.02) * (1 - w) + (h + 0.19) * w, z + 0.02 + 0.05 * Math.sin(Math.PI * w) + (0.275 - z - 0.02) * Math.min(1, w * 2), 0.7, -0.5, -0.6]]; else she.hands = null; };

    const P = (eye, look, tall, at, key) => ({ eye, look, tall: { eye: tall[0], look: tall[1] }, at, key });
    const SIGHTS = {
      tape: P([0.95, 2.70, -33.85], [0.10, 2.42, -36.0], [[0.85, 2.6, -32.6], [0.05, 2.2, -36.0]], [0, -36], [0.9, 3.4, -34.2]),
      holds: P([1.75, 1.70, -32.5], [2.65, 1.22, -29.6], [[1.2, 1.85, -34.0], [2.55, 0.95, -29.9]], [2.5, -30], [1.4, 3.0, -32.0]),
      bows: P([1.55, 2.35, -32.6], [0.10, 1.95, -35.9], [[1.5, 2.4, -31.6], [0.10, 1.75, -35.9]], [0, -36], [1.2, 3.2, -33.8]),
      hush: P([-1.90, 2.35, -31.85], [-1.45, 1.92, -34.8], [[-1.75, 2.4, -30.9], [-1.45, 1.70, -34.8]], [-1.4, -34.8], [-1.0, 3.3, -32.6]),
      speaks: P([-0.35, 2.25, -32.0], [-1.25, 1.98, -34.9], [[-0.5, 2.3, -31.2], [-1.25, 1.75, -34.9]], [-1.3, -34.9], [-0.6, 3.2, -32.8]),
      close: P([0.42, 2.42, -34.05], [-0.72, 2.02, -35.72], [[0.45, 2.5, -33.6], [-0.70, 1.92, -35.7]], [-0.7, -35.6], [0.4, 3.2, -33.6]),
      feet: P([0.10, 2.20, -34.10], [-0.56, 1.52, -35.76], [[0.6, 2.35, -33.2], [-0.50, 1.45, -35.7]], [-0.5, -35.7], [0.4, 3.2, -33.6]),
      recoil: P([1.05, 3.35, -38.2], [-0.15, 1.35, -28.0], [[0.9, 3.5, -38.4], [-0.1, 1.2, -28.0]], [0, -25], [0, 5.0, -31.0]),
      gives: P([0.85, 2.35, -33.0], [-0.62, 1.78, -35.7], [[0.7, 2.45, -32.0], [-0.70, 1.62, -35.7]], [-0.7, -35.6], [0.2, 3.2, -33.6]),
      front: P([1.95, 2.15, -34.1], [0.55, 1.20, -31.2], [[1.95, 2.3, -34.7], [0.60, 1.0, -31.2]], [0.6, -31.2], [1.7, 3.2, -33.2]),
      fee: P([-2.55, 2.0, -32.35], [-4.85, 0.98, -31.05], [[-2.4, 2.2, -32.2], [-4.75, 0.75, -31.05]], [-4.6, -31.0], [-3.3, 2.6, -32.0]),
      bicycle: P([-2.45, 2.05, -32.3], [-5.05, 0.92, -30.85], [[-2.0, 2.35, -32.2], [-4.95, 0.65, -30.85]], [-4.8, -31.0], [-3.3, 2.6, -32.0]),
      bill: P([-1.05, 1.62, -29.75], [-1.72, 1.38, -28.1], [[-0.75, 1.7, -30.8], [-1.78, 1.05, -28.1]], [-1.86, -28.1], [-0.8, 2.6, -30.2]),
      child: null
    };
    const BOT_BY = [-2.02, -35.02, PI / 2 - 0.35], BOT_MIC = [-1.52, -34.98, 0.10], CHILD = [-0.98, -35.78, PI / 2 + 0.05], BESIDE = [-1.72, -35.42, 0.95];
    const screw = node({ geometry: acts.shape("screw"), position: SK.math.vec(0.93, -3.72, 0.72), rotation: SK.math.vec(PI / 2 + 1.2, 0, 0.6), scale: SK.math.vec(1.9 / arm.SIZE, 1.9 / arm.SIZE, 1.9 / arm.SIZE), visible: false }); add(arm.chest, screw);
    const red = folk.find(p => p.act === "sit" && !p.peels), paid = node({ geometry: acts.shape("note"), scale: SK.math.vec(2, 2, 2), visible: false }); add(root, paid);
    const hold = (x, y, z, f, q, s = "ease") => [[x, y, z], f, q, s, 0.9];
    const api = {
      SIGHTS, get does() { return k.does; }, back() { if (k.does) { back(); k.does = ""; if (prof.load === covers) prof.load = null; prof.led = false; hush.on = hush.to = 0; } },
      off() { api.back(); lift.t = -1; lift.u = 0; },
      tapes() { k.does = "tape"; k.t = 0; puts(graca, 0.27, -36.42, -0.10); tape.visible = true; prof.led = true;
        const y = 1.500 * 1.52 / graca.headY, H = x => [[x, y, 0.345], [0.05, -0.12, 0.99], [-0.10, -0.98, -0.14], "ease", 1.0];
        acts.play(graca, { stays: true, looks: true, keys: [[0, { L: H(-0.055), R: H(0.335), gaze: [-0.10, 0.02], twist: 0.10 }]] }); return SIGHTS.tape; },
      holds() { k.does = "holds"; k.t = 0; k.held = true; baba.shown = true; puts(sunday, 2.95, -29.2, facing(2.95, -29.2, 0.9, -36)); return SIGHTS.holds; },
      bows() { k.does = "bows"; prof.led = true; k.moved.set(prof, [0, UP, -36, 0]); goes(prof, 0, -36, 0.42); bag(); prof.settle();
        // A hand on his heart; it goes down and forward with his chest.
        const heart = b => { const c = Math.cos(b * 0.80), n = Math.sin(b * 0.80), on = ([x, y, z]) => [x, y * c - z * n, y * n + z * c], [x, y, z] = on([0.035, 0.185, 0.155]); return hold(x, 1.00 + y, z, on([-0.95, 0.28, 0.10]), on([0.05, 0.10, -0.99]), "flat"); }, L = heart(0), low = heart(0.72);
        acts.play(prof, { long: 3.2, looks: true, keys: [[0, { L: null, bow: 0, gaze: [0, 0.05] }], [0.55, { L, bow: 0.06, gaze: [0, 0.05] }], [1.25, { L: low, bow: 0.72, gaze: [0, 0.35] }], [1.75, { L: low, bow: 0.72, gaze: [0, 0.35] }], [2.5, { L, bow: 0.02, gaze: [0, 0.03] }], [3.1, { L: null, bow: 0, gaze: [0, 0.03] }]] }); return SIGHTS.bows; },
      hush() { api.back(); k.does = "hush"; k.t = 0; prof.led = true; k.moved.set(prof, [0, UP, -36, 0]); goes(prof, ...BY); bag(); prof.load = covers; prof.settle(); hush.on = 0; hush.to = 1; comes(...BOT_BY); return SIGHTS.hush; },
      frees() { if (k.does !== "hush") { api.hush(); hush.on = 1; } hush.to = 0; return SIGHTS.hush; },
      micro() { api.back(); k.does = "micro"; prof.led = true; k.moved.set(prof, [0, UP, -36, 0]); goes(prof, -0.52, -35.30, -0.62); bag(); prof.settle(); comes(...BOT_MIC); return SIGHTS.speaks; },
      bill() { k.does = "bill"; const L = [[0.150, 1.300, 0.360], [-0.05, 0.97, 0.22], [-0.20, 0.22, 0.95], "piece", 0.9];
        acts.play(njeri, { stays: true, looks: true, keys: [[0, { L: "pocket", gaze: [0, 0.1] }], [0.3, { L: "pocket" }], [1.0, { L, gaze: [0, 0] }]], things: [{ of: "phoneTeal", keys: [[0, ""], [0.45, "L"]] }] }); return SIGHTS.bill; },
      front() { k.does = "front"; k.t = 0; puts(sunday, 1.35, -29.9, facing(1.35, -29.9, 0.62, -31.35)); return SIGHTS.front; },
      // Chisomo looks at PoWBoT with a folded banknote in his hand, and puts it back.
      pockets(q) { api.back(); k.does = "pockets"; const a = SK.math.turn(facing(q.x, q.z, -0.9, -32.9) - q.yaw), c = Math.cos(q.yaw), s = Math.sin(q.yaw), at = (x, y, z) => [q.x + x * c + z * s, y, q.z - x * s + z * c], H = [[0.105, 0.640, 0.330], [-0.35, 0.05, 0.93], [-0.20, 0.93, 0.30], "flat", 0.9], P = [[0.205, 0.300, 0.080], [-0.20, -0.85, 0.40], [-0.95, 0.10, -0.15], "piece", 0.9];
        acts.play(chiso, { stays: true, looks: true, keys: [[0, { R: H, gaze: [0, 0.45] }], [0.7, { R: H, gaze: [0, 0.45] }], [1.3, { R: H, gaze: [a, -0.05] }], [3.4, { R: H, gaze: [a, -0.05] }], [4.2, { R: P, gaze: [-0.2, 0.40] }], [4.5, { R: P, gaze: [-0.2, 0.40] }], [5.3, { R: null, gaze: [0, 0.30] }]], things: [{ of: "stamp", size: 2.1, far: 0.10, off: 0.020, keys: [[0, "R"], [4.3, ""]] }] });
        return { eye: at(-0.35, 1.30, 1.45), look: at(0.0, 0.58, 0.12), tall: { eye: at(-0.55, 1.05, 2.0), look: at(0, 0.48, 0.10) }, at: [q.x, q.z], key: at(-0.6, 1.9, 1.4) }; },
      // One after another they put a banknote into the cash box: Baba Tunde, and the bread man with his other hand on his bicycle.
      pays(p) { api.back(); k.does = "pays"; k.t = 0; k.pays = p; red.shown = true; puts(cast.adjoa, 1.6, -31.3, PI); const yaw = table.yaw + PI + (p.bread ? 0.10 : 0), c = Math.cos(table.yaw), s = Math.sin(table.yaw), at = (x, z) => [table.x + x * c + z * s, table.z - x * s + z * c], [x, z] = at(p.bread ? -0.40 : -0.16, 0.66); p.shown = true; if (p.bread) { crowd.hide(p, false); hands.stands(x, z, yaw); } else crowd.place(p, x, z, yaw, true); p.eyes = at(-0.22, -0.3); api.update(0);
        return p.bread ? SIGHTS.bicycle : SIGHTS.fee; },
      mother() { const s = api.child(true); return s; },
      // Mzee Kito puts his chalk on the ground beside his stool, and picks it up again.
      chalk(down, seats) { k.does = "chalk"; const { kito } = cast, s = seats.kito, q = seats.chiso, c = Math.cos(s.yaw), n = Math.sin(s.yaw), at = (x, y, z) => [s.x + x * c + z * n, y, s.z - x * n + z * c];
        const K = [[0.290, 0.725, 0.335], [-0.05, -0.30, 0.95], [-0.10, -0.94, -0.30], "ease", 0.9], H = [[0.215, 0.700, 0.330], [-0.18, -0.25, 0.95], [-0.20, -0.94, -0.24], "piece", 1.0], D = [[0.345, 0.070, 0.350], [-0.05, -0.85, 0.52], [-0.15, -0.50, -0.85], "piece", 1.0], O = [[0.400, 0.450, 0.400], [-0.12, -0.50, 0.86], [-0.18, -0.85, -0.50], "piece", 1.0], h = down ? [[0, { R: H, L: null, gaze: [-0.1, 0.35], bow: 0 }], [0.7, { R: H, L: null, gaze: [-0.1, 0.35], bow: 0 }], [1.2, { R: O, gaze: [-0.22, 0.42], bow: 0.5, L: K }], [1.7, { R: D, gaze: [-0.35, 0.5], bow: 1.22, L: K }], [2.6, { R: D, gaze: [-0.35, 0.5], bow: 1.22, L: K }], [3.1, { R: O, gaze: [-0.18, 0.3], bow: 0.5, L: K }], [3.6, { R: null, L: null, gaze: [0, 0.1], bow: 0 }]] : [[0, { R: null, L: null, bow: 0, gaze: [-0.2, 0.2] }], [0.45, { R: O, gaze: [-0.28, 0.35], bow: 0.5, L: K }], [0.9, { R: D, gaze: [-0.35, 0.5], bow: 1.22, L: K }], [1.7, { R: D, gaze: [-0.35, 0.5], bow: 1.22, L: K }], [2.2, { R: O, gaze: [-0.18, 0.3], bow: 0.5, L: K }], [2.7, { R: H, L: null, gaze: [0, 0.05], bow: 0 }]];
        const [gx, gy, gz] = at(-0.33, world.groundAt(s.x, s.z) + 0.007, 0.37), lies = [gx, gy, gz, 0, s.yaw + 0.9, 0]; acts.gone("chalk"); acts.play(kito, { stays: true, looks: true, keys: h, things: [{ of: "chalk", size: 1.5, far: 0.10, off: 0.014, keys: down ? [[0, "R"], [2.45, lies]] : [[0, lies], [1.6, "R"]] }] });
        if (down) { const a = SK.math.turn(facing(q.x, q.z, -0.9, -32.9) - q.yaw); acts.play(chiso, { stays: true, looks: true, keys: [[0, { gaze: [a * 0.2, 0.05] }], [1.6, { gaze: [a * 0.2, 0.05] }], [2.1, { gaze: [a, -0.05] }], [3.6, { gaze: [a, -0.05] }], [4.3, { gaze: [0.1, 0.55] }]] }); }
        const mx = down ? s.x * 0.6 + q.x * 0.4 : s.x, mz = down ? s.z * 0.6 + q.z * 0.4 : s.z, e = down ? 2.35 : 1.8; return { eye: [mx - 0.5, 1.25, mz - e], look: [mx, 0.66, mz], tall: { eye: [mx - 0.6, 1.5, mz - e - 0.6], look: [mx, 0.55, mz] }, at: [mx, mz], key: [mx - 0.8, 2.3, mz - 1.8] }; },
      // The loose screw in PoWBoT's hand.
      palm() { const [x, z, yaw] = BOT_BY; api.back(); k.does = "palm"; comes(...BOT_BY); arm.set("holds"); screw.visible = true; const c = Math.cos(yaw), s = Math.sin(yaw), at = (u, y, v) => [x + u * c + v * s, UP + y, z - u * s + v * c];
        return { eye: at(0.20, 1.00, 0.70), look: at(0.05, 0.49, 0.26), tall: { eye: at(0.22, 1.15, 1.08), look: at(0.03, 0.52, 0.28) }, at: [x, z], key: at(-0.5, 1.8, 1.2) }; },
      child(stands) { if (!lift.u && !stands) { lift.t = 0; lift.u = 0.001; } const c = Math.cos(she.yaw), s = Math.sin(she.yaw), at = (x, y, z) => [she.x + x * c + z * s, y, she.z - x * s + z * c];
        return SIGHTS.child = { eye: at(0.95, 1.55, 2.5), look: at(0.12, 0.92, 0.1), tall: { eye: at(1.0, 1.6, 3.0), look: at(0.10, 0.85, 0.1) }, at: [she.x, she.z], key: at(0.8, 2.2, 1.5) }; },
      // Chisomo on the stage, PoWBoT beside him. He holds his other hand out later.
      climbs() { api.back(); k.does = "chiso"; k.t = 0; chiso.ground(false); puts(chiso, ...CHILD); comes(...BESIDE); return SIGHTS.gives; },
      gives() { if (k.does !== "chiso") api.climbs(); acts.play(chiso, { stays: true, looks: true, keys: [[0, { L: "pocket", R: "pocket", gaze: [0, 0.4] }], [0.35, { L: "pocket", R: "pocket" }], [1.25, { L: hold(0.105, 1.10, 0.40, [-0.15, 0.10, 0.98], [-0.10, 0.99, -0.05], "flat"), R: hold(0.105, 1.10, 0.40, [-0.15, 0.10, 0.98], [-0.10, 0.99, -0.05], "flat"), gaze: [0, -0.12] }]], things: TIE }); chiso.node.rotation.y = CHILD[2]; return SIGHTS.close; },
      lays() { if (k.does !== "chiso") api.climbs(); const Y = UP + 0.005, h = hold(0.105, 1.10, 0.40, [-0.15, 0.10, 0.98], [-0.10, 0.99, -0.05], "flat"), d = hold(0.11, 0.115, 0.50, [-0.10, -0.55, 0.83], [-0.15, -0.83, -0.54], "piece"), L = hold(0.105, 1.06, 0.36, [-0.15, 0.10, 0.98], [-0.10, 0.99, -0.05], "flat"), low = hold(0.200, 0.44, 0.44, [-0.15, 0.10, 0.98], [-0.10, 0.99, -0.05], "flat"); chiso.node.rotation.y = CHILD[2];
        const FEET = [CHILD[0] + 0.55, CHILD[1] + 0.11]; acts.play(chiso, { stays: true, looks: true, keys: [[0, { L, R: h, gaze: [0, -0.10], bow: 0, sink: 0 }], [1.2, { L, R: h, gaze: [0, 0.10], bow: 0, sink: 0 }], [2.1, { L: low, R: d, gaze: [0, 0.5], bow: 1.15, sink: 0.70 }], [2.9, { L: low, R: d, gaze: [0, 0.5], bow: 1.15, sink: 0.70 }], [3.8, { L, R: null, gaze: [0, -0.10], bow: 0, sink: 0 }]],
          things: [TIE[0], ...[0, 1].map(i => ({ of: "stamp", size: 1.7, in: [0.016 - 0.040 * i, 0.006 + i * 0.006, 0.016 * i, 0, 0.5 * i, 0], far: 0.10, off: 0.018, keys: [[0, "R"], [2.75, [FEET[0], Y, FEET[1] + i * 0.05, 0, 0.4 + i, 0]]] }))] }); return SIGHTS.feet; },
      // The front of the crowd steps back when he puts his black hat on.
      recoils() { k.does = "recoil"; k.t = 0; k.front = folk.filter(p => p.act === "watch" && p.node.visible && !p.trek && !p.late && Math.hypot(p.x, p.z + 36) < 12.0 && Math.abs(p.x) < 7); return SIGHTS.recoil; },
      // Somebody speaks: what ends then, and what goes on.
      speaks(who) {
        const d = k.does; if (!d) return; if (d === "hush" && who === "professor" || d === "tape" && who === "graca" || d === "front" && /^(sunday|professor)$/.test(who) || d === "chiso" && /^(chiso|ziada)$/.test(who) || d === "bill" && who === "njeri") { if (d === "hush") hush.on = hush.to; if (d === "front") k.t = 9; if (who === "chiso") chiso.node.rotation.y = 0.72; return; } api.back(); },
      update(dt) {
        k.t += dt; if (k.does === "pays") { const p = k.pays, m = 1 / p.size, u = smooth(0.35, 1.25, k.t) * (1 - smooth(1.95, 2.7, k.t)), mix = (a, b) => a + (b - a) * u, x = mix(-0.20, p.bread ? -0.17 : -0.09), y = mix(0.98, 1.00 - 0.05 * smooth(1.3, 1.6, k.t)), z = mix(0.20, 0.47); p.hands = [null, [x * m, y * m, z * m, 0.75, -0.75, -0.45]];
          const c = Math.cos(p.yaw), s = Math.sin(p.yaw), o = paid.position, fall = smooth(1.62, 1.90, k.t), f = z + 0.075; o.x = p.x + x * c + f * s; o.z = p.z - x * s + f * c; o.y = world.groundAt(p.x, p.z) + y - 0.03 - 0.13 * fall; if (fall > 0) o.y = Math.min(o.y, world.groundAt(p.x, p.z) + 0.92 - 0.13 * fall); paid.rotation.y = p.yaw + 1.4; paid.rotation.x = 0.5; paid.visible = k.t < 1.88; }
        if (k.does === "hush") { hush.on += (hush.to - hush.on) * SK.math.damp(5, dt); }
        tot.own.visible = she.node.visible && she.body.visible; if (lift.t >= 0) { lift.t += dt; lift.u = Math.max(0.001, Math.min(1, (lift.t - 0.35) / 2.3)); if (lift.u >= 1) lift.t = -1; } if (tot.own.visible) picks(lift.u, lift.c += dt); else { she.hands = null; she.stoop = 0; she.gently = false; }
        if (k.does === "holds") { // three steps; then a hand on each side of his arm
          const u = Math.min(1, k.t / 1.5), v = u < 1 ? 0.55 : 0, a = sunday.node, yaw = a.rotation.y, d = 1.05 * (u - u * u * 0.25) / 0.75, x = 2.95 + Math.sin(yaw) * d, z = -29.2 + Math.cos(yaw) * d; goes(sunday, x, z, yaw); sunday.setWalk(v ? 0.7 : 0);
          const c = Math.cos(yaw), s = Math.sin(yaw), bx = x + 0.46 * c - 0.16 * s, bz = z - 0.46 * s - 0.16 * c, by = yaw - 0.72; crowd.place(baba, bx, bz, by, true); baba.eyes = [x, z]; const m = 1 / baba.size, e = smooth(0.7, 1.3, k.t); baba.hands = e > 0.02 ? [[0.02 * m, (0.86 + 0.32 * e) * m, (0.18 + 0.16 * e) * m, 0.7, -0.6, -0.4], [-0.20 * m, (0.86 + 0.26 * e) * m, (0.16 + 0.18 * e) * m, 0.7, -0.7, -0.4]] : null;
        } else if (k.does === "recoil") for (const p of k.front) { const [x, z] = p.from, l = Math.hypot(x, z + 36), e = p.seed % 1, u = 0.55 * smooth(0.35 + e * 0.5, 1.05 + e * 0.5, k.t); crowd.place(p, x + x / l * u, z + (z + 36) / l * u, p.yaw, true); }
        else if (k.does === "front") { const u = smooth(0, 1.9, k.t), x = 1.35 + (0.62 - 1.35) * u, z = -29.9 - 1.45 * u; goes(sunday, x, z, u < 1 ? facing(1.35, -29.9, 0.62, -31.35) : facing(x, z, 0.1, -36)); sunday.setWalk(u > 0.01 && u < 0.97 ? 0.75 : 0); }
      }
    };
    const TIE = [{ of: "bow", size: 1.35, far: 0.10, off: 0.026, keys: [[0, ""], [0.45, "L"]] }, ...[0, 1].map(i => ({ of: "stamp", size: 1.7, in: [0.016 - 0.040 * i, 0.006 + i * 0.006, 0.016 * i, 0, 0.5 * i, 0], far: 0.10, off: 0.018, keys: [[0, ""], [0.45, "R"]] }))];
    return api;
  };
  SK.eveningStage = { create };
})();
