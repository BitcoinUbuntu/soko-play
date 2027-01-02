// The puddles answer PoWBoT's wheels. Each wheel raises a sheet of water along its own side: every bit of the sheet is thrown where the wheel
// passes, rises, curls outwards and sinks back, so it starts at the wheel, stays behind when he leaves, and never appears or goes at once.
// Drops leave its top edge. Landing from a hop raises a crown round both wheels. Rings run out over the water and stop at its shore; the
// renderer draws them on the water itself (`uRings` in js/ink.js) and joins a trail of them into one wake. A drop that falls back in the
// water makes a small ring, one that falls on dry ground a dark spot. At a crawl there are rings and nothing else.
(() => {
  "use strict";
  const SK = window.SK, { node, add, clamp, lerp, smooth, random } = SK.math, TAU = Math.PI * 2, FLOATS = SK.kit.FLOATS;
  const BIG = 18, SMALL = 12, RINGS = BIG + SMALL, TEARS = 44, BALLS = 72, DAMP = 24;
  // How far the shore is from the middle in direction t, as a share of the puddle's size. p sets one puddle apart from the next.
  const shore = (t, p) => 1 + 0.13 * Math.sin(2 * t + p) + 0.09 * Math.sin(3 * t + p * 1.7) + 0.045 * Math.sin(5 * t + p * 2.9);
  // A puddle is [x, z, size, how narrow, turned by].
  const within = ([x, z, r, s, y], u, v) => { const dx = u - x, dz = v - z; if (dx * dx + dz * dz > r * r * 1.7) return false; const a = dx * Math.cos(y) - dz * Math.sin(y), b = (dx * Math.sin(y) + dz * Math.cos(y)) / s; return Math.hypot(a, b) < r * shore(Math.atan2(b, a), x + z); };

  // A standing sheet of water, `cols` long, whose shape is laid anew every frame. Up its outer face and down its inner one, the top of each
  // in a paler colour. Every column has a foot (x, z), a way out (ox, oz) and a height; without height it lies under the water and isn't seen.
  const UP = [0, 0.3, 0.6, 0.6, 0.82, 1, 1, 0.82, 0.6, 0.6, 0.3, 0], ROWS = UP.length, UNDER = 0.012, FLARE = 1.25;
  const sheet = (root, cols, ink) => {
    const srgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2), low = srgb("#a2dfe8"), high = srgb("#d8f7f6"), data = new Float32Array(cols * ROWS * FLOATS), I = [];
    for (let c = 0; c < cols; c++) for (let r = 0; r < ROWS; r++) { const o = (c * ROWS + r) * FLOATS; data.set(r > 2 && r < 9 ? high : low, o + 6); data[o + 9] = 0.49; data[o + 10] = ink; data[o + 12] = data[o + 13] = -1; }
    // Both ways round, so that it is seen whichever way he goes.
    for (let c = 0; c < cols - 1; c++) for (let r = 0; r < ROWS - 1; r++) { const a = c * ROWS + r, b = a + 1, d = a + ROWS, e = d + 1; I.push(a, b, d, b, e, d, a, d, b, b, d, e); }
    const geometry = { data, index: Uint32Array.from(I), count: I.length, version: 0, x: 0, y: 0, z: 0, r: 3 }, n = node({ geometry, castShadow: false, visible: false }); add(root, n);
    let at = 0;
    return {
      n,
      begin(x, y, z) { at = 0; geometry.x = x; geometry.y = y; geometry.z = z; },
      col(x, y, z, ox, oz, h) {
        if (at >= cols) return; const sunk = 0.045 * (1 - clamp(h / 0.055));   // what is nearly gone is under water, or it would be a bare line
        for (let r = 0; r < ROWS; r++) {
          const o = (at * ROWS + r) * FLOATS, v = UP[r], face = r < 6 ? 1 : -1, slope = FLARE * 1.7 * v ** 0.7, l = 1 / Math.hypot(1, slope), thick = (0.006 + 0.016 * (1 - v)) * face * Math.min(1, h * 12), out = FLARE * h * v ** 1.7 + thick * l;
          data[o] = x + ox * out; data[o + 1] = y + UNDER + h * v - sunk - thick * slope * l; data[o + 2] = z + oz * out; data[o + 3] = ox * l * face; data[o + 4] = -slope * l * face; data[o + 5] = oz * l * face;
        }
        at++;
      },
      // Whatever columns are left over are laid on the last one.
      end() { n.visible = at > 1; if (!n.visible) return; const last = (at - 1) * ROWS * FLOATS; for (; at < cols; at++) data.copyWithin(at * ROWS * FLOATS, last, last + ROWS * FLOATS); geometry.version++; }
    };
  };

  const create = (root, pools, hear) => {
    const rand = random(77), M = () => SK.kit.mesh(), WET = { color: "#a8e8ee", glow: 0.49 };
    const tear = M().lathe({ points: [[0, -0.95], [0.10, -0.66], [0.25, -0.36], [0.42, -0.10], [0.50, 0.14], [0.44, 0.38], [0.26, 0.56], [0, 0.63]], sides: 12, ...WET }).done(), ball = M().ball({ r: 0.5, sides: 8, rings: 6, ...WET }).done(), spot = M().ball({ r: 0.5, squash: 0.03, sides: 12, rings: 4, color: "#5e2f1c", ink: false }).done();
    const pool = (many, geometry, soft) => ({ next: 0, list: Array.from({ length: many }, () => { const n = node({ geometry, castShadow: false, visible: false }); if (soft) n.soft = true; add(root, n); return { n, on: false, size: 0, vx: 0, vy: 0, vz: 0, fall: 9, age: 9 }; }) });
    const tears = pool(TEARS, tear), balls = pool(BALLS, ball), damp = pool(DAMP, spot, true), drops = [...tears.list, ...balls.list], take = p => { const d = p.list[p.next]; p.next = (p.next + 1) % p.list.length; return d; };
    const rings = Array.from({ length: RINGS }, () => ({ x: 0, z: 0, age: 9, life: 1, far: 0, thick: 0, own: false })), spots = new Float32Array(RINGS * 4), env = { spots, count: 0 };
    // One sheet for each wheel: its columns, the newest last.
    const feet = [0, 1].map(i => ({ x: 0, z: 0, wet: false, gone: 0, heard: 0, known: false, run: 0, left: 0, seed: i * 3.7, cols: [], sheet: sheet(root, 72, 90 + i * 3) }));
    const crown = { ...sheet(root, 49, 99), age: 9, x: 0, y: 0, z: 0, points: [], thrown: true };
    let big = 0, small = 0, aloft = false, quiet = 0, since = 9;
    const wet = (x, z) => pools.some(p => within(p, x, z));
    // `own`: drawn whole, over whatever else is on the water; the others join into one wake. `wait`: seconds until it begins.
    const ring = (x, z, far, thick, life, own = false, little = false, wait = 0) => { const q = rings[little ? BIG + (small = (small + 1) % SMALL) : big = (big + 1) % BIG]; Object.assign(q, { x, z, far, thick, life, own, age: -wait }); };
    // Three sizes, and the order among them: a few big ones that stay low, some middling, and many small ones that go high and far.
    const drop = (x, y, z, vx, vy, vz, k) => {
      const a = rand(), s = a < 0.19 ? 2 : a < 0.6 ? 1 : 0, d = take(s ? tears : balls), go = [1.15, 0.95, 0.72][s];
      d.on = true; d.size = [0.025, 0.048, 0.080][s] * lerp(0.75, 1, k) * (s ? 0.85 + rand() * 0.3 : 0.6 + rand() * 0.8); d.vx = vx * go; d.vy = vy * go; d.vz = vz * go; d.fall = lerp(7.5, 9, k); d.n.position.x = x; d.n.position.y = y; d.n.position.z = z;
    };
    // How high a bit of the sheet stands, from when it is thrown (0) until it is back in the water (1): up fast, down slower.
    const rise = u => u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u ** 0.48);
    // Round crests, one unlike the next, with narrow gaps between.
    const lobes = (d, seed, k) => { const w = lerp(0.24, 0.46, k); return Math.sqrt(Math.abs(Math.sin(d / w * Math.PI + seed + 0.9 * Math.sin(d * 3.1 + seed)))) * (0.80 + 0.20 * Math.sin(d * 7.3 + seed * 2.1)); };

    return {
      env, drops, wet, feet, crown,
      // `wheels`: where each touches the ground now, x y z and then the next one's. `air`: he is off the ground. Says whether he is too wet to kick up dust.
      update(dt, wheels, yaw, air, top, calm) {
        let near = false, moved = 0, any = false; quiet -= dt;
        for (const p of pools) if (wheels && Math.hypot(p[0] - wheels[0], p[1] - wheels[2]) < 9) near = true;
        if (near) hear.near();
        const down = aloft && !air, sin = Math.sin(yaw), cos = Math.cos(yaw); aloft = !!air;
        for (let i = 0; i < 2; i++) {
          const f = feet[i], side = i ? -1 : 1, ox = cos * side, oz = -sin * side; for (const c of f.cols) { c.age += dt; if (c.end) c.cut += dt; }
          if (!wheels) { f.known = f.wet = false; continue; }
          const x = wheels[i * 3], y = wheels[i * 3 + 1], z = wheels[i * 3 + 2], step = f.known ? Math.hypot(x - f.x, z - f.z) : 0, was = f.wet, jumped = step > 1.2, fromX = f.x, fromZ = f.z;
          f.x = x; f.y = y; f.z = z; f.known = true; f.wet = near && !air && wet(x, z); if (f.wet) any = true; moved = Math.max(moved, step);
          const speed = step / Math.max(dt, 1e-3), k = clamp((speed / top - 0.85) / 1.15), hit = smooth(0.25, 0.8, speed / top), put = (px, pz, age, h) => f.cols.push({ x: px, z: pz, y, ox, oz, age, h, k, d: f.run, life: lerp(0.16, 0.135, k), throws: -1, end: 0, cut: 0 });
          if (jumped) { f.cols.length = 0; f.gone = 0; continue; }
          if (!f.wet) { if (was && f.cols.length) { put(x, z, 0, 0); for (const c of f.cols) if (!c.end) c.end = f.run + 0.01; } f.gone = 0; continue; }
          if (down) continue;
          if (!was) {
            f.run = 0; f.left = 0.03 + rand() * 0.05; f.gone = i * lerp(0.28, 0.42, k); put(fromX, fromZ, dt, 0);
            if (speed > 0.15 * top) ring(x, z, lerp(0.45, 0.8, k), 0.95, lerp(0.95, 1.1, k));
            if (hit > 0 && quiet <= 0) { hear.splash(lerp(0.5, 1, k), lerp(1.15, 0.95, k)); quiet = 0.35; } f.heard = 0;
          }
          // The sheet grows by as much as he has moved. It stands highest just after he goes in.
          const fine = lerp(0.03, 0.05, k);
          if (!calm && hit > 0) for (let n = Math.max(1, Math.ceil(step / fine)), j = 1; j <= n && step > 1e-4; j++) {
            const t = j / n; f.run += step / n; put(lerp(fromX, x, t), lerp(fromZ, z, t), dt * (1 - t), lerp(0.115, 0.27, k) * hit * smooth(0, 0.07, f.run) * (1 + 0.35 * (1 - smooth(0.12, 0.5, f.run))));
            if ((f.left -= step / n) <= 0) { f.left = lerp(0.14, 0.12, k) * (0.6 + rand() * 0.8); f.cols[f.cols.length - 1].throws = f.run < 0.3 ? 2 : 1; }
          }
          f.gone += step; f.heard += step; const every = lerp(0.55, 0.85, k);
          if (f.gone > every) { f.gone -= every; const t = step > 0 ? clamp(1 - f.gone / step) : 1; ring(lerp(fromX, x, t), lerp(fromZ, z, t), lerp(0.36, 0.62, k) * (0.85 + rand() * 0.3), lerp(0.9, 1, k), lerp(0.8, 1, k)); }
          if (f.heard > 1.1 && quiet <= 0) { f.heard = 0; quiet = 0.28; if (hit > 0) hear.splash(lerp(0.3, 0.55, k), lerp(1.3, 1.1, k)); }
        }
        since = any ? 0 : since + moved;

        // The sheets. Their lobes deepen as they age: a sheet comes apart from the top down.
        for (const f of feet) {
          while (f.cols.length && f.cols[0].age > f.cols[0].life && (f.cols.length < 2 || f.cols[1].age > f.cols[1].life)) f.cols.shift();
          f.sheet.begin(f.x, 0, f.z);
          for (let j = f.cols.length - 1; j >= 0; j--) {
            const c = f.cols[j], u = c.age / c.life, h = c.h * rise(u) * (1 - lerp(0.30, 1, clamp(u * 2)) * (1 - lobes(c.d, f.seed, c.k))) * (c.end ? smooth(0, 0.12 + c.cut * 4, c.end - c.d) : 1), off = 0.03 + lerp(0.007, 0.016, c.k) * Math.sin(c.d * 22 + f.seed) + c.age * lerp(0.5, 1.1, c.k);
            f.sheet.col(c.x + c.ox * off, c.y, c.z + c.oz * off, c.ox, c.oz, h);
            // At its height it lets go of its drops.
            if (c.throws > 0 && u > 0.22) { const way = lerp(0.55, 1.3, c.k); for (; c.throws > 0; c.throws--) { const out = way * (0.6 + rand() * 0.8), along = top * (0.06 + 0.24 * c.k) * (0.5 + rand() * 0.7); drop(c.x + c.ox * (off + FLARE * h), c.y + h, c.z + c.oz * (off + FLARE * h), c.ox * out + sin * along, lerp(0.75, 2.0, c.k) * (0.6 + rand() * 0.7), c.oz * out + cos * along, c.k); } }
          }
          f.sheet.end();
        }

        // Down from a hop: one crown round both wheels, and three rings, one after the other, from between them. Not quite round
        // one middle, or they come apart in step.
        if (down && any) {
          const x = (feet[0].x + feet[1].x) / 2, z = (feet[0].z + feet[1].z) / 2; ring(x, z, 0.95, 1, 1.2, true); ring(x + 0.05, z, 0.66, 0.85, 1.05, true, false, 0.085); ring(x, z - 0.06, 0.40, 0.7, 0.9, true, false, 0.185); hear.splash(1.1, 0.9);
          if (!calm) { crown.age = 0; crown.thrown = false; crown.x = x; crown.z = z; crown.y = wheels[1]; const first = rand() * TAU; let a = first; crown.points = Array.from({ length: 8 }, (_, i) => { const p = { a, h: 0.62 + rand() * 0.38, w: 0 }; a += TAU / 8 * (0.8 + rand() * 0.4); return p; }); }
        }
        crown.age += dt; crown.begin(crown.x, 0, crown.z);
        if (crown.age < 0.34) {
          const t = crown.age, H = 0.29 * (t < 0.07 ? Math.sin(t / 0.07 * Math.PI / 2) : 1 - smooth(0.11, 0.32, t)), R = lerp(0.235, 0.40, 1 - (1 - clamp(t / 0.34)) ** 2);
          for (let i = 0; i < 49; i++) { const a = TAU * i / 48; let tall = 0.42; for (const p of crown.points) { const d = Math.abs(SK.math.turn(a - p.a)); tall = Math.max(tall, lerp(0.42, p.h, Math.max(0, 1 - d / 0.40) ** 1.3)); } crown.col(crown.x + Math.sin(a) * R, crown.y, crown.z + Math.cos(a) * R, Math.sin(a), Math.cos(a), H * lerp(tall, tall * tall, clamp(t / 0.2))); }
          if (!crown.thrown && t > 0.05) { crown.thrown = true; for (const p of crown.points) for (let n = rand() < 0.5 ? 2 : 1; n; n--) { const a = p.a + (rand() - 0.5) * 0.2, out = 0.55 + rand() * 0.6, r = R + FLARE * H * p.h; drop(crown.x + Math.sin(a) * r, crown.y + H * p.h, crown.z + Math.cos(a) * r, Math.sin(a) * out, 0.9 + rand() * 1.1, Math.cos(a) * out, 0.5); } }
        }
        crown.end();

        for (const d of drops) {
          if (!d.on) continue;
          const p = d.n.position; d.vy -= d.fall * dt; p.x += d.vx * dt; p.y += d.vy * dt; p.z += d.vz * dt;
          if (p.y < 0.02 && d.vy < 0) {
            d.on = d.n.visible = false; if (d.size < 0.032) continue;
            if (wet(p.x, p.z)) { if (d.size > 0.042 && !rings.some(q => q.own && q.age < 0.3 && Math.hypot(q.x - p.x, q.z - p.z) < 0.3)) ring(p.x, p.z, 0.05 + d.size, 0.55, 0.5, true, true); } else { const q = take(damp); q.on = true; q.age = 0; q.size = d.size * 1.7; q.n.position.x = p.x; q.n.position.y = 0.0275; q.n.position.z = p.z; }
            continue;
          }
          // Long in the way it flies, round at the top of its arc.
          const flat = Math.hypot(d.vx, d.vz), long = Math.min(1.45, 1 + Math.hypot(flat, d.vy) * 0.14), s = d.size; d.n.visible = true;
          d.n.rotation.y = Math.atan2(d.vx, d.vz); d.n.rotation.x = Math.atan2(flat, d.vy); d.n.scale.x = d.n.scale.z = s / Math.sqrt(long); d.n.scale.y = s * long;
        }
        // Dark spots on dry ground, that dry from the edge.
        for (const q of damp.list) { if (!q.on) continue; q.age += dt; const t = q.age / 0.9; q.on = q.n.visible = t < 1; q.n.scale.x = q.n.scale.y = q.n.scale.z = q.size * smooth(0, 0.05, t) * Math.sqrt(Math.max(0, 1 - t * t)); q.n.glow = 0.85; }
        // x, z, how far out, and in one number how old (whole thousandths), how thick (the rest), and by its sign whether it is drawn whole.
        let count = 0;
        for (const q of rings) {
          q.age += dt; const t = q.age / q.life; if (t < 0 || t >= 1) continue;
          const o = count++ * 4; spots[o] = q.x; spots[o + 1] = q.z; spots[o + 2] = 0.03 + q.far * (1 - (1 - t) ** 2); spots[o + 3] = (Math.floor(t * 1000) + 0.99 * q.thick * (1 - 0.45 * t)) * (q.own ? -1 : 1);
        }
        env.count = count; return any || since < 1.5;
      }
    };
  };
  SK.puddles = { create, shore, within, RINGS };
})();
