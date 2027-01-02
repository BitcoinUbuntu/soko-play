// The eight televisions. Each set is one of our models (world-ours.js): a screen in a lockable cage on a stack of its trader's own things.
// What shines is put on here: the screen's picture, the country's flag behind, and below the cage the panel with PoWBoT's own live numbers
// (videos.js counts them, never an amount). `show` writes the numbers, as often as they change.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, PI = Math.PI;
  const Y = 1.82, W = 1.7, K = 1.08, B = 0.676, /* the board: its size, and how high its middle hangs (build_tvs.py) */ CREAM = "#fff3d6", DARK = "#1c0f26", UNLIT = "#3b2233";
  const SETS = {
    scrKE: ["njeri", "#d8281f"], scrZA: ["vusi", "#2457c5"], scrGH: ["adjoa", "#c8811a"], scrNG: ["sunday", "#1f8a5c"],
    scrMZ: ["graca", "#128a82"], scrZM: ["mulenga", "#d8701a"], scrBI: ["speciose", "#a82838"], scrTZ: ["all", "#17804c"]
  };

  // ---- Numbers made of seven bars, as on a money changer's board ----
  const BARS = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  const digit = (c, d, x, y, w, h, on) => {
    const t = w * 0.17, g = -t * 0.1, m = h / 2;
    const across = py => [[x + t / 2 + g, py], [x + t + g, py - t / 2], [x + w - t - g, py - t / 2], [x + w - t / 2 - g, py], [x + w - t - g, py + t / 2], [x + t + g, py + t / 2]];
    const down = (px, a, b) => [[px, a + t / 2 + g], [px + t / 2, a + t + g], [px + t / 2, b - t - g], [px, b - t / 2 - g], [px - t / 2, b - t - g], [px - t / 2, a + t + g]];
    const bars = { a: across(y + t / 2), g: across(y + m), d: across(y + h - t / 2), f: down(x + t / 2, y + t / 2, y + m), b: down(x + w - t / 2, y + t / 2, y + m), e: down(x + t / 2, y + m, y + h - t / 2), c: down(x + w - t / 2, y + m, y + h - t / 2) };
    for (const k in bars) { c.beginPath(); bars[k].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = BARS[d]?.includes(k) ? on : UNLIT; c.fill(); }
  };
  const words = (c, text, x, y, size, most, color) => { c.font = `900 ${size}px Rubik, "Arial Black", sans-serif`; c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, x, y, most); };

  // ---- One panel's numbers: three dark windows, and under them what each one counts ----
  const PW = 924, WIN = 294, GAP = 21, WH = 105, LH = 34, COLORS = ["#ffc02e", "#ffc02e", "#62ff7a"];
  // A number that would be nothing gives its window to one that isn't.
  const rows = n => {
    if (!n) return [["THIS WEEK"], ["SHOPS"], ["SO FAR"]];
    const first = n.week === undefined ? ["THIS WEEK"] : n.week || !n.month ? ["THIS WEEK", n.week] : ["THIS MONTH", n.month];
    return [first, ["SHOPS", n.shops], n.fresh ? ["NEW SHOPS", n.fresh] : ["SO FAR", n.ever]];
  };
  const draw = n => c => {
    rows(n).forEach(([label, count], i) => {
      const x = i * (WIN + GAP), text = count === undefined ? "" : String(count), places = Math.max(3, text.length), w = Math.min(68, 264 / (places * 1.24)), all = places * w * 1.24 - w * 0.24;
      c.fillStyle = DARK; c.beginPath(); c.roundRect(x, 0, WIN, WH, 9); c.fill();
      [...text.padStart(places)].forEach((d, k) => digit(c, d, x + (WIN - all) / 2 + k * w * 1.24, 10, w, WH - 20, COLORS[i]));
      words(c, label, x + WIN / 2, WH + LH / 2 + 1, 31, WIN, CREAM);
    });
  };
  const count = id => SK.videos?.numbers?.(id) || null;
  const panels = {};
  let head = null, plate = null;
  const part = (p, from, to) => ({ ...p, h: to - from, v0: p.v0 + (p.v1 - p.v0) * from / p.h, v1: p.v0 + (p.v1 - p.v0) * to / p.h, aspect: p.w / (to - from) });

  // Everything that shines on one set, in its own axes: on the ground at the origin, looking along +z.
  const put = (k, name) => {
    const [id, color] = SETS[name], P = SK.marketPaint(), h = W / P[name].aspect, flag = P[name.replace("scr", "back")];
    k.picture({ patch: P[name], w: W, at: [0, Y, 0.115], glow: 0.8 });
    k.picture({ patch: flag, w: Math.min(W, h * flag.aspect), at: [0, Y, -0.417], rot: [0, PI, 0], glow: 0.2 });
    head ||= SK.kit.paint(620, 44, c => words(c, "BOUGHT WITH BITCOIN", 310, 23, 44, 616, CREAM));
    plate ||= SK.kit.paint(480, 65, (c, w, hh) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, w, hh); words(c, "POWBOT.AFRICA", w / 2, hh / 2 + 3, 48, w - 30, DARK); });
    const n = panels[id] = { seen: JSON.stringify(rows(count(id))), patch: SK.kit.paint(PW, WH + LH, draw(count(id))) };
    const at = (up, z) => [0, B + up * K, z];
    k.box({ size: [1.60 * K, 0.40 * K, 0.004], at: at(0.045, 0.204), color, glow: 3 }).box({ size: [1.60 * K, 0.009, 0.004], at: at(0.161, 0.208), color: CREAM, glow: 3, ink: false })
      .picture({ patch: head, w: 0.92 * K, at: at(0.203, 0.2085), glow: 3, ink: false }).picture({ patch: part(n.patch, 0, WH), w: 1.54 * K, at: at(0.056, 0.2085), glow: 1, ink: false })
      .picture({ patch: part(n.patch, WH, WH + LH), w: 1.54 * K, at: at(-0.091, 0.2085), glow: 3, ink: false }).picture({ patch: plate, w: 0.60 * K, at: at(-0.213, 0.2035), glow: 3 });
    return { y: Y, w: W };
  };
  const show = () => { for (const id in panels) { const p = panels[id], n = count(id), now = JSON.stringify(rows(n)); if (now !== p.seen) { p.seen = now; p.patch.repaint(draw(n)); } } };
  SK.tvs = { put, show };
})();
