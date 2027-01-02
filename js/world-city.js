// The rest of the town: streets of buildings behind the blocks of flats, so that from anywhere in the market there is more town behind the town. Made in
// Blender (the studio's 032-soko-city), each in a few coats of paint, with homes of the hill town (world-town-models.js) between them. Nobody goes there.
// Tall in two places, east and south, lower toward the west. Kept low: under the rising and the setting sun, and before the mountain. Load before world-land.js.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, node, add, random, clamp, TAU } = SK.math, PI = Math.PI, E = PI / 2, G = SK.marketProps;
  // How far each reaches from the middle of its front wall: left, right, behind, before, how high it stands. Below its doorstep it has a foot so deep: FOOT.
  const KINDS = {
    kariakoo: [7, 7, 11.3, 1.6, 27], corner: [6.9, 7.5, 10.8, 1.1, 25], comb: [9, 9, 8.8, 1.3, 38], marginal: [12, 12, 10.3, 1.4, 27], pearl: [8.2, 8.2, 12.4, 3, 60], mirror: [7.9, 7.9, 10.8, 1.2, 38], pipeline: [11.3, 11.3, 9.3, 1.6, 27],
    lime: [5.7, 5.7, 10.3, 1.8, 24], net: [12, 8, 11, 1.5, 50], pair: [10, 10, 11.4, 1.2, 44], silos: [12.5, 9, 12, 1, 26], mill: [11.3, 11.3, 16.2, 0.6, 9], walkup: [11.3, 11.3, 8.8, 1.7, 11.5]
  };
  const WORK = ["city-pearl", "city-mirror", "city-marginal", "city-silos", "city-mill"]; // offices, dark at night but for whoever works late; people live in the others, and nobody yet in the one under the crane
  const HOMES = { tana: 3.9, eave: 4.8, villa: 5.2, kivu: 4.6, stairs: 5.0, kigali: 5.6, flat: 4.4, lamu: 4.4, rising: 4.5, row: 5.2, asmara: 4.7, shop: 4.5, hut: 4.7 };
  const FOOT = 4, HOME_FOOT = 5, ONCE = ["net", "silos", "mill"]; // ONCE: too easily known again to stand there twice
  // By hand, before the rows fill up: the crane where the whole market sees it, the silos and the mill beside the railway.
  const FIRST = [["net", 54, 0, 97, PI], ["silos", -94, 0, -70, E - 0.5], ["mill", -74.5, 0, -6, E], ["pearl", 99, 0, 7, -E], ["pair", -16, 2, 76, PI], ["comb", 79, 1, -41, -E]];
  // Rows: which side, how far out its front stands, from where to where along it, how full.
  const ROWS = [
    ["E", 77, -43, 104, 1], ["S", 74, -84, 74, 1], ["W", 75, 10, 100, 1], ["E", 97, -46, 118, 1], ["S", 95, -98, 92, 1], ["W", 95, -84, 112, 1], ["N", 86, -84, 4, 0.9],
    ["E", 117, -44, 112, 1], ["S", 116, -104, 100, 0.9], ["W", 116, -84, 100, 0.85], ["N", 104, -84, 0, 0.7], ["E", 137, -34, 100, 0.95], ["S", 137, -84, 84, 0.6]
  ];
  // Streets run before the second and the third rows, and a few lead out between the houses: [the line, how wide].
  const STREETS = [
    [[[93.2, -44], [93.2, 21]], 3.2], [[[93.2, 36], [93.2, 104]], 3.2], [[[-86, 91.4], [14, 91.4]], 3.2], [[[34, 91.4], [93.2, 91.4]], 3.2], [[[-91.4, 20], [-91.4, 91.4]], 3.2], [[[113.4, -40], [113.4, 30]], 2.8], [[[-90, 112.4], [9, 112.4]], 2.8], [[[-112.4, 26], [-112.4, 90]], 2.8],
    [[[72.5, -17], [113.4, -17]], 2.8], [[[72.5, 60], [113.4, 60]], 2.8], [[[-34, 71], [-34, 112.4]], 2.8], [[[-71, 52], [-112.4, 52]], 2.8]
  ];
  // How high a building may stand at a place, seen from the market: below the sun that rises in the south-east and sets in the south-west, and far below the mountain.
  const LOW = [[0.878, 0.479, 0.215, 40], [-0.709, 0.705, 0.265, 40], [-0.4343, -0.9008, 0.045, 46]];
  const cap = (x, z) => LOW.reduce((m, [a, b, up, wide]) => a * x + b * z > 0 && Math.abs(a * z - b * x) < wide ? Math.min(m, 3 + up * (a * x + b * z - 10)) : m, 99);
  const aim = (x, z) => 15 + 34 * Math.exp(-((x - 102) ** 2 + (z + 16) ** 2) / 1500) + 30 * Math.exp(-((x - 2) ** 2 + (z - 104) ** 2) / 1300) + 9 * Math.exp(-((x + 92) ** 2 + (z - 30) ** 2) / 900);

  let plan = null;
  const lay = () => {
    if (plan) return plan;
    const rnd = random(3207), stood = [], list = [], used = {}, H = SK.land.height;
    const box = (x, z, yaw, [l, r, back, front]) => { const c = Math.cos(yaw), e = Math.sin(yaw), a = (r - l) / 2, b = (back - front) / 2; return [x + a * c - b * e, z - a * e - b * c, yaw, (l + r) / 2, (back + front) / 2]; };
    for (const p of SK.ours.places) { const n = p.things?.[0]?.[0]; if (String(n).startsWith("flats-")) stood.push(box(...p.at, p.yaw, SK.ours.reach(n))); }
    const clash = (A, m) => stood.some(B => [A[2], A[2] + E, B[2], B[2] + E].every(t => { const c = Math.cos(t), e = Math.sin(t), wide = q => q[3] * Math.abs(Math.cos(q[2] - t)) + q[4] * Math.abs(Math.sin(q[2] - t)); return Math.abs((A[0] - B[0]) * c - (A[1] - B[1]) * e) < wide(A) + wide(B) + m; }));
    const spots = ([x, z, yaw, w, d], m = 0) => { const out = [], c = Math.cos(yaw), e = Math.sin(yaw), n = Math.ceil(w / 3), k = Math.ceil(d / 3); for (let i = -n; i <= n; i++) for (let j = -k; j <= k; j++) { const a = (w + m) * i / n, b = (d + m) * j / k; out.push([x + a * c - b * e, z - a * e - b * c]); } return out; };
    const street = (x, z, m) => STREETS.some(([[a, b], w]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < w / 2 + m; });
    const free = (A, m) => !clash(A, m) && spots(A).every(([x, z]) => Math.hypot(x, z) > 68 && SK.road.off(x, z) > 1.2 && !SK.rail.near(x, z, 3.2) && !street(x, z, 0.3) && !(x > -2 && z < -47) && !(z < -47 && z > -84 && x > -56));
    // Its doorstep is level with the highest ground round it, so its foot shows where the land falls.
    const stand = (kind, name, coat, x, z, yaw, size) => {
      const A = box(x, z, yaw, size), hs = spots(A).map(([a, b]) => H(a, b)), top = Math.max(...hs), low = Math.min(...hs); if (top - low > (kind === "city-" ? 3.6 : 4.6)) return false;
      stood.push(A); list.push({ name: kind + name, coat, x, z, yaw, y: top + 0.3 - (kind === "city-" ? FOOT : HOME_FOOT) }); used[name] = (used[name] || 0) + 1; return true;
    };
    const coats = name => [null, ...((SK.cityModels.paints["city-" + name] || SK.townModels.paints["town-" + name]) || [])], next = name => coats(name)[(used[name] || 0) % coats(name).length];
    for (const [name, x, coat, z, yaw] of FIRST) stand("city-", name, coats(name)[coat] || null, x, z, yaw, KINDS[name]);
    for (const [side, out, from, to, full] of ROWS) {
      const at = u => side === "E" ? [out, u, -E] : side === "W" ? [-out, u, E] : side === "S" ? [u, out, PI] : [u, -out, 0], last = []; let u = from;
      while (u < to) {
        const [x0, z0] = at(u + 8), most = cap(x0, z0), want = Math.min(aim(x0, z0) * (0.7 + 0.6 * rnd()), most);
        if (rnd() > full) { u += 9 + rnd() * 8; continue; }
        const homes = want < 10 || rnd() < 0.16;
        const names = homes ? Object.keys(HOMES) : Object.keys(KINDS).filter(n => KINDS[n][4] <= most && !ONCE.includes(n));
        const order = names.filter(n => !last.includes(n)).map(n => [n, (homes ? 0 : Math.abs(KINDS[n][4] - want) * 0.07) + (used[n] || 0) * (homes ? 0.5 : 0.22) + rnd() * 1.1]).sort((a, b) => a[1] - b[1]).slice(0, 5);
        let done = false;
        for (const [n] of order) {
          const size = homes ? [HOMES[n], HOMES[n], 7.4, 2] : KINDS[n], flip = side === "W" || side === "N" ? size[0] : size[1], [x, z, yaw] = at(u + flip), set = homes ? 0 : rnd() * 1.6, px = x + Math.sin(-yaw) * set, pz = z - Math.cos(yaw) * set; // some stand a little back from the street
          if (!free(box(px, pz, yaw, size), 0.9) || !stand(homes ? "town-" : "city-", n, next(n), px, pz, yaw, size)) continue;
          u += size[0] + size[1] + 1.3 + (rnd() < 0.25 ? 3 + rnd() * 3 : rnd() * 1.4); last.push(n); if (last.length > 3) last.shift(); done = true; break;
        }
        if (!done) u += 1.5;
      }
    }
    // Homes on the slope over the eastern tunnel, in arcs that look down on the market, as in the hill town beside it.
    const [mx, mz] = SK.rail.at(104);
    for (const r of [108, 119, 130, 141]) for (let a = -0.5 + rnd() * 0.04; a < -0.2;) {
      const n = Object.keys(HOMES).map(k => [k, (used[k] || 0) * 0.5 + rnd()]).sort((p, q) => p[1] - q[1])[0][0], half = HOMES[n], m = a + half / r, x = Math.cos(m) * r, z = Math.sin(m) * r, yaw = Math.atan2(-x, -z) + (rnd() - 0.5) * 0.24, A = box(x, z, yaw, [half, half, 7.4, 2]);
      if (Math.hypot(x - mx, z - mz) < 19 || spots(A).some(([u, v]) => SK.rail.near(u, v, 4)) || clash(A, 0.8)) { a += 1.5 / r; continue; }
      stood.push(A); list.push({ name: "town-" + n, coat: next(n), x, z, yaw, y: H(x - Math.sin(yaw) * 2.5, z - Math.cos(yaw) * 2.5) + 0.9 - HOME_FOOT }); used[n] = (used[n] || 0) + 1; a += (half * 2 + 1.2 + rnd() * 3) / r;
    }
    // Green in the yards and along the streets.
    const green = []; for (let i = 0; i < 900 && green.length < 120; i++) {
      const a = rnd() * TAU, r = 72 + rnd() * 74, x = Math.cos(a) * r, z = Math.sin(a) * r, m = 2.1; if (x > -2 && z < -47 || z < -47 && z > -86 && x > -56 || SK.road.off(x, z) < 2.4 || SK.rail.near(x, z, 3) || street(x, z, 0.6) || clash([x, z, 0, m, m], 0) || green.some(q => Math.hypot(q[0] - x, q[1] - z) < 5)) continue;
      green.push([x, z, rnd()]);
    }
    return plan = { list, stood, clash, green };
  };

  const build = ({ root, put }) => {
    const { list, green } = lay(), { shape, athome } = SK.ours, H = SK.land.height, rnd = random(77), key = (x, z) => "farCity" + Math.floor((Math.atan2(z, x) / TAU + 1) % 1 * 14);
    for (const p of list) for (const s of shape(p.name, p.coat || undefined)) put(p.name === "city-net" ? s.g : athome(p.name, s.g, WORK.includes(p.name) ? 5 : 4, random(Math.round(p.x * 31 + p.z * 7) + 9000)), p.x, p.y, p.z, p.yaw, 1, { glow: 0.2 }, key(p.x, p.z));
    const way = G.raw(), sand = hex("#efbd7c");
    for (const [[a, b], w] of STREETS) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.6), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; let last = null;
      for (let i = 0; i <= n; i++) { const x = a[0] + dx * l * i / n, z = a[1] + dz * l * i / n, e = [-1, 0, 1].map(s => { const q = w / 2 * (1 + 0.1 * Math.sin(i * 0.9 + s)) * s, u = x - dz * q, v = z + dx * q; return way.v(u, H(u, v) + 0.3, v, 0, 1, 0, sand, 2); }); if (last) for (const s of [0, 1]) way.quad(last[s], last[s + 1], e[s + 1], e[s]); last = e; }
    }
    add(root, node({ geometry: way.done(), fixed: true, castShadow: false }));
    const trees = [G.acacia(6.4, "#7fae45", "#4a7a3a", 1), G.acacia(7.2, "#6fa048", "#40703a", 2), G.acacia(5.8, "#93a94a", "#4a7a3a", 3)];
    for (const [x, z, k] of green) put(k < 0.5 ? trees[Math.floor(k * 6)] : k < 0.8 ? G.palm(8 + k * 3, 1 + Math.floor(k * 50) % 6) : G.banana(2.4, 1 + Math.floor(k * 30) % 3), x, H(x, z) - 0.12, z, k * 60, 0.85 + rnd() * 0.4, null, key(x, z));
  };
  // Does something so wide here stand in one of the buildings? For the trees and bushes of the plain and the drawn far roofs.
  const near = (x, z, m) => lay().clash([x, z, 0, m, m], 0);
  SK.city = { lay, build, near };
})();
