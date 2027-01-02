// What the traders do in their own talks, where the story describes it: something is held up, laid down, written, handed over. Each row
// below begins with the words of its line. It never holds up the talk, and what was laid on a table stays there until the talk is over.
(() => {
  "use strict";
  const SK = window.SK, { node, add, smooth } = SK.math, PI = Math.PI, TOP = 0.937, HIGH = 0.050; // the tables they work at
  const G = [0, 0.06], DOWN = [0, 0.42]; // looking at PoWBoT, and down at the hands
  const h = (x, y, z, f, q, s = "piece", o = 0.9) => [[x, y, z], f, q, s, o];
  // One hand just over the table: `x` to its own side.
  const over = (x = 0.12, z = 0.40, y = TOP + 0.055) => h(x, y, z - 0.09, [-0.10, -0.32, 0.94], [-0.12, -0.93, -0.34]), above = (x, z) => over(x, z, TOP + 0.16);

  const create = ({ world, people, stage }) => {
    const { cast, bot, crowd } = people; let others = null; const acts = SK.acts.create({ root: crowd.root }); let who = "", last = "";
    const turned = (yaw, p, x, y, z, turn = 0) => { const k = Math.cos(yaw), q = Math.sin(yaw); return [p.x + x * k + z * q, (p.y || 0) + y, p.z - x * q + z * k, 0, yaw + turn, 0]; };
    // On somebody's table: x to their left and z away from them as they stand behind it at work. In a talk they have turned to us, and the table is at their right hand.
    // Two places to measure from: how somebody stands at work, with the table before them (x to their left, z over the table), and how they
    // stand in a talk, turned to us, with that table at their right hand.
    const WORK = { kito: [0, 0, -Math.PI / 2], ziada: [0, 0, -1.15], njeri: [0, 0, -1.15], adjoa: [0, 0, -1.15], sunday: [0, 0, -1.15], graca: [0, 0, -1.15], mulenga: [0, 0, -1.15], speciose: [0, 0, -1.15] };
    const at = (c, x, y, z, turn = 0) => turned((c.home.yaw || 0) + (WORK[c.id] ? WORK[c.id][2] : 0), c.home, x, c.id === "speciose" && y > 0.5 ? y + HIGH : y, z, turn), near = (c, x, y, z, turn = 0) => turned(c.home.yaw || 0, c.home, x, y, z, turn);
    const reach = (c, x, z, up = 0.055, m = "R") => { const p = at(c, x, 0, z), n = { position: c.home }, d = c.home.yaw || 0, k = Math.cos(d), q = Math.sin(d), dx = p[0] - n.position.x, dz = p[2] - n.position.z, s = m === "L" ? 1 : -1, bx = (dx * k - dz * q) * s, bz = dx * q + dz * k, l = Math.hypot(bx, bz) || 1, u = [bx / l, bz / l]; return h(bx - u[0] * 0.09, TOP + up + (c.id === "speciose" ? HIGH : 0), bz - u[1] * 0.09, [u[0] * 0.94, -0.30, u[1] * 0.94], [-0.30 * u[0], -0.94, -0.30 * u[1]]); };
    const toTable = (c, x, z) => { const p = at(c, x, 0, z), a = Math.atan2(p[0] - c.home.x, p[2] - c.home.z) - (c.home.yaw || 0); return [Math.max(-0.85, Math.min(0.85, Math.atan2(Math.sin(a), Math.cos(a)))), 0.40]; };
    // The picture comes close: to what a hand holds up (`x, y, z` before them), or to a place on the table.
    const close = (c, p, far, side, up, tall = 1.25) => { const d = (c.home.yaw || 0) + side, e = k => [p[0] + Math.sin(d) * far * k, p[1] + up * k, p[2] + Math.cos(d) * far * k], l = [p[0], p[1] - far * 0.06, p[2]]; return { eye: e(1), look: l, tall: { eye: e(tall), look: [p[0], p[1] - far * 0.16, p[2]] }, at: [c.home.x, c.home.z], key: [p[0] + Math.sin(d + 0.4) * 0.9, p[1] + 0.7, p[2] + Math.cos(d + 0.4) * 0.9] }; };
    const face = (c, m = "L", far = 1.25) => close(c, near(c, m === "L" ? 0.10 : -0.10, c.headY - 0.20, 0.2), far, 0.22, 0.10), table = (c, x = 0, z = 0.44, far = 0.95, up = 0.62) => close(c, at(c, x, TOP + 0.03, z), far * (up > 0.7 ? 0.6 : 1), 0.10, up);
    const SHOWS = h(0.215, 1.185, 0.330, [-0.10, 0.97, 0.12], [-0.05, 0.12, 0.99]);
    // Takes something out and holds it up: to look at (`reads`), to be looked at (`shows`), or on the open hand (`gives`).
    const holds = (c, of, how = "shows", o = {}) => { const m = o.hand || "L", P = v => v === "shows" ? SHOWS : v, K = (v, g, x = {}) => ({ [m]: P(v), gaze: g, ...x }); acts.play(c, { stays: true, looks: true, keys: [[0, K(o.from || "pocket", DOWN)], [0.30, K(o.from || "pocket", DOWN)], [1.0, K(how, how === "reads" ? [0, 0.34] : G)]], things: [{ of, size: o.size, in: o.in, keys: [[0, ""], [o.from === "reads" || o.from === "shows" ? 0 : 0.42, m]] }] }); return face(c, m); };
    // Lays something on the table and leaves it there.
    const lays = (c, of, o = {}) => { const m = o.hand || "R", x = o.x ?? 0, z = o.z ?? 0.46, T = toTable(c, x, z), K = (v, g, b) => ({ [m]: v, gaze: g, bow: b }); acts.play(c, { looks: true, keys: [[0, K(o.from || "pocket", DOWN, 0)], [0.30, K(o.from || "pocket", DOWN, 0)], [1.05, K(reach(c, x, z, 0.17, m), T, 0.10)], [1.35, K(reach(c, x, z, o.down ?? 0.06, m), T, 0.16)], [1.55, K(reach(c, x, z, o.down ?? 0.06, m), T, 0.16)], [2.3, K(null, G, 0)]], things: [{ of, size: o.size, in: o.in, keys: [[0, ""], [o.from ? 0 : 0.42, m], [1.45, at(c, x, TOP + (o.up || 0.006), z, o.turn || 0)]] }] }); return o.far === 0 ? null : table(c, x, z, o.far, o.high ?? o.up); };
    const C = cast;

    const lent = [], put = (c, of, x, z, o = {}) => acts.lay(of, o.near ? near(c, x, o.y ?? TOP, z, o.turn || 0) : at(c, x, o.y ?? TOP, z, o.turn || 0), o.size);
    // A place in the market as a hand has it: to its own side, up, ahead.
    const handAt = (c, p, m = "R") => { const d = c.home.yaw || 0, k = Math.cos(d), q = Math.sin(d), x = p[0] - c.home.x, z = p[2] - c.home.z; return [(x * k - z * q) * (m === "L" ? 1 : -1), p[1] - (c.home.y || 0), x * q + z * k]; };
    // Ziada's own screwdriver, which she laid down before the talk: the very same one goes into her hand and back to its place. As a shape of its
    // own it lies the way `driver` in js/acts.js does, the handle at the middle and the tip at -z, so the same hold fits.
    const SHIFT = 0.0415, mine = a => a.mine ||= (() => {
      const g = a.lay.geometry, L = a.lie, F = SK.kit.FLOATS, d = Float32Array.from(g.data), turn = (x, y, z, w) => { const v = [0, 1, 2].map(r => L[r] * x + L[r + 4] * y + L[r + 8] * z + L[r + 12] * w); return [-v[0], v[1], -v[2] - SHIFT * w]; };
      for (let i = 0; i < d.length; i += F) { d.set(turn(d[i], d[i + 1], d[i + 2], 1), i); d.set(turn(d[i + 3], d[i + 4], d[i + 5], 0), i + 3); }
      return { data: d, index: g.index, count: g.count, x: 0, y: 0, z: -0.04, r: 0.12 };
    })();
    const own = (c, shows) => {
      const a = c.arm.find(q => q.tool && q.m < 0), [x, y, z, ry] = a.rest, lies = at(c, x - Math.sin(ry) * SHIFT, y, z - Math.cos(ry) * SHIFT, ry + PI), d = lies[4] - (c.home.yaw || 0), of = mine(a);
      // She leans over the table, takes it by the handle, lifts it a hand's breadth or two, looks at it and lays it back. Further up or upright
      // her elbow tips over on the way and the hand dips into the table. Of all holds tried this one is right however she stood before.
      const on = up => SK.acts.brings(c, { of: "driver" }, [0, 0, 0], handAt(c, [lies[0], lies[1] + up, lies[2]]), [0.59, -0.78, -0.20], [-0.38, -0.49, 0.79], [0, 0, 1], [-Math.sin(d), 0, Math.cos(d)]);
      const T = toTable(c, x, z), D = (up, gaze = T) => ({ R: on(up), bow: 0.40, gaze }), N = gaze => ({ R: null, bow: 0, gaze }), LOW = 0.014, TOOK = 0.87, LAID = 3.16;
      acts.gone(of); lent.length = 0; lent.push({ a }); a.lent = true;
      acts.play(c, { looks: true, keys: [[0, N(DOWN)], [0.55, D(0.07)], [0.80, D(LOW)], [0.98, D(LOW)], [1.25, D(0.09)], [1.75, D(0.17, DOWN)], [2.1, D(0.17, shows ? G : DOWN)], [2.4, D(0.17)], [2.85, D(0.09)], [3.1, D(LOW)], [3.28, D(LOW)], [3.5, D(0.09)], [4.2, N(G)]], things: [{ of, grip: "driver", keys: [[0, lies], [TOOK, "R"], [LAID, lies]] }] }); return face(c, "R", 1.45);
    };
    // Both hands carry it, level, in front of the body, as `CARRY` in js/acts.js says: `y` and `z` are for the picture.
    const carries = (c, of, o = {}) => { const y = o.y ?? 1.00, z = o.z ?? 0.330, H = SK.acts.carry(of), Z = SK.acts.carry(of, 0, -0.03); acts.play(c, { stays: !o.long, long: o.long, looks: true, keys: [[0, { ...Z, gaze: DOWN, bow: 0.05 }], [0.6, { ...H, gaze: DOWN, bow: 0 }], [1.6, { ...H, gaze: o.gaze || G, bow: 0 }]], things: [{ of, size: o.size, between: SK.acts.CARRY[of].between, keys: [[0, "LR"]] }, ...(o.more || [])] }); return close(c, near(c, 0, y + (o.see ?? 0.17), z + 0.09), o.far || 1.15, o.side ?? 0.25, o.up ?? 0.42); };
    // The hand that has the lead of its pencil at `p`, the other end over the shoulder.
    const LEAD = [0, 0, -0.076], pens = (c, p) => SK.acts.brings(c, { of: "pencil" }, LEAD, p, [-0.45, -0.25, 0.86], [-0.55, -0.80, -0.25], [0, 0, 1], [0.35, 0.80, -0.40]);
    // Written on the spot: the paper lies on the table and the pencil runs over it.
    // Writing: the hand on its side, the pencil leaning back to the shoulder. A palm turned further down than this is more than a wrist can do there, and the lead misses the paper.
    const notes = (c, p) => SK.acts.brings(c, { of: "pencil" }, LEAD, p, [0.46, -0.63, 0.63], [-0.87, -0.19, 0.46], [0, 0, 1], [0.50, 0.85, -0.15]);
    const drafts = (c, of, x, z, o = {}) => { put(c, of, x, z, { turn: 1.0, ...o }); const T = toTable(c, x, z), P = i => notes(c, handAt(c, at(c, x + 0.03 * Math.sin(i * 2.1), TOP + (o.high || 0.003) + (i % 2) * 0.007, z + 0.03 * Math.cos(i * 1.3)))); acts.play(c, { looks: true, keys: [[0, { R: P(0), bow: 0.18, gaze: T }], ...Array.from({ length: 13 }, (_, i) => [0.2 + i * 0.2, { R: P(i), bow: 0.18, gaze: T }]), [3.1, { R: P(12), bow: 0.18, gaze: T }], [3.8, { R: null, bow: 0, gaze: G }]], things: [{ of: "pencil", keys: [[0, "R"], [2.95, at(c, x + 0.03, TOP + (o.high || 0.003) + 0.005, z + 0.02, 0.9)]] }] }); return table(c, x, z, o.far || 0.62, o.up); };
    const raises = (c, m = "R") => { const U = h(0.300, 1.700, 0.090, [0.12, 0.99, 0.02], [-0.10, 0.02, 0.99], "flat", 0.9); acts.play(c, { stays: true, looks: true, keys: [[0, { [m]: null, gaze: G }], [0.8, { [m]: U, gaze: G }], [3, { [m]: U, gaze: G }]] }); return face(c, m, 1.7); };
    // The end of the table that we see: a drawer slides out of it.
    const pulls = (c, of) => { fresh("drawerCrypto", "drawerFull", "drawerBitcoin"); const n = put(c, of, 0.262, 0.455, { y: TOP - 0.135, turn: PI / 2 }), out = 0.17; slides.push({ n, t: 0, from: [n.position.x, n.position.z], by: [Math.sin(n.rotation.y) * out, Math.cos(n.rotation.y) * out] }); acts.play(c, { stays: true, looks: true, keys: [[0, { R: null, bow: 0.05, gaze: DOWN }], [0.15, { R: reach(c, 0.44, 0.38, 0.10), bow: 0.10, gaze: toTable(c, 0.40, 0.44) }], [0.4, { R: reach(c, 0.42, 0.40, -0.05), bow: 0.16, gaze: toTable(c, 0.40, 0.44) }], [1.6, { R: reach(c, 0.54, 0.38, -0.05), bow: 0.18, gaze: toTable(c, 0.40, 0.44) }], [2.0, { R: reach(c, 0.52, 0.30, 0.12), bow: 0.10, gaze: toTable(c, 0.40, 0.44) }], [2.7, { R: null, bow: 0, gaze: G }]] }); return close(c, at(c, 0.46, TOP - 0.05, 0.455), 0.80, 0.05, 0.62); }, slides = [], fresh = (...of) => of.forEach(n => acts.gone(n));

    const visitors = () => others ||= SK.marketPeople.create({ world, cast, crowd, bot, folk: crowd.evening, hands: stage().hands, arm: stage().arm, acts, near, at, close, face, table, put, fresh, reach, toTable, h, TOP });
    const LINES = {
      ziada: [
        [/^Ziada holds up a mirror/, () => holds(C.ziada, "bikeMirror", h(0.235, 1.085, 0.330, [-0.95, 0.10, 0.30], [-0.30, 0.00, -0.95], "grip", 1), { size: 1.15 })],
        [/^Ziada picks up a screwdriver/, () => own(C.ziada, true)],
        [/^Ziada puts down her screwdriver/, () => own(C.ziada)],
        [/^Ziada holds up an orange sticker/, () => holds(C.ziada, "sticker", "shows", { from: "apron", size: 1.35 })],
        [/^Ziada opens her book/, () => holds(C.ziada, "owes", "shows", { in: [-0.03, 0.012, -0.03, 0, 0, 0] })],
        [/^Ziada types on her own phone/, () => types(C.ziada, "phoneTeal")],
        [/^A line of letters and numbers appears/, () => holds(C.ziada, "phoneTick", "shows", { from: "reads", size: 1.15 })],
        [/^Ziada changes one word on her phone/, () => holds(C.ziada, "phoneCross", "shows", { from: "reads", size: 1.15 })],
        [/^The tin stands on Ziada's bench/, () => { put(C.ziada, "ziada-tin-shut", 0.225, 0.44, { turn: 1.1 }); return table(C.ziada, 0.2, 0.44, 1.05); }]
      ],
      njeri: [
        [/^Njeri takes a roll of banknotes out/, () => holds(C.njeri, "roll", "shows", { from: "apron", size: 1.3, in: [0, 0.018, 0, 0, 0, 0] })],
        [/^Njeri weighs a bag of tomatoes/, () => { const c = C.njeri; put(c, "bagVeg", 0.21, 0.44, { turn: 1.1 }); const T = toTable(c, 0.21, 0.44), U = reach(c, 0.19, 0.42, 0.30), D = reach(c, 0.19, 0.42, 0.21); acts.play(c, { looks: true, keys: [[0, { R: "apron", gaze: T, bow: 0 }], [0.5, { R: "reads", gaze: DOWN, bow: 0 }], [1.3, { R: U, gaze: T, bow: 0.08 }], [1.7, { R: D, gaze: T, bow: 0.10 }], [1.9, { R: D, gaze: T, bow: 0.10 }], [2.6, { R: null, gaze: G, bow: 0 }]], things: [{ of: "onion", keys: [[0, ""], [0.25, "R"], [1.75, at(c, 0.165, TOP + 0.158, 0.415, 0.4)]] }] }); return table(c, 0.18, 0.44, 0.95); }],
        [/^Njeri does not answer your greeting/, () => fresh("bagVeg", "onion") || carries(C.njeri, "bagVeg", { y: 1.0 })],
        [/^Njeri looks at your face/, () => looks(C.njeri)],
        [/^Njeri stops weighing/, () => looks(C.njeri)]
      ],
      vusi: [
        [/^Vusi takes a folded list out/, () => holds(C.vusi, "slip", "shows", { from: h(0.105, 1.20, 0.20, [-0.55, 0.60, 0.35], [-0.25, 0.10, -0.96]) })],
        [/^Vusi takes the list from you, and he writes/, () => writes(C.vusi, "slip")],
        [/^Vusi opens a big book to put the list away/, () => {
          const c = C.vusi, fall = Array.from({ length: 12 }, (_, i) => { const u = i / 11, y = 1.0 * (1 - u) + 0.012; return [0.9 + u * 1.5, near(c, 0.06 + Math.sin(u * 9) * 0.10 * (1 - u * 0.5), y, 0.36 + u * 0.12, u * 2.6 + Math.sin(u * 9) * 0.5).map((v, q) => q === 5 ? Math.cos(u * 9) * 0.5 * (1 - u) : v)]; }), H = SK.acts.carry("notebook2");
          acts.play(c, { stays: true, looks: true, keys: [[0, { ...H, gaze: DOWN }], [1.1, { ...H, gaze: DOWN }], [2.2, { ...H, gaze: [0, 0.75] }]], things: [{ of: "notebook2", size: 1.15, between: SK.acts.CARRY.notebook2.between, keys: [[0, "LR"]] }, { of: "slipPink", keys: [[0, ""], ...fall], size: 1.15 }] }); return close(c, near(c, 0, 0.78, 0.34), 1.9, 0.30, 0.95); }],
        [/^Vusi tips the coffee pot/, () => {
          const c = C.vusi, pot = { of: "potCoffee", size: 0.9 }, CUP = [0.045, 1.060, 0.385], L = SK.acts.brings(c, { of: "cup" }, [0, 0, 0], CUP, [-0.35, 0.05, 0.93], [-0.90, 0.35, -0.30], [0, 1, 0], [0, 1, 0]), P = (dip, up) => SK.acts.brings(c, pot, [0, 0.145, -0.112], [-CUP[0] + 0.012, CUP[1] + up, CUP[2]], [-0.05, 0, 1], [-Math.cos(dip), -Math.sin(dip), 0.05], [0, 0, -1], [-Math.cos(dip), -Math.sin(dip), 0.05]), A = { L, R: P(0.15, 0.110), gaze: DOWN }, B = { L, R: P(0.80, 0.062), gaze: DOWN };
          acts.play(c, { stays: true, looks: true, keys: [[0, A], [1.0, B], [2.6, B], [3.3, { ...A, gaze: G }]], things: [{ of: "cup", keys: [[0, "L"]] }, { ...pot, keys: [[0, "R"]] }] }); return face(c, "L", 1.0);
        }]
      ],
      adjoa: [
        [/^Adjoa turns her back to the benches and takes the lid off/, () => carries(C.adjoa, "maizeTin", { y: 1.02, up: 0.60 })],
        [/^Adjoa takes the sticker from Chisomo/, () => holds(C.adjoa, "sticker", "shows", { size: 1.35 })],
        [/^Then she pours the cold soup back into the pot|^Adjoa puts a bowl of hot soup into your hands/, () => carries(C.adjoa, "fufu", { y: 1.02 })],
        [/^The blue tin stands on the bench beside her/, () => counts(C.adjoa)],
        [/^Adjoa holds the phone to her ear/, () => { const c = C.adjoa, E = h(0.150, 1.430, 0.125, [-0.10, 0.45, -0.89], [-0.98, -0.10, 0.05], "piece", 1.0); acts.play(c, { stays: true, calls: true, looks: true, keys: [[0, { L: "reads", R: null, gaze: DOWN }], [0.8, { L: E, R: h(-0.110, 1.290, 0.230, [-0.80, 0.55, -0.20], [0.10, 0.10, -0.98], "ease", 1.0), gaze: [0.10, 0.10] }], [3, { gaze: [0.05, 0.02] }]], things: [{ of: "phonePink", keys: [[0, "L"]] }] }); return face(c, "L", 1.2); }],
        [/^Adjoa puts the phone in her apron/, () => { const c = C.adjoa; acts.play(c, { looks: true, keys: [[0, { L: "reads", gaze: DOWN }], [0.7, { L: "apron", gaze: DOWN }], [1.0, { L: "apron", gaze: DOWN }], [1.7, { L: null, gaze: G }]], things: [{ of: "phonePink", keys: [[0, "L"], [0.85, ""]] }] }); return null; }],
        [/^Adjoa is pouring dry maize into her blue tin/, () => carries(C.adjoa, "blueTin", { y: 1.02, up: 0.45 })]
      ],
      sunday: [
        [/^Under the bench you find a comb/, () => { const c = C.sunday; for (const [of, x, z, t] of [["comb", -0.10, 0.40, 0.7], ["button", 0.06, 0.36, 0], ["wrappers", 0.10, 0.52, 0.3], ["wrappers", -0.14, 0.58, 2.2]]) acts.lay(of, at(c, x, 0.006, z, t), 1.35); return close(c, at(c, 0.02, 0.05, 0.46), 0.95, 0.15, 0.50); }],
        [/^The bowl is empty/, () => { put(C.sunday, "bowl", 0.215, 0.44, { y: TOP + 0.036 }); return table(C.sunday, 0.2, 0.44, 0.75); }],
        [/^Sunday turns the mirror on its hinge/, () => mirror(false)], [/^Sunday swings the mirror right round/, () => mirror(false, true)], [/^The mirror is turned with its back to the room/, () => mirror(true, true)]
      ],
      graca: [
        [/^Graça writes each number in a thick notebook/, () => { put(C.graca, "envelope", -0.215, 0.42, { turn: 1.5, size: 0.9 }); return drafts(C.graca, "notebook2", -0.04, 0.42, { turn: 1.15, size: 0.85, far: 0.72, up: 0.80, high: 0.015 }); }],
        [/^Graça opens the drawer under her sewing/, () => holds(C.graca, "envelope", "shows", { size: 1.2 })],
        [/^Graça takes out the pin and opens the page/, () => holds(C.graca, "pageCloth", "shows", { from: "reads", in: [-0.03, 0.012, -0.03, 0, 0, 0] })],
        [/^You make a bill for seven thousand/, () => holds(C.graca, "phoneTick", "shows", { size: 1.15 })],
        [/^Chisomo holds out the roll of stickers/, () => lays(C.graca, "sticker", { from: "reads", x: -0.05, z: 0.42, size: 1.1, turn: 1.15, far: 0.85, high: 0.80 })],
        [/^Graça's notebook is open on the table/, () => { put(C.graca, "pageCloth", -0.04, 0.42, { turn: 1.15, size: 0.85 }); return table(C.graca, -0.02, 0.42, 0.75, 0.80); }]
      ],
      mulenga: [
        [/^Mulenga holds out a pencil to you/, () => holds(C.mulenga, "pencil", "gives", { size: 1.25, in: [0, 0.008, 0, 0, 1.2, 0] })],
        [/^Mulenga pulls a small drawer half out/, () => pulls(C.mulenga, "drawerCrypto")],
        [/^Mulenga takes a broken laptop down/, () => pulls(C.mulenga, "drawerBitcoin")],
        [/^Mulenga hands you a bicycle lock/, () => holds(C.mulenga, "bike-lock", "gives", { in: [0.01, 0.004, 0.02, 0, 0, 0] })],
        [/^The lock falls open in your hands/, () => { put(C.mulenga, "lockOpen", 0.235, 0.50, { turn: 0.6 }); return table(C.mulenga, 0.2, 0.46, 0.75); }],
        [/^Mulenga waits for you to add an excuse/, () => looks(C.mulenga)],
        [/^Mulenga puts down his screwdriver/, () => { const c = C.mulenga; lays(c, "driverBlue", { x: -0.03, z: 0.47, up: 0.014, turn: 4.93, down: 0.005, far: 0 }); return face(c, "R", 1.45); }],
        [/^Mulenga opens the drawer marked CRYPTO/, () => { const s = pulls(C.mulenga, "drawerFull"); return { ...s, eye: [s.eye[0], s.eye[1] + 0.12, s.eye[2]] }; }],
        [/^Mulenga turns over a receipt and draws/, () => drafts(C.mulenga, "plan", -0.035, 0.40, { turn: 1.15 })],
        [/^A tape player lies open on Mulenga's bench/, () => { put(C.mulenga, "player", 0.225, 0.44, { turn: 1.25 }); return table(C.mulenga, 0.2, 0.44, 0.65); }],
        [/^Mulenga points at a tray of phones/, () => carries(C.mulenga, "phones", { up: 0.60, far: 0.95, see: 0.08 })],
        [/^Mulenga draws thirty small boxes/, () => drafts(C.mulenga, "net", -0.035, 0.40, { turn: 1.15, far: 0.52 })]
      ],
      speciose: [
        [/^Spéciose writes one word in her account book/, () => holds(C.speciose, "nothing", "shows", { from: "reads", in: [-0.03, 0.012, -0.03, 0, 0, 0] })],
        [/^You sort beans into two bowls/, () => { bowls(); return table(C.speciose, 0.18, 0.44, 0.72); }],
        [/^Spéciose puts the stone in her pocket anyway/, () => { const c = C.speciose; acts.play(c, { looks: true, keys: [[0, { L: "reads", gaze: DOWN }], [0.6, { L: "reads", gaze: DOWN }], [1.4, { L: "pocket", gaze: G }], [1.7, { L: "pocket", gaze: G }], [2.4, { L: null, gaze: G }]], things: [{ of: "stone", size: 1.5, keys: [[0, "L"], [1.5, ""]] }] }); return face(c, "L", 1.05); }],
        [/^You find nine bad beans/, () => { bowls(); return takes("bean", 0.205, 0.37, 0.205, 0.545); }],
        [/^Spéciose drops a good bean into the bowl of bad beans/, () => { bowls(true); return takes("bean", 0.205, 0.37, 0.205, 0.545); }],
        [/^You show Spéciose how to make a wallet/, () => writes(C.speciose, "slip")],
        [/^Spéciose folds the paper in four/, () => holds(C.speciose, "quarter", "shows", { from: "reads", size: 1.25 })],
        // Three keys on her open hand; the other one lays them out.
        [/^Spéciose pushes the cups aside/, () => {
          const c = C.speciose, K = c.headY / 1.52, q = { of: "key", size: 1.6 }, L = h(0.110, 1.040, 0.300, [-0.35, 0.05, 0.94], [-0.05, 1.00, 0.00], "flat", 1.0), SPOT = [[0.215, 0.36], [0.225, 0.45], [0.210, 0.54]], lie = i => [0.020 * (i - 1), 0.0155, -0.005, 0, 0.35 * (i - 1), 0], hold = (p, f) => SK.acts.brings(c, q, [0, 0, 0], p, f, [-0.25, -0.95, -0.15]), from = i => hold([-0.075 + 0.020 * (i - 1), 1.040 * K + 0.050, 0.385], [-0.45, -0.25, 0.85]), to = ([x, z]) => { const p = handAt(c, at(c, x, TOP + 0.040, z)), l = Math.hypot(p[0], p[2]); return hold(p, [p[0] / l * 0.95, -0.25, p[2] / l * 0.95]); };
          acts.play(c, { looks: true, keys: [[0, { L, R: from(0), bow: 0, gaze: DOWN }], ...SPOT.flatMap((p, i) => [[0.35 + i, { L, R: from(i), bow: 0.02, gaze: DOWN }], [0.50 + i, { L, R: from(i), bow: 0.02, gaze: DOWN }], [0.95 + i, { L, R: to(p), bow: 0.13, gaze: toTable(c, ...p) }], [1.08 + i, { L, R: to(p), bow: 0.13, gaze: toTable(c, ...p) }]]), [3.9, { L: null, R: null, bow: 0, gaze: G }]], things: SPOT.map(([x, z], i) => ({ ...q, lies: lie(i), keys: [[0, "L"], [0.45 + i, "R"], [1.03 + i, at(c, x, TOP + 0.007, z, 1.2 + 0.3 * (i - 1))]] })) });
          return table(c, 0.17, 0.44, 0.75);
        }],
        [/^Spéciose opens the wallet again without your help/, () => { const c = C.speciose, B = h(0.090, 0.980, -0.170, [-0.92, -0.10, -0.10], [0.05, 0.10, -0.99], "grip", 1); acts.play(c, { stays: true, looks: true, keys: [[0, { R: "gives", L: null, gaze: DOWN }], [0.5, { R: "gives", L: null, gaze: G }], [0.95, { R: h(0.330, 0.960, 0.030, [0.10, -0.95, 0.10], [-0.95, 0, -0.10], "grip", 1), L: "pocket", gaze: G }], [1.4, { R: B, L: "pocket", gaze: G }], [2.0, { R: B, L: "reads", gaze: DOWN }]], things: [{ of: "key", size: 1.6, keys: [[0, "R"]] }, { of: "phoneYellow", keys: [[0, ""], [1.3, "L"]] }] }); return face(c, "R", 1.5); }],
        [/^Two hands go up/, () => raises(C.speciose)],
        [/^Spéciose makes two cups of coffee/, () => { const c = C.speciose; put(c, "cup", 0.215, 0.37, { y: TOP + 0.037, turn: 0.6 }); const T = toTable(c, 0.215, 0.52), P = (up, back = 0) => { const p = handAt(c, at(c, 0.215 - back, TOP + 0.037 + up, 0.52)), l = Math.hypot(p[0], p[2]); return SK.acts.brings(c, { of: "cup" }, [0, 0, 0], p, [p[0] / l * 0.95 - 0.25, -0.15, p[2] / l * 0.95], [-0.80, 0.25, -0.30], [0, 1, 0], [0, 1, 0]); };
          acts.play(c, { looks: true, keys: [[0, { R: P(0.14, 0.10), gaze: DOWN, bow: 0 }], [0.5, { R: P(0.14, 0.10), gaze: T, bow: 0.04 }], [1.2, { R: P(0.004), gaze: T, bow: 0.14 }], [1.5, { R: P(0.004), gaze: T, bow: 0.14 }], [2.3, { R: null, gaze: G, bow: 0 }]], things: [{ of: "cup", keys: [[0, "R"], [1.5, at(c, 0.215, TOP + 0.037, 0.52)]] }] }); return table(c, 0.215, 0.52, 0.85); }]
      ],
      kito: [
        [/^Kito opens his hand/, () => holds(C.kito, "seeds", "gives", { from: h(0.10, 1.24, 0.17, [-0.62, 0.55, 0.40], [-0.20, 0.05, -0.97]), size: 1.2, in: [0, 0.004, 0] })]
      ],
      chiso: [
        [/^Chisomo looks down at one of his phones/, () => holds(C.chiso, "phoneBlue", "reads")],
        [/^Chisomo opens the smallest of his phone cases\. Inside/, () => casing(1)], [/^Chisomo opens the smallest of his phone cases\. Beside/, () => casing(2)],
        [/^Chisomo puts his hand over the smallest/, () => { const s = casing(1), S = acts.does(C.chiso); S.keys.push([1.2, { R: null }], [1.8, { R: h(-0.075, 1.115, 0.450, [-0.62, 0.05, 0.78], [-0.05, -0.99, 0.05], "flat", 0.9) }]); S.keys.sort((a, b) => a[0] - b[0]); return s; }]
      ]
    };
    const bowls = mixed => { const c = C.speciose; for (const n of ["beansGood", "beansBad", "beansMixed"]) acts.gone(n); put(c, "beansGood", 0.215, 0.37, { size: 0.8 }); put(c, mixed ? "beansMixed" : "beansBad", 0.215, 0.545, { size: 0.95 }); };
    const takes = (of, x, z, X, Z) => { const c = C.speciose, q = { of, size: 1.2 }, P = (x, z, up) => { const p = handAt(c, at(c, x, TOP + up, z)), l = Math.hypot(p[0], p[2]); return SK.acts.brings(c, q, [0, 0, 0], p, [p[0] / l * 0.9 - 0.15, -0.35, p[2] / l * 0.9], [-0.25, -0.95, -0.15]); }, A = { R: P(x, z, 0.035), bow: 0.14, gaze: toTable(c, x, z) }, B = { R: P(X, Z, 0.045), bow: 0.14, gaze: G }; acts.play(c, { looks: true, keys: [[0, { R: null, bow: 0 }], [0.6, A], [0.8, A], [1.3, { R: P((x + X) / 2, (z + Z) / 2, 0.11), bow: 0.12, gaze: G }], [1.8, B], [2.0, B], [2.7, { R: null, bow: 0, gaze: G }]], things: [{ ...q, keys: [[0, ""], [0.75, "R"], [1.9, at(c, X, TOP + 0.034, Z)], [2.1, ""]] }] }); return table(c, 0.18, 0.44, 0.78); };
    const mirror = (all, back) => { const c = C.sunday, n = put(c, all ? "mirrorAll" : "mirrorOne", 0.10, 0.56, { turn: 0 }); acts.gone("mirror"); n.of = "mirror"; const to = (c.home.yaw || 0) + (back ? 0.12 : PI + 0.75); n.rotation.y = all ? to : to + (back ? -1.3 : 1.2); if (!all) slides.push({ n, t: 0, turn: [n.rotation.y, to] }); return close(c, at(c, 0.10, TOP + 0.32, 0.56), 0.80, 0.16, 0.22); };
    const casing = n => { const c = C.chiso; acts.play(c, { stays: true, looks: true, keys: [[0, { L: "low", gaze: DOWN }], [0.8, { L: "gives", gaze: DOWN }], [2.2, { L: "gives", gaze: G }]], things: [{ of: "phoneCase", in: [0, 0.004, 0, 0, PI, 0], keys: [[0, "L"]] }, ...Array.from({ length: n }, (_, i) => ({ of: "stamp", size: 1.25, in: [n === 1 ? 0 : (i - 0.5) * 0.036, 0.018, 0.01, 0, 0.12 * (i - 0.4), 0], keys: [[0, "L"]] }))] }); return close(c, near(c, 0.10, 0.95, 0.46), 0.70, 0.20, 0.42); };
    // Banknotes from one hand into the other, one by one, and then once more.
    const counts = c => { const L = h(0.075, 1.075, 0.330, [-0.45, 0.15, 0.88], [-0.10, 0.97, -0.20], "flat", 1.0), a = h(0.012, 1.205, 0.380, [-0.55, -0.25, 0.80], [-0.35, -0.90, -0.25], "pinch", 1.0), b = h(0.100, 1.215, 0.346, [-0.35, 0.05, 0.93], [-0.55, -0.80, -0.20], "pinch", 1.0), keys = [[0, { L, R: a, gaze: DOWN }]], one = [[0, "R"]]; for (let i = 0; i < 9; i++) { keys.push([0.35 + i * 0.5, { R: b }], [0.6 + i * 0.5, { R: a }]); one.push([0.33 + i * 0.5, "R"]); } keys.push([5.2, { R: null, gaze: G }]); one.push([4.36, "L"]); /* the last one stays with the others */ acts.play(c, { stays: true, looks: true, keys, things: [{ of: "note", in: [0, 0.004, 0], keys: [[0, "L"]] }, { of: "note", in: [0.010, 0.007, 0.006, 0, 0.2, 0], keys: [[0, "L"]] }, { of: "note", in: [-0.008, 0.010, -0.004, 0, -0.15, 0], keys: [[0, "L"]] }, { of: "note", keys: one }] }); return face(c, "L", 1.0); };
    // Both hands at a phone, a thumb going.
    const types = (c, of) => void acts.play(c, { stays: true, looks: true, keys: [[0, { L: "pocket", R: null, gaze: DOWN }], [0.3, { L: "pocket", R: null }], [1.0, { L: "reads", R: h(0.045, 1.180, 0.345, [-0.30, 0.55, 0.78], [-0.45, -0.30, -0.84], "point", 1.0) }], ...Array.from({ length: 9 }, (_, i) => [1.25 + i * 0.22, { R: h(0.040 - (i * 7 % 5) * 0.006, 1.170 + (i % 2 ? 0.012 : -0.006), 0.350 - (i % 2 ? 0.012 : 0), [-0.30, 0.55, 0.78], [-0.45, -0.30, -0.84], "point", 1.0) }]), [3.4, { R: null }], [3.5, { L: "shows", gaze: DOWN }], [4.1, { L: "shows", gaze: G }]], things: [{ of, size: 1.15, keys: [[0, ""], [0.42, "L"]] }] });
    // Pencil in the right hand, the paper in the left one or on the table.
    const writes = (c, of) => { const K = c.headY / 1.52, lies = c === C.vusi ? [0.005, 0.0170, 0, 0.1, 0, 0] : [0, 0.0075, -0.010, 0.1, 0, 0], P = (i, up) => pens(c, [-0.056 + i * 0.008, 1.046 * K + 0.036 + lies[1] + up, 0.375]), L = h(0.095, 1.045, 0.310, [-0.45, 0.15, 0.88], [-0.10, 0.97, -0.20], "flat", 1.0); acts.play(c, { stays: true, looks: true, keys: [[0, { L: "gives", R: "pocket", gaze: DOWN }], [0.6, { L, R: "pocket" }], ...Array.from({ length: 12 }, (_, i) => [1.1 + i * 0.2, { R: P(i % 6 - 2, (i % 2) * 0.007) }]), [3.5, { R: P(1, 0.02), gaze: DOWN }], [4.1, { R: "pocket" }], [4.3, { R: "pocket", gaze: G }], [4.9, { R: null }]], things: [{ of, in: lies, keys: [[0, "L"]] }, { of: "pencil", keys: [[0, ""], [0.55, "R"], [4.15, ""]] }] }); return face(c); };
    const looks = c => acts.play(c, { looks: true, long: 2.6, keys: [[0, { gaze: DOWN }], [0.7, { gaze: DOWN }], [1.2, { gaze: [0, -0.02] }], [2.6, { gaze: [0, -0.02] }]] });

    return {
      acts, LINES, table, top: id => { const c = cast[id], p = at(c, 0, TOP, 0.44), e = [p[0] + 0.02, p[1] + 1.5, p[2]]; return { eye: e, look: p, tall: { eye: e, look: p } }; },
      // A line of the story while PoWBoT talks to `id`.
      tell(id, text) {
        who = id; if (text === "TOP") return this.top(id); const V = visitors(), row = (LINES[id] || []).find(([w]) => w.test(text)) || (V.LINES[id] || []).find(([w]) => w.test(text)); V.next(true); acts.each(c => V.keeps(c) || acts.away(c)); if (!row) return null; last = text; const s = row[1](text); return s?.eye ? s : null;
      },
      // Somebody speaks. Whoever holds something up goes on doing so while they talk about it, and puts it away when PoWBoT has answered.
      parks: on => { if (on || others) visitors().parks(on); }, bench: () => visitors().bench(),
      speaks(id, text) { if (!cast[id]) return null; if (id === who && acts.does(cast[id])?.calls) return null; /* a telephone stays at the ear until the story puts it away */ const V = visitors(), job = id === who || !who ? (V.SAYS[id] || []).find(([w]) => w.test(text)) : null; if (job) { V.next(true); acts.each(c => V.keeps(c) || acts.away(c)); last = text; who = id; const s = job[1](text); if (s?.eye) return s; } else if (V.job) { last = ""; V.next(); acts.each(c => V.keeps(c) || acts.away(c)); return V.says(id); } const s = V.says(id); if (last && id === who) last = ""; else if (!s) { V.next(); acts.each(c => V.keeps(c) || acts.away(c)); } return s; },
      // True when something was about that is gone now: then the picture must change at once.
      over() { who = last = ""; const was = acts.busy || acts.lying || lent.length || (others ? others.here : 0); others?.over(); acts.clear(); for (const l of lent) l.a.lent = false; lent.length = slides.length = 0; return !!was; },
      // PoWBoT himself turns, wobbles or lies down: called once his place and the way he faces are set.
      bends(b, dt) { b.rotation.x = b.rotation.z = 0; others?.bends(b, dt); },
      update(dt) {
        others?.update(dt); acts.update(dt);
        for (const s of slides) { if (s.t >= 1.6) continue; s.t += dt; const u = smooth(s.turn ? 0.2 : 0.4, 1.5, s.t); if (s.turn) s.n.rotation.y = s.turn[0] + (s.turn[1] - s.turn[0]) * u; else { s.n.position.x = s.from[0] + s.by[0] * u; s.n.position.z = s.from[1] + s.by[1] * u; } }
      }
    };
  };
  SK.marketActs = { create };
})();
