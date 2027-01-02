// The people who sit at the game tables (made in Blender, in the studio's 023-soko-games): what they do with their hands, and where they look.
// They aren't in the story, so they are not in its cast: js/games-table.js makes them and turns the handle once a frame.
(() => {
  "use strict";
  const SK = window.SK, { node, add, lerp, smooth, clamp, mat4 } = SK.math, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

  // ---- Awa's string of old beads: it hangs from her right thumb and finger and swings a little. Beside her a tin with the loose ones. ----
  const OLD = ["#2f6fd8", "#ffc233", "#d8352a", "#fff6e6", "#2fa36b", "#e07a2a"], STEP = 0.0185, FIRST = 0.034, EACH = 8;
  const string = () => {
    const c = SK.clay.clay().tube({ path: [[0.010, 0.016, 0.006], [0, 0.002, 0], [0, -0.03, 0], [0, -FIRST - STEP * EACH - 0.006, 0]], r: 0.0016, color: "#f2e2b8", id: 1 });
    for (let i = 0; i < EACH; i++) c.ball({ r: 0.0100, at: [0, -FIRST - STEP * i, 0], sides: 9, rings: 6, scale: [1, 0.86, 1], color: OLD[i % 6], id: 2 + i });
    const hung = node({ geometry: c.done(), matrix: mat4.create() }), s = { at: null, x: 0, z: 0, vx: 0, vz: 0, mx: 0, mz: 0 };
    return { node: hung, bead: i => [s.at[0] + s.x * (FIRST + STEP * i), s.at[1] - FIRST - STEP * i, s.at[2] + s.z * (FIRST + STEP * i)], get on() { return !!s.at; },
      // p: where finger and thumb meet. Whatever they do, the string hangs down again after it.
      hang(p, dt) {
        if (!s.at || Math.hypot(p[0] - s.at[0], p[1] - s.at[1], p[2] - s.at[2]) > 0.2) { s.at = [...p]; s.x = s.z = s.vx = s.vz = s.mx = s.mz = 0; }
        const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n, mx = dt ? (p[0] - s.at[0]) / dt : 0, mz = dt ? (p[2] - s.at[2]) / dt : 0, ax = dt ? clamp((mx - s.mx) / dt, -6, 6) : 0, az = dt ? clamp((mz - s.mz) / dt, -6, 6) : 0; s.mx = mx; s.mz = mz; s.at = [...p];
        for (let i = 0; i < n; i++) { s.vx += (-70 * s.x - 4.5 * s.vx - ax * 5) * h; s.vz += (-70 * s.z - 4.5 * s.vz - az * 5) * h; s.x = clamp(s.x + s.vx * h, -0.5, 0.5); s.z = clamp(s.z + s.vz * h, -0.5, 0.5); }
        // Its own upright goes from the lowest bead to the fingers.
        const M = hung.matrix, l = 1 / Math.hypot(s.x, 1, s.z), y = [-s.x * l, l, -s.z * l], k = 1 / Math.hypot(y[1], y[0]), x = [y[1] * k, -y[0] * k, 0], z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
        for (let i = 0; i < 3; i++) { M[i] = x[i]; M[4 + i] = y[i]; M[8 + i] = z[i]; M[12 + i] = p[i]; } M[15] = 1;
      } };
  };
  const tin = () => {
    const c = SK.clay.clay(), R = 0.072; c.cyl({ r: R, h: 0.036, sides: 26, at: [0, 0.018, 0], color: "#d8352a", id: 1 }).ring({ r: R, tube: 0.0026, sides: 26, around: 6, at: [0, 0.036, 0], rot: [Math.PI / 2, 0, 0], color: "#ffc233", id: 2 });
    for (let k = 0; k < 38; k++) { const r = (R - 0.012) * Math.sqrt((k + 0.5) / 38), a = k * 2.39996; c.ball({ r: 0.0098, at: [Math.cos(a) * r, 0.039 + (k * 7 % 5) * 0.0012 + 0.006 * (1 - r / R), Math.sin(a) * r], sides: 8, rings: 5, scale: [1, 0.86, 1], color: OLD[(k * 5 + (k >> 2)) % 6], id: 3 + k % 40 }); }
    return node({ geometry: c.done() });
  };

  // ---- What the others hold or have beside them. Each is made upright round [0, 0, 0], where the hand is. ----
  const lay = (n, p, x, y, z) => { const M = n.matrix; for (let i = 0; i < 3; i++) { M[i] = x[i]; M[4 + i] = y[i]; M[8 + i] = z[i]; M[12 + i] = p[i]; } M[15] = 1; };
  const unit = v => { const l = 1 / (Math.hypot(...v) || 1); return v.map(c => c * l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const along = (n, p, y, near) => { y = unit(y); const x = unit(cross(y, near)); lay(n, p, x, y, cross(x, y)); }; // y up along it, and its front turned to `near`
  const made = c => node({ geometry: c.done(), matrix: mat4.create() });
  const ITEMS = {
    money() { const c = SK.clay.clay(); c.cyl({ r: 0.021, h: 0.118, sides: 16, color: "#cfe0b4", id: 1 }).cyl({ r: 0.0232, h: 0.014, sides: 16, color: "#d8352a", id: 2 }); for (const s of [1, -1]) c.cyl({ r: 0.012, h: 0.0012, sides: 14, at: [0, s * 0.0594, 0], color: "#9fbc84", id: 3 }); return made(c); },
    folder() { const c = SK.clay.clay(); c.box({ size: [0.240, 0.320, 0.005], at: [0, -0.150, 0.006], color: "#e9b85a", id: 1 }).box({ size: [0.230, 0.308, 0.006], at: [0, -0.152, 0], color: "#fffaf0", id: 2 }).box({ size: [0.240, 0.320, 0.005], at: [0, -0.153, -0.006], color: "#d99f3c", id: 3 }).box({ size: [0.092, 0.040, 0.002], at: [0, -0.110, 0.0095], color: "#fffaf0", id: 4 }); return made(c); },
    stick() { const c = SK.clay.clay(); c.tube({ path: [[0, 0.006, 0], [0.004, 0.25, 0.003], [-0.003, 0.50, -0.003], [0.003, 0.72, 0.002], [0, 0.92, 0]], r: 0.0135, color: "#7a4a28", id: 1 }).ball({ r: 0.029, at: [0, 0.935, 0], sides: 14, rings: 9, color: "#8d5932", id: 2 }); return made(c); },
    note() { const c = SK.clay.clay(); c.box({ size: [0.148, 0.072, 0.0016], at: [0, 0.026, 0], color: "#f3ead0", id: 1 }); for (const s of [1, -1]) c.box({ size: [0.124, 0.050, 0.0008], at: [0, 0.026, s * 0.0010], color: "#e07a2a", id: 2 }).box({ size: [0.114, 0.041, 0.0008], at: [0, 0.026, s * 0.0016], color: "#f3ead0", id: 3 }).ball({ r: 0.016, at: [0, 0.026, s * 0.0016], sides: 14, rings: 6, scale: [1, 1, 0.08], color: "#e07a2a", id: 4 }); return made(c); },
    bag() {
      const c = SK.clay.clay(), A = 0.205, H = 0.33, T = 0.080, R = ["#d2423a", "#2f5fb0"]; c.box({ size: [A * 2, H, T * 2], at: [0, H / 2, 0], color: "#f6f0e2", id: 1 });
      for (const s of [1, -1]) { for (let k = 0; k < 7; k++) c.box({ size: [0.016, H * 0.99, 0.001], at: [(k - 3) * 0.060, H / 2, s * (T + 0.0008)], color: R[k % 2], id: 2 }); for (let k = 0; k < 3; k++) c.box({ size: [0.001, H * 0.99, 0.016], at: [s * (A + 0.0008), H / 2, (k - 1) * 0.055], color: R[k % 2], id: 2 });
        for (let k = 0; k < 5; k++) { const y = 0.035 + k * 0.064; c.box({ size: [A * 2, 0.016, 0.001], at: [0, y, s * (T + 0.0014)], color: R[k % 2], id: 2 }).box({ size: [0.001, 0.016, T * 2], at: [s * (A + 0.0014), y, 0], color: R[k % 2], id: 2 }); }
        c.tube({ path: [[-0.10, H - 0.04, s * (T + 0.004)], [-0.095, H + 0.03, s * (T + 0.006)], [-0.05, H + 0.075, s * (T + 0.045)], [0.05, H + 0.075, s * (T + 0.045)], [0.095, H + 0.03, s * (T + 0.006)], [0.10, H - 0.04, s * (T + 0.004)]], r: 0.0075, color: "#2f5fb0", id: 5 }); }
      for (const [x, z, q, col] of [[-0.11, 0.01, 0.052, "#e23a28"], [0, -0.01, 0.056, "#f0a02e"], [0.11, 0.01, 0.050, "#3f9a46"]]) c.ball({ r: q, at: [x, H + 0.012, z], sides: 14, rings: 9, color: col, id: 6 }); return made(c);
    }
  };
  const STAFF = [-0.300, 0.620, 0.330];
  const FAR = (hair, top, lower, shoe, more) => ({ hair, top, front: top, lower, shoe, ...more });
  // Somebody who stands there, alone: a few things they do, one after the other, and how long the round is.
  const round = (long, held, list) => (r, t) => { const k = t % long; let now = list[0][1]; for (const [from, what] of list) if (k >= from) now = what; r.pose("hang", t); r.lock = held; now(r, t); r.lock = false; }; // held: the right hand keeps what it has
  const looks = (yaw, pitch, name) => (r, t) => { if (name) r.pose(name, t); r.gaze(yaw, pitch); };

  // ---- Who they are, as in js/people-cast.js. Places are metres from the stool, as they face the table: x to their left. ----
  const LAP = [-0.335, 0.560, 0.300], LAPPED = [[0.10, -0.30, 0.95], [0.30, -0.95, -0.20]], EYES = [-0.060, 0.900, 0.430], HELD = [[0.50, -0.22, 0.84], [0.34, -0.92, -0.10]];
  // Chin in the left hand at a table: the other hand stays on the table top. Across the lap its elbow would go through the edge.
  const chin = (r, t) => { SK.cast.BORROWED.chin(r, t); r.idle(-1); }, both = r => { r.idle(1); r.idle(-1); }; // folded or on the hip, the left hand went into its edge
  const PEOPLE = {
    awa: {
      talks: -0.13, // on this low seat the knees are high: a hand that talks stays above them
      tall: 1.68, seated: 0.285, stool: false, face: { skin: "#54331f" }, body: { ch: 0.95 }, lean: 0.20, borrowed: { size: 1 },
      far: { sit: true, fem: true, hair: "#1f151b", top: "#0f7480", front: "#0f7480", lower: "#0f7480", shoe: "#8a5a34" },
      sit: { down: 0.496, feet: [[0.170, 0.400], [0.170, 0.385]] }, slow: 1.6,
      knees: [[[0.200, 0.560, 0.330], [-0.10, -0.10, 0.95], [-0.10, -1, -0.12], "lap", 2.1], [[-0.200, 0.560, 0.330], [0.10, -0.10, 0.95], [0.10, -1, -0.12], "lap", 2.1]],
      rest: "beads", keep: true, // the string stays in her right hand, so the left one does the talking
      poses: {
        beads(r) { r.idle(1); r.touch(-1, LAP, ...LAPPED, "pinch", 1.2); },
        hang(r) { r.pose("beads"); }
      },
      // She lifts the string to the light, goes down it bead by bead with the other hand, and lets it rest.
      work(r, t) {
        const k = t % 17, up = smooth(0.4, 2.0, k) * (1 - smooth(10.6, 12.2, k)), a = mix(LAP, EYES, up), S = r.string; a[2] += 0.05 * Math.sin(Math.PI * up);
        r.touch(-1, a, mix(LAPPED[0], HELD[0], up), mix(LAPPED[1], HELD[1], up), "pinch", lerp(1.2, 0.5, up));
        const n = clamp((k - 2.9) / 0.95, 0, EACH - 1), i = Math.floor(n), on = Math.min(EACH - 1, i + smooth(0.62, 1, n - i));
        if (k > 2.1 && k < 10.4 && S?.on) { const b = S.bead(on); r.touch(1, [b[0] + 0.012, b[1], b[2] + 0.004], [-0.80, 0.05, 0.58], [-0.40, -0.55, -0.70], "pinch", 0.8); } else r.idle(1);
        if (up > 0.3) r.gaze(-0.10, 0.30 + 0.18 * on / EACH); // she looks at the bead she has come to
      },
      has(who) { const S = who.hands.string = string(), T = tin(); add(who.node, S.node, T); T.position.x = -0.40; T.position.z = 0.16; who.hands.each = (r, dt) => { const p = r.pinch(-1); if (p) S.hang(p, dt); }; }
    },

    // ---- Lucky's box: he stands behind it, and his three winners round it, as if they had only just stopped ----
    shark: {
      tall: 1.76, face: { skin: "#875233" }, body: { ch: 0.95 }, lean: 0.06, borrowed: { size: 1 }, far: FAR("#2c3f78", "#d8352a", "#2b2c3c", "#fff8f0"),
      rest: "money", keep: true, slow: 1.7,
      poses: { money(r) { r.idle(1); r.set(-1, 0.190, -0.300, 0.235, -0.30, 0.10, 0.95, -0.95, 0.10, -0.20, "grip", 1.2); }, hang(r) { r.pose("money"); }, crossed(r) { r.pose("hips"); },
        cards(r, t) { const b = Math.sin(t * 2.2) * 0.05; r.set(1, 0.120 + b, -0.330, 0.400, -0.05, -0.55, 0.85, -0.10, -0.85, -0.50, "point", 0.8); } },
      // He calls out to whoever walks past, points at his three cards, and waits.
      work: round(19, true, [[0, looks(0.35, 0.02, "open")], [3.2, looks(-0.45, 0, "both")], [6.0, looks(0, 0.42, "cards")], [9.5, looks(0.5, 0.05)], [13, looks(-0.3, 0.05, "wave")], [15.5, looks(0.1, 0.2)]]),
      has(who) { const M = ITEMS.money(); add(who.node, M); who.hands.each = r => { const f = r.fist(-1); if (f) along(M, f.at, f.along, [0, 0, 1]); }; }
    },
    auntie: {
      says: ["open", "both"], // the hand keeps clear of what she wears in front
      poses: { crossed(r) { r.set(1, -0.09, -0.318, 0.218, -0.771, 0.103, -0.264, 0.398, 0.311, -0.476, "tuck", 0.45); r.set(-1, -0.07, -0.059, 0.344, -1.087, 0.131, -0.291, 0.022, -0.343, -0.765, "hug", 3.84); } },
      tall: 1.57, face: { skin: "#6a402b" }, body: { ch: 1.02 }, lean: 0.04, borrowed: { size: 1 }, far: FAR("#d99a2b", "#1f8f86", "#5b2a63", "#6a4630", { fem: true }), slow: 1.5,
      // Her bag stands beside her: she has only stopped to rest her arm.
      work: round(23, false, [[0, looks(0, 0.35)], [5, looks(0.5, 0.05)], [8, looks(0.1, 0.3, "open")], [12, looks(-0.5, 0.05)], [16, looks(0, 0.35)]]),
      has(who) { const B = ITEMS.bag(); add(who.node, B); B.matrix = null; B.position.x = 0.42; B.position.z = 0.02; B.rotation.y = 1.35; }
    },
    office: {
      tall: 1.73, face: { skin: "#5b3925" }, body: { ch: 0.95 }, lean: 0.05, borrowed: { size: 1 }, far: FAR("#1f1a22", "#f4f1ea", "#5a5f6e", "#2a2630"), rest: "folder", keep: true, slow: 1.6,
      poses: { folder(r) { r.idle(1); r.set(-1, 0.335, -0.470, 0.060, 0.02, -1, 0.14, -1, 0, -0.05, "grip", 0.5); }, hang(r) { r.pose("folder"); } },
      work: round(27, true, [[0, looks(0, 0.38)], [6, looks(0.45, 0.05, "count")], [9, looks(0, 0.4)], [14, looks(-0.5, 0)], [18, looks(0, 0.38, "chin")]]),
      has(who) { const F = ITEMS.folder(); add(who.node, F); who.hands.each = r => { const f = r.fist(-1); if (f) lay(F, [f.at[0], f.at[1] + 0.012, f.at[2]], [0, 0, 1], [0, 1, 0], [-1, 0, 0]); }; }
    },
    student: {
      says: ["open"], // the hand keeps clear of what she wears in front
      tall: 1.80, face: { skin: "#7b4a30" }, body: { ch: 0.90 }, lean: 0.03, borrowed: { size: 1 }, far: FAR("#1a131c", "#ffc928", "#3b5f9a", "#fff6ee", { fem: true }), rest: "note", keep: true, slow: 1.3,
      poses: { note(r) { r.idle(1); r.set(-1, 0.210, -0.060, 0.270, -0.22, 0.80, 0.55, -0.60, 0.45, -0.66, "pinch", 0.9); }, hang(r) { r.pose("note"); } },
      // She looks at the money she has won, and round her, to see who is watching.
      work: round(21, true, [[0, looks(-0.25, 0.30)], [5, looks(0.5, 0)], [8, looks(0, 0.40)], [13, looks(-0.55, 0.02)], [16, looks(-0.25, 0.30)]]),
      has(who) { const N = ITEMS.note(); add(who.node, N); who.hands.each = r => { const p = r.pinch(-1); if (p) along(N, p, [0.16, 1, 0.30], [-0.60, 0.20, 0.75]); }; }
    },

    // ---- The honest tables ----
    teacher: {
      talks: -0.13, tall: 1.68, seated: 0.285, stool: false, face: { skin: "#8b5b3d" }, body: { ch: 0.93 }, lean: 0.20, borrowed: { size: 1 }, far: FAR("#c9c3d2", "#d9487d", "#d9487d", "#33417f", { sit: true, fem: true }),
      sit: { down: 0.498, feet: [[0.105, 0.390], [0.105, 0.375]] }, slow: 1.6, knees: [[[0.150, 0.560, 0.330], [-0.10, -0.10, 0.95], [-0.10, -1, -0.12], "lap", 2.1], [[-0.150, 0.560, 0.330], [0.10, -0.10, 0.95], [0.10, -1, -0.12], "lap", 2.1]],
      work: round(22, false, [[0, looks(0, 0.40)], [6, looks(0.4, 0.05)], [9, looks(0, 0.40, "chin")], [15, looks(-0.45, 0.05)], [18, looks(0, 0.38, "count")]])
    },
    farmer: {
      talks: -0.13, tall: 1.72, seated: 0.30, stool: false, face: { skin: "#4e3021" }, body: { ch: 0.98 }, lean: 0.18, borrowed: { size: 1 }, far: FAR("#b0392c", "#7d9a3e", "#a8875a", "#2f5a45", { sit: true, beard: "#f1ebe2" }),
      sit: { down: 0.485, feet: [[0.170, 0.400], [0.170, 0.385]] }, slow: 1.8, knees: [[[0.205, 0.600, 0.330], [-0.10, -0.10, 0.95], [-0.10, -1, -0.12], "lap", 2.1], [[-0.185, 0.560, 0.330], [0.10, -0.10, 0.95], [0.10, -1, -0.12], "lap", 2.1]],
      rest: "stick", keep: true, // his right hand stays on his stick
      poses: { stick(r) { r.idle(1); r.touch(-1, STAFF, [0.55, 0.05, 0.83], [0.83, 0, -0.55], "grip", 1.6); }, hang(r) { r.pose("stick"); } },
      work: round(26, true, [[0, looks(0, 0.40)], [7, looks(-0.45, 0.02)], [11, looks(0.1, 0.38, "chin")], [18, looks(0.5, 0.02)], [22, looks(0, 0.35)]]),
      has(who) { const S = ITEMS.stick(); add(who.node, S); who.hands.each = r => { const f = r.fist(-1); if (f) along(S, [STAFF[0], 0, STAFF[2] + 0.06], [f.at[0] - STAFF[0], f.at[1], f.at[2] - STAFF[2] - 0.06], [0, 0, 1]); }; }
    },
    driver: {
      tall: 1.74, seated: 0.45, stool: false, face: { skin: "#70462e" }, body: { ch: 0.98 }, lean: 0.14, borrowed: { size: 1 }, far: FAR("#27408a", "#2f4f94", "#3a3f4c", "#2a2630", { sit: true }), sit: { down: 0.325, feet: [[0.150, 0.385], [0.158, 0.350]] }, slow: 1.5,
      knees: [[[0.190, 0.807, 0.345], [-0.38, 0, 0.92], [-0.05, -1, 0], "lap", 2.0], [[-0.190, 0.807, 0.345], [0.38, 0, 0.92], [0.05, -1, 0], "lap", 2.0]], // hands on the edge of the table
      above: -0.12, poses: { chin, crossed: both, hips: both },
      work: round(24, false, [[0, looks(0, 0.45)], [5, looks(0.5, 0.1, "open")], [9, looks(-0.5, 0.1)], [14, looks(0, 0.45, "chin")]])
    },
    nurse: {
      tall: 1.70, seated: 0.455, stool: false, face: { skin: "#5e3926" }, body: { ch: 0.90 }, lean: 0.14, borrowed: { size: 1 }, far: FAR("#1a131c", "#86cfe3", "#86cfe3", "#f6f2ea", { sit: true, fem: true }), sit: { down: 0.274, feet: [[0.095, 0.400], [0.095, 0.385]] }, slow: 1.4,
      knees: [[[0.190, 0.791, 0.345], [-0.38, 0, 0.92], [-0.05, -1, 0], "lap", 2.0], [[-0.190, 0.791, 0.345], [0.38, 0, 0.92], [0.05, -1, 0], "lap", 2.0]],
      above: -0.12, poses: { chin, hips: both },
      work: round(25, false, [[0, looks(-0.45, 0.1)], [6, looks(0, 0.45)], [11, looks(0.45, 0.1, "both")], [14, looks(0, 0.45)], [19, looks(0.45, 0.1)]])
    },
    builder: {
      tall: 1.78, seated: 0.455, stool: false, face: { skin: "#7f4d31" }, body: { ch: 0.98 }, lean: 0.16, borrowed: { size: 1 }, far: FAR("#ffc21f", "#f5822a", "#4a5878", "#b98a4e", { sit: true, beard: "#1d141a" }), sit: { down: 0.345, feet: [[0.155, 0.385], [0.160, 0.350]] }, slow: 1.3,
      knees: [[[0.190, 0.811, 0.345], [-0.38, 0, 0.92], [-0.05, -1, 0], "lap", 2.0], [[-0.190, 0.811, 0.345], [0.38, 0, 0.92], [0.05, -1, 0], "lap", 2.0]], // hands on the edge of the table
      above: -0.12, poses: { chin, crossed: both, hips: both },
      work: round(23, false, [[0, looks(0.45, 0.1)], [5, looks(0, 0.45)], [10, looks(-0.45, 0.1, "open")], [13, looks(0, 0.42)], [18, looks(0.5, 0.05)]])
    }
  };

  // Everybody at a table: `at[game]`. sit: PoWBoT sits down there or gets up. voice: lines from js/games-words.js, each said by whoever it belongs to, one after the other.
  const create = ({ root, bot }) => {
    const at = {}, all = []; let t = 0; const eyeOf = { x: 0, y: 0, z: 0 };
    for (const place of SK.games.places) {
      const s = Math.sin(place.yaw), c = Math.cos(place.yaw), spot = (x, y) => [place.at[0] + x * c - y * s, place.at[1] - x * s - y * c], folk = [];
      for (const [x, y, id, role, turn] of place.hosts || []) {
        if (!SK.figures?.[id]) continue;
        const [px, pz] = spot(x, y), [sx, sz] = spot(0, -0.72), who = SK.cast.person(id, PEOPLE[id], { x: px, y: place.lift || 0, z: pz, yaw: Math.atan2(place.at[0] - px, place.at[1] - pz) + (turn || 0) });
        const top = SK.games.TOP[place.game], look = { x: place.at[0], y: top + 0.05, z: place.at[1] }, seat = { x: sx, y: 1.0, z: sz }; let talk = 0, from = 0, mood0 = "neutral", other = null;
        add(root, who.node); PEOPLE[id].has?.(who);
        const host = { id, role, who, place, on: false, facing: false, // facing: the camera is on them, not on the table
          // While PoWBoT is at the table: eyes on it, and on him when there is something to say.
          sit(on) { host.on = on; if (on) who.attend(true); },
          says(words, mood = "neutral", wait = 0) { talk = clamp(0.8 + words.length * 0.045, 1.2, 6); from = wait; mood0 = mood; if (!wait) { who.setMood(mood); who.setTalking(true); } return wait + talk; },
          hears(p, secs) { other = p; other.left = secs; }, // somebody else at the table is talking: look at them
          update(dt) {
            if (!host.on && !who.engaged) return;
            if (!host.on && talk <= 0) { who.attend(false); who.lookAt(null); return; } // a goodbye is said to the end
            if (from > 0) { if ((from -= dt) <= 0) { who.setMood(mood0); who.setTalking(true); } } else if (talk > 0 && (talk -= dt) <= 0) { who.setTalking(false); who.setMood("neutral"); }
            if (other && (other.left -= dt) <= 0) other = null;
            const p = talk > 0 && from <= 0 ? seat : other || (host.facing ? seat : look); who.lookAt(p.x, p.y, p.z);
          }
        };
        folk.push(host); all.push(host);
      }
      if (folk.length) at[place.game] = {
        folk, who: folk[0].who, sit(on) { for (const h of folk) h.sit(on); }, set facing(v) { for (const h of folk) h.facing = v; }, get facing() { return folk[0].facing; },
        says(words, mood) { folk[0].says(words, mood); }, update(dt) { for (const h of folk) h.update(dt); },
        voice(lines, mood) {
          let wait = 0; for (const [role, words] of lines || []) { const h = folk.find(p => p.role === role); if (!h) continue; const end = h.says(words, mood, wait), n = h.who.node.position; if (!wait) for (const o of folk) if (o !== h) o.hears({ x: n.x, y: n.y + (h.who.headY || 1.4), z: n.z }, end); wait = end + 0.15; }
        }
      };
    }
    return { at, all, update(dt, eye) {
      t += dt; const b = bot.node.position; eyeOf.x = b.x; eyeOf.y = b.y + bot.headY; eyeOf.z = b.z;
      for (const h of all) { h.update(dt); const p = h.who.node.position; h.who.update(Math.min(dt, 0.12), t, Math.hypot(p.x - b.x, p.z - b.z), eyeOf, Math.hypot(p.x - eye.x, p.z - eye.z)); }
    } };
  };
  SK.gamePeople = { create, PEOPLE, VIEWS: { // whoever is there, seen over the far edge of the table (js/games-table.js)
    yote: { half: [0.46, 0.52], mid: [0, 0.66, 0.39], pitch: 0.20 }, achi: { half: [0.46, 0.52], mid: [0, 0.54, 0.39], pitch: 0.20 }, mora: { half: [0.46, 0.55], mid: [0, 0.64, 0.42], pitch: 0.20 },
    shark: { half: [0.62, 0.56], mid: [0, 0.50, 0.62], pitch: 0.16, far: 2.3 }, spar: { half: [1.02, 0.60], mid: [0, 0.30, 0.34], pitch: 0.24, far: 2.3, tall: { half: [0.92, 0.72], mid: [0, 0.26, 0.24], pitch: 0.50, far: 2.3 } } } };
})();
