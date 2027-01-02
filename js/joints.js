// What a human arm can do, for everybody in the market. Whatever a pose asks for, the arm that is drawn comes out of here: a hand is given a
// place, and the shoulder, elbow, forearm and wrist between body and hand never go further than a person's do. A pose that is fine stays
// exactly as it was. One that is not gets, in this order: another elbow, as near as can be to where an elbow would hang by itself; a wrist
// turned only as far as wrists turn; and last, a hand that falls a little short. Changes take a moment, so nothing snaps.
//
// Everything here is as a LEFT arm in the chest's own frame: x out to its side, y up, z ahead. A right arm is mirrored by whoever asks.
//
// The ranges are those of healthy adults: Soucie et al. 2010 (the CDC's range of motion study), the American Academy of Orthopaedic Surgeons'
// table, and for how far an upper arm turns about itself in each direction, Wang et al. 1998. They are written out with their sources in the
// check that goes through every animation (3d-animation-studio, projects/021-soko-joints), which measures what is drawn and knows nothing of this file.
(() => {
  "use strict";
  const SK = window.SK, { clamp, smooth, damp, span } = SK.math, PI = Math.PI, R = PI / 180, TAU = PI * 2;
  const FOLDED = Math.cos(149 * R), ELBOW = 149 * R, UP_ = 89 * R, DOWN_ = 81 * R, PALM = 79 * R, BACK = 69 * R, THUMB = 20 * R, LITTLE = 30 * R; // elbow; palm turned up and down; wrist to the palm, to the back, to the thumb, to the little finger
  // How high an upper arm goes, by direction: from straight out (0) by way of ahead (90) and across (180) to back (270).
  const CONE = [[0, 180], [60, 180], [90, 172], [115, 150], [135, 110], [155, 60], [180, 45], [210, 35], [235, 45], [270, 60], [295, 75], [315, 95], [335, 150], [360, 180]];
  const HIGH = new Float32Array(121); for (let i = 0, k = 0; i <= 120; i++) { while (i * 3 > CONE[k + 1][0]) k++; const [x, p] = CONE[k], [y, q] = CONE[k + 1]; HIGH[i] = (p + (q - p) * (i * 3 - x) / (y - x)) * R; }
  const high = a => { a = (a / TAU + 1) * 120 % 120; const i = Math.floor(a); return HIGH[i] + (HIGH[i + 1] - HIGH[i]) * (a - i); };
  // How far it turns about itself: for eight directions, where the forearm points turned all the way in and all the way out.
  const at = (az, el) => [Math.cos(az * R) * Math.sin(el * R), -Math.cos(el * R), Math.sin(az * R) * Math.sin(el * R)], UP = at(75, 170), MID = at(50, 60);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => span(a[0], a[1], a[2]) || 1;
  const Z = (() => { const v = [-0.35, 0.3, 0.9], d = dot(v, MID), w = v.map((x, i) => x - MID[i] * d), l = len(w); return w.map(x => x / l); })();
  // The turn of forearm f about upper arm u, told from the middle of what an arm does (so that it never jumps anywhere an arm can go).
  const about = (ux, uy, uz, fx, fy, fz) => {
    const kx = MID[1] * uz - MID[2] * uy, ky = MID[2] * ux - MID[0] * uz, kz = MID[0] * uy - MID[1] * ux, c = MID[0] * ux + MID[1] * uy + MID[2] * uz, q = (kx * Z[0] + ky * Z[1] + kz * Z[2]) / (1 + c + 1e-6);
    const zx = Z[0] * c + ky * Z[2] - kz * Z[1] + kx * q, zy = Z[1] * c + kz * Z[0] - kx * Z[2] + ky * q, zz = Z[2] * c + kx * Z[1] - ky * Z[0] + kz * q; // Z carried from MID to u by the shortest way
    return Math.atan2((zy * fz - zz * fy) * ux + (zz * fx - zx * fz) * uy + (zx * fy - zy * fx) * uz, zx * fx + zy * fy + zz * fz);
  };
  const TURNS = [[at(0, 8), [-1, 0, -0.10], [1, 0, 0.45]], [at(270, 45), [-1, -0.15, 0.1], [0.8, -0.42, 0.42]], [at(0, 90), [0, -0.94, 0.34], [0, 1, 0]], [at(90, 90), [-0.87, -0.50, 0], [0.64, 0.77, 0]], [at(130, 90), [-0.70, -0.45, -0.60], [0.55, 0.83, 0.1]], [at(90, 165), [-0.94, 0.1, 0.34], [0.5, 0, -0.87]], [at(0, 140), [-0.45, -0.53, 0.71], [-0.25, 0.3, -0.92]], [at(320, 80), [-0.3, -0.94, 0.2], [0.1, 1, 0]]].map(([u, a, b]) => { let i = about(...u, ...a); const o = about(...u, ...b); while (i < o) i += TAU; while (i - o > TAU) i -= TAU; return [...u, o, i]; });
  let LO = 0, HI = 0; const turns = (x, y, z) => { let a = 0, b = 0, w = 0; for (const t of TURNS) { const k = Math.exp(7 * (x * t[0] + y * t[1] + z * t[2] - 1)); a += t[3] * k; b += t[4] * k; w += k; } LO = a / w; HI = b / w; };
  // Asked for every arm in every picture, so worked out once, every three degrees: `el` up from hanging, `az` round from straight out.
  const FROM = new Float32Array(121 * 61), UPTO = new Float32Array(121 * 61); for (let i = 0; i <= 120; i++) for (let j = 0; j <= 60; j++) { turns(...at(i * 3, j * 3)); FROM[i * 61 + j] = LO; UPTO[i * 61 + j] = HI; }
  const range = (el, az) => { const x = (az / TAU + 1) * 120 % 120, y = el / PI * 59.999, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = i * 61 + j, a = (1 - u) * (1 - v), b = (1 - u) * v, c = u * (1 - v), d = u * v; LO = FROM[k] * a + FROM[k + 1] * b + FROM[k + 61] * c + FROM[k + 62] * d; HI = UPTO[k] * a + UPTO[k + 1] * b + UPTO[k + 61] * c + UPTO[k + 62] * d; };
  const wrap = a => a - TAU * Math.round(a / TAU), slack = bent => Math.max(0, 30 * R - bent) * 3; // an arm nearly straight turns as one piece, and its shoulder has room to spare

  // ---- One try: the elbow `phi` round from where the pose wants it ----
  let tx = 0, ty = 0, tz = 0, bx = 0, by = 0, bz = 0, ox = 0, oy = 0, oz = 0, along = 0, off = 0, la = 0, lb = 0, L = 0, bent = 0, ux = 0, uy = 0, uz = 0, fx = 0, fy = 0, fz = 0, el = 0, lim = 0, upward = false, over = 0, sup = 0, far = 0, side = 0, reach = 0, loose = 0, loosePalm = 0, room = 0, G = null, Q = null;
  const elbow = phi => {
    const c = Math.cos(phi) * off, s = Math.sin(phi) * off; ux = (tx * along + bx * c + ox * s) / la; uy = (ty * along + by * c + oy * s) / la; uz = (tz * along + bz * c + oz * s) / la;
    fx = (tx * L - ux * la) / lb; fy = (ty * L - uy * la) / lb; fz = (tz * L - uz * la) / lb;
  };
  // How far the shoulder is out of its range: in reach (`lim`) and in turn (`over`, signed).
  const shoulder = () => {
    el = Math.acos(clamp(-uy, -1, 1)); lim = over = 0; room = 1; const az = Math.atan2(uz, ux);
    if (el > 0.2) { const v = el - high(az); if (v <= 0) room = Math.min(room, -v); else { const w = Math.acos(clamp(ux * UP[0] + uy * UP[1] + uz * UP[2], -1, 1)) - 25 * R; upward = w < v; lim = Math.max(0, upward ? w : v); } }
    if (bent > 15 * R) { const d = ux * fx + uy * fy + uz * fz; range(el, az); let t = about(ux, uy, uz, fx - ux * d, fy - uy * d, fz - uz * d); t -= TAU * Math.round((t - (LO + HI) / 2) / TAU); const k = slack(bent); over = t > HI + k ? t - HI - k : t < LO - k ? t - LO + k : 0; room = Math.min(room, Math.min(HI + k - t, t - LO + k) * Math.sin(bent)); }
    return lim + Math.abs(over);
  };
  // The hand on that forearm: how far its palm is turned up (`sup`), how far the wrist is bent (`far`) and which way (`side`), and how far it could go that way (`reach`).
  let hx = 0, hy = 0, hz = 0, ix = 0, iy = 0, iz = 0, jx = 0, jy = 0, jz = 0;
  const wrist = () => {
    const g = G, q = Q, c = g[0] * fx + g[1] * fy + g[2] * fz, kx = g[1] * fz - g[2] * fy, ky = g[2] * fx - g[0] * fz, kz = g[0] * fy - g[1] * fx, e = (kx * q[0] + ky * q[1] + kz * q[2]) / (1 + c + 1e-6);
    hx = q[0] * c + ky * q[2] - kz * q[1] + kx * e; hy = q[1] * c + kz * q[0] - kx * q[2] + ky * e; hz = q[2] * c + kx * q[1] - ky * q[0] + kz * e; // the palm with the wrist straight
    const x = hy * fz - hz * fy, y = hz * fx - hx * fz, z = hx * fy - hy * fx, d = ux * fx + uy * fy + uz * fz; let vx = fx * d - ux, vy = fy * d - uy, vz = fz * d - uz; const l = 1 / (span(vx, vy, vz) || 1); vx *= l; vy *= l; vz *= l;
    ix = vx; iy = vy; iz = vz; jx = fy * vz - fz * vy; jy = fz * vx - fx * vz; jz = fx * vy - fy * vx;
    sup = Math.atan2(-(x * jx + y * jy + z * jz), x * ix + y * iy + z * iz);
    far = Math.acos(clamp(c, -1, 1)); const p = g[0] * hx + g[1] * hy + g[2] * hz, t = g[0] * x + g[1] * y + g[2] * z; side = Math.atan2(t, p); reach = edge(side);
    const k = slack(bent) + loosePalm; return Math.max(0, sup - UP_ - k, -sup - DOWN_ - k) + Math.max(0, far - reach);
  };
  const edge = a => { const c = Math.cos(a), s = Math.sin(a); return 1 / span(c / (c > 0 ? PALM : BACK), s / (s > 0 ? THUMB : LITTLE)) + loose; };
  const SPEED = 7, STEPS = 24; // how fast an elbow swings round at most, in turns of the arm (radians a second)

  // A wrist that can't be helped by any elbow is not worth lifting one for.
  const much = w => w < 0.35 ? w * 3 : 1.05 + (w - 0.35) * 0.5;
  const square = (x, y, z) => { const k = x * tx + y * ty + z * tz; bx = x - k * tx; by = y - k * ty; bz = z - k * tz; const l = span(bx, by, bz); if (l < 1e-4) return false; bx /= l; by /= l; bz /= l; return true; };
  // What is remembered of one arm. All of it is named at once: the browser is quicker with records of one shape.
  const arms = () => ({ begun: false, fresh: false, u: [0, 0, 0], f: [0, 0, 0], d: [0, 0, 0], was: [0, 0, 0], now: [0, 0, 0], at: [0, 0, 0, 0, 0, 0], room: 0, looked: 0, to: 0, c: 0, step: 9, turn: 9, sup: 0, wx: 0, wy: 0, sup0: 0, wx0: 0, wy0: 0, hand: false, off: 0, short: 0, loose: 0, looseRoll: 0, went: null, end: null, most: 0, cuts: 0, px: 0, pz: 0, want: [0, 0, 0] });

  // The arm of `st` (from `arms`): from a shoulder to a hand at `d`, upper arm `a` and forearm `b` long, its elbow towards `pole`. `g` and `q`, for who has wrists: where the
  // fingers point and the palm faces; both are changed if a wrist can't. `cloth(ux, uy, uz, fx, fy, fz)`, if given: metres of that arm inside the body. dt 0: the same moment again.
  // Comes out in st.u and st.f, two directions; st.short: metres the hand is from where it was wanted.
  // st.loose: how much further (radians) this wrist may go, for a few poses that were chosen as they are (`wrists` in the cast); st.looseRoll: the same for its palm (`palms`).
  const arm = (st, d, a, b, pole, dt, g, q, cloth) => {
    la = a; lb = b; G = g; Q = q; loose = st.loose; loosePalm = st.looseRoll; const least = Math.sqrt(a * a + b * b + 2 * a * b * FOLDED), near = least * least - d[0] * d[0] - d[1] * d[1];
    // A hand that would pass through its own shoulder goes round the front of it.
    const z = near > 0 && d[2] > -0.1 ? Math.max(d[2], Math.sqrt(near)) : d[2], want = span(d[0], d[1], z) || 1e-3; L = clamp(want, least, a + b - 0.0015);
    tx = d[0] / want; ty = d[1] / want; tz = z / want; along = (a * a - b * b + L * L) / (2 * L); off = Math.sqrt(Math.max(0, a * a - along * along)); bent = Math.acos(clamp((L * L - a * a - b * b) / (2 * a * b), -1, 1));
    // Most arms hang at their ease. One that had room to spare at the last full look, and has hardly moved since, needs no other.
    if (!g && st.room > 0 && st.c === 0 && !st.fresh && 8 * span(d[0] - st.at[0], d[1] - st.at[1], d[2] - st.at[2]) + 4 * span(pole[0] - st.at[3], pole[1] - st.at[4], pole[2] - st.at[5]) < st.room && square(pole[0], pole[1], pole[2])) {
      const w = dt > 0 ? st.now : st.was, step = dt > 0 ? SPEED * dt : st.step;
      if (step > 1.5 || w[0] * bx + w[1] * by + w[2] * bz > 1 - step * step * 0.45) {
        if (dt > 0) { st.was[0] = w[0]; st.was[1] = w[1]; st.was[2] = w[2]; st.step = step; st.d[0] = d[0]; st.d[1] = d[1]; st.d[2] = d[2]; }
        ox = oy = oz = 0; elbow(0); st.now[0] = bx; st.now[1] = by; st.now[2] = bz; st.u[0] = ux; st.u[1] = uy; st.u[2] = uz; st.f[0] = fx; st.f[1] = fy; st.f[2] = fz; st.short = span(tx * L - d[0], ty * L - d[1], tz * L - d[2]); return st;
      }
    }
    // By itself an elbow hangs: down, a little out and back.
    square(0.35, -1, -0.35) || square(1, 0, 0); const nx = bx, ny = by, nz = bz; square(pole[0], pole[1], pole[2]) || (bx = nx, by = ny, bz = nz);
    ox = ty * bz - tz * by; oy = tz * bx - tx * bz; oz = tx * by - ty * bx;
    const jumped = !st.begun || st.fresh || span(d[0] - st.d[0], d[1] - st.d[1], d[2] - st.d[2]) > Math.max(0.20, 7 * dt); st.begun = true;
    if (dt > 0 || jumped) { st.was[0] = st.now[0]; st.was[1] = st.now[1]; st.was[2] = st.now[2]; st.step = jumped ? 9 : SPEED * dt; st.sup0 = st.sup; st.wx0 = st.wx; st.wy0 = st.wy; st.turn = jumped || !st.hand ? 9 : 13 * dt; st.fresh = false; st.d[0] = d[0]; st.d[1] = d[1]; st.d[2] = d[2]; }

    // Is the elbow all right where the pose wants it? Else the best one there is.
    elbow(0); const bad = shoulder() + (g ? wrist() : 0); st.room = bad > 0 ? 0 : room; if (bad <= 1e-3) st.looked = 0; for (let i = 0; i < 3; i++) { st.at[i] = d[i]; st.at[i + 3] = pole[i]; }
    if (dt > 0 || jumped) {
      let to = 0;
      if (bad > 1e-3) {
        const home = Math.atan2(nx * ox + ny * oy + nz * oz, nx * bx + ny * by + nz * bz), k = smooth(0, 0.35, bad), cost = p => { elbow(p); const v = shoulder() * 8 + (g ? much(wrist()) : 0) + (1 - Math.cos(p - home)) * 1.4 * k + (1 - Math.cos(p)) * (1 - k) + Math.min(0.15, Math.abs(wrap(p - st.c)) * 0.1); return cloth && v < best ? v + Math.max(0, cloth(ux, uy, uz, fx, fy, fz)) * 150 : v; }; // the body is only asked about an elbow that could still win
        let best = 1e9, near = PI / STEPS; if (!jumped && st.looked > 0) { st.looked--; to = st.to; best = cost(to); near = 0.05; } else { st.looked = 5; for (let i = 0; i < STEPS; i++) { const p = i * TAU / STEPS, v = cost(p); if (v < best) { best = v; to = p; } } } // all round every sixth time, else near the last answer
        for (let s = near; s > 0.01; s /= 2) for (const p of [to - s, to + s]) { const v = cost(p); if (v < best) { best = v; to = p; } } st.to = to;
      }
      st.c = jumped ? wrap(to) : wrap(st.c + wrap(to - st.c) * damp(9, dt)); if (!to && Math.abs(st.c) < 1e-4) st.c = 0;
    }
    let phi = st.c; if (st.step < 9) { const p = Math.atan2(st.was[0] * ox + st.was[1] * oy + st.was[2] * oz, st.was[0] * bx + st.was[1] * by + st.was[2] * bz), v = wrap(phi - p); if (Math.abs(v) > st.step) phi = p + Math.sign(v) * st.step; }
    elbow(phi); { const c = Math.cos(phi), s = Math.sin(phi); st.now[0] = bx * c + ox * s; st.now[1] = by * c + oy * s; st.now[2] = bz * c + oz * s; }

    // What is still too far is held back at the joint itself.
    if (shoulder() > 1e-5) {
      if (lim > 0) { // the upper arm comes back down the way it went up
        if (upward) { const c = ux * UP[0] + uy * UP[1] + uz * UP[2], w = Math.acos(clamp(c, -1, 1)), n = 1 / (Math.sin(w) || 1), p = Math.sin(25 * R) * n, q = Math.sin(w - 25 * R) * n; ux = ux * p + UP[0] * q; uy = uy * p + UP[1] * q; uz = uz * p + UP[2] * q; } // or on up, if that is nearer
        else { const l = span(ux, uz) || 1, t = el - lim, n = Math.sin(t) / l; ux *= n; uz *= n; uy = -Math.cos(t); }
        const p = fx * ux + fy * uy + fz * uz, w = span(fx - ux * p, fy - uy * p, fz - uz * p) || 1, cb = Math.cos(bent), sb = Math.sin(bent); fx = ux * cb + (fx - ux * p) / w * sb; fy = uy * cb + (fy - uy * p) / w * sb; fz = uz * cb + (fz - uz * p) / w * sb; shoulder();
      }
      if (over) { const c = Math.cos(-over), s = Math.sin(-over), k = (ux * fx + uy * fy + uz * fz) * (1 - c), x = fx * c + (uy * fz - uz * fy) * s + ux * k, y = fy * c + (uz * fx - ux * fz) * s + uy * k, z = fz * c + (ux * fy - uy * fx) * s + uz * k; fx = x; fy = y; fz = z; }
    }
    st.u[0] = ux; st.u[1] = uy; st.u[2] = uz; st.f[0] = fx; st.f[1] = fy; st.f[2] = fz; st.short = span(ux * a + fx * b - d[0], uy * a + fy * b - d[1], uz * a + fz * b - d[2]);
    if (g) { hand(st); }
    return st;
  };
  // The wrist, as far as it goes: `G` and `Q` come out as the hand can really be held.
  const hand = st => {
    wrist(); const k = slack(bent) + loosePalm, s0 = sup, x0 = far * Math.cos(side), y0 = far * Math.sin(side); let s = sup, x = x0, y = y0;
    if (st.hand && st.turn < 9 && Math.abs(s) > UP_ + k) { const t = s + TAU * Math.round((st.sup0 - s) / TAU); s = t; } // turned right round: it stays on the side where it was, and does not flip over
    s = clamp(s, -DOWN_ - k, UP_ + k); if (far > reach) { x *= reach / far; y *= reach / far; }
    const t = st.turn; if (t < 9) { s = clamp(clamp(s, st.sup0 - t, st.sup0 + t), -DOWN_ - k, UP_ + k); x = clamp(x, st.wx0 - t, st.wx0 + t); y = clamp(y, st.wy0 - t, st.wy0 + t); const l = span(x, y), e = edge(Math.atan2(y, x)); if (l > e) { x *= e / l; y *= e / l; } }
    st.sup = s; st.wx = x; st.wy = y; st.hand = true; st.off = 0;
    if (Math.abs(wrap(s - s0)) < 1e-4 && Math.abs(x - x0) + Math.abs(y - y0) < 1e-4) return;
    // Put together again from its three bends: thumb side, palm, fingers.
    const c = Math.cos(s), n = Math.sin(s), ax = ix * c - jx * n, ay = iy * c - jy * n, az = iz * c - jz * n, px = fy * az - fz * ay, py = fz * ax - fx * az, pz = fx * ay - fy * ax, w = span(x, y), sw = w > 1e-5 ? Math.sin(w) / w : 1, cw = Math.cos(w), mx = w > 1e-5 ? x / w : 1, my = w > 1e-5 ? y / w : 0;
    const gx = fx * cw + (px * x + ax * y) * sw, gy = fy * cw + (py * x + ay * y) * sw, gz = fz * cw + (pz * x + az * y) * sw; st.off = Math.acos(clamp(gx * G[0] + gy * G[1] + gz * G[2], -1, 1));
    const e1 = (px * mx + ax * my) * cw - fx * Math.sin(w), e2 = (py * mx + ay * my) * cw - fy * Math.sin(w), e3 = (pz * mx + az * my) * cw - fz * Math.sin(w); // the bend, done to the palm
    G[0] = gx; G[1] = gy; G[2] = gz; Q[0] = e1 * mx - (ax * mx - px * my) * my; Q[1] = e2 * mx - (ay * mx - py * my) * my; Q[2] = e3 * mx - (az * mx - pz * my) * my;
  };
  // For hands that are one piece with their forearm: how far that may be turned about itself, from the palm facing straight in.
  const roll = (bentBy, v) => { const k = slack(bentBy); return clamp(v, -DOWN_ - k, UP_ + k); };
  SK.joints = { arms, arm, roll, get bent() { return bent; } };
})();
