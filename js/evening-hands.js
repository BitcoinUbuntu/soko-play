// "Was I the only one?" Hands go up in the crowd, one after another: Baba Tunde's, ten of Sunday's friends', a woman's with a baby on her
// back, everybody's, and the bread man's last, at the back, with his other hand on his bicycle. Forty-three, as the story counts them.
// His loaves hang in rows from sticks over the back wheel, as a bread man near Lake Tanganyika has them (Wikimedia Commons, Breadbike.jpg).
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, random, smooth } = SK.math, PI = Math.PI, clamp = v => Math.max(0, Math.min(1, v));
  const BIKE = { x: -4.30, z: -21.75, yaw: PI - 0.10 }, GRIP = [-0.27, 0.99, 0.155], STANDS = [-0.60, 0.02]; // from the bicycle: where he holds it, and where he stands
  const from = (o, x, z) => [o.x + x * Math.cos(o.yaw) + z * Math.sin(o.yaw), o.z - x * Math.sin(o.yaw) + z * Math.cos(o.yaw)];
  const facing = (x, z, tx = 0, tz = -36) => Math.atan2(tx - x, tz - z), BACK = from(BIKE, ...STANDS);
  // Who comes on top of the crowd in js/evening.js; the last of them is the bread man.
  const FOLK = [
    [2.70, -26.05, { fem: true, face: 3, wear: "scarf", cloth: "#f6c23a", print: 5, baby: [13, "#d9342b", 6], turn: 0.62, first1: true }],
    [9.3, -28.3, { fem: false }], [9.5, -27.0, { fem: true }], [8.7, -26.2, { fem: false }], [10.2, -29.5, { fem: true }], [-3.1, -26.4, { fem: false }], [2.3, -23.1, { fem: true }], [5.8, -27.7, { fem: false }],
    [...BACK, { fem: false, face: 4, wear: "crop", cloth: "#f3ead8", print: 0, legs: true, bread: true, turn: 0 }]
  ].map(([x, z, o], i) => ({ x, z, yaw: facing(x, z) + (o.turn ?? ((i * 0.37) % 1 - 0.5) * 0.3), act: "watch", hand: true, ...o }));

  let rack = null;
  const rackShape = () => rack ||= (() => {
    const c = SK.clay.clay(), r = random(29), WOOD = ["#8a6238", "#7a5430", "#9a7244"], Z = -0.585; let id = 160;
    for (const m of [1, -1]) c.tube({ path: [[m * 0.115, 0.70, Z + m * 0.02], [m * 0.14, 1.30, Z], [m * 0.16, 2.03, Z + m * 0.015]], r: [0.014, 0.013, 0.010], sides: 6, color: WOOD[m > 0 ? 0 : 1], id: 158 + (m > 0) });
    for (const m of [1, -1]) for (const y of [0.765, 0.80]) c.cyl({ r: 0.022, h: 0.014, sides: 8, at: [m * 0.117, y, Z + m * 0.02], color: "#2f2a35", id: 157 }); // tied to the carrier with strips of tyre
    [[1.17, 0.52, 9], [1.55, 0.60, 11], [1.93, 0.50, 9]].forEach(([y, half, n], row) => {
      c.tube({ path: [[-half - 0.05, y - 0.008, Z + 0.024], [0, y, Z + 0.028], [half + 0.05, y + 0.010, Z + 0.022]], r: 0.0105, sides: 6, color: WOOD[row], id: 156 });
      for (const m of [1, -1]) c.cyl({ r: 0.021, h: 0.03, sides: 8, at: [m * (0.135 + row * 0.011), y, Z + 0.012], rot: [PI / 2, 0, 0], color: "#2f2a35", id: 157 });
      for (let i = 0; i < n; i++) {
        const x = -half + 2 * half * (i + 0.5) / n + (r() - 0.5) * 0.012, long = 0.118 + r() * 0.018, a = (r() - 0.5) * 0.5, tip = (r() - 0.5) * 0.10, z = Z + 0.024 + (r() - 0.5) * 0.018, low = y - 0.075 - long, own = id++ % 40 + 160;
        // The bag: twisted shut over the stick, and wider where the bread begins.
        c.tube({ path: [[x, y + 0.018, z], [x + tip * 0.1, y - 0.028, z], [x + tip * 0.2, low + long * 0.80, z]], r: [0.013, 0.007, 0.036], sides: 7, color: "#e6edf0", id: own });
        c.ball({ r: 0.046, at: [x + tip * 0.3, low, z], rot: [0, a, tip], scale: [0.86, long / 0.046, 1.12], sides: 9, rings: 8, color: ["#c8873f", "#b9762f", "#d3984f"][i * 7 % 3], id: own });
        c.ball({ r: 0.040, at: [x + tip * 0.3 + Math.cos(a) * 0.013, low, z - Math.sin(a) * 0.013], rot: [0, a, tip], scale: [0.80, long * 0.90 / 0.040, 0.86], sides: 8, rings: 7, color: "#f0d6a2", id: own }); // the pale side, where it was cut
      }
    });
    return c.done();
  })();

  // `folk`: the evening's crowd; `baba`: the man near Sunday.
  const create = ({ crowd, folk, world, baba }) => {
    const G = SK.marketProps, dress = g => G.merge([G.place(g, 0, 0, 0, 0, 1, { glow: 0.2 })]), y0 = world.groundAt(BIKE.x, BIKE.z), bike = node({ position: vec(BIKE.x, y0, BIKE.z), rotation: vec(0, BIKE.yaw, 0), visible: false });
    for (const s of SK.ours.shape("bicycle-bare")) add(bike, node({ geometry: dress(s.g), ...(s.home ? { matrix: s.home } : {}) }));
    add(bike, node({ geometry: dress(rackShape()) })); add(crowd.root, bike);
    const bread = folk.find(p => p.bread), mother = folk.find(p => p.baby);
    { const s = bread.size, [gx, gz] = from(BIKE, GRIP[0], GRIP[2]), dx = gx - bread.from[0], dz = gz - bread.from[1], c = Math.cos(bread.from[2]), n = Math.sin(bread.from[2]); bread.grasp = [(dx * c - dz * n) / s, (GRIP[1] + y0 - world.groundAt(bread.from[0], bread.from[1])) / s, (dx * n + dz * c) / s]; crowd.grip(bread, "fist", 0); }
    const GRASP = bread.grasp;
    // Everybody grown who stands there: first Sunday's friends, who stand nearest to Baba Tunde; the bread man is the last.
    const far = p => Math.hypot(p.from[0] - baba.from[0], p.from[1] - baba.from[1]), rest = folk.filter(p => p.act === "watch" && !p.kid && !p.late && !p.below && p !== baba && p !== mother && p !== bread).sort((a, b) => far(a) - far(b));
    const men = rest.filter(p => !p.fem).slice(0, 7), friends = [...men, ...rest.filter(p => p.fem).slice(0, 3)].sort((a, b) => (a.seed % 1) - (b.seed % 1)), others = rest.filter(p => !friends.includes(p)), all = [baba, ...friends, mother, ...others, bread];
    let does = 0;
    const opens = (p, on) => crowd.grip(p, on ? "open" : "rest", p.bag === 1 ? 0 : 1), stars = on => { for (const p of [baba, mother, bread]) p.shown = on; }; // those the words are about never step aside for the picture
    const lift = (p, wait) => { if (p.lifts === undefined) { p.lifts = wait; p.lift = 0; opens(p, true); } else if (p.lifts > wait) p.lifts = wait; };
    const at = p => { if (p.lifts === undefined) opens(p, true); p.lifts = -9; p.lift = 1; };
    const api = {
      all, bike, bread, rack: () => dress(rackShape()),
      // He and his bicycle somewhere else: `x`, `z` and `yaw` are his own.
      stands(x, z, yaw) { const w = yaw - bread.from[2] + BIKE.yaw, [ox, oz] = from({ x: 0, z: 0, yaw: w }, ...STANDS); bike.position.x = x - ox; bike.position.z = z - oz; bike.position.y = world.groundAt(x - ox, z - oz); bike.rotation.y = w; crowd.place(bread, x, z, yaw, true); },
      home() { bike.position.x = BIKE.x; bike.position.z = BIKE.z; bike.position.y = y0; bike.rotation.y = BIKE.yaw; bread.grasp = GRASP; crowd.grip(bread, "fist", 0); bread.eyes = null; crowd.place(bread, ...bread.from, true); },
      // 1: the first twelve, and after them the others. 2: the bread man, when everybody else has. 3: all of them, to be counted.
      up(n) {
        if (n === 1) api.down(); does = n; stars(true);
        if (n === 1) { lift(baba, 0.55); friends.forEach((p, i) => lift(p, 1.7 + i * 0.30 + (p.seed % 1) * 0.12)); lift(mother, 5.3); others.forEach((p, i) => lift(p, 6.6 + i * 0.24 + (p.seed % 1) * 0.2)); }
        else { for (const p of all) if (p !== bread) at(p); if (n === 2) lift(bread, 1.1); else at(bread); }
      },
      down() { if (!does) return; does = 0; stars(false); for (const p of all) { opens(p, false); p.lifts = undefined; p.lift = p.raise = 0; } },
      // The queue as far as Njeri's: whoever stood here has joined it, and the bread man waits by the table with his bicycle.
      away(gone) { for (const p of folk) if (p.added) crowd.hide(p, gone); },
      update(dt) {
        bike.visible = bread.node.visible && !this.away;
        if (does) for (const p of all) if (p.lifts !== undefined) { p.lifts -= dt; if (p.lifts < 0) { p.lift = Math.min(1, p.lift + dt / (0.62 + (p.seed % 0.3))); const u = p.lift; p.raise = clamp(smooth(0, 1, u)); } }
      }
    };
    return api;
  };
  SK.eveningHands = { FOLK, SOLID: [BIKE.x, BIKE.z, 0.40, 0.95, BIKE.yaw], create };
})();
