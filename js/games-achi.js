// Achi, from Ghana: the rules, and somebody to play against. Nothing here knows about the picture (that is js/games-table.js).
// Nine points, three rows of three, read like a page. Each player puts down four pieces in turn, then slides one at a time along a
// line to the empty point next to it. Three in a row wins, a row of any direction. Whoever can't move has lost.
(() => {
  const SK = window.SK = window.SK || {}, N = 9, EACH = 4;
  // Along the rows and the columns, and from the middle to every corner.
  const NEXT = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => b).filter(b => {
    const dx = Math.abs(a % 3 - b % 3), dy = Math.abs(Math.floor(a / 3) - Math.floor(b / 3));
    return a !== b && (dx + dy === 1 || dx === 1 && dy === 1 && (a === 4 || b === 4));
  }));
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  // A game: what lies on each point (0 nothing, 1 or 2 a player), whose turn it is, and how many each has put down.
  const start = (first = 1) => ({ on: Array(N).fill(0), turn: first, down: [0, 0, 0], seen: {}, over: null });
  const row = (on, who) => LINES.find(l => l.every(i => on[i] === who)) || null;
  const placing = g => g.down[1] + g.down[2] < EACH * 2;
  // Every move there is: [from, to], with null for a piece that is put down.
  const moves = g => {
    const out = [];
    for (let to = 0; to < N; to++) if (!g.on[to]) { if (placing(g)) out.push([null, to]); else for (const from of NEXT[to]) if (g.on[from] === g.turn) out.push([from, to]); }
    return out;
  };
  const key = g => g.on.join("") + g.turn;
  // The game after a move; the old one stays as it was. over: { who: 1, 2 or 0 for nobody, row, why }.
  const play = (g, [from, to]) => {
    if (g.over || !moves(g).some(m => m[0] === from && m[1] === to)) return null;
    const on = [...g.on], down = [...g.down], who = g.turn;
    if (from === null) down[who]++; else on[from] = 0;
    on[to] = who;
    const next = { on, down, turn: 3 - who, seen: g.seen, over: null }, line = row(on, who);
    if (line) next.over = { who, row: line, why: "row" };
    else if (!moves(next).length) next.over = { who, row: null, why: "stuck" };
    else if (!placing(next)) { const k = key(next); next.seen = { ...g.seen, [k]: (g.seen[k] || 0) + 1 }; if (next.seen[k] >= 3) next.over = { who: 0, row: null, why: "again" }; } // the same board for the third time
    return next;
  };

  // ---- Somebody to play against ----
  // Achi is small enough to know all of. WORTH: for whoever is to move, 100 minus the moves to a win, the same below nothing for a loss, 0 for neither.
  let worth = null;
  const all = () => {
    const known = new Map(), boards = [];
    for (let n = 0; n < 3 ** N; n++) { const on = []; for (let i = 0, v = n; i < N; i++, v = Math.floor(v / 3)) on.push(v % 3); if (on.filter(v => v === 1).length === EACH && on.filter(v => v === 2).length === EACH) boards.push(on); }
    const open = [];
    for (const on of boards) for (const turn of [1, 2]) {
      const g = { on, turn, down: [0, EACH, EACH] }, k = key(g);
      if (row(on, 3 - turn)) known.set(k, -100); else if (row(on, turn)) known.set(k, 100);
      else { const next = moves(g).map(([f, t]) => { const o = [...on]; o[t] = o[f]; o[f] = 0; return o.join("") + (3 - turn); }); if (next.length) open.push([k, next]); else known.set(k, -100); }
    }
    // Backwards from the boards that are won and lost, a move at a time; what is never reached goes round for ever.
    for (let far = 1, news = true; news; far++) {
      news = false; const found = [];
      for (const e of open) { if (known.has(e[0])) continue; const v = e[1].map(k => known.get(k)); if (v.some(x => x < 0)) found.push([e[0], 100 - far]); else if (v.every(x => x > 0)) found.push([e[0], far - 100]); }
      for (const [k, v] of found) { known.set(k, v); news = true; }
    }
    return known;
  };
  const value = g => {
    worth ||= all();
    if (g.over) return g.over.who === g.turn ? 100 : g.over.who ? -100 : 0;
    const k = key(g), was = worth.get(k); if (was !== undefined) return was;
    if (!placing(g)) return 0;
    let best = -999; for (const m of moves(g)) best = Math.max(best, -value(play(g, m)));
    best = best > 0 ? best - 1 : best < 0 ? best + 1 : 0; worth.set(k, best); return best;
  };
  // A move for whoever's turn it is. skill, 0 to 1: how often the best one is found. A row of three is seen nearly always, and so is one that has to be stopped.
  const think = (g, skill = 1, luck = Math.random) => {
    const list = moves(g).map(m => ({ m, v: -value(play(g, m)) })).sort((a, b) => b.v - a.v), top = list.filter(e => e.v === list[0].v), any = a => a[Math.floor(luck() * a.length)].m;
    if (list[0].v === 100 && luck() < 0.6 + skill * 0.4 || luck() < skill) return any(top);
    const safe = list.filter(e => e.v > -99); return any(safe.length && luck() < 0.5 + skill * 0.5 ? safe : list);
  };
  SK.achi = { N, EACH, NEXT, LINES, start, moves, play, placing, row, value, think };
})();
