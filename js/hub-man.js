// The owner of the glass recycling hub (made in Blender, in the studio's 023-soko-games; his figure is js/figure-recycler.js): how he stands,
// what he does alone, and his moves when PoWBoT brings bottles. He isn't in the story, so he is not in its cast: whoever runs the hub makes
// him, turns the handle once a frame, and says when:
//   const man = SK.hubMan.create({ root, place: { x, y, z, yaw } });
//   man.update(dt, t, near, eye, far)      as `who.update` in js/people-cast.js
//   man.attend(true)                       PoWBoT is here: he stops looking about and looks at him; who.setTalking, who.setMood as always
//   man.greets()                           a nod and an open hand
//   man.takes({ bottle, from, to })        his right hand takes a bottle by its neck, `from` where it stands `to` where it goes, both its
//                                          foot, in metres from where he stands (x to his left, y up, z ahead); `bottle` is a node (0.33 m tall, its foot at 0)
//   man.pays({ n, given, give, low })      notes out of his bag, counted, and held out to PoWBoT, at `give` (his own place to hold them out, or GIVE), bent
//                                          forward by `low`; `given` is called with where his fingers are when PoWBoT has them
// Each returns how many seconds it takes, or 0 when he is still busy. Talking doesn't cut a move short, and he starts no work while he talks.
(() => {
  "use strict";
  const SK = window.SK, { node, add, lerp, smooth, clamp, mat4 } = SK.math, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const unit = v => { const l = 1 / (Math.hypot(...v) || 1); return v.map(c => c * l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lay = (n, p, x, y, z) => { const M = n.matrix; for (let i = 0; i < 3; i++) { M[i] = x[i]; M[4 + i] = y[i]; M[8 + i] = z[i]; M[12 + i] = p[i]; } M[15] = 1; };
  const along = (n, p, y, near) => { y = unit(y); const x = unit(cross(y, near)); lay(n, p, x, y, cross(x, y)); }; // y up along it, its front turned to `near`

  // A few notes, as they lie in a hand: the finger and thumb at 0, the notes up from there.
  const notes = n => { const c = SK.clay.clay(); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.10, z = (i - (n - 1) / 2) * 0.0022; c.box({ size: [0.070, 0.136, 0.0014], at: [-Math.sin(a) * 0.050, 0.050 * Math.cos(a), z], rot: [0, 0, a], color: "#f3ead0", id: 1 + i }); for (const s of [1, -1]) c.box({ size: [0.030, 0.050, 0.0006], at: [-Math.sin(a) * 0.050, 0.050 * Math.cos(a), z + s * 0.0009], rot: [0, 0, a], color: "#e07a2a", id: 1 + i }); } return node({ geometry: c.done(), matrix: mat4.create(), visible: false }); };

  // ---- Places, in metres from where he stands: x to his left, y up, z ahead of him ----
  const BAG = [0.150, 0.960, 0.235], COUNT = [0.060, 1.130, 0.330], OTHER = [-0.055, 1.160, 0.345], GIVE = [-0.120, 1.020, 0.560];
  const NECK = 0.262; // where his fist goes on a bottle, above its foot
  const looks = (yaw, pitch, name) => (r, t) => { if (name) r.pose(name, t); r.gaze(yaw, pitch); };
  const PERSON = {
    says: ["open", "both", "count"], tall: 1.74, face: { skin: "#80502f" }, body: { ch: 0.95 }, lean: 0.03, borrowed: { size: 1 }, slow: 1.5,
    far: { hair: "#262936", top: "#9a9cae", front: "#9a9cae", lower: "#3f62a0", shoe: "#2f3444", beard: "#1f151a" },
    // Alone: he stands easy and looks about, now and then at his bottles.
    work(r, t) { const k = t % 24; r.pose("hang", t); for (const [from, what] of [[19, looks(-0.35, 0.30)], [15, looks(0.45, 0)], [11, looks(0, 0.08, "hip")], [7, looks(-0.50, 0.28)], [4, looks(0.05, 0.02)], [0, looks(0.40, 0.04)]]) if (k >= from) { what(r, t); break; } }
  };

  const create = ({ root, place }) => {
    const who = SK.cast.person("recycler", PERSON, { y: 0, ...place }), S = { does: "", t: 0, o: null }, wad = [1, 2, 3].map(notes), one = notes(1); add(root, who.node); add(who.node, one, ...wad);
    const RIGHT = -1, LEFT = 1;
    const MOVES = {
      greets: { long: 2.6, run(r, t) {
        const k = smooth(0, 0.55, t) * (1 - smooth(1.9, 2.5, t)); r.pose("hang", t); if (k > 0.15 && t < 2.1) r.set(RIGHT, 0.300, -0.235, 0.330, 0.36, 0.14, 0.92, -0.22, 0.95, -0.18, "open", 0.6);
        r.bow = 0.10 * smooth(0.2, 0.6, t) * (1 - smooth(0.8, 1.3, t)); r.gaze(0, 0.05 + 0.26 * smooth(0.25, 0.55, t) * (1 - smooth(0.7, 1.05, t)));
      } },
      // Reaches (0 to 0.7), closes his hand, carries it over (to 1.9), sets it down, lets go (2.25) and stands up again.
      takes: { long: 3.1, run(r, t, o) {
        const { from: F, to: T } = o, ready = smooth(0, 0.7, t), over = smooth(1.0, 1.95, t), back = smooth(2.35, 3.0, t), low = Math.max(0, 1.10 - NECK - lerp(F[1], T[1], over)), bend = ready * (1 - back);
        const p = mix(F, T, over); p[1] += NECK + 0.14 * Math.sin(Math.PI * over) + 0.12 * smooth(2.30, 2.6, t);
        r.pose("hang", t); r.bow = 1.15 * low * bend; r.sink = 0.42 * low * bend; r.twist = 0.30 * clamp(-lerp(F[0], T[0], over), 0, 0.6) * bend;
        const P = r.pinch(RIGHT), Q = r.fist(RIGHT), d = P && Q ? P.map((v, i) => v - Q.at[i]) : [0, 0, 0]; // the middle of his fist goes there, not the tips of his fingers
        if (t < 2.62) r.touch(RIGHT, p.map((v, i) => v + d[i]), unit([0.34 - 0.44 * over, -0.16 - 0.14 * over, 0.92]), unit([0.92, -0.06, -0.34 + 0.44 * over]), t < 0.62 || t > 2.3 ? "ease" : "grip", 0.9);
        r.gaze(clamp(Math.atan2(p[0], p[2]), -0.8, 0.8) * 0.8, 0.45 * bend);
        const B = o.bottle; if (!B) return; const held = t >= 0.78 && t < 2.25, f = held && r.fist(RIGHT);
        // It hangs in his fist; for the first and last moment it goes from where it stands to there, or there is a jump.
        if (f) { const q = smooth(0.78, 0.95, t) * (1 - smooth(2.05, 2.25, t)), at = t < 1.5 ? F : T, h = mix(at, [f.at[0], f.at[1] - NECK, f.at[2]], q); lay(B, h, [1, 0, 0], [0, 1, 0], [0, 0, 1]); } else lay(B, t < 1.5 ? F : T, [1, 0, 0], [0, 1, 0], [0, 0, 1]);
      } },
      // The left hand goes into the bag (0.5), comes up with the notes (1.1), the right one counts each (0.45 s), takes them and holds them out.
      pays: { get long() { return 4.1 + 0.45 * S.o.n; }, run(r, t, o) {
        const c = 1.35 + 0.45 * o.n, to = o.give || GIVE, up = smooth(0.62, 1.2, t), down = smooth(c + 0.6, c + 1.2, t), A = mix(BAG, COUNT, up), u = t - 1.3, i = clamp(Math.floor(u / 0.45), 0, o.n - 1), q = clamp(u / 0.45 - i, 0, 1), out = smooth(c + 0.25, c + 0.95, t), home = smooth(c + 2.05, c + 2.6, t);
        r.pose("hang", t);
        if (t < c + 0.7) r.touch(LEFT, A, unit(mix([-0.35, -0.80, 0.30], [-0.62, 0.22, 0.62], up)), unit(mix([-0.20, -0.30, -0.92], [-0.55, 0.45, -0.70], up)), "pinch", lerp(1.5, 0.7, up));
        if (t > 0.85 && t < c + 2.2) { const w = u > 0 && u < 0.45 * o.n ? Math.sin(Math.PI * q) : 0, p = mix([OTHER[0] - 0.05 * w, OTHER[1] + 0.02 * w, OTHER[2] + 0.02 * w], to, out); r.touch(RIGHT, p, unit(mix([0.62, 0.10, 0.70], [0.12, -0.05, 0.98], out)), unit(mix([0.50, -0.35, -0.72], [0.55, 0.80, -0.10], out)), "pinch", 0.7); }
        r.gaze(lerp(0.10, 0, out), 0.40 * smooth(0.1, 0.5, t) * (1 - out)); r.bow = (o.low || 0.05) * out * (1 - home);
        const held = wad[clamp(o.n, 1, 3) - 1], left = t > 0.60 && t < c + 0.25, right = t >= c + 0.25 && t < c + 1.75; held.visible = left || right; one.visible = false;
        if (held.visible) { const P = r.pinch(left ? LEFT : RIGHT); if (P) { along(held, P, left ? mix([0.05, -1, 0.1], [-0.45, 0.80, 0.30], up) : mix([-0.45, 0.80, 0.30], [0.10, 0.30, 0.95], out), left ? [0.3, 0.4, 0.9] : mix([0.3, 0.4, 0.9], [0, 0.95, -0.3], out)); } }
        if (t >= c + 1.75 && !o.done) { o.done = true; o.given?.(r.pinch(RIGHT)); }
      } }
    };
    // He smiles by himself too; the market's own way of working (`busy` in js/people-cast.js) is only for a straight face, so his is here.
    let heeds = false; who.setMood("happy"); who.load = (r, t, talking) => { const M = MOVES[S.does]; if (M) M.run(r, S.t, S.o); else if (!talking && !heeds) PERSON.work(r, t); };
    const start = (does, o = {}) => { if (S.does) return 0; Object.assign(S, { does, t: 0, o }); return MOVES[does].long; };
    return { who, attend(on) { heeds = on; who.attend(on); }, get busy() { return !!S.does; }, greets: () => start("greets"), takes: o => start("takes", o), pays: o => start("pays", { n: 3, ...o }),
      update(dt, t, near, eye, far) { if (S.does && (S.t += dt) > MOVES[S.does].long) { S.does = ""; for (const w of wad) w.visible = false; } who.update(dt, t, near, eye, far); } };
  };
  SK.hubMan = { create, PERSON };
})();
