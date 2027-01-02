// The dust PoWBoT's wheels kick up: thin stuff hanging in the air, in the colour of the sand it came from, with no edge and no line of its own.
// Each puff is an egg of it that swells at once, slows, then spreads, rises a little, drifts and comes apart until nothing is left.
// A wisp now and then as he rolls, a low trail behind him at a sprint, a burst as he sets off, a push forward as he brakes, a ring when he
// lands. Only from bare sand (`sandAt` in js/world.js). How it is painted: HAZE_FS in js/ink.js, which reads `haze`, 16 numbers an egg.
(() => {
  "use strict";
  const SK = window.SK, { clamp, lerp, smooth, random } = SK.math, TAU = Math.PI * 2;
  const PUFFS = 64, HALF = 0.18;
  const create = sand => {
    const rand = random(41), puffs = Array.from({ length: PUFFS }, () => ({ on: false, age: 9, tint: [1, 1, 1] })), haze = { data: new Float32Array(PUFFS * 16), count: 0 };
    const wheels = [0, 1].map(() => ({ x: 0, z: 0, left: 0 }));
    let next = 0, turnBy = 0, was = 0, yawWas = 0, known = false, side = 0, off = 9, offs = 0, strong = 0, brake = 0, hard = 0;
    // `high` and `wide` in metres; vx, vz how fast it is thrown; `slow` how soon the air stops it. `free`: may stand as high as it likes close
    // to him. `yaw`: the way it points. `thin`: how much of it there is, 1 for a good puff.
    const puff = (x, y, z, high, wide, life, vx, vz, { slow = 6, age = 0, free = false, yaw = 0, thin = 1 } = {}) => {
      const c = puffs[next]; next = (next + 1) % PUFFS; Object.assign(c, { on: true, age, life, x, y, z, vx, vz, slow, high, wide, free, yaw: yaw + (rand() - 0.5) * 0.7, thin, seed: rand() * 9 }); sand(x, z, c.tint);
    };
    return {
      puffs, haze,
      // Coming down from a hop: a low ring that shoots outwards and stops.
      land(at) {
        let a = rand() * TAU; const n = 9;
        for (let i = 0; i < n; i++) { a += TAU / n * (0.75 + rand() * 0.5); const s = Math.sin(a), c = Math.cos(a), k = 0.7 + rand() * 0.6; puff(at.x + s * 0.22, at.y, at.z + c * 0.22, 0.15 * k, 0.13 * k, 0.95 * (0.85 + rand() * 0.3), s * 4.2 * (0.8 + rand() * 0.4), c * 4.2 * (0.8 + rand() * 0.4), { slow: 10, free: true, yaw: a + Math.PI / 2 * (i % 2 ? 1 : -1) }); }
      },
      // `at.touch`: where his wheels touch the ground, x y z and then the next one's.
      update(dt, at, walk, run, calm) {
        const v = Math.abs(at.speed), gain = (v - was) / Math.max(dt, 1e-3), fast = calm ? 0 : Math.max(smooth(walk * 1.05, run * 0.86, v), 0.5 * smooth(9, 16, gain)), sin = Math.sin(at.yaw), cos = Math.cos(at.yaw), T = at.touch;
        turnBy += ((known ? SK.math.turn(at.yaw - yawWas) / Math.max(dt, 1e-3) : 0) - turnBy) * (1 - Math.exp(-14 * dt)); yawWas = at.yaw;
        const bend = clamp(turnBy / 3, -1, 1) * clamp(v / walk), steps = [0, 0];
        for (let i = 0; i < 2; i++) { const w = wheels[i], s = i ? -1 : 1, x = T ? T[i * 3] : at.x + cos * HALF * s, z = T ? T[i * 3 + 2] : at.z - sin * HALF * s; steps[i] = known ? Math.hypot(x - w.x, z - w.z) : 0; w.px = w.x; w.pz = w.z; w.x = x; w.z = z; if (steps[i] > 1.5) { steps[i] = 0; w.px = x; w.pz = z; } }
        known = true; off += dt;
        // From wheel i, or a share t of its way through this picture's step.
        const from = (i, t, high, wide, life, back, out, more = {}) => {
          const w = wheels[i], s = i ? -1 : 1, x = lerp(w.px, w.x, t) - sin * 0.05, z = lerp(w.pz, w.z, t) - cos * 0.05, push = s * out - bend * 0.8 * 2;   // in a turn it is all flung outwards
          puff(x, at.y, z, high, wide, life, -sin * back + cos * push, -cos * back - sin * push, { age: dt * (1 - t), yaw: at.yaw, ...more });
        };
        const on = at.sand && v > 0.05;
        if (on) {
          // Setting off: the wheels bite, and three puffs a wheel are thrown out behind, each bigger than the last.
          if (!calm && v < 4 && gain > 6 && off > 0.5 && was < 1.2) { off = 0; offs = 0; }
          if (offs < 3 && off < 0.3) { strong = Math.max(offs ? strong : 0, smooth(6, 26, gain)); if (off >= [0, 0.05, 0.11][offs]) { const k = lerp(0.42, 1, strong), h = [0.15, 0.22, 0.24][offs] * k; offs++; for (let i = 0; i < 2; i++) from(i, 1, h * (0.85 + rand() * 0.3), h * 0.80, lerp(0.85, 1.25, strong), 1.5 * k * 3, 0.5 + rand() * 0.6); } }
          // Braking: he pushes a low roll of it ahead of his wheels.
          hard = Math.max(-gain, hard * Math.exp(-10 * dt));
          if (!calm && -gain > 7 && v > 1.5) { brake -= dt; if (brake <= 0) { const k = clamp(hard / 28); brake = lerp(0.15, 0.085, k) * (0.8 + rand() * 0.4); for (let i = 0; i < 2; i++) from(i, 1, 0.15 * k * (0.7 + rand() * 0.6), 0.15 * k, lerp(0.80, 1.05, k), -v * 0.35 * lerp(3.4, 2.2, clamp(v / 8)), 0.5 + rand() * 0.8); } } else brake = 0;
          // Under way.
          if (v > 1.5 && -gain < 7) {
            const step = (steps[0] + steps[1]) / 2, w = wheels[0]; w.left -= step;
            for (let n = 0; w.left <= 0 && n < 4; n++) {
              const t = step > 0 ? clamp(1 + w.left / step) : 1, roll = (0.3 + rand() * 0.3) * (calm ? 2 : 1), skip = rand() < 0.15 * (1 - fast);
              w.left += lerp(roll, 0.32 + rand() * 0.16, fast); side = fast > 0.3 || rand() < 0.7 ? 1 - side : side; if (skip) continue;
              const outer = bend * (side ? 1 : -1), much = calm ? 1 : 1 + (outer > 0 ? 0.6 : 0.5) * outer, k = (1 + (rand() - 0.5) * 0.7) * much, h = lerp(0.065, 0.30, fast) * k;
              from(side, t, h, lerp(0.11, 0.225, fast) * Math.sqrt(k), lerp(0.80, 1.05, fast) * (0.85 + rand() * 0.3), -v * lerp(0.02, 0.10, fast), lerp(0.2, 1.7, fast) * (0.5 + rand() * 0.8), { thin: lerp(0.4, 1, fast) });
            }
          }
        }
        was = v; haze.count = 0;
        for (const c of puffs) {
          if (!c.on) continue;
          c.age += dt; const u = c.age / c.life; if (u >= 1) { c.on = false; continue; }
          const go = (1 - Math.exp(-c.slow * dt)) / c.slow, keep = Math.exp(-c.slow * dt); c.x += c.vx * go + 0.10 * dt; c.z += c.vz * go; c.vx *= keep; c.vz *= keep;
          const big = lerp(0.5, 1, 1 - (1 - clamp(u / 0.18)) ** 2) * lerp(1, 2, u); let high = c.high, seen = 1;
          // Close behind him it stays low and thin, so that his wheels are always seen.
          if (!c.free) { const near = Math.min(Math.hypot(c.x - wheels[0].x, c.z - wheels[0].z), Math.hypot(c.x - wheels[1].x, c.z - wheels[1].z)); high = Math.min(high, 0.05 + 0.4 * near); seen = lerp(0.3, 1, smooth(0.10, 0.45, near)); }
          const tall = Math.max(high * 0.8 * lerp(1, 1.5, u), 0.03), much = 9 * c.thin * seen * smooth(0, 0.06, u) * (1 - u) ** 1.4, wide = c.wide * big;
          haze.data.set([c.x, c.y + tall * lerp(0.45, 0.95, u), c.z, c.seed, wide * 1.55, tall, wide * lerp(3.6, 2.3, c.thin), c.yaw, c.tint[0], c.tint[1], c.tint[2], much, u, 1, 0.95 / wide, 0.50], haze.count++ * 16);
        }
      }
    };
  };
  SK.dust = { create };
})();
