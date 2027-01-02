// The train of world-train.js, heard: its engine, the wheels over the rails, doors, brakes, the horn, and the bell at the crossing.
//   const t = SK.trainSound.create(scape); t.update(SK.train.now, SK.train.gate, x, z)      scape: soundscape.js; x, z: where the ears are
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, { abs, min, max, floor, hypot, random } = Math;
  // A joint every twelve metres. The two pairs of wheels of a bogie are so far from its middle. An engine so deep in the tunnel is heard no more.
  const RAIL = 12, PAIR = [-0.95, 0.95], GONE = 21, BELL = [30.5, -57.5], ROLL = 3.3, KNOCK = 2.3; // set against the whole market, not the engine alone: at 0.45 and 0.36 nobody heard it (Glenn, 2 Jan 2027; the studio's checks/train_heard.mjs)
  const out = q => q.s < SK.rail.LONG && q.s > -SK.rail.WEST;
  const create = scape => {
    const run = scape.follow("loco-run", 12, 110), diesel = scape.follow("diesel", 7, 65), bell = scape.follow("crossing", 5, 60), wheels = scape.follow("wheels", 10, 100);
    const horn = { leave: scape.follow("horn-leave", 16, 170, true), come: scape.follow("horn-come", 16, 170, true), near: scape.follow("horn-near", 16, 170, true) };
    const seams = []; let phase = null, pull = 0, blown = false;
    bell.x = BELL[0]; bell.z = BELL[1];
    const at = (name, loud, p, near, far, rate, wait) => scape.once(name, loud, p.x, p.z, near, far, rate, wait), blow = h => { h.go = true; blown = true; };
    return { horn, run, diesel, bell, wheels,
      update(now, gate, x, z) {
        const { engine: e, carriage: c } = now, v = abs(now.speed), inside = 1 - min(1, max(0, now.deep) / GONE), here = now.phase === "away" || now.phase === "call" ? 0 : inside;
        if (now.phase !== phase) {
          if (phase !== null) {
            if (now.phase === "shut" || now.phase === "stay") { const wait = now.phase === "stay" ? 0.5 : 0; at("door", 1.5, c, 4, 26, 0.72, wait); at("latch", 1.1, c, 4, 26, 0.6, wait + 1.4); }
            if (now.phase === "leave" || now.phase === "stay") at("hiss", 1.3, e, 6, 45, 1, 0);
          }
          phase = now.phase; blown = false;
        }
        // Once before it leaves, long and far off when it is due, and short before the station as it comes in.
        if (!blown) { if (phase === "shut" && now.t > 2.6) blow(horn.leave); else if (phase === "call" && now.t > 1.5) blow(horn.come); else if (phase === "arrive" && abs(e.x) < 62) blow(horn.near); }
        for (const k in horn) { horn[k].x = e.x; horn[k].z = e.z; horn[k].loud = phase === "call" ? 0.8 : 1; }
        pull += ((phase === "leave" ? 1 : phase === "arrive" ? 0.35 : 0) - pull) * 0.02;
        run.x = diesel.x = e.x; run.z = diesel.z = e.z;
        run.loud = 2.9 * min(1, v / 3.5) * here; run.rate = 0.8 + 0.035 * v;
        diesel.loud = (1.5 + 2.4 * pull) * here; diesel.rate = 1 + 0.42 * pull;
        bell.loud = gate.ring ? 0.9 : 0;
        // The wheels roll under whatever part of the train is nearest, and grow with its speed. What is in a tunnel makes no sound.
        let best = 1e9; const list = now.cars;
        for (let j = 1; j < list.length; j++) {
          const a = list[j === 2 ? 0 : j - 1], b = list[j]; if (!out(a) || !out(b)) continue; // from one car to the next; the engine and the first wagon both hang on the carriage, which is the first in the list
          const dx = b.x - a.x, dz = b.z - a.z, u = min(1, max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))), px = a.x + dx * u, pz = a.z + dz * u, d = hypot(px - x, pz - z);
          if (d < best) { best = d; wheels.x = px; wheels.z = pz; }
        }
        const fast = min(1, v / 8.5), brakes = phase === "arrive" ? 1.45 : 1; wheels.loud = best < 1e9 ? ROLL * brakes * min(1, fast * 1.3) ** 0.45 : 0; wheels.rate = 0.72 + 0.3 * fast;
        // Each pair of wheels knocks softly as it goes over a joint, but only those close by: the rolling carries the rest.
        let i = 0; for (const q of list) for (const b of q.axles) for (const a of PAIR) {
          const s = q.s + now.dir * (b + a), n = floor(s / RAIL), k = i++, was = seams[k]; seams[k] = n;
          if (was === undefined || abs(n - was) !== 1 || !v || !out(q)) continue;
          const [ax, az] = SK.rail.at(s); if (hypot(ax - x, az - z) < 34) scape.once("clack", KNOCK * (0.45 + 0.55 * min(1, v / 4)) * (0.7 + 0.4 * random()), ax, az, 7, 34);
        }
      }
    };
  };
  SK.trainSound = { create };
})();
