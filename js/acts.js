// Small actions for anybody in the market: a hand that takes something out, holds it up, puts it down, hands it over. An action is a row
// of moments (`keys`) for the hands, the head and the back, and for each thing where it is from when on: in a hand, or lying somewhere.
// It never holds up the talk: whoever reads on lets it play to its end. js/acts-market.js and js/evening.js say who does what, and when.
(() => {
  "use strict";
  const SK = window.SK, { node, add, smooth, mat4 } = SK.math, { unit, cross, frame, put } = SK.eveningBook.ways, PI = Math.PI;

  // ---- What they hold. Its middle at 0. A thing for the palm lies on it: y out of the palm, z towards the wrist. ----
  const K = () => SK.kit.mesh(), C = () => SK.clay.clay();
  const line = (k, pts, w, y, color) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = Math.hypot(c - a, d - b); k.box({ size: [l + w * 0.6, 0.0012, w], at: [(a + c) / 2, y, (b + d) / 2], rot: [0, -Math.atan2(d - b, c - a), 0], color, ink: false }); } return k; };
  // Handwriting: rows of small strokes that are words from a little way off.
  const words = (k, x, z, wide, rows, gap, y, color, seed = 5) => { const r = SK.math.random(seed); for (let j = 0; j < rows; j++) { let u = x; const end = x + wide * (0.62 + r() * 0.38); while (u < end) { const l = Math.min(end - u, 0.004 + r() * 0.009), n = 2 + Math.floor(l / 0.003), pts = []; for (let i = 0; i <= n; i++) pts.push([u + l * i / n, z + j * gap + (i % 2 ? -1 : 1) * 0.0011 * (0.5 + r())]); line(k, pts, 0.0011, y, color); u += l + 0.0035; } } return k; };
  const B = (k, s, y, color) => { // the B of a bitcoin
    const w = 0.15 * s; line(k, [[-0.22 * s, -0.36 * s], [-0.22 * s, 0.36 * s]], w, y, color); line(k, [[-0.22 * s, -0.36 * s], [0.08 * s, -0.36 * s], [0.20 * s, -0.27 * s], [0.20 * s, -0.12 * s], [0.08 * s, -0.02 * s], [-0.22 * s, -0.02 * s]], w, y, color);
    line(k, [[0.08 * s, -0.02 * s], [0.25 * s, 0.08 * s], [0.25 * s, 0.26 * s], [0.10 * s, 0.36 * s], [-0.22 * s, 0.36 * s]], w, y, color); for (const x of [-0.10, 0.08]) line(k, [[x * s, -0.52 * s], [x * s, -0.36 * s]], w * 0.8, y, color), line(k, [[x * s, 0.36 * s], [x * s, 0.52 * s]], w * 0.8, y, color); return k; };
  const phone = (back, side, shows) => {
    const k = K().box({ size: [0.074, 0.010, 0.152], color: side }).box({ size: [0.066, 0.003, 0.144], at: [0, -0.006, 0], color: back }).box({ size: [0.062, 0.003, 0.128], at: [0, 0.0062, -0.003], color: "#a9e4f7", glow: 0.85 });
    if (shows === "tick") { k.box({ size: [0.054, 0.002, 0.078], at: [0, 0.0084, -0.022], color: "#2fa35c", glow: 0.7 }); line(k, [[-0.017, -0.022], [-0.005, -0.008], [0.019, -0.041]], 0.0085, 0.0102, "#fdfbf2"); }
    else if (shows === "cross") { k.box({ size: [0.054, 0.002, 0.078], at: [0, 0.0084, -0.022], color: "#d9342b", glow: 0.7 }); line(k, [[-0.015, -0.037], [0.015, -0.007]], 0.0085, 0.0102, "#fdfbf2"); line(k, [[0.015, -0.037], [-0.015, -0.007]], 0.0085, 0.0104, "#fdfbf2"); }
    else k.box({ size: [0.046, 0.002, 0.022], at: [0, 0.0086, -0.040], color: "#2f6f9a", glow: 0.6 });
    if (shows) words(k, -0.024, 0.030, 0.048, 3, 0.009, 0.0085, "#274a63"); return k.done();
  };
  const paper = (w, d, color, more) => { const k = K().box({ size: [w, 0.0016, d], color }); if (more) more(k, 0.0016); return k.done(); };
  const MAKE = {
    phoneTeal: () => phone("#17a398", "#14413f"), phoneTick: () => phone("#17a398", "#14413f", "tick"), phoneCross: () => phone("#17a398", "#14413f", "cross"), phoneRed: () => phone("#e0453a", "#8f2748"), phoneYellow: () => phone("#f2b62e", "#5c3b17"), phoneBlue: () => phone("#3f7fc0", "#1d2f55"), phoneBlack: () => phone("#3a3442", "#1d1a28"), phonePink: () => phone("#e06a9a", "#6a2347"),
    // Bread as the bread man has it: long, brown on top, pale where it was cut.
    loaf: () => { const c = C().ball({ r: 0.056, scale: [1, 0.86, 2.2], sides: 14, rings: 12, color: "#c8873f", id: 200 }).ball({ r: 0.050, at: [0, 0.010, 0], scale: [0.90, 0.88, 2.16], sides: 12, rings: 10, color: "#dba458", id: 200 }); for (const z of [-0.056, 0, 0.056]) { const y = 0.0525 - Math.abs(z) * 0.09; c.tube({ path: [[-0.018, y - 0.004, z - 0.013], [0, y, z], [0.018, y - 0.004, z + 0.013]], r: [0.001, 0.0045, 0.001], sides: 6, color: "#f0d6a2", id: 201 }); } return c.done(); },
    coins: () => { const c = C(); [[0, 0, 0], [0.018, 0.004, 0.012], [-0.014, 0.006, 0.016], [0.004, 0.010, -0.018]].forEach(([x, y, z], i) => c.cyl({ r: 0.0125, h: 0.0034, sides: 12, at: [x, y, z], rot: [0.12 * (i - 1), 0, 0.1 * i], color: i % 2 ? "#cfd3d6" : "#e0b24a", id: 202 + i })); return c.done(); },
    note: () => paper(0.066, 0.034, "#a9c48f", (k, y) => { k.box({ size: [0.056, 0.0012, 0.024], at: [0, y, 0], color: "#c9dcae", ink: false }).box({ size: [0.014, 0.0012, 0.014], at: [0.014, y + 0.0012, 0], color: "#6f9468", ink: false }); }),
    stamp: () => K().box({ size: [0.026, 0.0065, 0.020], color: "#a9c48f" }).box({ size: [0.027, 0.0012, 0.0205], at: [0, 0.0012, 0], color: "#6f9468", ink: false }).done(), // a banknote folded as small as a stamp
    cup: () => C().surf({ at: (u, v, o) => { const r = 0.029 + 0.011 * v; o[0] = Math.sin(u) * r; o[1] = v * 0.075 - 0.037; o[2] = Math.cos(u) * r; }, nu: 16, nv: 3, color: "#e2513c", id: 206 }).cyl({ r: 0.034, h: 0.004, sides: 16, at: [0, 0.022, 0], color: "#5a2f1c", id: 207 }).cyl({ r: 0.029, h: 0.004, sides: 14, at: [0, -0.036, 0], color: "#b83d2d", id: 206 }).tube({ path: [[0.036, 0.022, 0], [0.062, 0.018, 0], [0.060, -0.014, 0], [0.032, -0.022, 0]], r: 0.0055, color: "#e2513c", id: 206 }).done(),
    driver: () => C().tube({ path: [[0, 0, 0.055], [0, 0, 0.048], [0, 0, 0.012], [0, 0, -0.040]], r: [0.010, 0.0145, 0.0125, 0.012], sides: 9, color: "#e04a34", id: 208 }).cyl({ r: 0.0130, h: 0.010, sides: 10, at: [0, 0, -0.044], rot: [PI / 2, 0, 0], color: "#f2c14a", id: 209 }).tube({ path: [[0, 0, -0.045], [0, 0, -0.135]], r: 0.0042, sides: 6, color: "#aab3c4", id: 210 }).done(),
    screw: () => C().cyl({ r: 0.0105, top: 0.0085, h: 0.006, sides: 14, at: [0, 0.012, 0], color: "#c9ced8", id: 211 }).cyl({ r: 0.0044, top: 0.0048, h: 0.024, sides: 8, at: [0, -0.003, 0], color: "#9aa3b2", id: 212 }).cyl({ r: 0.0052, h: 0.0022, sides: 3, at: [0, 0.0152, 0], color: "#4a4658", id: 213 }).done(), // its head has three sides
    sticker: () => { const k = K().cyl({ r: 0.052, h: 0.0022, sides: 28, color: "#fffaf0" }).cyl({ r: 0.045, h: 0.0022, sides: 28, at: [0, 0.0010, 0], color: "#f7931a", ink: false }); return B(k, 0.056, 0.0030, "#ffffff").done(); },
    onion: () => C().ball({ r: 0.036, scale: [1, 0.92, 1], sides: 14, rings: 10, color: "#b5486e", id: 214 }).ball({ r: 0.031, at: [0, 0.006, 0], scale: [0.92, 0.98, 0.92], sides: 12, rings: 8, color: "#cf6d8c", id: 214 }).tube({ path: [[0, 0.028, 0], [0.002, 0.044, 0.001], [0.006, 0.058, 0.003]], r: [0.010, 0.0045, 0.002], sides: 6, color: "#d8b27c", id: 215 }).done(),
    tomato: () => C().ball({ r: 0.036, scale: [1.08, 0.86, 1.06], sides: 14, rings: 10, color: "#d8402f", id: 216 }).tube({ path: [[-0.020, 0.030, 0.004], [0, 0.034, 0], [0.020, 0.030, -0.006]], r: 0.0034, color: "#4f8a3a", id: 217 }).tube({ path: [[0.003, 0.030, 0.021], [0, 0.034, 0], [-0.002, 0.043, -0.004]], r: 0.0034, color: "#4f8a3a", id: 217 }).done(),
    // A bag of onions: raffia net, twisted shut on top.
    onionBag: () => { const c = C(), r = SK.math.random(8); for (const [y, n, q] of [[-0.098, 5, 0.056], [-0.040, 6, 0.070], [0.018, 5, 0.056], [0.066, 3, 0.030]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y * 9; c.ball({ r: 0.040, at: [Math.sin(a) * q, y + (r() - 0.5) * 0.012, Math.cos(a) * q], scale: [1, 0.94, 1], sides: 10, rings: 8, color: i % 3 ? "#b5486e" : "#cf6d8c", id: 214 + i % 4 }); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; c.tube({ path: [[Math.sin(a) * 0.050, -0.140, Math.cos(a) * 0.050], [Math.sin(a + 0.35) * 0.108, -0.060, Math.cos(a + 0.35) * 0.108], [Math.sin(a + 0.7) * 0.104, 0.030, Math.cos(a + 0.7) * 0.104], [Math.sin(a + 1.05) * 0.052, 0.112, Math.cos(a + 1.05) * 0.052], [0, 0.150, 0]], r: 0.0034, sides: 5, color: "#e8b84a", id: 220 }); } c.tube({ path: [[0, 0.142, 0], [0.004, 0.176, 0], [0.020, 0.206, 0.004]], r: [0.013, 0.010, 0.017], sides: 8, color: "#e8b84a", id: 221 }); return c.done(); },
    // Rice with red stew, on a plate of enamel.
    rice: () => C().surf({ at: (u, v, o) => { const r = [0.050, 0.092, 0.118][Math.round(v * 2)]; o[0] = Math.sin(u) * r; o[1] = [-0.012, -0.006, 0.010][Math.round(v * 2)]; o[2] = Math.cos(u) * r; }, nu: 24, nv: 2, color: "#f4f1e6", id: 222, both: true }).cyl({ r: 0.052, h: 0.005, sides: 20, at: [0, -0.014, 0], color: "#dfe6ea", id: 222 }).cyl({ r: 0.119, h: 0.0036, sides: 28, at: [0, 0.0095, 0], color: "#2f63b0", id: 223 }).cyl({ r: 0.107, h: 0.0044, sides: 28, at: [0, 0.0105, 0], color: "#f4f1e6", id: 222 }).ball({ r: 0.076, at: [0, 0.010, 0], scale: [1, 0.55, 0.94], sides: 14, rings: 8, color: "#fbf3dc", id: 224 }).ball({ r: 0.052, at: [0.022, 0.028, 0.010], scale: [1.05, 0.50, 0.90], sides: 12, rings: 8, color: "#c93f22", id: 225 }).ball({ r: 0.018, at: [0.034, 0.052, 0.004], scale: [1.3, 0.8, 1], sides: 8, rings: 6, color: "#8a4a24", id: 226 }).ball({ r: 0.016, at: [0.004, 0.050, 0.022], scale: [1.2, 0.8, 1.1], sides: 8, rings: 6, color: "#8a4a24", id: 226 }).done(),
    bowl: () => C().surf({ at: (u, v, o) => { const a = v * 1.30; o[0] = Math.sin(u) * (0.034 + 0.054 * Math.sin(a)); o[1] = -0.032 + 0.066 * (1 - Math.cos(a)) / 0.733; o[2] = Math.cos(u) * (0.034 + 0.054 * Math.sin(a)); }, nu: 22, nv: 5, color: "#e9dcc0", id: 227 }).surf({ at: (u, v, o) => { const a = v * 1.30; o[0] = Math.sin(-u) * (0.030 + 0.053 * Math.sin(a)); o[1] = -0.026 + 0.060 * (1 - Math.cos(a)) / 0.733; o[2] = Math.cos(-u) * (0.030 + 0.053 * Math.sin(a)); }, nu: 22, nv: 5, color: "#b5502f", id: 228 }).cyl({ r: 0.035, h: 0.006, sides: 16, at: [0, -0.033, 0], color: "#c9b48c", id: 227 }).done(),
    // A round mirror from a motorbike, on its stem: y out of the glass.
    bikeMirror: () => C().cyl({ r: 0.066, h: 0.016, sides: 24, color: "#2b2733", id: 230 }).cyl({ r: 0.059, h: 0.005, sides: 24, at: [0, 0.0075, 0], color: "#cfeaf2", id: 231 }).tube({ path: [[0, -0.006, 0.062], [0, -0.012, 0.092], [0, -0.006, 0.150]], r: [0.0065, 0.0055, 0.0055], sides: 7, color: "#8b8f9c", id: 232 }).done(),
    slipPink: () => paper(0.080, 0.110, "#f39ab4", (k, y) => words(k, -0.032, -0.040, 0.060, 6, 0.0135, y, "#7a2442")), slip: () => paper(0.086, 0.150, "#fdf6e0", (k, y) => words(k, -0.034, -0.060, 0.066, 9, 0.0135, y, "#3b4a78", 9)), quarter: () => K().box({ size: [0.060, 0.006, 0.044], color: "#fdf6e0" }).box({ size: [0.061, 0.0012, 0.0445], at: [0, 0, 0], color: "#cbbf9e", ink: false }).done(),
    label: () => paper(0.130, 0.040, "#fdf6e0"), pencil: () => C().tube({ path: [[0, 0, 0.070], [0, 0, -0.058]], r: 0.0042, sides: 6, color: "#f2b62e", id: 233 }).tube({ path: [[0, 0, -0.058], [0, 0, -0.076]], r: [0.0042, 0.0008], sides: 6, color: "#e9d2a6", id: 234 }).cyl({ r: 0.0044, h: 0.010, sides: 8, at: [0, 0, 0.073], rot: [PI / 2, 0, 0], color: "#d9342b", id: 235 }).done(),
    chalk: () => C().cyl({ r: 0.0062, h: 0.055, sides: 8, rot: [PI / 2, 0, 0], color: "#fffdf2", id: 236 }).done(),
    bow: () => C().ball({ r: 0.040, at: [-0.044, 0, 0], scale: [1.05, 0.40, 0.80], sides: 12, rings: 8, color: "#f6c23a", id: 237 }).ball({ r: 0.040, at: [0.044, 0, 0], scale: [1.05, 0.40, 0.80], sides: 12, rings: 8, color: "#f6c23a", id: 237 }).ball({ r: 0.016, scale: [1, 0.9, 1.15], sides: 10, rings: 7, color: "#e0a422", id: 238 }).tube({ path: [[-0.076, 0.012, 0.012], [-0.040, 0.017, 0.004], [-0.014, 0.013, 0]], r: 0.0022, color: "#c98a18", id: 239 }).tube({ path: [[0.076, 0.012, 0.012], [0.040, 0.017, 0.004], [0.014, 0.013, 0]], r: 0.0022, color: "#c98a18", id: 239 }).done(),
    polish: () => C().cyl({ r: 0.040, h: 0.026, sides: 22, color: "#2f63b0", id: 240 }).cyl({ r: 0.0415, h: 0.009, sides: 22, at: [0, 0.013, 0], color: "#f2c14a", id: 241 }).cyl({ r: 0.022, h: 0.003, sides: 16, at: [0, 0.0185, 0], color: "#d9342b", id: 242 }).done(),
    parcel: () => K().box({ size: [0.170, 0.085, 0.130], color: "#c99b62" }).box({ size: [0.172, 0.087, 0.012], color: "#f4ead2" }).box({ size: [0.012, 0.087, 0.132], color: "#f4ead2" }).box({ size: [0.070, 0.002, 0.040], at: [0.040, 0.0435, 0.034], color: "#fdf6e0" }).done(),
    key: () => C().tube({ path: [[0, 0, -0.012], [0.012, 0, -0.026], [0, 0, -0.040], [-0.012, 0, -0.026], [0, 0, -0.012]], r: 0.0042, sides: 7, color: "#e0b24a", id: 243 }).tube({ path: [[0, 0, -0.012], [0, 0, 0.042]], r: 0.0042, sides: 7, color: "#e0b24a", id: 243 }).cyl({ r: 0.0032, h: 0.016, sides: 6, at: [0.008, 0, 0.036], rot: [0, 0, PI / 2], color: "#e0b24a", id: 243 }).cyl({ r: 0.0032, h: 0.012, sides: 6, at: [0.006, 0, 0.026], rot: [0, 0, PI / 2], color: "#e0b24a", id: 243 }).done(),
    seeds: () => { const c = C(), r = SK.math.random(4); for (let i = 0; i < 15; i++) { const a = i * 2.4, k = Math.sqrt(i / 15) * 0.030; c.ball({ r: 0.0085, at: [Math.sin(a) * k, 0.004 + (0.030 - k) * 0.35, Math.cos(a) * k], scale: [1, 0.86, 1.1], sides: 7, rings: 6, color: ["#8d8f7c", "#a7a78e", "#74786c"][i % 3], id: 244 + i % 5 }); } return c.done(); },
    shell: () => C().ball({ r: 0.013, scale: [0.80, 0.62, 1.15], sides: 12, rings: 9, color: "#fbf4e2", id: 249 }).tube({ path: [[0, 0.0078, -0.011], [0, 0.0088, 0], [0, 0.0078, 0.011]], r: 0.0014, color: "#8a6a48", id: 248 }).done(),
    cloth: () => K().box({ size: [0.080, 0.003, 0.064], color: "#231f2c" }).box({ size: [0.070, 0.001, 0.0018], at: [0, 0.002, -0.026], color: "#7a7488", ink: false }).done(),
    envelope: () => K().box({ size: [0.150, 0.0022, 0.090], color: "#e8d3a4" }).box({ size: [0.026, 0.0012, 0.022], at: [0.056, 0.0016, -0.028], color: "#c9472f", ink: false }).done()
  };
  const made = {}, shape = name => made[name] ||= MAKE[name] ? MAKE[name]() : (() => { const G = SK.marketProps; return G.merge([G.place(SK.ours.shape(name).find(s => !s.name).g, 0, 0, 0, 0, 1, { glow: 0.2 })]); })(); // or anything made in Blender

  // ---- Hands. In metres from where somebody of 1.66 m stands: x to the side of that hand, y up, z in front. ----
  const HANDS = {
    pocket: [[0.255, 0.930, 0.105], [-0.20, -0.95, 0.15], [-0.95, 0.10, -0.15], "piece", 0.9], apron: [[0.115, 0.985, 0.200], [-0.45, -0.85, 0.10], [-0.10, 0.10, -0.98], "piece", 1.1],
    reads: [[0.120, 1.165, 0.320], [-0.30, 0.86, 0.42], [-0.30, 0.42, -0.86], "piece", 1.0],     // looks at it
    shows: [[0.190, 1.225, 0.370], [-0.05, 0.98, 0.10], [-0.12, 0.15, 0.98], "piece", 0.9],       // turns it to whoever stands before them
    gives: [[0.130, 1.060, 0.460], [-0.10, 0.10, 0.99], [-0.15, 0.98, -0.05], "flat", 0.9],         // on the open hand
    low: [[0.150, 0.985, 0.420], [-0.15, -0.35, 0.92], [-0.15, -0.90, -0.40], "piece", 0.9],
    waits: [[0.175, 1.020, 0.330], [-0.35, 0.12, 0.92], [-0.60, 0.75, -0.10], "ease", 0.9]
  };
  const sided = (h, m) => typeof h === "string" ? sided(HANDS[h], m) : m > 0 ? h : [[-h[0][0], h[0][1], h[0][2]], [-h[1][0], h[1][1], h[1][2]], [-h[2][0], h[2][1], h[2][2]], h[3], h[4]];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const between = (a, b, k) => [mix(a[0], b[0], k), unit(mix(a[1], b[1], k)), unit(mix(a[2], b[2], k)), (k < 0.5 ? a : b)[3], a[4] + (b[4] - a[4]) * k];

  // Bones as they are once everything has moved.
  const bone = (c, name) => { const b = c.flesh.bones, m = c.flesh.model, i = m.at[name] * 12, h = m.heads[m.at[name]]; return [0, 1, 2].map(q => b[i + q * 4] * h[0] + b[i + q * 4 + 1] * h[1] + b[i + q * 4 + 2] * h[2] + b[i + q * 4 + 3]); };
  // The frame of a hand: from the wrist `far` along the fingers, y out of the palm, z back to the wrist.
  const palm = (c, side, far = 0.085, off = 0.028) => {
    const s = side > 0 ? "L" : "R", M = c.flesh.model, W = bone(c, "wrist." + s), Q = bone(c, M.at["finger3-1." + s] !== undefined ? "finger3-1." + s : "finger2-1." + s), b = c.flesh.bones, i = M.at["wrist." + s] * 12, P = c.flesh.arms[side > 0 ? 0 : 1].palm;
    const q = unit([0, 1, 2].map(r => b[i + r * 4] * P[0] + b[i + r * 4 + 1] * P[1] + b[i + r * 4 + 2] * P[2])), f = unit(Q.map((v, n) => v - W[n])), F = frame([0, 0, 0], q, f.map(v => -v)); F.p = W.map((v, n) => v + f[n] * far + F.Y[n] * off); return F;
  };
  const euler = (o, x, y, z, a = 0, b = 0, c = 0, s = 1) => mat4.compose(o, { x, y, z }, { x: a, y: b, z: c }, { x: s, y: s, z: s });

  // `at(t)`: the last moment at or before t, and how far on the way to the next one that says something about `what`.
  const span = (keys, what, t) => { let a = null, b = null; for (const k of keys) { if (!(what in k[1])) continue; if (k[0] <= t) a = k; else { b = k; break; } } return [a, b, a && b ? smooth(a[0], b[0], t) : 0]; };

  const create = ({ root }) => {
    const M1 = mat4.create(), M2 = mat4.create(), on = new Map(), left = []; // on: who is doing something; left: things that stay where they were put
    // `score`: { keys: [[second, { L, R, gaze: [side, down], bow, sink, twist }]], things: [{ of, keys: [[second, "L" | "R" | "" | [x, y, z, turns...]]], in: [offset in the hand] }], long, stays }
    const load = (c, S) => (r, t, talks) => {
      const u = S.t, K = S.keys, k = c.headY / 1.52, D = SK.move.drift;
      for (const [name, m] of [["L", 1], ["R", -1]]) {
        const [a, b, w] = span(K, name, u); if (!a || !a[1][name] && (!b || !b[1][name])) continue; const A = a[1][name], Z = b ? b[1][name] : A; if (!A && w < 0.35 || A && !Z && w > 0.65) continue;
        const h = between(sided(A || Z, m), sided(Z || A, m), A && Z ? w : 0); r.plant(m, [h[0].map((v, i) => (i === 1 ? v * k : v) + D(t * 0.7, i + m * 3) * 0.003), h[1], h[2], h[3], h[4]]);
      }
      const num = n => { const [a, b, w] = span(K, n, u); return !a ? 0 : a[1][n] + ((b ? b[1][n] : a[1][n]) - a[1][n]) * w; };
      r.bow = Math.max(r.bow, num("bow")); r.sink = Math.max(r.sink, num("sink")); r.twist += num("twist");
      { const [a, b, w] = span(K, "gaze", u); if (a && a[1].gaze && !(talks && !S.looks)) { const g = b && b[1].gaze ? mix(a[1].gaze, b[1].gaze, w) : a[1].gaze; r.fixed = true; r.gaze(g[0], g[1]); } }
      const was = r.after; r.after = () => { was?.(); for (const q of S.things) hangs(c, q, u); };
    };
    const hangs = (c, q, u) => {
      let at = ""; for (const [s, w] of q.keys) if (s <= u) at = w; const both = at === "LR", hand = both || at === "L" || at === "R";
      q.held.visible = hand; if (q.laid) q.laid.visible = Array.isArray(at);
      if (both) { const a = palm(c, 1, q.far, 0).p, b = palm(c, -1, q.far, 0).p, o = q.between || [0, 0, 0]; euler(q.held.matrix, (a[0] + b[0]) / 2 + o[0], (a[1] + b[1]) / 2 + o[1], (a[2] + b[2]) / 2 + o[2], 0, 0, 0, q.size || 1); } // level, between two hands
      else if (hand) { const m = at === "L" ? 1 : -1, o = q.in || [0, 0, 0]; put(M1, palm(c, m, q.far, q.off)); M1[15] = 1; M1[3] = M1[7] = M1[11] = 0; euler(M2, (o[0] || 0) * m, o[1] || 0, o[2] || 0, o[3] || 0, (o[4] || 0) * m, (o[5] || 0) * m, q.size || 1); mat4.mul(q.held.matrix, M1, M2); }
      else if (Array.isArray(at)) { const [x, y, z, a = 0, b = 0, d = 0] = at, p = q.laid.position, n = q.laid.rotation; p.x = x; p.y = y; p.z = z; n.x = a; n.y = b; n.z = d; }
    };
    const stop = c => { const S = on.get(c); if (!S) return; on.delete(c); if (c.load === S.load) c.load = S.before; for (const q of S.things) { q.held.visible = false; const i = c.body.children.indexOf(q.held); if (i >= 0) c.body.children.splice(i, 1); let at = ""; for (const [, w] of q.keys) at = w; if (q.laid && !Array.isArray(at)) q.laid.visible = false; } };
    const play = (c, score) => {
      stop(c); const S = { t: 0, looks: score.looks, keys: score.keys, long: score.long ?? Math.max(...score.keys.map(k => k[0])) + 0.6, stays: score.stays, before: c.load, things: (score.things || []).map(q => {
        const g = shape(q.of), held = node({ geometry: g, matrix: mat4.create(), visible: false }), lies = q.keys.some(k => Array.isArray(k[1])), laid = lies ? node({ geometry: g, visible: false, scale: { x: q.size || 1, y: q.size || 1, z: q.size || 1 } }) : null; add(c.body, held); if (laid) { add(root, laid); laid.of = q.of; left.push(laid); } return { ...q, held, laid }; }) };
      S.load = load(c, S); c.load = S.load; c.settle?.(); on.set(c, S); return S;
    };
    return {
      play, stop, shape, gone(of) { for (const n of left) if (n.of === of) n.visible = false; }, // somebody has picked it up
      get busy() { return on.size; }, does: c => on.get(c),
      // Everything put away again: at the end of the talk, or before it starts afresh.
      clear() { for (const c of [...on.keys()]) stop(c); for (const n of left) { n.visible = false; const i = root.children.indexOf(n); if (i >= 0) root.children.splice(i, 1); } left.length = 0; },
      update(dt) { for (const [c, S] of on) { S.t += dt; if (S.t > S.long && !S.stays) stop(c); } }
    };
  };
  // A thing that lies flat (y up) stood against a wall: `yaw` is the way the wall faces.
  const upright = (m, x, y, z, yaw, size = 0.104) => { const k = size / 0.104, s = Math.sin(yaw), c = Math.cos(yaw), v = [c * k, 0, -s * k, 0, s * k, 0, c * k, 0, 0, -k, 0, 0, x, y, z, 1]; for (let i = 0; i < 16; i++) m[i] = v[i]; return m; };
  SK.acts = { upright, create, NAMES: Object.keys(MAKE), shape, palm, bone, sided, HANDS, words, line };
})();
