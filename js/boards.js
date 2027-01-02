// What fills itself in the information centre, from the public files on powbot.africa. The LEADERBOARD hangs along the wall where the boards UBUNTU, EKASI and
// MEMBERS were (Glenn): the ten projects that have paid the most merchants this epoch. PLACES shows the three merchants that are newest to PoWBoT. Names, days
// and how many, never an amount, and no logos: those belong to the projects, who have not been asked. Without an answer the lines stay empty.
(() => {
  "use strict";
  const root = typeof window === "undefined" ? globalThis : window, SK = root.SK = root.SK || {}, PI = Math.PI, TOP = 10, NEW = 3;

  // ---- Who is on the boards ----
  const clean = (t, n = 60) => String(t ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const late = (a, b) => a.at < b.at ? 1 : a.at > b.at ? -1 : 0;
  // The approved posts: project, country, merchant, time.
  const posts = tracker => (Array.isArray(tracker?.submissions) ? tracker.submissions : []).flatMap(s => {
    const m = s?.status === "Processed" && /^(.*?)\s*\(([^)]+)\)/.exec(clean(s.project_name, 90)), at = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/.exec(s?.timestamp || "")?.[0], shop = clean(s?.merchant_name, 90);
    return m && at && shop ? [{ project: m[1], country: m[2], shop, at }] : [];
  });
  // The same order as the dashboard's: most merchants, then most posts, then whoever got there first.
  const order = rows => rows.sort((a, b) => b.merchants - a.merchants || b.posts - a.posts || (a.reached < b.reached ? -1 : a.reached > b.reached ? 1 : 0));
  const standings = tracker => {
    const all = new Map();
    for (const s of posts(tracker)) {
      const r = all.get(s.project) || { project: s.project, country: s.country, posts: 0, shops: new Map() }; all.set(s.project, r); r.posts++;
      if (!r.shops.has(s.shop) || s.at < r.shops.get(s.shop)) r.shops.set(s.shop, s.at);
    }
    return order([...all.values()].map(({ shops, ...r }) => ({ ...r, merchants: shops.size, reached: [...shops.values()].sort().at(-1).slice(0, 10) })));
  };
  // In the first days of an epoch too few have begun: then how the last one ended.
  const lastEpoch = shops => {
    const now = Number(shops?.current_epoch); if (!(now > 1)) return [];
    return order((shops.projects || []).map(p => { const paid = (p.merchants || []).filter(m => m.epochs?.[now - 1]); return { project: clean(p.name), country: clean(p.country), posts: paid.reduce((n, m) => n + m.epochs[now - 1], 0), merchants: paid.length, reached: "" }; }).filter(r => r.merchants));
  };
  // A merchant is new when no finished epoch knows it. `past`: merchants-index.json.
  const newest = (tracker, past) => {
    const known = new Set((past?.merchants || []).map(m => clean(m.name, 90))), first = new Map();
    for (const s of posts(tracker)) if (!known.has(s.shop) && !(first.get(s.shop)?.at <= s.at)) first.set(s.shop, s);
    return [...first.values()].sort(late);
  };
  const before = past => (past?.merchants || []).filter(m => /^\d{4}-\d\d-\d\d/.test(m.first || "") && m.projects?.length).map(m => ({ shop: clean(m.name, 90), project: clean(m.projects[0]), country: clean(m.country), at: m.first })).sort(late);
  SK.boardsCount = { standings, lastEpoch, newest, before };
  if (typeof document === "undefined") return;

  const { node, add, vec } = SK.math;
  // ---- Where the boards are in the room: degrees and metres from its middle, as in its model; x along the wall, y out through it ----
  const ROOM = { x: 34, z: -23.6, yaw: -1 }, WALL = 4.78, C = Math.cos(ROOM.yaw), S = Math.sin(ROOM.yaw), rad = a => a * PI / 180;
  const at = (a, x, y) => { const r = WALL + y, c = Math.cos(rad(a)), s = Math.sin(rad(a)), p = r * c + x * s, q = r * s - x * c; return [ROOM.x + p * C - q * S, ROOM.z - p * S - q * C]; };
  const facing = a => { const [x0, z0] = at(a, 0, 0), [x1, z1] = at(a, 0, -1); return Math.atan2(x1 - x0, z1 - z0); };

  // ---- What is painted: [width, height, where it lies on our piece of the picture sheet] ----
  const BOARD = [1776, 860, 0, 0], SHEETS = [[540, 390, 1780, 0, 0, 1.645, 0.92], [310, 366, 2324, 0, -0.24, 0.99, 0.44], [310, 366, 2638, 0, 0.24, 0.99, 0.44]], W = 2948, H = 860; // for PLACES also: x on the board, height up, width
  const PLACES = 172.5, FROM = -135.9, TO = -179.1, BENT = 24, OUT = 4.63, UP = 1.5; // the leaderboard: from which degree to which, in how many strips, how far from the middle, how high its own middle
  const DARK = "#241533", PAPER = "#fff9ec", CREAM = "#fff6e2", RED = "#b8301f", VIOLET = "#6f3fa8", GREEN = "#1f8f4e", GOLD = "#ffc233", INKS = ["#c9561a", "#1a7f5c", "#b8301f"];
  const font = n => `800 ${n}px "Sign", "Arial Black", sans-serif`;
  const write = (c, t, x, y, size, most, color, align = "center") => { c.font = font(size); const w = c.measureText(t).width; if (w > most) c.font = font(size * most / w); c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(t, x, y); };
  // Two lines of about the same length, or one where the words are short enough.
  const halves = (t, short = 0) => { const w = t.split(" "); if (w.length < 2 || t.length <= short) return [t]; let k = 1, best = 1e9; for (let j = 1; j < w.length; j++) { const d = Math.max(w.slice(0, j).join(" ").length, w.slice(j).join(" ").length); if (d < best) { best = d; k = j; } } return [w.slice(0, k).join(" "), w.slice(k).join(" ")]; };
  const MONTHS = "January February March April May June July August September October November December".split(" "), day = t => `${Number(t.slice(8, 10))} ${MONTHS[Number(t.slice(5, 7)) - 1]}`;
  const named = t => t.replace(/\s*\([^)]*\)\s*$/, "") || t;
  const paper = (c, w, h) => { c.fillStyle = DARK; c.fillRect(0, 0, w, h); c.fillStyle = PAPER; c.fillRect(4, 4, w - 8, h - 8); };
  const shop = (c, x, y, s, ink) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = DARK;
    for (const [fill, ...r] of [["#f6d9a8", -62, -10, 124, 86], ["#7a4630", 14, 18, 32, 58], ["#9fd8e6", -48, 16, 46, 32]]) { c.fillStyle = fill; c.fillRect(...r); c.strokeRect(...r); }
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? PAPER : ink; c.beginPath(); c.moveTo(-60 + i * 20, -52); c.lineTo(-40 + i * 20, -52); c.lineTo(-48 + i * 24, -6); c.arc(-60 + i * 24, -6, 12, 0, PI); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  };
  const box = (c, x, y, w, h, fill) => { c.fillStyle = DARK; c.fillRect(x, y, w, h); c.fillStyle = fill; c.fillRect(x + 6, y + 6, w - 12, h - 12); };
  // The ten: three large, the others a line each. `rows` may be short or empty: then the ranks stand there without names.
  const drawBoard = (c, rows, since) => {
    const [w, h] = BOARD, head = 152; c.fillStyle = "#f3ead8"; c.fillRect(0, 0, w, h); c.fillStyle = GREEN; c.fillRect(0, 0, w, head);
    c.save(); c.translate(92, 76); c.fillStyle = c.strokeStyle = GOLD; c.lineWidth = 10; // a cup
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 38, -16, 18, 22, 0, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(-38, -48); c.lineTo(38, -48); c.quadraticCurveTo(38, 14, 0, 18); c.quadraticCurveTo(-38, 14, -38, -48); c.fill(); c.fillRect(-7, 14, 14, 20); c.fillRect(-28, 32, 56, 14); c.restore();
    write(c, "LEADERBOARD", 176, 82, 112, 920, CREAM, "left"); write(c, "MERCHANTS PAID IN BITCOIN", w - 36, since ? 56 : 79, 34, 600, CREAM, "right"); if (since) write(c, since.toUpperCase(), w - 36, 102, 34, 600, GOLD, "right");
    [[172, 268, GOLD], [454, 190, "#dfe3ea"], [658, 182, "#e6a56b"]].forEach(([y, tall, fill], i) => {
      const r = rows[i], big = !i, x = 24, wide = 716, tx = x + 160; box(c, x, y, wide, tall, PAPER); c.fillStyle = fill; c.fillRect(x + 6, y + 6, 126, tall - 12); c.fillStyle = DARK; c.fillRect(x + 132, y + 6, 5, tall - 12); write(c, String(i + 1), x + 69, y + tall / 2 + 7, big ? 120 : 92, 110, DARK); if (!r) return;
      const t = big ? halves(r.project.toUpperCase(), 12) : [r.project.toUpperCase()]; if (t.length > 1) t.forEach((s, k) => write(c, s, tx, y + 70 + k * 62, 62, 350, DARK, "left")); else write(c, t[0], tx, y + tall * 0.4, big ? 62 : 54, 370, DARK, "left");
      write(c, r.country, tx, t.length > 1 ? y + 198 : y + tall * 0.7, big ? 40 : 36, 370, RED, "left"); const nx = x + wide - 94; write(c, String(r.merchants), nx, y + tall * 0.43, big ? 130 : 96, 160, GREEN); write(c, r.merchants === 1 ? "MERCHANT" : "MERCHANTS", nx, y + tall * 0.8, 25, 164, DARK);
    });
    const x = 764, wide = w - 24 - x, y0 = 172, n = TOP - 3, tall = (h - y0 - 20) / n; box(c, x, y0, wide, tall * n, PAPER);
    for (let i = 0; i < n; i++) {
      const r = rows[i + 3], y = y0 + i * tall, m = y + tall / 2 + 2; if (i % 2) { c.fillStyle = "#e9f3e4"; c.fillRect(x + 6, y, wide - 12, tall); } if (i) { c.fillStyle = DARK; c.fillRect(x + 6, y - 1.5, wide - 12, 3); }
      write(c, String(i + 4), x + 62, m, 54, 80, DARK); if (r) { write(c, r.project, x + 124, m, 46, 440, DARK, "left"); write(c, r.country, x + 590, m, 34, 240, RED, "left"); write(c, String(r.merchants), x + wide - 74, m, 60, 100, GREEN); }
    }
  };
  const drawPlace = (c, r, i) => {
    const t = halves(named(r.shop)); paper(c, i ? 310 : 540, i ? 366 : 390); c.fillStyle = VIOLET;
    if (!i) { c.fillRect(4, 236, 532, 150); shop(c, 104, 118, 1.1, INKS[0]); c.fillStyle = "#c8362b"; c.fillRect(200, 28, 140, 40); write(c, "NEWEST", 270, 50, 28, 124, PAPER); t.forEach((s, k) => write(c, s, 200, t.length > 1 ? 112 + k * 56 : 138, 56, 322, DARK, "left")); write(c, r.project, 24, 288, 46, 492, PAPER, "left"); write(c, `${r.country}, ${day(r.at)}`, 24, 340, 32, 492, "#ffd98a", "left"); }
    else { c.fillRect(4, 242, 302, 120); shop(c, 155, 76, 0.84, INKS[i]); t.forEach((s, k) => write(c, s, 155, t.length > 1 ? 172 + k * 37 : 190, 37, 282, DARK)); write(c, r.project, 155, 284, 33, 284, PAPER); write(c, `${r.country}, ${day(r.at)}`, 155, 326, 24, 284, "#ffd98a"); }
  };

  const create = ({ root }) => {
    const K = SK.kit, all = node(), rows = { leaders: [], places: [], since: "" }; add(root, all); let ready = false;
    const patch = K.paint(W, H, () => {}), part = (x, y, w, h) => ({ u0: patch.u0 + (patch.u1 - patch.u0) * x / W, u1: patch.u0 + (patch.u1 - patch.u0) * (x + w) / W, v0: patch.v0 + (patch.v1 - patch.v0) * y / H, v1: patch.v0 + (patch.v1 - patch.v0) * (y + h) / H, aspect: w / h });
    // The leaderboard: a bent plank before the three boards that were there, the painting on it in narrow strips, and a post at either end, outside the painting and hardly in front of it, or it hides the table's edge (Glenn).
    const b = K.mesh(), step = (TO - FROM) / BENT, strip = 2 * OUT * Math.tan(rad(Math.abs(step)) / 2), high = rad(Math.abs(TO - FROM)) * OUT * BOARD[1] / BOARD[0];
    for (let i = 0; i < BENT; i++) {
      const a = FROM + (i + 0.5) * step, rot = [0, facing(a), 0], [x, z] = at(a, 0, OUT - WALL), [bx, bz] = at(a, 0, OUT + 0.045 - WALL);
      b.box({ size: [strip + 0.006, 1.78, 0.06], at: [bx, UP, bz], rot, color: "#a5683f", ink: false }).picture({ patch: part(BOARD[2] + BOARD[0] * i / BENT, BOARD[3], BOARD[0] / BENT, BOARD[1]), size: [strip + 0.001, high], at: [x, UP, z], rot, ink: false });
    }
    for (const a of [FROM + 0.48, TO - 0.48]) { const [x, z] = at(a, 0, OUT + 0.043 - WALL); b.box({ size: [0.07, 1.84, 0.1], at: [x, UP, z], rot: [0, facing(a), 0], color: "#8a5533" }); }
    const k = K.mesh(), [px, pz] = at(PLACES, 0, 0); for (const [w, h, u, v, x, up, wide] of SHEETS) k.picture({ patch: part(u, v, w, h), w: wide, at: [x, up, 0.128], ink: false });
    const look = { glow: 0.36, castShadow: false, fixed: true }, board = node({ geometry: b.done(), ...look }), places = node({ geometry: k.done(), position: vec(px, 0, pz), rotation: vec(0, facing(PLACES), 0), visible: false, ...look }); add(all, board, places);
    const paint = () => { if (!ready) return; patch.repaint(c => {
      const put = ([w, h, x, y], fn) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); fn(); c.restore(); };
      put(BOARD, () => drawBoard(c, rows.leaders, rows.since)); rows.places.forEach((r, i) => put(SHEETS[i], () => drawPlace(c, r, i)));
    }); };
    (document.fonts?.load(font(40)) || Promise.resolve()).catch(() => {}).then(() => { ready = true; paint(); });

    const get = async name => { const r = await fetch("https://powbot.africa/" + name, { signal: AbortSignal.timeout(15000), credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json(); };
    // The tracker has come in; videos.js asks for it once a visit.
    SK.boards.news = async tracker => {
      try {
        const r = standings(tracker), first = posts(tracker).map(s => s.at).sort()[0];
        if (r.length >= TOP) { rows.leaders = r.slice(0, TOP); rows.since = `since ${day(first)}`; } else { const l = lastEpoch(await get("project-merchants.json")); if (l.length) { rows.leaders = l.slice(0, TOP); rows.since = "last epoch"; } }
      } catch { /* The lines stay empty. */ }
      try { const past = await get("merchants-index.json"); if (past?.merchants?.length) { let r = newest(tracker, past); if (r.length < NEW) r = r.concat(before(past)); if (r.length >= NEW) { rows.places = r.slice(0, NEW); places.visible = true; } } } catch { /* As above. */ }
      paint(); // once for both: the whole picture sheet goes to the graphics card again
    };
    // Too small to be seen from the other end of the market.
    return { root: all, rows, places, update(eye) { all.visible = Math.hypot(eye.x - ROOM.x, eye.z - ROOM.z) < 45; } };
  };
  SK.boards = { create, size: [W, H], parts: [BOARD, ...SHEETS], news: () => {} };
})();
