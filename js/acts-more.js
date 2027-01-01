// The rest of what the story says happens at the stalls: chalk on a wall, pins on PoWBoT's chest, numbers in the dust, a blackboard carried
// on a head, the orange robot on a bench. Each is there at a cut and gone at the next line. Used by js/acts-people.js, which makes it.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth, hex } = SK.math, mat4 = SK.math.mat4, PI = Math.PI, F = SK.kit.FLOATS;

  const create = ({ world, cast, bot, arm, root, acts, near, at, close, face, put, fresh, h, TOP, puts, falls }) => {
    const k = { t: 0, does: "", shown: [], told: [] }, C = cast, one = {}, made = (n, f) => one[n] ||= f();
    const shows = (n, to = root) => { if (!to.children.includes(n)) add(to, n); n.visible = true; k.shown.push(n); return n; };
    const own = (n, f, to) => shows(made(n, f), to), kit = () => SK.kit.mesh();
    const lying = (n, [x, y, z, a = 0, b = 0, c = 0]) => { n.position.x = x; n.position.y = y; n.position.z = z; n.rotation.x = a; n.rotation.y = b; n.rotation.z = c; return n; };
    // Words in chalk or paint on something upright, one node to a letter, so that they can be written while we look on.
    const written = (text, cap, color, [x, y, z], yaw) => { let w = 0; const out = [], c = Math.cos(yaw), s = Math.sin(yaw); for (const ch of text) { const l = SK.acts.wideOf(ch, cap); if (ch !== " ") { const g = SK.acts.letters(kit(), ch, 0, 0, cap, 0, color, cap * 0.15).done(), n = node({ geometry: g, matrix: mat4.create(), castShadow: false }); SK.acts.upright(n.matrix, x + c * w, y, z - s * w, yaw); n.along = w; out.push(n); } w += (ch === " " ? 2.8 * cap / 6 : l + 1.7 * cap / 6); } return out; };
    const high = v => v / (C.kito.headY / 1.52), K = (x, y, z, f, q, s = "piece", o = 1) => [[x, high(y), z], f, q, s, o]; // where a hand of his is, who sits
    const LAP = K(-0.188, 0.655, 0.240, [0.10, -0.20, 0.95], [0.10, -1, -0.20], "lap", 2.1), PIT = (x, z, up = 0) => { const v = at(C.kito, x, 0.590 + up, z), c = C.kito.home, y = c.yaw || 0, dx = v[0] - c.x, dz = v[2] - c.z; return [dx * Math.cos(y) - dz * Math.sin(y), 0.590 + up, dx * Math.sin(y) + dz * Math.cos(y)]; };
    const OVER = (x, z, up) => { const p = PIT(x, z, up + 0.055), l = Math.hypot(p[0], p[2]); return K(-(p[0] - p[0] / l * -0.06 * -1), p[1], p[2], [0.80, -0.55, 0.20], [0.35, -0.75, -0.55], "seed", 1.2); };
    const KEY = c => near(c, 0.5, 2.2, 1.6).slice(0, 3), sees = (c, x, y, z) => near(c, x, y, z).slice(0, 3);
    // A seed or a shell goes into a pit of Mzee Kito's board. `there`: it lies in it already, and he only turns it.
    const pits = (of, x, z, there) => {
      const c = C.kito, A = K(-0.115, 1.02, 0.170, [0.62, 0.55, 0.40], [0.20, 0.05, -0.97]), U = OVER(x, z, 0.10), D = OVER(x, z, 0.02), G = [-0.75, 0.55], P = at(c, x, 0.588, z, 0.4), S = there ? [[0, { R: U, gaze: G, twist: -0.18, bow: 0.12 }], [0.5, { R: D, gaze: G, twist: -0.22, bow: 0.18 }], [1.0, { R: D, gaze: G, twist: -0.22, bow: 0.18 }], [1.6, { R: U, gaze: G, twist: -0.18, bow: 0.12 }], [2.4, { R: LAP, gaze: [0, 0.05], twist: 0, bow: 0 }]] : [[0, { R: A, gaze: [0, 0.4] }], [0.3, { R: A, gaze: [0, 0.4] }], [1.1, { R: U, gaze: G, twist: -0.18, bow: 0.12 }], [1.5, { R: D, gaze: G, twist: -0.22, bow: 0.18 }], [1.75, { R: D, gaze: G, twist: -0.22, bow: 0.18 }], [2.1, { R: U, gaze: G, twist: -0.18, bow: 0.12 }], [2.9, { R: LAP, gaze: [0, 0.05], twist: 0, bow: 0 }]];
      acts.play(c, { looks: true, keys: S, things: there ? [] : [{ of, far: 0.13, off: 0.012, keys: [[0, "R"], [1.62, P]] }] }); if (there) { fresh(of); k.turns = acts.lay(of, P); }
      if (innerHeight > innerWidth) return null; // in an upright window PoWBoT stands between the board and every place to look from
      const m = at(c, x * 0.8, 0.64, 0.58); return { eye: sees(c, -0.34, 1.18, 0.86), look: m.slice(0, 3), at: [c.home.x, c.home.z], key: KEY(c) };
    };

    // Ziada lies under a water pump: only her feet are to be seen, and she says what she says from there.
    const under = () => { const c = C.ziada; if (!k.under) { k.under = true; c.node.visible = false; const p = near(c, 1.38, 0, 0.42, 0.25); lying(made("pump", () => node({ geometry: acts.shape("pumpOnBlocks") })), [p[0], world.groundAt(p[0], p[2]), p[2], 0, p[4], 0]); if (!root.children.includes(one.pump)) add(root, one.pump); one.pump.visible = true; } return { eye: sees(c, 1.95, 0.95, 2.25), look: sees(c, 1.25, 0.36, 0.55), tall: { eye: sees(c, 1.95, 1.15, 2.9), look: sees(c, 1.33, 0.40, 0.55) }, at: near(c, 1.38, 0, 0.6).filter((v, i) => i === 0 || i === 2), key: sees(c, 1.0, 2.0, 1.9) }; };
    const comesOut = () => { if (!k.under) return; k.under = false; C.ziada.node.visible = true; one.pump.visible = false; };
    // PoWBoT turns or lies down. `does`: "back" he shows his back, "wobbles" on his new wheels, "lies" on the table.
    const bend = (does, o = {}) => { k.bend = { does, t: 0, n: 0, ...o }; }, mine = () => { const b = bot.node, y = b.rotation.y, p = b.position; return (x, u, z) => [p.x + x * Math.cos(y) + z * Math.sin(y), p.y + u, p.z - x * Math.sin(y) + z * Math.cos(y)]; };

    const LINES = {
      ziada: [
        [/^Ziada shuts her book, and she lies down under/, under], [/^You put the spanner into Ziada's hand/, under], [/^Under the pump, the hammering has stopped/, under],
        [/^Ziada undoes a clamp/, () => { const f = mine(); bend("wobbles"); return { eye: f(-0.75, 0.62, 1.75), look: f(0, 0.46, 0), tall: { eye: f(-0.85, 0.75, 2.5), look: f(0, 0.5, 0) }, at: [bot.node.position.x, bot.node.position.z], key: f(-0.6, 1.9, 1.3) }; }]
      ],
      kito: [
        // His hand goes from hole to hole round the board, and lets a seed fall into each.
        [/^You lose again\. But this time Kito needs nine turns/, () => { const c = C.kito, H = (i, up) => { const a = i % 8; return OVER((a < 4 ? a : 7 - a) * 0.085 + 0.06, a < 4 ? 0.603 : 0.52, up); }, keys = [[0, { R: H(0, 0.10), gaze: [-0.75, 0.50], twist: -0.20, bow: 0.15 }]]; for (let i = 0; i < 16; i++) keys.push([0.30 + i * 0.36, { R: H(i, 0.03) }], [0.48 + i * 0.36, { R: H(i + 1, 0.10) }]); acts.play(c, { stays: true, looks: true, keys }); return { eye: sees(c, -0.95, 1.42, 1.75), look: sees(c, -0.20, 0.72, 0.30), tall: { eye: sees(c, -0.75, 1.55, 2.2), look: sees(c, -0.15, 0.68, 0.30) }, at: [c.home.x, c.home.z], key: sees(c, -0.6, 2.1, 1.3) }; }],
        [/^You lose in four turns\. Then you lose/, () => { const c = C.kito, P = up => K(-0.045, 0.870 + up, 0.215 - up * 0.3, [0.82, 0.52, 0.10], [0.12, 0.05, -0.99], "flat", 0.8), A = P(0), B = [[A[0][0], A[0][1], A[0][2] - 0.022], A[1], A[2], A[3], A[4]]; acts.play(c, { looks: true, keys: [[0, { R: LAP, gaze: [-0.5, 0.45] }], [0.8, { R: A, gaze: [0, 0.35] }], [0.95, { R: B }], [1.15, { R: A }], [1.32, { R: B }], [1.55, { R: A, gaze: [0, 0.10] }], [2.5, { R: LAP, gaze: [0, 0] }]] }); return null; }],
        [/^Kito takes a small white shell/, () => pits("shell", 0.28, 0.603)], [/^Kito turns the shell over/, () => pits("shell", 0.28, 0.603, true)],
        [/^Kito puts one seed into an empty hole/, () => pits("seedOne", 0.28, 0.603)], [/^Kito puts the seeds in his hand back/, () => pits("seedOne", 0.17, 0.603)],
        [/^Kito smooths the dust with his hand/, () => {
          const c = C.kito, X = -0.02, Z = 0.70, T = [], N = made("dust", () => [node({ geometry: acts.shape("dust") }), ...["1", "2", "4"].map(ch => node({ geometry: SK.acts.letters(kit(), ch, 0, 0, 0.115, 0, "#7a4a2c", 0.013).done(), castShadow: false }))]), yaw = c.home.yaw || 0;
          lying(shows(N[0]), near(c, X, world.groundAt(c.home.x, c.home.z) + 0.040, Z)); [-0.155, -0.045, 0.075].forEach((x, i) => { const p = near(c, X + x, 0, Z + 0.055); lying(shows(N[i + 1]), [p[0], N[0].position.y + 0.0065, p[2], 0, yaw, 0]).visible = false; });
          k.stick = own("stick", () => node({ geometry: acts.shape("stick"), matrix: mat4.create() })); k.does = "dust"; k.t = 0; k.dust = { X, Z, N };
          const H = i => K(-0.10 - 0.03 * (i - 1), 0.70, 0.46, [0.25, -0.60, 0.76], [0.90, 0.10, -0.40], "chalk", 1.0); acts.play(c, { stays: true, looks: true, keys: [[0, { R: H(0), bow: 0.22, gaze: [0, 0.72] }], [1.2, { R: H(0), bow: 0.22, gaze: [0, 0.72] }], [2.2, { R: H(1), bow: 0.22, gaze: [0, 0.72] }], [3.4, { R: H(2), bow: 0.22, gaze: [0, 0.72] }], [4.4, { R: H(2), bow: 0.05, gaze: [0, 0.10] }]] });
          return { eye: sees(c, 0.26, 1.36, 1.10), look: sees(c, -0.02, 0.06, 0.64), tall: { eye: sees(c, 0.36, 1.85, 1.25), look: sees(c, -0.02, 0.10, 0.60) }, at: [c.home.x, c.home.z], key: KEY(c) };
        }],
        [/^Kito's game board is packed away/, () => { const c = C.kito, H = K(0.092, 0.700, 0.265, [-0.25, -0.10, 0.96], [-0.96, 0.15, -0.20], "ease", 1.2), R = K(-0.092, 0.700, 0.265, [0.25, -0.10, 0.96], [0.96, 0.15, -0.20], "ease", 1.2); acts.lay("chalkBox", near(c, 0, 0.665, 0.300)); acts.play(c, { stays: true, looks: true, keys: [[0, { L: H, R: [[0.092, R[0][1], R[0][2]], [-0.25, -0.10, 0.96], [-0.96, 0.15, -0.20], "ease", 1.2], gaze: [0, 0.45] }], [2, { gaze: [0, 0.10] }]] }); return { eye: sees(c, 0.48, 1.26, 1.05), look: sees(c, 0, 0.80, 0.18), tall: { eye: sees(c, 0.5, 1.4, 1.35), look: sees(c, 0, 0.75, 0.15) }, at: [c.home.x, c.home.z], key: KEY(c) }; }]
      ],
      chiso: [
        [/^Chisomo is carrying a blackboard on his head/, () => { const c = C.chiso, H = [[0.30, 1.640, 0.035], [-0.05, 0.62, 0.78], [-0.10, 0.80, -0.60], "ease", 0.7]; acts.play(c, { stays: true, looks: true, keys: [[0, { L: H, R: H, gaze: [0, 0] }]], things: [{ of: "slateBig", between: [0, 0.052, -0.06], keys: [[0, "LR"]] }] }); const y = c.headY; return { eye: sees(c, 0.85, y + 0.55, 1.95), look: sees(c, 0, y - 0.12, 0), tall: { eye: sees(c, 0.8, y + 0.1, 3.3), look: sees(c, 0, y - 0.3, 0) }, at: [c.node.position.x, c.node.position.z], key: sees(c, 0.5, y + 0.9, 1.5) }; }]
      ],
      vusi: [
        [/^You turn round\. Vusi looks at your back/, () => { const c = C.vusi, b = bot.node.position, h0 = c.home, y = h0.yaw || 0, bx = (b.x - h0.x) * Math.cos(y) - (b.z - h0.z) * Math.sin(y), bz = (b.x - h0.x) * Math.sin(y) + (b.z - h0.z) * Math.cos(y), a = Math.atan2(bx, bz), s = bx < 0 ? 1 : -1; bend("back", { yaw: Math.atan2(b.x - h0.x, b.z - h0.z) }); acts.play(c, { stays: true, looks: true, keys: [[0, { gaze: [a * 0.5, 0.1] }], [0.9, { gaze: [a * 0.8, 0.42], bow: 0.10 }], [3, { gaze: [a * 0.8, 0.46], bow: 0.12 }]] }); return { eye: sees(c, bx - 0.12 * s, 1.34, bz - 1.85), look: sees(c, bx + 0.20 * s, 0.92, bz - 0.2), tall: { eye: sees(c, bx - 0.15 * s, 1.45, bz - 2.3), look: sees(c, bx + 0.22 * s, 0.92, bz - 0.2) }, at: [b.x, b.z], key: sees(c, bx - 0.2, 2.1, bz - 0.9) }; }],
        [/^On Vusi's wall are the words NO CREDIT/, () => {
          const c = C.vusi, X = 0.625, Z = -3.34, yaw = (c.home.yaw || 0) + PI / 2, p = (y, z) => sees(c, X + 0.004, y, z), old = made("credit", () => [...written("NO CREDIT TODAY,", 0.066, "#ffd23f", p(0.985, Z), yaw), ...written("ASK TOMORROW", 0.066, "#ffd23f", p(0.885, Z), yaw)]), line = made("pie", () => written("BAD PIE, MONEY BACK,", 0.054, "#f4f0e2", p(0.765, Z), yaw)), chalk = made("ask", () => written("ASK VUSI.", 0.054, "#f4f0e2", p(0.675, Z), yaw));
          for (const n of [...old, ...line]) shows(n); for (const n of chalk) shows(n).visible = false; k.does = "chalks"; k.t = 0; k.row = chalk;
          const [x, , z] = near(c, X + 0.50, 0, Z + 0.35); puts(c, x, z, (c.home.yaw || 0) - PI / 2); const W = u => { return [[0.33 + u * 0.38, 0.720 / (C.vusi.headY / 1.52), 0.345], [0.25, 0.30, 0.92], [-0.55, -0.60, 0.58], "chalk", 0.9]; }, R = u => { const q = W(u); return [[q[0][0], q[0][1], q[0][2]], q[1], q[2], q[3], q[4]]; };
          acts.play(c, { stays: true, looks: true, keys: [...Array.from({ length: 11 }, (_, i) => [0.2 + i * 0.36, { R: R(i / 10), bow: 0.55, sink: 0.20, gaze: [-0.35 - i * 0.03, 0.35] }]), [4.6, { R: null, bow: 0.05, sink: 0, gaze: [-0.45, 0.35] }]], things: [{ of: "chalkOne", far: 0.115, off: 0.02, keys: [[0, "R"], [4.0, "R"]] }] });
          return { eye: sees(c, X + 1.55, 1.62, Z - 0.52), look: sees(c, X, 0.92, Z - 0.28), tall: { eye: sees(c, X + 1.66, 1.52, Z - 0.46), look: sees(c, X, 0.92, Z - 0.40) }, at: [x, z], key: sees(c, X + 1.1, 2.0, Z + 0.3) };
        }]
      ],
      sunday: [
        [/^There is a new line at the bottom of Sunday's price board/, () => {
          const c = C.sunday, y = (c.home.yaw || 0) - 0.25, [x, , z] = near(c, 3.55, 0, -1.75), f = [Math.sin(y), Math.cos(y)], q = (u, v, o) => [x + Math.cos(y) * u + f[0] * o, v, z - Math.sin(y) * u + f[1] * o], text = "ROBOT POLISH: 900 SATS", w = SK.acts.wideOf(text, 0.037);
          lying(own("slat", () => node({ geometry: acts.shape("slat") })), [...q(0, 0.590, 0.02), 0, y, 0]); for (const n of made("polish", () => written(text, 0.037, "#fdf6e0", q(-w / 2, 0.571, 0.046), y))) shows(n);
          return { eye: q(-0.35, 1.18, 1.75), look: q(0, 0.88, 0), tall: { eye: q(-0.3, 1.2, 2.3), look: q(0, 0.84, 0) }, at: [x, z], key: q(-0.6, 1.9, 1.2) };
        }],
        [/^Sunday's best shirt hangs beside the mirror/, () => { const c = C.sunday; lying(own("shirt", () => node({ geometry: acts.shape("shirtHung") })), near(c, -0.50, 1.42, -4.24)); lying(own("broomUp", () => node({ geometry: SK.evening.broomShape() })), near(c, 0.90, 0.84, -2.72, 0)); one.broomUp.rotation.x = PI / 2 - 0.10; return { eye: sees(c, 0.10, 1.55, -0.85), look: sees(c, 0.16, 1.02, -4.0), tall: { eye: sees(c, 0.2, 1.6, -0.6), look: sees(c, -0.40, 1.0, -4.0) }, at: near(c, 0, 0, -3).filter((v, i) => i === 0 || i === 2), key: sees(c, 0.2, 2.2, -2.6) }; }],
        [/^A towel hits the door behind you/, () => { const c = C.sunday, n = lying(own("thrown", () => node({ geometry: acts.shape("towelFlat") })), near(c, 0.10, 1.35, -0.4, 0.3)); n.rotation.x = 0; falls(n, sees(c, 1.22, 1.45, -1.52), 0.34, 0, 0.4); k.after = [0.40, () => falls(n, sees(c, 1.22, 0.14, -1.42), 0.62, 0, 0.2)]; return { eye: sees(c, 0.10, 1.50, 1.35), look: sees(c, 1.05, 0.98, -1.5), tall: { eye: sees(c, 1.35, 1.60, 1.5), look: sees(c, 1.18, 0.75, -1.5) }, at: near(c, 1, 0, -1).filter((v, i) => i === 0 || i === 2), key: sees(c, 0.6, 2.1, 0.2) }; }]
      ],
      graca: [[/^You bend down to the floor\. Twenty pins/, () => pins(20)], [/^You roll along the front of the counter/, () => pins(30)]],
      mulenga: [
        [/^Mulenga tips you onto your back on the bench/, () => { const c = C.mulenga, p = at(c, 0.46, TOP + 0.235, 0.46), y = at(c, 0, 0, 0)[4] + PI / 2; bend("lies", { at: p, yaw: y }); const T = [-0.55, 0.30], W = i => { const q = near(c, 0, 0, 0); return h(0.10 + (i % 2) * 0.03, 1.17, 0.42, [0.45, 0.05, 0.89], [-0.75, 0.55, 0.30], "grip", 1.0); }; acts.play(c, { stays: true, looks: true, keys: [[0, { R: W(0), gaze: T, bow: 0.14 }], [0.7, { R: W(1), gaze: T, bow: 0.18 }], [1.4, { R: W(0), gaze: T, bow: 0.14 }], [2.1, { R: W(1), gaze: T, bow: 0.18 }], [3, { R: W(0), gaze: T, bow: 0.14 }]], things: [{ of: "driver", keys: [[0, "R"]] }] }); return { eye: sees(c, 0.25, 1.72, 2.15), look: sees(c, -0.35, 1.05, 0.35), tall: { eye: sees(c, 0.3, 1.8, 2.9), look: sees(c, -0.35, 1.0, 0.35) }, at: [c.home.x, c.home.z], key: sees(c, 0.2, 2.3, 1.8) }; }],
        [/^On Mulenga's shelf, an old laptop is running/, () => { const c = C.mulenga, p = near(c, -0.95, 0.925, -3.60, 0.30); lying(own("runs", () => node({ geometry: acts.shape("laptopRuns") })), p); const Q = made("lines", () => Array.from({ length: 9 }, (_, i) => node({ geometry: kit().box({ size: [[0.23, 0.17, 0.21, 0.12, 0.22, 0.19, 0.15, 0.23, 0.10][i], 0.0085, 0.001], at: [-0.115 + [0.23, 0.17, 0.21, 0.12, 0.22, 0.19, 0.15, 0.23, 0.10][i] / 2, 0, 0], color: i % 4 === 3 ? "#f7931a" : "#d8f2e0", ink: false }).done(), castShadow: false }))); Q.forEach((n, i) => { const v = 0.202 - i * 0.0185, q = SK.acts.laptopAt(v), y = p[4]; lying(shows(n), [p[0] + Math.sin(y) * q[1], p[1] + q[0], p[2] + Math.cos(y) * q[1], -0.35, y, 0]); }); k.does = "runs"; k.t = 0; k.row = Q; return { eye: sees(c, -0.62, 1.42, -2.45), look: sees(c, -0.92, 1.06, -3.65), tall: { eye: sees(c, -0.6, 1.45, -2.2), look: sees(c, -0.92, 1.04, -3.65) }, at: [p[0], p[2]], key: sees(c, -0.4, 1.9, -2.7) }; }],
        [/^The Professor's orange robot stands on Mulenga's bench/, () => { const n = C.other.node; k.robot ||= [n.position.x, n.position.y, n.position.z, n.rotation.y, n.visible]; benched(); return BENCH(); }]
      ]
    };
    // The Professor's orange robot on Mulenga's bench with its chest open: for one line, and for good once the Professor has been taken away.
    const ON = () => near(C.mulenga, -0.98, 0.925, -3.62, 0.35), benched = () => { const n = C.other.node, p = ON(); n.position.x = p[0]; n.position.y = p[1]; n.position.z = p[2]; n.rotation.y = p[4]; n.visible = true; C.other.opens(acts.shape("chestOpen")); };
    const BENCH = () => { const p = ON(); return { eye: sees(C.mulenga, -0.45, 1.62, -1.62), look: sees(C.mulenga, -0.86, 1.46, -3.6), tall: { eye: sees(C.mulenga, -0.45, 1.62, -1.35), look: sees(C.mulenga, -0.94, 1.40, -3.6) }, at: [p[0], p[2]], key: sees(C.mulenga, -0.3, 2.1, -2.3) }; };
    const parks = on => { if (on === !!k.parked) { if (on) C.other.node.visible = true; return; } const n = C.other.node, q = n.position; if (on) { k.parked = [q.x, q.y, q.z, n.rotation.y]; benched(); } else { [q.x, q.y, q.z, n.rotation.y] = k.parked; k.parked = null; C.other.opens(null); } };
    // Pins that stick to PoWBoT's chest: each stands on a point of his own shell, a little crooked.
    const spots = () => made("pins", () => {
      const g = bot.rig.geometry.Torso, d = g.data, I = g.index, r = SK.math.random(17), out = [], sum = []; let all = 0; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [0, 1, 2].map(n => I[i + n] * F); all += Math.hypot((d[b] - d[a]) * (d[c + 2] - d[a + 2]) - (d[b + 2] - d[a + 2]) * (d[c] - d[a]), (d[b + 1] - d[a + 1]) * (d[c + 2] - d[a + 2]) - (d[b + 2] - d[a + 2]) * (d[c + 1] - d[a + 1])); sum.push(all); } const T = ["#e0453a", "#f2c14a", "#2f7a9a", "#2fa35c", "#e06a9a", "#fdf6e0"]; let guard = 0;
      while (out.length < 30 && guard++ < 60000) { const w = r() * all, i = sum.findIndex(v => v >= w) * 3; let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const [x, y, z, a, b, c] = [0, 1, 2, 3, 4, 5].map(n => d[I[i] * F + n] * (1 - u - v) + d[I[i + 1] * F + n] * u + d[I[i + 2] * F + n] * v); if (b > -0.60 || z < 0.20 || z > 3.0 || Math.abs(x) > 1.5 || out.some(o => Math.hypot(o.p[0] - x, o.p[2] - z) < 0.27)) continue; const last = out.length === 29, q = [a + (r() - 0.5) * 0.9, b, c + (r() - 0.5) * 0.9], l = Math.hypot(...q); out.push({ p: [x, y, z], q: q.map(v => v / l), n: node({ geometry: acts.shape(last ? "earring" : "pin" + out.length % T.length), matrix: mat4.create() }) }); }
      const s = 2.1 / arm.SIZE; for (const { p, q, n } of out) { const U = Math.abs(q[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; let X = [U[1] * q[2] - U[2] * q[1], U[2] * q[0] - U[0] * q[2], U[0] * q[1] - U[1] * q[0]]; const l = Math.hypot(...X); X = X.map(v => v / l); const Y = [q[1] * X[2] - q[2] * X[1], q[2] * X[0] - q[0] * X[2], q[0] * X[1] - q[1] * X[0]]; [...X, 0, ...Y, 0, ...q, 0, ...p, 1].forEach((v, i) => n.matrix[i] = i < 12 ? v * s : v); }
      return out.map(o => o.n);
    });
    const pins = n => { const b = bot.node, y = b.rotation.y, p = b.position, f = (x, u, z) => [p.x + x * Math.cos(y) + z * Math.sin(y), p.y + u, p.z - x * Math.sin(y) + z * Math.cos(y)]; k.does = "pins"; k.t = 0; k.row = spots().slice(0, n); k.from = n > 20 ? 20 : 0; k.row.forEach((q, i) => { shows(q, arm.chest).visible = i < k.from; }); return { eye: f(-0.30, 0.66, 1.12), look: f(0, 0.55, 0), tall: { eye: f(-0.45, 0.95, 1.9), look: f(0, 0.62, 0) }, at: [p.x, p.z], key: f(-0.6, 1.7, 1.1) }; };

    const next = told => { if (k.bend && (told || ++k.bend.n > 1)) k.bend = null; k.does = ""; k.after = null; k.turns = null; for (const n of k.shown) n.visible = false; k.shown.length = 0; if (k.robot) { const n = C.other.node, [x, y, z, a, v] = k.robot; n.position.x = x; n.position.y = y; n.position.z = z; n.rotation.y = a; n.visible = v; if (!k.parked) C.other.opens(null); k.robot = null; } };
    return {
      // From the stage he is further left in the picture: the words stand on the right.
      LINES, next, comesOut, parks, bench() { const s = BENCH(); s.look = sees(C.mulenga, -0.72, 1.46, -3.6); return s; }, over() { next(true); comesOut(); }, get here() { return k.shown.length || k.robot || k.under || k.bend ? 1 : 0; },
      says: id => id === "ziada" && k.under ? under() : null,
      bends(b, dt) {
        const q = k.bend; if (!q) return; const t = q.t += dt, turn = a => Math.atan2(Math.sin(a), Math.cos(a));
        if (q.does === "back") b.rotation.y += turn(q.yaw - b.rotation.y) * smooth(0.1, 1.0, t);
        if (q.does === "wobbles") { const w = Math.exp(-t * 0.55); b.position.y += 0.075 * (1 - smooth(0.25, 0.45, t)); const s = t - 0.45; if (s > 0) { b.rotation.y += Math.sin(s * 3.1) * 0.62 * w; b.rotation.z = Math.sin(s * 6.3) * 0.075 * w; b.position.x += Math.sin(s * 2.3) * 0.07 * w; } }
        if (q.does === "lies") { b.position.x = q.at[0]; b.position.y = q.at[1]; b.position.z = q.at[2]; b.rotation.y = q.yaw; b.rotation.x = -1.45; }
      },
      update(dt) {
        k.t += dt; if (k.after && (k.after[0] -= dt) <= 0) { const f = k.after[1]; k.after = null; f(); }
        if (k.robot) C.other.update(dt, performance.now() / 1000);
        if (k.does === "pins") k.row.forEach((n, i) => { n.visible = i < k.from || k.t > 0.6 + (i - k.from) * 0.07; });
        if (k.does === "chalks") { const u = (k.t - 0.25) / 3.6 * k.row.length; k.row.forEach((n, i) => { n.visible = i < u; }); }
        if (k.does === "runs") { const u = (k.t * 5) % 12; k.row.forEach((n, i) => { n.visible = i < u; }); }
        if (k.turns) { const u = smooth(0.7, 1.2, k.t2 = (k.t2 || 0) + dt); k.turns.rotation.z = u * PI; k.turns.position.y = 0.588 + Math.sin(u * PI) * 0.02 + u * 0.012; } else k.t2 = 0;
        if (k.does === "dust") {
          const c = C.kito, { X, Z, N } = k.dust, t = k.t, i = t < 1.4 ? 0 : t < 2.7 ? 1 : 2, a = [0.4, 1.5, 2.8][i], u = Math.max(0, Math.min(1, (t - a) / 0.9)); [0.9, 2.0, 3.3].forEach((s, n) => { N[n + 1].visible = t > s; });
          const x = X + [-0.13, -0.01, 0.11][i] + 0.03 * Math.sin(u * PI * 2), tip = near(c, x, N[0].position.y + (u > 0 && u < 1 ? 0.006 : 0.05), Z - 0.06 + u * 0.11), hand = SK.acts.palm(c, -1, 0.10, 0.02).p, q = c.node.position, y = c.node.rotation.y, w = [q.x + hand[0] * Math.cos(y) + hand[2] * Math.sin(y), q.y + hand[1], q.z - hand[0] * Math.sin(y) + hand[2] * Math.cos(y)];
          const D = [w[0] - tip[0], w[1] - tip[1], w[2] - tip[2]], l = Math.hypot(...D), Y = D.map(v => v / l), A = Math.hypot(Y[2], Y[0]) || 1, S = [Y[2] / A, 0, -Y[0] / A], B = [S[1] * Y[2] - S[2] * Y[1], S[2] * Y[0] - S[0] * Y[2], S[0] * Y[1] - S[1] * Y[0]], m = k.stick.matrix; [...S, 0, ...Y, 0, ...B, 0, tip[0], tip[1], tip[2], 1].forEach((v, n) => m[n] = v);
        }
      }
    };
  };
  SK.marketMore = { create };
})();
