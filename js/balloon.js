// Balloons: one smooth inked line round the words, with a tail that bends towards whoever is speaking. Nothing here
// touches the page: SK.balloon.path(width, height, kind, seed, tail) gives the outline, and ui.js puts it behind the words.
//   round  somebody speaking: big soft corners, sides that belly out a little
//   card   the same line drawn tighter
//   slip   narration: a slip of paper, cut by hand and never quite square; no tail
(() => {
  "use strict";
  const SK = window.SK, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], f = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  // tail: { x, y, max, gap }: the point it aims at, measured from the balloon's corner, how long it may be and how far short it stops.
  // flat: true for the top or bottom edge, false for a side, if that is already settled.
  const path = (w, h, kind, seed, tail) => {
    const odd = i => ((seed >>> i * 5) % 32 / 31 - 0.5) * 2;   // -1 to 1, always the same for the same words
    if (kind === "slip") return `M${f([1 + odd(0), 2 + odd(1) * 2])}L${f([w - 1 + odd(2), 1 - odd(3) * 1.5])}L${f([w + odd(4), h - 2 + odd(5) * 1.5])}L${f([odd(1), h - odd(2) * 1.5])}Z`;
    const big = kind === "round" ? 27 : 15, belly = kind === "round" ? 4 : 1.5, r = [0, 1, 2, 3].map(i => Math.min(big + odd(i) * big * 0.18, h * (tail ? 0.34 : 0.48), w * 0.3));
    // A mouth above or below the balloon is reached from the top or bottom edge, however far to one side it is; only a mouth
    // that is level with the words gets its tail from the side. The other way round the balloon looks upside down.
    const gap = tail?.gap ?? 14, near = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
    let side = -1, reach = 0;
    if (tail) {
      const over = [-tail.y, tail.x - w, tail.y - h, -tail.x], v = over[2] > over[0] ? 2 : 0, u = over[1] > over[3] ? 1 : 3;
      side = (tail.flat ?? over[v] >= 24) || over[u] - gap < 9 ? v : u; reach = over[side] - gap;
      if (reach < 9) side = -1;
      // Beyond the end of the edge the tail comes out of the corner, which is drawn tighter for it.
      else if (side === 0 || side === 2) { const l = side ? 3 : 0, m = side ? 2 : 1; r[l] = near(9, r[l], tail.x / 50); r[m] = near(9, r[m], (w - tail.x) / 50); }
    }
    // Clockwise from the top left: each side as a gentle curve, and the corner that follows it.
    const sides = [[[r[0], 0], [w - r[1], 0], [0, -1]], [[w, r[1]], [w, h - r[2]], [1, 0]], [[w - r[2], h], [r[3], h], [0, 1]], [[0, h - r[3]], [0, r[0]], [-1, 0]]], corner = [[w, 0], [w, h], [0, h], [0, 0]];
    let d = `M${f(sides[0][0])}`;
    sides.forEach(([a, b, out], i) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]), swell = belly * 2 * Math.min(1, long / 90), mid = mix(a, b, 0.5), c = [mid[0] + out[0] * swell, mid[1] + out[1] * swell], on = t => mix(mix(a, c, t), mix(c, b, t), t);
      if (i !== side) d += `Q${f(c)} ${f(b)}`;
      else {
        const flat = !(i % 2), want = ((flat ? tail.x - a[0] : tail.y - a[1]) / (flat ? b[0] - a[0] : b[1] - a[1])), base = Math.min(15, long * 0.36) / long, room = base + (flat ? 0.006 : 0.03);
        const inner = want * 0.62 + 0.19, t = Math.max(room, Math.min(1 - room, flat ? want < 0.25 ? near(room, inner, want / 0.25) : want > 0.75 ? near(1 - room, inner, (1 - want) / 0.25) : inner : inner)), t0 = t - base, t1 = t + base, p0 = on(t0), p1 = on(t1), root = on(t);
        let tip = [flat ? tail.x : root[0] + out[0] * reach, flat ? root[1] + out[1] * reach : tail.y];
        if (flat && Math.abs(tail.x - root[0]) > 8) { const aim = [tail.x, tail.y], away = Math.hypot(aim[0] - root[0], aim[1] - root[1]); tip = mix(root, aim, Math.max(0.3, 1 - gap / away)); }
        const far = Math.hypot(tip[0] - root[0], tip[1] - root[1]), max = tail.max || 110;
        if (far > max) tip = mix(root, tip, max / far);
        // It leaves square to the edge and leans over to the speaker, so both its sides bend the same way.
        const lean = p => { const m = mix(p, tip, 0.5), k = Math.hypot(tip[0] - p[0], tip[1] - p[1]) * 0.13; return [m[0] + out[0] * k * Math.abs(out[0]), m[1] + out[1] * k * Math.abs(out[1])]; };
        const bent = flat ? Math.abs(tip[0] - root[0]) > 8 : Math.abs(tip[1] - root[1]) > 8, c0 = bent ? lean(p0) : mix(p0, tip, 0.5), c1 = bent ? lean(p1) : mix(p1, tip, 0.5);
        d += `Q${f(mix(a, c, t0))} ${f(p0)}Q${f(c0)} ${f(tip)}Q${f(c1)} ${f(p1)}Q${f(mix(c, b, t1))} ${f(b)}`;
      }
      const next = sides[(i + 1) % 4][0], k = corner[i];
      d += `C${f(mix(b, k, 0.62))} ${f(mix(next, k, 0.62))} ${f(next)}`;
    });
    return d + "Z";
  };
  SK.balloon = { path };
})();
