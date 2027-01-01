// The tar road: from the minibus rank out through the south-east corner, under the boom, to a junction behind the shops where it goes off both
// ways and is lost behind the blocks of flats. Old tar: sand at its edges, patches, holes. What stands on it is ours, in world-ours.js. The boom
// is shut: PoWBoT stays in the market. Load before world-ours.js, which keeps the people outside off it.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, node, add, lerp, clamp, smooth, random } = SK.math;
  // GATE: the middle of the boom; AWAY: which way the road leaves through it; JOIN: where it meets the other.
  const GATE = [39.6, 43.5], AWAY = [0.6, 0.8], JOIN = [45.0, 50.7], YAW = Math.atan2(-AWAY[0], -AWAY[1]);
  // So far along the road past the boom, and so far to its left.
  const at = (u, v) => [GATE[0] + AWAY[0] * u + AWAY[1] * v, GATE[1] + AWAY[1] * u - AWAY[0] * v];
  const ROADS = [
    { w: 5.3, pts: [JOIN, at(4, 0), GATE, at(-5.6, 0.1), [31.4, 36.4], [26.5, 35.0], [22.6, 35.4]] },
    { w: 4.5, pts: [JOIN, [49.9, 47.3], [52.9, 42], [53.7, 34.5], [54.2, 27.6], [57.6, 23.3], [64, 22.9], [72, 23.0], [80, 25], [90, 31], [100, 40], [108, 50]] },
    { w: 4.1, pts: [JOIN, [39.6, 54.6], [33.2, 55.9], [29.6, 59.4], [29.3, 66], [29.6, 76], [26, 88], [17, 99], [12, 112]] }
  ];
  const along = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p = k => pts[clamp(i + k, 0, pts.length - 1)], [a, b, c, d] = [p(-1), p(0), p(1), p(2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.9); for (let s = 0; s < n; s++) { const t = s / n; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } out.push(pts[pts.length - 1]); return out; };
  const LINES = ROADS.map(r => ({ w: r.w, path: along(r.pts) }));
  // How far this place lies from the tar's edge; less than nothing on it.
  const off = (x, z) => { let best = 1e9; for (const { w, path } of LINES) for (const [a, b] of path) best = Math.min(best, Math.hypot(a - x, b - z) - w / 2); return best; };

  const build = ({ root, G }) => {
    const g = G.raw(), rnd = random(2027), TAR = hex("#5b5661"), DARK = hex("#4a4552"), PALE = hex("#6b6570"), EDGE = hex("#c08a57"), DUST = hex("#8b7763"), LINE = hex("#eadfc4"), HOLE = hex("#a8683f"), MUD = hex("#8a5435");
    // The ground is level as far as 77 m out; from there the road climbs with the hills, a little above them.
    const high = (x, z) => { const r = Math.hypot(x, z); return r < 70 ? 0 : SK.land.height(x, z) + 0.36 * smooth(70, 77, r); };
    const side = (path, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
    const ribbon = ({ w, path }, y, c, ink, rough) => { // gives back both its edges
      let last = null; const rims = [[], []]; path.forEach(([x, z], i) => {
        const [nx, nz] = side(path, i), [A, B] = [-1, 1].map(s => s * (w / 2 + rough * (0.6 * Math.sin(i * 1.13 + s * 2 + w) + 0.4 * Math.sin(i * 2.57 + s) + (rnd() - 0.5) * 0.7)));
        const e = [0, 1 / 3, 2 / 3, 1].map(t => { const h = lerp(A, B, t), u = x + nx * h, v = z + nz * h; return g.v(u, high(u, v) + y, v, 0, 1, 0, c, ink); }); rims[0].push([x + nx * A, z + nz * A, -nx, -nz]); rims[1].push([x + nx * B, z + nz * B, nx, nz]);
        if (last) for (let k = 0; k < 3; k++) g.quad(last[k], e[k], e[k + 1], last[k + 1]); last = e;
      });
      return rims;
    };
    // A flat shape, a little over the one before it, so that no two lie in one plane.
    let coat = 0; const blob = (x, z, r, y, c, ink, sq = 1, jag = 0.3, n = 11, yaw = 0) => g.flat(G.circle(r, n, jag, rnd).map(([a, b]) => [x + a * Math.cos(yaw) + b * sq * Math.sin(yaw), z - a * Math.sin(yaw) + b * sq * Math.cos(yaw)]), y + (coat++ % 9) * 0.0004, c, ink, x, z);
    // The sand beside it lies next to the tar, never under it: from far off two layers so close would flash.
    const rounds = [[22.9, 35.3, 4.3, 3.1, 0.06], [JOIN[0] - 0.5, JOIN[1] - 0.6, 3.7, 3.7, 0.05]], inRound = (x, z) => rounds.some(([cx, cz, a, b]) => Math.hypot((x - cx) / (a - 0.15), (z - cz) / (b - 0.15)) < 1);
    const tarred = (x, z, but) => inRound(x, z) && but !== "round" || LINES.some(r => r !== but && r.path.some(([a, b]) => Math.hypot(a - x, b - z) < r.w / 2 - 0.15));
    const beside = (rim, but, shut) => { // rim: [x, z, out x, out z], going round or along
      let last = null; (shut ? [...rim, rim[0]] : rim).forEach(([x, z, nx, nz], i) => {
        const w = 0.58 + 0.22 * Math.sin(i * 1.13) + 0.14 * Math.sin(i * 2.57 + 1), e = [[x - nx * 0.05, z - nz * 0.05], [x + nx * w, z + nz * w]], m = [x + nx * 0.3, z + nz * 0.3], out = !tarred(...m, but);
        const q = e.map(([u, v]) => g.v(u, high(u, v) + 0.0235, v, 0, 1, 0, EDGE, 11)); if (last && out && last.out) { last.turn ? g.quad(last[0], last[1], q[1], q[0]) : g.quad(last[1], last[0], q[0], q[1]); } last = q; last.out = out; last.turn = but === "round" || rim.turn;
      });
    };
    for (const r of LINES) { const rims = ribbon(r, 0.0270, TAR, 12, 0.11); rims[1].turn = true; for (const rim of rims) beside(rim, r); }
    // Where the minibuses turn, and the corners of the junction.
    for (const [cx, cz, a, b, jag] of rounds) { const c = G.circle(1, 24, jag, rnd).map(([u, v]) => [cx + u * a, cz + v * b]); g.flat(c, 0.0270, TAR, 12, cx, cz); beside(c.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz); return [x, z, (x - cx) / l, (z - cz) / l]; }), "round", true); }
    // Its life so far: patches, cracks, holes, sand blown over it, the line down the middle where it is still there.
    LINES.forEach((r, n) => {
      const { path, w } = r; let l = 0; for (let i = 1; i < path.length - 1; i++) {
        const [x, z] = path[i], [nx, nz] = side(path, i), y = high(x, z), yaw = Math.atan2(nz, -nx), far = Math.hypot(x, z) > 74, to = (s, t) => [x + nx * s - nz * t, z + nz * s + nx * t]; l += Math.hypot(x - path[i - 1][0], z - path[i - 1][1]);
        if (far) continue;
        for (const s of [-1, 1]) if (rnd() < 0.34) { const [u, v] = to(s * (w / 2 + 0.16 - rnd() * 0.22), rnd() * 0.5); blob(u, v, 0.7 + rnd() * 1.1, y + 0.0300, EDGE, 11, 0.22 + rnd() * 0.16, 0.22, 12, yaw + 1.57 + (rnd() - 0.5) * 0.24); }
        if (rnd() < 0.34) { const [u, v] = to((rnd() - 0.5) * w * 0.62, 0); blob(u, v, 0.35 + rnd() * 0.6, y + 0.0300, rnd() < 0.5 ? DARK : PALE, 12, 0.5 + rnd() * 0.4, 0.3, 8, yaw + rnd()); }
        if (rnd() < 0.13 && Math.hypot(x - GATE[0], z - GATE[1]) > 2) { const [u, v] = to((rnd() < 0.5 ? -1 : 1) * w * (0.16 + rnd() * 0.16), 0), q = 0.24 + rnd() * 0.26, a = rnd() * 3; blob(u, v, q * 1.32, y + 0.0340, DUST, 13, 0.7, 0.2, 11, a); blob(u, v, q, y + 0.0380, HOLE, 14, 0.7, 0.2, 11, a); blob(u - q * 0.1, v, q * 0.5, y + 0.0420, MUD, 14, 0.7, 0.2, 9, a); }
        if (i % 3 === 0 && rnd() < 0.55) { let p = to((rnd() - 0.5) * w * 0.7, 0); const dir = rnd() * 6.3; for (let k = 0; k < 3; k++) { const a = dir + (rnd() - 0.5) * 1.3, e = [p[0] + Math.cos(a) * 0.55, p[1] + Math.sin(a) * 0.55], h = 0.022 - k * 0.005; g.flat([[p[0] - Math.sin(a) * h, p[1] + Math.cos(a) * h], [p[0] + Math.sin(a) * h, p[1] - Math.cos(a) * h], e], y + 0.0345, DARK, 12); p = e; } }
      }
      // Dashes of 1.5 m, one in six worn away.
      let run = 0; for (let i = 1; i < path.length; i++) { const [x0, z0] = path[i - 1], [x1, z1] = path[i], d = Math.hypot(x1 - x0, z1 - z0); run += d; if (Math.floor(run / 1.6) % 2 || Math.hypot(x1 - JOIN[0], z1 - JOIN[1]) < 4.6 || Math.hypot(x1 - 22.9, z1 - 35.3) < 4 || Math.hypot(x1, z1) > 75 || Math.sin(Math.floor(run / 3.2) * 7.3 + n) > 0.72) continue; const [ax, az] = side(path, i - 1), [nx, nz] = side(path, i), h = 0.07; g.flat([[x0 + ax * h, z0 + az * h], [x1 + nx * h, z1 + nz * h], [x1 - nx * h, z1 - nz * h], [x0 - ax * h, z0 - az * h]], 0.0350, LINE, 15); }
    });
    // Give way: a bar across the half that leaves.
    for (const [a, b] of [[0.35, 1.25], [1.45, 2.3]]) { const p = [at(4.05, -a), at(4.35, -a), at(4.35, -b), at(4.05, -b)]; g.flat(p, 0.0350, LINE, 15); }
    add(root, node({ geometry: g.done(), fixed: true, castShadow: false }));
  };
  SK.road = { build, off, at, GATE, YAW, JOIN, LINES };
})();
