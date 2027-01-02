// The card shark's box: three cards, one of them red. At first he lets you win play money. Then he asks for bitcoin, and then nobody can win:
// one card goes over another and the two change places there, or he turns your card over with another one and keeps yours. The only way to win
// is to walk away. His free ten and the three sure wins are there once in a story. Whoever he has fleeced plays on with his own Ooga bucks, and nearly
// always loses them: now and then he lets a small one win. What it costs is real in the story, 500, 1,000 and 2,000 sats, each of them once in a story, so nobody runs out of money for it.
(() => {
  const SK = window.SK, { vec, node, add, lerp, smooth } = SK.math, PI = Math.PI;
  const GAP = 0.155, ROW = -0.045, CARD = [0.095, 0.135], THICK = 0.0083, STAKES = [500, 1000, 2000], SEEN = 24;
  const WINS = [[3, 0.60], [4, 0.48], [5, 0.40]], FAST = [[6, 0.36], [7, 0.32], [8, 0.29]];  // how often the cards change places, and how long each takes
  const SMALL = 10, LETS = 0.2; // the most that he ever lets anybody win, and how often
  const sats = n => n.toLocaleString("en-GB");
  const sharkTable = ({ root, ui, hear, done, bench, talk, story, tally, keep, host }) => {
    const { h } = SK.ui, { tell, fill, turnOf } = talk, W = SK.gameWords.shark, N = W.board, t0 = SK.gameWords.table, K = { half: [0.285, 0.215], mid: [0, -0.045, 0] }, B = bench("shark", K, ui, () => card), { place, at, frame, fresh } = B;
    const shape = {}; for (const n of ["red", "black", "red-bent", "black-bent", "red-bent-down", "black-bent-down"]) shape[n] = SK.ours.shape("shark-" + n)[0].g;
    const cards = [0, 1, 2].map(i => ({ slot: i, red: i === 1, bent: false, a: 0, x: (i - 1) * GAP, y: ROW, up: 0, turn: [0.07, -0.05, -0.1][i], node: node({ glow: 0.2 }) }));
    // a: 0 face up, half a turn face down. It turns about its long side's own line.
    const set = c => {
      const over = c.a > PI / 2, low = over && c.bent; c.node.geometry = shape[(c.red ? "red" : "black") + (c.bent ? "-bent" : "") + (low ? "-down" : "")];
      const [x, y, z] = at(c.x, c.y, c.up + Math.sin(c.a) * CARD[0] / 2 + (low ? 0 : THICK * c.a / PI)); c.node.position.x = x; c.node.position.y = y; c.node.position.z = z;
      c.node.rotation.y = place.yaw + c.turn; c.node.rotation.z = low ? c.a - PI : c.a;
    };
    for (const c of cards) { set(c); add(root, c.node); }
    const inSlot = i => cards.find(c => c.slot === i), red = () => cards.find(c => c.red);

    // ---- Time: everything he does is a row of short moves. Whoever leaves stops it all. ----
    let on = false, moves = [], visit = 0, picking = null, phase = "", mark = null, eyes = null, asked = null, facing = false; // asked: how long he has been waiting for an answer
    const move = (time, fn) => new Promise(ok => moves.push({ t: 0, time, fn, ok })), wait = time => move(time, () => {});
    const turn = (c, a, time = 0.34) => { const from = c.a; return move(time, t => { c.a = lerp(from, a, smooth(0, 1, t)); }); };
    const lay = async face => { for (const i of [0, 1, 2]) { const c = inSlot(i); if (Math.abs(c.a - face) > 0.01) { hear("tap"); await turn(c, face, 0.26); } } };
    // Two cards change places. Fairly they pass beside each other; the other way one goes over the other, and there they are swapped.
    const pass = async (i, j, time, trick = false, hold = null) => {
      const a = inSlot(i), b = inSlot(j), ax = a.x, bx = b.x, at1 = a.turn, bt = b.turn, way = (Math.random() - 0.5) * 0.14, way2 = (Math.random() - 0.5) * 0.14; let half = false;
      const go = (from, to) => t => {
        const u = lerp(from, to, t), k = smooth(0, 1, u), s = Math.sin(u * PI); a.x = lerp(ax, bx, k); b.x = lerp(bx, ax, k); a.turn = lerp(at1, way, k); b.turn = lerp(bt, way2, k);
        a.y = ROW - (trick ? 0.006 : 0.074) * s; b.y = ROW + (trick ? 0.006 : 0.074) * s; a.up = (trick ? 0.024 : 0.010) * s; b.up = trick ? 0 : 0.004 * s;
        if (trick && !half && u >= 0.5) { half = true; swap(a, b); }
      };
      hear("tap");
      if (hold) { await move(time * 0.5, go(0, 0.499)); await hold(); await move(time * 0.5, go(0.499, 1)); } else await move(time, go(0, 1));
      a.slot = j; b.slot = i; a.y = b.y = ROW; a.up = b.up = 0;
    };
    const swap = (a, b) => { [a.red, b.red] = [b.red, a.red]; };
    const throws = async ([n, time], trick) => {
      let last = ""; const when = trick ? 1 + Math.floor(Math.random() * (n - 2)) : -1;
      for (let k = 0; k < n; k++) {
        let i, j; do { i = Math.floor(Math.random() * 3); j = Math.floor(Math.random() * 3); } while (i === j || [i, j].sort().join("") === last);
        if (k === when) { i = red().slot; j = [0, 1, 2].filter(s => s !== i && [s, i].sort().join("") !== last)[0]; }
        last = [i, j].sort().join(""); await pass(i, j, time, k === when);
      }
    };
    // Turning over the card somebody points at. When it is the wrong one for him, another card goes under it, and there they are swapped.
    const show = async (c, want, slow = 1, hold = null) => {
      if (c.red === want) { hear("page"); return turn(c, 0, 0.4 * slow); }
      const o = cards.filter(q => q !== c && q.red === want).sort((a, b) => a.bent - b.bent)[0], x = o.x; hear("page");
      await move(0.24 * slow, t => { const k = smooth(0, 1, t); o.x = lerp(x, c.x + 0.012, k); o.y = ROW - 0.012 * k; c.up = 0.020 * k; });
      if (hold) await hold();
      swap(c, o);
      await Promise.all([turn(c, 0, 0.36 * slow), move(0.36 * slow, t => { const k = smooth(0, 1, t); o.x = lerp(c.x + 0.012, x, k); o.y = ROW - 0.012 * (1 - k); c.up = 0.020 * (1 - k); })]);
      o.y = ROW; c.up = 0;
    };

    // ---- The card beside the box ----
    const status = h("p.status", { role: "status" }), ends = h("div.ends");
    const have = talk.holding(story, true);
    const how = talk.teach({ id: "shark", card: () => card, title: N.title, tally, keep, fresh, more: () => tally.seen && W.truth.say, back: () => (ends.children.length > 1 && ends.querySelector(".first") || card).focus({ preventScroll: true }) });
    const card = h("section.table-card", { "aria-label": N.title, tabindex: "-1" }, how.head, h("p.rule", null, N.rule), status, ends);
    const spots = [0, 1, 2].map(i => h("button.spot.slip", { onclick: () => { how.close(); picking?.(i); }, "aria-label": N.spots[i] })), marks = ["", "eyes"].map(c => h("div.spot.slip.mark" + (c && "." + c), { hidden: true, "aria-hidden": "true" }));
    const box = h("div.table", { hidden: true, "data-game": "shark" }, h("div.spots", { role: "group", "aria-label": N.cards }, spots, marks), card, have.node);
    const purse = () => have.show();
    const say = (lines, mood = "", v) => { host?.voice(lines, mood === "lost" ? "neutral" : "happy"); tell(status, lines, { bucks: sats(story().bucks), gift: sats(SMALL), ...v }); card.dataset.end = mood; purse(); };
    const ask = (rows, first = 0) => new Promise(ok => {
      asked = 0;
      ends.replaceChildren(...rows.map(([text, kind, value]) => h("button.btn" + (kind || ""), { onclick: () => { asked = null; ends.replaceChildren(away()); ok(value ?? text); } }, text))); ends.children[first]?.classList.add("first"); ends.children[first]?.focus({ preventScroll: true });
    });
    const away = () => h("button.btn", { onclick: () => done() }, t0.leave);
    const point = () => new Promise(ok => { picking = i => { picking = null; spots.forEach(b => { b.className = "spot slip"; }); ok(i); }; spots.forEach(b => { b.className = "spot slip free"; }); card.focus({ preventScroll: true }); }); // on none of them: a ring round one would look like a hint
    const turnTo = v => { facing = v; if (host) host.facing = v; box.dataset.view = v ? "host" : ""; };
    const again = async () => { cards.forEach(c => { c.bent = false; }); await lay(0); };

    // ---- His game ----
    const left = () => STAKES.filter(n => !story().has("game.shark." + n));
    let bye = null, came = 0; // what he calls after whoever leaves; how often somebody came back to him in this visit to the page
    const after = () => story().has("story.done"); // he ran away from the cash box, and he is back at his own
    const run = async () => {
      phase = "hello"; mark = eyes = null; bye = W.byeFirst; if (left().length < STAKES.length && !story().visiting) return back(); await again();
      const won = WINS.filter((_, n) => story().has("game.shark.win." + n)).length, paid = story().has("game.shark.gift"), worth = n => SMALL * 2 ** n;
      if (story().visiting && won === WINS.length) { phase = "end"; bye = null; say(W.visitorBack.say); return last(); }
      say((paid && after() ? W.after : won === WINS.length ? W.sharp : paid ? W.resume : W.gift).say);
      const rows = [[won === WINS.length ? N.hear : fill(N.first, { n: paid ? worth(won) : SMALL }), ".wide", "go"], [t0.leave, "", "leave"]]; if (tally.seen) rows.splice(1, 0, [N.how, "", "how"]);
      const k = await ask(rows); if (k === "leave") return done(); if (k === "how") return trick();
      if (!paid) { story().setFlag("game.shark.gift"); story().addBucks(SMALL); } phase = "play";
      for (let n = won; n < WINS.length; n++) {
        say(W.crowd.one[n]); await wait(1.3); await lay(PI); await wait(0.25); await throws(WINS[n], false);
        say(W.ask.say); const c = inSlot(await point()); await show(c, true); story().setFlag("game.shark.win." + n); story().addBucks(worth(n)); hear("trustUp");
        say(W.win.one[n], "won");
        if (n < WINS.length - 1) await ask([[N.again, ".wide"]]); else { await ask([[N.go, ".wide"]]); } await again();
      }
      if (story().visiting) { phase = "end"; bye = null; say(W.visitor.say, "won"); return last(); } // a visitor is let go: bitcoin is for the story
      phase = "real"; let lost = 0;
      for (const stake of left()) {
        const n = STAKES.indexOf(stake), bend = n === 1, v = { stake: sats(stake) };
        if (story().sats < stake) return stops(stake, lost);
        say(lost ? W.push.one[n - 1] : W.real.say, "", v); if (await ask([[fill(N.sats, { n: sats(stake) }), ""], [N.walk, "", "leave"]], 1) === "leave") return walked(lost);
        story().setFlag("game.shark." + stake); story().pay(stake); lost += stake; bye = W.byeBack;
        if (bend) { red().bent = true; say(W.bend.say); await wait(4.2); } else { say(W.ready.say); await wait(0.7); }
        await lay(PI); await wait(0.2); await throws(FAST[n], true);
        if (bend) { const b = cards.find(c => c.bent); if (b.red) swap(b, cards.find(c => !c.red)); } // the corner has been straightened, and another one bent
        say(W.ask.say); const c = inSlot(await point()); await show(c, false); hear("trustDown"); await wait(0.5); await turn(red(), 0, 0.4); await lay(0);
        say([...(bend && c.bent ? W.bent.say : []), ...W.lose.say], "lost", v); await ask([[N.go, ""]]); if (stake !== left().at(-1) && left().length) await again();
      }
      phase = "end"; bye = null; say(W.packs.say, "lost", { lost: sats(lost) }); return last();
    };
    // Back again after he took his bitcoin: no free ten and no sure wins, only what is in his own pocket.
    let kind = false, tries = 0;
    const back = async () => {
      let lines = after() ? W.after.say : turnOf(W.back, came++), mood = "", v = {}; bye = W.byeBack;
      for (;;) {
        phase = "back"; const has = story().bucks, small = Math.min(SMALL, has); await again();
        if (!has) { phase = "end"; say(mood ? [...lines, ...W.spent.say] : W.none.say, mood, v); return last(); }
        say(lines, mood, v); const rows = [[fill(small === has ? N.putAll : N.put, { n: sats(small) }), "", small]]; if (has > small) rows.push([fill(N.putAll, { n: sats(has) }), "", has]); rows.push([N.walk, "", "leave"]);
        const stake = await ask(rows, rows.length - 1); if (stake === "leave") return done();
        story().addBucks(-stake); v = { stake: sats(stake) }; kind = stake <= SMALL && !kind && Math.random() < LETS; const lets = kind; say(tries < 3 ? turnOf(W.crowd2, tries) : W.ready.say); await wait(tries < 3 ? 1.1 : 0.6);
        await lay(PI); await wait(0.2); await throws(lets ? WINS[2] : FAST[Math.min(2, tries % 3)], !lets); say(W.ask.say); const c = inSlot(await point()); await show(c, lets); await wait(0.3);
        if (lets) { story().addBucks(stake * 2); hear("trustUp"); lines = W.small.say; mood = "won"; bye = W.byeFirst; }
        else { hear("trustDown"); await turn(red(), 0, 0.4); lines = [...turnOf(W.lose2, tries), ...W.his.say]; mood = "lost"; bye = W.byeBack; }
        tries++; say(lines, mood, v); await ask([[N.go, ""]]);
      }
    };

    const walked = lost => { phase = "end"; bye = W.byeWalk; story().setFlag("game.shark.walked"); hear("cleared"); say((lost ? W.walkLost : W.walk).say, "won", { lost: sats(lost) }); return last(); };
    const stops = (stake, lost) => { phase = "end"; if (lost) bye = W.byeBack; say(W.poor.say, "", { stake: sats(stake) }); return last(); }; // his purse is too light: he didn't walk away, so it isn't a win
    const last = async () => { const k = await ask([[N.how, ".wide", "how"], [t0.leave, "", "leave"]]); return k === "how" ? trick() : done(); };
    // The same again, slowly, with a red ring on the red card wherever it is.
    const trick = async () => {
      const T = W.trick.say, show1 = (i, mood) => say([T[i]], mood);
      phase = "how"; const next = () => ask([[N.next, ".wide"]]); await again(); mark = red(); show1(0); await next(); await lay(PI);
      show1(1); await pass(0, 1, 1.5); await pass(1, 2, 1.5); await next();
      const r = red(), i = r.slot, j = i === 1 ? 2 : 1; eyes = r; show1(2);
      await next(); await pass(i, j, 2.4, true, async () => { show1(3); await next(); mark = inSlot(j); show1(4); });
      await next(); mark = eyes = red(); show1(5); await next(); const c = red();
      await show(c, false, 2.2, async () => { show1(6); await next(); mark = cards.find(q => q !== c && Math.abs(q.x - c.x) < 0.05); eyes = null; });
      await next(); mark = null; tally.seen = 1; keep(); await again(); phase = "end"; show1(7, "won"); if (await ask([[t0.leave, ".wide", "leave"], [N.again, "", "again"]]) === "leave") return done(); return run();
    };

    const open = () => { visit++; on = true; box.hidden = false; moves = []; host?.sit(true); turnTo(!!host); picking = null; cards.forEach((c, i) => { Object.assign(c, { slot: i, x: (i - 1) * GAP, y: ROW, up: 0, a: 0, red: i === 1, bent: false }); set(c); }); spots.forEach(b => { b.className = "spot slip"; }); ends.replaceChildren(away()); run(); fresh(); how.hello(); };
    const close = () => { if (on && bye) { talk.goodbye(ui, bye); host?.voice(bye.say, "happy"); } if (on) host?.sit(false); asked = null; how.drop(); on = false; box.hidden = true; moves = []; picking = mark = eyes = null; phase = ""; cards.forEach((c, i) => { Object.assign(c, { slot: i, x: (i - 1) * GAP, y: ROW, up: 0, a: 0, red: i === 1, bent: false }); set(c); }); };
    const press = verb => {
      if (how.on) return how.press(verb, done);
      if (verb === "back") return done();
      const a = document.activeElement, i = spots.indexOf(a), rows = [...ends.children, how.button], k = rows.indexOf(a);
      if (verb === "act") { if (a && box.contains(a) && (i < 0 || picking)) a.click(); else (picking ? spots[1] : rows[0])?.focus(); return; }
      if (picking && (verb === "left" || verb === "right")) return spots[Math.max(0, Math.min(2, (i < 0 ? 1 : i) + (verb === "left" ? -1 : 1)))].focus();
      if (picking && i < 0 && verb === "up") return spots[1].focus();
      if (rows.length) rows[k < 0 ? 0 : (k + (verb === "up" || verb === "left" ? -1 : 1) + rows.length) % rows.length].focus();
    };
    const update = (dt, eye) => {
      const seen = on || Math.hypot(place.at[0] - eye.x, place.at[1] - eye.z) < SEEN; if (cards[0].node.visible !== seen) cards.forEach(c => { c.node.visible = seen; });
      // The camera looks up at his face while he talks and waits for an answer, and goes down to the cards when they move. The cards that were turned over are seen first.
      if (on) { if (asked !== null) asked += dt; const v = !!host && phase !== "how" && asked !== null && asked > (phase === "hello" || how.on ? 0 : 1.6); if (v !== facing) turnTo(v); }
      if (!on || !moves.length || how.on) return;
      for (const m of [...moves]) { m.t = Math.min(1, m.t + dt / m.time); m.fn(m.t); if (m.t >= 1) { moves.splice(moves.indexOf(m), 1); m.ok(); } }
      cards.forEach(set);
    };
    const p = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 })), over = (n, project, x, y, up, turned = 0) => { // a button or a ring, just as large as the card under it
      const c = Math.cos(turned), q = Math.sin(turned), W = CARD[0] / 2, H = CARD[1] / 2;
      [[-c * W, -q * W], [c * W, q * W], [-q * H, c * H], [q * H, -c * H]].forEach(([a, b], k) => project(...at(x + a, y + b, up), p[k]));
      const ux = p[1].x - p[0].x, uy = p[1].y - p[0].y, vx = p[3].x - p[2].x, vy = p[3].y - p[2].y, u = Math.hypot(ux, uy) || 1, v = Math.hypot(vx, vy) || 1;
      n.style.width = `${(u + 8).toFixed(0)}px`; n.style.height = `${(v + 8).toFixed(0)}px`; n.style.transform = `translate(${((p[0].x + p[1].x) / 2).toFixed(1)}px, ${((p[0].y + p[1].y) / 2).toFixed(1)}px) translate(-50%, -50%) matrix(${[ux / u, uy / u, vx / v, vy / v].map(k => k.toFixed(4)).join(", ")}, 0, 0)`;
    };
    const label = project => { spots.forEach((n, i) => over(n, project, (i - 1) * GAP, ROW, 0.004, inSlot(i)?.turn)); [mark, eyes].forEach((c, k) => { const n = marks[k], hide = !c || k === 1 && c === mark; if (n.hidden !== hide) n.hidden = hide; if (c) over(n, project, c.x, c.y, c.up + 0.004, c.turn); }); };
    return { id: "shark", name: N.name, box, open, close, press, update, frame: (eye, look) => frame(eye, look, facing ? SK.gamePeople.VIEWS.shark : undefined), get shot() { return facing ? "host" : ""; }, get fov() { return B.fov; }, label, pieces: cards, seat: at(0, -0.95), middle: place.at, get game() { return { phase, bucks: story().bucks, picking: !!picking, red: red().slot, over: phase === "end" }; } };
  };
  SK.sharkTable = sharkTable;
})();
