// The sounds of the story's small scenes: a coin laid down, chalk, a bowl, the goat. What is heard goes with a line of the story, found by its
// first words, each sound at the moment the hand gets there (js/acts*.js and js/evening*.js move the hands). On to the next line, and what was
// still to come is dropped. The sounds lie in recordings/scenes.flac (js/scene-sounds.js), or among the market's own (js/effects.js).
//   const s = SK.sceneSound.create(ctx, out, scape); s.line("*", text); s.beat("chalk"); s.stop();
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, { random } = Math;
  // A row of the same: `many` times from `at` on, `gap` seconds apart.
  const row = (at, gap, many, name, loud, rate) => Array.from({ length: many }, (_, i) => [at + i * gap, name, loud, rate]);
  // A recording of the market that runs for a while: [from, { run: name, till, loud, rate }]
  const run = (name, from, till, loud, rate = 1) => [from, { run: name, till, loud, rate }];
  const steps = (at, gap, many, loud = 1) => row(at, gap, many, "step", loud), writes = row(1.1, 0.2, 12, "pencil", 1), drafts = row(0.2, 0.2, 13, "pencil", 1), DRAWER = [[0.45, "creak", 0.35, 0.8], [0.5, "rub", 0.9, 0.7], [1.0, "rub", 0.7, 0.75], [1.55, "put-down", 0.25, 1.5]];
  const TOOL = [[0.66, "small-metal", 0.8, 1.15], [2.86, "small-metal", 1.1, 0.9], [2.9, "put-down", 0.15, 1.7]], BROOM = [0, 0.92, 1.85, 2.77, 3.70, 4.62].map(t => [t, "rub", 1.1, 0.62]), ARM = (from, till) => run("motor", from, till, 0.10, 1.5);
  const TAPE = [[0.62, "latch", 0.45, 1.5]], TIN = [[0.25, "small-metal", 0.7, 1.2], [0.6, "pan", 0.22, 1.5]], WIRE = [[0.1, "small-metal", 0.6, 1.5], [0.5, "small-metal", 0.5, 1.7], [0.95, "small-metal", 0.6, 1.4]];

  // What the story tells. [first words, [[when, what, how loud, how fast]...]]
  const TOLD = [
    // ---- Ziada's bench ----
    [/^Your right arm goes up and waves\. It knocks/, [ARM(0.1, 1.1), [1.16, "dish", 0.9], [1.66, "dish", 1.2, 0.9], [1.95, "dish", 0.5, 1.15]]],
    [/^A man on a bicycle stops at the bench/, [[0.1, "bell", 0.45], [0.5, "small-metal", 0.35, 0.8], [3.45, "coins", 1.0], [4.0, "coins", 0.7]]],
    [/^Then the man sees that your eyes are open/, [[0.48, "sack", 0.55, 1.5], [0.72, "sack", 0.2, 1.7]]],
    [/^"You should have left that thing in its box/, [[1.6, "goat", 0.5]]],
    [/^The bread man rides faster/, [[0.1, "bell", 0.5], run("motor", 0, 2.6, 0.05, 2.2)]],
    [/^Ziada holds up a mirror/, [[0.35, "small-metal", 0.5, 1.2]]],
    [/^(Ziada picks up a screwdriver|Ziada puts down her screwdriver|Mulenga puts down his screwdriver)/, TOOL],
    [/^Ziada holds up an orange sticker/, [[0.35, "paper", 0.5, 1.2]]],
    [/^Ziada opens her book/, [[0.4, "book-open", 1.1], [1.0, "page", 0.8]]],
    [/^Ziada types on her own phone/, row(0.6, 0.26, 9, "key", 0.55, 1.25)],
    [/^A line of letters and numbers appears/, [[0.5, "ping", 0.8]]], [/^Ziada changes one word/, [...row(0, 0.2, 2, "key", 0.55, 1.25), [0.6, "refused", 0.8]]],
    [/^Ziada undoes a clamp/, [[0.15, "latch", 0.8, 0.85], [0.42, "land", 1.0], ARM(0.5, 2.6)]],
    [/^Ziada shuts her book, and she lies down/, [[0.1, "book-close", 1.2], [0.6, "cloth", 0.5], ...row(1.5, 0.62, 5, "blow", 0.30)]],
    [/^You put the spanner into Ziada's hand/, [[0.2, "small-metal", 1.0, 0.75], ...row(1.1, 0.62, 5, "blow", 0.30)]],
    [/^The red tin holds a spanner/, [[0.1, "pan", 0.25, 1.5], [0.5, "small-metal", 0.7, 0.8]]],
    [/^Under the pump, Ziada is hammering/, [...row(0.1, 0.62, 3, "blow", 0.25), [0.6, "small-metal", 0.6, 1.5], [1.2, "small-metal", 0.5, 1.7], [1.9, "pan", 0.25, 1.5]]],
    [/^In the tin lie a/, [[0.15, "small-metal", 0.5]]],
    [/^(You tie the wire round the tin again|Ziada puts the screw back into the tin)/, [[0.15, "pan", 0.22, 1.5], ...WIRE.map(([t, ...v]) => [t + 0.5, ...v])]],
    [/^The screw turns three times/, [0.1, 0.7, 1.3].flatMap(t => [[t, "small-metal", 0.35, 1.3]])],
    [/^Your right arm (goes up and waves\.|goes up, and it waves|shakes|is still waving)/, [ARM(0, 1.6)]],
    [/Mulenga stands in the crowd with his laptop open/, [ARM(0, 1.2), [3.1, "put-down", 0.25, 1.8]]], [/^You lift your right arm/, [ARM(0, 1.2)]], [/^You put your arm down/, [ARM(0, 0.9)]],
    [/^Ziada comes out from under the pump/, [[0, "cloth", 0.7], [0.35, "creak", 0.5], [0.62, "put-down", 0.22, 1.6], [0.80, "put-down", 0.16, 1.7]]],
    [/^You put the tape player back in the tin/, [[0.2, "put-down", 0.22, 1.5], [0.5, "pan", 0.18, 1.5]]],
    [/^Ziada takes a tin from under the bench/, [[0, "pan", 0.25, 1.35], ...WIRE.map(([t, ...v]) => [t + 0.7, ...v])]],
    [/^Ziada presses a button on the tape player\. Women sing/, [...TAPE, [0.8, "tape", 1.0]]],
    [/^A queue of things to mend stands/, [run("motor", 0, 3.5, 0.04, 2.4)]],
    // ---- Njeri ----
    [/^Njeri takes a roll of banknotes/, [[0.4, "notes", 1.0], [1.0, "notes", 0.6]]],
    [/^Njeri weighs a bag/, [[0.3, "paper", 0.5], [1.76, "soft", 0.9], [1.9, "small-metal", 0.35, 0.7]]],
    [/^Njeri does not answer your greeting/, [[0.25, "paper", 0.7], [0.6, "soft", 0.5]]], [/^Chisomo brings the sticker, and a parcel/, [[0.1, "paper", 0.9], [0.8, "paper", 0.5]]],
    // ---- Vusi ----
    [/^Vusi takes a folded list/, [[0.4, "paper", 0.9]]], [/^Vusi takes the list from you/, [[0.15, "paper", 0.6], ...writes]],
    [/^Vusi switches off his phone/, [[0.5, "key", 1.0, 0.8], [1.6, "put-down", 0.2, 1.7]]],
    [/^Vusi opens a big book/, [[0.1, "book-open", 1.3], [0.7, "page", 0.9], [2.35, "paper", 0.25, 1.3]]],
    [/^Vusi tips the coffee pot/, [[0.3, "dish", 0.35, 0.85], [2.2, "seed", 0.12, 2.0]]],
    [/^Four hundred and seventy-six sats/, [[0.3, "paid", 1.0]]], [/^On Vusi's wall are the words/, row(0.25, 0.36, 10, "chalk", 0.9)],
    [/^Vusi puts down the tongs/, [[1.5, "small-metal", 1.2, 0.7], [1.55, "pan", 0.25, 1.3]]], [/^Vusi stops turning the meat/, [run("sizzle", 0, 3.2, 0.5)]],
    // ---- Adjoa ----
    [/^You fan the charcoal/, [...row(0, 0.419, 9, "whiff", 1.1), [1.4, "dish", 0.6], [2.5, "dish", 0.5], run("sizzle", 0.4, 4, 0.16)]],
    [/^Kofi runs back .* banknotes/, [...steps(0.05, 0.24, 8, 0.9), [1.9, "notes", 0.7]]], [/^Kofi runs (off|back) with Adjoa's phone/, steps(0.15, 0.24, 11, 0.9)],
    [/^The tin is heavy/, [[0.75, "grains", 1.3], [1.35, "grains", 1.2]]], [/^The tin is lighter/, [[0.75, "grains", 0.7, 1.15], [1.3, "notes", 0.8]]],
    [/^Mr Owusu turns round/, [[0.45, "creak", 0.5], [0.5, "cloth", 0.6], [1.1, "cloth", 0.5]]],
    [/^Adjoa turns her back to the benches/, [[0.15, "pan", 0.28, 1.35], [0.9, "seeds", 0.6]]], [/^Adjoa takes the sticker|^Ziada presses an orange sticker/, [[0.4, "paper", 0.5, 1.2], [1.15, "rub", 0.7, 1.2]]],
    [/^Then she pours the cold soup back/, [[0.1, "splash", 0.9, 1.15], [1.1, "dish", 0.7], [1.7, "splash", 0.7, 1.25]]],
    [/^The blue tin stands on the bench beside her/, row(0.5, 0.55, 6, "notes", 0.8)], [/^Adjoa puts the phone in her apron/, [[0.75, "cloth", 0.5], [1.6, "small-metal", 0.3, 0.8]]],
    [/^Adjoa is pouring dry maize/, [[0.05, "grains", 1.3, 0.95], [0.75, "grains", 1.1], [1.7, "pan", 0.28, 1.35]]], [/^Adjoa puts down the ladle/, [[0.9, "small-metal", 0.8, 0.7], [0.95, "dish", 0.5, 0.8]]],
    [/^Adjoa turns her back, and she goes on cooking/, [run("sizzle", 0, 4, 0.22), [0.8, "small-metal", 0.25, 0.8], [2.0, "dish", 0.4, 0.85]]], [/^Adjoa puts a bowl of hot soup/, [[0.5, "dish", 0.7]]],
    // ---- Sunday ----
    [/^Baba Tunde leans towards you/, [[0.15, "creak", 0.5]]], [/^The bowl is empty/, [[0.2, "dish", 0.7]]], [/^Sunday (turns the mirror on|swings the mirror right)/, [[0.1, "creak", 0.45, 1.2]]],
    [/^Next door, a phone makes a sound/, [[0.1, "ping", 1.0]]], [/^There is a new line at the bottom of Sunday's price board/, row(0.1, 0.3, 4, "chalk", 0.5)], [/^A towel hits the door/, [[0.02, "whiff", 0.9], [0.34, "sack", 0.9, 1.2], [1.0, "cloth", 0.6]]],
    // ---- Graça ----
    [/^Graça writes each number/, drafts], [/^You bend down to the floor\. Twenty pins/, row(0.6, 0.07, 20, "small-metal", 0.28, 2.1)], [/^You roll along the front of the counter/, row(0.6, 0.07, 10, "small-metal", 0.28, 2.1)],
    [/^Graça opens the drawer under/, [[0, "rub", 0.8, 0.7], [0.45, "paper", 0.9]]], [/^Graça shuts the drawer/, [[0.1, "rub", 0.8, 0.7], [0.5, "put-down", 0.4, 1.4]]],
    [/^Graça takes out the pin/, [[0.15, "small-metal", 0.3, 2.0], [0.5, "page", 1.1]]], [/^You make a bill for seven thousand/, [[0.9, "paid", 1.0]]], [/^Chisomo holds out the roll of stickers/, [[0.1, "paper", 0.6, 1.2], [1.4, "rub", 0.7, 1.2]]],
    // ---- Mulenga ----
    [/^Mulenga (pulls a small drawer half out|takes a broken laptop down)/, DRAWER], [/^Mulenga opens the drawer marked CRYPTO/, [...DRAWER, [1.5, "small-metal", 0.5, 0.8]]],
    [/^You hold the lamp over the open radio/, [run("radio", 0, 5, 0.22), ARM(0.5, 1.0), ARM(1.4, 1.8)]], [/^Mulenga hands you a bicycle lock/, [[0.4, "small-metal", 1.0, 0.75]]],
    [/^Mulenga lets you go on as far/, row(0.3, 0.3, 7, "key", 0.7, 0.9)], [/^The lock falls open/, [[0.05, "latch", 1.0, 1.15], [0.35, "small-metal", 0.9, 0.75]]],
    [/^Mulenga (turns over a receipt|draws thirty small boxes)/, [[0, "paper", 0.6], ...drafts]], [/^Mulenga tips you onto your back/, [[0.05, "put-down", 0.7, 1.1], [0.7, "small-metal", 0.4, 1.3], [1.4, "small-metal", 0.35, 1.4], [2.1, "small-metal", 0.4, 1.3]]],
    [/^On Mulenga's shelf, an old laptop is running/, [run("motor", 0, 6, 0.03, 2.2)]], [/^Mulenga points at a tray/, [[0.3, "small-metal", 0.4, 0.9]]],
    // ---- Spéciose ----
    [/^Spéciose writes one word/, [...row(0, 0.18, 4, "pencil", 1), [0.9, "page", 0.9]]], [/^You sort beans into two bowls/, [[0.3, "seeds", 0.9], [1.0, "seeds", 0.8], [1.6, "seed", 0.8], [2.3, "seeds", 0.7]]],
    [/^You find nine bad beans/, [[0.75, "seeds", 0.8], [1.9, "seed", 0.9], [2.05, "seed", 0.7]]], [/^Spéciose drops a good bean/, [[1.92, "seed", 1.1]]], [/^Spéciose puts the stone in her pocket/, [[1.45, "cloth", 0.5]]],
    [/^You show Spéciose how to make a wallet/, writes], [/^Spéciose folds the paper in four/, [[0, "paper", 1.0], [0.6, "paper", 0.6]]], [/^Spéciose pushes the cups aside/, [[0.1, "dish", 0.6], ...row(1.32, 0.7, 3, "small-metal", 1.1, 1.05)]],
    [/^Spéciose opens the wallet again/, [[0.3, "small-metal", 0.6, 1.1], [2.3, "key", 0.5], [2.6, "key", 0.5]]], [/^Spéciose makes two cups of coffee/, [[0.3, "dish", 0.6], [1.46, "dish", 1.0]]], [/^Consolate comes out/, [[0.1, "cloth", 0.7], [0.5, "cloth", 0.4]]],
    // ---- Mzee Kito and Chisomo ----
    [/^Kito opens his hand/, [[0.5, "seeds", 0.7]]], [/^You lose again\. But this time/, row(0.34, 0.36, 16, "seed", 0.9)], [/^You lose in four turns/, [...row(0, 0.18, 3, "seed", 0.9), [0.95, "soft", 0.3], [1.32, "soft", 0.3]]],
    [/^Kito (takes a small white shell|puts one seed into)/, [[1.62, "seed", 1.1]]], [/^Kito turns the shell over/, [[0.8, "seed", 0.7, 0.9], [1.2, "seed", 0.5]]], [/^Kito puts the seeds in his hand back/, [[1.62, "seed", 1.0], [1.85, "seed", 0.9], [2.1, "seed", 0.8]]],
    [/^Kito smooths the dust/, [[0.02, "rub", 1.0, 0.8], [0.45, "rub", 0.6, 1.3], [1.55, "rub", 0.6, 1.3], [2.85, "rub", 0.6, 1.3]]], [/^Chisomo opens the smallest of his phone cases/, [[0.15, "latch", 0.45, 1.6], [0.5, "notes", 0.4]]],
    // ---- The last evening ----
    [/^Graça climbs onto the stage/, [[0.1, "cloth", 0.5]]], [/^Sunday starts towards the stage/, [...steps(0, 0.5, 3, 0.9), [1.0, "cloth", 0.7]]], [/\bputs the hat on\b/, [[0.3, "bag-open", 1.2], [1.1, "cloth", 0.5], ...[3.4, 3.5, 3.65, 3.72, 3.86, 4.0, 4.12].map(t => [t, "step", 0.9])]],
    [/^The Professor holds up a thick book/, [[0.4, "bag-open", 1.0], [1.0, "book-open", 0.8]]], [/^Njeri holds up her phone with a bill/, [[1.5, "ping", 0.6], [3.4, "paid", 1.0]]],
    [/^You go up onto the stage\. The Professor puts/, [ARM(0, 0.7), [0.5, "rub", 0.9, 0.55]]], [/^The Professor takes his hand off the microphone/, [[0.15, "rub", 0.8, 0.6]]], [/The woman picks up her child|A woman picks up her child/, [[0.5, "cloth", 0.6]]],
    [/^In the front row, Mzee Kito puts down his chalk/, [[1.85, "seed", 1.0, 0.8]]], [/^The Professor does not answer\. Mzee Kito picks/, [[1.05, "seed", 0.5]]], [/^Sunday puts down his broom/, [[0.7, "sack", 0.35, 1.5]]],
    [/^Ziada unties the wire/, [...WIRE, [1.4, "pan", 0.28, 1.4]]], [/^Ziada presses a button on the tape player\. Women are/, [...TAPE, [0.8, "tape", 1.0], ARM(2.6, 5.2)]],
    [/^Mulenga has carried his own/, [[0.1, "put-down", 0.9, 0.9]]], [/^Mulenga plays the tape that he found/, [...TAPE, [0.8, "tape", 1.4, 0.85]]],
    [/^"The robot on wheels was the Professor's once/, [[1.0, "creak", 0.5, 1.2]]], [/^The man at the back puts his basket down/, [[0.8, "creak", 0.5, 1.2], [1.0, "sack", 0.3, 1.4]]],
    [/^For a long time nobody answers\. Then Chisomo/, steps(0, 0.34, 4, 0.8)], [/^Chisomo holds out a yellow bow tie/, [[0.5, "notes", 0.5]]], [/^The Professor does not take the banknotes/, [[2.25, "notes", 0.6]]], [/^Chisomo has a folded banknote/, [[4.3, "notes", 0.4]]],
    [/^In the front row, Mzee Kito knocks/, [0.63, 1.05, 1.47, 1.89].map(t => [t, "knock", 1.0])],
    [/^Sunday puts down the broom\. He takes the cloth/, [[0.2, "cloth", 0.6], ...row(1.0, 0.63, 8, "rub", 1.0)]], [/^Click\. The loudspeakers stop/, []],
    [/The Professor smiles\. He opens his thick book/, [[0.2, "book-open", 1.2], [0.7, "page", 0.9]]], [/^Mulenga opens his old laptop/, [[0.1, "creak", 0.35, 1.5], ...row(0.7, 0.21, 11, "key", 1.0)]],
    [/^People begin to walk back to the table/, [...steps(0.2, 0.32, 8, 0.7), [1.2, "notes", 0.8], [1.9, "notes", 0.7]]], [/^The Professor takes out his telephone/, [[0.5, "cloth", 0.4], [4.2, "cloth", 0.4]]], [/^Spéciose puts her telephone back/, [[0.5, "bag-close", 1.2], [1.6, "book-close", 1.0]]],
    [/^Adjoa puts her roll/, [[0.4, "notes", 0.7], [0.8, "cloth", 0.5]]], [/^Adjoa climbs onto the stage/, [[0.3, "put-down", 0.5, 1.3], [0.34, "pan", 0.22, 1.3], [0.5, "seeds", 0.6]]], [/^The man in the red shirt has run away/, steps(0.1, 0.45, 9, 0.8)],
    [/^On the front of the coffee lorry, Bosco stops/, [[0.2, "small-metal", 0.5, 1.2]]], [/^A brown goat with one bad ear walks out/, [[0.9, "goat", 0.7], [6.6, "goat", 0.45]]], [/^The goat has one bad ear/, [[0.3, "goat", 0.6]]], [/^Bosco climbs down from his lorry/, [[0.1, "put-down", 0.5], ...steps(0.3, 0.5, 4, 0.8)]],
    [/^The people who paid a fee tonight/, [[0.4, "coins", 0.7], [1.5, "notes", 0.8], [2.4, "notes", 0.6]]], [/^Chisomo picks up his two banknotes/, [[0.5, "notes", 0.7], [1.3, "notes", 0.6]]], [/^Adjoa has carried a plate of rice/, [[1.5, "dish", 0.9, 0.85]]],
    [/^Njeri puts a bag of onions into your hands/, [[1.25, "soft", 1.0], [1.3, "paper", 0.5]]],
    [/^Adjoa pays the fee/, [[0.5, "notes", 0.9], [4.75, "coins", 0.6], [7.95, "coins", 0.5]]], [/^The Professor writes every payment/, [[0.1, "page", 0.8], ...row(0.6, 0.22, 11, "pencil", 1)]],
    [/^Bosco drives his coffee lorry/, [[0.1, "lorry", 1.0]]],
    // ---- The next morning ----
    [/^It is the next morning, at Ziada's bench/, [[1.52, "sack", 0.35, 1.6]]], [/^Ziada holds out her phone, to pay him/, [[0.5, "cloth", 0.4], [3.3, "cloth", 0.5], [4.9, "paid", 1.0]]],
    [/^Ziada turns the screw into the leg/, [...[0.1, 0.8, 1.5, 2.1].flatMap(t => [[t, "small-metal", 0.3, 1.3]]), [3.05, "creak", 0.35]]],
    [/^Sunday does not shout\. He goes on sweeping/, BROOM], [/^At her bench, Ziada is not humming/, [[0.2, "pan", 0.15, 1.4]]]
  ];
  // What somebody does while they speak, or asks him to do.
  const SAID = [
    [/Hold this bag\.$|Hold your bag open, Mama/, [[1.1, "soft", 0.9], [1.2, "paper", 0.7]]], [/^Watch\. This customer sends me money/, [[1.0, "paid", 1.0]]], [/^Bosco paid for his thirty onions in sats/, [[0.5, "soft", 0.7]]],
    [/^You may eat a pea now and then/, [[0.5, "seed", 0.8], [1.1, "seeds", 0.7], [1.7, "seed", 0.8], [2.3, "seeds", 0.6]]], [/^Put the sack down there/, [[1.52, "sack", 1.2, 0.85]]], [/^Turn the meat a little/, [run("sizzle", 0.1, 3.4, 0.45), [0.7, "small-metal", 0.4, 0.8]]],
    [/^Here is your pie/, [[0.4, "paper", 0.7]]], [/Hold this bowl\. It is soup for Sunday|Take this bowl across the market/, [[0.4, "dish", 0.7]]], [/^Take this ladle and stir the soup/, [[0.3, "dish", 0.4, 0.85], ...row(0.7, 1.2, 3, "splash", 0.35, 1.2)]],
    [/Take this cloth, and polish your head/, row(0.3, 0.63, 8, "rub", 1.0)], [/^Baba Tunde, tell the robot that it missed the corner/, BROOM], [/^I can't cut your hair, so I will polish|^No hair, no beard, and no opinion/, row(0.3, 0.63, 7, "rub", 0.9)],
    [/^Chest, one hundred and four centimetres/, [[0.2, "cloth", 0.5]]], [/^Armando has brought me a letter/, [[0.3, "paper", 1.0]]], [/^Here is your satchel/, [[0.3, "bag-open", 1.3]]], [/^This tape player was screwed into your chest/, [[0.4, "put-down", 0.15, 1.8]]]
  ];

  const create = (ctx, out, scape) => {
    const own = ctx.createGain(); own.gain.value = 1; own.connect(out); let sheet = null, asked = false, said = 0; const playing = new Set(), last = {}, tapes = {}; let runs = [];
    const fetched = () => { if (asked) return; asked = true; fetch("recordings/scenes.flac").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new OfflineAudioContext(1, 1, 32000).decodeAudioData(b)).then(b => { sheet = b; }).catch(() => { asked = false; }); };
    // One short sound, `wait` seconds from now: never the same take twice running, and never quite the same.
    const play = (name, loud = 1, rate = 1, wait = 0) => {
      if (name === "knock") { play("chalk", loud * 0.9, 0.7, wait); play("put-down", loud * 0.22, 1.9, wait); return; }
      const mine = SK.scenes[name], b = mine ? sheet : scape.short(), takes = mine || SK.effects[name]; if (!b || !takes) return;
      const n = takes.length, k = n > 1 && name in last ? (last[name] + 1 + Math.floor(random() * (n - 1))) % n : Math.floor(random() * n); last[name] = k;
      const [at, long] = takes[k], t = ctx.currentTime + wait, s = ctx.createBufferSource(), g = ctx.createGain(), tone = /^(paid|ping|refused)$/.test(name) ? 1 : 0.95 + random() * 0.1; s.buffer = b; s.playbackRate.value = rate * tone; g.gain.value = loud * (0.88 + random() * 0.24); s.connect(g); g.connect(own);
      const one = { s, g, t, name }; playing.add(one); s.onended = () => { playing.delete(one); g.disconnect(); }; s.start(t, at, long); SK.sceneSound.heard?.push([+wait.toFixed(2), name, loud]);
    };
    const stop = () => { said++; const now = ctx.currentTime; runs = []; for (const o of playing) { if (o.t > now) { o.s.onended = null; o.s.stop(); o.g.disconnect(); playing.delete(o); } else if (o.name === "lorry" || o.name === "tape") { o.g.gain.setTargetAtTime(0, now, 0.35); o.s.stop(now + 2); } } };
    return {
      // A talk begins: the sounds are fetched, so that the first one is in time.
      ready: fetched, stop, beat: (name, loud, rate) => play(name, loud, rate),
      line(who, text) {
        stop(); if (who === "you") return; fetched(); const cue = (who === "*" || who === who.toUpperCase() ? TOLD : SAID).find(([w]) => w.test(text)); if (!cue) return; const me = said, since = ctx.currentTime;
        const go = () => { const late = ctx.currentTime - since; for (const [at, what, loud, rate] of cue[1]) if (typeof what === "string") { if (at >= late - 0.05) play(what, loud, rate, Math.max(0, at - late)); } else runs.push({ ...what, from: since + at, to: since + what.till }); };
        if (sheet && scape.short()) go(); else { let tries = 0; const again = () => { if (me !== said) return; if (sheet && scape.short()) go(); else if (++tries < 30) setTimeout(again, 100); }; again(); }
      },
      update() { const now = ctx.currentTime, loud = {}; for (const r of runs) if (now >= r.from && now < r.to) loud[r.run] = r; for (const k in loud) tapes[k] ||= scape.tape(k, own); for (const k in tapes) tapes[k].play(loud[k] ? loud[k].loud : 0, loud[k] ? 0.12 : 0.18, loud[k] ? loud[k].rate : 1); }
    };
  };
  // `heard`: a list that a check may put there, to be told what was played. `beat`: until there is sound, nothing.
  SK.sceneSound = { create, TOLD, SAID, heard: null, beat() {} };
})();
