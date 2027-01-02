// Playing at a table: the camera looks down on the board, a tap moves a piece, and the pieces travel by themselves.
// Where the tables stand: js/games-world.js. The rules: js/games-achi.js, js/games-mora.js and js/games-yote.js. main.js lends the camera and the place PoWBoT stands.
(() => {
  const SK = window.SK, { vec, node, add, lerp, smooth } = SK.math, KEY = "soko.games";
  const PITCH = 1.12, FOV = 0.50, HOP = 0.36, LIFT = 0.022, SEEN = 24;   // radians; radians again, a long lens, so that the board stays square; seconds; metres; metres
  // The words are in js/games-words.js: here are only the shapes, the sizes and how well the other side plays.
  const W = SK.gameWords, GAMES = {
    achi: {
      half: [0.30, 0.291], near: [3, 4], begin: 4, skill: 0.3, think: [0.75, 0.6],
      shape: who => who === 1 ? "top-red" : "top-blue",
      // Each side's four wait in two little piles beside the board, mine on the right; the top one goes first.
      waits: (who, k) => [(who === 1 ? 1 : -1) * 0.213, (k < 2 ? -1 : 1) * 0.075, (k % 2) * 0.0125], last: true,
      first: tally => tally.next || 1, // whoever lost goes first in the next round (Glenn)
      thinker: (g, skill) => { const A = SK.achi; return () => ({ move: A.think(g, g.down[1] + g.down[2] === 0 ? skill * 0.5 : skill), shot: null }); },
      left: g => SK.achi.EACH - g.down[1]
    },
    mora: {
      half: [0.318, 0.368], mid: [0, -0.012, 0], near: [17, 9], begin: 21, skill: 0.2, think: [0.45, 0.45],
      shape: (who, k) => who === 2 ? "cow-pale" : k === 11 ? "cow-carved" : "cow-dark",
      waits: (who, k) => [(k - 5.5) * 0.0495, who === 1 ? -0.328 : 0.328, 0.001], last: false,
      turn: 2.7, first: () => 1, // dark begins, and that is the player
      thinker: (g, skill) => SK.mora.thinker(g, skill),
      left: g => g.hand[1]
    },
    yote: {
      half: [0.352, 0.376], mid: [0, -0.012, 0], near: [14, 15], begin: 14, skill: 0.25, think: [0.6, 0.5], both: true, // a piece may be laid or moved in any turn
      shape: who => who === 1 ? "yote-blue" : "yote-red", spin: (who, k) => Math.sin(k * 2.7 + who) * 0.35, // little, so that the light stays on one side of the glass
      waits: (who, k) => [(k - 5.5) * 0.0535, who === 1 ? -0.318 : 0.318, -0.001], last: false, high: 0.0245, sink: 0.004, // a bead lies in its hole, not on it
      first: tally => tally.next || 1,
      thinker: (g, skill) => SK.yote.thinker(g, skill),
      left: g => g.hand[1]
    }
  };
  for (const id in GAMES) Object.assign(GAMES[id], W[id].board);

  // ---- Who says what, on the card beside a table ----
  const fill = (text, v = {}) => text.replace(/\{(\w+)\}/g, (all, k) => v[k] ?? all), turnOf = (moment, n) => moment.one[((n % moment.one.length) + moment.one.length) % moment.one.length];
  // A few lines in one paragraph, each with the name of whoever speaks. The three winners are strangers until the player has found them out.
  const tell = (into, lines, v) => into.replaceChildren(...lines.filter(l => l[1]).flatMap(([who, text]) => {
    const { h } = SK.ui, p = W.people[who]; return [who === "*" ? h("span.gt-page", null, fill(text, v)) : h("span.gt-line", null, h("b.gt-name", { vars: { "--by": p.ink } }, p.as || p.name), " ", fill(text, v)), " "];
  }));
  // How to play: a few short steps on the card itself, in place of what is on it, so that the board stays free. By itself the first time, later by its button.
  const teach = ({ id, card, title, tally, keep, fresh, v, more, back }) => {
    const { h } = SK.ui, w = W[id]; let panel = null, first = false;
    const close = () => { if (!panel) return; panel.remove(); panel = null; card().classList.remove("telling"); if (!tally.told) { tally.told = 1; keep(); } fresh(); back(); };
    const open = (hello = false) => {
      if (panel) return; first = hello; const intro = h("p.status"), steps = h("ol.gt-steps", null, w.how.steps.map(s => h("li", null, fill(s, v)))), ok = h("button.btn.wide", { onclick: close }, first ? W.table.start : W.table.resume), extra = more?.();
      if (first) tell(intro, w.hello.say, v); const last = h("p.status"); if (extra) tell(last, extra, v);
      panel = h("div.gt-how", { role: "group", "aria-label": W.table.how }, first && intro, steps, extra && last, ok); card().append(panel); card().classList.add("telling"); fresh(); ok.focus({ preventScroll: true });
    };
    const button = h("button.btn.small.ask", { onclick: () => open() }, W.table.how);
    return { head: h("div.gt-head", null, h("h2", null, SK.ui.letters(title)), button), button, open, close, hello() { if (!tally.told) open(true); }, drop() { if (!panel) return; panel.remove(); panel = null; card().classList.remove("telling"); },
      get on() { return !!panel; }, press(verb, done) { if (verb === "back" && first) return done(); if (verb === "back" || verb === "act") close(); } };
  };
  // What you have, in the corner at the top right of every game, whatever the card beside the board says: Ooga bucks, and with `sats` bitcoin too.
  // It gives a start whenever it changes, up when you win and down when you pay.
  const holding = (story, sats, held = () => 0) => { // held: what lies on the table and is still his
    const { h } = SK.ui, t = W.table, rows = [["bucks", t.bucks], ...(sats ? [["sats", t.sats]] : [])].map(([key, name]) => ({ key, name, b: h("b"), n: null }));
    const node = h("div.have", { role: "group" }, rows.map((r, i) => h("p", null, i ? SK.ui.icon("coin") : h("img", { src: "art/bag/ooga-bucks.webp", alt: "" }), r.b, h("span", null, r.name))));
    const coins = node.children[1];
    return { node, show() {
      if (coins && story().visiting) coins.remove(); else if (coins && !coins.parentNode) node.append(coins); // the bitcoin is PoWBoT's
      for (const r of rows) { const n = story()[r.key] + (r.key === "bucks" ? held() : 0); if (n === r.n) continue; if (r.n !== null) { const p = r.b.parentNode; p.className = ""; void p.offsetWidth; p.className = n > r.n ? "up" : "down"; } r.n = n; r.b.textContent = n.toLocaleString("en-US"); }
      node.setAttribute("aria-label", `${t.have}: ${rows.slice(0, node.children.length).map(r => `${r.b.textContent} ${r.name}`).join(", ")}`);
    } };
  };
  // A game is friendly, or it has a bet: then everybody puts in the same, and the winner takes the pot. How much: BETS in js/games-world.js. The purse is the story's.
  // With a third number there, so much is paid for every point after each hand, and there is no pot: the most he can lose is kept back while a hand is played (js/games-cards.js).
  const wager = (id, story) => {
    const { h } = SK.ui, [bet, seats, each] = SK.games.BETS[id], t = W.table, v = { bet, pot: bet * seats, one: each, two: each * 2, three: each * 3 }, sums = each ? [each, each * 2, each * 3] : [bet, bet * seats], cell = name => h("span", null, name, " ", h("b")), cells = (each ? W[id].board.pays : [t.bet, t.pot]).map(cell), none = h("span", { hidden: true }, W[id].board.noBet || t.noBet), line = h("p.purse", null, cells, none), have = holding(story, false, () => each && story().betOn(id) || 0); let free = false;
    return { v, line, have: have.node, get on() { return free || story().betOn(id) !== undefined; }, get free() { return free; }, get own() { return story().betOn(id) || 0; }, get short() { return story().bucks < bet; }, // then there is only the friendly game; nobody lends, and nobody says where Ooga bucks are to be found (Glenn)
      get offer() { return story().bucks < bet ? W[id].board.offerFree || t.offerFree : W[id].board.offer || t.offer; },
      show() { sums.forEach((n, i) => { cells[i].lastChild.textContent = n.toLocaleString("en-US"); cells[i].hidden = free; }); none.hidden = !free; have.show(); },
      play() { free = true; }, put: () => story().placeBet(id, bet), live() { story().playBet(id); }, gone: () => story().goneBet(id),
      win() { free = false; story().endBet(id, bet * seats); }, lose() { free = false; story().endBet(id, 0); }, paid(n) { story().endBet(id, bet + n); }, // paid: what a hand brought him, or cost him
      back() { free = false; story().endBet(id, story().betOn(id) || 0); } };
  };
  const talk = { fill, tell, teach, turnOf, wager, holding, goodbye: (ui, moment) => { const l = moment.say[0]; ui.toast("note", fill(W.table.bye, { who: W.people[l[0]].name }), l[1]); } };

  let tallies = {}; try { tallies = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { /* Nothing was kept. */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(tallies)); } catch { /* For this visit only. */ } };

  // A table's own metres (x right, y away from the player, up from its top), and the eye over it. card: what stands beside the board.
  const bench = (id, K, ui, card) => {
    const place = SK.games.places.find(p => p.game === id), cos = Math.cos(place.yaw), sin = Math.sin(place.yaw), top = (place.lift || 0) + SK.games.TOP[id];
    const at = (x, y, up = 0) => [place.at[0] + x * cos - y * sin, top + up, place.at[1] - x * sin - y * cos];
    // The eye over the board: as near as the whole of it fits in the room the card leaves.
    let room = null, lens = FOV;
    const aim = () => { if (!room || room.w !== innerWidth || room.h !== innerHeight) { const r = card().getBoundingClientRect(), W = innerWidth, H = innerHeight, tall = ui.shape === "tall", top = tall && card().parentNode?.querySelector(".have")?.getBoundingClientRect().bottom || 0; room = { w: W, h: H, x0: tall ? 0 : r.right, x1: W, y0: tall ? top + 8 : 0, y1: tall ? r.top : H }; } return room; };
    // view: what to look at, if it isn't the board: { half: [x, y], mid: [x, y, up], pitch, far, tall: the same for an upright phone }. far: no farther off than this, under a roof; then the lens gets wider.
    const frame = (eye, look, view = K) => {
      if (view.tall && ui.shape === "tall") view = view.tall;
      const half = view.half, [mx, my, mz] = view.mid || [0, 0, 0], pitch = view.pitch ?? PITCH;
      const r = aim(), H = r.h, T0 = Math.tan(FOV / 2), aw = (r.x1 - r.x0) / 2, ah = (r.y1 - r.y0) / 2, q = Math.max(half[0] * H / (2 * aw), half[1] * H / (2 * ah)) * 1.02, d = Math.min(q / T0, view.far || 99), T = q / d, px = H / (2 * T * d);
      const right = ((r.x0 + r.x1) / 2 - r.w / 2) / px, up = (H / 2 - (r.y0 + r.y1) / 2) / px, c = Math.cos(pitch), s = Math.sin(pitch);
      // In the table's own metres: x right, y away from the player, z up. Slid sideways and along the picture's own upright, so that the board comes to stand in the middle of its room.
      const bx = mx - right, by = my - up * s, bz = mz - up * c, [lx, ly, lz] = at(bx, by, bz), [ex, ey, ez] = at(bx, by - d * c, bz + d * s);
      lens = 2 * Math.atan(T); look.x = lx; look.y = ly; look.z = lz; eye.x = ex; eye.y = ey; eye.z = ez;
    };
    return { place, at, frame, fresh() { room = null; }, get fov() { return lens; } };
  };

  // One table with its board, its pieces and the game on it.
  const table = (id, { root, ui, hear, done, story, host }) => {
    const K = GAMES[id], R = SK[id], w = W[id], t0 = W.table, { h } = SK.ui, { place, at, frame, fresh } = bench(id, K, ui, () => card);
    const points = SK.games.points[id], tally = tallies[id] = { won: 0, lost: 0, games: 0, ...tallies[id] };
    const pieces = [1, 2].flatMap(who => Array.from({ length: R.EACH }, (_, k) => ({ who, k, on: null, gone: false, node: node({ geometry: SK.ours.shape(K.shape(who, k))[0].g, glow: 0.2, rotation: vec(0, K.spin ? K.spin(who, k) : K.turn && K.shape(who, k) === "cow-carved" ? K.turn : k * 1.9 + who, 0) }), slot: -1, at: [0, 0, 0], from: null, to: null, t: 1, wait: 0, up: 0 })));
    const home = p => { const [x, y, up] = K.waits(p.who, p.k); return at(x, y, up); };
    const set = p => { p.node.position.x = p.at[0]; p.node.position.y = p.at[1] + p.up; p.node.position.z = p.at[2]; };
    for (const p of pieces) { p.at = home(p); set(p); add(root, p.node); }
    const send = (p, to, wait = 0) => { p.from = [...p.at]; p.to = to; p.t = 0; p.wait = wait; p.slides = false; };
    let on = false, game = null, picked = null, thinks = 0, brain = null, shot = null, took = false, marked = false, settled = "", glad = null, back = false, began = 1, line = null; // line: what whoever sits there has just said

    // Friendly games have their own strength: nobody makes the other side weak there, and then plays for a wager.
    const level = () => (pot.free ? "friendly" : "") + id, skill = () => story().skillOf(level()) ?? K.skill, learn = by => story().setSkill(level(), Math.max(0.1, Math.min(0.85, skill() + by)));

    // Whoever sits behind the table says it too, with their face and hands; the words themselves are on the card.
    const voice = (lines, mood) => host?.voice(lines, mood);

    // ---- The card beside the board, and a button on every point ----
    const status = h("p.status", { role: "status" }), free = h("button.btn.wide", { onclick: () => next(true), hidden: true }, t0.free), again = h("button.btn.wide", { onclick: () => next(), hidden: true }), leaveB = h("button.btn", { onclick: () => done() }, t0.leave);
    const side = (who, name) => h("div.side", { "data-who": who }, h("i", { "aria-hidden": "true" }), h("b", null, name), h("span", null, "0"));
    const pot = wager(id, story), rest0 = () => pot.on ? card : free;
    const how = teach({ id, card: () => card, title: K.name, tally, keep, fresh, v: pot.v, back: () => rest0().focus({ preventScroll: true }) }), mine = side(1, t0.you), theirs = side(2, K.foe);
    const card = h("section.table-card", { "aria-label": K.name, tabindex: "-1" }, how.head, h("p.rule", null, K.rule), h("div.sides", null, mine, theirs), pot.line, status, h("div.ends", null, free, again, leaveB));
    const spots = points.map((_, i) => h("button.spot", { "data-i": i }));
    const box = h("div.table", { hidden: true, "data-game": id }, h("div.spots", { role: "group", "aria-label": t0.board }, spots), card, pot.have);
    const pieceOn = i => pieces.find(p => p.on === i), mayGo = from => R.moves(game).filter(m => m[0] === from).map(m => m[1]);
    const yours = () => on && game && !game.over && pot.on && game.turn === 1, moving = () => yours() && !game.shoot && (K.both || !R.placing(game));
    const show = () => {
      if (!game) return;
      const o = game.over, wait = !o && !pot.on, my = yours(), takes = my && game.shoot ? R.targets(game) : [], put = R.placing(game), go = my && !takes.length ? picked !== null ? mayGo(picked) : put ? mayGo(null) : [] : [], can = moving() ? [...new Set(R.moves(game).map(m => m[0]))] : [];
      const doomed = game.shoot && game.turn === 2 && marked ? shot : null, row = o ? o.row || o.why === "few" && game.row : game.shoot;
      spots.forEach((b, i) => {
        const p = pieceOn(i), free = go.includes(i), own = can.includes(i), take = takes.includes(i);
        b.className = "spot" + (take ? " take" : doomed === i ? " take doomed" : free ? K.both && picked === null ? " free lay" : " free" : own && picked !== i ? " own" : "") + (picked === i ? " picked" : "") + (row && row.includes(i) ? " won" : "");
        b.setAttribute("aria-label", `${K.spots[i]}: ${p ? p.who === 1 ? K.mine : K.theirs : t0.empty}${take ? ", " + t0.canTake : free ? ", " + t0.canGo : own ? ", " + (picked === i ? t0.held : t0.canMove) : ""}`);
        b.setAttribute("aria-disabled", String(!(free || own || take)));
      });
      const e = o && K.ends[o.why], first = id !== "mora" && !game.on.some(Boolean), few = K.soon && game.quiet >= R.QUIET ? " " + fill(K.soon, { n: Math.ceil((R.QUIET * 2 - game.quiet) / 2) }) : "";
      const text = o ? (Array.isArray(e) ? e[(o.who || 3) - 1] : e) + settled : wait ? (settled ? settled + " " : "") + fill(pot.offer, pot.v) : game.turn === 2 ? game.shoot ? marked ? K.picks : K.takes : (game.robbed ? K.robbed + " " : "") + fill(first && tally.why ? t0.foeFirst : t0.thinks, K)
        : game.shoot ? K.take : (took ? K.took + " " : first && tally.why ? t0.youFirst + " " : "") + (picked !== null ? t0.where : put ? K.left(game) === 1 ? K.put1 : K.put : K.fly && R.flying(game) ? K.fly : K.pick) + few;
      tell(status, o ? [["*", text], ...(line || [])] : [...(wait ? settled ? [] : pot.short || !line ? w.friendly.say : line : line || []), ["*", text]], pot.v); pot.show();
      card.dataset.end = o ? o.who === 1 ? "won" : o.who ? "lost" : "even" : "";
      mine.classList.toggle("turn", !o && !wait && game.turn === 1); theirs.classList.toggle("turn", !o && !wait && game.turn === 2);
      mine.lastChild.textContent = tally.won; theirs.lastChild.textContent = tally.lost; free.hidden = !(o || wait); again.hidden = o || wait ? pot.short : !back; again.classList.toggle("wide", !!(o || wait)); // giving up isn't the button to go for
      again.textContent = fill(o || wait ? t0.put : pot.free ? t0.clear : t0.giveUp, pot.v);
    };

    // ---- A game ----
    const wonder = (more = 0) => { thinks = K.think[0] + Math.random() * K.think[1] + more; brain = null; };
    const begin = () => {
      marked = false; game = R.start(K.first(tally)); began = game.turn; picked = shot = glad = brain = null; took = back = false; thinks = 0;
      pieces.forEach(p => { p.up = 0; if (p.on !== null || p.gone || p.t < 1) send(p, home(p), p.k * 0.04); p.on = null; p.gone = false; p.slot = -1; });
      if (game.turn === 2) wonder(0.5); show(); fresh(); rest0().focus({ preventScroll: true });
    };
    // Plays, as friends or with the bet put in. In the middle of a game it is giving up: a pot goes to the other side, and the board is cleared for the next one.
    const next = friendly => {
      const quits = pot.on && !game.over; if (!quits && !friendly && pot.short) return; line = null; settled = "";
      if (quits && pot.free) { pot.back(); hear("tap"); } else if (!quits && friendly) { pot.play(); hear("tap"); }
      else if (quits) { pot.lose(); tally.games++; tally.lost++; tally.next = 1; tally.why = "lost"; keep(); settled = fill(t0.gaveUp, K); hear("trustDown"); } else { pot.put(); hear("tap"); }
      begin();
    };
    const after = () => {
      picked = null; if (game.turn === 2 && !game.over) wonder();
      if (game.over) { const w = game.over.who; tally.games++; tally.next = 3 - (w || began); tally.why = w ? "lost" : ""; const mine = pot.own, free = pot.free; if (w) learn(w === 1 ? 0.12 : -0.1); if (w === 1) pot.win(); else if (w) pot.lose(); else pot.back(); settled = free ? "" : w === 1 ? " " + fill(t0.won, pot.v) : w ? " " + fill(t0.lost, K) : mine ? " " + fill(t0.even, pot.v) : ""; if (w === 1) { tally.won++; } else if (w) tally.lost++; keep(); back = false; line = w === 1 ? turnOf(W[id].win, tally.won - 1) : w ? turnOf(W[id].lose, tally.lost - 1) : W[id].draw.say; voice(line, w ? "happy" : "neutral"); glad = { t: -HOP - 0.1, who: w, row: game.over.row || game.over.why === "few" && game.row || [], rang: false }; }
      else if (game.turn === 2) line = null; show(); if (game.over) rest0().focus({ preventScroll: true });
    };
    const make = m => {
      const who = game.turn, next = R.play(game, m); if (!next) return; pot.live();
      const wait = pieces.filter(p => p.who === who && p.on === null && !p.gone), p = m[0] === null ? K.last ? wait.at(-1) : wait[0] : pieceOn(m[0]);
      const out = next.out !== null && next.out !== undefined ? pieceOn(next.out) : null, robbed = next.robbed && pieces.find(q => q.who !== who && q.on === null && !q.gone);
      p.on = m[1]; p.up = 0; send(p, at(...points[m[1]], -(K.sink || 0))); p.slides = m[0] !== null && !out; if (out) away(out, who, 0.2); if (robbed) away(robbed, who, 0.5); game = next; took = !!robbed && who === 2; after();
      if ((game.shoot || robbed) && who === 1) hear("trustUp");
    };
    // A piece that is taken goes to the row of whoever took it, into the first place that is empty there; if there is none, on top of another one.
    const away = (p, who, wait = 0) => {
      const full = pieces.filter(q => q.who === who && q.on === null && !q.gone).map(q => q.k), over = pieces.filter(q => q.gone && q.who === p.who).map(q => q.slot); let k = 0, up = 0;
      while (full.includes(k) || over.includes(k)) if (++k === R.EACH) { const high = s => over.filter(v => v === s).length; k = over.reduce((a, b) => high(b) < high(a) ? b : a, over[0] ?? 0); up = high(k) * (K.high || 0.02); break; } // the lowest pile
      const [x, y, z] = K.waits(who, k); p.slot = k; p.on = null; p.gone = true; p.up = 0; send(p, at(x, y, z + up), wait);
    };
    const take = i => {
      const who = game.turn, next = R.shoot(game, i); if (!next) return;
      away(pieceOn(i), who); game = next; took = who === 2; marked = false; after();
    };
    const tap = i => {
      how.close(); if (!yours()) return;
      if (game.shoot) return void (R.targets(game).includes(i) && take(i));
      if (R.placing(game) && !(K.both && (picked !== null || game.on[i]))) { if (!game.on[i]) make([null, i]); return; }
      if (picked !== null && mayGo(picked).includes(i)) return make([picked, i]);
      const was = picked; picked = game.on[i] === 1 && i !== picked && mayGo(i).length ? i : null;
      if (picked !== was) { if (picked !== null) hear("tap"); show(); }
    };
    // A tap, or a pull from one point to another.
    let pull = null;
    box.addEventListener("click", e => { const b = e.target.closest(".spot"); if (b && pull !== "done") tap(+b.dataset.i); pull = null; });
    box.addEventListener("pointerdown", e => { const b = e.target.closest(".spot"); pull = b && moving() && game.on[+b.dataset.i] === 1 ? { i: +b.dataset.i } : null; });
    box.addEventListener("pointerup", e => {
      if (!pull) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".spot"), i = b ? +b.dataset.i : null;
      if (i !== null && i !== pull.i && moving() && mayGo(pull.i).includes(i)) { make([pull.i, i]); pull = "done"; setTimeout(() => { pull = null; }); } else pull = null;
    });

    // A game that is left stays on the table, and goes on from there.
    const open = () => {
      on = true; box.hidden = false; host?.sit(true); line = tally.told ? turnOf(w.again, tally.visits = (tally.visits ?? -1) + 1) : null;
      if (!game || game.over || !pot.on) { settled = ""; if (pot.gone()) { settled = fill(t0.closed, K); tally.games++; tally.lost++; tally.next = 1; tally.why = "lost"; keep(); } begin(); } else { back = game.on.some(Boolean); picked = null; if (game.turn === 2) wonder(); show(); fresh(); card.focus({ preventScroll: true }); } voice(line || w.hello.say, "happy"); how.hello(); turnTo(meets());
    };
    const close = () => { if (on) { const m = game && !game.over && game.on.some(Boolean) ? w.away : w.bye; talk.goodbye(ui, m); voice(m.say, "happy"); host?.sit(false); } how.drop(); on = false; box.hidden = true; picked = null; thinks = 0; pieces.forEach(p => { p.up = 0; if (p.t >= 1) set(p); }); };
    const press = verb => {
      if (how.on) return how.press(verb, done);
      if (verb === "back") return done();
      const a = document.activeElement, i = spots.indexOf(a), way = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[verb], ways = [free, again, leaveB].filter(b => !b.hidden), button = ways[0];
      if (verb === "act") { if (a && a !== card && box.contains(a)) a.click(); else (pot.on ? spots[K.begin] : button).focus(); return; }
      if (!way) return;
      if (i < 0) { if (a === how.button) return (way[1] < 0 ? button : spots[K.begin]).focus(); const k = ways.indexOf(a); if (way[0] > 0 || k < 0) return spots[K.begin].focus(); if (verb === "up" && !k) return how.button.focus(); return ways[(k + (verb === "up" ? -1 : 1) + ways.length) % ways.length].focus(); }
      // The nearest point that way; straight on counts for more than aside.
      let best = null, far = 1e9; points.forEach(([x, y], k) => { const dx = x - points[i][0], dy = y - points[i][1], along = dx * way[0] + dy * way[1], aside = Math.abs(dx * way[1]) + Math.abs(dy * way[0]), d = along + aside * 2; if (along > 0.01 && aside < along + 0.001 && d < far - 1e-6) { far = d; best = k; } });
      if (best !== null) spots[best].focus(); else if (verb === "down" || verb === "left") button.focus();
    };

    // Before a bet and after a game the camera looks up at whoever sits there; for the game it goes down to the board.
    let facing = false; const meets = () => !!host && !(game && !game.over && pot.on) && !(how.on && game?.on.some(Boolean) && !game.over) && !(glad && glad.t < (glad.who ? 1.9 : 1.2));
    const sight = (eye, look) => frame(eye, look, facing ? SK.gamePeople.VIEWS[id] : undefined), turnTo = v => { facing = v; if (host) host.facing = v; box.dataset.view = v ? "host" : ""; };

    // ---- Once a frame ----
    const update = (dt, eye) => {
      if (on && facing !== meets()) turnTo(!facing);
      const seen = on || Math.hypot(place.at[0] - eye.x, place.at[1] - eye.z) < SEEN; if (pieces[0].node.visible !== seen) pieces.forEach(p => { p.node.visible = seen; }); // farther off they are smaller than a dot
      const rest = pieces.every(p => p.t >= 1); if (!on && rest) return;
      if (on && game && !game.over && pot.on && game.turn === 2 && rest && !how.on) {
        thinks -= dt;
        if (game.shoot) { if (thinks <= 0) { if (!marked) { marked = true; thinks = 1.5; hear("trustDown"); show(); } else take(shot); } }
        else { brain ||= K.thinker(game, skill()); if (typeof brain === "function") brain = brain(3) || brain; if (thinks <= 0 && typeof brain === "object") { const m = brain; shot = m.shot; marked = false; make(m.move); if (game.shoot) thinks = 0.9; } }
      }
      for (const p of pieces) {
        if (p.t < 1) {
          if (p.wait > 0) { p.wait -= dt; continue; }
          const far = p.slides ? Math.hypot(p.to[0] - p.from[0], p.to[2] - p.from[2]) : 1; // over the others, when it isn't just the next point
          p.t = ui.calm ? 1 : Math.min(1, p.t + dt / HOP); const k = smooth(0, 1, p.t);
          p.at = p.to.map((v, c) => lerp(p.from[c], v, k)); p.at[1] += Math.sin(p.t * Math.PI) * (far < 0.22 ? 0.008 : 0.05);
          if (p.t >= 1) { p.at = [...p.to]; p.slides = false; if (on && (p.on !== null || p.gone)) hear("tap"); }
        } else { const want = p.on !== null && (p.on === picked || marked && on && game?.shoot && p.on === shot) ? LIFT : 0; p.up = ui.calm ? want : lerp(p.up, want, 1 - Math.exp(-16 * dt)); if (Math.abs(p.up - want) < 2e-4) p.up = want; }
        set(p);
      }
      if (glad && on) {
        glad.t += dt;
        if (glad.t > 0 && !glad.rang) { glad.rang = true; hear(glad.who === 1 ? "cleared" : glad.who ? "trustDown" : "page"); }
        if (glad.t > 0 && glad.t < 1.6 && !ui.calm) glad.row.forEach((i, k) => { const p = pieceOn(i), t = (glad.t - k * 0.13) % 0.8; if (p) { p.up = glad.t > k * 0.13 && t < 0.4 ? Math.sin(t / 0.4 * Math.PI) * 0.03 : 0; set(p); } });
      }
    };
    const p0 = { x: 0, y: 0 }, p1 = { x: 0, y: 0 };
    const label = project => { // the buttons lie on the points, wherever the camera has them
      const [i, j] = K.near; project(...at(...points[i]), p0); project(...at(...points[j]), p1); const gap = Math.hypot(p1.x - p0.x, p1.y - p0.y), size = Math.max(Math.min(44, gap), gap * (id === "mora" ? 0.78 : 0.62));
      spots.forEach((n, i) => { project(...at(...points[i], 0.006), p0); n.style.transform = `translate(${p0.x.toFixed(1)}px, ${p0.y.toFixed(1)}px) translate(-50%, -50%)`; n.style.width = n.style.height = `${size.toFixed(0)}px`; });
    };
    return { id, box, open, close, press, update, frame: sight, get shot() { return facing ? "host" : ""; }, label, tap, pieces, seat: at(0, -0.95), middle: place.at, get game() { return game; }, set game(g) { game = g; }, get skill() { return skill(); } };
  };

  const create = ({ root, ui, hear, still, story, bot }) => {
    const hosts = SK.gamePeople.create({ root, bot });
    let at = null, last = null, since = 9;
    const leave = () => { if (!at) return; at.close(); at = null; since = 0; still(null); ui.atTable(null); };
    const tables = {}, all = root; let list, box;
    // Every table with a board that nobody has touched. Also when the title comes back: a game isn't kept then, as when the page is closed.
    const lay = () => {
      const root = node(); add(all, root);
      for (const id in GAMES) if (SK.games.places.some(p => p.game === id)) /* not every game stands in the market yet */ tables[id] = table(id, { root, ui, hear, done: leave, story, host: hosts.at[id] });
      tables.shark = SK.sharkTable({ root, ui, hear, done: leave, bench, talk, story, tally: tallies.shark ||= {}, keep, host: hosts.at.shark });
      tables.spar = SK.sparTable({ root, ui, hear, done: leave, bench, talk, story, tally: tallies.spar ||= {}, keep, host: hosts.at.spar });
      list = Object.keys(tables); box ||= SK.ui.h("div.tables"); box.replaceChildren(...list.map(id => tables[id].box)); last = null;
      return root;
    };
    let laid = lay();
    return {
      box, list, tables, leave, get fov() { return at?.fov || FOV; }, names: Object.fromEntries(list.map(id => [id, GAMES[id]?.name || tables[id].name])), seat: (id = "achi") => tables[id].seat, middle: id => tables[id].middle,
      open(id = "achi") { at = last = tables[id]; since = 0; ui.atTable({ press: at.press }); at.open(); },
      hosts,
      update(dt, eye) { since += dt; hosts.update(dt, eye, at); if (at) still({ x: at.middle[0], z: at.middle[1] }); for (const id of list) tables[id].update(dt, eye); },
      frame(eye, look) { at.frame(eye, look); }, label(project) { at?.label(project); },
      fresh() { leave(); all.children.splice(all.children.indexOf(laid), 1); laid = lay(); },
      forget() { try { localStorage.removeItem(KEY); } catch { /* Nothing was kept. */ } },
      get on() { return !!at; }, get shot() { return at?.shot || ""; }, // a new shot is one short move of the camera
      // He stands right where the camera passes: out of the picture while it goes down to the board and comes back.
      get hides() { return at ? since > 0.12 : since < 0.28; },
      get game() { return (at || last)?.game || null; }, get pieces() { return (at || last || tables.achi).pieces; }
    };
  };
  SK.gameTable = { create };
})();
