// "The man in the red shirt has run away, and Baba Tunde is sitting on the cash box. Some of the young men walk towards the Professor,
// rolling up their sleeves." He has the man's stool as well. The book of names is still on the table, and nobody gets at the money.
(() => {
  "use strict";
  const SK = window.SK, PI = Math.PI, facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const SITS = { x: -3.30, z: -31.25, yaw: 2.55 }, DOOR = [1.0, -20.85]; // where he sits, turned to the stage; and where the Professor stands
  const START = [[-1.55, -29.0], [-2.35, -29.75], [0.25, -29.5], [1.45, -30.5]].map(([x, z], i) => [x, z, i < 2 ? -1.26 : -0.02]), GAP = -27.7, RING = [0.85, 1.35, -0.45, -1.15]; // the young men: from before the traders, between them, and round the Professor
  const STOOL = 0.45, TALL = 0.148; // the stool, and the box without its handle

  // The box and the open book beside it were made as one: here they come apart. A piece belongs to whichever its middle lies over.
  const split = g => {
    const F = SK.kit.FLOATS, d = g.data, up = new Map(), at = [], find = i => { while (at[i] !== i) i = at[i] = at[at[i]]; return i; }, own = [];
    for (let v = 0; v < d.length / F; v++) { const k = [0, 1, 2].map(a => Math.round(d[v * F + a] * 2e4)).join(); if (!up.has(k)) { up.set(k, at.length); at.push(at.length); } own.push(up.get(k)); }
    for (let i = 0; i < g.count; i += 3) { const a = find(own[g.index[i]]); at[find(own[g.index[i + 1]])] = a; at[find(own[g.index[i + 2]])] = a; }
    const lo = [], hi = []; own.forEach((o, v) => { const r = find(o), x = d[v * F]; lo[r] = Math.min(lo[r] ?? 9, x); hi[r] = Math.max(hi[r] ?? -9, x); });
    const part = book => { const I = []; for (let i = 0; i < g.count; i += 3) { const r = find(own[g.index[i]]); if ((lo[r] + hi[r] > 0.36) === book) I.push(g.index[i], g.index[i + 1], g.index[i + 2]); } return { ...g, index: Uint32Array.from(I), count: I.length }; };
    return [part(false), part(true)];
  };

  // `box` and `stool`: the things themselves, as js/evening.js set them down.
  const create = ({ crowd, folk, world, baba, box, stool }) => {
    const red = folk.find(p => p.act === "sit" && !p.peels), home = [box, stool].map(n => ({ p: { ...n.position }, r: { ...n.rotation } })), back = (n, h) => { for (const a of "xyz") { n.position[a] = h.p[a]; n.rotation[a] = h.r[a]; } };
    const MEN = folk.filter(p => p.act === "watch" && !p.fem && !p.kid && !p.late && !p.out && !p.bread && !p.leaves && p !== baba);
    let on = false, going = [];
    // Sitting, his shirt bunches up at his hips; or it would hang over the box.
    const own = baba.torso.geometry; let short = null;
    const shirt = up => { if (up && !short) { const F = SK.kit.FLOATS, d = own.data.slice(), low = -0.045; for (let v = 0; v < d.length; v += F) if (d[v + 1] < low) d[v + 1] = low + (d[v + 1] - low) * 0.12; short = { ...own, data: d }; } baba.torso.geometry = up ? short : own; };
    const homewards = () => { for (const p of going) { p.trek = null; p.rolls = 0; p.eyes = null; crowd.place(p, ...p.from, true); } going = []; };
    const sit = () => {
      if (on) return; on = true; crowd.hide(red, true);
      const { x, z, yaw } = SITS, y = world.groundAt(x, z); baba.trek = null; crowd.place(baba, x, z, yaw, true); baba.act = "sit"; baba.shown = true; baba.seat = STOOL + TALL; baba.step = 0.30; shirt(true); baba.does = { t: 1e9, way: "legs" }; baba.bow = 0; baba.rests = [0.128, -0.120, 0.215, 0.8, -0.3, -0.6, 1.35];
      box.position.x = x; box.position.y = y + STOOL; box.position.z = z; box.rotation.y = yaw + 0.05;
      stool.position.x = x; stool.position.y = y; stool.position.z = z; stool.rotation.y = yaw;
    };
    return {
      sit, MEN, baba,
      // The young men set off, one after another, and stop as soon as somebody else speaks.
      walk() {
        sit(); homewards();
        going = MEN.map(p => [Math.hypot(p.from[0] - DOOR[0], p.from[1] - DOOR[1]), p]).filter(([d]) => d > 4).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, p]) => p);
        going.forEach((p, i) => { const [x, z, gap] = START[i], a = PI + RING[i], tx = DOOR[0] + Math.sin(a) * 2.7, tz = DOOR[1] + Math.cos(a) * 2.7; crowd.place(p, x, z, facing(x, z, gap, GAP), true); p.rolls = 1; p.gap = gap; p.trek = { to: [tx, tz, facing(tx, tz, ...DOOR)], wait: 0.25 + i * 0.3, by: [[gap, GAP]], turn: i }; });
      },
      // At that cut they are through between the traders, however fast somebody reads.
      stop(to) { going.forEach((p, i) => { p.trek = null; p.rolls = 0; p.speed = 0; const x = p.gap + (i < 2 ? 0 : 0.45), z = -26.3 + (i % 2) * 0.9; if (p.z < z) crowd.place(p, x, z, facing(x, z, ...DOOR), true); p.eyes = to; }); },
      homewards,
      // Everything back: he stands where he stood, and the box is on the table.
      off(all) { homewards(); if (on) { on = false; baba.act = "watch"; baba.shown = false; baba.does = { t: 3, way: "hang" }; crowd.place(baba, ...baba.from, true); shirt(false); back(box, home[0]); back(stool, home[1]); } if (all) crowd.hide(red, false); }
    };
  };
  SK.eveningCash = { split, create };
})();
