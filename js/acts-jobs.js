// What PoWBoT does for the traders when the player sends him to work, and the things they hand over or hold up while they speak. The story
// says none of this in a line of its own, so each is found by the first words somebody says there. Used by js/acts-people.js, which makes it.
(() => {
  "use strict";
  const SK = window.SK, { smooth } = SK.math, PI = Math.PI;

  // ---- What is held: the size it has in the market, its middle or its foot at 0 ----
  const K = () => SK.kit.mesh(), C = () => SK.clay.clay(), rnd = n => SK.math.random(n);
  const sack = (r, h, color, id, o = {}) => C().surf({ at: (u, v, p) => { const q = Math.max(Math.abs(Math.sin(u)), Math.abs(Math.cos(u))), w = r * (0.86 + 0.14 * Math.sin(v * 2.6)) / Math.pow(q, o.round || 0.5); p[0] = Math.sin(u) * w; p[1] = v * h + (v > 0.95 ? Math.sin(u * 7) * 0.006 : 0); p[2] = Math.cos(u) * w * (o.flat || 0.8); }, nu: 28, nv: 6, color, id, both: true });
  const bowl = (c, y, turn, r = 0.092, color = "#f4f1e6") => c.surf({ at: (u, v, p) => { const a = v * 1.30, q = 0.040 + (r - 0.040) * Math.sin(a) / 0.9636; p[0] = Math.sin(u) * q; p[2] = Math.cos(u) * q; p[1] = y + (turn ? 0.072 * Math.cos(a) : 0.072 * (1 - Math.cos(a))); }, nu: 22, nv: 5, color, id: 320 + Math.round(y * 100) % 40, both: true });
  const big = n => { const c = C(), r = rnd(n), Q = ["#f4f1e6", "#9fc6d6", "#f4f1e6", "#e8b23a", "#f4f1e6", "#d9694a"]; for (let i = 0; i < n; i++) bowl(c, 0.006 + i * 0.024, false, 0.092, Q[Math.floor(r() * 6)]); return c.done(); };
  const MAKE = {
    bagOpen: () => sack(0.085, 0.20, "#c99b62", 312, { flat: 0.78 }).done(),
    bowlPeas: () => { const c = C(), r = rnd(5); c.surf({ at: (u, v, o) => { const q = 0.105 * (0.62 + 0.38 * v); o[0] = Math.sin(u) * q; o[1] = v * 0.060; o[2] = Math.cos(u) * q; }, nu: 22, nv: 3, color: "#3f7fc0", id: 313, both: true }).cyl({ r: 0.088, h: 0.006, sides: 20, at: [0, 0.034, 0], color: "#4f8a3a", id: 314 }); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt(i / 46) * 0.082; c.ball({ r: 0.0115, at: [Math.sin(a) * q, 0.042 + (1 - (q / 0.082) ** 2) * 0.016 + r() * 0.003, Math.cos(a) * q], sides: 8, rings: 6, color: i % 3 ? "#7fc04a" : "#9ad45e", id: 315 + i % 3 }); } for (const [x, z, t] of [[0.03, 0.055, 0.5], [-0.05, -0.02, 1.9]]) c.ball({ r: 0.017, at: [x, 0.068, z], scale: [0.62, 0.55, 2.9], rot: [0, t, 0], sides: 10, rings: 8, color: "#5da03c", id: 318 }); return c.done(); },
    sackCabbage: () => { const c = sack(0.150, 0.36, "#e3cf9f", 312, { flat: 0.85 }); [[-0.07, 0.35, 0.03], [0.07, 0.36, -0.01], [0, 0.375, -0.06], [0.01, 0.40, 0.045]].forEach(([x, y, z], i) => { c.ball({ r: 0.074, at: [x, y, z], scale: [1, 0.86, 1], sides: 14, rings: 10, color: i % 2 ? "#a8d46a" : "#8fc65a", id: 313 + i }); for (const t of [0.3, 1.7, 3.3, 4.8]) c.tube({ path: [[x, y + 0.064, z], [x + Math.sin(t) * 0.044, y + 0.050, z + Math.cos(t) * 0.044], [x + Math.sin(t) * 0.072, y + 0.012, z + Math.cos(t) * 0.072]], r: [0.002, 0.0035, 0.002], sides: 5, color: "#d3eca4", id: 313 + i }); }); return c.done(); },
    bowlTurned: () => bowl(C(), 0, true, 0.160, "#9fc6d6").surf({ at: (u, v, p) => { p[0] = Math.sin(u) * 0.066 * v; p[1] = 0.072; p[2] = Math.cos(u) * 0.066 * v; }, nu: 22, nv: 1, color: "#9fc6d6", id: 320, both: true }).done(),
    bowlStack: () => big(9), bowlStack2: () => big(6),
    clothPad: () => C().ball({ r: 0.050, scale: [1.15, 0.34, 0.95], sides: 16, rings: 9, color: "#d8402f", id: 321 }).done(),
    // A tape measure round something as wide as PoWBoT: its marks, and the end that hangs from her fingers.
    tapeRound: () => { const k = K(), R = 0.205, n = 48; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; k.box({ size: [2 * PI * R / n + 0.002, 0.020, 0.0022], at: [Math.sin(a) * R, 0, Math.cos(a) * R], rot: [0, a, 0], color: "#f7d23a", ink: false }); k.box({ size: [0.0026, i % 4 ? 0.008 : 0.015, 0.0030], at: [Math.sin(a) * R, 0.004, Math.cos(a) * R], rot: [0, a, 0], color: "#2b2733", ink: false }); } return k.done(); },
    satchelBlue: () => { const k = K(), c = C(), B = "#2f63b0", Y = "#f2c14a"; k.box({ size: [0.250, 0.175, 0.060], at: [0, -0.325, 0], color: B }).box({ size: [0.262, 0.105, 0.072], at: [0, -0.282, 0.002], color: "#3b74c6" }).box({ size: [0.030, 0.050, 0.012], at: [0, -0.345, 0.038], color: Y });
      for (const [x, y, m] of [[-0.070, -0.290, 1], [0.068, -0.262, -1], [0.076, -0.376, 1], [-0.078, -0.382, -1]]) { const z = y < -0.34 ? 0.0322 : 0.0395, f = p => k.face({ points: p.map(([a, b]) => [x + a * m, y + b, z]), color: Y }).face({ points: p.map(([a, b]) => [x + a * m, y + b, z]).reverse(), color: Y }); f([[-0.020, 0.002], [-0.004, -0.007], [0.012, -0.004], [0.022, 0.006], [0.012, 0.009], [-0.004, 0.006]].reverse()); f([[-0.006, 0.006], [0.004, 0.006], [-0.006, 0.026]]); f([[-0.018, 0.000], [-0.036, 0.008], [-0.036, -0.006]]); }
      c.tube({ path: [[-0.118, -0.245, 0], [-0.085, -0.130, 0], [-0.028, -0.030, 0], [0, 0.000, 0], [0.028, -0.030, 0], [0.085, -0.130, 0], [0.118, -0.245, 0]], r: 0.0085, sides: 7, color: "#274f8f", id: 322 }); const G = SK.marketProps; return G.merge([G.place(k.done(), 0, 0, 0, 0, 1, { glow: 0.2 }), G.place(c.done(), 0, 0, 0, 0, 1, { glow: 0.2 })]); },
    resistor: () => { const c = C(); c.tube({ path: [[-0.085, 0, 0], [-0.040, 0, 0], [0.040, 0, 0], [0.085, 0, 0]], r: 0.0026, sides: 6, color: "#aeb4bd", id: 323 }).cyl({ r: 0.019, h: 0.076, rot: [0, 0, PI / 2], sides: 18, color: "#e3c89a", id: 324 }); [["#7a4528", -0.024], ["#231f2c", -0.008], ["#f0812a", 0.008], ["#d9b24a", 0.028]].forEach(([q, x], i) => c.cyl({ r: 0.0196, h: 0.0085, at: [x, 0, 0], rot: [0, 0, PI / 2], sides: 18, color: q, id: 325 + i })); return c.done(); },
    pie: () => { const c = C(); c.cyl({ r: 0.058, top: 0.064, h: 0.006, sides: 22, at: [0, 0.003, 0], color: "#fdf6e0", id: 330 }).surf({ at: (u, v, o) => { const r = 0.046 + 0.008 * v; o[0] = Math.sin(u) * r; o[1] = 0.006 + v * 0.030; o[2] = Math.cos(u) * r; }, nu: 22, nv: 2, color: "#c98a3f", id: 331 }).ball({ r: 0.055, at: [0, 0.036, 0], scale: [1.02, 0.26, 1.02], sides: 22, rings: 8, color: "#e3ab55", id: 332 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; c.ball({ r: 0.0080, at: [Math.sin(a) * 0.055, 0.036, Math.cos(a) * 0.055], sides: 7, rings: 5, color: "#c98a3f", id: 331 }); } for (const m of [-1, 0, 1]) c.tube({ path: [[m * 0.014, 0.0500, -0.011], [m * 0.014, 0.0500, 0.011]], r: 0.0022, sides: 5, color: "#7a4528", id: 333 }); return c.done(); }
  };

  const create = ({ cast, bot, arm, acts, near, at, close, face, put, fresh, reach, toTable, h, TOP, hang, also }) => {
    const C = cast, { takes, calls, moves, sees, spot, KEY, is, his, k } = also.tools, G = [0, 0], DOWN = [0, 0.42];
    const CHAIR = [0.25, 0.20, -3.02, PI * 205 / 180], SEAT = [0.06, 0.30]; // where it stands in Sunday's shop; how far forward PoWBoT sits in it, and how high
    let place = null, job = "", t = 0, laid = [];
    const does = n => { job = n; t = 0; is("job"); }, stands = (c, x, z, turn = 0) => { const p = near(c, x, 0, z, turn); place = [p[0], p[2], p[4]]; return p; }, lays = (of, p, s) => { laid.push(of); return acts.lay(of, p, s); };
    const shows = (c, of, o = {}) => { const m = o.hand || "L", P = o.at || (o.how === "gives" ? "gives" : h(0.215, 1.185, 0.330, [-0.10, 0.97, 0.12], [-0.05, 0.12, 0.99])), K = (v, g) => ({ [m]: v, gaze: g }), F = o.from || "pocket"; acts.play(c, { stays: true, looks: true, keys: [[0, K(F, DOWN)], [0.30, K(F, DOWN)], [1.0, K(P, G)]], things: [{ of, size: o.size, in: o.in, keys: [[0, ""], [0.42, m]] }] }); return face(c, m); };
    const side = () => innerHeight > innerWidth ? 1 : -1; // on which side of a trader PoWBoT stands
    // PoWBoT with what he holds, and the face of whoever speaks.
    const both = (c, far = 2.75, x = 0.48) => { const s = side(); return { eye: sees(c, s * x * 0.35, 1.38, far), look: sees(c, s * x, 0.98, 0.25), tall: { eye: sees(c, s * 0.25, 1.5, far * 1.25), look: sees(c, s * 0.28, 0.90, 0.25) }, at: spot(c, s * 0.3, 0.3), key: KEY(c) }; };
    const bag = () => { takes("bagOpen", 0, -4.35, 0.15); does("bag"); return both(C.njeri); };

    const SAYS = {
      njeri: [
        [/^The robot has hands, and it uses them|^First it was the Professor and his Profcoin|^There is nobody to fill that bag/, bag],
        [/^Watch\. This customer sends me money/, () => { const c = C.njeri, p = calls("first", c, -0.55 * side(), 1.45, 0, 0), s = p.size; p.hands = [[0.12 / s, 1.14 / s, 0.34 / s, 0.2, 0.6, -0.7], null]; hang(p, 0, "phoneYellow", 0, -0.335, 0.035, -1.2, 0, 0); takes("bagOpen", 0, -4.35, 0.15); does("bag"); acts.play(c, { stays: true, looks: true, keys: [[0, { L: "pocket", gaze: [0.1, 0.1] }], [1.0, { L: "pocket", gaze: [0.1, 0.1] }], [1.8, { L: "reads", gaze: [0, 0.34] }], [3, { L: "reads", gaze: [0, 0.34] }], [3.6, { L: "reads", gaze: G }]], things: [{ of: "phoneTick", keys: [[0, ""], [1.2, "L"]] }] });
          return { eye: sees(c, 0.35 * side(), 1.60, 3.9), look: sees(c, 0.05 * side(), 0.95, 0.4), tall: { eye: sees(c, 0.3, 1.8, 5.4), look: sees(c, 0, 0.85, 0.4) }, at: spot(c, 0.2, 0.6), key: KEY(c) }; }],
        [/^You may eat a pea now and then/, () => { takes("bowlPeas", 0, -4.25, 0.35); does("shells"); return both(C.njeri, 2.6); }],
        [/^Put the sack down there\. A little to the left/, () => { takes("sackCabbage", 0, -4.95, 0.1); does("sets"); return both(C.njeri, 2.9); }]
      ],
      vusi: [
        [/^Turn the meat a little\. Now leave it alone/, () => { const c = C.vusi, p = stands(c, 1.45, -0.18, 0.30); takes("tongs", 3.0, -4.4, 5.2, PI * 0.72, 0, 0.3, 1.25); arm.set("lifts"); does("turns"); return { eye: sees(c, 0.55, 1.45, 2.75), look: sees(c, 1.15, 0.85, 0.15), tall: { eye: sees(c, 0.75, 1.6, 4.6), look: sees(c, 0.85, 0.85, 0.1) }, at: [p[0], p[2]], key: sees(c, 0.9, 2.2, 1.7) }; }],
        [/^Here is your pie\. Be careful/, () => shows(C.vusi, "pie", { how: "gives", in: [0, 0.012, -0.03, 0, 0, 0] })]
      ],
      adjoa: [
        [/^The robot on the stage never held anything|^This bowl has been washed/, t => { takes(/washed/.test(t) ? "bowl" : "fufu", 0, -4.25, 0.25, PI / 2, 0, 0, 1.15); does("holds"); return both(C.adjoa, 2.7); }],
        [/^Twenty-nine\. Kofi is sitting on a bowl/, () => { const c = C.adjoa, s = side(), x = s < 0 ? 1.05 : 1.15, z = 0.75, g = (dx, dz, y = 0) => { const q = near(c, x + dx, 0, z + dz); return [q[0], (c.home.y || 0) + y, q[2], 0, q[4], 0]; }; const p = calls("kofi", c, x, z, -0.6, 2.4); p.act = "sit"; p.seat = 0.17; p.step = 0; p.does = { t: 1e9, way: "legs" }; lays("bowlTurned", g(0, 0)); lays("bowlStack", g(-0.48, 0.10)); lays("bowlStack2", g(0.46, 0.06));
          return { eye: sees(c, x - 0.60, 1.25, 3.05), look: sees(c, x - 0.42, 0.78, 0.4), tall: { eye: sees(c, x - 0.3, 1.3, 3.6), look: sees(c, x - 0.45, 0.72, 0.4) }, at: spot(c, x, z), key: sees(c, x - 0.3, 2.0, 2.0) }; }],
        [/^This ladle was my grandmother's/, () => shows(C.adjoa, "ladle", { hand: "L", at: h(0.190, 1.170, 0.330, [-0.72, 0.60, 0.34], [-0.45, -0.20, -0.86], "grip", 1), in: [0, 0, 0.02, PI, 0, 0] })],
        [/^Take this ladle and stir the soup/, () => { if (side() > 0) return null; takes("ladle", 3.2, -4.0, 6.1, PI, 0, 0.2, 1.2); arm.set("lifts"); does("stirs"); const c = C.adjoa; return { eye: sees(c, -0.10, 1.60, 2.5), look: sees(c, -0.45, 0.90, 0.35), tall: { eye: sees(c, 0, 1.7, 3.2), look: sees(c, -0.45, 0.85, 0.35) }, at: spot(c, -0.4, 0.4), key: KEY(c) }; }]
      ],
      sunday: [
        [/^What is that on my shelf\? That is one of Adjoa's/, () => { const c = C.sunday; put(c, "fufu", 0.02, 0.44, { size: 1.15 }); return { ...both(c, 2.3), tall: close(c, at(c, 0.02, TOP + 0.05, 0.44), 1.15, 0.10, 0.62).tall }; }],
        [/^Baba Tunde, tell the robot that it missed the corner/, () => { takes("broomPalm", 0.75, -4.1, 1.0, PI, 0, 0, 0.9); arm.set("grips"); does("sweeps"); return both(C.sunday, 2.9); }],
        // In the barber's chair, before the mirror; Sunday behind it, going round and round on his head with a cloth.
        [/^Do you know what I like about you\? You can't tell me about your marriage|^No hair, no beard, and no opinion|^I can't cut your hair, so I will polish|^After the Professor ran away, my nephew found out/, text => { const c = C.sunday, W = c.home.yaw || 0, Q = CHAIR[3], q = sees(c, CHAIR[0] + Math.sin(Q) * SEAT[0], 0, CHAIR[2] + Math.cos(Q) * SEAT[0]); place = [q[0], q[2], W + Q, SEAT[1]];
          const b = sees(c, CHAIR[0] - Math.sin(Q) * 0.52, 0, CHAIR[2] - Math.cos(Q) * 0.52); moves(c, b[0], b[2], W + Q); does("polished"); const S = i => { const a = i * 1.25; return h(0.060 + Math.cos(a) * 0.080, 1.545 - Math.abs(Math.cos(a)) * 0.012, 0.455 + Math.sin(a) * 0.055, [-0.30, -0.10, 0.95], [-0.05, -0.99, -0.10], "flat", 1.1); }; if (/^No hair/.test(text)) acts.play(c, { stays: true, looks: true, keys: [[0, { gaze: [0, 0.30] }], [2, { gaze: [0, 0.30] }]] }); else acts.play(c, { stays: true, looks: true, keys: Array.from({ length: 46 }, (_, i) => [i * 0.26, { R: S(i), gaze: [0, 0.34], bow: 0.10 }]), things: [{ of: "clothPad", in: [0, -0.012, 0.055, 0, 0, 0], keys: [[0, "R"]] }] });
          return { eye: sees(c, CHAIR[0] - 1.75, 1.62, CHAIR[2] - 0.15), look: sees(c, CHAIR[0] + 0.05, 1.20, CHAIR[2] + 0.18), tall: { eye: sees(c, CHAIR[0] - 1.75, 1.62, CHAIR[2] - 0.10), look: sees(c, CHAIR[0], 1.05, CHAIR[2] + 0.24) }, at: [q[0], q[2]], key: sees(c, CHAIR[0] - 1.0, 2.1, CHAIR[2] + 0.2) }; }]
      ],
      graca: [
        [/^Chest, one hundred and four centimetres/, () => { const c = C.graca, p = stands(c, 0.05, 0.86, 0.10); takes("tapeRound", 0, 0, 1.75, PI / 2, 0, 0, 1); arm.set("wide"); does("measured"); const a = h(0.285, 0.715, 0.640, [-0.60, -0.45, 0.66], [-0.55, -0.60, -0.58], "pinch", 1); acts.play(c, { stays: true, looks: true, keys: [[0, { R: a, L: a, gaze: [0, 0.5], bow: 0.42 }], [1.5, { R: a, L: a, gaze: [0, 0.5], bow: 0.44 }], [2.2, { gaze: [0.12, 0.42], bow: 0.42 }], [3.2, { gaze: [0, 0.5], bow: 0.44 }]] });
          return { eye: sees(c, 0.75, 1.45, 3.0), look: sees(c, 0, 0.88, 0.5), tall: { eye: sees(c, 0.7, 1.55, 4.0), look: sees(c, 0, 0.80, 0.5) }, at: [p[0], p[2]], key: KEY(c) }; }],
        [/^Here is your satchel\. It is blue/, () => shows(C.graca, "satchelBlue", { at: h(0.200, 1.200, 0.340, [-0.55, 0.20, 0.81], [-0.20, -0.96, 0.10], "grip", 1), in: [0, -0.02, 0.0, 0, PI - 0.45, PI] })]
      ],
      mulenga: [
        [/^This screw is not one of Ziada's/, () => shows(C.mulenga, "screw", { size: 1.9, in: [0, 0.006, -0.055, 0, 0, 0] })],
        [/^Those stripes mean ten thousand ohms/, () => { takes("resistor", 0, -4.45, 0.85, PI / 2, 0, 0, 1.7); does("holds"); return both(C.mulenga, 2.1); }]
      ],
      speciose: [[/^This box has three padlocks/, () => { const c = C.speciose; fresh("strongbox"); put(c, "strongbox", 0.01, 0.44, { turn: 1.15 }); return { ...both(c, 2.3), tall: close(c, at(c, 0.01, TOP + 0.08, 0.44), 1.25, 0.10, 0.50).tall }; }]],
      ziada: [
        [/^This phone is yours now\. The wallet is on it/, () => shows(C.ziada, "phoneBlack", { size: 1.15 })],
        [/^This tape player was screwed into your chest when I found/, () => shows(C.ziada, "player", { how: "gives", in: [0, 0.012, -0.02, 0, 0, 0] })]
      ]
    };

    const LINES = {
      vusi: [[/^Four hundred and seventy-six sats come back to your phone/, () => { takes("phoneTick", 0, -4.30, 0.60, PI / 2 + 0.75, 0, 0, 1.25); does("holds"); const c = C.vusi; return { ...both(c, 2.5), tall: { eye: sees(c, -0.15, 1.5, 3.1), look: sees(c, -0.42, 0.90, 0.25) } }; }]],
      speciose: [[/^Spéciose looks at you for a long time/, () => { const c = C.speciose; acts.play(c, { stays: true, looks: true, keys: [[0, { gaze: [-0.25, 0.20], bow: 0.20 }], [1.7, { gaze: [-0.25, 0.20], bow: 0.20 }], [2.7, { gaze: [-0.10, -0.02], bow: 0 }]] }); return { ...close(c, near(c, 0, c.headY - 0.10, 0.10), 1.35, -0.25, 0.02), key: KEY(c) }; }]]
    };

    return {
      SAYS, LINES, get on() { return !!(job || place || laid.length); },
      next() { if (!job && !laid.length && !place) return; job = ""; place = null; for (const n of laid) fresh(n); laid = []; },
      bends(b) { if (place) { b.position.x = place[0]; b.position.z = place[1]; b.rotation.y = place[2]; if (place[3]) b.position.y += place[3]; } },
      update(dt) {
        if (!job) return; t += dt; const n = k.held;
        if (job === "bag" && n) n.position.z = 0.15 + Math.exp(-((t - 1.2) ** 2) * 14) * -0.10;
        if (job === "sets" && n) { const u = smooth(0.5, 1.6, t); n.position.z = 0.1 - u * 2.1; n.position.y = -4.95 - Math.sin(u * PI) * 0.2; }
        if (job === "turns" && n) { const u = Math.sin(Math.min(1, Math.max(0, (t - 0.5) / 1.1)) * PI); n.rotation.y = u * 1.6; n.position.z = 5.2 + u * 0.5; }
        if (job === "stirs" && n) { n.position.x = 3.2 + Math.cos(t * 2.6) * 0.35; n.position.y = -4.0 + Math.sin(t * 2.6) * 0.30; }
        if (job === "sweeps" && n) { const a = Math.sin(t * 3.4); n.rotation.y = a * 0.20; n.position.x = 0.75 + a * 0.18; }
      }
    };
  };
  SK.marketJobs = { create, MAKE };
})();
