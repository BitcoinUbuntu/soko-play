// A day that passes by itself, for a visitor who is only looking around ("Just look around"). In PoWBoT's story the day moves on with what he does.
// One turn goes from 0 to 2: up to 1 it is the story's own day, first light to night, and from there through the small hours and a dawn to 2, which is 0 again.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { lerp, smooth } = SK.math;

  // How long each part takes, in seconds: day, sunset, night, dawn. Twenty minutes in all.
  const PARTS = [[0.80, 690], [1.00, 150], [1.58, 210], [2.00, 150]];
  const along = (day, dt) => {
    let from = 0;
    for (const [to, seconds] of PARTS) { if (day < to) { day += dt * (to - from) / seconds; break; } from = to; }
    return day >= 2 ? day - 2 : day;
  };

  // Where the sun or the moon stands: el is how high, az which way, 1.15 in the east and -1.15 in the west. At DUSK and DAWN one is gone and the other not
  // yet up; the light changes sides then, while nothing throws a shadow (flat) and no side of the sky is brighter than the other (veil).
  const DUSK = 0.915, DAWN = 1.66, gone = (at, t, before, after) => t < at ? smooth(at - before[0], at - before[1], t) : 1 - smooth(at + after[0], at + after[1], t);
  const SUN = [[0, 0.20, 1.15], [0.18, 0.60, 0.85], [0.45, 0.95, 0.25], [0.68, 0.42, -0.65], [0.84, 0.17, -1.0], [DUSK, -0.07, -1.12]];
  const UP = [[DAWN, -0.12, 1.30], [1.84, 0.00, 1.24], [2.00, 0.20, 1.15]];
  const MOON = [[DUSK, -0.05, 1.12], [1.00, 0.30, 0.95], [1.28, 0.78, 0.05], [1.52, 0.34, -0.80], [DAWN, -0.06, -1.12]];
  const on = (path, t) => { let i = 0; while (i < path.length - 2 && t > path[i + 1][0]) i++; const [a, b] = [path[i], path[i + 1]], k = path === SUN && i < 4 ? smooth(a[0], b[0], t) : Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
  const heaven = t => {
    const moon = t >= DUSK && t < DAWN ? 1 : 0, [el, az] = on(moon ? MOON : t < DUSK ? SUN : UP, t);
    return { el, az, moon, veil: Math.max(gone(DUSK, t, [0.035, 0.004], [0.004, 0.05]), gone(DAWN, t, [0.05, 0.005], [0.005, 0.10])), flat: Math.max(gone(DUSK, t, [0.05, 0.02], [0.02, 0.07]), gone(DAWN, t, [0.08, 0.03], [0.18, 0.28])) };
  };

  // What else goes by the hour: how dark it is for the lamps and for what can be heard at night, and how many people are about.
  const night = t => t > 1 ? 1 - smooth(1.74, 1.97, t) : smooth(0.6, 1, t);
  const about = t => t > 1 ? lerp(lerp(1, 0.4, smooth(1.02, 1.4, t)), 0.6, smooth(1.7, 2, t)) : lerp(0.6, 1, smooth(0, 0.2, t));
  SK.passing = { along, heaven, night, about };
})();
