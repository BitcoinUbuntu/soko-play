// PoWBoT's public clips, by country. A snapshot ships in clips.js so the stalls have something to show offline; refresh()
// asks powbot.africa for newer ones once a visit and keeps the snapshot when that fails. `join` is the only place that
// decides what a clip may be, and tools/clips.mjs builds the snapshot with the same function in Node.
(() => {
  "use strict";
  const root = typeof window === "undefined" ? globalThis : window;
  const SK = root.SK = root.SK || {};

  const BASE = "https://powbot.africa/", REFRESH_MS = 15000, TEXT_MAX = 90;
  // One stall a country. `bands` are the flag's colours, for the country pennants; they are not drawn as the flag itself.
  const COUNTRIES = [
    { id: "njeri", country: "Kenya", trader: "Njeri", bands: ["#1c1c1c", "#c8202f", "#0b7a3b"] },
    { id: "vusi", country: "South Africa", trader: "Vusi", bands: ["#0b7a4b", "#ffb81c", "#de3831", "#1a2f86"] },
    { id: "adjoa", country: "Ghana", trader: "Adjoa", bands: ["#ce1126", "#fcd116", "#0b6b3f"] },
    { id: "sunday", country: "Nigeria", trader: "Sunday", bands: ["#0a8751", "#ffffff", "#0a8751"] },
    { id: "graca", country: "Mozambique", trader: "Graça", bands: ["#0a7a5c", "#1c1c1c", "#fce100", "#d21034"] },
    { id: "mulenga", country: "Zambia", trader: "Mulenga", bands: ["#198a43", "#de2010", "#1c1c1c", "#ef7d00"] },
    { id: "speciose", country: "Burundi", trader: "Spéciose", bands: ["#ce1126", "#ffffff", "#1eb53a"] }
  ];
  const VIDEO_HOSTS = new Set(["blossom.primal.net", "video.nostr.build"]);
  const POST_HOSTS = new Set(["primal.net", "njump.me"]); // Nostr only: a clip whose post is on X stays out

  const safeUrl = (text, hosts) => {
    try {
      const u = new URL(text);
      return u.protocol === "https:" && hosts.has(u.hostname) && !u.username && !u.port ? u.href : null;
    } catch { return null; }
  };
  const clean = text => String(text ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, TEXT_MAX);
  const size = (n, fallback) => Number.isFinite(n) && n > 0 && n < 1e5 ? Math.round(n) : fallback;

  // The two public files, joined on the post's address. Only what a stall screen shows is kept.
  const join = (tracker, visits) => {
    const out = [], posts = visits?.posts || {};
    for (const s of Array.isArray(tracker?.submissions) ? tracker.submissions : []) {
      const v = s?.status === "Processed" && Object.hasOwn(posts, s.post_url) && posts[s.post_url];
      if (!v) continue;
      const m = /^(.*?)\s*\(([^)]+)\)/.exec(clean(s.project_name)), row = m && COUNTRIES.find(c => c.country === m[2]);
      const video = safeUrl(v.video, VIDEO_HOSTS), post = safeUrl(s.post_url, POST_HOSTS), date = /^\d{4}-\d\d-\d\d/.exec(s.timestamp || "");
      if (!row || !video || !post || !date) continue;
      out.push({ id: row.id, country: row.country, project: m[1], merchant: clean(s.merchant_name) || "A local merchant", date: date[0],
        video, w: size(v.width, 1080), h: size(v.height, 1920), duration: size(v.duration, 0), post });
    }
    return out.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  };

  // What the panels below the televisions show (world-tvs.js): purchases approved in the last 7 and 30 days, shops ever paid, shops first paid
  // in the last 30 days, purchases ever. By trader, and "all" together. Only ever how many, never an amount. Times are UTC.
  const DAY = 864e5;
  const count = (tracker, now = Date.now()) => {
    const out = {}, first = {};
    for (const c of [...COUNTRIES, { id: "all" }]) { out[c.id] = { week: 0, month: 0, shops: 0, fresh: 0, ever: 0 }; first[c.id] = new Map(); }
    for (const s of Array.isArray(tracker?.submissions) ? tracker.submissions : []) {
      const m = s?.status === "Processed" && /\(([^)]+)\)/.exec(clean(s.project_name)), row = m && COUNTRIES.find(c => c.country === m[1]), t = Date.parse(String(s?.timestamp || "").slice(0, 19).replace(" ", "T") + "Z");
      if (!row || !Number.isFinite(t)) continue;
      for (const id of [row.id, "all"]) {
        const n = out[id], shop = `${row.id} ${clean(s.merchant_name)}`, seen = first[id];
        n.ever++; if (now - t < 7 * DAY) n.week++; if (now - t < 30 * DAY) n.month++;
        seen.set(shop, Math.min(t, seen.get(shop) ?? t));
      }
    }
    for (const id in out) for (const t of first[id].values()) { out[id].shops++; if (now - t < 30 * DAY) out[id].fresh++; }
    return out.all.ever ? out : null;
  };
  // Without an answer from powbot.africa only what can't grow old shows: shops and purchases ever, as the snapshot has them.
  let counted = null;
  const numbers = id => counted ? counted[id] : SK.clips?.numbers?.[id] ? { shops: SK.clips.numbers[id][0], ever: SK.clips.numbers[id][1] } : null;

  let clips = null, pending = null;
  const all = () => clips || (clips = SK.clips ? SK.clips.rows.map(r => {
    const p = SK.clips.projects[r[0]], c = COUNTRIES.find(x => x.id === p[1]);
    return { id: c.id, country: c.country, project: p[0], merchant: r[1], date: r[2], video: r[3], w: r[4], h: r[5], duration: r[6], post: r[7] };
  }) : []);

  // A country's clips, newest first; a trader's id, the country's name, or "all".
  const list = which => which === "all" ? all().slice() : all().filter(c => c.id === which || c.country === which);

  const get = async (name, signal) => {
    const r = await fetch(BASE + name, { signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    return r.json();
  };
  // Resolves true when newer clips came in. Asked once a visit, and again only if nothing came back.
  const refresh = () => pending || (pending = (async () => {
    try {
      const signal = AbortSignal.timeout(REFRESH_MS);
      const visits = get("visit-videos.json", signal); visits.catch(() => {});
      const tracker = await get("tracker-data.json", signal);
      counted = count(tracker) || counted; SK.tvs?.show(); SK.boards?.news(tracker);
      const known = new Set(all().map(c => c.post)), fresh = join(tracker, await visits).filter(c => !known.has(c.post));
      if (!fresh.length) return false;
      clips = fresh.concat(all()).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
      return true;
    } catch { pending = null; return false; }
  })());

  SK.videos = { COUNTRIES, list, refresh, join, count, numbers };
})();
