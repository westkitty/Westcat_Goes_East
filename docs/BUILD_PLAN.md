# The build plan

Written 2026-12-23, after looking at all 90 delivered pictures. All ten phases were built the same day. What is and isn't finished is in `POLISH_CHECKLIST.md`.

- **What we're making** is in `SHOWSTOPPER_PLAN.md`: 13 requests, the opening stamp, the Timbit clip, 10 new big moments and 125 pieces of polish. All of it is in.
- **This page is how and in what order.** Numbers like *P12* are polish items there. Numbers like *A12* are pictures on the two Spark lists.
- All work happens in the test copy, `Westcat_Goes_East_2026_round1`. The original folder and the live game aren't touched.

## 1. What arrived

All 90 pictures, matching all 70 items on both lists, plus the stamp video. The otter, the squirrel and the Owl each keep one style across every sheet. A trial cut-out of four sheets came out clean at game size.

| Picture | Problem | What I'll do |
|---|---|---|
| Postcard 1, office tower (A36) | It's a forest dock with a ferry, not an office tower | Make the Office postcard from the big office-window view (A47, no. 1), which is right |
| Lookout at dusk, night and snow (A31, A32, A33) | Three different places. The snowy one even has a fence and a bench. Ember and Dexter have to be in the *same* spot or the joke dies | Use the dusk picture for all three. Repaint its light for night (moon, stars, town lights) and lay snow on it. Use the other two as ordinary background views |
| Hero poster on the notice board (A68) | Has garbled fake lettering | Paint over the letters with plain bars |
| Fog train, glass and bubbles (A20, A63, A40) | The pink background shows through see-through parts | Remove the pink and put back pale blue |
| Eggplants (A1, A2, A25, A56, A60) | Purple is close to the pink background, so it greys when cut out | Protect purple, so the eggplant stays gloriously purple |
| Feather headband (A58) | Looks like a First Nations headdress, which isn't ours to joke with | Leave it out. 23 hats instead of 24 |
| Cat sticker (A64) | It's a brown tabby, not Smudge | Recolour to Smudge's cream and dark brown |
| Secrets, traffic and transport sheets (A28, A29, A30, A50, A57) | Not spread evenly over the sheet, and transport has four columns, not two | Cut by finding each drawing, not by assuming a grid. The extra transport steps make better animation |
| Everything | Two different pixel sizes, saved as JPEG | Shrink each to one game pixel size, clean the edges and give them the game's dark outline |

No new art is needed from Spark. Anything missing is made from what we have.

## 2. How it stays solid

These rules hold in every phase:

- **Rules and looks stay apart.** Boss brains and big-moment rules go in the files the scripted players also run, so the computer can play every room. Pictures and sound go in separate files.
- **Existing saves keep working.** New things are added with safe defaults. Your current journey becomes save slot 1, and a copy is kept before anything is converted.
- **Smudge handles exactly as he does now.** No change to speed, jump or gravity.
- **Your standing rules hold:** no boss health bars, no required hits, a miss costs 30 seconds at most, no strobing, words at the top, everything reads with the sound off, Smudge keeps his painted sprite, only he sees Timbit, the last line stays last.
- **Less motion, high contrast and slower speed** apply to everything new.
- **Size.** The game is 103 MB now. New pictures are saved at game size, so the target is under 145 MB in total, with each place loading only its own.

Each phase ends the same way: the full set of checks, the computer plays the whole game, I look at pictures of every changed room, the Dock app is rebuilt, and you get pictures and a short note on what to try. If a room isn't fun, I say so before decorating it.

## 3. Shared parts

Many of the 125 ideas are really the same few machines. Building these once is what makes the rest possible.

| Part | What it does | Used by |
|---|---|---|
| **Art cutter** `tools/cut_spark_art.py` | Turns the 90 pictures into game art, the same way every time | Everything |
| **Sheet player** `src/game/sheets.js` | Plays any sheet as an animation, with feet on the floor | Bosses, animals, people, effects |
| **Effects** `src/game/effects.js` | Drawn smoke, splashes, sparks, glows, leaves, loose pieces | Every room |
| **Director** `src/game/director.js` | Close-ups, black bars, zoom, slow motion, the held breath before a big moment, rumble and the music hit, all from one short script | Bosses, showstoppers, arrivals |
| **Boss scripts** `src/game/boss_brains.js` | Parts of a fight, tells, attacks, being tired, getting smug | Otter, squirrel, Owl, rematches |
| **What he did** `src/game/deeds.js` | Remembers small things: what he broke, dodged, sat on, who he was kind to | Dialogue, notice boards, photographs, coworkers |
| **Collection** `src/game/collection.js` | Secrets, hats, stickers, medals, photos and souvenirs in one place in the save | Rewards and Extras |
| **Mixer** in `src/engine/audio.js` | Direction, echo, what gets heard first, the beat of the song | Sound, swaying lamps |

## 4. The phases

### Phase 0. Cut the art
Cut, clean, shrink and name all 90 (A1 to A70), fix the problems in section 1, register each file, and make one contact sheet showing everything on a game background. **You get the contact sheet.**

*Done when:* every picture passes the file check and none has a pink edge.

### Phase 1. The things you reported
- **Opening stamp**, every launch, full length, a press skips. The old TV shrinks to a dot that becomes the lit office window (P26).
- **Right Timbit clip** in, brown-owl film out. The gust happens in the game with our Owl first.
- **Blur** off every scene, including the last one.
- **Press to move on** for every story scene. The final Ember and Dexter line waits too.
- **All eight songs** in, one per place and one for bosses, with today's tracks for quieter rooms. Volumes matched, loops checked, song name shown.
- **Camera flash** (P1, A34) and the **real owl shadow** (A12), which bends over ledges and grows as it drops.

*Done when:* the whole story can be watched on the controller alone, sharp, with nothing moving on by itself.

### Phase 2. Build the shared parts
- Picture: slow motion (P4), pull-outs (P5), black bars (P31), soft far hills in close-ups (P32), a camera that hints (P33), drawn effects (P111, A37 to A40), better landings (P9), better water (P72), fog that curls round him (P73).
- Sound: music that knows the room (P16), silence before big moments (P17), footsteps per surface (P19), a musical hit for each big moment (P43), sound that fits the space (P44), direction (P75), a proper mix (P76), no repeats (P77), a late-night setting (P80), a world that sways to the beat (P115).
- Hands: rumble with character (P10), light bar colours on the Mac app (P11).

*Done when:* the seven big moments already in the game run through the Director and look better than before.

### Phase 3. The bosses
All three get a home (P107, A41 to A43), a close-up with a carved nameplate (P109, A3, A6, A10, A11, A66), clues two rooms early (P108, A60), clear tells (P40), a place that changes during the fight (P39), quiet mercy after three misses (P41), a voice (P18), a reaction to being passed (P13), a song that ends on its last chord (P78), a proper reaction from Smudge to each hazard (P64), and a cameo later (P42).

**Eggplant Otter** (Koksilah Crossing; A1, A2, A25)
1. *Showing off.* Runs, hops, belly-slides. Single puffs and low gusts.
2. *Annoyed.* Three blasts at high, low, high. Then the eggplant swing. Then a whirlwind that follows you.
3. *The big breath.* After three dodged rounds the raft drifts in. Climb on, he swells up like a balloon, and he blows you across the whole river.

After every round he's out of puff: walk past or bonk him. Hits still finish him, but then you have to cross on the logs the slow way.

**Maple Syrup Squirrel** (The Crown; A4, A5, A26)
1. *Up the tree.* Runs round the trunk, leaps limb to limb, throws syrup.
2. *Tail slam.* Leaves sticky patches that stay. You can slide on fresh ones.
3. *The roll.* He spins at you. Get him to roll into his own syrup, he glues himself down, and you stroll past.

**Crystalline Owl** (Tzouhalem, Prevost, Estuary; A7, A8, A9, A27)
- *Tzouhalem:* the shadow hunts you, it dives, you make it miss. Eyes follow you from far away.
- *Prevost:* crystal throws you can send back, wing gusts, a scream that shakes the picture. Storm close-up.
- *Estuary:* worn out, sitting like a round ball. You walk past. It bows.

*Done when:* scripted players clear each boss both ways, by passing and by hitting, and no fight can trap anyone.

### Phase 4. The showstoppers
Each lasts 15 to 30 seconds and can't be failed. Breakable pieces come from A62 (P67).

| Moment | Where | What you do | Art |
|---|---|---|---|
| **The Domino Floor** | Office, between the break room and the elevator | Nudge one wall, then run along the tops of forty as they fall | A13, A14 |
| **The Runaway Caboose** | Duncan, after the plaza | Ride the roof through town, ducking signs, jumping awnings | A15 |
| **The Salmon Run** | The Rapids | Hop up the falls on the backs of leaping salmon | A16, A17 |
| **The Last Breath** | Koksilah Crossing | Steer the raft as the otter blows you home | A25 |
| **The Syrup Flood** | Trees, after the Syrup Canopy | Ride a slab of bark down round the cedar on a syrup wave | A18, A19 |
| **The Fog Train** | Trestle, just after the Paper Gale | Stand still. It goes through him. Nobody says a word | A20 |
| **The Eclipse** | Tzouhalem | Cross a dark ridge by crystal light with two eyes above | A21 |
| **The Dive** | Prevost, before the gust | Run down the mountain as the ledges break behind you | A7, A27 |
| **Lantern Night** | Along the Bay dock | Every step lights the water | A23, A24 |
| **The Whale** | The end of the pier | It breaches. Everyone is soaked but him | A22 |

The Throw stays as it is and can't be failed. The Fog Train comes after the loudest part of the Trestle so the quiet lands.

*Done when:* every place has at least two, each one runs smoothly, and the ending still feels quiet.

### Phase 5. Smudge and everyone else
- **Smudge:** real starts, stops and turns (P61), wet, dusty and sticky (P7), footprints (P8), grabbing an edge he just missed without changing his jump (P12), wind in his fur (P35), tired and proud (P36), sitting on things (P37), a touch of his own for every coat (P38), his own way in and out of each level (P65), Flow (P51), near misses that count (P14), fish that sing (P15), purring in time (P45).
- **New Smudge jokes:** dreams (P116, A55), picture thoughts (P117, A56), hats (P118, A58), petting (P119), the duckling (P106, A54).
- **Everybody:** ears, ties and scarves that follow (P62), wind-up and settle on moving things (P63), three expressions each (P66). Street people come from A51. The coworkers and Bay folk are made from their own art.

*Done when:* he never snaps between poses, and hats stay on his head in every one of them.

### Phase 6. The places
One place at a time, Office to Bay. Each gets the same list:
- A pacing pass: teach, test, twist, move on (P53), a high road (P52), a quiet room (P105) and an instant retry (P54).
- Its own time of day in one long day (P68, A48), its own colours (P69), moving light and clouds (P6, A49).
- A postcard arrival (P2, A36), a slow look across (P113), and one big view (P70, A47).
- Ground details (P112, A44, A45), wild animals (P101, A46), rare sights (P103), lamps that come on (P104), yowl answers (P56), the ball of yarn (P55, A53).
- A matching pass so nothing looks borrowed (P74).
- Duncan also gets traffic and people (P71, A50, A51) and windows to peer into (P102, A52).

*Done when:* the computer can clear every room by both roads, and nothing traps you.

### Phase 7. Secrets and story
- **21 secrets**, three per place (A28, A29, A30), with a glint, Smudge's glance, "Secrets 1 of 3" on the pause map and a clue on the end card.
- **Ember and Dexter, left behind:** staying on Prevost, the lookout at dusk before the Bay, then night, then snow, then their line (A31 to A33), and their empty places beside him at the Bay (P46).
- **The coworkers:** always somewhere behind (P20), a running gag each (P81), terrible transport (P120, A57), lost belongings (P47, A61), a wrong map (P122), a meeting that keeps moving (P84), motivational posters (P121, A59).
- **A world that noticed:** what you did stays done (P21), passers-by mention it (P22), Ember and Dexter mention it (P83), notice boards change (P86, A68), the photograph shows your Smudge (P87).
- **Quiet threads:** Timbit at the edge of the picture (P82), the Fairy's own story (P85), "Previously, on Smudge" (P29).

*Done when:* somebody new can say who got left behind and why it's funny.

### Phase 8. Rewards and Extras
- End card stamps (P3, A35), paw medals (P59, A67), souvenirs (P89, A63), stickers (P90, A64), fish shop at the Bay (P88), mural (P123, A65), offended boss portraits (P110).
- Extras: gallery (P23), showstopper list (P24), photo album (P91), found-so-far page (P92), making-of (P93), remix rooms (P57), boss rematches (P58).
- Title clips of moments you've seen (P28), a second journey (P60), credits with everybody you met (P25).

*Done when:* everything earned survives closing and reopening the game, and nothing in Extras can change your journey.

### Phase 9. Menus and comfort
- A title that shows where you are (P27), cover art and Dock icon (P125, A70), the game's own lettering (P114), painted valley map (P124, A69), menu pieces (A67), menu sounds in tune (P79), a trotting loading screen (P30).
- Three save slots and a saving paw print (P50), 20-second setup (P98), photo button (P34), easy-read lettering (P48), shape as well as colour on every danger (P49), sharp at any size with a painted border (P95), button pictures that follow your hands (P96), movable touch buttons (P97).

*Done when:* the whole game, menus included, works with only the controller, only the keyboard, or only touch.

### Phase 10. The finish
- No hitches (P94): measured on your MacBook here. The phone reading needs your phone.
- A full playthrough by the computer, then one by you.
- Five people play (P99). I'll have the notes sheet ready. **You find the five people**, then I fix the ten worst spots.
- A one-minute trailer cut from the real game (P100), kept here.
- Final check against the full list of 125, with every item marked done, changed or not done.

## 5. The hard parts

| Risk | How I'll handle it |
|---|---|
| So much spectacle that it gets tiring | One quiet room after every big moment. The pacing pass can remove things |
| Bosses become too hard | Every attack starts slow and clear, and quiet mercy after three misses |
| Slow on phones | Each place loads its own art. "Plainer and quicker" drops effects first |
| Save slots damage a journey | Copy first, convert second, and check with old saves |
| The Bay goes sunset, night, sunset | Lantern Night fades to first light, so the ending comes at dawn and not back at sunset. Ember and Dexter's lookout still runs dusk, night, snow |
| Changes to rooms break others | The computer replays all of them after every phase |

## 6. What only you can do
Play it after phases 1, 3, 4 and 10. Find five people. Lend a phone for one reading. Decide when any of this gets pushed or goes live.
