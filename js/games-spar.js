// Spar, from Ghana: the rules, and the other players. No picture here (js/games-cards.js).
// Thirty-five cards: six to ace in every suit, without the ace of spades. Five each. Whoever sits after the dealer leads; the suit that is led must be
// followed by those who have it, there are no trumps, and the highest card of that suit takes the round and leads the next one.
// Only the fifth and last round counts: one point, two if a seven wins it, three if a six does. The winner deals. https://www.pagat.com/last/spar.html
(() => {
  const SK = window.SK = window.SK || {}, SUITS = ["S", "H", "D", "C"], SEATS = 4, HAND = 5, GOAL = 3;
  // A card is a number: suit times nine, and 0 to 8 for the six to the ace.
  const suit = c => Math.floor(c / 9), rank = c => c % 9, PACK = Array.from({ length: 36 }, (_, c) => c).filter(c => c !== 8);
  const worth = c => rank(c) === 0 ? 3 : rank(c) === 1 ? 2 : 1;
  const deal = (dealer, luck = Math.random) => {
    const p = [...PACK]; for (let i = p.length - 1; i > 0; i--) { const k = Math.floor(luck() * (i + 1)); [p[i], p[k]] = [p[k], p[i]]; }
    const first = (dealer + 1) % SEATS, hands = Array.from({ length: SEATS }, () => []); let n = 0;
    for (const many of [3, 2]) for (let s = 0; s < SEATS; s++) for (let k = 0; k < many; k++) hands[(first + s) % SEATS].push(p[n++]);
    return { hands, dealer, turn: first, lead: first, table: [], rounds: [], gone: [], none: Array.from({ length: SEATS }, () => [false, false, false, false]), over: null };
  };
  const moves = g => { if (g.over) return []; const h = g.hands[g.turn]; if (!g.table.length) return [...h]; const s = suit(g.table[0].card), f = h.filter(c => suit(c) === s); return f.length ? f : [...h]; };
  const best = table => table.reduce((a, b) => suit(b.card) === suit(a.card) && rank(b.card) > rank(a.card) ? b : a);
  // The game after a card; the old one stays as it was. null if it isn't allowed. none: who has shown to have no more of a suit.
  const play = (g, card) => {
    if (!moves(g).includes(card)) return null;
    const who = g.turn, next = { ...g, hands: g.hands.map((h, i) => i === who ? h.filter(c => c !== card) : h), table: [...g.table, { who, card }], gone: [...g.gone, card], none: g.none.map(n => [...n]), taken: null };
    if (g.table.length && suit(card) !== suit(g.table[0].card)) next.none[who][suit(g.table[0].card)] = true;
    if (next.table.length < SEATS) { next.turn = (who + 1) % SEATS; return next; }
    const w = best(next.table); next.rounds = [...g.rounds, { table: next.table, who: w.who }]; next.taken = { who: w.who, card: w.card }; next.turn = next.lead = w.who; next.table = [];
    if (next.rounds.length === HAND) next.over = { who: w.who, card: w.card, points: worth(w.card) };
    return next;
  };

  // ---- The other players ----
  // Each knows its own cards, what has been played, and who has run out of a suit: nothing else. It deals the cards it can't see in many ways that fit, plays
  // each of them out quickly, and takes the card that did best. skill, 0 to 1: how many ways it tries, and how often it just plays something.
  const think = (g, skill = 0.6, luck = Math.random) => {
    const me = g.turn, may = moves(g); if (may.length === 1) return may[0]; if (luck() > 0.55 + skill * 0.45) return may[Math.floor(luck() * may.length)];
    const hidden = PACK.filter(c => !g.gone.includes(c) && !g.hands[me].includes(c)), tries = Math.round(8 + skill * 50), sum = may.map(() => 0), need = g.hands.map(h => h.length);
    const guess = () => {
      for (let go = 0; go < 12; go++) {
        const p = [...hidden]; for (let i = p.length - 1; i > 0; i--) { const k = Math.floor(luck() * (i + 1)); [p[i], p[k]] = [p[k], p[i]]; }
        const hands = g.hands.map((h, i) => i === me ? [...h] : []); let ok = true;
        for (let s = 0; s < SEATS && ok; s++) if (s !== me) { for (let i = 0; i < p.length && hands[s].length < need[s]; i++) if (!g.none[s][suit(p[i])] || go > 9) { hands[s].push(p[i]); p.splice(i--, 1); } ok = hands[s].length === need[s]; }
        if (ok) return hands;
      }
      return null;
    };
    // Played out the way most people do: keep a low card for the end, win the fourth round if you can, and throw away the middle.
    const quick = (hands, table, turn, n) => {
      for (;;) {
        const h = hands[turn], s = table.length ? suit(table[0].card) : -1, f = table.length ? h.filter(c => suit(c) === s) : h, list = f.length ? f : h; let c;
        if (!table.length) c = n >= 3 ? list.reduce((a, b) => rank(b) > rank(a) ? b : a) : list[Math.floor(luck() * list.length)];
        else if (f.length) { const w = best(table).card, over = f.filter(x => rank(x) > rank(w)); c = over.length && (n >= 2 || luck() < 0.5) ? over[Math.floor(luck() * over.length)] : f.reduce((a, b) => rank(b) < rank(a) ? b : a); }
        else c = h.reduce((a, b) => rank(b) < rank(a) ? b : a);
        h.splice(h.indexOf(c), 1); table.push({ who: turn, card: c });
        if (table.length === SEATS) { const w = best(table); if (++n === HAND) return w.who === me ? worth(w.card) : -worth(w.card) / 3; table = []; turn = w.who; } else turn = (turn + 1) % SEATS;
      }
    };
    for (let t = 0; t < tries; t++) {
      const hands = guess(); if (!hands) break;
      may.forEach((c, i) => {
        const hs = hands.map(h => [...h]), table = [...g.table, { who: me, card: c }]; hs[me].splice(hs[me].indexOf(c), 1); let n = g.rounds.length, turn = (me + 1) % SEATS, tb = table;
        if (table.length === SEATS) { const w = best(table); if (++n === HAND) { sum[i] += w.who === me ? worth(w.card) : -worth(w.card) / 3; return; } tb = []; turn = w.who; }
        sum[i] += quick(hs, tb, turn, n);
      });
    }
    return may[sum.indexOf(Math.max(...sum))];
  };
  SK.spar = { PACK, SUITS, SEATS, HAND, GOAL, suit, rank, worth, deal, moves, play, best, think };
})();
