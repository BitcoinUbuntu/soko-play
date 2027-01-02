// How the market's other people hold themselves and move. Hands and feet are put where they must be and the joints follow: a foot
// stays where it was set down and rolls from heel to toe, a hand is on its handlebar. Hips and shoulders turn against each other,
// weight goes from one leg to the other, and everybody has their own way of doing it (`style`).
// Places are in the person's own metres before `size`: x to their left, y up, z ahead.
(() => {
  "use strict";
  const SK = window.SK, { clamp, lerp, smooth, damp, random, span } = SK.math, PI = Math.PI, TAU = PI * 2;
  const WAIST = 0.93, HIP = -0.10, THIGH = 0.415, SHIN = 0.355, SOLE = 0.063, UPPER = 0.272, HAND = 0.293, SHOULDER = 0.332, DOWN = 0.58; // DOWN: the part of a step a foot is on the ground
  // Where what they ride and push is held and stood on.
  const BIKE = { grip: [0.236, 1.035, 0.262], crank: [0.300, -0.020], round: 0.105, wide: 0.105 }, BODA = { grip: [0.285, 1.045, 0.325], peg: [0.205, 0.335, 0.03] }, CART = { grip: [0.185, 0.885, 0.350] };

  // ---- Turns, as three columns ----
  const mat = () => new Float64Array(9), B = mat(), Tt = mat(), U = mat(), F = mat(), W = mat(), W2 = mat();
  const put = (m, x, y, z) => { const cx = x ? Math.cos(x) : 1, sx = x ? Math.sin(x) : 0, cy = Math.cos(y), sy = Math.sin(y), cz = z ? Math.cos(z) : 1, sz = z ? Math.sin(z) : 0; m[0] = cy * cz + sy * sx * sz; m[1] = cx * sz; m[2] = cy * sx * sz - sy * cz; m[3] = sy * sx * cz - cy * sz; m[4] = cx * cz; m[5] = sy * sz + cy * sx * cz; m[6] = sy * cx; m[7] = -sx; m[8] = cy * cx; return m; };
  const take = (r, m) => { r.x = Math.asin(clamp(-m[7], -1, 1)); r.y = Math.atan2(m[6], m[8]); r.z = Math.atan2(m[1], m[4]); };
  const mul = (o, a, b) => { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; for (let i = 0; i < 3; i++) o[c + i] = a[i] * x + a[3 + i] * y + a[6 + i] * z; } return o; };
  const undo = (o, a, b) => { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; for (let i = 0; i < 3; i++) o[c + i] = a[i * 3] * x + a[i * 3 + 1] * y + a[i * 3 + 2] * z; } return o; };
  const by = (o, m, x, y, z) => { for (let i = 0; i < 3; i++) o[i] = m[i] * x + m[3 + i] * y + m[6 + i] * z; return o; };
  const back = (o, m, x, y, z) => { for (let i = 0; i < 3; i++) o[i] = m[i * 3] * x + m[i * 3 + 1] * y + m[i * 3 + 2] * z; return o; };
  // Two bones from s to h, the joint between them towards p. `way` is 1 for an elbow and -1 for a knee; `twist` turns the lower one about itself.
  const limb = (up, low, s, h, la, lb, p, way, twist) => {
    let dx = h[0] - s[0], dy = h[1] - s[1], dz = h[2] - s[2], l = span(dx, dy, dz) || 1e-3; const len = clamp(l, 0.10, la + lb - 0.0015); dx /= l; dy /= l; dz /= l;
    const along = (la * la - lb * lb + len * len) / (2 * len), high = Math.sqrt(Math.max(0, la * la - along * along)), d = p[0] * dx + p[1] * dy + p[2] * dz;
    let bx = p[0] - d * dx, by = p[1] - d * dy, bz = p[2] - d * dz; l = 1 / (span(bx, by, bz) || 1); bx *= l; by *= l; bz *= l;
    const X = way * (dy * bz - dz * by), Y = way * (dz * bx - dx * bz), Z = way * (dx * by - dy * bx), yx = -(dx * along + bx * high) / la, yy = -(dy * along + by * high) / la, yz = -(dz * along + bz * high) / la;
    U[0] = X; U[1] = Y; U[2] = Z; U[3] = yx; U[4] = yy; U[5] = yz; U[6] = Y * yz - Z * yy; U[7] = Z * yx - X * yz; U[8] = X * yy - Y * yx; take(up.rotation, U);
    const a = -way * Math.acos(clamp((len * len - la * la - lb * lb) / (2 * la * lb), -1, 1)), c = Math.cos(a), n = Math.sin(a), ct = Math.cos(twist), st = Math.sin(twist);
    F[0] = ct; F[1] = n * st; F[2] = -c * st; F[3] = 0; F[4] = c; F[5] = n; F[6] = st; F[7] = -n * ct; F[8] = c * ct; take(low.rotation, F);
  };
  // An arm, the same way, inside what a human one can do (js/joints.js). `to` and `p` are from the waist, in the body's own frame.
  const D = [0, 0, 0], E = [0, 0, 0], trunk = { top: null, k: 1, m: 1, wide: 0.16 };
  // How far out a top comes, by height and direction: measured once from its shape.
  const ROWS = 24, COLS = 24, tops = new Map(), spoke = (x, z) => Math.floor((Math.atan2(x, z) / TAU + 1) * COLS) % COLS;
  const top = g => {
    let t = tops.get(g); if (t) return t; const V = g.data, F = SK.kit.FLOATS, I = g.index; tops.set(g, t = { y0: 1e9, y1: -1e9, most: 0, r: new Float32Array(ROWS * COLS) }); for (let v = 1; v < V.length; v += F) { t.y0 = Math.min(t.y0, V[v]); t.y1 = Math.max(t.y1, V[v]); }
    for (let i = 0; i < I.length; i += 3) for (let u = 0; u <= 5; u++) for (let w = 0; w <= 5 - u; w++) { const q = [0, 1, 2].map(k => (V[I[i] * F + k] * u + V[I[i + 1] * F + k] * w + V[I[i + 2] * F + k] * (5 - u - w)) / 5), o = Math.min(ROWS - 1, Math.floor((q[1] - t.y0) / (t.y1 - t.y0) * ROWS)) * COLS + spoke(q[0], q[2]), r = span(q[0], q[2]); t.r[o] = Math.max(t.r[o], r); t.most = Math.max(t.most, r); }
    return t;
  };
  const inside = (x, y, z) => { const t = trunk.top, h = (y - t.y0) / (t.y1 - t.y0) * ROWS, r = Math.sqrt(x * x + z * z) / trunk.k; return h < 0 || h >= ROWS || r > t.most || y > 0.43 ? -1 : (t.r[Math.floor(h) * COLS + spoke(x * trunk.m, z)] - r) * trunk.k; }; // metres
  const girth = (x, y, z, X, Y, Z) => { let v = 0; for (let i = 0; i < 4; i++) { const k = HAND * (i < 3 ? i * 0.35 : 1.25); v = Math.max(v, 0.012 + inside(trunk.wide + x * UPPER + X * k, SHOULDER + y * UPPER + Y * k, z * UPPER + Z * k)); } return v; };
  const arm = (p, a, to, lower, pole, twist) => {
    const m = a.m, J = SK.joints, st = a.joints || (a.joints = J.arms()); back(D, Tt, to[0] - S[0], to[1] - S[1], to[2] - S[2]); back(E, Tt, pole[0], pole[1], pole[2]); D[0] *= m; E[0] *= m; trunk.wide = a.wide; trunk.top = top(p.torso.geometry); trunk.k = p.torso.scale.x; trunk.m = m;
    // No hand flies: faster than people move, it comes after. Only at a cut, where somebody is all at once somewhere else, it is there too.
    { const o = st.went || (st.went = [D[0], D[1], D[2]]); const x = D[0] - o[0], y = D[1] - o[1], z = D[2] - o[2], far = Math.sqrt(x * x + y * y + z * z), most = (p.gently ? 2.6 : 5) * p.dt; if (far > most && far < 0.80) { const k = most / far; D[0] = o[0] + x * k; D[1] = o[1] + y * k; D[2] = o[2] + z * k; } if (far >= 0.80) st.px = st.pz = 0; }
    // How far the clothes push it out (px, pz) is kept from one picture to the next, and is no part of that speed: a hand on a hip trembled. It comes back in only where it has room.
    const w = st.want, moved = span(D[0] - w[0], D[1] - w[1], D[2] - w[2]), bx = D[0], bz = D[2], px = st.px, pz = st.pz; w[0] = D[0]; w[1] = D[1]; w[2] = D[2]; let free = 0;
    // A hand that belongs behind the back and was pushed out in front would rest against the belly for ever, its forearm through the body: it forgets the push and goes home.
    if (!(bz < -0.06 && bz + pz > -0.02)) { D[0] += px; D[2] += pz; }
    for (let go = 0; go < 6; go++) {
      J.arm(st, D, UPPER, lower, E, go ? 0 : p.dt, null, null, girth); const { u, f } = st; if (go === 5) break;
      // Fingers, or the middle of a forearm, that would end up in the body or in a wide smock take the whole hand out with them. Hands behind the back belong close: there only the fingers count.
      let t = 0, x = 0, z = 0, v = -1; for (let i = 0; i < (bz < -0.06 ? 1 : 3); i++) { const l = i ? lower * (0.35 + i * 0.25) : lower + 0.065, X = trunk.wide + u[0] * UPPER + f[0] * l, Y = SHOULDER + u[1] * UPPER + f[1] * l, Z = u[2] * UPPER + f[2] * l, d = inside(X, Y, Z) + (i ? -0.006 : 0.002); if (!i || d > v) { v = d; x = X; z = Z; t = l; } } free = -0.005 - v; if (v <= 0) break;
      const k = v * 1.3 * Math.min(1.8, lower / t) / Math.max(0.05, Math.sqrt(x * x + z * z)); D[0] += clamp(x * k, -0.08, 0.08); D[2] += clamp(z * k, -0.08, 0.08);
    }
    { const x = D[0] - bx, z = D[2] - bz; const far = span(x - px, z - pz); if (far > 2e-4) { const k = st.begun && moved < 0.3 ? Math.max(damp(20, p.dt), 1 - 0.004 / far) : 1; st.px = px + (x - px) * k; st.pz = pz + (z - pz) * k; D[0] = bx + st.px; D[2] = bz + st.pz; J.arm(st, D, UPPER, lower, E, 0, null, null, girth); } else if (free > 0 && (px || pz)) { const l = span(px, pz), k = Math.max(0, l - Math.min(free, moved + 0.06 * p.dt)) / l; st.px *= k; st.pz *= k; } }
    const { u, f } = st; for (let i = 0; i < 3; i++) st.went[i] = u[i] * UPPER + f[i] * lower; st.went[0] -= D[0] - bx; st.went[2] -= D[2] - bz;
    // As `limb` turns them, from the two directions that are known by now.
    by(E, Tt, m * u[0], u[1], u[2]); by(D, Tt, m * f[0], f[1], f[2]); const ux = E[0], uy = E[1], uz = E[2]; let X = D[1] * uz - D[2] * uy, Y = D[2] * ux - D[0] * uz, Z = D[0] * uy - D[1] * ux; const l = 1 / (span(X, Y, Z) || 1); X *= l; Y *= l; Z *= l;
    U[0] = X; U[1] = Y; U[2] = Z; U[3] = -ux; U[4] = -uy; U[5] = -uz; U[6] = Z * uy - Y * uz; U[7] = X * uz - Z * ux; U[8] = Y * ux - X * uy; take(a.up.rotation, U);
    const bent = J.bent, q = m * J.roll(bent, SK.math.turn(m * twist)), c = Math.cos(bent), n = -Math.sin(bent), ct = Math.cos(q), sn = Math.sin(q);
    F[0] = ct; F[1] = n * sn; F[2] = -c * sn; F[3] = 0; F[4] = c; F[5] = n; F[6] = sn; F[7] = -n * ct; F[8] = c * ct; take(a.fore.rotation, F);
  };
  // Never quite the same twice: slow waves that do not keep time with each other. About -1 to 1.
  // Asked for thousands of times in a picture: the sine comes from a table, right to a millionth.
  const SINE = new Float64Array(2050); for (let i = 0; i < 2050; i++) SINE[i] = Math.sin(i / 2048 * TAU);
  const sine = a => { a = a / TAU; a = (a - Math.floor(a)) * 2048; const i = a | 0; return SINE[i] + (SINE[i + 1] - SINE[i]) * (a - i); };
  const drift = (t, s) => (sine(t + s * 7.1) + sine(t * 0.618 + s * 3.7) * 0.8 + sine(t * 1.73 + s * 5.3) * 0.45) / 1.9;

  // ---- What hands do when they have nothing to do: x out to their own side, y and z from the waist, where the elbow points, and the hand's own turn ----
  const HANDS = {
    hip: [0.198, 0.005, 0.050, 1, -0.10, -0.55, 0.5], clasp: [0.017, -0.121, 0.193, 0.638, -0.914, -0.287, 0.6], back: [0.04, -0.067, -0.203, 1.019, 0.057, -0.305, 0.215],
    chin: [0.012, 0.405, 0.178, 0.45, -1, 0.05, 0.4], hold: [-0.085, 0.070, 0.200, 0.9, -0.5, 0.1, 1.2], scratch: [0.172, 0.600, 0.040, 1, -0.4, 0.1, 0.6], offer: [0.300, 0.080, 0.300, 0.5, -1, -0.4, -1.1]
  };
  // Where two hands come together one lies on the other: these are the second one's. Sitting, they lie on the legs; the names with an s are for somebody in a skirt.
  Object.assign(HANDS, { clasp2: [0.046, -0.12, 0.243, 0.958, -0.709, -0.428, 0.755], back2: [0.039, -0.091, -0.184, 0.928, 0.318, -0.411, -0.141], legs: [0.13, -0.037, 0.259, 0.527, -0.437, -0.74, 0.638], knees: [0.032, 0.007, 0.386, 0.902, -0.951, -0.368, 0.699], knees2: [0.039, 0.054, 0.414, 0.897, -0.631, 0.198, 0.855],
    lap: [0.02, 0.036, 0.204, 0.732, -0.349, -0.11, 1.156], lap2: [0.056, 0.071, 0.207, 0.791, -0.185, -0.699, 1.06], legs_s: [0.105, 0.017, 0.272, 0.532, -0.577, -0.878, 1.138], lap_s: [0.042, 0.038, 0.21, 0.742, -0.865, -0.247, 1.025], lap2_s: [0.041, 0.064, 0.27, 0.387, -0.509, -0.304, 1.441] });
  const sits = (way, i, skirt) => HANDS[way + (i && way !== "legs" ? "2" : "") + (skirt && way !== "knees" ? "_s" : "")];
  const WAYS = { hang: [null, null], hipL: ["hip", null], hipR: [null, "hip"], hips: ["hip", "hip"], clasp: ["clasp", "clasp"], back: ["back", "back"], chin: ["hold", "chin"], scratch: [null, "scratch"], offer: [null, "offer"], offerL: ["offer", "hip"] };

  const MANNERS = { plain: {}, hurry: { long: 1.08, lean: 0.035, swing: 1.16, bend: 1.5, calm: 0.7 }, easy: { swing: 0.82, bounce: 0.85, lag: 1.25, out: 0.05, calm: 1.4, long: 0.96 }, straight: { lean: -0.030, swing: 0.62, bounce: 0.75, tilt: 0.3, calm: 1.3 }, springs: { bounce: 1.35, swing: 1.14, long: 1.04, calm: 0.75 }, hips: { hips: 1.30, swing: 0.90, lag: 1.2 }, stout: { lean: -0.035, wide: 0.014, out: 0.09, swing: 0.84, long: 0.94, hips: 1.15 } };
  const style = (seed, o) => {
    const r = random(Math.floor(seed * 1e4) + 17), like = o.kid ? ["hang", "hang", "hang", "scratch", "hips", "back"] : o.old ? ["back", "back", "clasp", "hang", "hipR", "chin"] : o.fem ? ["hang", "clasp", "hipL", "hipR", "clasp", "chin", "hips"] : ["hang", "hang", "hipR", "hips", "back", "chin", "scratch"];
    const own = { r, like, swing: 0.78 + r() * 0.5, odd: (r() - 0.5) * 0.36, bend: 0.08 + r() * 0.17, bounce: (o.kid ? 1.6 : o.old ? 0.6 : 0.8 + r() * 0.5), hips: (o.fem ? 1.25 : 0.75) * (0.8 + r() * 0.5), lean: (o.old ? 0.10 : 0.015) + r() * 0.045, out: 0.07 + r() * 0.16, long: (o.old ? 0.84 : 0.95) + r() * 0.12, lag: 0.25 + r() * 0.35, tilt: (r() - 0.5) * 0.09, wide: 0.075 + r() * 0.030, calm: 0.85 + r() * 0.4 };
    // And a manner that one knows them by from behind: in a hurry, taking their time, straight as a post, on springs, from the hips, or feet apart behind a belly.
    const M = MANNERS[o.stout ? "stout" : (o.kid ? ["springs", "hurry", "springs", "easy"] : o.old ? ["easy", "straight", "easy", "plain"] : o.fem ? ["hips", "straight", "hurry", "easy", "hips", "plain"] : ["hurry", "easy", "straight", "springs", "plain"])[Math.floor(random(Math.floor(seed * 1e4) + 991)() * (o.kid || o.old ? 4 : o.fem ? 6 : 5))]];
    for (const k in M) own[k] = k === "lean" || k === "wide" || k === "out" ? own[k] + M[k] : own[k] * M[k]; return own;
  };
  const make = (p, o) => Object.assign(p, {
    style: style(p.seed, o), ph: p.seed, w: 0, v: 0, jolt: { x: 0, v: 0 }, sway: { x: 0, v: 0 }, bank: 0,
    stood: { t: p.seed % 4, from: p.seed % 2 < 1 ? 1 : -1, to: p.seed % 2 < 1 ? 1 : -1, q: 1 }, does: { t: 1 + p.seed % 6, way: "hang" },
    hand: o.sit ? [0, 1].map(() => [0.10, 0.02, 0.27, 0.6, -0.4, -0.8, 1.4]) : [0, 1].map(() => [1.3, -0.20, 0.22, 0.3, -0.6, -1, 0.3]), eye: { t: 0, x: 0, y: 0, gx: 0, gy: 0 }, foot: [[0, 0, 0], [0, 0, 0]]
  });

  const S = [0, 0, 0], H = [0, 0, 0], P = [0, 0, 0], V = [0, 0, 0], G = [0, 0, 0, 0, 0, 0, 0], KNEE = [0, 0, 1];
  // A foot with its ankle `h` above the ground (or whatever it stands on), its toes turned out and its heel (up) or toes (down) tipped by `tip`.
  const foot = (p, i, x, y, z, out, tip) => {
    const m = i ? -1 : 1, L = p.leg[i], b = p.body.position, c = Math.cos(tip), n = Math.sin(tip), pz = tip > 0 ? 0.130 : -0.070;
    // It rolls about its ball or its heel, and that point stays where it is.
    y += SOLE * c + pz * n; z += pz + SOLE * n - pz * c;
    back(H, B, x - b.x, y - b.y, z - b.z); S[0] = L.th.position.x; S[1] = HIP; S[2] = 0; KNEE[0] = m * (0.10 + out * 0.6);
    limb(L.th, L.sh, S, H, THIGH, SHIN, KNEE, -1, 0);
    put(W, L.th.rotation.x, L.th.rotation.y, L.th.rotation.z); mul(W2, B, W); put(W, L.sh.rotation.x, 0, 0); mul(F, W2, W); put(W, tip, m * out, 0); undo(W2, F, W); take(L.ft.rotation, W2);
  };
  // The shoulders go where the chest takes them.
  const shoulder = (p, i, up = 0) => { const a = p.arm[i], q = by(S, Tt, a.m * a.wide, SHOULDER + up, 0); a.up.position.x = q[0]; a.up.position.y = q[1]; a.up.position.z = q[2]; return a; };
  // A hand on something real, given from the ground they stand on.
  const hold = (p, i, x, y, z, px, py, pz, twist = 0) => { const a = shoulder(p, i), b = p.body.position; back(H, B, x - b.x, y - b.y, z - b.z); P[0] = a.m * px; P[1] = py; P[2] = pz; arm(p, a, H, HAND + 0.022, P, twist); };
  // Hands go round a body, not through it: on their way a place is an angle from straight ahead, a height and a distance.
  const round = g => { const x = g[0], z = g[2]; g[0] = Math.atan2(x, z); g[2] = span(x, z); return g; };
  const flat = (p, g) => { const n = Math.sin(g[0]), c = Math.cos(g[0]), r = Math.max(g[2], 1 / span(n / (0.176 * p.arm[0].wide / 0.164), c / (0.150 * p.girth)) * smooth(0.46, 0.38, g[1])); g[0] = n * r; g[2] = c * r; return g; };
  // A hand given from the chest: seven numbers as in HANDS.
  const carry = (p, i, g, up) => { const a = shoulder(p, i, up); by(H, Tt, a.m * g[0], g[1], g[2]); by(P, Tt, a.m * g[3], g[4], g[5]); arm(p, a, H, HAND, P, -a.m * g[6]); };
  // Turns the forearm just placed about itself until the palm (the right one looks along x) faces `e` as squarely as it can.
  const palm = (a, m, e, k = 1, from = 0) => {
    const c = F[4], n = F[5]; let u = 0, v = 0; for (let i = 0; i < 3; i++) { const d = e[i] - H[i]; u += d * U[i]; v += d * (U[3 + i] * n - U[6 + i] * c); }
    let q = Math.atan2(-m * v, -m * u); if (k < 1) q = from + SK.math.turn(q - from) * k; q = m * SK.joints.roll(SK.joints.bent, SK.math.turn(m * q)); const ct = Math.cos(q), st = Math.sin(q); F[0] = ct; F[1] = n * st; F[2] = -c * st; F[6] = st; F[7] = -n * ct; F[8] = c * ct; take(a.fore.rotation, F);
  };
  // A hand put up, for somebody who asks: seven numbers as in HANDS, `k` of the way there. Some stretch, some lift it no higher than their head.
  const RAISED = [0, 0, 0, 0, 0, 0, 0];
  const raised = (p, g, k, t) => {
    const s = p.seed, high = 0.35 + (s * 3.7 % 1) * 0.65, out = s * 1.9 % 1, d = drift(t * 0.8, s) * 0.012; let q = RAISED;
    q[0] = p.arm[0].wide + lerp(0.085, 0.045, high) + out * 0.045 + d; q[1] = SHOULDER + lerp(0.495, 0.545, high) + d * 0.8; q[2] = lerp(0.10, 0.035, high) + d; q[3] = 1; q[4] = lerp(-0.75, -0.25, high); q[5] = lerp(0.05, -0.35, high); q[6] = 0; round(q);
    const e = smooth(0, 1, k), arc = Math.sin(PI * Math.min(1, k)), b = smooth(1.5, 2.0, g[0]), side = lerp(e, smooth(0, 0.55, k), b), up = lerp(e, smooth(0.38, 1, k), b); // from behind the back: round the side first, then up
    for (let j = 0; j < 7; j++) g[j] = lerp(g[j], q[j], j === 1 || j === 2 ? up : side); g[2] += arc * 0.13; g[0] -= arc * 0.45 * (1 - b); // up past the front of the shoulder, not through it
  };
  // Rolling up the sleeves: one hand takes the other arm's sleeve and pulls it up, twice, and then the other way round.
  const rolled = (p, i, g, k, t) => {
    const u = (t * 0.42 + p.seed) % 2, works = (u < 1) === !!i, q = RAISED, v = u % 1, pull = smooth(0.12, 0.30, v) - smooth(0.36, 0.44, v) + smooth(0.52, 0.72, v), e = k * smooth(0, 0.10, v) * (1 - smooth(0.92, 1, v) * 0.6);
    if (works) { q[0] = -0.200; q[1] = 0.110 + pull * 0.075; q[2] = 0.175; q[3] = 0.6; q[4] = -0.9; q[5] = 0.35; q[6] = 0.9; } else { q[0] = 0.150; q[1] = 0.030; q[2] = 0.290; q[3] = 0.8; q[4] = -0.8; q[5] = -0.5; q[6] = 0.8; }
    round(q); for (let j = 0; j < 7; j++) g[j] = lerp(g[j], q[j], e);
  };
  // An arm hanging or swinging: `a` forward from the shoulder, `e` bent at the elbow, `out` from the side.
  const hang = (g, wide, a, e, out, twist) => { const c = Math.cos(out), y1 = -Math.cos(a) * UPPER, z1 = Math.sin(a) * UPPER, y2 = -Math.cos(a + e) * HAND, z2 = Math.sin(a + e) * HAND, r = -(y1 + y2); g[0] = wide + Math.sin(out) * r - Math.max(0, z1 + z2) * 0.13; g[1] = SHOULDER + (y1 + y2) * c; g[2] = z1 + z2; g[3] = 0.25; g[4] = -0.35; g[5] = -1; g[6] = twist; return g; };

  // o: moved, metres gone since the last time; speed; look and nod, where the head wants to point; talk 0 to 1, how much they are the one speaking
  const pose = (p, dt, t, o) => {
    p.dt = dt;
    const k = p.style, b = p.body, tr = p.torso.rotation, seed = p.seed, act = p.act, size = p.size;
    const v = dt > 0 ? o.moved / dt / size : 0, was = p.v; p.v += (v - p.v) * damp(9, dt); p.turning = (p.turning || 0) + ((o.turned || 0) / Math.max(dt, 1e-3) - (p.turning || 0)) * damp(5, dt);
    const breath = Math.sin(t * 1.5 + seed), J = SK.arms.spring(p.jolt, clamp((p.v - was) / Math.max(dt, 1e-3) * -0.10, -0.35, 0.35), 6.5, 0.32, dt); // the arms are left behind, and swing on
    let look = o.look || 0, nod = o.nod || 0;
    const seen = (lx, ly, roll) => { // the head keeps its own direction whatever the chest is doing
      p.eye.gx += (look - p.eye.gx) * damp(7, dt); p.eye.gy += (nod - p.eye.gy) * damp(7, dt); const h = p.head.rotation; h.y = p.eye.gx - lx; h.x = p.eye.gy - ly; h.z = roll;
      // The neck leans after the head from the collar up: left upright, its top came out through the hair at the nape of anybody who looked down.
      if (p.neck) { const n = p.neck, d = 0.05 * n.scale.y, x = clamp(h.x, -0.3, 0.9) * 0.7, z = clamp(roll || 0, -0.3, 0.3) * 0.6; n.rotation.x = x; n.rotation.z = z; n.position.x = -Math.sin(z) * d; n.position.y = p.head.position.y - d * (1 - Math.cos(x)); n.position.z = p.head.position.z - 0.002 + Math.sin(x) * d; }
    };

    if (act === "ride") {
      p.ph += o.moved / 0.34 * 0.42; for (const w of p.wheels) w.rotation.x += o.moved / size / 0.335; p.crank.rotation.x = p.ph;
      p.bank += (clamp(p.turning * p.v * 0.09, -0.20, 0.20) - p.bank) * damp(4, dt); p.node.rotation.z = -p.bank;
      const e = clamp(p.v * 0.8), s = Math.sin(p.ph) * e; // he works at it
      b.position.x = s * 0.012; b.position.y = 1.035 + breath * 0.002; b.position.z = -0.175; b.rotation.x = 0; b.rotation.y = s * 0.05; b.rotation.z = s * 0.035; put(B, 0, b.rotation.y, b.rotation.z);
      tr.x = 0.42 + breath * 0.012 + Math.cos(p.ph * 2) * 0.012 * e; tr.y = -s * 0.07; tr.z = -s * 0.045 + p.bank * 0.3; put(Tt, tr.x, tr.y, tr.z);
      for (let i = 0; i < 2; i++) { const m = i ? -1 : 1, q = p.ph + i * PI, c = Math.cos(q), n = Math.sin(q); foot(p, i, m * BIKE.wide, BIKE.crank[0] + c * BIKE.round + 0.012, BIKE.crank[1] + n * BIKE.round - 0.075, 0.06, 0.10 + n * 0.16 + (1 - c) * 0.10); hold(p, i, m * BIKE.grip[0], BIKE.grip[1], BIKE.grip[2], 0.85, -0.65, -0.35); }
      seen(b.rotation.y + tr.y, tr.x, -tr.z - b.rotation.z + p.bank * 0.6); return;
    }
    if (act === "boda") {
      const s = drift(t * 0.35, seed); b.position.x = s * 0.018; b.position.y = 0.97; b.position.z = -0.205; b.rotation.y = s * 0.05; b.rotation.z = s * 0.03; put(B, 0, b.rotation.y, b.rotation.z);
      tr.x = 0.24 + breath * 0.014 + drift(t * 0.23, seed + 3) * 0.05; tr.y = look * 0.16; tr.z = -s * 0.05; put(Tt, tr.x, tr.y, tr.z);
      for (let i = 0; i < 2; i++) { const m = i ? -1 : 1; foot(p, i, m * BODA.peg[0], BODA.peg[1] + 0.012, BODA.peg[2] - 0.05, 0.22, i ? Math.max(0, Math.sin(t * 5.2)) * 0.16 * smooth(0.2, 0.6, drift(t * 0.21, seed + 8)) : 0); hold(p, i, m * BODA.grip[0], BODA.grip[1], BODA.grip[2], 0.9, -0.6, -0.3); }
      seen(b.rotation.y + tr.y, tr.x, k.tilt - tr.z - b.rotation.z + s * 0.05); return;
    }
    if (act === "sit") {
      // Every so often they settle differently: upright with the hands on their legs, hands together, or elbows on the knees.
      const D = p.does; D.t -= dt; if (D.t <= 0) { D.t = 7 + k.r() * 12; D.way = p.skirt ? (k.r() < 0.55 ? "lap" : "legs") : k.r() < 0.4 ? "knees" : k.r() < 0.5 ? "lap" : "legs"; }
      const s = drift(t * 0.31, seed), bow = D.way === "knees" && !p.reads ? 1 : 0; p.bow = (p.bow || 0) + (bow - (p.bow || 0)) * damp(2.4, dt);
      b.position.x = s * 0.014; const fore = !p.onto ? 0 : p.skirt ? 0.075 : clamp((p.seat / size - 0.46) * 3, 0, 0.10); // short legs on a high seat, and a skirt: nearer the edge
      b.position.y = p.seat / size + 0.10 + (p.onto ? p.skirt ? 0.030 : 0.060 : 0); /* `onto`: the legs lie on the seat, which is that much below the hip; the others were placed by eye */ if (p.skirt) p.skirt.position.y = p.onto ? 0.035 : 0; b.position.z = fore; b.rotation.y = s * 0.04; b.rotation.z = s * 0.03; put(B, 0, b.rotation.y, b.rotation.z);
      tr.x = 0.03 + p.bow * 0.42 + breath * 0.014 + (p.reads ? 0.10 : drift(t * 0.27, seed + 2) * 0.05); tr.y = look * 0.22 * (1 - p.bow * 0.5); tr.z = -s * 0.055; put(Tt, tr.x, tr.y, tr.z);
      const tap = Math.max(0, Math.sin(t * 6.1)) * 0.20 * smooth(0.25, 0.6, drift(t * 0.19, seed + 6));
      for (let i = 0; i < 2; i++) { const m = i ? -1 : 1, near = k.odd > 0 === !i; foot(p, i, m * (p.skirt ? 0.075 : 0.10 + k.out * 0.25), 0, fore + (p.skirt ? 0.42 : p.step || 0.385) + (near ? 0.045 : -0.035) * (p.skirt ? 0.4 : 1), k.out, i ? -tap : 0); }
      // An onion in the left hand and a knife in the right one: slowly along it, quickly back, and the onion turns a little each time.
      let cut = 0, back = 0; if (p.peels) { p.peeling += (p.peels - p.peeling) * damp(3, dt); p.does.way = "lap"; const u = (t * 0.62 + seed) % 1; cut = smooth(0, 0.68, u); back = smooth(0.70, 0.96, u); p.onion.rotation.y = (Math.floor(t * 0.62 + seed) + back) * 0.55; p.peel.rotation.y = -p.onion.rotation.y; p.peel.rotation.x = drift(t * 1.6, seed) * 0.16; }
      for (let i = 0; i < 2; i++) {
        if (p.peels) { const q = p.peeling, s = (cut - back) * q, g = p.hand[i], w = i ? [lerp(0.095, 0.052, q), lerp(0.045, 0.175, q) - s * 0.050, lerp(0.285, 0.330, q) - s * 0.055, 0.85, -0.55, -0.35, lerp(1.2, 0.55, q) + s * 0.25] : [lerp(0.085, 0.040, q), lerp(0.050, 0.120, q), lerp(0.275, 0.285, q), 0.85, -0.6, -0.35, 0.9], e = damp(14, dt); for (let j = 0; j < 7; j++) g[j] += (w[j] - g[j]) * e; const m = i ? -1 : 1, a = shoulder(p, i); H[0] = m * g[0]; H[1] = g[1]; H[2] = g[2]; P[0] = m * g[3]; P[1] = g[4]; P[2] = g[5]; arm(p, a, H, HAND, P, -m * g[6]); continue; }
        const g = p.hand[i], w = p.reads ? (i ? p.table ? [0.045, 0.045, 0.255, 0.55, -1, -0.5, 0] : [0.030, 0.275 + drift(t * 0.5, seed) * 0.012, 0.315, 0.55, -1, -0.5, 0] : [0.105, 0.005, 0.285, 0.6, -0.4, -0.8, 1.45]) : D.way !== "knees" && D.way !== "lap" ? p.rests || sits("legs", i, !!p.skirt) : sits(D.way, i, !!p.skirt), e = damp(3.2, dt);
        const low = !p.onto || p.reads && i ? 0 : p.skirt ? 0.030 : w[2] * -0.165; // the legs slope down to the knees, and the hands go with them
        for (let j = 0; j < 7; j++) g[j] += (w[j] + (j === 1 ? low : 0) - g[j]) * e; const m = i ? -1 : 1;
        // Those lie on the legs, so they are places from the hips, not from the chest.
        if (p.reads && i) { carry(p, i, g, 0); palm(p.arm[i], m, by(V, Tt, 0, 0.56, 0.12)); } else { const a = shoulder(p, i); H[0] = m * g[0]; H[1] = g[1]; H[2] = g[2]; P[0] = m * g[3]; P[1] = g[4]; P[2] = g[5]; arm(p, a, H, HAND, P, -m * g[6]); }
      }
      // Eyes on the screen, and up from it now and then.
      if (p.reads) { const up = smooth(0.60, 0.75, drift(t * 0.23, seed + 4)); look = lerp(-0.09, look, up); nod = lerp(0.60, 0.05, up); }
      seen(b.rotation.y + tr.y, tr.x, k.tilt - tr.z - b.rotation.z + s * 0.04); return;
    }

    // ---- On their feet: standing and walking are one, `w` from 0 to 1 ----
    const push = act === "push", w = p.w += (smooth(0.04, 0.42, p.v) - p.w) * damp(12, dt), still = 1 - w, skirt = !!p.skirt, load = !!p.load;
    const long = clamp(0.185 + 0.115 * p.v, 0.16, 0.355) * k.long * (skirt ? 0.72 : 1) * (push ? 0.9 : 1); p.ph = (p.ph + o.moved / size / (2 * long / DOWN) * TAU) % (TAU * 1000);
    const th = p.ph, mid = th - TAU * 0.29, bounce = k.bounce * (load ? 0.45 : 1) * (long / 0.3);
    // Standing, the weight is on one leg, and now and then it goes over to the other.
    const D = p.stood; D.t -= dt; if (D.t <= 0 && D.q >= 1 && w < 0.1) { D.t = (3 + k.r() * 7) * k.calm; D.from = D.to; D.to = -D.to * (0.6 + k.r() * 0.4) / Math.abs(D.to); D.q = 0; } D.q = Math.min(1, D.q + dt / 1.1);
    const lean = lerp(D.from, D.to, smooth(0, 0.75, D.q)), slow = drift(t * 0.42, seed), reach = o.reach || 0, high = o.high || 0, stoop = o.stoop || 0, says = o.talk || 0, beat = says ? Math.sin(t * 5.3 + seed) * 0.5 + Math.sin(t * 3.1 + seed * 2) * 0.5 : 0;
    const hip = Math.cos(mid) * k.hips * w;
    p.bank += (clamp(p.turning * p.v * 0.045, -0.09, 0.09) * w - p.bank) * damp(5, dt); // into the bend
    b.position.x = lean * 0.042 * still + slow * 0.006 * still + Math.cos(mid) * 0.020 * w; b.position.z = reach * -0.045 + drift(t * 0.33, seed + 1) * 0.008 * still;
    b.position.y = WAIST - (0.010 + Math.abs(lean) * 0.006) * still - (0.004 + long * long * 0.24) * w + Math.cos(mid * 2) * long * long * 0.17 * (0.75 + 0.25 * bounce) * w + breath * 0.0012 - reach * 0.012;
    if (stoop) { b.position.y -= stoop * 0.30; b.position.z -= stoop * 0.13; } // down to the ground: the knees give, the hips go back
    b.rotation.y = -Math.cos(th) * 0.13 * w * (skirt ? 0.8 : 1) + slow * 0.04 * still; b.rotation.z = lean * 0.066 * still * k.hips + hip * 0.045 - p.bank * 0.4; put(B, 0, b.rotation.y, b.rotation.z);
    const chest = Math.cos(th - 0.25) * 0.115 * w * (push ? 0.4 : load ? 0.5 : 1) * k.swing + (look * 0.16 + drift(t * 0.37, seed + 4) * 0.05) * still; // which way the shoulders turn, as seen from the ground
    tr.x = k.lean * (0.4 + 0.6 * w) + (push ? 0.20 : 0) + (load ? -k.lean * 0.9 : 0) + breath * 0.010 + Math.sin(th * 2) * 0.012 * w - J * 0.20 + reach * (0.30 - high * 0.22) + says * (0.035 + beat * 0.025) + drift(t * 0.29, seed + 5) * 0.022 * still + stoop * 1.02;
    tr.y = chest - b.rotation.y + says * drift(t * 1.3, seed) * 0.08; tr.z = -(b.rotation.z + p.bank * 0.4) * 1.15 - p.bank * 0.6 - lean * 0.018 * still + hip * 0.010 + (p.bag !== undefined ? (p.bag ? 1 : -1) * -0.025 : 0); put(Tt, tr.x, tr.y, tr.z);
    let ahead = 0, behind = 0;
    for (let i = 0; i < 2; i++) {
      const m = i ? -1 : 1, u = ((th / TAU + i * 0.5) % 1 + 1) % 1, on = u < DOWN, q = on ? u / DOWN : (u - DOWN) / (1 - DOWN); let z, tip, up = 0;
      if (on) { z = long * (1 - 2 * q); tip = -0.30 * (1 - smooth(0, 0.20, q)) + 0.60 * smooth(0.60, 1, q); }
      else { const q2 = q * q, q3 = q2 * q, s = -2 * long * (1 - DOWN) / DOWN * 0.75; z = -long * (2 * q3 - 3 * q2 + 1) + long * (3 * q2 - 2 * q3) + s * (2 * q3 - 3 * q2 + q); tip = lerp(0.60, -0.30, smooth(0.05, 0.85, q)); up = Math.sin(q * PI) * 0.040; }
      const gait = clamp(long / 0.30) * w * (skirt ? 0.8 : 1);
      // The leg without the weight rests a little forward and turned out, and is lifted there and back.
      const f0 = D.from * m < 0 ? 1 : 0, f1 = D.to * m < 0 ? 1 : 0, s = smooth(0.35, 1, D.q), free = lerp(f0, f1, s), step = f0 !== f1 ? Math.sin(s * PI) * 0.028 : 0;
      const zs = (skirt ? 0.5 : 1) * (free * 0.085 - 0.030), fz = lerp(zs, z, w); ahead = Math.max(ahead, fz); behind = Math.min(behind, fz);
      foot(p, i, m * lerp((k.wide + free * 0.012) * (skirt ? p.skirt.stance || 1 : 1), 0.058, w), up * gait * (skirt ? 0.6 : 1) + step * still, fz, k.out * (0.7 + 0.5 * free * still), tip * gait + step * 4 * still);
    }
    if (skirt) { // the cloth goes where the legs push it: as far forward as the foremost knee, as far back as the hindmost calf
      const q = p.skirt; let f = 0.10, k2 = 0.10; const room = 1 + still * 0.17; /* standing with a foot out to the side, a knee is near the corner of the cloth, where that is less deep */
      for (const L of p.leg) { const a = L.th.rotation.x, z = -Math.sin(a) * THIGH, c = z - Math.sin(a + L.sh.rotation.x) * SHIN * 0.62; f = Math.max(f, (z + 0.066) * room, (c + 0.050) * room); k2 = Math.max(k2, 0.055 - z, 0.055 - c); }
      q.scale.z = q.wide * Math.max(1, (f + k2) / (0.355 * (q.deep || 1) * q.wide)); q.rotation.x = -(f - k2) * 0.5 / 0.52 + Math.sin(th * 2 - 0.8) * 0.010 * w; q.rotation.y = -b.rotation.y * 0.4; }

    // ---- Hands ----
    const I = p.does; I.t -= dt; if (I.t <= 0) { I.t = I.way === "scratch" || I.way === "offer" ? 6 + k.r() * 6 : 5 + k.r() * 9; I.way = o.sells && k.r() < 0.35 ? (k.r() < 0.5 ? "offer" : "offerL") : k.like[Math.floor(k.r() * k.like.length)]; if (I.way === "scratch") I.t = 2.2; if (I.way.startsWith("offer")) I.t = 2.6; }
    const shrug = says * Math.max(0, beat) * 0.012 + breath * 0.0025;
    for (let i = 0; i < 2; i++) {
      const m = i ? -1 : 1, a = p.arm[i], g = p.hand[i]; const clear = p.clear || 0; /* a gown or a smock holds the arms a little away */
      if (push) { hold(p, i, m * CART.grip[0], CART.grip[1], CART.grip[2], 0.8, -0.5, -0.6); continue; }
      if (load && !i) { by(V, Tt, 0.185, 0.445 + (p.load === "crate" ? 0.345 : 0.325), 0.01); const c = shoulder(p, 0, 0.03); P[0] = 1; P[1] = 0; P[2] = -0.25; arm(p, c, V, HAND, P, 0); continue; }
      if (p.hands?.[i]) { hold(p, i, ...p.hands[i]); continue; } // wherever an action wants them
      if (p.grasp && !i) { hold(p, 0, p.grasp[0], p.grasp[1], p.grasp[2], 0.75, -0.75, -0.55); continue; } // on the handlebar of a bicycle
      const bag = p.bag === i, sw = (i ? 1 : -1) * Math.cos(th - k.lag), late = (i ? 1 : -1) * Math.cos(th - k.lag - 0.55), big = k.swing * (1 + m * k.odd) * (bag ? 0.32 : 1) * clamp(p.v / 1.15, 0.5, 1.25);
      // At rest: what they do with them now.
      const what = bag ? null : says > 0.5 ? null : (WAYS[I.way] || WAYS.hang)[i];
      if (what) { const q = HANDS[i && (what === "clasp" || what === "back") ? what + "2" : what]; for (let j = 0; j < 7; j++) G[j] = q[j]; if (what === "hip") G[0] = G[0] * a.wide / 0.164 + clear; else if (what === "clasp" || what === "hold") { if (what === "hold") G[1] += i * -0.022; G[2] = G[2] * p.girth + clear * 1.2; G[3] += clear * 12; } else if (what === "back") G[2] *= p.girth; else if (what === "scratch") G[2] += Math.sin(t * 13) * 0.016; else if (what === "offer") { G[0] += drift(t * 1.4, seed) * 0.07; G[1] += drift(t * 1.9, seed) * 0.03; } }
      else hang(G, a.wide + clear, 0.03 + slow * 0.05 * m + J * 0.8, 0.14 + k.bend * 0.6 + (bag ? 0.05 : 0), bag ? p.wide || 0.17 : p.baby ? 0.19 : 0.115, 0.35);
      if (says > 0 && !bag) { // words: the hands rise with a phrase, keep time, and sink again
        const both = smooth(-0.2, 0.3, drift(t * 0.31, seed + 9)), h = says * smooth(-0.35, 0.25, drift(t * 0.9, seed + 2)) * (i ? 1 : both), n = i * 2.3;
        const q = [0.175 + drift(t * 1.7, seed + n) * 0.075, 0.070 + drift(t * 2.1, seed + n + 1) * 0.075 + beat * 0.030, 0.255 + drift(t * 1.5, seed + n + 2) * 0.050, 0.6, -1, -0.5, -0.5 + drift(t * 1.2, seed + n) * 0.6]; for (let j = 0; j < 7; j++) G[j] = lerp(G[j], q[j], h);
      }
      if (reach > 0 || o.lift) { const r = p.bag === 1 ? 0 : 1; if (i === r) { const q = [0.120 - high * 0.03, 0.015 + high * 0.46, 0.395 + high * 0.03, 0.6, -0.7, -0.5, 1.3], e = [0.055, 0.145 + drift(t * 0.9, seed) * 0.015, 0.265, 0.7, -1, -0.3, 0.2 + drift(t * 1.1, seed) * 0.7]; for (let j = 0; j < 7; j++) G[j] = lerp(lerp(G[j], e[j], o.lift || 0), q[j], reach); } }
      round(G);
      // Something else to do: off slowly, not with a jerk. And never over the shoulder to the back: down first, then round, and the same way home.
      const now = what || (says > 0.5 ? "says" : "hang"); if (a.doing !== now) { a.doing = now; a.since = 0; } a.since += dt; if (G[0] > 1.8 && g[1] > 0.12) { G[0] = 1.35; G[2] = 0.34; } else if (g[0] > 1.8 && G[1] > 0.08) { G[1] = 0.02; G[2] = 0.30; }
      const e = damp(says > 0 || reach > 0 ? 7 : 4.6, dt) * smooth(-0.04, 0.35, a.since);
      for (let j = 0; j < 7; j++) g[j] += (G[j] - g[j]) * e;
      // Walking: the arm swings from the shoulder, further forward than back, and the elbow follows a moment later.
      hang(G, a.wide + clear, 0.02 + (sw > 0 ? sw * 0.36 : sw * (p.baby ? 0.10 : 0.38)) * big + J, k.bend + (0.5 + late * 0.5) * 0.30 * big + (bag ? 0.05 : 0), (bag ? p.wide || 0.17 : p.baby ? 0.19 : 0.095) + Math.max(0, -sw) * 0.05, 0.30);
      { const k = a.stride ?? w; a.stride = w > k ? Math.min(w, k + dt * (g[1] > -0.25 ? 2 : 12)) : w; } // a hand that is up, at the chin say, takes its time coming down
      G[3] += clear * 12; round(G); for (let j = 0; j < 7; j++) G[j] = lerp(g[j], G[j], a.stride); const lifts = o.raise > 0 && i === (p.bag === 1 ? 0 : 1) ? o.raise : 0; if (lifts) raised(p, G, lifts, t); if (p.rolls) rolled(p, i, G, p.rolls, t); flat(p, G);
      carry(p, i, G, shrug + lifts * 0.030); if (lifts) palm(a, m, by(V, Tt, m * 0.25, 0.75, 4), smooth(0.35, 0.9, lifts), -m * G[6]); // its palm to the stage
      if (stoop) { // one hand to what stands on the ground (`spot`, from where they stand), the other on the knee
        const c = shoulder(p, i, shrug), T = bag ? p.spot : [m * 0.175, 0.53, 0.27], k2 = smooth(0.05, 0.85, stoop); by(V, B, H[0], H[1], H[2]); V[0] += b.position.x; V[1] += b.position.y; V[2] += b.position.z;
        for (let j = 0; j < 3; j++) V[j] = lerp(V[j], T[j], k2); back(H, B, V[0] - b.position.x, V[1] - b.position.y, V[2] - b.position.z); { const own = c.joints; c.joints = c.low || (c.low = SK.joints.arms()); arm(p, c, H, HAND, P, -m * G[6]); c.joints = own; }
      }
      if (bag && p.holds) { // where the closed hand is
        put(U, a.up.rotation.x, a.up.rotation.y, a.up.rotation.z); put(F, a.fore.rotation.x, a.fore.rotation.y, a.fore.rotation.z); mul(W, U, F); by(V, U, 0, -UPPER, 0); by(P, W, -m * 0.022, -0.328, 0);
        by(H, B, a.up.position.x + V[0] + P[0], a.up.position.y + V[1] + P[1], a.up.position.z + V[2] + P[2]); p.holds[0] = b.position.x + H[0]; p.holds[1] = b.position.y + H[1]; p.holds[2] = b.position.z + H[2];
      }
      if (bag && p.basket) { put(U, a.up.rotation.x, a.up.rotation.y, a.up.rotation.z); put(F, a.fore.rotation.x, a.fore.rotation.y, a.fore.rotation.z); mul(W, U, F); mul(W2, B, W); const s = SK.arms.spring(p.sway, clamp(sw * 0.10 * w + J * 0.5, -0.3, 0.3), 7.5, 0.18, dt); put(F, -s, 0, 0); undo(W, W2, F); take(p.basket.rotation, W); }
    }
    if (reach > 0) nod = lerp(nod, 0.55, reach * (1 - high)); if (o.lift) nod = lerp(nod, 0.42, o.lift * (1 - reach)); if (stoop) nod = lerp(nod, 0.95, stoop);
    if (says) { nod += beat * 0.045; look += drift(t * 1.1, seed + 7) * 0.12; }
    seen(b.rotation.y + tr.y, tr.x * (load ? 1 : 0.85), load ? -tr.z - b.rotation.z : (k.tilt + slow * 0.03) - (tr.z + b.rotation.z) * 0.9 + (o.hears || 0) * 0.07 * m1(seed));
  };
  const m1 = s => s % 2 < 1 ? 1 : -1;
  SK.move = { make, pose, drift, BIKE, BODA, CART, HANDS };
})();
