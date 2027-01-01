// Morabaraba, the herd boys' game of South Africa, Lesotho and Botswana: the rules, and somebody to play against. No picture here (js/games-table.js).
// As the South African players' own rules have it: twelve cows each, dark begins. First they are put down, then one is moved along a line to
// the next point; whoever is down to three may go to any free point. Three in a row, along any line of the board and the corner lines too,
// shoots one cow of the other's, never out of a row of three while there are others. Two cows left, or no way to go: lost.
(() => {
  const SK = window.SK = window.SK || {}, N = 24, EACH = 12, QUIET = 10;
  // Three squares, the outer one first; on each eight points from the far left corner clockwise, so the even ones are corners.
  const LINES = [];
  for (let s = 0; s < 3; s++) for (let c = 0; c < 8; c += 2) LINES.push([s * 8 + c, s * 8 + c + 1, s * 8 + (c + 2) % 8]);
  for (let c = 0; c < 8; c++) LINES.push([c, 8 + c, 16 + c]); // across the squares: the middles of the sides, and the corners
  const NEXT = Array.from({ length: N }, () => []), OF = Array.from({ length: N }, () => []);
  for (const l of LINES) { for (const i of l) OF[i].push(l); for (const [a, b] of [[l[0], l[1]], [l[1], l[2]]]) { NEXT[a].push(b); NEXT[b].push(a); } }
  NEXT.forEach(n => n.sort((a, b) => a - b));

  // A game. hand and herd: how many cows still wait beside the board, and how many a player has in all. shoot: whoever's turn it is has made a
  // row and now takes a cow. quiet: moves without a shot since somebody was down to three. back: the move that would only undo and remake a row.
  const start = (first = 1) => ({ on: Array(N).fill(0), turn: first, hand: [0, EACH, EACH], herd: [0, EACH, EACH], shoot: null, quiet: 0, back: [null, null, null], over: null });
  const inRow = (on, i, who) => OF[i].some(l => l.every(k => on[k] === who));
  const rowAt = (on, i, who) => OF[i].find(l => l.every(k => on[k] === who)) || null;
  const placing = g => g.hand[g.turn] > 0;
  const flying = (g, who = g.turn) => !g.hand[who] && g.herd[who] === 3;
  const moves = g => {
    const out = [], who = g.turn; if (g.over || g.shoot) return out;
    if (g.hand[who]) { for (let i = 0; i < N; i++) if (!g.on[i]) out.push([null, i]); return out; }
    const fly = flying(g), no = g.back[who];
    for (let a = 0; a < N; a++) if (g.on[a] === who) for (const b of fly ? ALL : NEXT[a]) {
      if (g.on[b]) continue;
      if (no && no[0] === a && no[1] === b) { const on = [...g.on]; on[a] = 0; on[b] = who; if (inRow(on, b, who)) continue; }
      out.push([a, b]);
    }
    return out;
  };
  const ALL = Array.from({ length: N }, (_, i) => i);
  const targets = (g, who = g.turn) => { const it = ALL.filter(i => g.on[i] === 3 - who), loose = it.filter(i => !inRow(g.on, i, 3 - who)); return loose.length ? loose : it; };
  // Whose turn next, and whether it is over.
  const pass = (g, shot) => {
    const who = g.turn, other = 3 - who; g.shoot = null; g.turn = other;
    if (g.herd[other] < 3) g.over = { who, why: "few" };
    else if (!g.hand[1] && !g.hand[2] && !g.on.includes(0)) g.over = { who: 0, why: "full" };
    else if (!moves(g).length) g.over = { who, why: "stuck" };
    else { g.quiet = shot ? 0 : flying(g, 1) || flying(g, 2) ? g.quiet + 1 : 0; if (g.quiet >= QUIET * 2) g.over = { who: 0, why: "quiet" }; }
    return g;
  };
  // The game after a move ([from, to], null for a cow put down) or a shot; the old one stays as it was. null if it isn't allowed.
  const play = (g, [from, to]) => {
    if (!moves(g).some(m => m[0] === from && m[1] === to)) return null;
    const who = g.turn, on = [...g.on], hand = [...g.hand], back = [...g.back], broke = from !== null && inRow(on, from, who);
    if (from === null) hand[who]--; else on[from] = 0;
    on[to] = who;
    const row = rowAt(on, to, who), next = { ...g, on, hand, herd: [...g.herd], back, row }; back[who] = broke && row ? [to, from] : null;
    if (row) { next.shoot = row; return next; }
    return pass(next, false);
  };
  const shoot = (g, i) => { if (!g.shoot || g.over || !targets(g).includes(i)) return null; const on = [...g.on], herd = [...g.herd]; on[i] = 0; herd[3 - g.turn]--; return pass({ ...g, on, herd, back: [...g.back] }, true); };

  // ---- Somebody to play against ----
  // How a board looks to `who`: cows first, then rows that want one more, then room to move.
  const look = (on, hand, herd, who) => {
    let v = (herd[who] - herd[3 - who]) * 100;
    for (const l of LINES) { let a = 0, b = 0; for (const i of l) if (on[i] === who) a++; else if (on[i]) b++; if (!b) v += a === 2 ? 14 : a === 3 ? 10 : a; else if (!a) v -= b === 2 ? 14 : b === 3 ? 10 : b; }
    for (let i = 0; i < N; i++) if (on[i]) { let free = 0; for (const n of NEXT[i]) if (!on[n]) free++; v += on[i] === who ? free * 2 : free * -2; }
    return v;
  };
  // The whole turn at once, the shot with it: fn(from, to, shot) for each, with the board already changed.
  const each = (s, who, fn) => {
    const { on, hand, herd } = s, other = 3 - who;
    const land = (from, to) => {
      on[to] = who; let end = false;
      if (inRow(on, to, who)) {
        let loose = false; for (let i = 0; i < N && !loose; i++) loose = on[i] === other && !inRow(on, i, other);
        for (let i = 0; i < N && !end; i++) if (on[i] === other && (!loose || !inRow(on, i, other))) { on[i] = 0; herd[other]--; end = fn(from, to, i); herd[other]++; on[i] = other; }
      } else end = fn(from, to, null);
      on[to] = 0; return end;
    };
    if (hand[who]) { hand[who]--; for (let i = 0; i < N; i++) if (!on[i] && land(null, i)) break; hand[who]++; return; }
    const fly = herd[who] === 3;
    for (let a = 0; a < N; a++) if (on[a] === who) { on[a] = 0; let end = false; for (const b of fly ? ALL : NEXT[a]) if (b !== a && !on[b] && land(a, b)) { end = true; break; } on[a] = who; if (end) return; }
  };
  const deep = (s, who, depth, low, high) => {
    if (s.herd[who] < 3) return -9000 - depth;
    if (!depth) return look(s.on, s.hand, s.herd, who);
    let best = -1e5; each(s, who, () => { const v = -deep(s, 3 - who, depth - 1, -high, -low); if (v > best) best = v; if (v > low) low = v; return low >= high; });
    return best === -1e5 ? -9000 - depth : best;
  };
  // Thinking a little at a time, so that the picture never waits: call the answer with the milliseconds it may take; it gives null until it has made up its mind,
  // then { move, shot }. skill, 0 to 1: how far it looks, and how often something slips past it.
  const thinker = (g, skill = 1, luck = Math.random) => {
    const s = { on: [...g.on], hand: [...g.hand], herd: [...g.herd] }, who = g.turn, far = skill >= 0.7 ? 2 : skill >= 0.25 ? 1 : 0, all = [], may = moves(g); let at = 0;
    each(s, who, (from, to, shot) => { if (may.some(m => m[0] === from && m[1] === to)) all.push({ move: [from, to], shot, v: 0 }); });
    for (let i = all.length - 1; i > 0; i--) { const k = Math.floor(luck() * (i + 1)); [all[i], all[k]] = [all[k], all[i]]; }
    const now = () => performance.now();
    return ms => {
      const until = now() + ms;
      while (at < all.length) {
        const e = all[at++], { move: [from, to], shot } = e; if (from === null) s.hand[who]--; else s.on[from] = 0; s.on[to] = who; if (shot !== null) { s.on[shot] = 0; s.herd[3 - who]--; }
        e.v = -deep(s, 3 - who, far, -1e5, 1e5) + (1 - skill) * (luck() + luck() + luck() - 1.5) * 70;
        if (shot !== null) { s.on[shot] = 3 - who; s.herd[3 - who]++; } s.on[to] = 0; if (from === null) s.hand[who]++; else s.on[from] = who;
        if (now() >= until && at < all.length) return null;
      }
      return all.reduce((a, b) => b.v > a.v ? b : a);
    };
  };
  SK.mora = { N, EACH, NEXT, LINES, QUIET, start, moves, play, shoot, targets, placing, flying, inRow, thinker };
})();
