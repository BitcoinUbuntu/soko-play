// The honest card table: Spar for four, with a pack of our own design. The rules and the other players: js/games-spar.js.
// Before a card is played the whole deal is written on a slip, sealed in an envelope and pinned up in full view. Afterwards anybody may open it.
(() => {
  const SK = window.SK, { vec, node, add, lerp, smooth } = SK.math, PI = Math.PI;
  const CARD = [0.095, 0.135], RED = "#dc2f2a", INK = "#2a2230", GOLD = "#ffb52e", SEEN = 24;
  const RANKS = ["6", "7", "8", "9", "10", "J", "Q", "K", "A"], SIGNS = ["♠", "♥", "♦", "♣"], WORDS = SK.gameWords, N = WORDS.spar.board, SUIT = N.suits, NAMES = N.seats;

  // ---- The pack: large corners, one large sign, and gold beads for what a six and a seven are worth ----
  // Flat shapes, not a picture: the shared picture sheet is full, and shapes stay sharp from close by. Drawn on a card of 136 by 193, y down.
  const W = 136, H = 193, S = 0.088 / W, TAU = PI * 2;
  const disc = (x, y, rx, ry = rx, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]);
  const bend = (a, b, c, d, n = 7) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  // Letters are strokes in a box of 1 by 1: a row of points each.
  const loop = (x, y, rx, ry) => { const l = disc(x, y, rx, ry, 18); return [...l, l[0]]; }, curve = (...q) => [q[0], ...bend(...q)], SIX = [curve([0.80, 0.09], [0.38, 0.14], [0.12, 0.40], [0.13, 0.68]), loop(0.5, 0.67, 0.37, 0.27)];
  const LETTERS = [SIX, [[[0.10, 0.10], [0.88, 0.10], [0.40, 0.94]]], [loop(0.5, 0.29, 0.29, 0.20), loop(0.5, 0.71, 0.37, 0.24)], SIX.map(l => l.map(([x, y]) => [1 - x, 1.03 - y])),
    [[[-0.16, 0.24], [0.06, 0.08], [0.06, 0.94]], loop(0.76, 0.51, 0.34, 0.43)], [[[0.72, 0.08], [0.72, 0.62], ...bend([0.72, 0.62], [0.72, 1.02], [0.16, 1.04], [0.12, 0.70])]],
    [loop(0.5, 0.49, 0.40, 0.41), [[0.60, 0.68], [0.94, 0.98]]], [[[0.14, 0.06], [0.14, 0.94]], [[0.86, 0.06], [0.16, 0.58]], [[0.40, 0.42], [0.90, 0.94]]], [[[0.05, 0.94], [0.5, 0.07], [0.95, 0.94]], [[0.24, 0.66], [0.76, 0.66]]]];
  const face = (body, card, high) => {
    const s = Math.floor(card / 9), r = card % 9, ink = s === 1 || s === 2 ? RED : INK, x = W / 2, y = H / 2 + 4, m = SK.kit.mesh().add(body); let turned = false;
    // mid: what a shape with corners going in is filled from. They share the card's own line, so no ink edge comes round every stroke.
    const fill = (pts, color, up, mid) => {
      let l = pts.map(([a, b]) => turned ? [W - a, H - b] : [a, b]), area = 0; l.forEach(([a, b], i) => { const [c, d] = l[(i + 1) % l.length]; area += a * d - c * b; }); if (area > 0) l.reverse();
      if (mid) l = [turned ? [W - mid[0], H - mid[1]] : mid, ...l, l[0]];
      m.face({ points: l.map(([a, b]) => [(a - W / 2) * S, high + up * 0.0004, (b - H / 2) * S]), color, ink: false });
    };
    const stroke = (l, w, color, up) => l.forEach(([a, b], i) => { fill(disc(a, b, w / 2, w / 2, 10), color, up); if (!i) return; const [c, d] = l[i - 1], k = w / 2 / (Math.hypot(a - c, b - d) || 1), p = (b - d) * k, q = (a - c) * k; fill([[c - p, d + q], [a - p, b + q], [a + p, b - q], [c + p, d - q]], color, up); });
    const sign = (x, y, r) => {
      const at = (a, b) => [x + a * r, y + b * r], stem = () => fill([at(-0.10, 0), at(0.10, 0), at(0.34, 1), at(-0.34, 1)], ink, 2);
      if (s === 2) fill([at(0, -1), at(0.74, 0), at(0, 1), at(-0.74, 0)], ink, 2);
      else if (s === 1) fill([...bend(at(0, 0.95), at(-1.35, -0.05), at(-0.85, -1.15), at(0, -0.42)), ...bend(at(0, -0.42), at(0.85, -1.15), at(1.35, -0.05), at(0, 0.95))], ink, 2, at(0, 0));
      else if (s === 0) { fill([...bend(at(0, -1), at(1.45, 0.15), at(0.75, 0.95), at(0, 0.38)), ...bend(at(0, 0.38), at(-0.75, 0.95), at(-1.45, 0.15), at(0, -1))], ink, 2, at(0, 0)); stem(); }
      else { for (const [a, b] of [[0, -0.5], [-0.5, 0.18], [0.5, 0.18]]) fill(disc(...at(a, b), r * 0.45, r * 0.45, 16), ink, 2); fill(disc(x, y, r * 0.2), ink, 2); stem(); }
    };
    const shape = (pts, mid) => { const l = pts.map(([a, b]) => [x + a, y + b]); fill(l, GOLD, 1, [x + mid[0], y + mid[1]]); stroke([...l, l[0]], 3, INK, 2); };
    if (r === 8) shape(Array.from({ length: 24 }, (_, i) => { const a = i * PI / 12, k = i % 2 ? 41 : 52; return [Math.sin(a) * k, -Math.cos(a) * k]; }), [0, 0]);                        // the ace: the sun from the back of the cards
    if (r === 7) shape([[-25, -27], [-30, -60], [-15, -45], [0, -67], [15, -45], [30, -60], [25, -27]], [0, -34]);                                                                    // the king: a crown
    if (r === 6) { for (const k of [-1, 1]) shape([[0, -50], [k * 8, -66], [k * 21, -68], [k * 16, -55]], [k * 11, -60]); shape([[-29, -27], ...bend([-29, -27], [-31, -62], [31, -62], [29, -27])], [0, -35]); stroke([[x - 26, y - 37], [x, y - 43], [x + 26, y - 37]], 3, INK, 2); } // the queen: a headwrap with its knot on top
    if (r === 5) shape([[-28, -28], [-25, -47], [-8, -57], [16, -55], [27, -44], [46, -33], [46, -28]], [5, -38]);                                                                    // the jack: a flat cap
    sign(x, y + (r > 4 && r < 8 ? 10 : 0), r === 8 ? 27 : 38);
    if (r < 2) for (let i = 0, n = 3 - r; i < n; i++) { const a = x + (i - (n - 1) / 2) * 17; fill(disc(a, y + 58, 7.5), INK, 1); fill(disc(a, y + 58, 5), GOLD, 2); }
    for (const t of [false, true]) { turned = t; const [lw, left] = r === 4 ? [25, 11] : [25, 10]; for (const l of LETTERS[r]) stroke(l.map(([a, b]) => [left + a * lw, 10 + b * 33]), 7, ink, 2); sign(23, 61, 12.5); }
    return m.done();
  };

  const sparTable = ({ root, ui, hear, done, bench, talk, story, tally, keep, host }) => {
    const S = SK.spar, { fill, tell, turnOf } = talk, pot = talk.wager("spar", story), { h } = SK.ui, K = { half: [0.335, 0.345], mid: [0, -0.008, 0], far: 1.72 }, BOARD = { half: [0.27, 0.27], mid: [-1.55, -1.50, 0.50], pitch: 0.10 };
    const B = bench("spar", K, ui, () => card), { place, at, frame, fresh } = B, body = SK.ours.shape("card-front")[0].g;
    let low = 9, high = -9; for (let i = 1; i < body.data.length; i += SK.kit.FLOATS) { low = Math.min(low, body.data[i]); high = Math.max(high, body.data[i]); }
    const faces = {}; for (const c of S.PACK) faces[c] = face(body, c, high);
    // Seats go round as the game does: the player, then to the left, across, to the right.
    const LOOK = [0, -PI / 2, PI, PI / 2], HEAP = [0.250, 0.252], REST = [-0.250, 0.252];
    const inHand = (seat, k, n) => { const s = k - (n - 1) / 2; return seat === 0 ? [s * 0.102, -0.272, 0.001] : seat === 1 ? [-0.262, -s * 0.034, k * 0.0036] : seat === 2 ? [-s * 0.034, 0.270, k * 0.0036] : [0.262, s * 0.034, k * 0.0036]; };
    const OUT = [[0, -0.098], [-0.109, 0], [0, 0.098], [0.109, 0]];
    const cards = Array.from({ length: 20 }, (_, i) => { const seat = i % 4, k = Math.floor(i / 4), [x, y, up] = inHand(seat, k, 5); return { card: S.PACK[i], seat, x, y, up, turn: LOOK[seat], a: PI, where: "hand", node: node({ geometry: faces[S.PACK[i]], glow: 0.2 }) }; });
    const set = c => { const [x, y, z] = at(c.x, c.y, c.up + Math.sin(c.a) * CARD[0] / 2 + lerp(0.0004 - low, high + 0.0012, c.a / PI)), n = c.node; n.position.x = x; n.position.y = y; n.position.z = z; n.rotation.y = place.yaw + c.turn; n.rotation.z = c.a; };
    for (const c of cards) { set(c); add(root, c.node); }
    const rest = node({ geometry: SK.ours.shape("card-pack")[0].g, glow: 0.2, rotation: vec(0, place.yaw + 0.12, 0) }); [rest.position.x, rest.position.y, rest.position.z] = at(...REST, 0.001); add(root, rest);
    // The envelope on its board, and the slip that comes out of it.
    const pinned = name => { const n = node({ geometry: SK.ours.shape(name)[0].g, rotation: vec(0, place.yaw, 0) }); add(root, n); return n; }, hang = (n, y, up) => { [n.position.x, n.position.y, n.position.z] = at(-1.55, y, up - SK.games.TOP.spar); };
    const shut = pinned("envelope"), torn = pinned("envelope-open"), slip = pinned("envelope-slip"); hang(shut, -1.548, 1.155); hang(torn, -1.548, 1.155); hang(slip, -1.546, 1.16); torn.visible = slip.visible = false;
    const sealed = open => { shut.visible = !open; torn.visible = slip.visible = open; };

    // ---- Time: a row of short moves. They stand still while nobody is at the table, and go on when he is back. ----
    let on = false, moves = [], g = null, score = [0, 0, 0, 0], running = false, over = true, offers = false, picking = null, shot = "", mark = null, note = null, led = null, line = null, paid = false; // paid: for a wager, settled after every hand; then `score` is what each has won or lost at it; line: what whoever sits there has just said; led: the suit that counts in this round
    const move = (time, fn) => new Promise(ok => moves.push({ t: 0, time: ui.calm ? Math.min(time, 0.12) : time, fn, ok })), wait = time => new Promise(ok => moves.push({ t: 0, time, fn() {}, ok }));
    const go = (c, [x, y, up = 0], { turn = c.turn, a = c.a, time = 0.32, hop = 0.03 } = {}) => { const f = [c.x, c.y, c.up, c.turn, c.a]; while (turn - f[3] > PI) turn -= PI * 2; while (f[3] - turn > PI) turn += PI * 2; return move(time, t => { const k = smooth(0, 1, t); c.x = lerp(f[0], x, k); c.y = lerp(f[1], y, k); c.up = lerp(f[2], up, k) + Math.sin(t * PI) * hop; c.turn = lerp(f[3], turn, k); c.a = lerp(f[4], a, k); }); };
    const hand = seat => cards.filter(c => c.where === "hand" && c.seat === seat).sort((a, b) => a.card - b.card), jog = () => (Math.random() - 0.5) * 0.12;
    const tidy = seat => { const l = hand(seat); return Promise.all(l.map((c, k) => go(c, inHand(seat, k, l.length), { time: 0.2, hop: 0 }))); };

    // ---- The card beside the table ----
    const status = h("p.status", { role: "status" }), ends = h("div.ends"), paper = h("ul.sealed", { hidden: true, "aria-label": N.slip });
    const rows = NAMES.map((n, i) => h("div.side", { "data-who": i + 1 }, h("i", { "aria-hidden": "true" }), h("b", null, n), h("span", null, "0")));
    let asked = null, facing = false; const turnTo = v => { facing = v; if (host) host.facing = v; box.dataset.view = v ? "host" : ""; }; // asked: how long they have been waiting for an answer
    const how = talk.teach({ id: "spar", card: () => card, title: N.name, tally, keep, fresh, v: { goal: S.GOAL, ...pot.v }, back: () => (ends.children.length > 1 ? ends.firstChild : card).focus({ preventScroll: true }) });
    const card = h("section.table-card", { "aria-label": N.name, tabindex: "-1" }, how.head, h("p.rule", null, fill(N.rule, { goal: S.GOAL })), h("div.sides", null, [rows[0], rows[2], rows[1], rows[3]]), pot.line, status, paper, ends);
    const spots = Array.from({ length: 5 }, (_, i) => h("button.spot.slip", { onclick: () => { how.close(); picking?.(i); } })), ring = h("div.spot.slip.won", { hidden: true, "aria-hidden": "true" }), dims = [0, 1, 2].map(() => h("div.spot.slip.dim", { hidden: true, "aria-hidden": "true" }));
    const box = h("div.table", { hidden: true, "data-game": "spar" }, h("div.spots", { role: "group", "aria-label": N.hand }, spots, dims, ring), card, pot.have);
    let said = []; // as it stands on the card now, without the greeting of whoever comes back: that is said once
    const say = (text, mood = "") => { if (typeof text !== "string" && text !== said[0]) host?.voice(text, mood === "lost" ? "neutral" : "happy"); said = [text, mood]; tell(status, typeof text === "string" ? [["*", text]] : text, pot.v); pot.show(); card.dataset.end = mood; card.classList.toggle("gt-over", over && !offers); rows.forEach((r, i) => { r.lastChild.textContent = paid && score[i] ? (score[i] > 0 ? "+" : "−") + Math.abs(score[i]) : score[i]; r.classList.toggle("turn", !offers && !!g && !g.over && g.turn === i); }); };
    const leaveB = () => h("button.btn", { onclick: () => done() }, WORDS.table.leave);
    const ask = list => new Promise(ok => { asked = 0; ends.replaceChildren(...list.map(([text, kind, value]) => h("button.btn" + kind, { onclick: () => { asked = null; if (value !== "leave") ends.replaceChildren(leaveB()); ok(value); } }, text)), leaveB()); ends.firstChild.focus({ preventScroll: true }); fresh(); });
    const nameOf = c => fill(N.card, { rank: N.ranks[S.rank(c)], suit: SUIT[S.suit(c)] }), shown = c => h("span" + (S.suit(c) === 1 || S.suit(c) === 2 ? ".r" : ""), null, RANKS[S.rank(c)] + SIGNS[S.suit(c)]);
    const point = () => new Promise(ok => {
      const mine = hand(0), may = S.moves(g);
      picking = i => { const c = mine[i]; if (!c || !may.includes(c.card)) return; picking = null; dress(); ok(c); };
      spots.forEach((b, i) => { const c = mine[i]; b.setAttribute("aria-label", c ? nameOf(c.card) + (may.includes(c.card) ? "" : ", " + N.notNow) : ""); b.setAttribute("aria-disabled", String(!c || !may.includes(c.card))); }); dress(); card.focus({ preventScroll: true });
    });
    const dress = () => { const mine = hand(0), may = picking ? S.moves(g) : []; spots.forEach((b, i) => { b.hidden = !mine[i]; b.className = "spot slip" + (mine[i] && may.includes(mine[i].card) ? " free" : ""); }); };

    let asks = null; // what he is asked at the end of a hand
    // ---- One hand, and a game of them ----
    const alone = () => g.rounds.at(-1).table.filter(t => S.suit(t.card) === led).length === 1;
    const play = async dealer => {
      mark = led = null; await Promise.all(cards.map((c, i) => go(c, [...REST, 0.03], { turn: 0.12, a: PI, time: 0.34 }))); sealed(false);
      g = S.deal(dealer); const first = (dealer + 1) % 4; note = JSON.stringify(g.hands); // the slip: written before a card is played, and not touched again
      let n = 0; for (let b = 0, from = 0; b < 2; from = 3, b++) for (let s = 0; s < 4; s++) for (let k = from; k < (b ? 5 : 3); k++) { const seat = (first + s) % 4, c = cards[n++]; c.seat = seat; c.card = g.hands[seat][k]; c.where = "pack"; c.node.geometry = faces[c.card]; }
      say([...(line || []), ["*", fill(N.deals[dealer ? 1 : 0], { who: NAMES[dealer] }) + " " + N.written]]); line = null; await wait(0.5); n = 0;
      pot.live(); for (const many of [3, 2]) for (let s = 0; s < 4; s++) { const seat = (first + s) % 4, l = cards.slice(n, n += many); l.forEach(c => { c.where = "hand"; }); hear("tap"); const all = hand(seat); await Promise.all(all.map((c, k) => go(c, inHand(seat, k, all.length), { turn: LOOK[seat], a: seat ? PI : 0, time: 0.24 }))); }
      await wait(0.4);
      while (!g.over) {
        const r = g.rounds.length + 1, me = g.turn === 0, open = !g.table.length, head = (r === 5 ? N.last : fill(N.round, { n: r })) + " "; let c; if (open) led = null;
        if (me) {
          const has = led !== undefined && !open && hand(0).some(c => S.suit(c.card) === led), first = !open && NAMES[g.table[0].who];
          say(head + fill(open ? N.lead : has ? N.follow : N.free, { who: first, suit: SUIT[led] })); c = await point();
        } else { say(head + fill(open ? N.starts : N.plays, { who: NAMES[g.turn], suit: SUIT[led] })); await wait(0.35 + Math.random() * 0.3); const pick = S.think(g, 0.5); c = cards.find(q => q.card === pick); }
        const who = g.turn; if (open) led = S.suit(c.card); g = S.play(g, c.card); c.where = "out"; await Promise.all([go(c, [...OUT[who], 0.004 * g.table.length], { turn: jog(), a: 0, time: 0.34 }), tidy(who)]); hear("tap"); dress();
        if (g.taken) {
          mark = cards.find(q => q.card === g.taken.card); if (!g.over) say(fill(N.takes[g.taken.who ? 1 : 0], { who: NAMES[g.taken.who], n: r, card: nameOf(g.taken.card), best: N.best[alone() ? 1 : 0], suit: SUIT[led] })); await wait(g.over ? 0.5 : 1.25); if (g.over) break;
          mark = null; const out = cards.filter(q => q.where === "out"); hear("page"); await Promise.all(out.map((q, k) => { q.where = "heap"; return go(q, [HEAP[0] + jog() * 0.1, HEAP[1] + jog() * 0.1, ((r - 1) * 4 + k) * 0.0033], { turn: jog() * 2, time: 0.3 }); }));
        }
      }
      const { who, points } = g.over; const each = points * pot.v.one; if (paid) score = score.map((n, i) => n + (i === who ? 3 : -1) * each); else score[who] += points; const last = nameOf(g.over.card), v = { who: NAMES[who], card: last, best: N.best[alone() ? 1 : 0], suit: SUIT[led], points: N.points[points], score: score[who], each, sum: each * 3, ...pot.v }; over = paid || score[who] >= S.GOAL; hear(who ? "trustDown" : "cleared");
      if (over) { tally.games = (tally.games || 0) + 1; if (!who) tally.won = (tally.won || 0) + 1; if (paid) pot.paid(who ? -each : each * 3); keep(); }
      const talks = over && (!paid || points > 1 || tally.games % 3 === 0); // for a wager every hand is a game: they don't say something after each one
      const end = () => { say([["*", fill(paid ? N.paid[who ? 1 : 0] + (pot.short ? " " + pot.offer : "") : N.wins[who ? 1 : 0] + (over ? " " + N.game[who ? 1 : 0] : ""), v)], ...(talks ? who ? turnOf(WORDS.spar.lose, tally.games - (tally.won || 0) - 1) : turnOf(WORDS.spar.win, tally.won - 1) : [])], who ? "lost" : "won"); }; end();
      for (;;) {
        // Asked again when he comes back to the table: he may have won or lost elsewhere since.
        const k = await new Promise(ok => { asks = () => ask([...(over ? ways(paid) : [[N.next, ".wide", "next"]]), [N.open, "", "open"]]).then(ok); asks(); }); asks = null; if (k !== "open") { if (over) stake(k); return who; }
        await envelope();
      }
    };
    // Anybody may look: what the slip says was dealt, beside what was really played.
    const envelope = async () => {
      const [text, mood] = said, was = JSON.parse(note), played = NAMES.map((_, i) => g.rounds.map(r => r.table.find(t => t.who === i).card));
      mark = null; box.dataset.shot = shot = "envelope"; sealed(false); say(N.hung); await wait(1.0); hear("page"); sealed(true); await move(0.6, t => hang(slip, -1.546, 1.16 + 0.112 * smooth(0, 1, t)));
      const fits = was.map((l, i) => l.length === 5 && l.every(c => played[i].includes(c)));
      paper.replaceChildren(...was.map((l, i) => h("li", null, h("b", null, NAMES[i]), [...l].sort((a, b) => a - b).map(shown), h("span.ok", null, fits[i] ? "✓" : "✗")))); paper.hidden = false;
      say(fits.every(Boolean) ? [["*", N.fits], ...WORDS.spar.checked.say] : N.differs); await ask([[N.back, ".wide", "back"]]); paper.hidden = true; box.dataset.shot = shot = ""; say(text, mood); hang(slip, -1.546, 1.16);
    };
    // Before a game: as friends, or what everybody puts in, what is in the pot, and what he has.
    const ways = more => { const l = [[WORDS.table.free, more && !pot.short ? "" : ".wide", "free"]]; if (!pot.short) l[more ? "unshift" : "push"]([more ? N.next : fill(N.wager, pot.v), ".wide", "put"]); return l; }, stake = k => { paid = k !== "free"; if (paid) { pot.back(); pot.put(); } else pot.play(); pot.show(); };
    const offer = () => { let closed = ""; /* he closed the page in the middle of the last hand: said once */ if (pot.gone()) { closed = N.closed + " "; tally.games = (tally.games || 0) + 1; keep(); } say([...(closed ? [] : pot.short || !line ? WORDS.spar.friendly.say : line), ["*", closed + fill(pot.offer, pot.v)]]); line = null; return ask(ways()); };
    // from: who deals, when a wager goes straight on; then what each has won or lost at it stands.
    const match = async (asked, from) => {
      running = true; if (from === undefined) score = [0, 0, 0, 0]; over = false; if (!asked) { offers = true; const k = await new Promise(ok => { const again = () => offer().then(ok); offers = again; again(); }); offers = false; stake(k); hear("tap"); }
      const was = paid; let dealer = from ?? Math.floor(Math.random() * 4); while (!over) dealer = await play(dealer); match(true, was && paid ? dealer : undefined);
    };

    const open = () => { on = true; box.hidden = false; host?.sit(true); line = tally.told ? turnOf(WORDS.spar.again, tally.visits = (tally.visits ?? -1) + 1) : null; if (!running) { ends.replaceChildren(leaveB()); match(); } else if (offers) offers(); else { if (line && !over && said.length) { const was = said; say([...line, ...(typeof was[0] === "string" ? [["*", was[0]]] : was[0])], was[1]); said = was; } line = null; if (over && asks) asks(); else card.focus({ preventScroll: true }); } fresh(); if (!tally.told) host?.voice(WORDS.spar.hello.say, "happy"); how.hello(); turnTo(!!host && !!offers); };
    const close = () => { if (on) { const m = g && !g.over && cards.some(c => c.where === "hand") ? WORDS.spar.away : WORDS.spar.bye; /* his cards are only worth a word while somebody still holds some */ talk.goodbye(ui, m); host?.voice(m.say, "happy"); host?.sit(false); } how.drop(); on = false; box.hidden = true; };
    const press = verb => {
      if (how.on) return how.press(verb, done);
      if (verb === "back") return done();
      const a = document.activeElement, i = spots.indexOf(a), list = [...ends.children, how.button], k = list.indexOf(a), free = spots.filter(b => b.classList.contains("free")), f = free.indexOf(a);
      if (verb === "act") { if (i >= 0 && picking || k >= 0) a.click(); else (picking ? free[0] : list[0])?.focus(); return; }
      if (picking && (verb === "left" || verb === "right")) return free[f < 0 ? (verb === "left" ? free.length - 1 : 0) : (f + (verb === "left" ? -1 : 1) + free.length) % free.length].focus();
      if (picking && verb === "up") return free[Math.max(0, f)].focus();
      if (list.length) list[k < 0 ? 0 : (k + (verb === "up" || verb === "left" ? -1 : 1) + list.length) % list.length].focus();
    };
    const update = (dt, eye) => {
      const seen = on || Math.hypot(place.at[0] - eye.x, place.at[1] - eye.z) < SEEN; if (rest.visible !== seen) { rest.visible = seen; cards.forEach(c => { c.node.visible = seen; }); }
      // Before a game and after it the camera looks round the table at the three of them; while cards are played it looks down.
      if (on) { if (asked !== null) asked += dt; const v = !!host && !shot && (offers ? true : over && !paid && asked !== null && asked > 2); if (v !== facing) turnTo(v); }
      if (!on || !moves.length || how.on) return;
      for (const m of [...moves]) { m.t = Math.min(1, m.t + dt / m.time); m.fn(m.t); if (m.t >= 1) { moves.splice(moves.indexOf(m), 1); m.ok(); } }
      cards.forEach(set);
    };
    const p = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 })), lie = (n, project, c) => { // just as the card lies
      const q = Math.sin(c.turn), k = Math.cos(c.turn), W = CARD[0] / 2, H = CARD[1] / 2; [[-k * W, -q * W], [k * W, q * W], [-q * H, k * H], [q * H, -k * H]].forEach(([a, b], i) => project(...at(c.x + a, c.y + b, c.up + 0.005), p[i]));
      const ux = p[1].x - p[0].x, uy = p[1].y - p[0].y, vx = p[3].x - p[2].x, vy = p[3].y - p[2].y, u = Math.hypot(ux, uy) || 1, v = Math.hypot(vx, vy) || 1;
      n.style.width = `${u.toFixed(0)}px`; n.style.height = `${v.toFixed(0)}px`; n.style.transform = `translate(${((p[0].x + p[1].x) / 2).toFixed(1)}px, ${((p[0].y + p[1].y) / 2).toFixed(1)}px) translate(-50%, -50%) matrix(${[ux / u, uy / u, vx / v, vy / v].map(k => k.toFixed(4)).join(", ")}, 0, 0)`;
    };
    const label = project => { hand(0).forEach((c, i) => lie(spots[i], project, c)); const hide = !mark || !!shot; if (ring.hidden !== hide) ring.hidden = hide; if (mark) lie(ring, project, mark); const off = led === null || shot ? [] : cards.filter(c => c.where === "out" && S.suit(c.card) !== led); dims.forEach((n, i) => { const c = off[i]; if (n.hidden === !!c) n.hidden = !c; if (c) lie(n, project, c); }); }; // a card of another suit can't win: it is greyed
    dress();
    return { id: "spar", name: N.name, box, open, close, press, update, frame: (eye, look) => frame(eye, look, shot ? BOARD : facing ? SK.gamePeople.VIEWS.spar : K), label, pieces: cards, seat: at(0, -1.25), middle: place.at, get shot() { return shot || (facing ? "host" : ""); }, get fov() { return B.fov; }, get game() { return g && { hand: g, score, picking: !!picking, over, shot, note }; } };
  };
  SK.sparTable = sparTable;
})();
