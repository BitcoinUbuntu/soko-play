// Every word at the game tables: who the people are, what they say, and what the cards beside the boards say. Only words here, no code.
// A line is [who, text], as in js/story; "*" is the page speaking. {stake} and the like are filled in by the game.
//   { at, when, say: [line, ...] }          one moment
//   { at, when, one: [[line, ...], ...] }   the same moment in several versions, used in turn
// `at` and `when` are for the script page (tools/script-page.mjs). later: written, and waiting for the figures.
//
// The three at the card table are spar (across from the player, and he explains), spar-left and spar-right. Their names stand in `seats` too.
(() => {
  const SK = globalThis.SK = globalThis.SK || {};
  const people = {
    achi: {
      name: "Abena", role: "Retired schoolteacher, from Ghana", ink: "#a3245c",
      story: [
        "Abena taught mathematics in one school for thirty-eight years. Grown men in this market still stand up straight when she looks at them.",
        "On Friday afternoons she taught Achi, with eight bottle tops and a piece of chalk. The children thought that it was a rest. It was geometry, and she never told them.",
        "On her last day the school gave her a clock. She gave it away the same week, because she had listened to a bell for long enough.",
        "She knows how every game of Achi ends, and she plays a little worse than she can. A child who always loses stops asking questions. She would never tell you this, because you would mind."
      ]
    },
    mora: {
      name: "Modise", role: "Cattle farmer, in town for the day, from Botswana", ink: "#3f6212",
      story: [
        "Never ask Modise how many cows he has. It is like asking what he has in the bank. He knows each one by her walk.",
        "He came to town for a part for his water pump. The shop says that it will be here this afternoon, and it said the same on his last three visits. So he waits under the baobab.",
        "He learned Morabaraba as a boy, with stones and holes in the ground, while the real cows ate. Sometimes they ate somebody's maize, and he still thinks that the game was worth it.",
        "His daughter studies in the city, and she does not want the farm. She sends him the price of cattle, and he answers with photographs of cows. He has told everybody that he does not mind. The cows know better."
      ]
    },
    yote: {
      name: "Awa", role: "Yoté and old glass beads, from Senegal", ink: "#0f5f6e",
      story: [
        "Awa's grandmother left her a tin of old glass beads. “These were our savings once,” she said. No shop would take them, so Awa put them on a string, and somebody bought it the same day.",
        "Now she makes necklaces for weddings and naming days, and she mends old ones. She can tell you where she found every bead. She will not tell you what one is worth, because she has seen what happens to that.",
        "A necklace takes her a whole morning. She works under the baobab because the light is good there, and she plays Yoté because her eyes need the rest.",
        "The string round her own neck has one gap in it. When she was nine she bet her grandmother's best bead on a game of Yoté, and she lost it. Since then she lets nobody at her table bet a thing that they would miss. She keeps the gap open, and she looks carefully at every old bead that comes to the market."
      ]
    },
    spar: {
      name: "Kossi", role: "Night bus driver, from Togo", ink: "#1e40af",
      story: [
        "Kossi has driven the night bus for nineteen years. He sleeps in the morning. In the afternoon he has a table, a pack of cards, and nobody to be on time for.",
        "He learned Spar in Ghana, at a border post where his bus stood for six hours. A woman who sold oranges beat him eleven times. Since then he has explained the rules to hundreds of passengers, slowly, the way he explains everything.",
        "Before he drives off he counts the passengers twice. Years ago he counted only once, and he had to drive back two hours in the dark for a sleeping boy. The sealed envelope beside the table was his idea."
      ]
    },
    "spar-left": {
      name: "Tendai", role: "Nurse, after the night shift, from Zimbabwe", ink: "#0e6f8a",
      story: [
        "Tendai works at night, with sick children. After work she can't sleep at once, so she sits here until her hands are quiet.",
        "She says little, and she remembers every card that was played. At work she remembers everything too, and she would be glad to forget some of it.",
        "In her pocket is a letter from a hospital in another country. It would pay her three times as much. She has carried it for a month. Kossi and Elias know about it, and they say nothing, because they would miss her."
      ]
    },
    "spar-right": {
      name: "Elias", role: "Builder, waiting for work, from Namibia", ink: "#a8480b",
      story: [
        "Elias waits here every day with his helmet on, so that anybody who needs a builder can see him from the road. On a good day he plays only half a game.",
        "He puts down every card as if it were a brick. He loses more often than the other two, and he laughs more.",
        "He has helped to build eleven houses, and he rents one room. He buys the bricks for his own house a few at a time. They stand in a neat row behind his mother's kitchen, and on Sundays he goes and counts them."
      ]
    },
    shark: {
      name: "Lucky", role: "The card shark", ink: "#b3261c",
      story: [
        "Everybody calls him Lucky. He chose the name himself, and he will not tell you what his mother calls him. Nobody knows where he comes from, and he changes the subject very pleasantly.",
        "At sixteen he lost his bus fare to a man with three cards. He walked home, and it took him two days. On the way he worked out how the man had done it.",
        "He is good company, and he means most of what he says. He pays his three winners before he pays himself. He has never stayed to the end of anything, because the people who have lost are still there at the end.",
        "What he wants is a real table and a chair. Shortly before the last evening, a kind man in a yellow suit watches him play, buys him lunch, and offers him both. Lucky only has to sit beside a cash box, and people will stand in a queue to give him their money.",
        "Lucky knows a game that nobody can win when he sees one. He takes the chair all the same. On the last evening he is the first to notice that the people have stopped believing the Professor, and he runs."
      ]
    },
    auntie: {
      name: "Patience", as: "Woman with the shopping", role: "The first winner: on her way home with her shopping", ink: "#8a5a00",
      story: [
        "Patience sold school uniforms for twenty years. One afternoon she lost her shopping money at Lucky's box. The next morning she came back and shouted at him until all his customers had gone home.",
        "Lucky told her that nobody would ever suspect a woman like her, and he offered her a wage. It is she who bends the corner of the red card. Her big shopping bag is full of newspaper.",
        "She minds. She minds most when the player is young, and on those days she says that her feet hurt, and she goes home early."
      ]
    },
    office: {
      name: "Clement", as: "Man with the folder", role: "The second winner: on his lunch break", ink: "#1f6b3a",
      story: [
        "Clement kept the books for a company that closed one Friday and owed him five months' pay. He has not told his family. Every morning he still puts on his tie and leaves the house with his folder.",
        "In the folder are his lunch and a list. The list says what every player has lost to Lucky, with the date. Lucky thinks that it is a list of his profits.",
        "Clement minds. He means to give the list to somebody one day, and every week the list is longer."
      ]
    },
    student: {
      name: "Mercy", as: "Student with the backpack", role: "The third winner: she only came out to buy bread", ink: "#1f4fa3",
      story: [
        "Mercy goes to the evening college, and she pays her own fees. She watched Lucky's game twice, and then she told him, quietly, which of his fingers gave the trick away. He hired her on the spot.",
        "She will stop after her exams. She has said so before every exam. Her headphones are not plugged into anything: she wears them so that nobody will talk to her.",
        "She does not mind the work. That is what Patience minds most."
      ]
    }
  };

  // ---- What every table says ----
  const table = {
    how: "How to play", start: "Let's play", resume: "Back to the game", leave: "Leave", you: "You", bucks: "Ooga bucks", sats: "Sats", bye: "{who} says",
    bet: "Wager", pot: "Pot", have: "You have", offer: "Play a friendly game, or for a wager: you each put in {bet} Ooga bucks, and the winner takes the pot.", offerFree: "Play a friendly game. A wager is {bet} Ooga bucks each.", free: "Friendly game", put: "Wager {bet}", giveUp: "Give up your {bet}", clear: "Start over", noBet: "Friendly game, no wager",
    won: "You take the pot: {pot} Ooga bucks!", lost: "{foe} takes the pot.", even: "You get your {bet} back.", gaveUp: "You gave up, so {foe} takes the pot.", closed: "You closed the last game before the end, so {foe} took the pot.", thinks: "{foe} is thinking.", foeFirst: "{foe} lost, so {foe} goes first.", youFirst: "You lost, so you go first.", where: "Now pick where it goes.",
    board: "The board", empty: "empty", canTake: "you can take it", canGo: "you can go here", held: "picked up", canMove: "you can move it"
  };

  // ---- Achi ----
  const achi = {
    hello: { at: "Hello", when: "The first time you sit down.", say: [["achi", "Sit down, sit down. All we need is eight bottle tops and a little time."]] },
    how: { at: "How to play", when: "The first time, and again whenever you press “How to play”.", steps: [
      "You have four red bottle tops, and I have four blue ones.",
      "We take turns to put them down on the points.",
      "When all eight are down, slide one along a line to the empty point.",
      "Three of yours in a row, in any direction, and you win.",
      "Whoever loses goes first in the next game."
    ] },
    again: { at: "Hello again", when: "Every time you come back. One of these, in turn.", one: [[["achi", "You came back! And you are on time."]], [["achi", "There you are. I kept your place."]], [["achi", "Good. Nobody else here is brave today."]]] },
    win: { at: "You win", when: "One of these, in turn.", one: [[["achi", "I saw that one move too late."]], [["achi", "Well played. I shall say that the sun was in my eyes."]], [["achi", "My own teacher never beat me like that."]]] },
    lose: { at: "You lose", when: "One of these, in turn.", one: [[["achi", "I lost for a whole year before I won. Play again."]], [["achi", "Look at the middle point first. I always do."]], [["achi", "Play again, or only sit. The shade is free."]]] },
    friendly: { at: "Before a game", when: "Friendly or for a wager: you choose. Without enough Ooga bucks it is always friendly.", say: [["achi", "A friendly game is a good game. Nobody gives me marks either."]] },
    draw: { at: "Nobody wins", when: "The same board has come three times.", say: [["achi", "Nobody wins? Then we both played well."]] },
    away: { at: "You leave in the middle of a game", say: [["achi", "Go well. I shall not touch your bottle tops."]] },
    bye: { at: "Goodbye", when: "You leave after a game.", say: [["achi", "Go well. Class is over for today."]] },
    board: {
      name: "Achi", rule: "Three in a row wins, in any direction.",
      spots: ["Top left", "Top", "Top right", "Left", "Middle", "Right", "Bottom left", "Bottom", "Bottom right"], mine: "your red top", theirs: "a blue top", foe: "Blue",
      put: "Your turn. Put a bottle top on a free point.", put1: "Your turn. Put down your last bottle top.", pick: "Your turn. Pick a red top to move.",
      ends: { row: ["Three in a row. You win!", "Three in a row. Blue wins."], stuck: ["You win! Blue can't move.", "You can't move. Blue wins."], again: "The same board three times. Nobody wins." }
    }
  };

  // ---- Morabaraba ----
  const AREA = ["Top left", "Top", "Top right", "Right", "Bottom right", "Bottom", "Bottom left", "Left"];
  const mora = {
    hello: { at: "Hello", when: "The first time you sit down.", say: [["mora", "Come and sit. These stones are our cows. Look after yours, because I want them."]] },
    how: { at: "How to play", when: "The first time, and again whenever you press “How to play”.", steps: [
      "We each have twelve cows. Yours are dark, mine are cream, and you begin.",
      "First we take turns to put them down. Then we move one at a time, along a line to the next point.",
      "Three in a row, and you take one of my cows. My own threes are safe while I have other cows.",
      "With only three cows left, yours may fly to any free point.",
      "Leave me with two cows, or with no move, and you win."
    ] },
    again: { at: "Hello again", when: "Every time you come back. One of these, in turn.", one: [[["mora", "You came back! So did my cows."]], [["mora", "There you are. The shop says that my pump comes today."]], [["mora", "Sit down. I have been thinking about your cows."]]] },
    win: { at: "You win", when: "One of these, in turn.", one: [[["mora", "I came with twelve cows, and I am walking home."]], [["mora", "You play like somebody who has owned cows."]], [["mora", "Well played. Please don't tell my daughter."]]] },
    lose: { at: "You lose", when: "One of these, in turn.", one: [[["mora", "Your cows will be happy with me."]], [["mora", "You watched your own cows. Watch mine as well."]], [["mora", "Another game? Your cows already know the way."]]] },
    friendly: { at: "Before a game", when: "Friendly or for a wager: you choose. Without enough Ooga bucks it is always friendly.", say: [["mora", "We can play for nothing, as friends. My cows will never know."]] },
    draw: { at: "Nobody wins", say: [["mora", "Nobody wins. The cows are tired, and so am I."]] },
    away: { at: "You leave in the middle of a game", say: [["mora", "Go well. I will look after your cows. Truly."]] },
    bye: { at: "Goodbye", when: "You leave after a game.", say: [["mora", "Go well. Come back with more cows."]] },
    board: {
      name: "Morabaraba", rule: "Three in a row takes a cow. Leave Cream with two cows and you win.",
      spots: ["outer", "middle", "inner"].flatMap(s => AREA.map(a => `${a}, ${s} square`)), mine: "your dark cow", theirs: "a cream cow", foe: "Cream",
      put: "Your turn. Put a cow on a free point.", put1: "Your turn. Put down your last cow.", pick: "Your turn. Pick a dark cow to move.", fly: "You have three cows left: they may go to any free point. Pick one.",
      take: "Three in a row! Take a cream cow.", took: "Cream took a cow.", takes: "Three in a row for Cream!", picks: "Cream is taking this cow.",
      ends: { few: ["Cream has two cows left. You win!", "You have two cows left. Cream wins."], stuck: ["You win! Cream can't move.", "You can't move. Cream wins."], full: "The board is full. Nobody wins.", quiet: "Ten moves each and no cow taken. Nobody wins." }
    }
  };

  // ---- Yoté ----
  const yote = {
    hello: { at: "Hello", when: "The first time you sit down.", say: [["yote", "Sit down. Beads like these were money once, until ships brought too many. Now they are only beautiful."]] },
    how: { at: "How to play", when: "The first time, and again whenever you press “How to play”.", steps: [
      "You have twelve blue beads, and I have twelve red ones. The holes start empty.",
      "On your turn, put a bead in an empty hole, or move one a step: up, down, left or right.",
      "Or jump over one of my beads into the empty hole behind it.",
      "A jump takes two: the bead you jumped, and any other red one you like.",
      "Take all my beads, and you win. After six turns each with nothing put down or taken, whoever has more left wins."
    ] },
    again: { at: "Hello again", when: "Every time you come back. One of these, in turn.", one: [[["yote", "You came back! I have smoothed the sand."]], [["yote", "There you are. My eyes needed a rest from this necklace."]], [["yote", "Sit down. We bet only what nobody will miss."]]] },
    win: { at: "You win", when: "One of these, in turn.", one: [[["yote", "You took them two at a time. Well played."]], [["yote", "You waited, and then you jumped. That is the whole game."]], [["yote", "I was nine when I lost my best bead at this. I still look for it."]]] },
    lose: { at: "You lose", when: "One of these, in turn.", one: [[["yote", "Look behind every bead. If the hole is empty, I can jump."]], [["yote", "Keep some beads in your hand. I can't jump over those."]], [["yote", "Sit as long as you like. I have a necklace to finish."]]] },
    friendly: { at: "Before a game", when: "Friendly or for a wager: you choose. Without enough Ooga bucks it is always friendly.", say: [["yote", "We can play as friends. The beads don't mind."]] },
    draw: { at: "Nobody wins", when: "Six turns each with nothing put down or taken, and both have the same number left.", say: [["yote", "The same for both of us? Then the sand wins."]] },
    away: { at: "You leave in the middle of a game", say: [["yote", "Go well. I will keep the wind off the sand."]] },
    bye: { at: "Goodbye", when: "You leave after a game.", say: [["yote", "Go well. If you find an old bead, show it to me."]] },
    board: {
      name: "Yoté", rule: "Put one down, move one, or jump. A jump takes two.",
      spots: ["Row 1", "Row 2", "Row 3", "Row 4", "Row 5"].flatMap(r => [1, 2, 3, 4, 5, 6].map(n => `${r}, hole ${n}`)), mine: "your blue bead", theirs: "a red bead", foe: "Red",
      put: "Your turn. Put a bead in an empty hole, or pick one to move.", put1: "Your turn. Put down your last bead, or pick one to move.", pick: "Your turn. Pick a blue bead to move.",
      take: "You jumped one! Now take any other red bead.", took: "Red jumped one bead and took another.", takes: "Red jumped one of your beads!", picks: "Red is taking this one too.",
      robbed: "No other bead was on the board, so the second one came from the row beside it.", soon: "Turns left for each of you, if nobody puts one down or takes one: {n}.",
      ends: { none: ["Red has nothing left. You win!", "You have nothing left. Red wins."], stuck: ["Nobody can go on. You have more left, so you win!", "Nobody can go on. Red has more left, so Red wins.", "Nobody can go on, and you both have the same number left. Nobody wins."],
        quiet: ["Six turns each and nothing taken. You have more left, so you win!", "Six turns each and nothing taken. Red has more left, so Red wins.", "Six turns each and nothing taken, and you both have the same number left. Nobody wins."] }
    }
  };

  // ---- Spar ----
  const spar = {
    hello: { at: "Hello", when: "The first time you sit down.", say: [["spar", "Spar needs four people, and we are three. Sit down with us."]] },
    how: { at: "How to play", when: "The first time, and again whenever you press “How to play”.", steps: [
      "Everybody gets five cards. The first card of a round sets the suit.",
      "Play the same suit if you have it. A card of another suit can't win.",
      "The highest card of that suit wins the round and starts the next one.",
      "Only round five counts: one point, two with a 7, three with a 6. So keep a good card for the end.",
      "A friendly game goes to {goal} points. In a wager, the others each pay the winner {one} Ooga bucks a point, after every hand."
    ] },
    again: { at: "Hello again", when: "Every time you come back. One of these, in turn.", one: [[["spar", "Good, now we are four again."]], [["spar-left", "There you are. We kept your chair."]], [["spar-right", "Sit down! We were only talking about you."]], [["spar-right", "No work yet today. So, cards!"], ["spar", "He says that on working days too."]]] },
    win: { at: "You win the game", when: "One of these, in turn.", one: [[["spar", "You kept the right card for the end."]], [["spar", "Well won. Open the envelope, and see that we were honest."]], [["spar-right", "Who taught you? Don't bring that person here."]], [["spar-left", "I counted every card, and you still won."]]] },
    lose: { at: "You lose the game", when: "One of these, in turn.", one: [[["spar", "Next time, keep one good card until round five."]], [["spar-left", "Stay and play, or only watch. We like company."]], [["spar", "Was it bad luck? Open the envelope and see."]], [["spar-right", "Don't be sad. I lose more than anybody here."]]] },
    friendly: { at: "Before a game", when: "Friendly or for a wager: you choose. Without enough Ooga bucks it is always friendly.", say: [["spar", "A friendly game? Good. We deal the same cards."]] },
    checked: { at: "You open the envelope", when: "The slip and the cards match, as they always do.", say: [["spar", "You checked. Good. I always count twice."]] },
    away: { at: "You leave in the middle of a game", say: [["spar", "We will wait. Nobody will look at your cards."]] },
    bye: { at: "Goodbye", when: "You leave after a game.", say: [["spar", "Go well. We always need a fourth."]] },
    board: {
      name: "Spar", rule: "Follow the suit. Only round 5 counts: a 7 is worth double, and a 6 is worth triple.",
      seats: ["You", "Tendai", "Kossi", "Elias"], suits: ["spade", "heart", "diamond", "club"], ranks: ["6", "7", "8", "9", "10", "jack", "queen", "king", "ace"], card: "{rank} of {suit}s", notNow: "not now", hand: "Your cards",
      deals: ["You deal.", "{who} deals."], written: "The deal is written down, sealed and pinned up before anybody plays.",
      last: "Last round, the one that scores.", round: "Round {n} of 5.", lead: "You start: play any card. It sets the suit.", follow: "{who} started with a {suit}. Play a {suit}.", free: "{who} started with a {suit}. You have none: play any card, but it can't win.",
      starts: "{who} starts.", plays: "Only {suit}s can win. {who} plays.", takes: ["You take round {n}: the {card} is the {best} {suit}.", "{who} takes round {n}: the {card} is the {best} {suit}."], best: ["highest", "only"],
      wins: ["You win the last round with the {card}, the {best} {suit}: {points}.", "{who} wins the last round with the {card}, the {best} {suit}: {points}."], points: ["", "one point", "two points", "three points"],
      paid: ["You win the last round with the {card}, the {best} {suit}. The others pay you {each} each: {sum} Ooga bucks!", "{who} wins the last round with the {card}, the {best} {suit}. The rest of you pay {each} each."],
      game: ["That is {score}, and you win the game!", "That is {score}, and {who} wins the game."],
      offer: "Play a friendly game, or for a wager: after every hand, the others each pay the winner.", offerFree: "Play a friendly game. For a wager you need {bet} Ooga bucks, the most you can lose in one hand.",
      wager: "Wager {one} a point", pays: ["Each pays", "A 7:", "A 6:"], noBet: "Friendly game, first to 3 points", closed: "You closed the last hand before the end, so it cost you {bet} Ooga bucks.",
      next: "Next hand", open: "Open envelope", back: "Back to the table", slip: "What the slip says", hung: "The envelope has hung here in full view since the deal.", fits: "Every card that was played is on the slip. Nobody changed the deal.", differs: "The slip and the cards do not match!"
    }
  };

  // ---- Three Cards: Lucky and his three winners ----
  const shark = {
    hello: { at: "He calls you over", when: "The first time you stop at his box.", say: [["shark", "Come closer, my friend! My name is Lucky, and today you are lucky too."]] },
    how: { at: "How to play, as he tells it", when: "The first time, and again whenever you press “How to play”. It is not the whole truth.", steps: [
      "One card is red, and two cards are black.",
      "I turn them face down, and I move them about.",
      "Show me the red card, and I double your money.",
      "That is the whole game. There is nothing else to know."
    ] },
    truth: { at: "What he leaves out", when: "Under “How to play”, once you have seen how he does it.", say: [["*", "There is something else to know. When you play for bitcoin, he swaps the cards."]] },
    gift: { at: "His gift", when: "Once in a story.", say: [["shark", "I like a new face. The first {gift} Ooga bucks are on me!"]] },
    resume: { at: "You come back before the three wins", say: [["shark", "There you are! Show me the red card, and I double your money."]] },
    sharp: { at: "You come back after the three wins", when: "You have not lost any bitcoin to him.", say: [["shark", "My friend with the sharp eyes! You are too good for play money."]] },
    ready: { at: "Before a throw", when: "When nobody else is talking.", say: [["*", "Keep your eye on the red card."]] },
    crowd: { at: "The three winners while he moves the cards", when: "One in each of the three play money rounds. They don't know one another, and they don't know him.", one: [[["auntie", "I never gamble, my dear. I only stopped to rest my arm."]], [["office", "I have won four times today. I have counted it twice."]], [["student", "I only came out to buy bread. Look at all this!"]]] },
    ask: { at: "He asks", when: "Every time.", say: [["shark", "Where is the red card?"]] },
    win: { at: "You win play money", when: "Three times, and each time he is warmer.", one: [
      [["shark", "There it is! You have sharp eyes!"], ["*", "He doubles your money."]],
      [["shark", "Again! How do you do it?"], ["*", "He doubles your money."]],
      [["shark", "Three out of three! You are too good for play money, my friend."], ["*", "He doubles your money."]]
    ] },
    visitor: { at: "He stops, for a visitor", when: "After the three wins, for somebody who only looks around. He doesn't ask a visitor for bitcoin.", say: [["shark", "Keep it, my friend! Now go and tell everybody how easy it was. People always believe a visitor."]] },
    visitorBack: { at: "The visitor comes back", when: "Every time after that.", say: [["shark", "My friend with the sharp eyes! Did you tell everybody how easy it was?"]] },
    real: { at: "He asks for real money", say: [["shark", "Now let's play for real money. Put down {stake} sats, and I double it."]] },
    bend: { at: "The bent corner", when: "Before the second throw for bitcoin. Afterwards the bend is on a black card.", say: [["*", "Lucky looks away, and the woman with the shopping bends a corner of the red card."], ["auntie", "Shh, my dear. Now you will know it."]] },
    lose: { at: "You lose bitcoin", say: [["shark", "Ah, so close!"], ["*", "Your {stake} sats are his."]] },
    bent: { at: "You pointed at the bent card", when: "These two lines come before “Ah, so close!”.", say: [["*", "The bent card is black."], ["auntie", "I don't understand it, my dear."]] },
    push: { at: "They push you to win it back", when: "After the first loss, and after the second.", one: [
      [["student", "I lost the first one too!"], ["shark", "Put down {stake} sats, and win it all back."]],
      [["office", "Three times in a row? That hardly ever happens."], ["shark", "Put down {stake} sats, and win it all back."]]
    ] },
    packs: { at: "He packs up", when: "After the third loss.", say: [["shark", "I have to go, my friend! My bus is leaving."], ["*", "He takes the {lost} sats. You have {bucks} Ooga bucks, and nobody will swap them for bitcoin."]] },
    walk: { at: "You walk away with all your bitcoin", when: "This is the win.", say: [["shark", "You are walking away? Nobody ever walks away!"], ["*", "You walked away with all your bitcoin. That is the only way to win this game."]] },
    walkLost: { at: "You walk away after losing", say: [["shark", "So soon? We have only just started, my friend."], ["*", "You walked away. It cost you {lost} sats, and not one more. That is the only way to win this game."]] },
    poor: { at: "You don't have enough sats", say: [["shark", "You don't have {stake} sats? Then we must stop here, my friend."], ["*", "He only plays for what he can take."]] },
    back: { at: "You come back after he has fleeced you", when: "One of these, in turn. He plays for your own Ooga bucks now.", one: [
      [["shark", "You came back! One day I will have a real table and a chair, and people will stand in a queue to pay me. What do you put down?"]],
      [["shark", "My friend, you came back! Your luck will be better today. What do you put down?"]]
    ] },
    after: { at: "You come back when the story is over", when: "He ran away from the cash box on the last evening.", say: [["shark", "At the stage? That was another man, my friend. Many people have a red shirt."]] },
    crowd2: { at: "The three winners when you come back", when: "One of these, in turn, while he moves the cards.", one: [[["auntie", "Have we met, my dear? I am only passing."]], [["office", "I am new here. It looks like an easy game."]], [["student", "I have never won so much in one day!"]]] },
    small: { at: "He lets you win a small one", when: "Now and then, never twice running.", say: [["shark", "You see? Your luck is back! Now put down more!"], ["*", "You win {stake} Ooga bucks."]] },
    lose2: { at: "You lose Ooga bucks", when: "One of these, in turn.", one: [[["shark", "So close! Nobody has ever been so close."]], [["shark", "Ah! One more, and you have it."]], [["shark", "You almost had me there, my friend!"]]] },
    his: { at: "What it cost", when: "After each of those.", say: [["*", "Your {stake} Ooga bucks are his."]] },
    none: { at: "You come back with no Ooga bucks", say: [["shark", "No Ooga bucks? Then come back when you have some, my friend."]] },
    spent: { at: "He has won your last Ooga bucks", say: [["*", "You have no Ooga bucks left."]] },
    byeFirst: { at: "You leave before you play", say: [["shark", "Another day, my friend! I am always here. Nearly always."]] },
    byeWalk: { at: "You leave after walking away", say: [["shark", "If everybody walked away like you, I would have to find a job."]] },
    byeBack: { at: "You leave after losing to him", say: [["shark", "Come back soon, my friend! Your luck is only resting."]] },
    trick: { at: "See how he does it", when: "The same game again, slowly. The page speaks, one line at a time.", say: [
      ["*", "This red ring stays on the red card, wherever it goes."],
      ["*", "With play money he is fair. The cards pass beside each other, and you win."],
      ["*", "With bitcoin he is not. The white ring is the card that you follow. Watch what happens now."],
      ["*", "One card lies on top of the other. For a moment you see only one."],
      ["*", "There he swaps them. You still follow your card, and the red one is the other."],
      ["*", "And if you do point at the red card?"],
      ["*", "He puts another card under it to turn it over, and swaps the two."],
      ["*", "Nobody can win this game. The only way to win is to walk away."]
    ] },
    watches: { at: "You notice the four watches", when: "Nobody says a word about the watches before this.", later: true, say: [
      ["you", "Four people, and four gold watches. It is the same watch four times."],
      ["shark", "A very popular watch, my friend. Somebody must be selling them."],
      ["auntie", "You have good eyes, my dear. Take your money and go home."],
      ["office", "He bought four. Twelve would have been cheaper."],
      ["student", "I told him to buy different ones!"]
    ] },
    known: { at: "You talk to the winners once you know", when: "One line each. From now on the game shows their names.", later: true, say: [
      ["auntie", "There is only newspaper in my bag, my dear. My feet hurt. I think I will go home early."],
      ["office", "I write down what everybody loses. One day somebody will ask me for the list."],
      ["student", "I will stop after my exams. I said that last year as well."]
    ] },
    elsewhere: { at: "You pass them somewhere else in the market", when: "They are strangers again. One line each.", later: true, say: [
      ["auntie", "Cards? You must be thinking of my sister, my dear."],
      ["office", "I have one of those faces. People always ask me where to pay."],
      ["student", "Sorry, I can't hear you. I am listening to music."],
      ["*", "Her headphones are not plugged into anything."]
    ] },
    board: {
      name: "Three Cards", title: "Three cards", rule: "One card is red. Keep your eye on it.", spots: ["Left card", "Middle card", "Right card"], cards: "The three cards",
      hear: "Hear what he says", first: "Play for {n} Ooga bucks", how: "See how he does it", again: "Play again", go: "Go on", next: "Next", put: "Put down {n}", putAll: "Put down all {n}", sats: "Put down {n} sats", walk: "Walk away"
    }
  };

  SK.gameWords = { people, table, achi, mora, yote, spar, shark };
})();
