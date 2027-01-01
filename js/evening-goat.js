// "A brown goat with one bad ear walks out from under the coffee lorry. It looks at you, and it lies down against your left wheel."
// Bosco's goat: only the true ending has it. It comes out at the side of the lorry, behind the cab; then the picture is with PoWBoT, and
// it walks up to him and lies down, front legs first. There it stays for the rest of the evening.
(() => {
  "use strict";
  const SK = window.SK, { node, add } = SK.math, PI = Math.PI, HIP = 0.42; // the height of its shoulders and hips
  // From joint to joint, back (+) and down (-), as in build_goat-brown.py; and where the front and the hind legs hang.
  const FRONT = { z: 0.187, bones: [[0, -0.212], [0.001, -0.208]], round: [0.034, 0.031] }, HIND = { z: -0.225, bones: [[-0.025, -0.105], [0.063, -0.135], [-0.006, -0.18]], round: [0.03, 0.036, 0.030] };
  const LONG = FRONT.z - HIND.z, REACH = 0.36, DUTY = 0.6, HIGH = 0.409; // how far one leg swings, how much of the time it stands, how high it carries itself walking

  const create = ({ root, shape, dress, bed: BED }) => {
    const stand = node({ visible: false }), tilt = node({ position: { x: 0, y: HIP, z: 0 } }), low = node({ position: { x: 0, y: -HIP, z: 0 } }), part = {}; add(root, stand); add(stand, tilt); add(tilt, low);
    const pieces = shape("goat-brown"), home = Object.fromEntries(pieces.map(p => [p.name, p.home]));
    const ABOVE = { "Shin front": "Leg front", Gaskin: "Thigh", Cannon: "Gaskin" };
    const joint = p => {
      if (part[p.name]) return part[p.name];
      const turned = node({ geometry: dress(p.g) }), [, kind, own] = /^(.*?)(?: (left|right))?$/.exec(p.name), up = ABOVE[kind] && `${ABOVE[kind]} ${own}`; part[p.name] = turned;
      if (!p.name) add(low, turned);
      else if (up) { const a = home[up], b = p.home, d = [b[12] - a[12], b[13] - a[13], b[14] - a[14]]; turned.position.x = d[0]; turned.position.y = -d[2]; turned.position.z = d[1]; add(joint(pieces.find(q => q.name === up)), turned); } // a piece of a leg turns in its own axes, z up
      else { const at = node({ matrix: p.home }); add(at, turned); add(low, at); }
      return turned;
    };
    pieces.forEach(joint);
    const S = { on: "", t: 0, x: 0, z: 0, yaw: 0, step: 0, speed: 0, lies: 0, up: 0, side: 0, way: [], after: null };
    const smooth = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
    const drop = (leg, turns) => { let z = 0, most = 0; leg.bones.forEach(([y, d], i) => { const c = Math.cos(turns[i]), s = Math.sin(turns[i]); z -= y * s + d * c; most = Math.max(most, z + (i === leg.bones.length - 1 ? leg.round[i] * Math.min(1, Math.abs(s)) : z ? leg.round[i] * smooth(0.5, 1.2, Math.abs(turns[i + 1] ?? 0)) : 0)); }); return most; };
    // One leg while it walks: standing, it goes back under the body with the knee giving a little; then it swings forward with the knee up.
    const stride = (at, hind) => {
      const p = ((at % 1) + 1) % 1, k = Math.min(1, S.speed / 0.5), A = REACH * k;
      let way, lift = 0; if (p < DUTY) way = A * (1 - 2 * p / DUTY); else { const u = (p - DUTY) / (1 - DUTY); way = -A * Math.cos(PI * u); lift = Math.sin(PI * u) * k; }
      const give = Math.max(0, 0.42 - HIGH * k / Math.cos(way) - 0.42 * (1 - k)), e = hind ? give / 0.10 : Math.acos(1 - Math.min(0.2, give / 0.42)); // forward is less than nothing
      return hind ? [-way - e - 0.30 * lift, -way + e + 0.30 * lift, -way + 0.75 * lift] : [-way - e - 0.35 * lift, -way + e + 0.75 * lift];
    };
    const pose = dt => {
      const lie = S.lies, f = smooth(0, 0.55, lie), h = smooth(0.35, 1, lie), t = S.t, set = {};
      for (const [side, s] of [["left", 0], ["right", 0.5]]) {
        const a = stride(S.step + s, false), b = stride(S.step + s + 0.28, true);
        set["f" + side] = lie ? [-0.91 * f, 1.57 * f] : a; set["h" + side] = lie ? [-0.80 * h, 0.62 * h, -1.50 * h] : b;
      }
      const zf = lie ? drop(FRONT, set.fleft) : HIP - (HIP - HIGH) * Math.min(1, S.speed / 0.5), zh = lie ? drop(HIND, set.hleft) : zf, nose = Math.atan2(zh - zf, LONG), bob = S.speed ? Math.sin(S.step * 4 * PI) * 0.004 : Math.sin(t * 1.7) * 0.0015;
      tilt.position.y = (zf * -HIND.z + zh * FRONT.z) / LONG + bob; tilt.rotation.x = nose; tilt.rotation.z = S.lean * h;
      for (const side of ["left", "right"]) {
        const [a, b] = set["f" + side], [c, d, e] = set["h" + side];
        part["Leg front " + side].rotation.x = a - nose; part["Shin front " + side].rotation.x = b - a;
        part["Thigh " + side].rotation.x = c - nose; part["Gaskin " + side].rotation.x = d - c; part["Cannon " + side].rotation.x = e - d;
      }
      const k = 1 - Math.exp(-5 * dt), H = part.Head.rotation; S.up += (S.wants[0] - S.up) * k; S.side += (S.wants[1] - S.side) * k;
      H.x = S.up - nose * 0.6 + (S.speed ? Math.sin(S.step * 4 * PI + 0.8) * 0.05 : Math.sin(t * 0.9) * 0.03); H.z = S.side + Math.sin(t * 0.53) * 0.05;
      part.Tail.rotation.z = Math.sin(t * 13) * 0.45 * Math.max(0, Math.sin(t * 1.1 + 0.6)) ** 3;
      stand.position.x = S.x; stand.position.z = S.z; stand.rotation.y = S.yaw;
    };
    S.wants = [0, 0]; S.lean = 0.07;
    const put = (x, z, yaw) => { S.x = x; S.z = z; S.yaw = yaw; };
    // Nobody rolls through it once it lies there.
    const solid = { x: BED[0], z: BED[1], hw: 0.10, hd: 0.34, c: Math.cos(BED[2]), s: Math.sin(BED[2]), r: 0, get off() { return S.on !== "rests"; }, set off(v) {} };
    return {
      S, stand, solid, part,
      get on() { return S.on; },
      // Out from under the lorry, and on towards the stage.
      comes(from, way) { S.on = "out"; S.t = S.step = S.lies = 0; put(...from); S.way = way.map(p => [...p]); S.speed = 0.85; S.pace = 0.95; S.up = 0.30; S.side = 0; S.wants = [0.20, 0]; stand.visible = true; pose(1); },
      // Up to him, and down.
      nears(from, way, bed) { S.on = "nears"; S.t = 0; put(...from); S.way = way.map(p => [...p]); S.bed = bed; S.asks = 0; S.speed = S.pace = 1.25; S.wants = [-0.05, 0]; S.lies = 0; stand.visible = true; pose(1); },
      // There already, however fast somebody reads.
      rests(bed) { if (S.on === "rests") return; S.on = "rests"; put(...bed); S.bed = bed; S.speed = 0; S.way = []; S.lies = 1; S.wants = [-0.12, 0.35]; pose(9); },
      off() { S.on = ""; stand.visible = false; },
      looks(up, side) { S.wants = [up, side]; S.up = up; S.side = side; },
      get face() { return [S.x + Math.sin(S.yaw) * 0.45, 0.62 - 0.2 * S.lies, S.z + Math.cos(S.yaw) * 0.45]; },
      update(dt) {
        if (!S.on) return; S.t += dt;
        if (S.way.length) {
          const [x, z] = S.way[0], halt = S.on === "nears" && S.way.length === 2, dx = x - S.x, dz = z - S.z, left = Math.hypot(dx, dz), last = S.way.length === 1 || halt, off = SK.math.turn(Math.atan2(dx, dz) - S.yaw);
          if (left < (last ? 0.02 : 0.22)) { if (!halt || (S.asks += dt) > 0.75) { S.way.shift(); S.wants = [-0.05, 0]; } else { S.speed = Math.max(0, S.speed - dt); S.wants = [-0.40, -0.75]; } } // it stops, and looks up at him
          else { S.speed = Math.min(S.pace, last ? 0.12 + left * 2.2 : 9); S.yaw = SK.math.turn(S.yaw + Math.sign(off) * Math.min(Math.abs(off), 2.4 * dt)); const go = Math.min(left, S.speed * dt); S.x += dx / left * go; S.z += dz / left * go; const was = Math.floor(S.step * 4); S.step += go / (2 * Math.sin(REACH) * HIP / DUTY); if (Math.floor(S.step * 4) !== was) SK.sceneSound.beat("step", 0.55, 1.45); }
        } else if (S.on === "nears" || S.on === "rests") {
          S.speed = Math.max(0, S.speed - dt * 0.8); if (S.speed) S.step += S.speed * dt * 0.4;
          const off = SK.math.turn(S.bed[2] - S.yaw); S.yaw += off * (1 - Math.exp(-4 * dt)); S.x += (S.bed[0] - 0.10 * (1 - smooth(0.35, 0.9, S.lies)) - S.x) * (1 - Math.exp(-6 * dt)); S.z += (S.bed[1] - S.z) * (1 - Math.exp(-4 * dt));
          if (!S.speed && S.lies < 1) { S.still = (S.still || 0) + dt; if (S.still > 0.2) S.lies = Math.min(1, S.lies + dt / 1.6); if (S.lies >= 1) { S.on = "rests"; S.still = 0; } }
          if (S.on === "nears") S.wants = S.lies > 0.7 ? [-0.12, 0.35] : S.lies > 0 ? [0.1, 0.1] : [-0.05, 0.1];
        } else S.speed = 0;
        pose(dt);
      }
    };
  };
  SK.eveningGoat = { create };
})();
