// Somebody who just looks around: a visitor who is not PoWBoT, sees the market through their own eyes, and may start his story at Ziada's bench.
// Until that story has begun he lies on her bench, finished and switched off, and she has cleared it for him. The walking, the talks and the bottles
// are where they always are (main.js, story/visitor.js, bottles.js); here is only what stands on and beside the bench.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec } = SK.math, F = SK.kit.FLOATS, EYES = 1.5; // a grown-up's eyes, in metres
  const TOP = 0.82, LIES = { along: 0.67, in: -0.03, up: 0.285, roll: -0.9, pillow: { x: -0.22, z: 0.02, tall: [[0.03, 0.36, "#d8553a"], [0.028, 0.345, "#f2c14a"]] } }, ASLEEP = 3.6;       // the bench's top; where his wheels are on it; the moment in his doze when his eyes are shut

  // The bench without what lies about on it: whatever stands on the planks goes, but for the vice at its corner and the lamp at its back.
  const cleared = g => {
    const d = g.data, n = d.length / F, up = Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map();
    for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(a => Math.round(d[i * F + a] * 5000)).join(); if (seen.has(k)) up[top(i)] = top(seen.get(k)); else seen.set(k, i); }
    for (let t = 0; t < g.index.length; t += 3) { const [a, b, c] = g.index.subarray(t, t + 3); up[top(a)] = top(b); up[top(b)] = top(c); }
    const all = new Map(); for (let i = 0; i < n; i++) { const k = top(i); let b = all.get(k); if (!b) all.set(k, b = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); for (let a = 0; a < 3; a++) { b.lo[a] = Math.min(b.lo[a], d[i * F + a]); b.hi[a] = Math.max(b.hi[a], d[i * F + a]); } }
    // Here y is up and z comes to the front of the bench.
    const goes = b => { const x = (b.lo[0] + b.hi[0]) / 2, back = -(b.lo[2] + b.hi[2]) / 2; return b.lo[1] > TOP - 0.006 && b.hi[1] > TOP + 0.0054 && b.hi[1] < TOP + 0.38 && back < 0.27 && !(x < -0.42 && back < 0.05); };
    const keep = []; for (let t = 0; t < g.index.length; t += 3) if (!goes(all.get(top(g.index[t])))) keep.push(g.index[t], g.index[t + 1], g.index[t + 2]);
    return { ...g, index: Uint32Array.from(keep) };
  };

  const create = ({ root }) => {
    const G = SK.marketProps, B = SK.ours.bench, dress = g => G.merge([G.place(g, 0, 0, 0, 0, 1, { glow: 0.2 })]), shape = SK.ours.shape("bench")[0].g;
    const at = g => node({ geometry: dress(g), position: vec(B.x, B.y, B.z), rotation: vec(0, B.yaw, 0) }), full = at(shape); add(root, full);
    let bare = null, him = null;
    return {
      EYES, get him() { return him; },
      // He lies there, or he is up and about and everything is back on the bench.
      lies(on) {
        if (on && !him) {
          add(root, bare = at(cleared(shape))); him = SK.bot.create(); add(root, him.node);
          him.play("doze"); for (let t = 0; t < ASLEEP; t += 1 / 30) him.update(1 / 30, t); // and there he stays: nobody updates him again
          const c = Math.cos(B.yaw), s = Math.sin(B.yaw), n = him.node, p = n.position, P = LIES.pillow;
          // On his side, half turned to whoever comes up to the bench, with his head on a folded cloth.
          const bed = node({ position: vec(B.x + LIES.along * c - LIES.in * s, B.y + TOP + LIES.up, B.z - LIES.along * s - LIES.in * c), rotation: vec(-Math.PI / 2, B.yaw + Math.PI / 2, 0) }); p.x = p.y = p.z = 0; n.rotation.x = n.rotation.z = 0; n.rotation.y = LIES.roll; root.children.splice(root.children.indexOf(n), 1); add(bed, n); add(root, bed);
          const k = SK.kit.mesh(); P.tall.reduce((y, [h, w, color]) => { k.box({ size: [w, h, w * 0.86], at: [0, y + h / 2, 0], color, bevel: 0.01 }); return y + h; }, 0); add(bare, node({ geometry: k.done(), position: vec(P.x, TOP, P.z), rotation: vec(0, 0.12, 0) }));
        }
        full.visible = !on; if (him) bare.visible = him.node.visible = on;
      }
    };
  };
  SK.visit = { create };
})();
