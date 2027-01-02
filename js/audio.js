// Sound: speech blips and small cues, synthesised here; the market, his wheels and the dream are recordings (soundscape.js), and so are the instruments of the one song that grows
// (song.js, recordings/song.flac). The song is a set of variations on the tune Ziada hums. It starts as a lone thumb piano; every trader who starts taking bitcoin brings an instrument, and
// some of them a tune of their own. Every section ends where she stops, and asks to go on, until the story is done.
// Voices are built once and reused: a cue only schedules changes on one of them. Nothing is created until the visitor's
// first press, and `update` keeps the song scheduled a little way ahead of the clock.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const SONG = SK.song, STEP = 60 / SONG.bpm / 4, STEPS = SONG.bars * 16, AHEAD = 0.28, PLAYERS = ["njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose"];
  const REST = 100, SONG_LOUD = 0.8, MARKET = 0.9, BACK = 4; // after the song the market has this many seconds to itself
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  // The song, section by section, when these traders are in the band: [name, { player: parts }]. `done`: the story is over, and the tune goes home. `newest`: who has just joined, and first plays alone with Ziada.
  const rounds = (band, done, newest) => {
    const has = id => band.has(id), g = has("adjoa"), b = has("graca"), v = has("vusi"), n = PLAYERS.filter(has).length, out = [];
    const add = (name, who) => out.push([name, Object.fromEntries(Object.entries(who).filter(([id, parts]) => parts.length && (id === "ziada" || has(id) || id === "hands" && n === 7)))]);
    const low = (...parts) => v ? [] : parts; // without the double bass her left thumb has the low notes
    if (newest) add("duet", { ziada: ["tune", "tune 2", ...(newest === "vusi" || newest === "adjoa" ? [] : ["left", "left 2"])], [newest]: { njeri: ["steps"], vusi: ["ground", "ground 2"], adjoa: ["her tune", "her tune 2"], sunday: ["echo"], graca: ["sparks", "sparks 2"], mulenga: ["toll"], speciose: ["deep dance"] }[newest] });
    add("theme", { ziada: ["tune", "tune 2", "left", ...(g ? [] : ["left 2"])], vusi: ["ground", "ground 2"], adjoa: ["her tune 2"], graca: g ? [] : ["sparks 2"], njeri: ["breath"], sunday: g ? [] : ["echo"], mulenga: ["stop bell"], speciose: ["deep"] });
    const walk = { vusi: ["round bass"], njeri: ["steps"], sunday: ["echo"], mulenga: ["toll"], speciose: ["deep dance"] };
    if (g) add("round", { adjoa: ["lead", ...low("round left")], ziada: ["follow"], ...walk }); // one begins, the other follows a bar later
    else if (b) add("round", { ziada: ["tune", "tune 2", ...low("round left")], graca: ["high follow"], ...walk });
    else add("runs", { ziada: ["runs", "tune 2", "sixths", ...low("left slow")], ...walk, vusi: ["ground", "ground 2"] });
    if (g && b || n >= 3 && (g || b)) {
      const beat = { vusi: ["ground 2 first", "ground 2"], njeri: ["dance"], sunday: ["groove"], mulenga: ["ring"], speciose: ["deep dance"] };
      if (b) add("dance", { graca: ["high runs", "high runs 2"], adjoa: ["offbeats", "her tune 2"], ziada: ["tune 2", ...(v && g ? [] : ["left 2 first"]), ...(g ? [] : ["left 2"])], ...beat });
      else add("dance", { adjoa: ["guitar runs", "her tune 2"], ziada: ["left 2 first", "tune 2"], ...beat });
    }
    if (n >= 5) { // dark and nearly empty, then the long climb over one low note
      const dark = g ? { adjoa: ["dark lead", "build lead"], ziada: ["sighs", "stretto"], graca: ["late stretto"] } : { ziada: ["dark tune", "build tune"], graca: ["high sighs", "high stretto"] };
      dark.ziada.push(...low("dark left", "low C")); add("build", { ...dark, vusi: ["lament", "pedal"], njeri: ["hiss"], sunday: ["drum build"], mulenga: ["dark bell", "pedal bell"], speciose: ["heart", "deep build"] });
    }
    if (n === 7) { // every tune at once, and then everybody on hers
      add("together", { graca: ["great high", "her tune high"], ziada: ["quick", "tune 2"], adjoa: ["her tune", "guitar tune 2"], vusi: ["walk", "walk 2"], njeri: ["dance"], sunday: ["echo"], mulenga: ["toll"], speciose: ["deep dance"] });
      add("great", { graca: ["great high", "try high"], ziada: ["great tune", "try"], adjoa: ["great chords", "try chords"], vusi: ["great bass", "try bass"], njeri: ["great steps", "try shaker"], sunday: ["great drum", "try drum"], mulenga: ["peal", "try bell"], speciose: ["great deep", "try deep"], hands: ["claps", "try claps"] });
    }
    return done ? [...out, ...homeward()] : out;
  };
  // The rest of the tune. It has to get home, so here the whole market plays.
  const homeward = () => [
    ["answer", { graca: ["answer high"], ziada: ["answer", "descant"], adjoa: ["home chords", "low answer"], vusi: ["home bass", "home bass 2"], njeri: ["great steps"], sunday: ["great drum"], mulenga: ["home bell"], speciose: ["home deep"], hands: ["claps"] }],
    ["last", { graca: ["home high", "fanfare high"], ziada: ["home", "fanfare"], adjoa: ["last chords", "last F"], vusi: ["last bass", "last low F"], njeri: ["great steps", "last shaker"], sunday: ["great drum", "last drum"], mulenga: ["home bell", "last bell"], speciose: ["home deep", "last deep"], hands: ["claps", "last claps"] }]];
  // The moment the story is done: she hums alone and stops, as always; then everybody takes it up, and it does not stop.
  const ending = () => [["alone", { ziada: ["tune", "left", "great tune late"], graca: ["great high late"], adjoa: ["great chords late"], vusi: ["great bass late"], njeri: ["great steps late"], sunday: ["great drum late"], mulenga: ["peal late"], speciose: ["great deep late"], hands: ["claps late"] }], ...homeward()];
  const MOTOR = 0.62, RAIN = 0.6, WATER = 0.68, ROAD = 0.2, CREAK = 0.2, PRY = 0.3; // how loud, set by measuring: each as loud to the ear as the made-up one it replaced
  const PRAYER = [0.03, 0.46, 0.62, 0.88, 1]; // the hours of the day in main.js at which the mosque calls
  const VOICE = { ziada: 176, chiso: 330, kito: 118, njeri: 232, vusi: 142, adjoa: 196, sunday: 128, graca: 208, mulenga: 134, speciose: 172, professor: 112 };

  const create = () => {
    let ctx = null, scenes = null, master, musicBus, soundBus, ambientBus, noise, plucks = [], hits = [], nextHit = 0, motor, market, scape, train, rain, water, road, hum, dream = null, humAt = 0, hushed = 0, low = 0;
    let mouth = null, when = 0, talking = 0, volume = { music: 0, sound: 0.8, on: true }, dead = false;
    // The song: its notes once they are here, the rounds still to play, the one playing (its notes by step, and when each step comes), whether the band has changed, and who is new in it.
    let notes = null, asked = false, queue = [], now = null, step = 0, fresh = false, done = false, closing = false, joined = [], turn = 0; const seats = {}, band = new Set();
    const around = { night: 0, dawn: 0, prayer: 0, hush: 0, height: 0 };
    const open = () => {
      if (ctx || dead) return ctx;
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) { dead = true; return null; }
      ctx = new Context();
      const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
      const squash = ctx.createDynamicsCompressor();
      squash.threshold.value = -16; squash.ratio.value = 3.5;
      // Nothing gets past full loudness, however many things sound at once; `trim` takes back what this one adds by itself.
      const stop = ctx.createDynamicsCompressor(), trim = gain(0.75, ctx.destination);
      stop.threshold.value = -6; stop.knee.value = 0; stop.ratio.value = 20; stop.attack.value = 0.001; stop.release.value = 0.08; squash.connect(stop); stop.connect(trim);
      master = gain(volume.on ? 1 : 0, squash); musicBus = gain(volume.music, master); soundBus = gain(volume.sound, master); ambientBus = gain(volume.sound * MARKET, master);
      // A short room, so nothing sounds pasted on.
      const room = ctx.createDelay(0.5), back = gain(0.26, room), damp = ctx.createBiquadFilter();
      room.delayTime.value = 0.115; damp.type = "lowpass"; damp.frequency.value = 2400;
      room.connect(damp); damp.connect(back); damp.connect(gain(0.20, master));
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      noise = buf;
      // The band sits in a small yard: a soft echo, over at once.
      const yard = ctx.createConvolver(), tail = ctx.createBuffer(2, ctx.sampleRate * 0.5, ctx.sampleRate); yard.normalize = false;
      for (let c = 0; c < 2; c++) { const e = tail.getChannelData(c), k = 1 - Math.exp(-2 * Math.PI * 2600 / ctx.sampleRate); let low = 0, sum = 0; for (let i = Math.floor(ctx.sampleRate * 0.012); i < e.length; i++) { low += (Math.random() * 2 - 1 - low) * k; e[i] = low * Math.exp(-i / ctx.sampleRate / 0.085); sum += e[i] * e[i]; } for (let i = 0; i < e.length; i++) e[i] /= Math.sqrt(sum); }
      yard.buffer = tail; musicBus.connect(yard); yard.connect(gain(0.16, master));
      for (const id in SONG.pan) { const p = ctx.createStereoPanner(), g = gain(SONG_LOUD, p); p.pan.value = SONG.pan[id]; p.connect(musicBus); seats[id] = g; }
      for (let i = 0; i < 6; i++) {
        const a = ctx.createOscillator(), b = ctx.createOscillator(), bg = gain(0, ctx.destination), g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner();
        bg.disconnect(); a.connect(f); b.connect(bg); bg.connect(f); f.connect(g); g.connect(p); p.connect(soundBus);
        g.gain.value = 0; f.type = "lowpass"; a.start(); b.start();
        plucks.push({ a, b, bg, g, f, p });
      }
      for (let i = 0; i < 2; i++) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(0, soundBus);
        s.buffer = noise; s.loop = true; s.connect(f); f.connect(g); f.type = "bandpass"; s.start(0, i * 0.2);
        hits.push({ f, g });
      }
      market = gain(0, ambientBus); scape = SK.soundscape.create(ctx, market, SK.math.PHONE ? { channels: 8, hrtf: false } : {}); mine = SK.soundscape.hands(ctx, soundBus, scape); train = SK.trainSound.create(scape); scenes = SK.sceneSound.create(ctx, soundBus, scape); SK.sceneSound.beat = scenes.beat; mouth = SK.robotVoice.create(ctx, soundBus);
      // Real ones (recordings.js): the motor in his wheels; in the dream, rain on the lid, water in the box and the road under it.
      motor = scape.tape("motor", soundBus); rain = scape.tape("rain", soundBus); water = scape.tape("lapping", soundBus); road = scape.tape("ride", soundBus);
      // Somebody humming on the other side of the lid.
      const voice = ctx.createOscillator(), nose = ctx.createBiquadFilter(), shake = ctx.createOscillator();
      hum = { osc: voice, g: gain(0, soundBus) };
      voice.type = "triangle"; voice.frequency.value = 196; nose.type = "lowpass"; nose.frequency.value = 520; shake.frequency.value = 5.1; shake.connect(gain(2.2, voice.frequency));
      voice.connect(nose); nose.connect(hum.g); hum.g.connect(room); voice.start(); shake.start();
      when = ctx.currentTime + 0.4; tune();
      return ctx;
    };
    const pluck = (t, freq, { gain = 0.2, long = 0.5, wave = "sine", mix = 0.3, ratio = 3, detune = 0, bright = 4000, pan = 0, bend = 0 } = {}) => {
      const v = plucks[nextHit++ % 6];
      v.a.type = wave; v.a.frequency.cancelScheduledValues(t); v.a.frequency.setValueAtTime(freq * (1 + bend), t); if (bend) v.a.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
      v.b.frequency.setValueAtTime(freq * ratio + detune, t); v.p.pan.setValueAtTime(pan, t); v.f.frequency.setValueAtTime(bright, t);
      v.bg.gain.cancelScheduledValues(t); v.bg.gain.setValueAtTime(mix, t); v.bg.gain.exponentialRampToValueAtTime(0.001, t + long * 0.35);
      v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(0.0001, t); v.g.gain.linearRampToValueAtTime(gain, t + 0.005); v.g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    };
    const hit = (t, freq, gain, long, q = 1.2) => {
      const v = hits[nextHit++ % 2];
      v.f.frequency.setValueAtTime(freq, t); v.f.Q.setValueAtTime(q, t);
      v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(gain, t); v.g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    };
    // The instruments are only fetched for somebody who has the music on.
    const tune = () => { if (asked || !ctx || !(volume.music > 0)) return; asked = true; fetch("recordings/song.flac").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(b => { notes = b; when = ctx ? ctx.currentTime + 0.6 : 0; }).catch(() => { asked = false; }); };
    // One note, as a person plays it: never twice equally hard, and duller when it is soft.
    const LATE = { adjoa: 0.008, graca: 0.004, vusi: 0.003 }, wobble = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    const play = (id, what, hard, long, t) => {
      const h = Math.min(1, hard * (1 + wobble() * 0.05)), N = SONG.notes[id], takes = h > (SONG.full[id] ?? 1) && N[what + "+"] || N[what] || N[what + "+"], [at, lasts, loud] = takes[turn++ % takes.length];
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), stop = SONG.stop[id], t0 = Math.max(ctx.currentTime, t);
      n.buffer = notes; f.type = "lowpass"; f.Q.value = -3; f.frequency.value = SONG.top[id] * (0.55 + 0.55 * h); n.connect(f); f.connect(g); g.connect(seats[id]); g.gain.value = 1.414 * loud * h ** 1.3;
      if (stop) { g.gain.setValueAtTime(g.gain.value, t0 + long); g.gain.setTargetAtTime(0, t0 + long, stop / 3); }
      n.start(t0, at, stop ? Math.min(lasts, long + stop * 2) : lasts);
    };
    // The next section: for each step who plays what, and when it comes. Some beats last longer: the players broaden, or hold their breath.
    const begin = () => {
      const [name, who] = queue.shift(), slow = SONG.slow[name] || {}, by = Array.from({ length: STEPS }, () => []), at = [0];
      for (let i = 0; i < STEPS; i++) at.push(at[i] + STEP * (slow[i >> 2] || 1));
      for (const id in who) { const all = Array.from({ length: STEPS }, () => []); for (const part of who[id]) for (const n of SONG.score[part]) all[n[0]].push(n); all.forEach((list, i) => { if (list.length) by[i].push([id, list.sort((a, b) => a[1] < b[1] ? -1 : 1)]); }); }
      return { by, at };
    };
    // One player's notes on one step come together; a chord is brushed, low string first.
    const strike = (id, list, t) => { t += (LATE[id] || 0) + wobble() * 0.005; list.forEach(([s, what, hard, long], i) => play(id, what, hard, now.at[Math.min(STEPS, s + long)] - now.at[s], t + i * 0.011)); };
    const chord = (notes, gap, { at = 0, ...o } = {}) => { if (!open()) return; const t = ctx.currentTime + 0.02 + at; notes.forEach((n, i) => pluck(t + i * gap, hz(n), { gain: 0.16, long: 1.1, mix: 0.25, ratio: 3, ...o })); };
    // PoWBoT's own sounds go past the market's volume, which a talk turns down.
    let mine = null; const own = (name, loud, rate, wait, which) => mine?.once(name, loud, rate, wait, which);
    const SAYS = {
      UBUNTU: [[65, 69, 72], 0.15, { long: 1.6 }], HYPE: [[72, 77, 81, 84, 89], 0.06, { long: 0.5, wave: "square", bright: 3600, gain: 0.07 }], LEDGER: [[84, 84, 77], 0.12, { long: 0.3, mix: 0.4 }], HAGGLE: [[72, 67, 74, 69], 0.12, { long: 0.6 }],
      FUD: [[66, 65, 60, 59], 0.1, { long: 0.9, wave: "triangle", bright: 900 }], LOCK: [[53, 53, 60], 0.13, { long: 0.35, wave: "triangle", bright: 1500 }], STATIC: [[89, 78, 83], 0.21, { long: 1.8, ratio: 2.01, gain: 0.08 }]
    };
    // What a thing sounds like when it lands in his hands, and what a page or a bag does.
    const THINGS = { screw: "small-metal", wallet: "coins", greens: "soft", pie: "soft", bowl: "pan", cloth: "cloth", satchel: "bag-open", washer: "small-metal", coffee: "soft" };
    const PAGES = { notebook: ["book-open", "book-close"], bag: ["bag-open", "bag-close"], script: ["page", "page"] };
    const CUES = {
      note: () => chord([77, 81, 84], 0.09),
      trustUp: () => chord([72, 77], 0.08, { long: 0.5 }),
      trustDown: () => chord([65, 61], 0.12, { long: 0.5, wave: "triangle" }),
      bad: () => { chord([54, 53, 48], 0.07, { wave: "sawtooth", bright: 700, long: 0.35, gain: 0.12 }); },
      cleared: () => chord([65, 72, 77, 81], 0.08),
      sticker: () => chord([65, 69, 72, 77, 81, 84], 0.11, { long: 1.8 }),
      // On the beats of the screen in style.css ("Something changes hands"): who, the thing lands, its name, the words, the button.
      item: id => { if (!open()) return; const t = ctx.currentTime; hit(t, 1700, 0.06, 0.05, 0.6); hit(t + 0.22, 150, 0.55, 0.26, 0.8); chord([53, 60, 65], 0, { at: 0.2, long: 0.6, wave: "triangle" }); chord([72, 77, 84], 0.14, { at: 0.38, long: 1.5 }); if (THINGS[id]) own(THINGS[id], 0.9, 1, 0.24); },
      handover: id => { if (THINGS[id]) own(THINGS[id], 0.6); chord([77, 72, 69, 65], 0.2, { at: 0.04, long: 1.7, gain: 0.12, mix: 0.16 }); },
// On the beats of ".nv" in style.css: the song dips and there is a hush, the eyes open, then the voice in its own few notes.
      voice: who => { if (!open()) return; const [notes, gap, how] = SAYS[who]; hushed = ctx.currentTime + 1.8; chord([41, 48], 0.02, { long: 1.9, wave: "triangle", bright: 500, gain: 0.14 }); chord([79, 84], 0.09, { at: 0.5, long: 0.7, gain: 0.05 }); chord(notes, gap, { at: 0.74, gain: 0.12, ...how }); },
      zap: () => { if (!open()) return; const t = ctx.currentTime; pluck(t, 1500, { gain: 0.12, long: 0.3, wave: "square", bright: 5000, bend: 1.2 }); hit(t, 5200, 0.12, 0.14, 0.7); chord([84, 89], 0.1); },
      tap: () => { if (!open()) return; hit(ctx.currentTime, 2300, 0.05, 0.03, 2); },
      click: () => { if (!open()) return; const t = ctx.currentTime; hit(t, 3200, 0.16, 0.02, 3); hit(t + 0.03, 1100, 0.12, 0.05, 2); }, // a big switch: over, and home
      page: () => { if (!open()) return; hit(ctx.currentTime, 1700, 0.09, 0.12, 0.5); },
      refuse: () => chord([60, 60], 0.12, { long: 0.18, wave: "triangle" })
    };
    // Boards that give.
    let creakAt = 0; const box = { wet: 0, ride: 0 }, creak = ride => { const t = ctx.currentTime; if (t < creakAt) return; creakAt = t + 1.2 + Math.random() * 1.8; own("creak", CREAK * ride * (0.6 + Math.random() * 0.4), 0.8 + Math.random() * 0.15); };
    // An old tune, taken slowly. It climbs, gets to a difficult part, and stops there. [half steps from G, beats]
    const TUNE = [[0, 1], [3, 1], [5, 2], [3, 1], [5, 1], [7, 2], [5, 1], [7, 1], [10, 2], [12, 1], [10, 1], [14, 0.6]], BEAT = 0.62;
    const sing = t => {
      let at = t;
      for (const [n, long] of TUNE) {
        hum.osc.frequency.setTargetAtTime(196 * 2 ** (n / 12), at, 0.045);
        hum.g.gain.setTargetAtTime(0.16, at, 0.07); hum.g.gain.setTargetAtTime(0.05, at + long * BEAT * 0.82, 0.06);
        at += long * BEAT;
      }
      hum.g.gain.setTargetAtTime(0, at - 0.1, 0.05);
      return at + 2.6;
    };
    const again = () => { fresh = true; if (ctx && !now) when = Math.min(when, ctx.currentTime + 2.5); };
    return {
      // null when awake; otherwise what can be heard from inside the crate: "rain", "days", "scrape", "hum".
      setDream(name) {
        dream = name;
        if (!ctx) return;
        const t = ctx.currentTime;
        // Three pulls at the lid, the last one long: the moments are those of the picture (js/dream.js).
        if (name === "scrape") [[0.35, 0.8], [1.25, 0.9], [2.25, 1]].forEach(([at, g], i) => own("pry", PRY * g, 1, at, i));
        if (name !== "hum") { hum.g.gain.cancelScheduledValues(t); hum.osc.frequency.cancelScheduledValues(t); hum.g.gain.setTargetAtTime(0, t, 0.08); humAt = 0; }
      },
      // Inside the box: how much water there is to hear, and how much road, 0 to 1 each.
      dreamt(wet, ride) {
        box.wet = wet; box.ride = ride; if (ctx && ride > 0.3) creak(ride);
      },
      open: () => { if (open() && ctx.state === "suspended") ctx.resume(); },
      cue: (name, who) => { if (ctx) CUES[name]?.(who); },
      // Something heard at its place in the market (name, loudness, x, z), a foot that comes down, his landing, a book or bag that opens or shuts.
      once: (...v) => { if (ctx) scape.once(...v); },
      steps(list) { if (ctx) for (let i = 0; i < list.length; i += 2) scape.once("step", 1, list[i], list[i + 1], 2, 10, 0.85 + Math.random() * 0.25); list.length = 0; },
      land() { if (ctx) own("land", 1.2, 0.95 + Math.random() * 0.1); },
      // A puddle: near one its sound is fetched, so that the first splash is in time.
      puddle: { near() { if (ctx) scenes.ready(); }, splash(loud, rate) { if (ctx && ctx.state === "running") scenes.beat("splash", loud, rate); } },
      page(kind, open) { if (ctx && PAGES[kind]) own(PAGES[kind][open ? 0 : 1], 1.4); },
      flip() { if (ctx) own("page", 1.4); },
      // PoWBoT says something (robot-voice.js). Returns how many seconds it takes; `quick` when the other one replies at once.
      say(text, quick) { const notes = SK.robotVoice.vary(SK.robotVoice.plan(text, quick)); if (ctx && ctx.state === "running") mouth.say(notes); return SK.robotVoice.lasts(notes); },
      quiet() { mouth?.hush(0.15); },
      // A syllable of speech: a soft reed near the speaker's own pitch.
      blip(who, letter, loud = 1) {
        if (!ctx) return;
        const base = VOICE[who] || 0, t = ctx.currentTime;
        if (!base) { pluck(t, 520 + (letter % 5) * 40, { gain: 0.022, long: 0.06 }); return; }
        pluck(t, base * (0.92 + (letter % 7) * 0.035), { gain: 0.1 * loud, long: 0.095, wave: "triangle", mix: 0.5, ratio: 2 + (letter % 3), bright: 700 + (letter % 5) * 260 });
      },
      // A new player in the band is always heard: the song starts up again with it, the next time the tune stops if it is playing (every four bars).
      layer(id, active) {
        if (!PLAYERS.includes(id) || active === band.has(id)) return;
        active ? band.add(id) : band.delete(id); joined = joined.filter(w => w !== id); if (active) { joined.push(id); again(); }
      },
      // The story is over, or is not: from here the tune goes on where it always stopped, and that is what is heard first.
      finish(v) { if (v === done) return; done = closing = v; if (v) again(); },
      // A line of the story: what is heard while it is told (scene-sound.js).
      scene(who, text) { if (ctx && ctx.state === "running") scenes.line(who, text); },
      // A talk may lead into the dream: its sounds are fetched when one begins.
      setTalking(v) { talking = v ? 1 : 0; if (v && ctx) for (const s of [rain, water, road]) s.ready(); if (ctx) v ? scenes.ready() : scenes.stop(); },
      setVolume(kind, v) {
        const off = !(volume.music > 0); volume[kind] = v;
        if (!ctx) return;
        if (off && volume.music > 0) { tune(); if (!now) when = Math.min(when, ctx.currentTime + 0.3); } // the music goes on: it doesn't start with a rest
        const t = ctx.currentTime;
        master.gain.setTargetAtTime(volume.on ? 1 : 0, t, 0.05); musicBus.gain.setTargetAtTime(volume.music, t, 0.05);
        soundBus.gain.setTargetAtTime(volume.sound, t, 0.05); ambientBus.gain.setTargetAtTime(volume.sound * MARKET, t, 0.05);
      },
      // speed 0..1 of the wheels, day 0..1 (first light to night), crowd 0..1, and where the ears are: x, z, height over the ground, and yaw, 0 looking south
      update(dt, speed, day, crowd, x, z, height, yaw) {
        if (!ctx || ctx.state !== "running") return;
        const t = ctx.currentTime;
        motor.play(speed * MOTOR, 0.08, 0.95 + speed * 0.25);
        rain.play(dream === "rain" ? RAIN : 0, dream === "rain" ? 0.3 : 1.1); water.play(box.wet * WATER, 0.25); road.play(box.ride * ROAD, 0.25);
        // Behind a talk the market goes down by about 9 dB, and afterwards it takes four seconds to come back, as it does after a clip or the dream: all at once it was a blow, on small speakers above all.
        const quiet = talking || dream || !crowd; low = quiet ? dream || !crowd ? 1 : Math.min(1, low + dt / 1.2) : Math.max(0, low - dt / BACK); const soft = SK.math.smooth(0, 1, low);
        market.gain.setTargetAtTime(dream ? 0 : crowd * (1 - 0.3 * soft), t, 0.4);
        const late = day > 1 ? SK.math.smooth(1.74, 1.95, day) : 0; // a visitor's day goes on past night to the next dawn
        around.night = SK.math.smooth(0.85, 1, day) * (1 - late); around.dawn = day > 1 ? late : 1 - SK.math.smooth(0.12, 0.3, day); around.prayer = PRAYER.some(p => Math.abs(day - p) < 0.05) ? 1 : 0; around.hush = soft; // the people in it go down by half, the work by a third (js/soundscape.js)
        around.height = height;
        train.update(SK.train.now, SK.train.gate, x, z); scenes.update();
        scape.update(dt, x, z, yaw, around);
        musicBus.gain.setTargetAtTime(dream ? 0 : volume.music * (t < hushed ? 0.05 : 1 - 0.55 * soft), t, dream || t < hushed ? 0.15 : 0.9);
        if (dream === "hum" && t > humAt) humAt = sing(t + (humAt ? 0 : 0.9));
        if (!notes) return;
        if (dream) { now = null; fresh = true; when = t + 0.6; return; } // it waits for the dream to end, and then begins
        if (when < t - 1) when = t + 0.1; // back from a hidden tab: pick the song up from now
        while (when < t + AHEAD) {
          if (!now) { if (fresh || !queue.length) { queue = closing ? ending() : rounds(band, done, joined.length === 1 ? joined[0] : null); joined = []; closing = false; } fresh = false; now = begin(); step = 0; }
          if (volume.music > 0) for (const [id, list] of now.by[step]) strike(id, list, when);
          when += now.at[step + 1] - now.at[step]; step++;
          if (step === STEPS || fresh && step === STEPS / 2) { now = null; if (!fresh && !queue.length) when += REST; }
        }
      },
      pause(hidden) { if (ctx) hidden ? ctx.suspend() : ctx.resume(); },
      dispose() { dead = true; ctx?.close(); ctx = null; }
    };
  };
  SK.audio = { create, rounds, ending };
})();
