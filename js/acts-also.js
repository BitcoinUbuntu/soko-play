// The small moments at the stalls that were still only words: what PoWBoT holds for somebody (a fan, a tin, a lamp), who sits on Adjoa's
// bench, Vusi's tongs, Sunday turning round. Each is there at a cut and gone at the next line. Used by js/acts-people.js, which makes it.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth } = SK.math, PI = Math.PI;
  const FOLK = [
    [3, 44, { fem: false, sit: true, face: 5, wear: "cap", cloth: "#4f7f3f", print: 0, comes: "owusu" }],
    [4, 44, { fem: true, sit: true, face: 2, wear: "wrap", cloth: "#c2447a", print: 2, comes: "auntie" }],
    [5, 44, { fem: true, face: 4, wear: "wrap", cloth: "#e8962e", print: 1, comes: "first" }],
    [6, 44, { fem: false, face: 1, wear: "crop", cloth: "#3f6fb0", print: 3, comes: "second" }]
  ];

  const create = ({ world, cast, bot, arm, root, acts, crowd, who, near, at, close, face, put, fresh, reach, toTable, h, TOP, puts, home, comes, leaves, hang, drops, k: all }) => {
    const C = cast, k = { does: "", t: 0, out: [], moved: [], held: null }, one = {}, G = [0, 0], DOWN = [0, 0.42];
    const sees = (c, x, y, z) => near(c, x, y, z).slice(0, 3), spot = (c, x, z) => { const p = near(c, x, 0, z); return [p[0], p[2]]; }, KEY = c => sees(c, 0.6, 2.2, 1.7);
    const is = does => { k.does = does; k.t = 0; }, calls = (n, ...v) => { const p = who(n); comes(p, ...v); k.out.push(p); return p; }, moves = (c, ...v) => { puts(c, ...v); if (!k.moved.includes(c)) k.moved.push(c); };
    const mine = () => { const b = bot.node, y = b.rotation.y, p = b.position; return (x, u, z) => [p.x + x * Math.cos(y) + z * Math.sin(y), p.y + u, p.z - x * Math.sin(y) + z * Math.cos(y)]; };
    // In PoWBoT's hands, held out before him. In the frame of his body z is up, and he faces -y.
    const takes = (of, x, y, z, a = PI / 2, b = 0, c = 0, size = 1) => { const n = one[of] ||= (() => { const s = size / arm.SIZE, n = node({ geometry: acts.shape(of), position: vec(x, y, z), rotation: vec(a, b, c), scale: vec(s, s, s), visible: false }); add(arm.chest, n); return n; })(); n.visible = true; k.held = n; arm.set("holds"); return n; };
    const his = (far = 1, side = -1) => { const f = mine(), p = bot.node.position; return { eye: f(0.55 * side * far, 1.18, 1.75 * far), look: f(0, 0.70, 0.12), tall: { eye: f(0.6 * side * far, 1.25, 2.35 * far), look: f(0, 0.66, 0.1) }, at: [p.x, p.z], key: f(0.5 * side, 2.0, 1.4) }; };
    // Somebody's hand, in their own frame, at a place in the market.
    const to = (c, p) => { const y = c.home.yaw || 0, dx = p[0] - c.home.x, dz = p[2] - c.home.z; return [dx * Math.cos(y) - dz * Math.sin(y), p[1] - (c.home.y || 0), dx * Math.sin(y) + dz * Math.cos(y)]; };
    const BENCH = [1.36, -0.22], bench = (x = BENCH[0], z = BENCH[1]) => { const c = C.adjoa, q = near(c, x, 0, z, -0.42); acts.lay("benchLow", [q[0], world.groundAt(q[0], q[2]), q[2], 0, q[4], 0]); };
    const sits = (n, c, x, z, tx, tz) => { const p = calls(n, c, x, z, tx, tz); p.act = "sit"; p.seat = 0.45; p.step = 0; p.onto = true; p.does = { t: 1e9, way: "legs" }; return p; };
    const tongs = (c, keys, far = 1.75) => { acts.play(c, { stays: true, looks: true, rests: { L: T0 }, keys, things: [{ of: "tongs", keys: [[0, "L"]] }] }); return { ...close(c, near(c, 0.10, 1.16, 0.22), far, 0.30, 0.16), key: KEY(c) }; };
    // Their tips ahead of the hand; turned over, the palm comes up.
    const held = (p, n, to) => SK.acts.brings(cast.vusi, { of: "tongs" }, [0, 0, -0.02], p, [-0.20, -0.25, 0.95], n, [0, 0, 1], to), T1 = held([0.190, 1.170, 0.420], [-0.95, 0.15, -0.20], [-0.30, 0.15, 0.94]), T2 = held([0.190, 1.170, 0.420], [-0.50, 0.80, 0.10], [-0.30, 0.15, 0.94]), T0 = held([0.270, 0.760, 0.170], [-0.98, 0.05, -0.05], [-0.10, -0.75, 0.65]);

    const LINES = {
      adjoa: [
        [/^You fan the charcoal\. Adjoa serves/, () => { takes("fanWoven", -0.95, -4.55, 0.55, PI / 2, 0, 0, 1); is("fans"); const c = C.adjoa, B = SK.acts.carry("fufu", 0.03, 0.02), D = SK.acts.carry("fufu", 0.03, 0.11), b = to(c, [bot.node.position.x, 1, bot.node.position.z]), A = Math.max(-0.75, Math.min(0.75, Math.atan2(b[0], b[2])));
          acts.play(c, { stays: true, looks: true, keys: [[0, { ...B, gaze: [0.45, 0.25] }], [0.7, { ...D, gaze: [0.50, 0.20] }], [1.5, { ...D, gaze: [A, 0.25] }], [2.3, { ...D, gaze: [0.50, 0.20] }], [3.3, { ...D, gaze: [A, 0.30] }]], things: [{ of: "fufu", between: SK.acts.CARRY.fufu.between, keys: [[0, "LR"]] }] });
          return { eye: sees(c, 0.35, 1.45, 3.1), look: sees(c, -0.42, 0.95, 0.3), tall: { eye: sees(c, 0.2, 1.6, 4.3), look: sees(c, b[0] * 0.5, 0.85, 0.3) }, at: spot(c, 0, 0.2), key: KEY(c) }; }],
        [/^The tin is heavy\. Something dry|^The tin is lighter\. Less maize/, () => { takes("blueTin", 0, -4.25, 0.32); is("shakes"); return his(); }],
        [/^Mr Owusu turns round on his bench/, () => { const c = C.adjoa; bench(); const [bx, , bz] = near(c, -0.8, 0, 0.6); for (const [n, d] of [["owusu", -0.34], ["auntie", 0.36]]) { const a = -0.42, p = sits(n, c, BENCH[0] + Math.cos(a) * d, BENCH[1] - Math.sin(a) * d, BENCH[0] + Math.cos(a) * d + Math.sin(a + PI * 0.62), BENCH[1] - Math.sin(a) * d + Math.cos(a + PI * 0.62)); p.from0 = p.yaw; p.to0 = Math.atan2(bx - p.x, bz - p.z); p.eyes = null; } is("turns");
          return { eye: sees(c, 0.75, 1.40, 2.75), look: sees(c, 1.50, 0.85, -0.1), tall: { eye: sees(c, 2.35, 1.5, 3.3), look: sees(c, 1.36, 0.75, -0.2) }, at: spot(c, 1.5, 0), key: sees(c, 1.3, 2.2, 1.7) }; }],
        [/^Sunday is sitting on Adjoa's bench/, () => { const c = C.adjoa, s = C.sunday; bench(); const [x, z] = spot(c, BENCH[0] + 0.05, BENCH[1] + 0.02); moves(s, x, z, (c.home.yaw || 0) - 0.42); s.ground(true); k.sits = s; k.soup = true; const q = near(c, BENCH[0] - 0.22, 0, BENCH[1] + 0.66, -0.42), y = world.groundAt(q[0], q[2]); acts.lay("crate", [q[0], y, q[2], 0, q[4], 0]); acts.lay("fufu", [q[0], y + 0.43, q[2], 0, q[4], 0], 1.25);
          return { eye: sees(c, 0.45, 1.45, 2.85), look: sees(c, 1.25, 0.82, 0), tall: { eye: sees(c, 2.3, 1.5, 3.2), look: sees(c, 1.32, 0.70, 0) }, at: [x, z], key: sees(c, 1.2, 2.2, 1.7) }; }],
        [/^Adjoa puts down the ladle/, () => { const c = C.adjoa, U = h(0.200, 1.120, 0.320, [-0.55, -0.15, 0.83], [-0.80, -0.25, -0.50], "grip", 1), P = at(c, 0.02, TOP - 0.085, 0.42, 1.0), D = reach(c, 0.02, 0.42, 0.055); acts.play(c, { looks: true, keys: [[0, { R: U, gaze: G }], [0.5, { R: U, gaze: DOWN }], [1.3, { R: D, gaze: toTable(c, 0.02, 0.42), bow: 0.10 }], [1.5, { R: D, gaze: toTable(c, 0.02, 0.42), bow: 0.10 }], [2.3, { R: null, gaze: G, bow: 0 }]], things: [{ of: "ladle", keys: [[0, "R"], [1.42, P]] }] }); return { ...close(c, near(c, -0.12, 1.12, 0.30), 1.75, -0.12, 0.20), key: KEY(c) }; }],
        [/^Adjoa turns her back, and she goes on cooking/, () => { const c = C.adjoa; fresh("ladle"); moves(c, c.home.x, c.home.z, (c.home.yaw || 0) + PI * 0.80); const S = i => h(0.150 + Math.sin(i * 1.57) * 0.05, 0.98, 0.360 + Math.cos(i * 1.57) * 0.05, [-0.15, -0.10, 0.98], [-0.98, 0.05, -0.15], "grip", 1); acts.play(c, { stays: true, looks: true, keys: Array.from({ length: 17 }, (_, i) => [i * 0.38, { R: S(i), gaze: [0, 0.42], bow: 0.10 }]), things: [{ of: "ladle", grip: "ladleDown", keys: [[0, "R"]] }] }); return null; }]
      ],
      vusi: [
        [/^Vusi switches off his phone and puts it/, () => { const c = C.vusi, U = "reads", S = h(0.215, 1.185, 0.330, [-0.10, 0.97, 0.12], [-0.05, 0.12, 0.99]), O = h(0.060, 1.175, 0.345, [0.78, 0.10, 0.60], [0.20, -0.85, -0.45], "point", 1); acts.play(c, { stays: true, looks: true, keys: [[0, { L: U, R: null, gaze: [0.05, 0.38] }], [0.7, { L: U, R: O, gaze: [0.05, 0.38] }], [1.1, { L: U, R: O, gaze: [0.05, 0.38] }], [1.9, { L: S, R: null, gaze: [0.05, 0.2] }], [2.3, { L: S, R: null, gaze: G }]], things: [{ of: "phoneBlue", keys: [[0, "L"], [1.05, ""]] }, { of: "phoneOff", keys: [[0, ""], [1.05, "L"]] }] }); return face(c, "L", 1.15); }],
        [/^Vusi puts down the tongs/, () => tongs(C.vusi, [[0, { L: T1, gaze: G }], [0.5, { L: T1, gaze: G }], [1.5, { L: T0, gaze: [0, 0.18] }], [3, { L: T0, gaze: [0, 0.10] }]], 2.1)],
        [/^Vusi stops turning the meat/, () => tongs(C.vusi, [[0, { L: T1, gaze: DOWN }], [0.4, { L: T2, gaze: DOWN }], [0.8, { L: T1, gaze: DOWN }], [1.2, { L: T2, gaze: DOWN }], [1.8, { L: T2, gaze: G }], [3, { L: T2, gaze: G }]])]
      ],
      sunday: [
        [/^Sunday turns round at last/, () => { const c = C.sunday; moves(c, c.home.x, c.home.z, (c.home.yaw || 0) + PI * 0.9); k.turn = [c, (c.home.yaw || 0) + PI * 0.9, c.home.yaw || 0]; is("round"); return null; }],
        [/^Next door, a phone makes a sound/, () => { const c = C.sunday, p = calls("first", c, 2.45, 0.35, -0.9, 0.9); p.hands = null; const s = p.size; p.hands = [[0.13 / s, 1.12 / s, 0.34 / s, 0.6, -0.8, -0.35], null]; hang(p, 0, "phoneYellow", 0, -0.335, 0.035, -1.2, 0, 0); is("laughs"); k.who = p;
          return { eye: sees(c, 1.05, 1.55, 2.45), look: sees(c, 2.15, 1.20, 0.35), tall: { eye: sees(c, 1.6, 1.65, 3.5), look: sees(c, 2.40, 1.0, 0.35) }, at: spot(c, 2.4, 0.4), key: sees(c, 2.0, 2.3, 1.9) }; }]
      ],
      graca: [[/^Graça shuts the drawer/, () => { const c = C.graca; fresh("drawerLetters"); k.slide = put(c, "drawerLetters", 0.262, 0.455, { y: TOP - 0.135, turn: PI / 2 }); k.from = [k.slide.position.x, k.slide.position.z]; is("shuts"); const o = reach(c, 0.54, 0.40, -0.05), i = reach(c, 0.36, 0.40, -0.05), T = toTable(c, 0.40, 0.44); acts.play(c, { looks: true, keys: [[0, { R: o, gaze: T, bow: 0.16 }], [0.5, { R: o, gaze: T, bow: 0.16 }], [1.3, { R: i, gaze: T, bow: 0.16 }], [1.7, { R: reach(c, 0.42, 0.30, 0.12), gaze: T, bow: 0.10 }], [2.4, { R: null, gaze: G, bow: 0 }]] }); return close(c, at(c, 0.46, TOP - 0.05, 0.455), 0.80, 0.05, 0.62); }]],
      mulenga: [
        [/^You hold the lamp over the open radio/, () => { const c = C.mulenga; if (innerHeight > innerWidth) return null; takes("lampHand", 3.35, -3.60, 7.55, PI / 2, 0, -0.9, 1.15); arm.set("lifts"); is("lamp"); put(c, "radioOpen", -0.02, 0.44, { turn: 1.15 }); const f = mine(), q = to(c, f(0.27, 0.99, 0.36)), P = h(-q[0] + 0.0, q[1], q[2] - 0.05, [0.92, 0.05, 0.38], [0.10, -0.95, 0.10], "point", 1), N = h(-q[0] - 0.10, q[1] + 0.03, q[2] - 0.12, [0.92, 0.05, 0.38], [0.10, -0.95, 0.10], "point", 1), T = toTable(c, -0.1, 0.44);
          acts.play(c, { stays: true, looks: true, keys: [[0, { R: N, gaze: T, bow: 0.10 }], [1.0, { R: N, gaze: T, bow: 0.10 }], [1.7, { R: P, gaze: T, bow: 0.14 }], [3, { R: N, gaze: T, bow: 0.12 }]] });
          return { eye: sees(c, 0.10, 1.66, 1.80), look: sees(c, -0.42, 1.13, 0.36), tall: { eye: sees(c, 0.15, 1.75, 2.5), look: sees(c, -0.42, 0.95, 0.35) }, at: spot(c, 0, 0.2), key: KEY(c) }; }],
        [/^Mulenga lets you go on as far as zero six one/, () => { const c = C.mulenga; for (const [n, x, z] of [["first", 1.15, 1.00], ["second", 1.75, 0.45]]) calls(n, c, x, z, -0.9, 0.5); takes("bike-lock", 0, -4.25, 0.45, PI / 2, 0, 0, 1.5); is("watch");
          return { eye: sees(c, 0.10, 1.65, 3.9), look: sees(c, 0.35, 0.98, 0.4), tall: { eye: sees(c, 0.3, 1.85, 6.0), look: sees(c, 0.35, 0.85, 0.4) }, at: spot(c, 0.5, 0.5), key: sees(c, 0.8, 2.3, 2.1) }; }]
      ]
    };

    const next = () => {
      if (!k.does && !k.out.length && !k.moved.length && !k.held) return;
      if (k.held) { k.held.visible = false; k.held = null; arm.set(""); } if (k.sits) { k.sits.ground(false); k.sits = null; } for (const c of k.moved) home(c); k.moved.length = 0;
      if (k.soup) fresh("fufu"); k.soup = false;
      for (const p of k.out) { p.act = "watch"; p.does = { t: 0, way: "" }; leaves(p); const i = all.out.indexOf(p); if (i >= 0) all.out.splice(i, 1); } if (k.out.length) drops(); k.out.length = 0; k.does = ""; k.turn = null; fresh("benchLow", "crate", "drawerLetters");
    };
    const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
    return {
      LINES, next, over: next, tools: { takes, calls, moves, sees, spot, KEY, is, his, k }, get here() { return k.does || k.held || k.out.length || k.moved.length ? 1 : 0; },
      update(dt) {
        if (!k.does) return; const t = k.t += dt, n = k.held;
        if (k.does === "fans") { n.rotation.x = PI / 2 + Math.sin(t * 7.5) * 0.45; n.position.z = 0.55 + Math.sin(t * 7.5 - 0.6) * 0.16; }
        if (k.does === "shakes") { const a = Math.exp(-((t - 1.3) ** 2) * 3); n.rotation.y = Math.sin(t * 15) * 0.16 * a; n.position.z = 0.32 - 0.22 * (1 - smooth(0, 0.7, t)) + Math.abs(Math.sin(t * 15)) * 0.10 * a; }
        if (k.does === "lamp") { const a = smooth(0.5, 1.0, t) * (1 - smooth(1.4, 1.8, t)); n.position.y = -3.55 - a * 0.5; n.position.z = 7.55 + a * 0.25; }
        if (k.does === "turns") for (const p of k.out) { const a = p.comes === "owusu" ? smooth(0.4, 1.3, t) : smooth(0.9, 1.9, t); p.yaw = p.from0 + turn(p.to0 - p.from0) * a; p.node.rotation.y = p.yaw; }
        if (k.does === "round") { const [c, a, b] = k.turn, u = smooth(0.35, 1.5, t); c.node.rotation.y = a + turn(b - a) * u; }
        if (k.does === "laughs") { const p = k.who; p.bow = 0.10 + Math.abs(Math.sin(t * 7)) * 0.07 * (1 - smooth(1.6, 3.2, t)); }
        if (k.does === "shuts") { const u = smooth(0.5, 1.3, t), y = k.slide.rotation.y; k.slide.position.x = k.from[0] + Math.sin(y) * 0.17 * (1 - u); k.slide.position.z = k.from[1] + Math.cos(y) * 0.17 * (1 - u); }
        if (k.does === "watch" && t > 2.2) { const c = C.mulenga; for (const p of k.out) if (!p.trek) { const [x, z] = spot(c, p.comes === "first" ? 7.5 : 8.3, 3.4); p.eyes = null; p.trek = { to: [x, z, c.home.yaw || 0], wait: p.comes === "first" ? 0 : 0.5, by: [], turn: 0, room: 1 }; } }
      }
    };
  };
  SK.marketAlso = { FOLK, create };
})();
