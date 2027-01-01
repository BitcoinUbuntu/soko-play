// Yoté, from West Africa, played there in holes in the sand with pebbles against bits of stick, and here with old glass beads, which were money there once: the rules, and somebody to play against. No picture here (js/games-table.js).
// Thirty holes, twelve pieces each, nothing on the board. A turn is one of three: lay a piece in an empty hole, move one a step along a row or a column, or jump
// over one of the other's into the empty hole behind it. The jumped piece is out, and so is one more, whichever the jumper likes. Nothing left: lost.
(() => {
  const SK = window.SK = window.SK || {}, W = 6, H = 5, N = W * H, EACH = 12, QUIET = 6;
  // Read like a page. WAYS: for each hole and each of the four ways, the next hole and the one behind it (-1: off the board).
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
  const WAYS = Array.from({ length: N }, (_, i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [at(i % W + a, Math.floor(i / W) + b), at(i % W + 2 * a, Math.floor(i / W) + 2 * b)]).filter(w => w[0] >= 0));

  // A game. hand: pieces not laid yet. herd: all a player still has, on the board and in the hand. shoot: whoever's turn it is has jumped, and now takes a second piece.
  // out: the hole of the piece that was jumped in the last move. robbed: the second one came out of the hand, because none was left on the board. quiet: turns since anything was laid or taken.
  const start = (first = 1) => ({ on: Array(N).fill(0), turn: first, hand: [0, EACH, EACH], herd: [0, EACH, EACH], shoot: null, out: null, robbed: false, quiet: 0, over: null });
  const placing = g => g.hand[g.turn] > 0;
  const moves = g => {
    const out = [], who = g.turn; if (g.over || g.shoot) return out;
    for (let a = 0; a < N; a++) { if (!g.on[a]) { if (g.hand[who]) out.push([null, a]); } else if (g.on[a] === who) for (const [b, c] of WAYS[a]) { if (!g.on[b]) out.push([a, b]); else if (c >= 0 && g.on[b] !== who && !g.on[c]) out.push([a, c]); } }
    return out;
  };
  const between = (a, b) => a === null || Math.abs(a - b) === 1 || Math.abs(a - b) === W ? null : (a + b) / 2; // what a jump goes over
  const targets = g => { const l = []; for (let i = 0; i < N; i++) if (g.on[i] === 3 - g.turn) l.push(i); return l; };
  // Whoever has nothing left has lost. Who can't go, and six turns each in which nothing is laid or taken (our own rule, so that every bet is settled), end it too: then the one with more wins.
  const pass = g => {
    const who = g.turn, other = 3 - who, more = why => ({ who: g.herd[1] === g.herd[2] ? 0 : g.herd[1] > g.herd[2] ? 1 : 2, why }); g.shoot = null; g.turn = other;
    if (!g.herd[other]) g.over = { who, why: "none" }; else if (!moves(g).length) g.over = more("stuck"); else if (g.quiet >= QUIET * 2) g.over = more("quiet");
    return g;
  };
  const play = (g, [from, to]) => {
    if (!moves(g).some(m => m[0] === from && m[1] === to)) return null;
    const who = g.turn, other = 3 - who, on = [...g.on], hand = [...g.hand], herd = [...g.herd], over = between(from, to);
    if (from === null) hand[who]--; else on[from] = 0;
    on[to] = who; const next = { ...g, on, hand, herd, out: over, robbed: false, quiet: from === null || over !== null ? 0 : g.quiet + 1 };
    if (over === null) return pass(next);
    on[over] = 0; herd[other]--; next.shoot = [to];
    if (targets(next).length) return next;
    if (hand[other]) { hand[other]--; herd[other]--; next.robbed = true; }
    return pass(next);
  };
  const shoot = (g, i) => { if (!g.shoot || g.over || g.on[i] !== 3 - g.turn) return null; const on = [...g.on], herd = [...g.herd]; on[i] = 0; herd[3 - g.turn]--; return pass({ ...g, on, herd, out: null }); };

  // ---- Somebody to play against ----
  // s: { on, hand, herd }, changed and put back. Every whole turn, the second piece with it: fn(from, to, over, shot).
  const each = (s, who, fn) => {
    const { on, hand, herd } = s, other = 3 - who;
    for (let a = 0; a < N; a++) if (on[a] === who) for (const [b, c] of WAYS[a]) if (c >= 0 && on[b] === other && !on[c]) {
      on[a] = on[b] = 0; on[c] = who; herd[other]--; let any = false, end = false;
      for (let i = 0; i < N && !end; i++) if (on[i] === other) { any = true; on[i] = 0; herd[other]--; end = fn(a, c, b, i); herd[other]++; on[i] = other; }
      if (!any) { const h = hand[other] ? 1 : 0; hand[other] -= h; herd[other] -= h; end = fn(a, c, b, null); hand[other] += h; herd[other] += h; }
      herd[other]++; on[a] = who; on[b] = other; on[c] = 0; if (end) return;
    }
    for (let a = 0; a < N; a++) if (on[a] === who) for (const [b] of WAYS[a]) if (!on[b]) { on[a] = 0; on[b] = who; const end = fn(a, b, null, null); on[a] = who; on[b] = 0; if (end) return; }
    if (hand[who]) for (let b = 0; b < N; b++) if (!on[b]) { hand[who]--; on[b] = who; const end = fn(null, b, null, null); hand[who]++; on[b] = 0; if (end) return; }
  };
  const jumps = (on, who) => { let n = 0; for (let a = 0; a < N; a++) if (on[a] === who) for (const [b, c] of WAYS[a]) if (c >= 0 && on[b] === 3 - who && !on[c]) n++; return n; };
  // For whoever is to move: what each has, and whether somebody is about to jump. Two in the hand are safer than two in the sand.
  const look = (s, who) => (s.herd[who] - s.herd[3 - who]) * 100 + (s.hand[who] - s.hand[3 - who]) * 6 + (jumps(s.on, who) ? 170 : 0) - Math.max(0, jumps(s.on, 3 - who) - 1) * 40;
  const deep = (s, who, depth, low, high) => {
    if (!s.herd[who]) return -9000 - depth;
    if (!depth) return look(s, who);
    let best = -1e5; each(s, who, () => { const v = -deep(s, 3 - who, depth - 1, -high, -low); if (v > best) best = v; if (v > low) low = v; return low >= high; });
    return best === -1e5 ? look(s, who) : best;
  };
  // A little at a time, as in js/games-mora.js: call the answer with the milliseconds it may take; null until it knows, then { move, shot }.
  const thinker = (g, skill = 1, luck = Math.random) => {
    const s = { on: [...g.on], hand: [...g.hand], herd: [...g.herd] }, who = g.turn, far = luck() * 0.5 < skill - 0.3 ? 1 : 0, // how often it thinks of the answer to its answer
       all = []; let n = 0;
    each(s, who, (from, to, over, shot) => { all.push({ move: [from, to], over, shot, v: 0 }); });
    for (let i = all.length - 1; i > 0; i--) { const k = Math.floor(luck() * (i + 1)); [all[i], all[k]] = [all[k], all[i]]; }
    return ms => {
      const until = performance.now() + ms;
      while (n < all.length) {
        const e = all[n++], { move: [from, to], over, shot } = e, t = { on: [...s.on], hand: [...s.hand], herd: [...s.herd] }, other = 3 - who;
        if (from === null) t.hand[who]--; else t.on[from] = 0; t.on[to] = who;
        if (over !== null) { t.on[over] = 0; t.herd[other]--; if (shot !== null) { t.on[shot] = 0; t.herd[other]--; } else if (t.hand[other]) { t.hand[other]--; t.herd[other]--; } }
        // A jump is seen even on a bad day; what it gives away is what slips past.
        e.v = -deep(t, other, far, -1e5, 1e5) + (1 - skill) * (luck() + luck() + luck() - 1.5) * 190; if (g.quiet > 4 && from !== null && over === null) e.v += s.herd[who] > s.herd[other] ? 30 : -30; // ahead: let it run out; behind: do something
        if (performance.now() >= until && n < all.length) return null;
      }
      return all.reduce((a, b) => b.v > a.v ? b : a);
    };
  };
  SK.yote = { N, W, H, EACH, QUIET, start, moves, play, shoot, targets, placing, thinker };
})();
