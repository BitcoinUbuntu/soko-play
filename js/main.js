// SOKO itself: the frame loop, PoWBoT's wheels and the camera, who can be talked to from where, the day that moves on
// with every stall that takes bitcoin, and the save. `?debug=1` puts the handles on window.__soko for the checks in tools/.
// "Just look around" on the title is for a visitor who is not PoWBoT (`visiting`): through their own eyes, with the same purse and the same save.
// `?look=1` skips the story to fly about and look: nothing is saved, and a saved story is left alone.
(() => {
  "use strict";
  const SK = window.SK;
  const { clamp, lerp, damp, smooth, turn, vec, node, add } = SK.math;
  const SAVE_KEY = "soko.save.1";
  const TOP = 5.4, RUN = 2.1, GATHER = 9.5, HALT = 11, REACH = 3.0, FOV = 0.82, EYE_LOW = 0.35;
  // Where the sun stands with 0 to 7 stalls taking bitcoin.
  const DAYS = [0.03, 0.16, 0.30, 0.46, 0.62, 0.76, 0.88, 1], HOURS = ["first light", "early morning", "mid-morning", "midday", "afternoon", "late afternoon", "sunset", "night"];
  const NAMES = { ziada: "Ziada", chiso: "Chisomo", kito: "Mzee Kito", njeri: "Njeri", vusi: "Vusi", adjoa: "Adjoa", sunday: "Sunday", graca: "Graça", mulenga: "Mulenga", speciose: "Spéciose", professor: "the man in the yellow suit" };
  const LANDS = { njeri: "Kenya", vusi: "South Africa", adjoa: "Ghana", sunday: "Nigeria", graca: "Mozambique", mulenga: "Zambia", speciose: "Burundi" };
  const query = new URLSearchParams(location.search), DEBUG = query.get("debug") === "1", LOOK = query.get("look") === "1";

  const canvas = document.getElementById("view"), ui0 = document.getElementById("ui");
  const ink = SK.ink.create(canvas);
  if (!ink) {
    // Browsers switch 3D off for a page after a crash, and only a full restart brings it back.
    const box = document.createElement("div"), h = document.createElement("h1"), p = document.createElement("p"), b = document.createElement("button");
    box.className = "no3d"; h.textContent = "The market can’t be drawn"; b.className = "btn"; b.textContent = "Try again"; b.addEventListener("click", () => location.reload());
    p.textContent = "Your browser has 3D graphics switched off just now. Quit the browser completely, every window, and open it again. If that doesn’t help, turn on “graphics acceleration” in its settings. Your progress is saved.";
    box.append(h, p, b); document.body.append(box);
    return;
  }
  SK.videos.refresh(); // the newest clips, and the numbers below the televisions
  const env = SK.ink.createEnv(), root = node();
  const world = SK.world.create(), people = SK.people.create({ world, crowd: SK.math.PHONE ? 60 : undefined }), audio = SK.audio.create();
  add(root, world.root, people.root);
  const cover = SK.cover.create(world.root, world.groundAt);
  const { bot, cast } = people;

  const read = () => { try { const t = localStorage.getItem(SAVE_KEY); return t && SK.story.readSave(t); } catch { return null; } };
  const write = () => { if (LOOK || !playing) return; /* the title has an empty story of its own */ try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.save())); } catch { /* Private windows play without a save. */ } };
  let state = SK.story.create(), playing = false, over = null;

  const way = { x: 0, v: 0, stuck: 0 };   // his speed as a weight on a spring, and how much something is in the way
  const me = { x: world.spawn.x, z: world.spawn.z, y: 0, yaw: world.spawn.yaw, speed: 0 };
  const dust = SK.dust.create(world.sandColour), ground = {}, puddles = SK.puddles.create(root, world.puddles, audio.puddle), touch = new Float32Array(6);
  // What he is told about the empty bottles. Where they go is for him to find out (Glenn).
  const told = (what, n) => {
    const B = SK.bottles, s = n === 1 ? "" : "s";
    if (what === "took") { if (!state.has("bottles.told")) { state.setFlag("bottles.told"); ui.toast("bottle", "An empty bottle", "Still good glass. You keep it."); } else ui.toast("bottle", `${n} bottle${s}`, n >= B.MOST ? "You can’t carry more." : ""); }
    else if (what === "paid") { audio.cue("trustUp"); ui.toast("bottle", `+${n * B.PAYS} Ooga bucks`, `Juma paid you for ${n} bottle${s}.`); }
  };
  const bottles = SK.bottles.create({ root, world, bot, me, story: () => state, audio, told }), boards = SK.boards.create({ root });
  const visit = SK.visit.create({ root }), HIGH = bot.headY; let leaving = 0; // how long it still takes until the picture is dark and PoWBoT wakes up
  const cam = { position: vec(), target: vec(), fov: FOV, near: 0.12, far: 420, fade: 0 };
  const orbit = { yaw: world.spawn.yaw + Math.PI, pitch: 0.24, dist: 4.9 };
  const eye = vec(), look = vec(), wantEye = vec(), wantLook = vec(), spot = vec(), held = new Set();
  let talkTo = null, mood = 0, near = null, day = DAYS[0], hour = -1, fade = 1, place = "", video = false, moving = 0, last = 0, elapsed = 0, cut = true;

  // ---- The gathering: for the finale the whole cast stands at the stage, and the picture cuts to whoever is speaking ----
  // One row on an arc, every other one a step back, facing the boards: every face has the lit market behind it, and nobody stands
  // in front of whoever speaks. Mzee Kito and Chisomo sit further forward already (js/evening.js).
  const ROW = ["mulenga", "graca", "njeri", "adjoa", "ziada", "speciose", "sunday", "vusi"], STAGE = { x: 0, z: -36 };
  const homes = new Map();
  let subject = null;
  const gather = on => {
    if (on === homes.size > 0) return;
    people.setBusy(on ? 0.4 : 1);
    if (!on) {
      for (const [id, h] of homes) { const n = cast[id].node; n.position.x = h.x; n.position.y = h.y; n.position.z = h.z; n.rotation.y = h.yaw; }
      homes.clear(); stage.gathered(false);
      return;
    }
    ROW.forEach((id, i) => {
      const n = cast[id].node, a = (i / (ROW.length - 1) - 0.5) * 1.08, r = i % 2 ? 8.5 : 8.1;
      homes.set(id, { x: n.position.x, y: n.position.y, z: n.position.z, yaw: n.rotation.y });
      n.position.x = STAGE.x + Math.sin(a) * r; n.position.z = STAGE.z + Math.cos(a) * r; n.position.y = world.groundAt(n.position.x, n.position.z);
      n.rotation.y = a + Math.PI;
    });
    me.x = stage.YOU[0]; me.z = stage.YOU[1]; me.yaw = stage.YOU[2]; // out of every speaker's picture
    stage.gathered(true);
  };

  // ---- The story moves the world ----
  const little = SK.marketActs.create({ world, people, stage: () => stage });
  let stage = null; stage = SK.evening.direct({ world, people, where: () => [me.x, me.z, me.yaw], you(x, z, yaw) { me.x = x; me.z = z; me.yaw = yaw; me.y = world.groundAt(x, z); }, click() { audio.cue("click"); } });
  // The day after the bad ending, until "by evening": it is light, the van and the crowd are gone, and everybody is at their own stall.
  let dusk = false, newday = false, sight = null; // newday: the morning after, when the evening ended well
  const morning = () => state.has("fin.dawn") && !state.has("story.done") && !dusk;
  const knows = () => stage.know(state.has("story.done"), state.has("end.secret"), state.has("fin.lied"));
  const settle = instant => {
    const n = state.count;
    for (const id of SK.story.TRADERS) { const lit = state.has("onboard." + id); world.setTaking(id, lit, instant); audio.layer(id, lit); }
    audio.finish(state.has("story.done"));
    if (instant) day = DAYS[n];
    const finale = n === SK.story.TRADERS.length && !state.has("story.done") && !state.visiting; // the last evening waits for PoWBoT
    // By the morning after the bad ending he has driven off, and left his orange robot standing.
    const evening = finale && !newday && !state.has("fin.dawn");
    const stands = evening ? "evening" : state.has("fin.dawn") ? "left" : state.has("story.done") || newday ? "names" : ""; // what is left of it the day after
    if (instant) { stage.set(stands); if (morning()) day = DAYS[1]; } else stage.want(stands);
    knows();
    stage.line(evening && (LOOK || state.has("seen.professor.offer")));
    cast.professor.node.visible = evening && (stage.on || cast.professor.node.visible);
    cast.professor.wear(finale && state.has("seen.professor.speech"));
    if (cast.other) cast.other.node.visible = finale && (stage.on || cast.other.node.visible) || state.has("end.secret");
    little.parks(state.has("story.done") && !state.has("end.secret")); // the police left it behind, and Mulenga is making a radio out of it
    world.setGoodwill(n >= 5); // word gets round: somebody has a new coin to sell
    ui.stickers(n);
  };
  const onStory = (type, id, n) => {
    if (type === "onboard") { settle(false); audio.cue("sticker"); }
    else if (type === "flag" && id === "fin.dawn") { dusk = false; settle(false); stage.set("left"); gather(false); people.setBusy(0.3); // few are up so early
      for (const c in cast) cast[c].attend?.(false); day = DAYS[1]; cut = true; }
    else if (type === "note") audio.cue("note");
    else if (type === "trust") audio.cue(n > 0 ? "trustUp" : "trustDown");
    else if (type === "bad") audio.cue("bad");
    else if (type === "cleared") audio.cue("cleared");
    else if (type === "sats" && n < 0) audio.cue("zap");
    if (type !== "flag") write();
  };
  let speaking = 0, letters = 0; const from = { x: 0, z: 0, yaw: 0 }, HER_SIDE = Math.atan2(-13 + 10.9, 33 - 33.9);
  const hooks = {
    onDream: name => audio.setDream(name),
    onVoice: who => audio.cue("voice", who),
    onItem: (id, given) => audio.cue(given ? "item" : "handover", id),
    onPage: (kind, open) => open === null ? audio.flip() : audio.page(kind, open),
    onLine(who, text, how, quick) {
      if (state.visiting) { // nobody of the story is about, and the visitor's own voice is not ours to make
        audio.scene(who, text); for (const id in cast) cast[id].setTalking(id === who); if (cast[who] && how) cast[who].setMood(how); if (cast[who]?.gesture && text.length > 60) cast[who].gesture("talk");
        speaking = who; letters = who === "you" || who === "*" ? 0 : Math.min(26, Math.ceil(text.length / 5)); return false;
      }
      audio.scene(who, text);
      for (const id in cast) cast[id].setTalking(id === who);
      if (cast[who] && how) cast[who].setMood(how);
      if (cast[who]?.gesture && text.length > 60) cast[who].gesture("talk");
      if (who === "you") bot.nod();
      bot.setTalking(who === "you");
      if (who === talkTo) bot.feel(how === "laugh" ? "Laugh" : how === "angry" ? "Surprised" : "Smile");
      // Named by Graça, he takes his black hat out of the bag and puts it on, and all eyes are on him.
      if (who === "*" && talkTo === "professor" && /\bputs the hat on\b/.test(text)) { cast.professor.wear(true, true); subject = "professor"; cut = true; people.holdStill(cast.professor.node.position); }
      const counts = talkTo === "professor" && (who === "LEDGER" && /^Forty-three hands/.test(text) || who === "STATIC" && /^The goat has one bad ear/.test(text)); // a voice in his head, but the picture shows what it counts
      if (who === "*" && !newday && talkTo === "professor" && /^It is the next morning, at Ziada's bench/.test(text)) {
        newday = true; gather(false); settle(false); stage.set("names"); stage.morn.begins(); people.setBusy(0.45); day = DAYS[1]; cut = true; for (const id in cast) cast[id].attend?.(id === "ziada");
        Object.assign(from, came); came.x = -10.9; came.z = 33.9; came.yaw = HER_SIDE; // from now on this is where he came from, unless the talk is left halfway
      }
      if (newday && who !== "*") stage.morn.speaks();
      if (who === "*" || cast[who] || counts) {
        let s = (who === "*" || counts) && talkTo === "professor" ? stage.tell(text) || (/^The Professor's orange robot stands at Mulenga's stall now/.test(text) ? little.bench() : null) : null; if (talkTo !== "professor") { if (who === "*") s = little.tell(talkTo, text); else s = little.speaks(who, text); }
        if (typeof s === "string") { if (subject !== s) { subject = s; cut = true; people.holdStill(cast[s].node.position); } s = null; }
        if (newday && s && s !== sight) { [me.x, me.z, me.yaw] = s.bot || stage.morn.BOT; me.y = world.groundAt(me.x, me.z); mark.on = base.on = false; subject = "professor"; }
        if (s !== sight) { sight = s; cut = true; people.holdStill(s ? s.at && { x: s.at[0], z: s.at[1] } : !subject || poster() && subject === talkTo ? null : cast[subject].node.position); }
        if (who === "*" && morning() && /^By evening/.test(text)) { dusk = true; day = DAYS[6]; people.setBusy(1); cut = true; }
      }
      if ((morning() || newday) && talkTo === "professor" && cast[who] && subject !== who) { subject = who; cut = true; sitBy(who); people.holdStill(cast[who].node.position); }
      if (cast[who]?.node.visible && (homes.size || who === talkTo) && subject !== who) { subject = who; cut = homes.size > 0; people.holdStill(cast[who].node.position); }
      if (homes.size) stage.speaks(sight ? null : subject);
      speaking = who; letters = who === "you" ? 0 : Math.min(26, Math.ceil(text.length / 5)); mood = 0;
      // He has a voice of his own; whoever replies lets him finish.
      if (who === "you") sayTill = elapsed + audio.say(text, quick); else if (sayTill) blipAt = Math.max(blipAt, Math.min(sayTill, elapsed + 0.6));
      return !!sight;
    },
    onTalk(who) {
      if (talkTo && !who) for (const id in cast) { cast[id].setTalking(false); cast[id].lookAt(null); cast[id].setMood("neutral"); }
      if (!who) { bot.setTalking(false); bot.feel(null); people.holdStill(null); if (newday && !state.has("story.done")) Object.assign(came, from); if (mark.on || newday) { me.x = came.x; me.z = came.z; me.yaw = came.yaw; } mark.on = base.on = false; }
      if (who === "professor" && !state.visiting && !stage.on && stage.asked) { stage.set("evening"); settle(false); cut = true; }
      if (!who && stage.over()) cut = true;
      if (!who) knows(); // whoever ran away does not come back when it is over
      if (little.over()) cut = true; if (newday) { stage.morn.ends(); people.setBusy(1); if (!state.has("story.done")) { newday = false; day = DAYS[state.count]; stage.set("evening"); settle(false); cut = true; } }
      gather(who === "professor" && cast.professor.node.visible);
      for (const id in cast) cast[id].attend?.(!!who && (id === who || homes.size > 0));
      talkTo = subject = who; sight = null; letters = 0; sayTill = 0; if (!who) audio.quiet();
      if (who) { settleIn(who); if (!poster()) people.holdStill(cast[who].node.position); }
      audio.setTalking(!!who);
      if (!who) { orbit.yaw = turn(me.yaw + Math.PI); orbit.pitch = 0.22; settle(false); write(); }
    },
    onCam: kind => { shot = kind; },
    onVideo: on => { video = on; audio.setVolume("music", on ? 0 : ui.prefs.music); },
    setVolume: (kind, v) => audio.setVolume(kind, v),
    onReset() { playing = false; if (!LOOK) games.forget(); /* or it is written once more as the page goes */ if (!LOOK) try { localStorage.removeItem(SAVE_KEY); } catch { /* Nothing was kept. */ } location.reload(); },
    onMenu() { if (LOOK) { query.delete("look"); location.search = query; } else toTitle(); },
    onMotion: calm => { env.wind = calm ? 0.25 : 1; }
  };
  let shot = "close", sayTill = 0;
  const ui = SK.ui.create({ root: ui0, state, hooks });
  // The dream before he wakes, drawn like everything else (js/dream.js).
  const dream = query.get("dream") === "film" ? null : SK.dream.create({ root, env, world, people, hear: (water, ride) => audio.dreamt(water, ride) });
  if (dream) ui.mind.stage = dream;
  // The games at the tables (js/games-table.js).
  const games = SK.gameTable.create({ root, ui, bot: people.bot, hear: name => audio.cue(name), still: p => people.holdStill(p, 0.9), story: () => state });
  ui0.append(games.box);
  const listen = () => state.on(onStory);
  listen();

  // ---- Who is near ----
  const frontOf = id => { const s = world.stalls[id]; return s ? s.front : null; };
  const placeOf = id => cast[id].node.position;
  const approach = (id, instant) => {
    const f = frontOf(id), p = placeOf(id);
    if (f && instant) { me.x = f.x; me.z = f.z; }
    me.yaw = Math.atan2(p.x - me.x, p.z - me.z); me.speed = way.x = way.v = 0;
  };
  // Off the bench and facing the market, with the whole of it ahead.
  const setOut = () => {
    const s = world.stalls.ziada, yaw = s ? s.yaw : 0;
    world.resolve(me.x + Math.sin(yaw) * 4, me.z + Math.cos(yaw) * 4, 0.42, spot);
    me.x = spot.x; me.z = spot.z; me.yaw = Math.atan2(4 - me.x, 8 - me.z); orbit.yaw = turn(me.yaw + Math.PI); orbit.pitch = 0.2; cut = true;
    ui.toast("open", "The market is open", "");
  };
  const talk = async id => {
    const first = state.begin(id);
    if (!first) return;
    ui.prompt(null);
    shot = "close"; cut = false;
    approach(id);
    said.id = id;
    const woken = state.has("story.awake");
    await ui.talk(id, first);
    near = null;
    if (state.visiting && state.take("visit.wake")) { leaving = 1.3; held.clear(); ui.prompt(null); return; }
    if (!woken && playing && state.has("story.awake")) { ui.played(); setOut(); }
    said.x = me.x; said.z = me.z;
  };
    const actions = [];
  for (const id in NAMES) if (cast[id]) actions.push({ kind: "talk", id, text: "Talk to " + NAMES[id] });
  for (const id in LANDS) actions.push({ kind: "video", id, text: `Watch the ${LANDS[id]} screen` });
  actions.push({ kind: "video", id: "all", text: "Watch the night cinema" });
  if (world.stalls.ziada?.screen) actions.push({ kind: "video", id: "latest", text: "Watch the latest from every country" });
  for (const id of games.list) actions.push({ kind: "game", id, text: "Play " + games.names[id] });
  actions.push({ kind: "bottle", id: "bottle", text: "Pick up the bottle" }, { kind: "hub", id: "hub", text: "" });
  const act = a => {
    if (a.kind === "talk") talk(a.id);
    else if (a.kind === "game") { me.yaw = Math.atan2(games.middle(a.id)[0] - me.x, games.middle(a.id)[1] - me.z); me.speed = way.x = way.v = 0; held.clear(); near = null; games.open(a.id); }
    else if (a.kind === "bottle") { if (bottles.full) ui.toast("bottle", "You can’t carry more bottles", `${SK.bottles.MOST} is all that fits.`); else if (bottles.take(bottles.near())) { me.speed = way.x = way.v = 0; near = null; ui.prompt(null); } }
    else if (a.kind === "hub") { if (bottles.give()) { me.speed = way.x = way.v = 0; near = null; ui.prompt(null); } else ui.toast("bottle", "Juma", `Bring me the empty bottles you find. I pay ${SK.bottles.PAYS} Ooga bucks for each one.`); }
    else if (a.kind === "video") { audio.cue("page"); ui.videos(a.id === "latest" ? "all" : a.id); }
  };
  // Whoever has just been spoken to is not offered again until PoWBoT has moved off a little.
  const said = { id: null, x: 0, z: 0 };
  const find = () => {
    if (said.id && Math.hypot(me.x - said.x, me.z - said.z) > 1.2) said.id = null;
    let best = null, bestD = 1e9; if (bottles.busy || leaving) return best;
    for (const a of actions) {
      if (a.kind === "talk" && a.id === said.id) continue;
      let x, z, r = REACH, bias = 0;
      if (a.kind === "talk") {
        if (a.id === "professor" && !cast.professor.node.visible) { x = 0; z = -31; a.text = "Look at the poster"; }
        else { const f = frontOf(a.id), p = placeOf(a.id); a.text = "Talk to " + NAMES[a.id]; x = f ? f.x : p.x; z = f ? f.z : p.z; r = f ? 2.4 : 2.6; }
      }
      else if (a.kind === "bottle") { const i = bottles.near(); if (i < 0) continue; [x, z] = SK.bottles.SPOTS[i]; r = SK.bottles.NEAR; bias = 0.2; }
      else if (a.kind === "hub") { [x, z] = bottles.counter; r = 1.7; const n = state.bottles.n; a.text = n ? `Hand in ${n === 1 ? "the bottle" : n + " bottles"}` : "Ask Juma about bottles"; }
      else if (a.kind === "game") { const s = games.seat(a.id); x = s[0]; z = s[2]; r = 1.5; }
      else if (a.id === "all") { x = 12; z = -32; r = 3.4; bias = 0.5; }
      else {
        // A screen is switched on from in front of it: on the picture's side, and within its width.
        const s = world.stalls[a.id === "latest" ? "ziada" : a.id].screen, sin = Math.sin(s.yaw), cos = Math.cos(s.yaw), dx = me.x - s.x, dz = me.z - s.z;
        if (dx * sin + dz * cos < 0.3 || Math.abs(dx * cos - dz * sin) > s.w / 2 + 0.1) continue;
        x = s.x; z = s.z; r = 3; bias = 0.9;
      }
      const d = Math.hypot(me.x - x, me.z - z);
      if (d < r && d + bias < bestD) { best = a; bestD = d + bias; }
    }
    return best;
  };

  // ---- Input ----
  // Not straight after a talk or a menu: whoever taps through the last line would send him up.
  let spoke = -9; const hop = () => { if (!state.visiting && elapsed - spoke > 0.45) bot.hop(); };
  const KEYS = { KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast" };
  const TURNS = { ArrowLeft: "turnLeft", ArrowRight: "turnRight" }; // through a visitor's eyes the arrows turn the head, or nobody without a mouse could look round
  addEventListener("keydown", e => {
    audio.open();
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || ui.busy || !playing) return;
    // Space goes on with a talk (ui.js), and anywhere else he hops. A button somebody has tabbed to still gets its press.
    if (e.code === "Space" && !fly.on && !e.defaultPrevented && !document.activeElement?.matches("button:focus-visible, a:focus-visible, input")) { hop(); e.preventDefault(); return; }
    const k = state.visiting && TURNS[e.code] || KEYS[e.code];
    if (!k) return;
    held.add(k); e.preventDefault();
  });
  addEventListener("keyup", e => { held.delete(KEYS[e.code]); held.delete(TURNS[e.code]); });
  addEventListener("blur", () => held.clear());
  const fingers = new Map();
  // Nearer than NEAR is his own eyes, and there he can look right up and down.
  const lowest = () => fly.on ? -1.5 : own.on ? -1.3 : -0.08, highest = () => fly.on ? 1.5 : own.on ? 1.4 : 1.15;
  const zoom = by => {
    if (state.visiting) return;
    if (own.on) { own.out = by > 1 ? own.out * by : 1; if (own.out >= 1.08) { own.on = false; orbit.dist = NEAR; } }
    else if (by < 1 && orbit.dist * by < NEAR) { orbit.dist = NEAR; own.on = true; own.out = 1; }
    else orbit.dist = clamp(orbit.dist * by, NEAR, 11);
  };
  let pinch = 0;
  // While the mouse already steers (look=1), a press has nothing to drag, and the browser refuses to hold it.
  canvas.addEventListener("pointerdown", e => { audio.open(); if (ui.busy || document.pointerLockElement) return; canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = 0; });
  canvas.addEventListener("pointermove", e => {
    const f = fingers.get(e.pointerId);
    if (!f || ui.busy) return;
    if (fingers.size === 1) { orbit.yaw = turn(orbit.yaw - (e.clientX - f.x) * 0.0052); orbit.pitch = clamp(orbit.pitch + (e.clientY - f.y) * 0.0038, lowest(), highest()); }
    f.x = e.clientX; f.y = e.clientY;
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(pinch / d); pinch = d; }
  });
  const lift = e => { fingers.delete(e.pointerId); pinch = 0; };
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(t, lift);
  canvas.addEventListener("wheel", e => { e.preventDefault(); if (ui.busy) return; if (fly.on) fly.pace = clamp(fly.pace * Math.exp(-e.deltaY * 0.001), 0.8, 25); else zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });
  addEventListener("pointerdown", () => audio.open());
  document.addEventListener("visibilitychange", () => { audio.pause(document.hidden); held.clear(); last = 0; if (document.hidden && playing) write(); });
  const pad = { x: 0, y: 0, lx: 0, ly: 0, was: 0 };
  const dead = v => Math.abs(v) < 0.18 ? 0 : v;
  const readPad = () => {
    pad.x = pad.y = pad.lx = pad.ly = 0;
    const p = navigator.getGamepads?.()[0];
    if (!p) { pad.was = 0; return; }
    pad.x = dead(p.axes[0]); pad.y = dead(p.axes[1]); pad.lx = dead(p.axes[2] || 0); pad.ly = dead(p.axes[3] || 0);
    let now = 0;
    for (let i = 0; i < 16; i++) if (p.buttons[i]?.pressed) now |= 1 << i;
    const down = now & ~pad.was;
    pad.was = now;
    if (!down) return;
    audio.open();
    // The usual places: A does it, or hops with nobody near, B goes back, Y is the inventory, X reads a talk back, View the journal, Menu the settings, and a click of the left stick hurries.
    if (ui.busy || playing) { if (down & 8) ui.press("bag"); if (down & 1 << 8) ui.press("notebook"); if (down & 4 && ui.busy) ui.press("script"); }
    if (ui.busy) { if (down & 1 << 9) ui.press("back"); if (down & 1) ui.press("act"); if (down & 2) ui.press("back"); if (down & 1 << 12) ui.press("up"); if (down & 1 << 13) ui.press("down"); if (games.on) { if (down & 1 << 14) ui.press("left"); if (down & 1 << 15) ui.press("right"); } }
    else if (playing) { if (down & 1) { if (near) act(near); else if (!fly.on) hop(); } if (down & 1 << 9) ui.settings(); }
  };

  // ---- Moving ----
  const step = dt => {
    let x = 0, y = 0;
    if (playing && !ui.busy && !bottles.busy && !leaving) {
      if (held.has("turnLeft") || held.has("turnRight")) orbit.yaw = turn(orbit.yaw + ((held.has("turnLeft") ? 1 : 0) - (held.has("turnRight") ? 1 : 0)) * 1.9 * dt);
      x = (held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0) + ui.stick.x + pad.x;
      y = (held.has("up") ? 1 : 0) - (held.has("down") ? 1 : 0) + ui.stick.y * -1 - pad.y;
      orbit.yaw = turn(orbit.yaw - pad.lx * 2.4 * dt);
      orbit.pitch = clamp(orbit.pitch + pad.ly * 1.4 * dt, lowest(), highest());
      if (fly.ex || fly.ey) { orbit.yaw = turn(orbit.yaw - fly.ex * 1.9 * dt); orbit.pitch = clamp(orbit.pitch + fly.ey * 1.2 * dt, lowest(), highest()); }
      if (fly.on) { soar(x, y, dt); x = y = 0; }
    }
    const size = Math.min(1, Math.hypot(x, y)); let aim = 0;
    if (size > 0.05) {
      // Up is away from the camera, whichever way it looks.
      const want = Math.atan2(-Math.sin(orbit.yaw) * y + Math.cos(orbit.yaw) * x, -Math.cos(orbit.yaw) * y - Math.sin(orbit.yaw) * x);
      const off = turn(want - me.yaw);
      me.yaw = turn(me.yaw + off * (own.on ? 1 : damp(9, dt)));
      aim = size * TOP * (state.visiting ? 0.8 : 1) * (held.has("fast") || pad.was & 1 << 10 ? RUN : 1) * Math.max(0.15, own.on ? 1 : Math.cos(off));
      // The view drifts round behind him only while he is steered sideways, and only gently.
      if (!fingers.size && !own.on) orbit.yaw = turn(orbit.yaw + turn(me.yaw + Math.PI - orbit.yaw) * damp(0.75 * Math.abs(x), dt));
    }
    // He has weight: he gathers way softly, having leaned into it first (people-bot.js), and the same when he stops.
    SK.arms.spring(way, aim, aim > way.x ? GATHER : HALT, 1, dt); me.speed = way.x;
    if (Math.abs(me.speed) > 0.01) {
      const px = me.x, pz = me.z;
      // In steps too short to jump a railing, however fast he goes.
      for (let n = Math.ceil(Math.abs(me.speed) * dt / 0.2), i = 0; i < n; i++) { world.resolve(me.x + Math.sin(me.yaw) * me.speed * dt / n, me.z + Math.cos(me.yaw) * me.speed * dt / n, 0.38, spot); me.x = spot.x; me.z = spot.z; }
      const gone = Math.hypot(me.x - px, me.z - pz) / Math.max(dt, 1e-4);
      if (gone < me.speed) { const k = damp(20, dt); way.x = me.speed = lerp(me.speed, gone, k); way.v *= 1 - k; }
      // Up against something he stops pushing: he doesn't stand there leaning into it.
      way.stuck += (clamp(1 - gone / Math.max(me.speed, 0.4)) - way.stuck) * damp(12, dt);
    } else way.stuck += -way.stuck * damp(12, dt);
    if (talkTo && mark.on) { const k = damp(9, dt); me.x += (mark.x - me.x) * k; me.z += (mark.z - me.z) * k; me.yaw = turn(me.yaw + turn(mark.yaw - me.yaw) * k); me.speed = way.x = way.v = 0; }
    me.y += (world.groundAt(me.x, me.z) - me.y) * damp(14, dt);
    moving = clamp(me.speed / TOP);
    const b = bot.node;
    b.position.x = me.x; b.position.y = me.y; b.position.z = me.z; b.rotation.y = me.yaw; little.bends(b, dt);
    bot.setMove(clamp(me.speed / TOP, 0, RUN), (aim - me.speed) / TOP * (1 - way.stuck * 0.8));
  };

  // ---- Camera ----
  const tangent = Math.tan(FOV / 2);
  // How a talk is framed, by the shape of the window. d: metres from the face; yaw: round from the way they face; px, py:
  // where the face lands, as shares of the window (up: with the panel open); bot: PoWBoT's place to their side and out from
  // them; turn: his body away from facing them; pay: the same with his phone out. low, sunk: metres the camera is below their
  // eyes, before and with the panel open: down at his height, so that a small robot nearer to it isn't lost under the panel.
  const SHOTS = {
    wide: { d: 1.95, yaw: 0.26, px: 0.53, py: 0.27, up: 0.19, low: 0.55, sunk: 1.08, bot: [-0.62, 0.62], turn: -1.0, pay: [-0.72, 0.5, -1.75] },
    tall: { d: 3.0, yaw: 0.22, px: 0.74, py: 0.27, up: 0.165, low: 0.8, sunk: 1.12, bot: [-0.56, 0.5], turn: -1.6, pay: [-0.64, 0.2, -2.2] },
    side: { d: 1.95, yaw: 0.24, px: 0.38, py: 0.29, up: 0.27, low: 0.7, sunk: 1.05, bot: [-0.52, 0.35], turn: -1.0, pay: [-0.52, 0.35, -1.75] }
  };
  // Whoever has a work table at the right hand: PoWBoT stands clear of it, and in a tall window on the other side.
  const TABLED = new Set(["njeri", "adjoa", "sunday", "graca", "mulenga", "speciose", "ziada"]), TABLE = {
    wide: { px: 0.58, bot: [-0.92, 0.42], turn: -0.85, pay: [-0.94, 0.46, -1.6] },
    tall: { yaw: -0.22, px: 0.24, bot: [0.57, 0.34], turn: 1.6, pay: [0.64, 0.2, 2.2] },
    side: { px: 0.44, bot: [-0.92, 0.42], turn: -0.85, pay: [-0.94, 0.46, -1.6] }
  };
  // Mzee Kito's bench fills the usual shot, and Adjoa's headwrap is tall.
  const OWN = {
    // A parasol on the coffee terrace hangs in front of a camera further back than this.
    speciose: { tall: { most: 3.5 } },
    kito: { wide: { d: 2.0, yaw: 0.72, px: 0.55, bot: [-1.44, -0.34], turn: -0.55, pay: [-1.44, -0.34, -1.2] }, tall: { d: 3.0, yaw: 0.80, px: 0.74, py: 0.31, up: 0.22, bot: [-1.50, -0.30], turn: -0.9, pay: [-1.50, -0.30, -1.4] }, side: { d: 2.1, yaw: 0.72, px: 0.40, bot: [-1.44, -0.34], turn: -0.55, pay: [-1.44, -0.34, -1.2] } }, // across the board from him, like whoever plays
    adjoa: { wide: { up: 0.21 } }
  };
  const recipes = new Map();
  const recipe = (id, shape) => { const k = id + shape; if (!recipes.has(k)) recipes.set(k, { ...SHOTS[shape], ...(TABLED.has(id) ? TABLE[shape] : null), ...OWN[id]?.[shape] }); return recipes.get(k); };
  // Whose ground the talk is on, and where PoWBoT stands for it; he goes back to where he came from afterwards.
  const base = { on: false, x: 0, z: 0, yaw: 0 }, mark = { on: false, x: 0, z: 0, yaw: 0 }, came = { x: 0, z: 0, yaw: 0 };
  const poster = () => talkTo === "professor" && !cast.professor.node.visible;
  const settleIn = id => {
    came.x = me.x; came.z = me.z; came.yaw = me.yaw;
    sitBy(id);
  };
  const sitBy = id => {
    base.on = !homes.size && !(poster() && id === "professor"); mark.on = false;
    if (!base.on) return;
    const s = world.stalls[id], n = cast[id].node;
    base.x = s ? s.x : n.position.x; base.z = s ? s.z : n.position.z; base.yaw = s ? s.yaw : Math.atan2(me.x - n.position.x, me.z - n.position.z);
    if (!s) n.rotation.y = base.yaw;
  };
  // The face goes up out of the way of whatever is open below it. In calm mode a wide picture
  // is always the one that leaves room for the panel, so it keeps still.
  const raised = () => ui.shape === "tall" ? ui.dark || ui.paying : ui.dark || ui.calm;
  // Waking up, the picture is what PoWBoT sees: he isn't in it until Ziada holds up the mirror, and neither is he for us.
  let inside = false, met = false, aloft = false;
  const lookOut = () => {
    if (state.node === "mirror") met = true; else if (state.node === "dark") met = false;
    const now = !!talkTo && (state.visiting || talkTo === "ziada" && !state.has("story.awake") && !met); // and a visitor never is
    if (now !== inside) { inside = now; cut = true; bot.node.visible = !now; }
  };
  let ang = 0;
  const frameTalk = () => {
    const wall = poster() && subject === talkTo, c = cast[subject], n = c.node.position, W = canvas.clientWidth, H = canvas.clientHeight, R = recipe(homes.size ? "" : subject, ui.shape), pay = ui.paying && base.on;
    const d = Math.min(R.most || 99, inside && !wall ? ui.shape === "tall" ? 2.1 : 1.6 : wall ? R.d * 1.5 : pay && ui.shape === "tall" ? R.d * 1.12 : R.d * (shot === "wide" ? 1.85 : shot === "two" ? 1.45 : 1));
    ang = (wall ? 0 : homes.size ? c.node.rotation.y : base.yaw) + R.yaw;
    const hx = wall ? STAGE.x : n.x, hz = wall ? STAGE.z : n.z, hy = wall ? 2.6 : n.y + c.headY, sin = Math.sin(ang), cos = Math.cos(ang);
    const at = pay && ui.shape === "tall" ? 0.115 : raised() ? R.up : R.py, sunk = inside ? c.headY - bot.headY : pay ? 0 : raised() ? R.sunk : R.low;
    const sx = -((inside && ui.shape === "tall" ? 0.54 : inside && state.visiting && ui.shape === "wide" ? R.px - 0.05 : R.px) * 2 - 1) * tangent * d * W / H;
    wantLook.x = hx + cos * sx; wantLook.z = hz - sin * sx;
    wantEye.x = wantLook.x + sin * d; wantEye.z = wantLook.z + cos * d; 
    // From that height, tip the view until the face is where it belongs in the window.
    const lift = (1 - at * 2) * tangent;
    wantEye.y = Math.max(hy - (base.on && sunk || lift * d), world.groundAt(wantEye.x, wantEye.z) + 0.42);
    wantLook.y = wantEye.y + Math.tan(Math.atan((hy - wantEye.y) / d) - Math.atan(lift)) * d;
    if (base.on) {
      const bx = pay ? R.pay[0] : R.bot[0], bz = pay ? R.pay[1] : R.bot[1];
      mark.x = base.x + Math.cos(base.yaw) * bx + Math.sin(base.yaw) * bz; mark.z = base.z - Math.sin(base.yaw) * bx + Math.cos(base.yaw) * bz;
      mark.yaw = Math.atan2(base.x - mark.x, base.z - mark.z) + (pay ? R.pay[2] : R.turn);
      if (!mark.on) { mark.on = true; if (cut || Math.hypot(me.x - mark.x, me.z - mark.z) > 3.5) { me.x = mark.x; me.z = mark.z; me.yaw = mark.yaw; } }
    }
    // The light for the faces comes from past the speaker, so that it reaches PoWBoT's too.
    const kx = base.on ? hx + (hx - mark.x) * 0.35 : hx, kz = base.on ? hz + (hz - mark.z) * 0.35 : hz;
    env.key.x = kx + Math.sin(ang + 0.35) * 1.25; env.key.z = kz + Math.cos(ang + 0.35) * 1.25; env.key.y = hy + 0.45; env.key.reach = 2.2;
  };
  // Where the mouths are in the window, for the tails of the balloons.
  const point = () => ({ x: 0, y: 0, on: false }), aims = { who: null, mouth: point(), lips: point(), his: point(), rest: point() }, lips = point(), chin = point(), calmMouth = { x: 0, y: 0, z: 0, on: false };
  const put = (p, x, y, z) => { p.on = ink.project(x, y, z, p); };
  // The other faces in the picture of the last evening: middle and half a head, for the words to keep clear of.
  const faces = () => {
    const out = [];
    for (const id in cast) if (id !== subject && cast[id].node.visible) {
      const n = cast[id].node.position, p = point(), q = point();
      put(p, n.x, n.y + cast[id].headY - 0.02, n.z); if (!p.on) continue;
      put(q, n.x, n.y + cast[id].headY + 0.12, n.z); out.push({ x: p.x, y: p.y, r: Math.abs(p.y - q.y) });
    }
    return out;
  };
  const aim = () => {
    if (!talkTo || ui.mind.on) return;
    // In a picture of its own somebody else than the trader may speak: Chisomo, with a parcel.
    const by = sight && cast[speaking]?.node.visible ? speaking : subject, c = cast[by], n = c.node.position, wall = poster() && by === talkTo, sin = Math.sin(ang), cos = Math.cos(ang), b = bot.node.position;
    aims.who = wall ? null : by; aims.scene = !!sight; aims.close = inside && state.visiting; aims.mouth.gap = sight ? innerHeight * 0.085 : 0; aims.left = !wall && ui.shape === "tall" && recipe(homes.size ? "" : subject, "tall").px < 0.5;
    if (!wall) put(aims.mouth, n.x + sin * 0.08, n.y + c.headY - 0.07, n.z + cos * 0.08);
    // The real mouth, and where the face ends on the left, for words that stand there: a face leans, and turns to PoWBoT.
    aims.lips.on = false;
    if (!wall && c.faceAt && ui.shape === "wide") {
      let m = c.faceAt(0.14, 0.02, lips); put(chin, m.x, m.y, m.z); const x = chin.x, y = chin.y;
      m = c.faceAt(0, 0.02, lips); put(chin, m.x, m.y, m.z); aims.lips.edge = x - Math.hypot(chin.x - x, chin.y - y) * 0.95;
      m = c.faceAt(0.045, 0.1, lips); put(aims.lips, m.x, m.y, m.z);
    }
    if (inside) aims.his.on = false;
    else if (ui.shape !== "wide") put(aims.his, b.x + sin * 0.2, b.y + bot.headY - (ui.shape === "tall" ? 0.13 : 0.02), b.z + cos * 0.2);
    else {
      // His own mouth, and how far below it his chin is: the tail stops there, and not on his smile.
      const m = bot.mouthAt(lips); put(aims.his, m.x, m.y, m.z); bot.mouthAt(lips, 0.1); put(chin, m.x, m.y, m.z);
      // And where it is when he isn't nodding, for the words to keep still: he always nods as he begins to speak.
      bot.mouthAt(lips); const k = calmMouth.on ? 0.03 : 1; calmMouth.on = true; calmMouth.x += (lips.x - b.x - calmMouth.x) * k; calmMouth.y += (lips.y - b.y - calmMouth.y) * k; calmMouth.z += (lips.z - b.z - calmMouth.z) * k;
      put(aims.rest, b.x + calmMouth.x, b.y + calmMouth.y, b.z + calmMouth.z);
      aims.his.gap = Math.max(14, Math.hypot(chin.x - aims.his.x, chin.y - aims.his.y));
    }
    aims.others = homes.size ? faces() : [];
    ui.aim(aims);
  };
  // Looking about (`?look=1`): the eye goes where it is steered, through anything but the ground.
  const fly = { on: false, x: 0, y: 0, z: 0, pace: 6, vx: 0, vy: 0, vz: 0, steer: false, ex: 0, ey: 0 };
  const soar = (x, y, dt) => {
    // Forward is wherever the eye looks, up and down as well. It gathers way and slows softly; the looking itself never lags.
    const c = Math.cos(orbit.pitch), v = fly.pace * (held.has("fast") ? 3 : 1), up = (held.has("rise") ? 1 : 0) - (held.has("sink") ? 1 : 0), k = damp(9, dt);
    fly.vx += ((Math.cos(orbit.yaw) * x - Math.sin(orbit.yaw) * c * y) * v - fly.vx) * k;
    fly.vz += ((-Math.sin(orbit.yaw) * x - Math.cos(orbit.yaw) * c * y) * v - fly.vz) * k;
    fly.vy += ((up - Math.sin(orbit.pitch) * y) * v - fly.vy) * k;
    fly.x = clamp(fly.x + fly.vx * dt, -75, 75); fly.z = clamp(fly.z + fly.vz * dt, -75, 75);
    fly.y = clamp(fly.y + fly.vy * dt, world.groundAt(fly.x, fly.z) + 0.25, 45);
  };
  const frameFly = () => {
    const c = Math.cos(orbit.pitch);
    wantEye.x = fly.x; wantEye.y = fly.y; wantEye.z = fly.z;
    wantLook.x = fly.x - Math.sin(orbit.yaw) * c; wantLook.y = fly.y - Math.sin(orbit.pitch); wantLook.z = fly.z - Math.cos(orbit.yaw) * c;
  };
  // Zoomed all the way in, the view slides on into PoWBoT's own eyes, and back out. Never during a talk.
  const NEAR = 2.6, EYES = 0.88, WIDE = 1.08, own = { on: false, mix: 0, speed: 0, out: 1 }; // metres, metres above the ground, radians
  const frameEyes = dt => {
    if (state.visiting) own.on = true;
    const walking = playing && !talkTo && !fly.on && !over && !games.on, want = own.on && walking ? 1 : 0, off = own.mix - want, push = (own.speed + 9 * off) * dt, fall = Math.exp(-9 * dt);
    own.mix = clamp(want + (off + push) * fall); own.speed = (own.speed - 9 * push) * fall;
    if (Math.abs(own.mix - want) < 0.002) { own.mix = want; own.speed = 0; }
    const m = walking ? state.visiting ? 1 : own.mix : 0;
    cam.fov = lerp(FOV, WIDE, m); bot.node.visible = m < 0.55 && !inside && !games.hides && !state.visiting;
    if (!m) return;
    // Level on the way in, a little down again on the way out.
    const level = state.visiting ? null : want && own.mix < 0.98 ? 0.03 : !want && orbit.pitch < 0.16 ? 0.2 : null;
    if (level !== null) orbit.pitch += (level - orbit.pitch) * damp(6, dt);
    const c = Math.cos(orbit.pitch), y = me.y + (state.visiting ? visit.EYES : EYES + (ui.calm ? 0 : bot.air));
    wantLook.x = lerp(wantLook.x, me.x - Math.sin(orbit.yaw) * c * 4, m); wantLook.y = lerp(wantLook.y, y - Math.sin(orbit.pitch) * 4, m); wantLook.z = lerp(wantLook.z, me.z - Math.cos(orbit.yaw) * c * 4, m);
    wantEye.x = lerp(wantEye.x, me.x, m); wantEye.y = lerp(wantEye.y, y, m); wantEye.z = lerp(wantEye.z, me.z, m);
  };
  let room = orbit.dist;
  const frameWalk = dt => {
    const c = Math.cos(orbit.pitch), h = me.y + 1.18;
    const dx = Math.sin(orbit.yaw) * c, dy = Math.sin(orbit.pitch), dz = Math.cos(orbit.yaw) * c;
    // In at once when something solid is behind, out again gently; the closer it is, the more it looks over his head.
    const free = cover.reach(me.x, h, me.z, dx, dy, dz, orbit.dist);
    room = free < room || cut ? free : room + (free - room) * damp(2.5, dt);
    const over = Math.max(0, 2.6 - room) * 0.28;
    wantLook.x = me.x; wantLook.y = h + over; wantLook.z = me.z;
    wantEye.x = me.x + dx * room; wantEye.z = me.z + dz * room; wantEye.y = Math.max(h + dy * room + over, world.groundAt(wantEye.x, wantEye.z) + EYE_LOW);
  };
  // The title: the gate at dusk, every bulb lit, and PoWBoT in front of it, waving at whoever is there. In a wide window he
  // stands to the right of the words, in a tall one between them and the menu.
  const DUSK = [0.92];
  let frozen = false, thinned = false; // frozen, for tests: the hour stays as it was set
  // Could the picture show who stands here? Widely judged: people come and go only behind a visitor's back, or so far off that nobody is drawn.
  const shown = (x, z) => { const ax = cam.target.x - cam.position.x, az = cam.target.z - cam.position.z, dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz); return d < 5 || d < 95 && (ax * dx + az * dz) / (d * Math.hypot(ax, az) || 1) > 0.25; };
  let hail = 2.2;
  const frameTitle = dt => {
    const t = ui.calm ? 0 : elapsed * 0.16, wide = canvas.clientWidth / Math.max(1, canvas.clientHeight), side = smooth(0.85, 1.35, wide), far = lerp(lerp(4.5, 3.5, smooth(0.5, 0.75, wide)), 2.75, side);
    wantEye.x = Math.sin(t) * 0.12; wantEye.y = lerp(0.8, 0.95, side) + Math.sin(t * 0.7) * 0.04; wantEye.z = 36.7;
    me.x = Math.min(lerp(0, 0.5, side) * far * tangent * wide, 2.3); me.z = wantEye.z - far; me.y = world.groundAt(me.x, me.z);
    me.yaw = Math.atan2(wantEye.x - me.x, far);
    wantLook.x = 0.25 * side; wantLook.y = lerp(0.1, 1.7, side); wantLook.z = 20;
    bot.look(wantEye.x, wantEye.y + 0.1, wantEye.z);
    people.holdStill(me, 3.9); // nobody walks between him and us, or up close behind the words
    if (!ui.calm && cam.fade > 0.6 && (hail -= dt) < 0) { bot.wave(); hail = 11 + Math.random() * 6; }
  };
  const WAKE = 2.8, GLIDE = 0.42; // seconds
  let woke = false, wokeAt = 0, framed = "", glide = 0, lens = FOV;
  const fromEye = vec(), fromLook = vec();
  const view = dt => {
    env.key.reach = 0; lookOut();
    if (over) { wantEye.x = over[0]; wantEye.y = over[1]; wantEye.z = over[2]; wantLook.x = over[3]; wantLook.y = over[4]; wantLook.z = over[5]; }
    else if (talkTo && sight) { const s = ui.shape === "tall" ? sight.tall : sight; [wantEye.x, wantEye.y, wantEye.z] = s.eye; [wantLook.x, wantLook.y, wantLook.z] = s.look; if (sight.key) { [env.key.x, env.key.y, env.key.z] = sight.key; env.key.reach = 2.2; } }
    else if (talkTo) frameTalk(); else if (games.on) games.frame(wantEye, wantLook); else if (fly.on) frameFly(); else if (playing) frameWalk(dt); else frameTitle(dt);
    frameEyes(dt);
    // Walking, the camera trails, but out of his own eyes it must not; in a talk every change of shot is one short move that arrives and stops.
    const shotNow = talkTo && !over ? `${subject} ${shot} ${ui.shape} ${raised()} ${ui.paying}` : games.on && !over ? `game ${innerWidth} ${innerHeight} ${games.shot}` : "";
    if (shotNow && shotNow !== framed) { glide = cut || ui.calm ? GLIDE : 0; Object.assign(fromEye, eye); Object.assign(fromLook, look); }
    framed = shotNow;
    if (shotNow) glide += dt;
    const g = clamp(glide / GLIDE), k = cut || over || fly.on ? 1 : shotNow ? 1 - (1 - g) ** 3 : lerp(damp(11, dt), 1, own.mix * own.mix), e0 = shotNow ? fromEye : eye, l0 = shotNow ? fromLook : look;
    lens = games.on && !over ? lerp(lens, games.fov, cut ? 1 : k) : lerp(lens, FOV, cut ? 1 : damp(11, dt)); if (Math.abs(lens - FOV) > 1e-3) cam.fov = lens;
    cut = false;
    eye.x = lerp(e0.x, wantEye.x, k); eye.y = lerp(e0.y, wantEye.y, k); eye.z = lerp(e0.z, wantEye.z, k);
    look.x = lerp(l0.x, wantLook.x, k); look.y = lerp(l0.y, wantLook.y, k); look.z = lerp(l0.z, wantLook.z, k);
    // Coming out of the dream: PoWBoT shakes its head, and the world comes up out of the dark as it sharpens.
    // Timed by the clock, so a slow machine isn't left squinting; a press ends it (mind.finish).
    if (ui.mind.waking && !woke) { woke = true; wokeAt = performance.now(); cut = true; }
    if (woke) {
      const now = (performance.now() - wokeAt) / 1000, t = now - 0.45, gone = now > WAKE || !talkTo || !ui.mind.waking;
      if (!ui.calm && !gone && t > 0) {
        const a = Math.sin(t * 10.5) * 0.2 * smooth(0, 0.25, t) * (1 - smooth(0.9, 2.1, t)), x = wantLook.x - eye.x, z = wantLook.z - eye.z;
        look.x = eye.x + x * Math.cos(a) + z * Math.sin(a); look.z = eye.z + z * Math.cos(a) - x * Math.sin(a);
      }
      // One measure for both, so the light and the focus arrive together.
      const seen = gone ? 1 : smooth(-0.6, WAKE, now);
      cam.blur = ui.calm ? 0 : 8 * (1 - seen); cam.fade = seen;
      if (gone && !ui.mind.waking) woke = false;
    }
    cam.position.x = eye.x; cam.position.y = eye.y; cam.position.z = eye.z; cam.target.x = look.x; cam.target.y = look.y; cam.target.z = look.z;
  };

  // ---- One frame ----
  let slow = 0, counted = 0, spent = 0, calmFor = 0, before = 0, settled = false;
  const judge = dt => {
    // Step the picture down when frames keep missing, but only while the market is up and running: loading, the dream and
    // waking are no measure of it. Blocky lines are a high price, so a step that buys no speed is taken back for good.
    if (settled || DEBUG) return;
    if (!playing || ui.mind.on || ui.mind.waking || dt > 0.25) { calmFor = counted = spent = slow = 0; return; }
    if ((calmFor += dt) < 4) return;
    counted++; spent += dt;
    if (spent < 2) return;
    const each = spent / counted;
    counted = spent = 0;
    if (before) { if (each > before * 0.9) { ink.quality = Math.min(1, ink.quality / 0.8); settled = true; return; } before = 0; }
    slow = each > 0.027 ? slow + 1 : 0;
    if (slow < 2) return;
    if (ink.quality < 0.7) { settled = true; return; }
    before = each; ink.quality *= 0.8; slow = calmFor = 0;
  };
  let blipAt = 0;
  // Might this place on the ground be in the picture? A little too often rather than too seldom.
  const inView = (x, z) => { const fx = cam.target.x - cam.position.x, fz = cam.target.z - cam.position.z, dx = x - cam.position.x, dz = z - cam.position.z; return (fx * dx + fz * dz) / (Math.hypot(fx, fz) * Math.hypot(dx, dz) || 1) > 0.3; };
  const update = dt => {
    elapsed += dt;
    if (leaving && (leaving -= dt) <= 0) { leaving = 0; wakes(); }
    if (state.visiting && bottles.busy) { const [x, z] = bottles.watch, d = damp(6, dt); orbit.yaw = turn(orbit.yaw + turn(Math.atan2(x - me.x, z - me.z) + Math.PI - orbit.yaw) * d); orbit.pitch += (0.25 - orbit.pitch) * d; }
    readPad(); step(dt); bottles.update(dt, inView, elapsed, eye); boards.update(eye);
    ground.x = me.x; ground.y = me.y; ground.z = me.z; ground.yaw = me.yaw; ground.speed = playing && !talkTo && !fly.on && !state.visiting ? me.speed : 0; ground.sand = world.sandAt(me.x, me.z) && !bot.air;
    // Where his wheels touch the ground. Wet, they kick up water and no dust.
    // Their places are those of the last picture, so what he has moved since is added.
    const T = bot.wheels; if (T) for (let i = 0; i < 2; i++) { const m = T.nodes[i].world, a = T.at[i], b = bot.node, now = [b.position.x, b.position.y, b.position.z]; for (let k = 0; k < 3; k++) touch[i * 3 + k] = m[k] * a[0] + m[4 + k] * a[1] + m[8 + k] * a[2] + m[12 + k] + now[k] - b.world[12 + k]; touch[i * 3 + 1] -= T.r * Math.hypot(m[0], m[1], m[2]); }
    env.rings = puddles.env; env.haze = dust.haze; const wet = puddles.update(dt, T && !inside && !state.visiting ? touch : null, me.yaw, bot.air, TOP, ui.calm); if (wet) ground.sand = false; ground.touch = T && !inside && !state.visiting ? touch : null;
    if (bot.air) aloft = true; else if (aloft) { aloft = false; audio.land(); if (!wet && !ui.calm && world.sandAt(me.x, me.z) && !inside) dust.land(ground); }
    dust.update(dt, ground, TOP, TOP * RUN, ui.calm);
    // The story moves the day on slowly. Whoever is looking about picks an hour, and it comes in under a second.
    const target = playing ? DAYS[hour >= 0 ? hour : morning() || newday ? 1 : state.count] : DUSK[0], pace = dt * (hour < 0 ? 0.022 : 0.2);
    // For a visitor time passes by itself, day and night (js/passing.js), but not behind a menu.
    const passes = playing && state.visiting && hour < 0 && !frozen;
    if (passes) { if (!ui.busy || talkTo || games.on) day = SK.passing.along(day, dt); people.thin(SK.passing.about(day), shown); thinned = true; }
    else if (day !== target) day += clamp(target - day, -pace, pace);
    SK.ink.daylight(day, env, playing && state.visiting); env.drift = playing && state.visiting && hour < 0;   // the sun moves by itself: its shadows melt from one to the next (js/ink.js)
    env.time = elapsed; if (ui.busy) spoke = elapsed; env.botX = me.x; env.botZ = me.z; env.shadowX = fly.on ? fly.x : talkTo || playing ? me.x : 0; env.shadowZ = fly.on ? fly.z : talkTo || playing ? me.z : 26;
    env.shadowHalf = talkTo ? 16 : 34; if (talkTo && sight) { env.shadowX = sight.look[0]; env.shadowZ = sight.look[2]; env.shadowHalf = 34; }
    world.setNight(SK.passing.night(day));
    if (talkTo) {
      const c = cast[subject];
      if (inside) c.lookAt(eye.x, eye.y, eye.z);
      else c.lookAt(eye.x * 0.45 + me.x * 0.55, me.y + bot.headY, eye.z * 0.45 + me.z * 0.55);
      // PoWBoT looks halfway between them and us, so we see his face; with his phone out he reads it.
      if (ui.paying) bot.look(null); else if (base.on) bot.look((c.node.position.x + eye.x) / 2, (c.node.position.y + c.headY + eye.y) / 2, (c.node.position.z + eye.z) / 2);
      else if (stage.looks) bot.look(...stage.looks);
      else bot.look(c.node.position.x, c.node.position.y + c.headY, c.node.position.z);
      if (letters > 0 && elapsed > blipAt) { audio.blip(speaking, Math.floor(Math.random() * 97), speaking === "professor" && stage.small ? 0.4 : 1); letters--; blipAt = elapsed + 0.062 + Math.random() * 0.03; if (!letters) { cast[speaking]?.setTalking(false); bot.setTalking(false); } }
    }
    if (sayTill && elapsed > sayTill) { sayTill = 0; if (speaking === "you") bot.setTalking(false); }
    little.update(dt); view(dt); if (stage.update(eye, look, dt)) settle(false);
    { const s = stage.next(); if (s && talkTo) { cut = true; if (typeof s === "string") { subject = s; sight = null; people.holdStill(cast[s].node.position); } else { sight = s; people.holdStill(s.at && { x: s.at[0], z: s.at[1] }); } } } // the picture changes in the middle of a line
    bot.phone(ui.reading, eye); bot.calm = ui.calm; bot.pats = stage.pats(me); env.flash = bot.flash; env.wheels = bot.wheels; env.feet = people.feet; env.folk = people.crowd.people;
    games.update(dt, eye); world.update(dt, env);
    people.update(dt, elapsed, eye);
    bot.shine(eye, env.coinShine, env.earShine);
    // The ears are PoWBoT's, turned the way we look; flying, they are where we are.
    { const e = fly.on ? cam.position : me; audio.update(dt, state.visiting ? 0 : moving, day, video ? 0 : 1, e.x, e.z, fly.on ? Math.max(0, e.y - 1) : 0, Math.atan2(cam.target.x - cam.position.x, cam.target.z - cam.position.z)); }
    if (state.visiting && playing && !ui.busy && (stride += me.speed * dt) > 0.78) { stride = 0; people.feet.steps.push(me.x, me.z); } // their own feet
    audio.steps(people.feet.steps);
    if (playing && !ui.busy && !fly.on) {
      const found = find();
      if (found !== near) { near = found; if (near) ui.prompt(near.text, () => near && act(near)); else ui.prompt(null); }
      let here = "";
      let far = 1;
      for (const p of world.places) { const d = Math.hypot(me.x - p.x, me.z - p.z) / p.r; if (d < far) { far = d; here = p.name; } }
      if (here && here !== place) ui.place(here);
      if (here) place = here;
    } else if (near) { near = null; ui.prompt(null); }
    if (leaving) cam.fade = Math.min(cam.fade, smooth(0.1, 1.2, leaving)); else cam.fade += (fade - cam.fade) * damp(1.6, dt);
    if (fly.steer && ui.busy && state.visiting) { free(); steered = true; } else if (steered && !ui.busy) { steered = false; if (state.visiting) lock(); }
  };
  const showDream = dt => { dream.update(dt, canvas.clientHeight > canvas.clientWidth); SK.station.look(dream.cam.position); ink.render(dream.root, dream.cam, dream.env); };
  const frame = now => {
    requestAnimationFrame(frame);
    // Sixty pictures a second at most, whatever the screen can show.
    if (document.hidden || now - last < 1000 / 60 - 3) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    if (last) judge((now - last) / 1000);
    last = now;
    if (DEBUG && __soko.frozen) return;
    update(dt);
    // Nothing is drawn behind the dream: it covers the market.
    if (!ui.mind.on) { SK.station.look(cam.position); ink.render(root, cam, env); aim(); games.label(ink.project); }
    else if (dream?.on) showDream(dt);
  };

  // ---- Starting ----
  // Who is playing decides how high the eyes are that everybody looks at, and whether PoWBoT lies on the bench.
  const become = visiting => { state.visiting = visiting; bot.headY = visiting ? visit.EYES : HIGH; visit.lies(visiting && !state.has("story.awake")); own.on = visiting; own.mix = visiting ? 1 : 0; own.speed = 0; own.out = 1; ui.setState(state); if (!visiting && thinned) { thinned = false; people.setBusy(1); } };
  // A visitor comes in by the gate, where PoWBoT waves on the title, and the market is theirs.
  const lookRound = () => {
    state = SK.story.create(read()); become(true); listen(); settle(true); day = DAYS[state.count]; people.setBusy(SK.passing.about(day)); thinned = true;
    playing = true; cut = true; cam.fade = 0; bot.look(null); people.holdStill(null); audio.open(); mouse();
    me.x = world.spawn.x; me.z = world.spawn.z; me.y = world.groundAt(me.x, me.z); me.yaw = world.spawn.yaw; me.speed = way.x = way.v = 0; orbit.yaw = turn(me.yaw + Math.PI); orbit.pitch = 0.02;
    ui.toast("open", "Welcome to the market", matchMedia("(pointer: fine)").matches ? "Look around as long as you like. Click to look with the mouse, W A S D to walk, E to talk." : "Look around as long as you like. Drag the view to look, and tap a name to talk.");
  };
  // Ziada hums, it is dark, and whoever was the visitor is PoWBoT from now on: at the beginning of his story, or where he had got to.
  const wakes = () => { free(); become(false); settle(true); write(); begin(); };
  const start = (fresh, skip) => {
    state = SK.story.create(fresh ? undefined : read()); if (skip) state.skipIntro();
    become(false); listen(); settle(true); begin(skip);
  };
  const begin = skip => {
    playing = true; cut = true; cam.fade = 0;
    bot.look(null); people.holdStill(null);
    audio.open();
    const wake = !state.has("story.awake");
    const at = world.stalls.ziada?.front || { x: cast.ziada.node.position.x + 1.6, z: cast.ziada.node.position.z + 1.2 };
    me.x = at.x; me.z = at.z; me.y = world.groundAt(at.x, at.z);
    approach("ziada");
    orbit.yaw = turn(me.yaw + Math.PI);
    if (wake) { talk("ziada"); cut = true; }
    else if (skip) { setOut(); write(); }
  };
  // Back to the title, with nothing loaded again: what goes on is ended as if the page had been closed, and the market stands there as on the first picture.
  const toTitle = () => {
    if (talkTo) state.walkOff();
    ui.clear(); games.fresh(); bottles.stop(); write(); playing = false; free(); steered = false; held.clear(); near = null; leaving = 0; said.id = null; me.speed = way.x = way.v = moving = 0;
    state = SK.story.create(); become(false); listen(); ui.clear();
    dusk = newday = false; hour = -1; settle(true); orbit.dist = 4.9; opening();
    cut = true; cam.fade = 0; hail = 2.2;
  };
  // The title. Whoever has only looked round has no story yet, and keeps what they won.
  const opening = () => {
    day = DUSK[0];
    const begun = !!read()?.flags.includes("story.awake");
    if (begun) ui.played();
    ui.title({ onStart: () => start(begun), onSkip: () => start(begun, true), onLook: lookRound, onContinue: () => start(false), hasSave: begun });
  };
  let steers = false, steered = false, signs = () => {}, stride = 0;
  const locked = () => document.pointerLockElement === canvas, free = () => { const on = locked(); fly.steer = false; fly.ex = fly.ey = 0; if (on) document.exitPointerLock(); signs(); };
  const lock = () => { document.activeElement?.blur(); fly.steer = true; signs(); try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* It steers without. */ } };
  const mouse = (say = () => {}) => {
    // One click and the mouse steers, as in most games, till Esc or till there is something to click on. Where the browser won't hand
    // the mouse over, it steers all the same, and goes on turning while it rests near the edge of the picture.
    if (steers) return; steers = true; const wanted = () => LOOK || state.visiting; signs = say;
    canvas.addEventListener("click", () => {
      if (ui.busy || locked() || !wanted() || state.visiting && !matchMedia("(pointer: fine)").matches) return;
      lock();
    });
    document.addEventListener("pointerlockchange", () => { if (locked()) { fly.steer = true; fly.ex = fly.ey = 0; say(); } else if (fly.steer) { const b = ui.busy; free(); steered = b && state.visiting; } });
    document.addEventListener("mouseleave", () => { fly.ex = fly.ey = 0; });
    addEventListener("blur", () => { fly.ex = fly.ey = 0; });
    addEventListener("keydown", e => { if (e.code === "Escape" && fly.steer && !ui.busy) { e.preventDefault(); e.stopImmediatePropagation(); free(); } }, true);
    addEventListener("mousemove", e => {
      if (!fly.steer) return;
      if (ui.busy) { free(); steered = state.visiting; return; } // a visitor looks on with the mouse once the talk or the menu is over
      if (!locked()) {
        if (e.target !== canvas) { fly.ex = fly.ey = 0; return; } // over a button, it is a mouse again
        const push = (at, all) => { const v = at / all * 2 - 1; return Math.sign(v) * smooth(0.88, 1, Math.abs(v)); };
        fly.ex = push(e.clientX, canvas.clientWidth); fly.ey = push(e.clientY, canvas.clientHeight);
        if (e.buttons) return; // dragging has its own way of turning
      }
      orbit.yaw = turn(orbit.yaw - clamp(e.movementX, -250, 250) * 0.0023);
      orbit.pitch = clamp(orbit.pitch + clamp(e.movementY, -250, 250) * 0.0023, lowest(), highest());
    });
  };
  // Straight in, with no story to sit through. F flies or sets PoWBoT down under the eye, L goes to the last night and back.
  const lookAbout = () => {
    const sign = document.createElement("p");
    Object.assign(sign.style, { position: "fixed", left: "50%", top: "10px", transform: "translateX(-50%)", margin: "0", padding: "6px 14px", borderRadius: "8px", background: "rgba(25,16,38,.82)", color: "#fff6e0", font: "14px/1.4 sans-serif", textAlign: "center", pointerEvents: "none", zIndex: "50" });
    document.body.append(sign);
    setInterval(() => { sign.style.visibility = ui.busy ? "hidden" : ""; }, 100); // out of the way of a talk
    let late = false;
    const say = () => { sign.textContent = (fly.on ? (fly.steer ? "Mouse: steer. W A S D: fly. Shift: faster. Esc: let go of the mouse. F: walk from here" : "Click to fly with the mouse") : "Walking. W A S D: walk. Shift: run. Space: hop. Scroll in: his own eyes. E: talk. F: fly" + (fly.steer ? "" : ". Click to steer with the mouse")) + `. T: time of day (${HOURS[hour < 0 ? state.count : hour]}). L: ${late ? "back to morning" : "the last night, with the Professor"}. H: hide this`; };
    const day0 = () => { state = SK.story.create(); state.setFlag("story.awake"); if (late) for (const id of SK.story.TRADERS) state.setFlag("onboard." + id); ui.setState(state); listen(); settle(true); };
    const rise = () => { fly.x = eye.x; fly.y = eye.y; fly.z = eye.z; fly.vx = fly.vy = fly.vz = 0; fly.on = true; own.on = false; own.mix = own.speed = 0; near = null; ui.prompt(null); };
    day0(); playing = true; cut = true; me.y = world.groundAt(me.x, me.z);
    for (const k of ["sound", "music"]) audio.setVolume(k, ui.prefs[k]);
    fly.x = 0; fly.y = 5; fly.z = 33; fly.on = true; orbit.yaw = 0; orbit.pitch = 0.12; say();
    addEventListener("keydown", e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || ui.busy) return;
      if (e.code === "KeyF") {
        if (!fly.on) rise();
        else { world.resolve(fly.x, fly.z, 0.42, spot); me.x = spot.x; me.z = spot.z; me.y = world.groundAt(me.x, me.z); me.yaw = turn(orbit.yaw + Math.PI); me.speed = way.x = way.v = 0; orbit.pitch = 0.22; fly.on = false; cut = true; }
      } else if (e.code === "KeyL") { late = !late; hour = -1; day0(); }
      else if (e.code === "KeyT") { hour = ((hour < 0 ? state.count : hour) + 1) % DAYS.length; if (!hour) day = DAYS[0]; }
      else if (e.code === "KeyH") sign.hidden = !sign.hidden;
      else if (fly.on && (e.code === "Space" || e.code === "KeyC")) { held.add(e.code === "Space" ? "rise" : "sink"); e.preventDefault(); }
      else return;
      say();
    });
    addEventListener("keyup", e => { if (e.code === "Space") held.delete("rise"); if (e.code === "KeyC") held.delete("sink"); });
    mouse(say);
  };
  // A broken page says so, in words that can be sent to whoever is mending it, instead of going quiet.
  const trouble = what => {
    if (document.querySelector(".trouble")) return;
    const p = document.createElement("p");
    p.className = "trouble"; p.setAttribute("role", "alert"); p.textContent = `Something broke. Reload the page to carry on from your last save. (${String(what).slice(0, 200)})`;
    document.body.append(p);
  };
  addEventListener("error", e => { if (e.message) trouble(e.message); });
  addEventListener("unhandledrejection", e => trouble(e.reason?.message || e.reason));
  document.getElementById("view").addEventListener("webglcontextlost", () => trouble("the graphics card let go of the picture"));
  settle(true);
  bot.node.position.x = me.x; bot.node.position.z = me.z;
  if (LOOK) lookAbout();
  else {
    opening();
    // Typing `god` on the title goes straight to looking about.
    let typed = "";
    addEventListener("keydown", e => { if (playing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; typed = (typed + e.key.toLowerCase()).slice(-3); if (typed === "god") { query.set("look", "1"); location.search = query; } });
  }
  if (DEBUG) window.__soko = { dust, puddles, bottles, boards,
    frozen: false, cover, hooks, state: () => state, me, orbit, cam, env, world, people, ui, ink, audio, start, talk, find, update,
    setDay(v, runs) { day = v; frozen = !runs; if (v <= 1) { DAYS.fill(v); DUSK[0] = v; } }, day: () => day, at(...v) { over = v.length ? v : null; }, go(x, z, yaw = me.yaw) { me.x = x; me.z = z; me.yaw = yaw; orbit.yaw = turn(yaw + Math.PI); cut = true; },
    onboard(...ids) { for (const id of ids) state.setFlag("onboard." + id); settle(true); }, dream, showDream, draw() { SK.station.look(cam.position); ink.render(root, cam, env); aim(); games.label(ink.project); }, games
  };
  requestAnimationFrame(frame);
})();
