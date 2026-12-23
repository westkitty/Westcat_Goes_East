# The plan: three playable parts, 97 pieces of polish, and a bonus

Second version, 2026-12-23. It replaces the first one. It's built on `1f42986` in the test copy.

**Built 2026-12-23.** What was and wasn't checked: [MEANWHILE_REPORT.md](MEANWHILE_REPORT.md). Item by item: [POLISH_CHECKLIST.md](POLISH_CHECKLIST.md). The maps below are now drawn by the game itself.

**What changed since the first version**
- All your new pictures have arrived, and I've looked at every one. **Nothing more is needed.**
- I compared each part to games that do the same thing, and took what they learned.
- Each part now has a real layout, with a map: [Dexter](level_maps/dexter.jpg), [Ember](level_maps/ember.jpg), [Timbit](level_maps/timbit.jpg).
- Dexter's puzzle was tried out by computer before any of it was built.

---

## 1. What stays true

- Six numbered levels and the Bay. The new parts have no number. On screen they are called **Meanwhile**.
- Smudge is still the star. He doesn't speak.
- Only Smudge sees Timbit. Ember and Dexter never react to him.
- Dexter's sight is never mentioned, joked about or used, in words, pictures or rules.
- Dexter and Ember stay on the ground, Timbit floats.
- The film of the catch plays uncut. The last line and the credits stay as they are, with nothing after.
- Words go along the top. Everything reads with the sound off. No boss health bars. A miss costs 30 seconds at most.
- Smudge's own running and jumping numbers don't change.

## 2. The order of the story

```
River ─ the otter blows Smudge across ─ end card
   └─► MEANWHILE, DEXTER ─► the search film ─ "The map said there was a bridge."
Trees ─ squirrel, crown ─ end card
   └─► MEANWHILE, EMBER ─► the broken limbs ─ the picture
Trestle ─ as it is now
The Owl ─ "We'll wait right here at the lookout." ─ the flight ─ Prevost ─ the gust
   └─► MEANWHILE, NOBODY ─► the catch film ─ the flats ─ and on
```

**A new joke for free.** Dexter now builds *before* the search film. To finish, he has to pull up the bridge behind him. Then the four coworkers arrive, and the picture we already have says: *"The map said there was a bridge. The map is wet now."* Now we know why.

**How Ember and Dexter can still turn up later.** They talk to Smudge in the Trees, on the Trestle and at the start of the Owl. So it goes in threes: they catch up and he leaves; they catch up, only just, and he leaves; then they've had enough. *"We'll wait right here at the lookout."* This time he doesn't come back. The ending needs no changes.

Two small line edits join it up: Dexter under the cedar ("We built a bridge. Don't ask. I'll hold the tree.") and Ember at the start of the Trestle.

---

## 3. What other games taught us

I read about these; I haven't played them for this. Some designers' own talks weren't available to read, so where a lesson comes from a reviewer or a fan page, it says so.

| Game | What happened there | What we do about it |
|---|---|---|
| **A Monster's Expedition** (logs as bridges) | The makers put removing friction first. A reviewer praised undo and reset for taking the pressure off. Others said the hard ones could arrive too early | Undo as far back as you like. One new idea per crossing. The first is almost free |
| **Poly Bridge** (building bridges) | The first version could give a different result for the same bridge, so the makers wrote their own physics | No wobbly physics at all. The same bridge always gives the same answer |
| **World of Goo** | Hints come from signs left by somebody with opinions | Ember is the hint. She has opinions |
| **Captain Toad** (can't jump) | Only walking got dull, so they added a second thing to do. A reviewer felt the no-jumping never had a good reason | Dexter carries **and** lifts what's behind him. He doesn't jump because he's Dexter |
| **Lemmings, and the Mario minis** (walkers) | A simple walk that never changes is what makes it readable. Minis stop when you tap them | Dexter walks one way, at one speed, and obeys **Stop** and **Go** at once |
| **The Last Guardian** (a creature with its own mind) | Reviewers were split: it felt alive, but ignored orders drove people mad | He grumbles, but he never ignores you |
| **Ico** | A New York Times reviewer said her fragility is what made players care | We go the other way: he can't be hurt. You care because he's useful |
| **The Lost Vikings** | Dozens of little walkers became three characters, each needed by the others | Every machine needs them both |
| **Ori** (escapes) | Reviewers called the chases needlessly punishing. Later came an easy mode | Our two big rushes have resting places and can't be lost outright |
| **NiGHTS** (flying) | Full free flight tested as too hard, so it was put on hidden rails | Free flight, but in a soft lane that leans you back towards the way on |
| **Flower** (flying) | Too much freedom confused people. The camera had to show them where to look | The camera leans towards the next cloud worth touching |
| **Yoshi's Island** | A little flutter made the air much easier. No clocks | Timbit hovers when you let go. No clocks |
| **Whispy Woods, in Kirby** (a boss that blows) | You see each attack coming, the order can be learned, and what he throws is what you use | The cloud face works exactly like that |
| **It Takes Two** | Its director says a repeated idea stops being special | Each part has its own idea and drops it before it's worn out |
| **Paper Mario** (Peach between chapters) | Short parts as somebody else, with a different thing to do, ending on something that sets up the next chapter. They're still remembered | Ours are the same shape |

**The five things that matter most:** always the same result, never ignored, never lost, one idea each, and end on something that feeds the story.

---

## 4. Meanwhile, Dexter: the crossing

![Dexter's crossing](level_maps/dexter.jpg)

**About five minutes. A puzzle. No clock, no hearts, nothing to dodge.**

> Dexter: "Wonderful. He's taken the only reasonable way across."
> Ember: "I cannot believe that S'mores Cat just went ahead."
> Dexter: "Fine. We'll build another one."

**Controls.** Left and right walk. **Action** picks up or puts down. Holding something, left and right choose the place and a see-through copy shows it. **Dash** undoes. Pause has "Start this crossing again". On touch: tap a thing, then tap where it goes.

**The rules, and there are only three**
1. A log needs something under both ends.
2. It has to be long enough to reach.
3. Wood standing in fast water washes away. Stone doesn't.

A good place shows a solid outline. A bad one shows a sagging, broken outline. The shape says it, not only the colour. You can put it there anyway: it sags, Ember tests it with one paw and takes the paw back.

| Crossing | Width | What's there | What you work out |
|---|---|---|---|
| **1** | 240 | A tall flat rock, a low rock, a round rock. A long, a medium and a short log, and a pile of flat stones | A tall flat rock is enough. Or fix the low or round one with the stones |
| **2** | 288 | Fast water. A long and a medium log, a wooden frame, one very heavy stone | The frame has to stand in the calm behind the stone |
| **3** | 320 | Two rocks, three gaps, **one** log | The logs you need are the ones you just walked on |

**The big idea is in crossing 3.** While testing the puzzle, the computer found that Dexter can get over *alone* with the one log he's got, by lifting it from behind him and laying it in front, twice. It works. But Ember is left on the far side of the water.
> Ember: "Oh, good. Now there are two of you."

That is exactly what Smudge did to them. So Dexter goes back and does it properly. It's allowed, it's funny, and it's what the whole game is about.

**Checked by computer already** ([the solver](../tools/play/crossing_solver.py)): 120,000 moves tried, and every one could be taken back. There are 16 ways to build crossing 1 and 3 ways to build crossing 2, and from all 48 combinations crossing 3 can be finished for both of them.

**Help.** After a while with no progress Ember says something, then something plainer, then exactly what to do. Pause always offers to go past.

**The end.** Ember crosses quickly, as if it was hers. Dexter crosses slowly and stops in the middle to look at it. The empty raft drifts back and bumps the bank beside them. Dexter: "No."

---

## 5. Meanwhile, Ember: the way through

![Ember's way through](level_maps/ember.jpg)

**About six minutes, three parts, eleven moments. Fast, high and annoyed.**

**Ember** is quicker than Smudge: 215 against his 185, and she jumps about 159 across against his 130. She springs off walls and dashes once in the air. She has her own numbers, so his are never touched. **Action** swats latches, ropes and wedges.

**Dexter** walks the low road at a steady pace.
- **One button tells him Stop or Go**, from anywhere, and he does it at once. ("Fine.")
- If the way isn't ready, he waits by himself, sits, and a picture over his head shows what he needs.
- He can't be hurt or lost. If he's off the screen, a small portrait at the edge shows where he is and what he's doing.
- He speeds up when she's well ahead, so you never stand about.

| Part | One idea | How it grows |
|---|---|---|
| **1. The gully** (1 to 3) | They open the way for each other | A log for him. A gate for her. Then the see-saw, where **Stop** lifts her |
| **2. Two roads** (4 to 7) | There's only one of everything | One branch, two roads. One lift, two baskets. One rope, and a crow has it. Then two real ways on |
| **3. The slope** (8 to 11) | **When he walks, the hill moves** | Stop him to climb. Let him go to bring a log to her. Then ride a log that only moves while he does |

Part 3 is the part I'm most pleased with. The same button you learned for a see-saw becomes a way to stop and start the whole hillside.

**The big finish.** The hill lets go on its own. They both run. There's a dead cedar at the edge of the ravine. She springs on one end, he leans on the other, it falls across, and the logs go over behind them.

**What they say.** One line when something *new* happens. Never on a miss, never twice.
> Ember: "He sees one interesting thing and suddenly the rest of us cease to exist."
> Dexter: "Spectacular. Another scenic inconvenience."
> Ember: "If he calls this an adventure, I'm going to have words with him."

They pass a paw print with rain already in it. *"How old is that?" "Old."*

**The end.** The trees open on the trestle. Far out on it, a very small cat. They sit down for exactly one second. Then they run.

---

## 6. Meanwhile, nobody: Timbit in the clouds

![Timbit in the clouds](level_maps/timbit.jpg)

**About six minutes, three parts. Flying, not jumping.**

**When.** The gust plays as it does now and Smudge goes off the mountain. Dark. Then bright blue, and quiet: *a few minutes earlier*.

**How he flies.** Any direction, soft to start and soft to stop. Let go and he hovers. **Dash** is a whirl of the tail. **Action** hooks on with his tail: a goose, a kite, a branch. No hearts. A bump spins him and costs a little height, and rising air is always below to lift him back.

**His one idea: clouds become things.** He's imaginary, so the sky does what he imagines. Fly through a cloud and it turns into something, and **each thing does something**:

| It becomes | And it |
|---|---|
| a doughnut | gives you a push through the middle |
| a teapot | steams, and lifts you |
| an office chair | spins you and throws you where you let go |
| a fish | swims a wavy line, and you can sit on it |
| a very small donkey | will not move, and blocks the wind |
| a sleeping cat | is a soft place to rest, and a lantern |

In the first version these were only things to collect. Now they're the level.

| Part | What happens |
|---|---|
| **1. Whimsical clouds** | Learn all six, one at a time, with geese to hitch a ride on |
| **2. The cloud face** | It fills the way on. It breathes in, holds, blows, rests, always in the same order. Its cheeks show which wind is coming. Dodge the blow, **ride the breath in**, and tickle its nose. Three times |
| **3. The rescue** | Dark, rain, the same clouds and winds, now needed quickly |

**The sneeze turns the level round.** The third tickle is a real sneeze, and it blows Timbit all the way back the way he came, down into the storm. So the last part flies **left**. In the catch film, Timbit comes in from the upper right, moving left. Now the game hands over to it in exactly that place.

At the moment of the sneeze, two enormous wings beat somewhere above. It's the same gust, from the other side.

**The last minute.** Smudge falls slowly, turning, in and out of cloud. You see him, lose him, see him closer. Drift wide and the air lifts you both for another go a few seconds back. Then the film, uncut.

---

## 7. Your new pictures

46 files: two versions of each of the 23. I picked one of each. The other versions stay where they are.

| | Verdict |
|---|---|
| **Ready to use** | River, gully, slope, all three skies, logs, supports, latch and gate and branch and weight, dead cedar, crow, cloud shapes, cloud face, winds, geese and branches, rising air, boss leftovers, menu parts, walking people |
| **Needs a small fix from me** | Stone tops made flat for walking. Winds turned round so they blow left. The storm turned round so the light is where he's going. The wobbling stack cut free of its desk. The three "Meanwhile" pictures cut apart |
| **Not used as they are** | The moving water: it's bright blue with hard edges and our river is green. I'll keep our own water and only take the white streaks. The trap pictures show somebody's leg, and it isn't one of our four, so I'll use the steps without the leg |
| **A nice surprise** | Both versions of the walking people are good, so the crowd gets twelve people instead of six |

---

## 8. How it's built

- **`src/interludes/`**: a file of rules for each part with no drawing in it, so the computer can play it; a file of drawing for each; and one that says where each sits in the story.
- **Not in the list of levels.** Saves, records, fish and the map count levels by position. A new one in the middle would shift every old save.
- **While somebody else is playing**, all of Smudge's extras are off: hats, wet fur, duckling, thoughts, hearts, the Fairy.
- **Saving.** One new piece of the save: which part, how far, and what's been placed. Saved going in, at every lantern, at every placed log, and coming out. Old saves don't have it and carry on as before. A journey already past one of these isn't pulled back; it's waiting in Extras.
- **The catch film** is marked as next only when Timbit's part is finished, so closing the game in the clouds brings you back to the clouds.
- **Extras → Meanwhile**: each one on its own, once you've finished it. Playing it there changes nothing in the journey.
- **Also in:** controller, keyboard, touch, less motion, high contrast, caption sizes, game speed, the Checks page.
- **Test tools** live in the project this time, in `tools/play/`.

## 9. The phases

Each ends the same way: the checks run, the computer plays it, I look at pictures of it, it's committed, and the Dock app is rebuilt. Pushes go to the test branch. **A push to `main` would publish the live game, so that waits for you.**

| Phase | What |
|---|---|
| **0. Ready** | Test tools, the new save piece, the new pictures cut out, the six flaws I could already see |
| **1. Three plain rooms** | Building, Stop and Go, and flying. Grey boxes, real characters. If one doesn't work, I change it before going on, and say so |
| **2. Dexter** | The crossing |
| **3. Ember** | The way through |
| **4. Timbit** | The clouds |
| **5. Joined up** | Story order, saves, Extras, the small line edits, the ending checked |
| **6. Clean edges and light** | 16 items |
| **7. Movement, touch and camera** | 25 items |
| **8. Bosses, people and the first five minutes** | 18 items |
| **9. Menus, words and comfort** | 18 items |
| **10. Sound and films** | 8 items |
| **11. Lighter, tougher, last look** | 6 items |
| **12. The bonus** | "Not My Fault" |

---

## 10. The polish, one by one

These numbers are for the polish ideas, not the pictures. 1 to 25 are the list from when you asked me to update the live page, 26 to 50 the "absolutely polish" list, and 51 to 100 the fifty.

### Phase 0
| # | What | How |
|---|---|---|
| 26 | Room name touching the top bar | Move it down a line, and check it at every screen size |
| 27 | Level title over clutter | A quiet painted band behind it, and the title waits until the view is clear |
| 28 | Setup button jammed | Same gap as everywhere else |
| 29 | Plain browser controls | Our own tick box, slider and list, still real controls underneath |
| 30 | Salmon Run's square water | A rounded lip, foam and a spill at every step |
| 31 | Signpost dots on Smudge | Over the post, behind him |

### Phase 6: clean edges and light
| # | What | How |
|---|---|---|
| 16 | Quieter backgrounds behind the action | Measure how busy the picture is behind the path at all 69 lanterns. Soften the worst |
| 17 | One star per screen | Look at the same 69 and remove what competes |
| 19 | Weather that arrives | Rain shows on the hills first, then crosses to him |
| 32 | No cut-off tops | The computer finds art that ends inside the picture. I fix each one |
| 33 | Feet on the floor | Extend the check that already does this for Ember and Dexter to everybody |
| 34 | Things in the right order | One written drawing order, checked |
| 35 | Seams | Compare the edges of every repeating background |
| 36 | One shadow style | One function draws them all |
| 51 | His eyes catch the light | Two pixels in dark rooms |
| 57 | His coat takes the colour of the light | A light wash by place and hour |
| 71 | Lamps light what's near | Warm edge on ground and faces |
| 72 | Dust in sunbeams | Indoors only |
| 73 | Breath in the cold | On the mountain, everybody's |
| 74 | Puddles show the real sky | Take the colour from the hour |
| 75 | Hills fade evenly | One rule for haze by distance |
| 76 | His outline stays clear at night | Measure it, and lift the edge where it's lost |

### Phase 7: movement, touch and camera
| # | What | How |
|---|---|---|
| 6 | Weight | Sinks into sofas, bends thin branches. Looks only, so nothing plays differently |
| 7 | Better wall and ledge poses | Made from his own painted sheet, or left alone if they don't look like him |
| 8 | A trick for experts | A rhythm leap. **Dropped if it breaks any room** |
| 37 | Nothing pops in or out | A short ease on everything that appears |
| 38 | Steadier camera | Record it through every room and remove jitters |
| 39 | Nothing sways in step | Each starts at its own moment |
| 40 | Every loop checked | Compare last and first pictures of each |
| 52 | Uneven blinks | Never on a beat |
| 53 | Whiskers twitch first | Just before something happens near him |
| 54 | Landing matches the fall | Three sizes |
| 55 | Tail shows his mood | While he stands |
| 56 | He squints | Wind, rain, bright sun |
| 58 | He notices people | He turns his head to whoever is talking |
| 59 | Every press answers at once | Time from press to picture, for every move |
| 60 | Fish wobble as he passes | |
| 61 | Doors and curtains move | When he brushes by |
| 62 | Boards creak and dip first | |
| 63 | Bounces squash the thing | |
| 64 | Hits push the right way | Away from where they came |
| 65 | Bits settle | They come to rest and fade much later |
| 66 | More ahead than behind | |
| 67 | A look down before a drop | |
| 68 | Hold still in small rooms | |
| 69 | Next goal in view | At every lantern |
| 70 | Shake by size | Never while there are words to read |

### Phase 8: bosses, people and the first five minutes
| # | What | How |
|---|---|---|
| 1 | Teach without signs | Something else does each move first. Signs stay as backup |
| 2 | A laugh in 20 seconds | One thing on the first desk that wants to be knocked off |
| 9 | Passing and beating end differently | A short scene each, for all three bosses |
| 10 | One surprise near the end | Each boss breaks its own pattern once |
| 11 | They remember you | How they greet you on a rematch |
| 12 | Use the room against them | Eggplant crates, a syrup tap, a crystal. Helps, never needed |
| 18 | Better crowds | Different heights, walks and timing |
| 77 | Bosses breathe | |
| 78 | Eyes follow him | |
| 79 | A held pause at the end | |
| 80 | Debris clears | Before control returns |
| 81 | A clean last picture | For every big moment |
| 82 | The way out is obvious | |
| 83 | Coworkers react to each other | |
| 84 | Mouths move only when talking | |
| 85 | Birds go one at a time | |
| 86 | Animals turn properly | A turn, not a flip |
| 87 | Nobody inside a wall | Checked by the computer |

### Phase 9: menus, words and comfort
| # | What | How |
|---|---|---|
| 3 | Play while it loads | Bat things about on the map |
| 4 | Skip what you've seen | One long press, only for films already watched |
| 20 | Change controller buttons | Same screen as the keys |
| 21 | One-handed play | He runs, one button does the rest. The computer must finish every room this way |
| 22 | Spoken menus | Every screen, with the Mac's own screen reader |
| 42 | One voice | Read every line together |
| 43 | No lone words | At any text size |
| 44 | Same spacing | One set of sizes for every menu |
| 45 | The menu remembers | Back returns to where you were |
| 46 | Every button answers the same | |
| 88 | The highlight glides | |
| 89 | Numbers line up | |
| 90 | Sliders sound at their level | |
| 91 | Pause never jolts | |
| 92 | Grey things say why | |
| 93 | The safe answer first | |
| 94 | One border | |
| 95 | Captions long enough to read twice | Measured by word count |

### Phase 10: sound and films
| # | What | How |
|---|---|---|
| 14 | Songs change on the beat | We know each song's speed, so wait for the bar |
| 41 | Films meet play smoothly | Match light and colour at the cut |
| 47 | No clicks | The computer looks for sudden stops in every sound |
| 48 | Sound meets picture | Measured to the frame |
| 49 | Fewer repeats | A limit on each noise |
| 96 | Captions meet voices | Timed against the films' own sound |
| 97 | Films equally loud | Set when played. The files aren't changed |
| 98 | A good last frame | Pick it for each film |

### Phase 11: lighter, tougher, last look
| # | What | How |
|---|---|---|
| 23 | A lighter download | Smaller *copies* of the films, whole and uncut, compared side by side. Originals kept |
| 24 | Play offline | Add to a phone's home screen. Needs the live page, so it's built here and only tested locally until you publish |
| 25 | A link preview | Cover art, name, one line |
| 50 | Frame by frame | Every big moment, entrance and ending |
| 99 | An hour as smooth as a minute | An hour's run by the computer, watching memory |
| 100 | Something sensible when a file fails | Block each file in turn |

### Left out, because they need a person
| # | What | What it would take |
|---|---|---|
| 5 | Jump tuning | You playing about 50 jumps with playtest notes on |
| 13 | Real cat sounds | Recording a cat |
| 15 | A listening pass | Your ears, about 20 minutes |

---

## 11. The bonus: "Not My Fault"

Your trap idea, kept in Extras so the search scenes stay quick. One screen: set three or four things on a path, then watch the four walk into it. No losing, and nobody is hurt.

So far Timbit is only in Smudge's head and never moves real things. In Extras this is simply *Smudge's version of events*, so the story keeps its secret.

---

## 12. What could go wrong

| Risk | What I'll do |
|---|---|
| They slow Smudge's journey | About six minutes each at most, between levels, and Pause can go past them |
| Crossing 3 stumps people | Ember's three hints, the last one plain |
| Stop and Go is one button too many | It's the first thing tried in phase 1. If it's fussy, he stops by himself more often |
| Flying feels slippery | Also phase 1, with a steadier option |
| Six cloud things are too many at once | They come one at a time, and only three are needed in the storm |
| The new save piece damages a journey | Tested with old saves, half-done ones and broken ones |
| Changes upset old rooms | The computer replays all 29 parts after every phase |
| 97 small things blur into noise | Anything that doesn't look better side by side comes out again |

## 13. How we'll know it's finished

The computer must do all of this with ordinary button presses:
- **Dexter:** build it wrong, undo, start again, try to leave Ember behind, finish, and see both walk across.
- **Ember:** all eleven moments, Dexter waiting safely at each blocked place, a miss and a return.
- **Timbit:** all three parts, the cloud face, a missed approach, then the catch.
- Close and reopen the game in the middle of each one.
- The whole journey, start to credits, with the ending as it is today.
- The same on keyboard, controller and touch.

Every report says plainly which was: read in the code, played by the computer, seen in a browser, or done on a real phone or controller. Whether it's **fun** only people can say.

---

## 14. Where the lessons came from

- A Monster's Expedition: [the makers, Game Developer](https://www.gamedeveloper.com/game-platforms/the-relaxing-open-world-puzzle-design-of-i-a-monster-s-expedition-i-), [reviews, Wikipedia](https://en.wikipedia.org/wiki/A_Monster%27s_Expedition)
- Poly Bridge: [its technical director, TechRadar, in German](https://global.techradar.com/de-de/features/poly-bridge-im-gesprach-mit-dem-technical-director)
- World of Goo: [Wikipedia](https://en.wikipedia.org/wiki/World_of_Goo)
- Captain Toad: [Wikipedia](https://en.wikipedia.org/wiki/Captain_Toad:_Treasure_Tracker)
- Lemmings: [Wikipedia](https://en.wikipedia.org/wiki/Lemmings_(video_game)). The Mario minis: [fan wiki](https://www.mariowiki.com/Mario_vs._Donkey_Kong:_March_of_the_Minis)
- The Last Guardian: [Wikipedia](https://en.wikipedia.org/wiki/The_Last_Guardian). Ico: [Wikipedia](https://en.wikipedia.org/wiki/Ico)
- The Lost Vikings: [Wikipedia](https://en.wikipedia.org/wiki/The_Lost_Vikings)
- Ori: [Wikipedia](https://en.wikipedia.org/wiki/Ori_and_the_Blind_Forest)
- NiGHTS: [Wikipedia](https://en.wikipedia.org/wiki/Nights_into_Dreams). Flower: [Wikipedia](https://en.wikipedia.org/wiki/Flower_(video_game))
- Yoshi's Island: [Wikipedia](https://en.wikipedia.org/wiki/Yoshi%27s_Island)
- Whispy Woods: [fan wiki](https://wikirby.com/wiki/Whispy_Woods)
- It Takes Two: [Wikipedia](https://en.wikipedia.org/wiki/It_Takes_Two_(video_game)). Paper Mario: [Wikipedia](https://en.wikipedia.org/wiki/Paper_Mario_(video_game))
