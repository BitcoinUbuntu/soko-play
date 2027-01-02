// Whoever comes by while PoWBoT talks to a trader, where the story says so: Chisomo with a parcel, Adjoa's grandson Kofi, Consolate, Baba
// Tunde in the barber's chair, the bread man and the goat that walks off with his loaf. They are there at a cut and gone at the next one.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth } = SK.math, PI = Math.PI;
  const FOLK = [
    [0, 44, { fem: false, kid: true, face: 4, wear: "crop", cloth: "#f2b62e", print: 0, comes: "kofi" }],
    [1, 44, { fem: true, face: 1, wear: "wrap", cloth: "#2f7a9a", print: 3, comes: "consolate" }],
    [2, 44, { fem: false, kid: true, face: 3, wear: "crop", cloth: "#e0453a", print: 0, comes: "boy" }],
    ...SK.marketAlso.FOLK
  ].map(([x, z, o]) => ({ x, z, yaw: 0, act: "watch", out: true, ...o }));

  const create = ({ world, cast, crowd, bot, folk, hands, arm, acts, near, at, close, face, table, put, fresh, reach, toTable, h, TOP }) => {
    const root = crowd.root, who = n => folk.find(p => p.comes === n), kofi = who("kofi"), consolate = who("consolate"), boy = who("boy"), bread = hands.bread, bike = hands.bike, baba = folk.find(p => p.act === "watch" && Math.hypot(p.from[0] - 4.1, p.from[1] + 26.9) < 0.01);
    const goat = SK.eveningGoat.create({ root, shape: SK.ours.shape, dress: g => SK.marketProps.merge([SK.marketProps.place(g, 0, 0, 0, 0, 1, { glow: 0.2 })]), bed: [0, 60, 0] });
    const k = { t: 0, does: "", moved: new Map(), out: [], hung: [], falls: [], ticks: null }, look = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
    // In somebody's hand: `at` as in js/evening-morning.js, from the elbow down.
    const hang = (p, side, of, x, y, z, a = 0, b = 0, c = 0, size = 1) => { const n = node({ geometry: acts.shape(of), position: vec(x, y, z), rotation: vec(a, b, c), scale: vec(size, size, size) }); add(p.arm[side].fore, n); k.hung.push([p.arm[side].fore, n]); return n; };
    const drops = () => { for (const [f, n] of k.hung) { const i = f.children.indexOf(n); if (i >= 0) f.children.splice(i, 1); } k.hung.length = 0; };
    const comes = (p, c, x, z, tx, tz) => { const [wx, , wz] = near(c, x, 0, z), [lx, , lz] = near(c, tx, 0, tz); crowd.place(p, wx, wz, look(wx, wz, lx, lz), true); p.always = p.shown = true; p.act = "watch"; p.trek = null; p.hands = null; p.raise = 0; p.posed = true; p.eyes = [lx, lz]; crowd.hide(p, false); if (!k.out.includes(p)) k.out.push(p); };
    const leaves = p => { p.posed = false; p.always = p.shown = false; p.trek = null; p.hands = null; p.raise = 0; p.stoop = 0; p.eyes = null; crowd.hide(p, !!p.comes || p.sings); if (p.act === "sit" && p.comes === undefined) p.act = "watch"; crowd.place(p, ...p.from, true); };
    const puts = (c, x, z, yaw) => { const n = c.node, p = n.position; if (!k.moved.has(c)) k.moved.set(c, [p.x, p.y, p.z, n.rotation.y, c.led]); c.led = true; c.setWalk(0); p.x = x; p.z = z; p.y = world.groundAt(x, z); n.rotation.y = yaw; c.settle?.(); };
    // Chisomo beside the table, with both hands full.
    const errand = (c, more, size = 1) => {
      const kid = cast.chiso, [x, , z] = near(c, 1.02, 0, 0.95), [tx, , tz] = near(c, -0.1, 0, 0.75); puts(kid, x, z, look(x, z, tx, tz)); acts.stop(kid);
      const H = SK.acts.carry("parcel"); acts.play(kid, { stays: true, looks: true, keys: [[0, { ...H, gaze: [0, 0.05] }], [1.6, { ...H, gaze: [0.1, -0.05] }]], things: [{ of: "parcel", size: 1.15, between: SK.acts.CARRY.parcel.between, keys: [[0, "LR"]] }, { of: more, size, between: [0, more === "bow" ? 0.138 : 0.135, 0.010], keys: [[0, "LR"]] }] });
      return { ...close(c, near(c, 0.42, 1.10, 0.60), 1.85, 0.02, 0.42), key: near(c, 0.7, 2.0, 1.9).slice(0, 3) };
    };
    const falls = (n, to, secs, bounce = 0.06, turns = 0) => k.falls.push({ n, t: 0, from: [n.position.x, n.position.y, n.position.z], to, secs, bounce, turns, yaw: n.rotation.y, a: n.rotation.x });

    const LINES = {
      ziada: [
        [/^Your right arm goes up and waves\. It knocks a cup/, () => { const c = cast.ziada, n = put(c, "cup", 0.245, 0.52, { y: TOP + 0.037, turn: 0.4 }); arm.set("waves"); k.arm = true; const to = near(c, 0.35, 0.037, 0.95); k.after = [1.15, () => falls(n, to, 0.50, 0.07, 2.2)]; return close(c, near(c, -0.25, 0.80, 0.55), 1.75, 0.30, 0.55); }],
        [/^A man on a bicycle stops at the bench/, () => {
          const c = cast.ziada; const [mx, , mz] = near(c, 1.30, 0, 0.60); hands.stands(mx, mz, look(mx, mz, c.home.x, c.home.z) + 0.25); bread.always = bread.shown = true; crowd.hide(bread, false); bread.eyes = [c.home.x, c.home.z]; k.does = "bread"; k.t = 0; if (!k.out.includes(bread)) k.out.push(bread);
          k.loaf = hang(bread, 0, "loaf", 0.020, -0.352, 0.02, 0.1, 0, 0); const s = bread.size; bread.hands = [[0.115 / s, 1.03 / s, 0.36 / s, 0.75, -0.75, -0.45], null];
          acts.play(c, { stays: true, looks: true, keys: [[0, { L: "shows", gaze: [0.35, 0.05] }], [2.4, { L: "shows", gaze: [0.35, 0.05] }], [3.1, { L: "pocket", gaze: [0, 0.4] }], [3.5, { L: "pocket", gaze: [0, 0.4] }], [4.3, { L: [[0.230, 1.060, 0.420], [0.35, 0.10, 0.93], [0, 0.99, -0.05], "flat", 0.9], gaze: [0.35, 0.25] }]], things: [{ of: "phoneTeal", size: 1.15, keys: [[0, "L"], [3.3, ""]] }, { of: "coins", size: 1.3, in: [0, 0.006, 0], keys: [[0, ""], [3.4, "L"]] }] });
          return HIM(c);
        }],
        [/^Then the man sees that your eyes are open/, () => { if (k.does !== "bread") LINES.ziada[1][1](); const c = cast.ziada, b = bot.node.position; bread.eyes = [b.x, b.z]; k.does = "drops"; k.t = 0; const W = k.loaf?.visible && k.loaf.world; if (k.loaf) k.loaf.visible = false; bread.hands = null; const p = W ? [W[12], W[13], W[14]] : near(c, 0.98, 0.98, 0.62) /* out of his hand */, n = acts.lay("loaf", [...p.slice(0, 3), 0, c.home.yaw + 0.6]); falls(n, near(c, 0.30, 0.05, 1.15), 0.48, 0.05, 0.5); return HIM(c); }],
        [/^The bread man rides faster/, () => {
          const way = [[-6.6, 31.6], [-3.4, 27.0], [-0.6, 20.0], [0.4, 10.0]]; crowd.place(bread, ...way[0], look(...way[0], ...way[1]), true); bread.always = bread.shown = bread.posed = true; bread.hands = null; bread.eyes = null; crowd.hide(bread, false); hands.rode = true; bike.visible = false; crowd.rides(bread, k.rack ||= hands.rack(), true); bread.act = "ride"; bread.speed = 2.6;
          bread.trek = { to: [...way[3], PI], by: way.slice(1, 3), wait: 0, turn: 0, room: 3.2 }; k.does = "rides"; k.t = 0; if (!k.out.includes(bread)) k.out.push(bread);
          return { eye: [-10.9, 1.75, 34.2], look: [-5.2, 0.95, 28.8], tall: { eye: [-11.0, 1.8, 34.6], look: [-5.4, 0.85, 29.0] }, at: [-6, 28], key: [-8.5, 2.6, 32.0] };
        }],
        [/^"You should have left that thing in its box/, () => {
          const c = cast.ziada; drops(); fresh("loaf"); if (k.out.includes(bread)) { k.out.splice(k.out.indexOf(bread), 1); bread.always = bread.shown = false; hands.home(); crowd.hide(bread, false); } k.does = "";
          const P = (x, z) => { const q = near(c, x, 0, z); return [q[0], q[2]]; }, a = P(0.70, 1.15), b = P(1.7, 1.55), d = P(4.6, 2.6), e = P(9.0, 3.4); goat.comes([...a, look(...a, ...b)], [b, d, e]); goat.S.up = -0.1; goat.looks(-0.1, 0);
          if (!k.bite) { k.bite = node({ geometry: acts.shape("loaf"), position: vec(0, -0.245, -0.075), rotation: vec(0, PI / 2, 0.1), scale: vec(0.9, 0.9, 0.9) }); add(goat.part.Head, k.bite); } k.bite.visible = true;
          return { eye: near(c, 1.0, 0.95, 3.6).slice(0, 3), look: near(c, 1.75, 0.52, 1.5).slice(0, 3), tall: { eye: near(c, 1.0, 1.05, 4.6).slice(0, 3), look: near(c, 1.75, 0.42, 1.5).slice(0, 3) }, at: P(1.6, 1.5), key: near(c, 1.4, 2.0, 2.6).slice(0, 3) };
        }],
        [/^There are two tins under the bench/, () => { const c = cast.ziada; acts.lay("redTin", at(c, -0.12, 0, 0.44, 0.4)); acts.lay("ziada-tin-shut", at(c, 0.13, 0.002, 0.46, 1.0)); return close(c, at(c, 0.02, 0.16, 0.45), 1.15, 0.05, 0.42); }],
        [/^The red tin holds a spanner/, () => { const c = cast.ziada; put(c, "redTinOpen", 0.225, 0.44, { turn: 1.2 }); return close(c, at(c, 0.21, TOP + 0.08, 0.44), 0.52, 0.10, 0.62); }],
        [/^Under the pump, Ziada is hammering\. You untie|^In the tin lie a small tape player|^In the tin lie a tape player/, () => tin("ziada-tin-open")],
        [/^You tie the wire round the tin again/, () => tin("ziada-tin-shut")],
        [/^The screw turns three times|^You put the tape player back in the tin|^Women are singing\. It is the tune|^Then a bright voice says/, () => tin("ziada-tin-open")],
        [/^Your right arm goes up and waves\.$/, () => { tin("ziada-tin-open"); arm.set("waves"); k.arm = true; return bots(); }],
        [/^Your right arm is still waving/, () => { tin("ziada-tin-open"); arm.set("held"); k.arm = true; return bots(); }],
        [/^Ziada comes out from under the pump/, () => { more.comesOut(); const c = cast.ziada, [x, z, yaw] = [-12.57, 31.93, 1.35]; puts(c, x + 0.05, z + 0.01, yaw); c.ground(true); k.sits = c; return { eye: near(c, 1.7, 1.35, 2.2).slice(0, 3), look: [x, 0.85, z], tall: { eye: near(c, 1.8, 1.5, 3.0).slice(0, 3), look: [x, 0.75, z] }, at: [x, z], key: near(c, 1.2, 2.2, 1.6).slice(0, 3) }; }],
        [/^Ziada takes a tin from under the bench/, () => { up(); const c = cast.ziada, H = SK.acts.carry("ziada-tin-shut"); fresh("ziada-tin-shut", "ziada-tin-open"); acts.play(c, { stays: true, looks: true, keys: [[0, { ...H, gaze: [0, 0.42], bow: 0.05 }], [1.4, { ...H, gaze: [0, 0.12], bow: 0 }]], things: [{ of: "ziada-tin-shut", between: SK.acts.CARRY["ziada-tin-shut"].between, keys: [[0, "LR"]] }] }); return close(c, near(c, 0, 1.16, 0.42), 1.15, 0.25, 0.45); }],
        [/^Ziada presses a button on the tape player/, () => { up(); const c = cast.ziada, s = tin("ziada-tin-open"), P = v => reach(c, 0.19, 0.43, v), T = toTable(c, 0.2, 0.44), Q = v => { const r = P(v); return [r[0], r[1], r[2], "point", 0.9]; }; acts.play(c, { looks: true, keys: [[0, { R: Q(0.28), gaze: T, bow: 0.05 }], [0.6, { R: Q(0.15), gaze: T, bow: 0.12 }], [0.9, { R: Q(0.15), gaze: T, bow: 0.12 }], [1.3, { R: Q(0.24), gaze: T, bow: 0.05 }], [2.2, { R: null, gaze: [0, 0.05], bow: 0 }]] }); return s; }],
        [/^A queue of things to mend stands/, () => {
          up();
          const c = cast.ziada; for (const [of, x, z, t, s] of [["fan", 0.95, 0.95, 0.4], ["radio-cassette", 1.45, 1.15, -0.2], ["radio-portable", 1.98, 1.30, 0.5]]) { const q = near(c, x, 0, z, t); acts.lay(of, [q[0], world.groundAt(q[0], q[2]), q[2], 0, q[4], 0], s || 1); }
          comes(boy, c, 2.45, 1.50, 0, 0.3); const s = boy.size; boy.hands = [[0.080 / s, 0.83 / s, 0.28 / s, 0.6, -0.5, -0.8], [-0.080 / s, 0.83 / s, 0.28 / s, 0.6, -0.5, -0.8]]; hang(boy, 1, "shoe", 0.050, -0.330, 0.050, -1.15, 0.3, 0);
          return { eye: near(c, 0.7, 1.75, 4.3).slice(0, 3), look: near(c, 1.15, 0.80, 0.7).slice(0, 3), tall: { eye: near(c, 1.0, 1.9, 6.4).slice(0, 3), look: near(c, 1.25, 0.70, 0.7).slice(0, 3) }, at: near(c, 1.3, 0, 1).filter((v, i) => i === 0 || i === 2), key: near(c, 1.4, 2.3, 2.6).slice(0, 3) };
        }]
      ],
      njeri: [[/^Chisomo brings the sticker, and a parcel/, () => errand(cast.njeri, "bow", 1)]],
      sunday: [
        [/^Chisomo brings the sticker, and a parcel/, () => errand(cast.sunday, "polish", 1.2)],
        [/^Baba Tunde leans towards you/, () => {
          const c = cast.sunday, [x, , z] = near(c, CHAIR[0], 0, CHAIR[2]), [lx, , lz] = near(c, -1.3, 0, -2.6); baba.trek = null; crowd.place(baba, x, z, c.home.yaw + PI * 205 / 180, true); baba.node.position.y = CHAIR[1]; baba.act = "sit"; baba.always = baba.shown = baba.posed = true; crowd.hide(baba, false); baba.seat = CHAIR[3]; baba.step = 0.24; baba.does = { t: 1e9, way: "legs" }; baba.eyes = [lx, lz]; if (!k.out.includes(baba)) k.out.push(baba); k.does = "leans"; k.t = 0;
          return { eye: near(c, CHAIR[0] - 1.42, 1.55, CHAIR[2] + 0.55).slice(0, 3), look: near(c, CHAIR[0], 1.18, CHAIR[2]).slice(0, 3), tall: { eye: near(c, CHAIR[0] - 1.42, 1.60, CHAIR[2] + 0.75).slice(0, 3), look: near(c, CHAIR[0], 1.05, CHAIR[2]).slice(0, 3) }, at: [x, z], key: near(c, CHAIR[0] - 0.9, 2.1, CHAIR[2] + 0.6).slice(0, 3) };
        }]
      ],
      adjoa: [
        [/^"The Professor's robot had a P on its face," says Kofi/, () => { const c = cast.adjoa; comes(kofi, c, 1.15, 0.85, -0.9, 0.5); return { ...close(c, near(c, 0.50, 1.02, 0.35), 2.7, -0.32, 0.45), key: near(c, 0.5, 2.0, 2.0).slice(0, 3) }; }],
        [/^Kofi runs off with Adjoa's phone/, () => { const c = cast.adjoa; comes(kofi, c, 1.35, 1.2, 2.2, 9); const to = near(c, 2.6, 0, 11); kofi.trek = { to: [to[0], to[2], c.home.yaw], wait: 0.15, by: [[...near(c, 1.8, 0, 4)].filter((v, i) => i === 0 || i === 2)], turn: 0, room: 1 }; kofi.eyes = null; k.fast = kofi; hang(kofi, 1, "phonePink", 0, -0.33, 0.03, -1.2, 0, 0); acts.play(c, { stays: true, looks: true, keys: [[0, { gaze: [0.45, 0.10] }], [2, { gaze: [0.30, 0.02] }]] }); return { eye: near(c, 1.35, 1.85, -0.75).slice(0, 3), look: near(c, 0.95, 1.0, 3.2).slice(0, 3), tall: { eye: near(c, -0.9, 2.1, -1.0).slice(0, 3), look: near(c, 1.15, 0.75, 3.2).slice(0, 3) }, at: near(c, 1.6, 0, 3).filter((v, i) => i === 0 || i === 2) }; }],
        [/^Kofi runs back with Adjoa's phone, and with a bag/, () => back("bagVeg")], [/^Kofi runs back with Adjoa's phone, and with banknotes/, () => back("note")]
      ],
      speciose: [
        [/^Consolate comes out, drying her hands/, () => { const c = cast.speciose; comes(consolate, c, 1.05, 0.15, -0.6, 0.9); consolate.raise = 0; k.does = "vote"; k.t = 0; const U = [[0.300, 1.700, 0.090], [0.12, 0.99, 0.02], [-0.10, 0.02, 0.99], "flat", 0.9]; acts.play(c, { stays: true, looks: true, keys: [[0, { R: null, gaze: [0.3, 0] }], [1.7, { R: null, gaze: [0.3, 0] }], [2.5, { R: U, gaze: [0, 0] }]] }); return { ...close(c, near(c, 0.42, 1.45, 0.1), 2.5, 0.05, 0.12), key: near(c, 0.7, 2.3, 1.9).slice(0, 3) }; }]
      ]
    };
    const HIM = c => ({ eye: near(c, -0.75, 1.62, 3.5).slice(0, 3), look: near(c, 0.72, 0.98, 0.5).slice(0, 3), tall: { eye: near(c, -0.7, 1.75, 5.2).slice(0, 3), look: near(c, 0.55, 0.85, 0.5).slice(0, 3) }, at: [near(c, 0.6, 0, 0.5)[0], near(c, 0.6, 0, 0.5)[2]], key: near(c, 0.5, 2.3, 2.1).slice(0, 3) });
    const home = c => { const m = k.moved.get(c); if (!m) return; const [x, y, z, yaw, led] = m, n = c.node; acts.stop(c); c.led = led; n.position.x = x; n.position.y = y; n.position.z = z; n.rotation.y = yaw; c.settle?.(); k.moved.delete(c); }, up = () => { if (!k.sits) return; k.sits.ground(false); home(k.sits); k.sits = null; };
    const off = () => { if (!hands.rode) return; hands.rode = false; crowd.rides(bread, null, false); bread.posed = bread.always = bread.shown = false; bread.trek = null; bread.act = bread.was || "watch"; const i = k.out.indexOf(bread); if (i >= 0) k.out.splice(i, 1); hands.home(); crowd.hide(bread, false); };
    const CHAIR = [0.25, 0.20, -3.02, 0.60];
    const tin = of => { const c = cast.ziada; fresh("ziada-tin-shut", "ziada-tin-open", "redTinOpen"); put(c, of, 0.215, 0.44, { turn: 1.2 }); return close(c, at(c, 0.20, TOP + 0.10, 0.44), 0.62, 0.10, 0.66); };
    const bots = () => { const b = bot.node, y = b.rotation.y, p = b.position, f = (x, h2, z) => [p.x + x * Math.cos(y) + z * Math.sin(y), p.y + h2, p.z - x * Math.sin(y) + z * Math.cos(y)]; return { eye: f(-1.25, 1.25, 1.75), look: f(-0.12, 0.92, 0), tall: { eye: f(-1.6, 1.35, 2.3), look: f(-0.1, 0.85, 0) }, at: [p.x, p.z], key: f(-0.6, 2.1, 1.4) }; };
    const back = of => { const c = cast.adjoa, s = kofi.size; comes(kofi, c, 2.6, 1.9, 0.3, 0.6); const to = near(c, 0.95, 0, 0.75), [lx, , lz] = near(c, 0, 0, 0); kofi.trek = { to: [to[0], to[2], look(to[0], to[2], lx, lz)], wait: 0, by: [], turn: 0, room: 1 }; k.fast = kofi; kofi.hands = [[0.13 / s, 0.80 / s, 0.24 / s, 0.6, -0.6, -0.6], [-0.13 / s, 0.80 / s, 0.24 / s, 0.6, -0.6, -0.6]]; hang(kofi, 1, "phonePink", 0, -0.335, 0.035, -1.2, 0, 0); if (of === "bagVeg") hang(kofi, 0, "bagVeg", -0.02, -0.40, 0.12, -1.25, 0, 0, 0.9); else { hang(kofi, 0, "note", 0, -0.345, 0.030, -1.2, 0.3, 0, 1.3); hang(kofi, 0, "note", 0.01, -0.350, 0.036, -1.25, 0.1, 0.1, 1.3); } return { ...close(c, near(c, 0.55, 1.0, 0.45), 2.9, -0.30, 0.48), key: near(c, 0.6, 2.1, 2.1).slice(0, 3) }; };

    const more = SK.marketMore.create({ world, cast, bot, arm, root, acts, near, at, close, face, put, fresh, h, TOP, puts, falls, home: c => home(c) }); for (const id in more.LINES) LINES[id] = [...(LINES[id] || []), ...more.LINES[id]];
    const also = SK.marketAlso.create({ world, cast, bot, arm, root, acts, crowd, who, near, at, close, face, put, fresh, reach, toTable, h, TOP, puts, home: c => home(c), comes, leaves, hang, drops, k }); for (const id in also.LINES) LINES[id] = [...(LINES[id] || []), ...also.LINES[id]];
    const jobs = SK.marketJobs.create({ cast, bot, arm, acts, near, at, close, face, put, fresh, reach, toTable, h, TOP, hang, also }); for (const id in jobs.LINES) LINES[id] = [...(LINES[id] || []), ...jobs.LINES[id]];
    // The bread man beside Chisomo, and the orange sticker on his bicycle.
    let stuck = null; const rides = [[/^The bread man has a sticker on his bicycle now/, () => {
      const c = cast.chiso, [mx, , mz] = near(c, 1.25, 0, 0.25); hands.stands(mx, mz, look(mx, mz, c.home.x, c.home.z) + 0.55); bread.always = bread.shown = bread.posed = true; crowd.hide(bread, false); bread.hands = null; bread.eyes = [c.home.x, c.home.z]; k.does = "sticker"; k.t = 0; if (!k.out.includes(bread)) k.out.push(bread);
      if (!stuck) { stuck = node({ geometry: acts.shape("sticker"), position: vec(0.035, 0.62, 0.05), rotation: vec(0, 0, -PI / 2), scale: vec(1.9, 1.9, 1.9) }); add(bike, stuck); } stuck.visible = true;
      return { eye: near(c, 0.25, 1.30, 2.7).slice(0, 3), look: near(c, 0.52, 0.85, 0.2).slice(0, 3), tall: { eye: near(c, 0.55, 1.6, 5.4).slice(0, 3), look: near(c, 0.62, 0.80, 0.2).slice(0, 3) }, at: [mx, mz], key: near(c, 0.5, 2.3, 2.1).slice(0, 3) };
    }]], parts = () => { if (k.does !== "sticker") return; k.does = ""; stuck.visible = false; bread.posed = bread.always = bread.shown = false; const i = k.out.indexOf(bread); if (i >= 0) k.out.splice(i, 1); hands.home(); crowd.hide(bread, false); };
    return {
      LINES, SAYS: { ...jobs.SAYS, chiso: rides }, get job() { return jobs.on || k.does === "sticker"; },
      parks: on => more.parks(on), bench: () => more.bench(),
      // The next line is somebody else's: whoever only stood in that one picture has gone.
      bends: (b, dt) => { more.bends(b, dt); jobs.bends(b); },
      next(told) { parts(); jobs.next(); also.next(); more.next(told); if (k.moved.has(cast.vusi)) home(cast.vusi); k.after = null; if (k.said) { k.said = false; home(cast.chiso); } if (k.arm) { arm.set(arm.S.does === "held" ? "held" : ""); if (arm.S.does !== "held") k.arm = false; } if (k.sits) return; if (goat.on) { goat.off(); if (k.bite) k.bite.visible = false; } if (k.does === "rides") { off(); k.does = ""; } if (k.does === "leans") { leaves(baba); k.out.splice(k.out.indexOf(baba), 1); k.does = ""; } if (k.fast && k.fast.trek && k.fast.trek.to) { k.fast.trek = null; leaves(k.fast); k.out.splice(k.out.indexOf(k.fast), 1); drops(); k.fast = null; } },
      // Somebody who came by says something: the picture is theirs.
      says(id, c) { const own = more.says(id); if (own) return own; const n = k.moved.has(cast[id]) ? cast[id] : null; if (!n) return null; k.said = id === "chiso"; const p = n.node.position, y = n.node.rotation.y, f = (x, h2, z) => [p.x + x * Math.cos(y) + z * Math.sin(y), h2, p.z - x * Math.sin(y) + z * Math.cos(y)], q = n.headY; return { eye: f(-0.55, q + 0.02, 1.55), look: f(-0.05, q - 0.16, 0), tall: { eye: f(-0.6, q, 1.75), look: f(0, q - 0.26, 0) }, at: [p.x, p.z], key: f(-0.3, q + 0.6, 1.2) }; },
      keeps: c => c === cast.chiso && k.moved.has(c), // both his hands are full as long as he is there
      get here() { return also.here || more.here || k.out.length || k.moved.size || k.arm || goat.on ? 1 : 0; },
      over() {
        parts(); jobs.next(); also.over(); more.over(); off(); k.after = null; k.said = false; k.falls.length = 0; drops(); for (const p of k.out) { if (p === bread) { p.always = p.shown = false; hands.home(); crowd.hide(p, false); } else leaves(p); } k.out.length = 0; k.does = ""; k.fast = null; if (goat.on) goat.off(); if (k.bite) k.bite.visible = false; if (k.arm) { arm.set(""); k.arm = false; }
        up(); for (const c of [...k.moved.keys()]) home(c);
      },
      update(dt) {
        also.update(dt); jobs.update(dt); more.update(dt); k.t += dt; if (goat.on) goat.update(dt); if (k.after && (k.after[0] -= dt) <= 0) { const f = k.after[1]; k.after = null; f(); }
        for (const f of k.falls) { if (f.t > f.secs + 0.6) continue; f.t += dt; const u = Math.min(1, f.t / f.secs), v = Math.min(1, Math.max(0, (f.t - f.secs) / 0.28)), p = f.n.position; p.x = f.from[0] + (f.to[0] - f.from[0]) * u; p.z = f.from[2] + (f.to[2] - f.from[2]) * u; p.y = f.from[1] + (f.to[1] - f.from[1]) * u * u + (v < 1 ? f.bounce * 4 * v * (1 - v) : 0); f.n.rotation.y = f.yaw + f.turns * Math.min(1, f.t / (f.secs + 0.28)); if (f.turns > 1) f.n.rotation.x = f.a + PI / 2 * Math.min(1, u * 1.1); }
        if (k.does === "bread") { const p = bread.node.position, c = cast.ziada.home, a = look(p.x, p.z, c.x, c.z) + (k.t > 1.5 && k.t < 2.8 ? Math.sin((k.t - 1.5) * 9.6) * 0.42 : 0); bread.eyes = [p.x + Math.sin(a) * 2, p.z + Math.cos(a) * 2]; }
        if (k.does === "rides" && bread.trek) bread.trek.room = 3.2;
        if (k.does === "vote") consolate.raise = smooth(0.7, 1.4, k.t);
        if (k.does === "leans") baba.bow = 0.42 * smooth(0.1, 0.9, k.t);
        if (k.fast?.trek) k.fast.trek.room = 2.1;
      }
    };
  };
  SK.marketPeople = { FOLK, create };
})();
