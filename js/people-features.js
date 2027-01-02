// Everybody's own face. The people made in Blender (js/figure-*.js) came from two studio heads, a man's and a woman's, with small
// differences; under the hats they were cousins. Here each head is reshaped once, as it is unpacked: a smooth push and pull of
// the whole head, so that hair, beard, spectacles, ear-rings, eyes and every movement of the face go along with the bone under them.
// Nothing is rebuilt: take a person's line out and they are as Blender made them. All numbers are shares, 0 is as made.
//   wide the whole face   long eyes to chin   jaw, chin: how broad   chinOut, chinDown   cheek: fuller low   bone: wider cheekbones   hollow: under them
//   nose: broader wings   noseLong   noseOut: stands out more   bridge: higher between the eyes   mouth: wider   lips: fuller   mouthUp
//   eyes: bigger   apart   tilt: outer corners up   brow: higher   browTilt: outer ends up   ears: bigger   brain: a higher forehead
(() => {
  "use strict";
  const SK = window.SK, { smooth } = SK.math, F = SK.kit.FLOATS, { exp, abs, max, min, hypot } = Math, hill = (x, at, w) => exp(-((x - at) / w) * ((x - at) / w));
  const FACES = {
    // The traders
    njeri: { wide: 0.04, long: -0.06, cheek: 0.03, chin: 0.10, jaw: -0.12, nose: 0.15, noseOut: -0.08, mouth: 0.14, lips: 0.06, eyes: 0.07, apart: 0.07, brow: 0.05, lift: { Notebook: 0.001, Strap: 0.0015 } }, // a round face, wide smile
    graca: { wide: -0.065, long: 0.09, bone: 0.06, hollow: 0.03, chin: -0.13, nose: -0.18, noseLong: 0.14, bridge: 0.06, mouth: -0.05, tilt: 0.13, browTilt: 0.12, brain: 0.05 }, // long and fine, a pointed chin
    vusi: { wide: 0.06, long: -0.03, jaw: 0.07, cheek: 0.05, nose: 0.14, noseOut: -0.03, lips: 0.12, eyes: -0.06, apart: 0.03 }, // broad and heavy
    sunday: { wide: -0.05, long: 0.03, jaw: -0.05, chin: -0.08, bone: 0.05, nose: -0.14, bridge: 0.10, noseOut: 0.04, tilt: 0.07, browTilt: 0.16, mouth: -0.06, hair: 0.0045 }, // sharp and narrow
    mulenga: { wide: -0.04, long: 0.13, bone: 0.03, nose: 0.06, noseLong: 0.18, noseOut: 0.08, eyes: -0.06, brow: -0.03, chinOut: 0.05 }, // long and bony
    adjoa: { wide: 0.03, jaw: -0.10, cheek: 0.00, chin: 0.12, nose: 0.15, lips: 0.13, apart: -0.02, eyes: -0.05 }, // a full face
    speciose: { wide: -0.03, long: 0.04, bone: 0.05, nose: -0.06, noseLong: 0.08, bridge: 0.06, lips: -0.08, tilt: 0.05 },
    ziada: { bone: 0.03, noseLong: 0.06, chinOut: 0.03 },
    professor: { wide: 0.02, brain: 0.06, nose: 0.06, mouth: 0.06, ears: 0.15 },
    kito: { long: 0.05, noseLong: 0.08, noseOut: 0.04, ears: 0.15, lift: { Cap: 0.003 } },
    chiso: { ears: 0.18, apart: 0.03 },
    // At the game tables
    nurse: { wide: 0.03, long: 0.01, jaw: 0.00, chin: 0.14, nose: 0.20, noseLong: 0.05, lips: 0.20, eyes: -0.09, brow: -0.02, tilt: -0.07 }, // square, strong, tired eyes
    student: { wide: -0.02, long: -0.13, jaw: -0.10, chin: -0.17, nose: -0.10, noseLong: -0.12, noseOut: -0.07, eyes: 0.15, apart: 0.04, mouth: -0.10, brain: 0.07, brow: 0.06 }, // a small heart
    awa: { wide: -0.04, long: 0.13, bone: 0.08, hollow: 0.04, nose: 0.05, noseLong: 0.20, noseOut: 0.10, mouth: 0.12, eyes: -0.06, tilt: 0.05 }, // long, high cheekbones, a strong nose
    builder: { wide: 0.07, long: -0.09, jaw: 0.08, nose: 0.20, noseOut: -0.08, noseLong: -0.05, eyes: -0.08, apart: 0.07, brow: -0.02, ears: 0.15 }, // short and square
    driver: { wide: 0.03, cheek: 0.05, jaw: -0.02, chin: 0.05, nose: 0.10, noseOut: 0.06, eyes: -0.06, tilt: -0.07, browTilt: -0.10, collar: 0.010 }, // full cheeks, kind eyes
    shark: { wide: -0.06, long: 0.06, chin: -0.13, jaw: -0.05, bone: 0.05, nose: -0.10, noseLong: 0.10, noseOut: 0.06, mouth: 0.10, browTilt: 0.14, hair: 0.002, collar: 0.006, lift: { Cap: 0.0025, "Hair.001": 0.002 } }, // a fox
    office: { wide: -0.02, long: 0.06, brain: 0.08, hollow: 0.03, noseLong: 0.06, nose: -0.05, chin: 0.06, chinOut: 0.05, ears: 0.10, hair: 0.004, collar: 0.010 },
    farmer: { wide: 0.05, nose: 0.14, cheek: 0.05, ears: 0.12, brow: -0.03, apart: 0.02, hair: 0.0068, collar: 0.010, lift: { Blanket: 0.003 } },
    auntie: { wide: -0.01, long: 0.03, jaw: -0.20, cheek: -0.05, chin: 0.05, nose: 0.08, eyes: 0.03, mouth: 0.05, lift: { Coat: 0.002, "Coat trim": 0.002 } },
    teacher: { wide: -0.04, long: 0.05, hollow: 0.06, chin: -0.05, nose: -0.08, noseLong: 0.08, bridge: 0.06 }
  };
  // Where things are on this head, read off the face's own movements: the eyes are what looks about, the mouth what talks.
  const marks = (m, pieces) => {
    const { rest, keys } = pieces.face, mid = (key, test) => { let n = 0, x = 0, y = 0, z = 0; const k = keys[key]; for (let i = 0; i < k.to.length; i++) { const o = k.to[i], w = abs(k.by[i * 6]) + abs(k.by[i * 6 + 1]) + abs(k.by[i * 6 + 2]); if (!test(rest[o])) continue; n += w; x += abs(rest[o]) * w; y += rest[o + 1] * w; z += rest[o + 2] * w; } return [x / n, y / n, z / n]; };
    const eye = mid("look_left", () => true), mouth = mid("talk", x => abs(x) < 0.012); let tip = [0, 0, -9]; for (let o = 0; o < rest.length; o += F) if (abs(rest[o]) < 0.014 && rest[o + 1] < eye[1] - 0.012 && rest[o + 1] > m.chin + 0.03 && rest[o + 2] > tip[2]) tip = [0, rest[o + 1], rest[o + 2]];
    return { ex: eye[0], ey: eye[1], ez: eye[2], ny: tip[1], nz: tip[2], u: eye[0] / 0.0395, chin: m.chin };
  };
  const shaper = (f, k) => {
    const g = n => f[n] || 0, u = k.u, my = k.ey - 0.102 * u, cy = k.ey - 0.142 * u, by = k.ey + 0.022 * u, back = k.nz - 0.155 * u; // mouth, chin, brows; where the sides of the head begin
    return (x, y, z, o) => {
      const ax = abs(x), s = x < 0 ? -1 : 1, X = ax / u, low = smooth(k.ey, cy, y), front = smooth(back, k.nz - 0.055 * u, z), side = smooth(back - 0.05 * u, back + 0.02 * u, z), under = smooth(cy - 0.045 * u, cy - 0.010 * u, y); // `under`: the neck stays
      let sx = 1 + g("wide") * smooth(k.ey + 0.10 * u, k.ey + 0.02 * u, y) * under, dy = 0, dz = 0, dx = 0;
      sx += (g("jaw") * hill(y, k.ey - 0.112 * u, 0.032 * u) * smooth(0.030, 0.065, X) * side + g("chin") * hill(y, cy, 0.024 * u) * front + g("cheek") * hill(y, k.ey - 0.070 * u, 0.028 * u) * smooth(0.032, 0.062, X) * side + g("bone") * hill(y, k.ey - 0.032 * u, 0.019 * u) * smooth(0.040, 0.066, X) * front - g("hollow") * hill(y, k.ey - 0.080 * u, 0.024 * u) * smooth(0.028, 0.058, X) * front) * under;
      dy -= g("long") * 0.14 * u * low * under * front + g("chinDown") * 0.1 * u * smooth(k.ey - 0.10 * u, cy, y) * under * front; dz += g("chinOut") * 0.1 * u * hill(y, cy + 0.008 * u, 0.022 * u) * smooth(0.050, 0.015, X) * front;
      dz += g("cheek") * 0.05 * u * hill(y, k.ey - 0.062 * u, 0.026 * u) * hill(X, 0.042, 0.018) * front - g("hollow") * 0.05 * u * hill(y, k.ey - 0.082 * u, 0.022 * u) * hill(X, 0.048, 0.016) * front;
      const proud = smooth(k.nz - 0.034 * u, k.nz - 0.016 * u, z), ns = smooth(0.040, 0.018, X); // the nose: what stands out of the face between eyes and lips
      { const n = hill(y, k.ny + 0.001 * u, 0.019 * u) * ns * smooth(k.nz - 0.042 * u, k.nz - 0.022 * u, z); sx += g("nose") * n; }
      { const n = ns * smooth(k.ey + 0.004 * u, k.ny, y) * smooth(my + 0.010 * u, k.ny - 0.006 * u, y); dy -= g("noseLong") * 0.055 * u * n * proud; dz += g("noseOut") * 0.055 * u * n * proud; }
      dz += g("bridge") * 0.055 * u * hill(y, k.ey - 0.010 * u, 0.020 * u) * smooth(0.020, 0.004, X) * front;
      { const n = hill(y, my, 0.019 * u) * smooth(0.056, 0.036, X) * smooth(k.nz - 0.060 * u, k.nz - 0.030 * u, z); sx += g("mouth") * n; dy += g("lips") * (y - my) * n + g("mouthUp") * 0.1 * u * n; dz += g("lips") * 0.018 * u * n; }
      { const ex = ax - k.ex, ey = y - k.ey, d = hypot(ex, ey * 1.1) / u, n = smooth(0.046, 0.021, d) * front; dx += (g("eyes") * ex + g("apart") * 0.0395 * u) * n; dy += (g("eyes") * 1.1 * ey + g("tilt") * ex) * n; dz += g("eyes") * 0.25 * (z - k.ez) * n; }
      { const n = hill(y, by, 0.016 * u) * front * smooth(0.075, 0.055, X) * smooth(k.ey + 0.009 * u, k.ey + 0.018 * u, y); dy += (g("brow") * 0.1 * u + g("browTilt") * (ax - k.ex)) * n; }
      { const n = smooth(0.088, 0.102, X) * hill(y, k.ey - 0.018 * u, 0.042 * u) * smooth(k.nz - 0.20 * u, k.nz - 0.165 * u, z) * smooth(k.nz - 0.075 * u, k.nz - 0.095 * u, z); dx += g("ears") * (ax - 0.088 * u) * n; dy += g("ears") * 0.8 * (y - (k.ey - 0.018 * u)) * n; }
      if (y > by) dy += g("brain") * (y - by) * smooth(by, by + 0.05 * u, y);
      o[0] = s * max(0, ax * sx + dx * min(1, ax / (0.006 * u))); o[1] = y + dy; o[2] = z + dz; return o;
    };
  };
  const A = [0, 0, 0], B = [0, 0, 0], X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0];
  const shape = (id, m, pieces, own = FACES[id]) => {
    if (!own || !pieces.face) return; const k = marks(m, pieces), at = shaper(own, k), head = m.bones.findIndex(b => b[0] === "head"), E = 0.0008;
    for (const p of Object.values(pieces)) {
      const D = p.geometry.data, S = p.geometry.skin, n = D.length / F, held = new Float32Array(n);
      for (let v = 0; v < n; v++) { let w = 0; for (let i = 0; i < 4; i++) if (S[v * 8 + i] === head) w += S[v * 8 + 4 + i] / 255; held[v] = w > 0.98 ? 1 : w; }
      for (const q of Object.values(p.keys)) for (let i = 0; i < q.to.length; i++) { const o = q.to[i], w = held[o / F]; if (!w) continue; at(D[o], D[o + 1], D[o + 2], A); at(D[o] + q.by[i * 6], D[o + 1] + q.by[i * 6 + 1], D[o + 2] + q.by[i * 6 + 2], B); for (let c = 0; c < 3; c++) q.by[i * 6 + c] += (B[c] - A[c] - q.by[i * 6 + c]) * w; }
      for (let v = 0; v < n; v++) { const w = held[v]; if (!w) continue; const o = v * F, x = D[o], y = D[o + 1], z = D[o + 2]; at(x, y, z, A); if (abs(A[0] - x) + abs(A[1] - y) + abs(A[2] - z) < 2e-5) continue;
        // Which way it faces now: square to how its neighbourhood was stretched.
        at(x + E, y, z, X); at(x, y + E, z, Y); at(x, y, z + E, Z); for (const V of [X, Y, Z]) for (let c = 0; c < 3; c++) V[c] = (V[c] - A[c]) / E;
        const a = D[o + 3], b = D[o + 4], c = D[o + 5], N = [0, 1, 2].map(i => { const j = (i + 1) % 3, l = (i + 2) % 3; return a * (Y[j] * Z[l] - Y[l] * Z[j]) + b * (Z[j] * X[l] - Z[l] * X[j]) + c * (X[j] * Y[l] - X[l] * Y[j]); }), r = hypot(...N) || 1, was = hypot(a, b, c) || 1;
        for (let i = 0; i < 3; i++) { D[o + i] += (A[i] - D[o + i]) * w; D[o + 3 + i] = N[i] / r * was; } }
      // A beard is coarser than the chin under it and does not follow every push: it stands a hair further off. `hair`: so does the hair at the nape, in metres.
      for (let v = 0; v < n; v++) { if (!held[v]) continue; const o = v * F, name = p.parts?.[Math.round(D[o + 10])] || "", off = /^(Beard|Moustache)/.test(name) ? 0.0010 : own.hair && /^Hair/.test(name) ? own.hair * smooth(k.ey + 0.03, k.ey - 0.02, D[o + 1]) : 0; if (!off) continue; const r = off / (hypot(D[o + 3], D[o + 4], D[o + 5]) || 1); for (let c = 0; c < 3; c++) D[o + c] += D[o + 3 + c] * r; }
      // `lift`: two parts that lay in the very same place flickered as one walked past; the outer one stands off by so many metres. A name stands for its copies (.001, .002) too.
      if (own.lift) { const by = {}; for (const [k, n] of Object.entries(p.parts || {})) by[k] = own.lift[n] ?? own.lift[String(n).replace(/\.\d+$/, "")] ?? 0; for (let o = 0; o < D.length; o += F) { const q = by[Math.round(D[o + 10])]; if (!q) continue; const r = q / (hypot(D[o + 3], D[o + 4], D[o + 5]) || 1); for (let c = 0; c < 3; c++) D[o + c] += D[o + 3 + c] * r; } }
      // `collar`: the lower edge of a shirt collar stood off the shirt at the back and let the daylight through. It lies down on it, by so many metres.
      if (own.collar) { let lo = 9, hi = -9; const is = o => p.parts?.[Math.round(D[o + 10])] === "Collar" && D[o + 2] < 0.02; for (let o = 0; o < D.length; o += F) if (is(o) && D[o + 2] < -0.05) { lo = min(lo, D[o + 1]); hi = max(hi, D[o + 1]); } for (let o = 0; o < D.length; o += F) if (is(o)) { const w = own.collar * smooth((lo + hi) / 2, lo + 0.003, D[o + 1]) * smooth(0.02, -0.02, D[o + 2]), r = hypot(D[o], D[o + 2]) || 1; D[o + 1] -= w; D[o] += D[o] / r * w * 0.15; D[o + 2] += D[o + 2] / r * w * 0.15; } }
      if (p.rest) p.rest.set(D);
    }
  };
  SK.features = { shape, marks, FACES };
})();
