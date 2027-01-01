// The last evening's two books of record: the Professor's thick one, which he holds up, reads an address from and leans against the
// orange robot's box, and Mulenga's old laptop, which he types the address into. Until then the book sticks out of the Professor's
// bag, and the laptop is under Mulenga's arm. Used by js/evening.js.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth } = SK.math, PI = Math.PI;
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // A thing's own directions from the way of its upper side (y) and of the edge nearest its reader (z).
  const frame = (p, y, z) => { const Z = unit(z), X = unit(cross(y, Z)); return { p, X, Y: cross(Z, X), Z }; };
  const put = (m, f) => { for (let i = 0; i < 3; i++) { m[i] = f.X[i]; m[4 + i] = f.Y[i]; m[8 + i] = f.Z[i]; m[12 + i] = f.p[i]; } };
  const at = (f, [x, y, z]) => f.p.map((v, i) => v + f.X[i] * x + f.Y[i] * y + f.Z[i] * z);
  const dressed = (name, glow = 0.2) => { const G = SK.marketProps; return G.merge([G.place(SK.ours.shape(name).find(s => !s.name).g, 0, 0, 0, 0, 1, { glow })]); };
  const held = geometry => node({ geometry, matrix: SK.math.mat4.create(), visible: false });
  // The address, as it stands in the book: nine groups of four signs, each low, middling or tall.
  const ADDRESS = "2121 2222 0102 0001 1012 0200 2011 0100 0221".split(" ");

  const create = ({ prof, mulenga, root, goes, robot }) => {
    // ---- The book ----
    const shut = held(dressed("book-shut")), open = held(dressed("book-open")), there = held(open.geometry), stowed = node({ geometry: shut.geometry, position: vec(-0.060, 0.415, -0.026), rotation: vec(PI / 2 - 0.05, 0, 0), visible: false });
    add(prof.body, shut, open); add(root, there); add(prof.sack, stowed);
    const S = { x: prof.sack.position.x, z: prof.sack.position.z, yaw: prof.sack.rotation.y }, b = { does: "", t: 0, low: 0, said: false, laid: false, seen: false, on: false }, READS = [1.10, -35.90, 0.42], LAYS = 1.42;
    // Where it leans, its foot on the boards and its back against the box; as directions in the market.
    const REST = (() => { const a = robot.rotation.y, F = [Math.sin(a), 0, Math.cos(a)], c = Math.cos(1.05), s = Math.sin(1.05), q = robot.position; return frame([q.x + F[0] * 0.166 - 0.06, q.y + 0.1125, q.z + F[2] * 0.166], [F[0] * s, c, F[2] * s], [F[0] * c, -s, F[2] * c]); })(); put(there.matrix, REST);
    const near = (n, f) => { const c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), t = ([x, y, z]) => [x * c - z * s, y, x * s + z * c]; return { p: t([f.p[0] - n.position.x, f.p[1] - n.position.y, f.p[2] - n.position.z]), y: t(f.Y), z: t(f.Z) }; };
    // His bag stands still, wherever he goes: it is part of him.
    const bag = stays => { const o = prof.sack, h = prof.home, n = prof.node; if (!stays) { o.position.x = S.x; o.position.z = S.z; o.rotation.y = S.yaw; return; } const c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y), dx = h.x + S.x - n.position.x, dz = h.z + S.z - n.position.z; o.position.x = dx * c - dz * s; o.position.z = dx * s + dz * c; o.rotation.y = S.yaw + h.yaw - n.rotation.y; };
    // Bent down he leans on the cane further out: its foot stays where it was, and his arm would otherwise be folded too far to reach its top.
    const leans = (r, low) => { if (low < 0.01) return; const F = [-0.2686, 0, 0.1469], d = unit(mix([0.1226, 0.857, 0.0891], [-0.15, 0.76, 0.40], low)), Z = d.map(v => -v), Y = unit(Z.map((v, i) => (i === 2 ? 1 : 0) - v * Z[2])), X = cross(Y, Z); r.wield(-1, F.map((v, i) => v + d[i] * 0.870), Z, Y.map((v, i) => v * Math.cos(0.617) + X[i] * Math.sin(0.617)), "cane", 0.646); };
    const holds = (r, t, talks) => {
      const D = SK.move.drift;
      if (b.does === "up") {
        const k = smooth(0.15, 1.0, b.t) * (1 - 0.72 * b.low), w = D(t * 1.1, 3) * 0.012, f = frame(mix([0.100, 1.130, 0.345], [0.370, 1.560, 0.275], k).map((v, i) => i === 1 ? v + w : v), mix([-0.10, 0.45, 1], [-0.22, 0.10, 1], k), [0.02, -1, mix([0.45], [0.10], k)[0]]);
        put(shut.matrix, f); const e = 1 - smooth(0.45, 0.95, k), up = f.Z.map(v => -v); // high up it leans on his palm; lower down it stands on it
        r.plant(1, [at(f, mix([0.012, -0.014, 0.150], [0.085, -0.008, 0.138], e)), unit(mix(up, f.X.map((v, i) => -v + f.Y[i] * 0.25), e)), unit(mix(f.Y, up, e)), "flat", 0.8]); return;
      }
      const u = b.does === "notes" ? Math.min(b.t, 3) : b.t, k = smooth(4.7, 5.75, u), low = smooth(4.5, 5.65, u) * (1 - smooth(5.95, 6.9, u)), hold = { p: [0.085, 1.195 + D(t * 0.9, 2) * 0.006, 0.350], y: [-0.03, 0.80, -0.60], z: [0, -0.60, -0.80] }, to = near(prof.node, REST);
      r.bow = 0.98 * low; r.sink = 0.48 * low; leans(r, smooth(4.5, 5.5, u) * (1 - smooth(6.35, 7.2, u))); r.gaze(u < 4.4 ? Math.sin(u * 2.3) * 0.05 - 0.05 : 0.20 * low, u < 4.4 ? 0.56 : 0.45 * low);
      if (b.laid) { if (u < 6.2) r.plant(1, [mix(b.hand, [0.30, 1.02, 0.18], smooth(5.8, 6.2, u)), b.f, b.q, "flat", 0.9]); return; }
      const f = frame(mix(hold.p, to.p, k), unit(mix(hold.y, unit(to.y), k)), unit(mix(hold.z, unit(to.z), k))); put(open.matrix, f);
      b.hand = at(f, mix([-0.095, -0.030, 0.035], [-0.130, 0.020, -0.235], k)); b.f = unit(mix(f.X.map((v, i) => v - 0.16 * f.Y[i]), f.Z, k)); b.q = unit(mix(f.Y.map((v, i) => v + 0.16 * f.X[i] - 0.20 * f.Z[i]), f.Y.map(v => -v), smooth(0.45, 0.55, k))); r.plant(1, [b.hand, b.f, b.q, "flat", 0.9]);
      if (k >= 1) { b.laid = true; open.visible = false; there.visible = true; }
    };
    const book = how => {
      if (b.does === how) return; if (b.does === "read") { b.laid = true; bag(false); const h = prof.home; if (b.on) goes(prof, h.x, h.z, h.yaw); }
      if (how) { b.seen = true; prof.wear(false); prof.wear(true); } // a hat on its way out of the bag is on his head at once
      prof.settle(); b.does = how; b.t = b.low = 0; b.said = false; prof.led = how === "read"; prof.setWalk(0); if (how) prof.load = holds; else if (prof.load === holds) prof.load = null;
      if (how === "read") { b.laid = false; goes(prof, ...READS); bag(true); prof.setTalking(true); }
      shut.visible = how === "up"; open.visible = how === "read" || how === "notes"; there.visible = b.on && b.laid; stowed.visible = b.on && b.seen && !how && !b.laid && !b.gone; // until he has shown it, it is deep in the bag, under the hat
    };
    const reads = dt => {
      b.t += dt; if (b.said) b.low += (1 - b.low) * SK.math.damp(4, dt); if (b.does !== "read") return; if (b.t > 4.1) prof.setTalking(false);
      const u = b.t, k = smooth(4.05, 5.05, u) - smooth(6.3, 7.4, u); prof.node.rotation.y = READS[2] + (LAYS - READS[2]) * k; bag(true); prof.setWalk(u > 4.1 && u < 4.95 || u > 6.4 && u < 7.2 ? 0.28 : 0);
    };

    // ---- The laptop. Its lid turns at the hinge; what is on its screen is a handful of flat shapes ----
    const DEEP = 0.116, HIGH = 0.030, OPEN = 1.92, lap = held(dressed("laptop")), hinge = node({ position: vec(0, HIGH, -DEEP) }), face = node({ position: vec(0, -0.0028, 0.120), rotation: vec(PI / 2, 0, 0) });
    add(hinge, node({ geometry: dressed("laptop-lid") }), face); add(lap, hinge); add(mulenga.body, lap);
    const kit = () => SK.kit.mesh(), lit = 0.9, sheet = g => { const n = node({ geometry: g.done(), visible: false }); add(face, n); return n; };
    const bar = sheet(kit().box({ size: [0.272, 0.018, 0.0012], at: [0, 0.074, 0.0008], color: "#f28c28", glow: lit }).box({ size: [0.272, 0.052, 0.0010], at: [0, 0.032, 0.0007], color: "#fff1d6", glow: lit }));
    const signs = ADDRESS.map((g, i) => { const c = kit(), row = i > 4 ? 1 : 0, x = -0.122 + (i - row * 5) * 0.0515; for (let k = 0; k < 4; k++) { const h = [0.0095, 0.0130, 0.0165][+g[k]]; c.box({ size: [0.0062, h, 0.0012], at: [x + k * 0.0102, 0.036 - row * 0.023 + h / 2, 0.0034], color: "#2c2440", glow: lit }); } return sheet(c); });
    const dots = [-1, 0, 1].map(k => sheet(kit().cyl({ r: 0.0085, h: 0.0012, sides: 12, at: [k * 0.034, -0.040, 0.0010], rot: [PI / 2, 0, 0], color: "#8fd3e8", glow: lit })));
    const found = sheet(kit().picture({ patch: SK.marketPaint().btc, w: 0.074, at: [-0.085, -0.044, 0.0012], glow: lit }).box({ size: [0.150, 0.022, 0.0012], at: [0.046, -0.030, 0.0009], color: "#ffc233", glow: lit }).box({ size: [0.104, 0.014, 0.0012], at: [0.023, -0.060, 0.0009], color: "#5fd08a", glow: lit }));
    const l = { does: "", t: 0, on: false };
    const shows = (typed, thinks, is) => { bar.visible = typed >= 0; signs.forEach((n, i) => { n.visible = typed > i; }); dots.forEach((n, i) => { n.visible = thinks && Math.floor(l.t * 3) % 4 > i; }); found.visible = is; };
    const lid = a => { hinge.rotation.x = -a; };
    const UNDER = frame([0.196, 1.055, 0.055], [1, 0.10, -0.06], [-0.10, 1, 0.12]), OUT = frame([0.0, 1.035, 0.345], [0, 0.965, -0.26], [0, -0.26, -0.965]);
    const bears = (r, t, talks) => {
      const D = SK.move.drift, u = l.t;
      if (!l.does) { put(lap.matrix, UNDER); r.plant(1, [[0.262, 0.915, 0.085], unit([-0.35, -0.05, 0.93]), unit([-0.55, 0.80, 0.05]), "lap", 1.5]); return; }
      const f = l.does === "types" || l.does === "shuts" ? OUT : frame(OUT.p.map((v, i) => v + (i === 1 ? D(t * 0.6, 4) * 0.006 : 0)), OUT.Y, OUT.Z); put(lap.matrix, f);
      r.plant(1, [at(f, [-0.100, -0.026, 0.010]), f.X, f.Y, "flat", 0.9]);
      const edge = a => at(f, [0.085, HIGH + 0.016 * Math.cos(a) + 0.224 * Math.sin(a), -DEEP + 0.224 * Math.cos(a) - 0.016 * Math.sin(a)]), side = [at(f, [0.185, 0.004, 0.030]), unit([0.10, 0.20, 0.97]), unit([0.95, 0.15, -0.10])];
      if (l.does === "types") {
        const n = Math.max(0, u - 1.15), k = smooth(0.95, 1.25, u), off = smooth(4.35, 4.8, u), key = Math.floor(n * 5.5), go = n * 5.5 % 1, spot = i => [0.055 + ((i * 37) % 7 - 3) * 0.017, 0, 0.005 + ((i * 23) % 4 - 1.5) * 0.026], a = mix(spot(key), spot(key + 1), smooth(0.35, 1, go));
        const p = mix(edge(OPEN * smooth(0.25, 0.95, u)), at(f, [a[0], HIGH + 0.012 + Math.sin(go * PI) * 0.022, a[2]]), k); r.gaze(-0.02, 0.50);
        if (off < 1) r.touch(-1, mix(p, at(f, [0.150, HIGH + 0.03, 0.060]), off), unit([0.12, -0.52, 0.80]), unit([0.10, -0.80, -0.55]), "point", 0.9); else r.plant(-1, [...side, "rest", 0.9]);
      } else if (l.does === "shuts") {
        const a = OPEN * (1 - smooth(1.0, 1.9, u)), k = smooth(0.35, 0.95, u); r.gaze(-0.02, 0.48);
        r.touch(-1, mix(at(f, [0.150, HIGH + 0.05, 0.030]), edge(a), k), unit([0.10, -0.30 - 0.3 * Math.cos(a), 0.80]), unit([0.10, -0.85, -0.45]), "flat", 0.9);
      } else if (!talks) { r.plant(-1, [...side, "rest", 0.9]); r.gaze(-0.02, 0.42); }
    };
    // "" shut and under his arm, "types" the address, "found" and still open, "shuts" it in the crowd.
    const laptop = how => { mulenga.settle(); l.does = how; l.t = 0; lap.visible = l.on; mulenga.load = l.on ? api.load : null; lid(how === "found" || how === "shuts" ? OPEN : 0); shows(how === "found" || how === "shuts" ? 9 : -1, false, how === "found" || how === "shuts"); };
    const works = dt => {
      l.t += dt; const u = l.t;
      if (l.does === "types") { lid(OPEN * smooth(0.25, 0.95, u)); shows(u < 0.7 ? -1 : Math.floor((u - 1.25) / 0.34), u > 4.5 && u < 7.0, u >= 7.0); }
      else if (l.does === "shuts") lid(OPEN * (1 - smooth(1.0, 1.9, u)));
    };
    const api = {
      // For whoever picks it up off the box: how it leans there, and that it is gone.
      REST, near, shape: shut.geometry, open: open.geometry, take() { b.gone = true; b.laid = false; there.visible = stowed.visible = false; },
      book, laptop, bears, load: bears, get does() { return b.does; }, get works() { return l.does; },
      // The evening begins or is over; `traders`: they are at the stage, and he has the laptop with him.
      begin(on) { b.on = on; b.laid = b.seen = b.gone = false; if (b.does) { bag(false); b.does = ""; prof.led = false; prof.setWalk(0); if (prof.load === holds) prof.load = null; } shut.visible = open.visible = there.visible = stowed.visible = false; },
      traders(on) { l.on = on; laptop(""); },
      // Whoever speaks next: what was going on is finished. He speaks on with the book in his hand.
      get noting() { return b.does === "notes"; },
      heard(who) { if (who === "professor" && b.t > 0.1) b.said = true; if (b.does === "read" || (b.does === "notes" || b.does === "up") && who !== "professor") book(""); if (l.does === "types") laptop("found"); },
      update(dt) { if (b.does) reads(dt); if (b.laid) there.visible = b.on && robot.visible; if (l.does) works(dt); }
    };
    return api;
  };
  SK.eveningBook = { create, ways: { unit, mix, cross, frame, put, at } };
})();
