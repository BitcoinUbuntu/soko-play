// What people say to a visitor: somebody who looks round the market before the story begins, or beside a story under way, and who
// is not PoWBoT. In that mode the page opens "visitor.kito" in place of "kito" (js/main.js). Each is short: a first talk, and one line
// for every time after that. Nothing here touches the story: no trust, sats, notes or things, and no flags but visit.*.
// Before PoWBoT is awake, Ziada has asked all seven traders to come and look at him, and not one has gone. Two of them say so.
// Nobody says whose robot he was, and nobody says where Ooga bucks come from.
// The page listens for visit.wake, which Ziada sets: it starts the story, or goes on with the one under way.
{
  const visitor = (id, rows, nodes) => SK.story.add("visitor." + id, { start: rows, nodes });

visitor("njeri", [{ if: "!visit.njeri", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.njeri"],
    say: [
      ["njeri", "Next! You are new here. You may look at the tomatoes, but don't squeeze the tomatoes.", "busy"],
      ["njeri", "You have no bag, so you have not come to buy. Walk round the market first. Everybody does.", "neutral"]
    ],
    ask: [
      { t: "Where should I start?", go: "where" },
      { t: "[Let the next customer pass]", go: "end" }
    ]
  },
  where: { say: [["njeri", "At the baobab. It stands in the middle, and even my nephew can find it. Next!", "laugh"]], end: true },
  again: { say: [["njeri", "You still have no bag? Next!", "busy"]], end: true }
});

visitor("vusi", [{ if: "!visit.vusi", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.vusi"],
    say: [
      ["vusi", "Good day, good day! Welcome, my friend. I don't know your face, and I know every face that eats here.", "happy"],
      ["vusi", "Please, look around! That is page one of the salesman's book: \"Let the customer look around.\"", "happy"]
    ],
    ask: [
      { t: "What is the salesman's book?", go: "book" },
      { t: "[Look around]", go: "end" }
    ]
  },
  book: { say: [["vusi", "For eleven years I sold card machines, and my company gave every salesman a book of tricks. I know every trick in that book, my friend. The meat on this grill needs no trick.", "laugh"]], end: true },
  again: { say: [["vusi", "My friend, you are back! Look around, look around.", "happy"]], end: true }
});

visitor("adjoa", [{ if: "!visit.adjoa && !story.awake", go: "first" }, { if: "!visit.adjoa", go: "first_later" }, { go: "again" }], {
  first: {
    set: ["visit.adjoa"],
    say: [
      ["adjoa", "You are a visitor. Visitors may sit. But Mr Owusu is sitting in your place, and he is a slow eater.", "neutral"],
      ["adjoa", "Ziada wants me to come to her bench and look at a robot. I have soup on the fire. You have no soup on the fire. You go and look.", "busy"]
    ],
    ask: [
      { t: "What kind of soup is it?", go: "soup" },
      { t: "[Leave Adjoa to her soup]", go: "end" }
    ]
  },
  first_later: {
    set: ["visit.adjoa"],
    say: [
      ["adjoa", "You are a visitor. Visitors may sit. But Mr Owusu is sitting in your place, and he is a slow eater.", "neutral"],
      ["adjoa", "Wait over there. Kofi is sweeping, and he sweeps round people only when I am watching him.", "busy"]
    ],
    ask: [
      { t: "What kind of soup is it?", go: "soup" },
      { t: "[Leave Adjoa to her soup]", go: "end" }
    ]
  },
  soup: { say: [["adjoa", "Light soup, and fufu. Eat the fufu with your right hand, and don't chew it. Mr Owusu chews it. That is why he is slow.", "busy"]], end: true },
  again: { say: [["adjoa", "Mr Owusu is still eating.", "wary"]], end: true }
});

visitor("sunday", [{ if: "!visit.sunday", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.sunday"],
    say: [
      ["sunday", "Baba Tunde, look in the mirror. We have a visitor! No, keep your head still while you look.", "happy"],
      ["sunday", "My friend, you have found the best barber in this market. Don't ask the other barbers. There are no other barbers.", "proud"]
    ],
    ask: [
      { t: "Do you think that I need a haircut?", go: "haircut" },
      { t: "[Let Sunday work]", go: "end" }
    ]
  },
  haircut: { say: [["sunday", "Baba Tunde says yes. Baba Tunde says yes for everybody who comes in. He doesn't like to be the only one who must sit still.", "laugh"]], end: true },
  again: { say: [["sunday", "Our visitor is back! Baba Tunde, your head.", "happy"]], end: true }
});

visitor("graca", [{ if: "!visit.graca", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.graca"],
    say: [
      ["graca", "Good day. I am Graça. Please stand still, and lift your arms a little. I measure everybody who comes to this stall.", "busy"],
      ["graca", "Thank you. Now I have your measurements. If you ever need a shirt, you can send a message, and the shirt will fit.", "neutral"]
    ],
    ask: [
      { t: "What did you find out?", go: "measured" },
      { t: "[Put your arms down]", go: "end" }
    ]
  },
  measured: { say: [["graca", "Your right arm is one centimetre longer than your left arm. Many people have one longer arm. The shop that sold you that shirt did not check.", "neutral"]], end: true },
  again: { say: [["graca", "Good day. I still have your measurements. You may keep your arms down.", "neutral"]], end: true }
});

visitor("mulenga", [{ if: "!visit.mulenga && !story.awake", go: "first" }, { if: "!visit.mulenga", go: "first_later" }, { go: "again" }], {
  first: {
    set: ["visit.mulenga"],
    say: [
      ["mulenga", "Good day. Don't lean on the bench. This radio is my patient.", "busy"],
      ["mulenga", "Ziada has mended a robot. She has asked me to come and look at the robot. I have not gone yet.", "thinking"]
    ],
    ask: [
      { t: "What is wrong with this radio?", go: "radio" },
      { t: "[Step back from the bench]", go: "end" }
    ]
  },
  first_later: {
    set: ["visit.mulenga"],
    say: [
      ["mulenga", "Good day. Don't lean on the bench. This radio is my patient.", "busy"],
      ["mulenga", "You may watch. Most people stop watching when I begin to clean the small parts.", "neutral"]
    ],
    ask: [
      { t: "What is wrong with this radio?", go: "radio" },
      { t: "[Step back from the bench]", go: "end" }
    ]
  },
  radio: { say: [["mulenga", "Nothing is wrong with it here. It plays on my bench, and it is silent in its owner's kitchen. Tomorrow I shall go and look at the kitchen.", "thinking"]], end: true },
  again: { say: [["mulenga", "I have not been to the kitchen yet. Please don't lean on the bench.", "busy"]], end: true }
});

visitor("speciose", [{ if: "!visit.speciose", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.speciose"],
    say: [
      ["speciose", "Amahoro. That is the greeting of my country. It means peace.", "neutral"],
      ["speciose", "A visitor has climbed our steps. That is noted. You may sit down and look at the market from here.", "neutral"]
    ],
    ask: [
      { t: "Amahoro. Whose terrace is this?", go: "terrace" },
      { t: "[Look at the market]", go: "end" }
    ]
  },
  terrace: {
    say: [
      ["speciose", "You answered my greeting. That is noted as well.", "happy"],
      ["speciose", "The terrace belongs to our coffee cooperative. Forty-one families grow coffee and sell it together, and I keep their money.", "proud"]
    ],
    end: true
  },
  again: { say: [["speciose", "Amahoro. The visitor has climbed our steps again. That is noted.", "neutral"]], end: true }
});

visitor("kito", [{ if: "!visit.kito", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.kito"],
    say: [
      ["kito", "You are standing in my light. Sit down, or be shorter.", "neutral"],
      ["kito", "You are a visitor. Then I shall give you one lesson, and no homework. When people in this market are playing a game, ask them if you can play too.", "happy"]
    ],
    ask: [
      { t: "What if I lose the game?", go: "lose" },
      { t: "[Step out of the light]", go: "end" }
    ]
  },
  lose: { say: [["kito", "I taught school for forty years. Everybody in my class lost the first game, and everybody asked for a second game.", "laugh"]], end: true },
  again: { say: [["kito", "You are in my light again. Have you played a game yet?", "laugh"]], end: true }
});

visitor("chiso", [{ if: "!visit.chiso && !story.awake", go: "first" }, { if: "!visit.chiso", go: "first_later" }, { go: "again" }], {
  first: {
    set: ["visit.chiso"],
    say: [
      ["chiso", "You are not from here. I know everybody who is from here. Do you need minutes for your phone?", "proud"],
      ["chiso", "No? Then go and look at Ziada's bench. There is a robot on the bench, and he is asleep.", "happy"]
    ],
    ask: [
      { t: "Why is the robot asleep?", go: "asleep" },
      { t: "[Walk on]", go: "end" }
    ]
  },
  asleep: { say: [["chiso", "Ask Ziada! She mended him. I only sell minutes, and I know nearly everything else.", "proud"]], end: true },
  first_later: {
    set: ["visit.chiso"],
    say: [
      ["chiso", "You are not from here. I know everybody who is from here. Do you need minutes for your phone?", "proud"],
      ["chiso", "No? Everybody says no at first. I shall ask you again.", "happy"]
    ],
    end: true
  },
  again: { say: [["chiso", "Do you need minutes for your phone now?", "proud"]], end: true }
});

// The stage. Its posters change while the story goes on, and the words with them.
visitor("professor", [
  { if: "story.done", go: "swept" },
  { if: "story.awake && count.onboard >= 5", go: "poster_new" },
  { go: "poster" }
], {
  poster: { say: [["*", "The stage is empty. A poster of a man called the Professor still hangs here. He wears a black suit and a black hat, and he has a black beard. He holds up a gold coin with a P on it."]], end: true },
  poster_new: { say: [["*", "A new poster is pasted over the old poster. It says: \"DR GOODWILL IS COMING. GOOD NEWS FOR EVERY FAMILY THAT LOST MONEY TO PROFCOIN.\" Under the words, an orange robot waves."]], end: true },
  swept: { say: [["*", "The stage has been swept. Nobody is using it today."]], end: true }
});

visitor("ziada", [{ if: "story.awake", go: "out" }, { if: "!visit.ziada", go: "first" }, { go: "again" }], {
  first: {
    set: ["visit.ziada"],
    say: [
      ["ziada", "Be careful where you put your hands. There is a robot on my bench.", "busy"],
      ["ziada", "I have worked on him for four months, and this morning I finished him. Now he only has to wake up.", "happy"]
    ],
    ask: [
      { t: "Who is he?", go: "who" },
      { t: "[Watch him wake up: play as PoWBoT]", go: "wake" },
      { t: "[Look around the market first]", go: "end" }
    ]
  },
  who: {
    say: [
      ["ziada", "His name is stamped under his left arm: PoWBoT. I want to hear him say his name himself.", "thinking"],
      ["ziada", "Do you want to see him wake up?", "neutral"]
    ],
    ask: [
      { t: "[Watch him wake up: play as PoWBoT]", go: "wake" },
      { t: "[Look around the market first]", go: "end" }
    ]
  },
  again: {
    say: [["ziada", "He is still asleep. Do you want to see him wake up?", "neutral"]],
    ask: [
      { t: "[Watch him wake up: play as PoWBoT]", go: "wake" },
      { t: "[Look around the market first]", go: "end" }
    ]
  },
  wake: {
    set: ["visit.wake"],
    say: [
      ["ziada", "Then stand here beside me, and don't speak. I want to find out if he can hear me.", "happy"],
      ["*", "Ziada begins to hum a tune."]
    ],
    end: true
  },
  // A story is under way: he is not on the bench.
  out: {
    say: [["ziada", "Are you looking for my robot? He is out in the market, and he is talking to everybody. I worked on him for four months, and he didn't even tidy my bench.", "laugh"]],
    ask: [
      { t: "[Go on with PoWBoT's story]", go: "back" },
      { t: "[Look around the market]", go: "end" }
    ]
  },
  back: { set: ["visit.wake"], say: [["ziada", "Then go and find him. He can't pass a stall without saying good day.", "happy"]], end: true }
});
}
