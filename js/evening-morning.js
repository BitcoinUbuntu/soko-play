// The morning after, when the evening ended well. The bread man puts three loaves on Ziada's table and lets her pay with her phone, the
// loose screw goes into the leg of her chair, she presses a sticker onto her own bench, and across the market the choir practises.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth } = SK.math, PI = Math.PI;
  const HER = [-13, 33, 1.15], CHAIR = [-12.57, 31.93, 1.35], HIM = [-13.34, 34.12, PI + 0.06], BIKE = [-14.35, 35.75, PI - 0.55], BOT = [-12.02, 32.30, -0.62];
  const LOAVES = [[-13.30, 0.965, 33.52, 0, -0.08], [-13.18, 0.965, 33.51, 0, 0.09], [-13.24, 1.052, 33.52, 0, 0.02]], BENCH = [-15.56, 34.43];
  // Nine women in one cloth, in two rows, before the baobab.
  const CHOIR = Array.from({ length: 9 }, (_, i) => { const back = i > 3, k = back ? i - 4 : i, x = 0.6 + (k - (back ? 2 : 1.5)) * 0.78, z = 16.6 - (back ? 0.75 : 0) - Math.abs(x - 0.6) * -0.10; return { x, z, yaw: (0.6 - x) * 0.10, act: "watch", out: true, sings: true, fem: true, face: (i * 3) % 7, wear: i % 3 === 1 ? "scarf" : "wrap", cloth: "#1f8f94", print: 4 }; });

  const create = ({ world, cast, crowd, folk, hands, acts, root }) => {
    const ziada = cast.ziada, bread = hands.bread, bike = hands.bike, choir = folk.filter(p => p.sings), loaf = acts.shape("loaf"), k = { on: false, does: "", t: 0 };
    const laid = LOAVES.map(([x, y, z, a, b]) => node({ geometry: loaf, position: vec(x, y, z), rotation: vec(a, b, 0), visible: false }));
    const stick = node({ geometry: acts.shape("sticker"), visible: false }); add(root, ...laid, stick);
    const held = node({ geometry: loaf, position: vec(-0.030, -0.352, 0.02), rotation: vec(0.1, 0, 0), visible: false }), his = node({ geometry: acts.shape("phoneBlack"), position: vec(-0.040, -0.352, 0.018), rotation: vec(-1.25, 0, 1.35), visible: false }); add(bread.arm[1].fore, held, his);
    { const F = [Math.sin(1.15), Math.cos(1.15)]; stick.position.x = BENCH[0]; stick.position.z = BENCH[1]; stick.position.y = 0.795; stick.rotation.y = 1.15; stick.rotation.x = 0; stick.F = F; stick.matrix = SK.math.mat4.create(); SK.acts.upright(stick.matrix, BENCH[0], 0.795, BENCH[1], 1.15, 0.16); }
    const goes = (c, x, z, yaw) => { const n = c.node; n.position.x = x; n.position.z = z; n.position.y = world.groundAt(x, z); n.rotation.y = yaw; c.settle?.(); };
    const always = (p, on) => { p.always = p.shown = on; crowd.hide(p, !on && (p.sings || !!p.gone)); };
    // His hands, in metres from where he stands: `REST` by his side, over the table, at his pocket, out with the telephone.
    const s = bread.size, REST = [-0.205, 0.80, 0.05], OVER = [-0.115, 1.10, 0.40], DOWN = [-0.110, 1.035, 0.50], POCKET = [-0.225, 0.88, 0.05], PAYS = [-0.060, 1.13, 0.42], mix = (a, b, u) => a.map((v, i) => (v + (b[i] - v) * u) / s);
    const hand = (a, b, u) => { bread.hands = [null, [...mix(a, b, u), 0.75, -0.75, -0.45]]; };
    const place = how => {
      k.does = how; k.t = 0; const him = how === "brings" || how === "pays" || how === "greets"; held.visible = his.visible = false; bread.hands = null;
      always(bread, him); if (him) { crowd.place(bread, ...HIM, true); crowd.grip(bread, "rest", 0); bread.grasp = null; bread.eyes = [HER[0], HER[1]]; bike.position.x = BIKE[0]; bike.position.z = BIKE[1]; bike.position.y = world.groundAt(BIKE[0], BIKE[1]); bike.rotation.y = BIKE[2]; bike.visible = true; }
      for (const p of choir) always(p, how === "sings");
    };
    const SIGHTS = {
      table: { eye: [-10.95, 1.95, 34.75], look: [-13.10, 1.12, 33.62], tall: { eye: [-10.2, 1.95, 34.9], look: [-13.10, 0.85, 33.55] }, at: [-13.1, 33.6], key: [-12.0, 2.7, 34.9] },
      pays: { eye: [-10.95, 1.72, 34.35], look: [-13.15, 1.22, 33.66], tall: { eye: [-9.85, 1.95, 34.7], look: [-13.15, 0.92, 33.66] }, at: [-13.1, 33.6], key: [-12.0, 2.5, 34.9] },
      greets: { eye: [-12.05, 1.55, 32.25], look: [-13.15, 1.30, 34.0], tall: { eye: [-11.75, 1.65, 31.7], look: [-13.0, 1.05, 34.0] }, bot: [-11.55, 34.15, -1.75], at: [-13.1, 33.6], key: [-12.3, 2.5, 33.3] },
      chair: { eye: [-10.95, 1.25, 32.65], look: [-12.55, 0.72, 32.25], tall: { eye: [-10.1, 1.45, 32.9], look: [-12.5, 0.60, 32.25] }, bot: [-12.05, 30.95, -0.55], at: [-12.6, 32.3], key: [-11.6, 2.3, 32.9] },
      stick: { eye: [-13.75, 1.62, 34.55], look: [-15.35, 0.98, 34.25], tall: { eye: [-13.2, 1.75, 34.9], look: [-15.35, 0.75, 34.3] }, at: [-15.2, 34.3], key: [-14.3, 2.4, 35.0] },
      choir: { eye: [-1.05, 1.75, 20.9], look: [0.55, 1.35, 16.4], tall: { eye: [-0.7, 1.9, 23.4], look: [0.55, 1.05, 16.4] }, at: [0.6, 16.5], key: [-0.4, 3.0, 18.6] }
    };
    const PHONE = [{ of: "phoneTeal", keys: [[0, ""], [0.55, "L"], [6.2, ""]] }];
    let later = null; const sits = on => { if (!on === !k.sits) return; k.sits = on; if (on) goes(ziada, CHAIR[0] + 0.05, CHAIR[1] + 0.01, CHAIR[2]); ziada.ground(on); };
    const api = {
      get on() { return k.on; }, BOT, SIGHTS, get does() { return k.does; },
      // It begins at a cut: everybody is in their place already.
      begins() { api.ends(); k.on = true; ziada.led = true; ziada.setWalk(0); goes(ziada, HER[0], HER[1], 0.12); },
      ends() { if (!k.on && !k.does) return; k.on = false; later = null; place(""); acts.stop(ziada); sits(false); ziada.led = false; goes(ziada, ...HER); for (const n of laid) n.visible = false; stick.visible = false; hands.home(); },
      tell(text) {
        if (!k.on) return undefined;
        if (/^It is the next morning, at Ziada's bench/.test(text)) { place("brings"); laid[0].visible = laid[1].visible = true; laid[2].visible = false; held.visible = true; return SIGHTS.table; }
        for (const n of laid) n.visible = true; held.visible = false;
        if (/^Ziada holds out her phone, to pay him/.test(text)) {
          place("pays"); goes(ziada, HER[0], HER[1], 0.0);
          acts.play(ziada, { long: 7.2, looks: true, keys: [[0, { L: "pocket", gaze: [0.05, 0.30] }], [0.55, { L: "pocket" }], [1.15, { L: [[0.02, 1.155, 0.360], [-0.25, 0.42, 0.87], [-0.25, 0.86, -0.44], "piece", 1.0], gaze: [-0.12, 0.06] }], [5.4, { L: [[0.02, 1.155, 0.360], [-0.25, 0.42, 0.87], [-0.25, 0.86, -0.44], "piece", 1.0], gaze: [-0.12, 0.10] }], [6.2, { L: "pocket", gaze: [0, 0] }], [6.6, { L: null }]], things: PHONE });
          return SIGHTS.pays;
        }
        if (/^"Pay me for two loaves/.test(text)) { place("greets"); bread.does = { t: 30, way: "hips" }; acts.stop(ziada); goes(ziada, HER[0], HER[1], 0.0); later = [3.4, () => { bread.eyes = SIGHTS.greets.bot; }]; return SIGHTS.greets; }
        if (/^Ziada turns the screw into the leg/.test(text)) {
          place(""); goes(ziada, -12.36, 32.62, PI - 0.02);
          acts.play(ziada, { stays: true, looks: true, keys: [[0, { R: [[-0.075, 0.40, 0.40], [0.20, -0.35, 0.91], [0.95, 0.10, -0.25], "grip", 0.8], L: [[0.165, 0.50, 0.50], [-0.2, -0.25, 0.94], [-0.35, -0.93, -0.10], "ease", 0.9], gaze: [-0.03, 0.62], bow: 0.92, sink: 0.62 }]], things: [{ of: "driver", in: [0, 0.004, 0.01, 0, 0, 0], far: 0.075, off: 0.022, keys: [[0, "R"]] }] });
          later = [2.9, () => { acts.stop(ziada); sits(true); }]; return SIGHTS.chair;
        }
        if (/^Ziada presses an orange sticker/.test(text)) {
          sits(false); goes(ziada, -15.10, 34.22, -1.99); ziada.node.position.y = 0.14; stick.visible = false;
          const to = [0.285, 0.835, 0.300], near = [0.180, 1.02, 0.330], W = [-0.10, -0.35, 0.93];
          acts.play(ziada, { long: 3.8, looks: true, keys: [[0, { L: [near, [0.05, 0.75, 0.65], W, "flat", 0.8], bow: 0.10, gaze: [0.35, 0.40], sink: 0 }], [1.1, { L: [to, [0.05, 0.85, 0.50], [0, -0.30, 0.95], "flat", 0.8], bow: 0.42, gaze: [0.45, 0.45], sink: 0.12 }], [2.3, { L: [to, [0.05, 0.85, 0.50], [0, -0.30, 0.95], "flat", 0.8], bow: 0.42, gaze: [0.45, 0.45], sink: 0.12 }], [3.2, { L: null, bow: 0, gaze: [0.3, 0.25], sink: 0 }]], things: [{ of: "sticker", far: 0.10, off: 0.022, keys: [[0, "L"], [1.15, ""]] }] });
          later = [1.15, () => { stick.visible = true; }]; return SIGHTS.stick;
        }
        if (/^Across the market, women begin to sing/.test(text)) { place("sings"); return SIGHTS.choir; }
        return null;
      },
      // Somebody speaks: she is back at her place, and what was put down lies there.
      speaks() { if (!k.on) return; if (later) { const f = later[1]; later = null; f(); } place(""); acts.stop(ziada); if (!k.sits) goes(ziada, ...HER); },
      update(dt, t) {
        if (!k.on) return; k.t += dt; if (later && (later[0] -= dt) < 0) { const f = later[1]; later = null; f(); }
        const u = k.t;
        if (k.does === "brings") { // the third loaf comes down on the other two
          if (u < 1.5) hand(OVER, DOWN, smooth(0.4, 1.4, u)); else { hand(DOWN, REST, smooth(1.7, 2.6, u)); if (u > 1.55) { held.visible = false; laid[2].visible = true; } if (u > 2.7) bread.hands = null; }
        } else if (k.does === "pays") { // for a long time he only looks at hers; then he takes out his own
          bread.eyes = [HER[0] + 0.05, HER[1] + 0.1]; if (u > 2.6 && u < 6.6) { if (u < 3.3) hand(REST, POCKET, smooth(2.6, 3.2, u)); else if (u < 5.6) { hand(POCKET, PAYS, smooth(3.4, 4.3, u)); his.visible = u > 3.35; } else { hand(PAYS, POCKET, smooth(5.6, 6.3, u)); his.visible = u < 6.25; } } else bread.hands = null;
        } else if (k.does === "sings") { const n = Math.floor(u * 0.95); if (n !== k.claps) { k.claps = n; for (let i = 0; i < 4; i++) SK.sceneSound.beat("clap", 0.30, 0.92 + i * 0.05); } choir.forEach((p, i) => { // from foot to foot, and a clap on every other beat
          const b = u * 1.9 * PI / 2, side = Math.sin(b), c = Math.max(0, Math.cos(b * 2)), w = 0.020 + 0.115 * (1 - c * c), n = p.node; n.position.x = p.from[0] + side * 0.045; n.rotation.z = -side * 0.030; n.rotation.y = p.from[2] + side * 0.07;
          p.hands = [[w, 1.13 + 0.02 * c, 0.27, 0.8, -0.8, -0.2], [-w, 1.13 + 0.02 * c, 0.27, 0.8, -0.8, -0.2]]; p.nods = side; }); }
      }
    };
    return api;
  };
  SK.eveningMorning = { CHOIR, CHAIR, create };
})();
