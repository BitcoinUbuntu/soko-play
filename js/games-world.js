// The games in the market: where the tables stand, and where on them the pieces go. The shapes are ours, from Blender (the studio's 023-soko-games).
// Loaded before world-ours.js, which puts the tables in the market. A point is [x, y]: metres from the middle of the table, x to the right and y away from the player.
(() => {
  const SK = window.SK = window.SK || {}, PI = Math.PI;
  const A = 0.15, M = [0.24, 0.16, 0.08];
  // Achi: three rows of three, read like a page. Every point is joined to its neighbours along a row, a column and the two long diagonals.
  const achi = Array.from({ length: 9 }, (_, i) => [(i % 3 - 1) * A, (1 - Math.floor(i / 3)) * A]);
  // Morabaraba: three squares, the outer one first; on each, eight points, from the far left corner clockwise.
  const RING = [[-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0]];
  const mora = M.flatMap(h => RING.map(([x, y]) => [x * h, y * h]));
  // Yoté: five rows of six holes, read like a page.
  const Y = 0.104, yote = Array.from({ length: 30 }, (_, i) => [(i % 6 - 2.5) * Y, (2 - Math.floor(i / 6)) * Y]);
  const TOP = { achi: 0.403, mora: 0.403, yote: 0.4015, spar: 0.742, shark: 0.6505 };
  // Seats round a table: [name, degrees round it from the front, how far out, turned].
  const seats = list => list.map(([name, deg, r, turn = 0]) => { const a = deg * PI / 180; return [name, Math.sin(a) * r, -Math.cos(a) * r, 0, turn]; });
  const ring = (x, z, r) => [x, z, r, r];

  const places = [
    // Under the baobab, on two sides of it: the player's seat looks at the tree. The painted ground there is 2.5 cm up, and a mat lies on it.
    { at: [-5.22, -1.50], yaw: -1.85, game: "achi", lift: 0.038, things: [["game-mat", 0, 0, -0.012, 0], ["achi-table", 0, 0, 0, 0], ...seats([["stool-plank", 0, 0.62, 4], ["stool-round", 180, 0.72, 0]])],
      solid: [ring(0, 0, 0.26), [0, -0.62, 0.20, 0.13], ring(0, 0.70, 0.34)], hosts: [[0, 0.78, "teacher", "achi"]] },
    { at: [2.86, -4.58], yaw: 2.583, game: "mora", lift: 0.038, things: [["game-mat", 0, 0, -0.012, 0], ["morabaraba-table", 0, 0, 0, 0], ...seats([["stool-round", 0, 0.66, 0], ["stool-plank-big", 180, 0.80, -5]])],
      solid: [[0, 0, 0.30, 0.36], ring(0, -0.66, 0.16), ring(0, 0.80, 0.34)], hosts: [[0, 0.88, "farmer", "mora"]] },
    // The near side of the tree: whoever comes up the avenue sees this one first.
    { at: [-2.2, 5.2], yaw: -0.40, game: "yote", lift: 0.038, things: [["game-mat", 0, 0, -0.012, 0], ["yote-table", 0, 0, 0, 0], ...seats([["stool-plank", 0, 0.68, -4], ["stool-round", 180, 0.90, 0]])],
      solid: [[0, 0, 0.35, 0.38], [0, -0.68, 0.20, 0.13], ring(0, 0.82, 0.34)], hosts: [[0, 0.90, "awa", "yote"]] },
    // hosts: who is at the table (js/games-people.js), where, whose lines they say (js/games-words.js), and how far they are turned from looking at its middle.
    // The quiet corner: the honest table in the open...
    { at: [-34.4, 38.6], yaw: 2.45, game: "spar", things: [["card-shade", 0, 0, 0, 0], ["card-table", 0, 0, 0, 0], ...seats([["seat-yellow", 0, 0.84, 6], ["seat-turned", 90, 0.84, 0], ["seat-box", 180, 0.86, -5], ["stool-red", 270, 0.84, 0]]),
      ["peg-board", -1.55, -1.497, 1.02, 0], ["lantern-red", 0, 0, 1.98, 20]],
      solid: [[0, 0, 0.52, 0.52], ring(0, -0.84, 0.17), ring(0.84, 0, 0.17), ring(0, 0.86, 0.17), ring(-0.84, 0, 0.17), ring(-1.55, -1.45, 0.08), ring(1.55, -1.45, 0.08), ring(-1.55, 1.45, 0.08), ring(1.55, 1.45, 0.08)],
      hosts: [[0, 0.86, "driver", "spar"], [-0.84, 0, "nurse", "spar-left"], [0.84, 0, "builder", "spar-right"]], lamp: [0, 0, 2.05, 5] },
    // ...and the card shark's box at the edge, in the shade of the mango, crates behind him.
    { at: [-39.7, 31.0], yaw: 0.95, game: "shark", things: [["shark-box", 0, 0, 0, 0],
      ["crate-stack", 0.05, 1.42, 0, 3]],
      solid: [[0, 0, 0.36, 0.30], [0.05, 1.42, 0.84, 0.24], ring(0, 0.62, 0.24), ring(-0.98, 0.10, 0.34), ring(0.98, 0.20, 0.26), ring(-0.86, 0.86, 0.26)],
      hosts: [[0, 0.62, "shark", "shark"], [-0.98, 0.10, "auntie", "auntie"], [0.98, 0.20, "office", "office"], [-0.86, 0.86, "student", "student"]] },
  ];
  const BETS = { achi: [10, 2], mora: [20, 2], yote: [20, 2], spar: [10, 4] }; // Ooga bucks that everybody puts in, and how many play: the winner takes the pot (Glenn): 20, 40, 40 and 40
  const WAITING = []; // games whose table does not stand in the market yet
  SK.games = { points: { achi, mora, yote }, TOP, places: places.filter(p => !WAITING.includes(p.game)), BETS };
})();
