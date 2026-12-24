# Playthrough corrections, 2026-12-24

Built on the `round1-test-rooms` branch on top of `69f1b19`. Not on `main`, so not in the live game.

**In short:** every correction asked for is in the game. Nobody has listened to the music and sounds in place yet, and nobody has played it start to finish. Those rows say so.

**How it was checked.** *Test* = an automatic test. *Seen* = looked at in the real game in a browser, usually by jumping to the spot. *Ear* = only a person listening can settle it.
Statuses: PASS, PARTIAL (built; part of the check needs a person or a real device), UNVERIFIED, BLOCKED, FAIL.

## A. Soundtrack

**What went wrong.** On 2026-12-23, commit `720670a` ("eight new songs") moved every level off the approved songs 01–08 and onto eight unapproved drafts. That was Claude's change. No song was lost: 01–08 are byte for byte the approved files.

| Where | Was playing | Plays now |
|---|---|---|
| Title, Cowichan Bay | 07 | 07 Window Seat B, unchanged |
| Office | 09 | 01 Window Seat A |
| Downtown Duncan | 10 | 02 Sidewalk Syncopation A |
| River | 11 | 03 Water Climbs the Branches A |
| Trees, and the closing credits | 12 | 04 Water Climbs the Branches B |
| Trestle | 13, then 15 | 05 Sidewalk Syncopation B |
| Owl | 14 | 06 Eyes Above the Switchback A |
| Bosses, Ember's landslide | 16 | 08 Eyes Above the Switchback B |
| Boat escape | 16 | 18, cut from 06 with drums, a low octave and a crash added |
| The whale at the pier | 17 | 19, cut from 07: a build, a breath of silence, then everything |
| The pink wall | nothing | a sting cut from 08's last big chord |

- Songs 09–17 are still in the folder and play nowhere.
- 18, 19 and the sting come from `tools/music/arrange.py`. No new tune was written and nothing was generated.
- **Missing:** no file on this Mac is named "Legendary S'mores Cat", so there is nothing to compare 01–08 against.
- **Needs Andrew's ear:** that 01–08 really are versions of that song, and whether 18, 19 and the sting are good enough.

## B. Every correction

| ID | Where | What changed | Main file | Checked by | Status |
|---|---|---|---|---|---|
| A01 | All levels | Cause found (above) | `music_loops.js` | File history, byte comparison | PASS |
| A02 | All levels | Only 01–08 and cuts from them can play | `music_loops.js` | Test. The link to Legendary S'mores Cat: Ear | UNVERIFIED |
| A03 | All levels | Downbeat drafts out of play | `music_loops.js` | Test for which files play. Mood: Ear | PARTIAL |
| A04 | All levels | Approved songs back in their places | `src/levels/*` | Test | PASS |
| A05 | All levels | All ten decode and loop; one song at a time; changes land on the beat | `audio.js` | `sound.mjs`, 4 of 4. Listening: Ear | PARTIAL |
| G01 | Duncan, Bay | Chosen people recognise him, once each, spaced out | `story.js` | Test, Seen | PASS |
| G02 | Everywhere | He never speaks; his captions are thoughts in brackets | `story.js` | Test | PASS |
| G03 | Everywhere | Nobody but Smudge notices Timbit | – | Read every new line | PASS |
| G04 | Every numbered level | Benches and pumps replaced by seven scenes with people or animals in them | `endings.js` | Test, Seen | PASS |
| G05 | Bosses, Bay | Films play on arrival, before he can move, once | `app.js` | Seen: Otter, Squirrel, Bay; coming back does not repeat them | PASS |
| G06 | – | See section C | – | – | PASS |
| G07 | Everywhere | Only our own characters; wrong Dexter film unused | `story_films.js` | Test | PASS |
| O01 | 1-1 | Table stands on legs | `painted_pieces.js` | Seen | PASS |
| O02 | Every Fairy | A small rising shiver of bells, once | `audio.js` | One cue per Fairy: code read. Sound: Ear | PARTIAL |
| O03 | 1-3 | Four shocked coworkers, papers coming down | `endings.js` | Seen | PASS |
| O04 | After Level 1 | Kept as it is. The film's own voice says "any minute" where the note said "soon" | – | Film left uncut | PASS |
| O05 | Office | Song 01 | `level1_office.js` | Test; Ear | PARTIAL |
| D01 | 2-1 | The library cat says "Oh my God, it's Smudge!" | `story.js` | Seen | PASS |
| D02 | Duncan | Seven other people, spread over five sections | `story.js` | Test | PASS |
| D03 | 2-3 | The raccoon says it too, under its own name | `story.js` | Seen | PASS |
| D04 | 2-5 | A giant rainbow; the street holds still for a moment, once each | `rainbow.js` | Test (speed kept, no repeat), Seen | PASS |
| D05 | 2-6 | Sting on the reveal | `get_smudged_1.mp3` | File loads. Timing and sound: Ear | PARTIAL |
| D06 | Duncan | Song 02 | `level2_downtown.js` | Test; Ear | PARTIAL |
| R01 | River | Each log was cut from a different part of the painting as it moved. Now it keeps the part it started with | `painted_pieces.js` | Seen, moving | PASS |
| R02 | River | The second Ember is a long walk further on | `river_long.js` | Seen | PASS |
| R03 | River, pools | Smudge has a reflection that follows his height | `dressing.js` | Seen | PASS |
| R04 | River | Salmon untouched | – | Seen | PASS |
| R05 | River | The four of them bail out a boat that isn't in the river | `endings.js` | Seen | PASS |
| R06 | River | Song 03 | `level3_river.js` | Test; Ear | PARTIAL |
| L01 | Log rooms | Painted logs with bark and sawn ends | `logs.js` | Seen | PASS |
| L02 | Otter, Squirrel | As G05. The Owl's film stays where it belongs, at the crash | `app.js` | Seen | PASS |
| L03 | Boat escape | Song 18 from the moment the sail fills to the far bank | `app.js` | Test for which song. Sound: Ear | PARTIAL |
| L04 | After the Otter | A deer: "He's kind of a jerk, isn't he?" The bank is longer, because the otter was still talking when the level ended | `river_long.js`, `story.js` | Test, Seen walking and running | PASS |
| L05 | Dexter's bridge | River life behind the puzzle | `crossing_view.js` | Seen | PASS |
| L06 | Dexter's bridge | Dexter: "Looks like Smudge has been here." | `words.js` | Test, Seen | PASS |
| T01 | – | Wrong Dexter never shown; file kept | `story_films.js` | Test | PASS |
| T02 | Trees | Branches grow out of a trunk, with a collar of bark | `bark.js`, `kit.js` | Test, Seen | PASS |
| T03 | Trees | Real climbing poses, facing the bark | `smudge_poses.js` | Seen | PASS |
| T04 | Trees | Springy branches repainted; the bounce is unchanged | `painted_pieces.js` | Seen | PASS |
| T05 | 4-2 | Room rebuilt; the Owl shadow is gone | `wonder_art.js` | Test, Seen | PASS |
| T06 | 4-3 | Bark, chips and leaves come down with him | `feedback.js` | Seen | PASS |
| T07 | 4-3 | Three longer, evenly spaced vines; he grabs on by himself | `physics.js`, `trees_long.js` | Test (finished from every lantern), Seen catching. How hard it feels needs a person | PARTIAL |
| T08 | 4-3 | Vines go up out of the picture; the extra part is only drawn | `bark.js` | Seen | PASS |
| S01 | 4-4 | Raccoon: "Careful up there. That squirrel's had far too much maple syrup." | `story.js` | Seen | PASS |
| S02 | 4-4 | The coworkers hang from vines, not neckties | `story.js` | Seen | PASS |
| S03 | 4-4 | Tiny coworkers under the feather removed. They were leftover scenery | `set_pieces.js` | Seen | PASS |
| S04 | 4-4 | He bats the tap, it clanks, turns and pours | `antics.js`, `feedback.js` | Seen | PASS |
| S05 | 4-4 | Ends at the squirrel's hoard | `endings.js` | Seen | PASS |
| Q01 | 4-5 | Syrup film on arrival | `app.js` | Seen | PASS |
| Q02 | 4-5 | A third branch to break, and more climb above it | `trees_long.js` | Test (finished from every lantern) | PASS |
| Q03 | 4-5 | The Owl sits above the way out, looking down | `trees_long.js` | Seen | PASS |
| Q04 | 4-5 | As he leaves, the camera goes up to it, then on | `app.js` | Seen | PASS |
| Q05 | 4-4 | Light clapping when he lands after the syrup throws him | `feedback.js` | Files load. In place: Ear | PARTIAL |
| C01 | Ember's part | "Ember and Dexter have to work together to catch up with Smudge." first | `words.js` | Test, Seen | PASS |
| C02 | Ember's part | A signal with two lamps, a cable to the gate, and a moving arm, so it doesn't rely on colour | `way_view.js` | Seen | PASS |
| C03 | Ember's part | Syrup pawprints all the way, and she says what they are | `way_view.js` | Seen | PASS |
| C04 | Ember's part | "There's Smudge!" as he comes into view | `words.js` | Seen | PASS |
| C05 | Ember's part | The bench and pump are gone; it ends on the two of them | `way_view.js` | Seen | PASS |
| M01 | Everywhere | Hold R2 or L2, or V or L, to run | `physics.js` | Seen: 185 to 241, which is 1.30 times | PASS |
| M02 | Everywhere | Raises the speed he is heading for; the jump is no higher | `physics.js` | Test | PASS |
| M03 | Everywhere | Letting go is normal again | `input.js` | Test; keys and a pretend controller in the game. A real controller was not tried | PARTIAL |
| P01 | 5 | Timbit points at the crows: wait for the wind, then go. It was "For once he hasn't got an idea" | `trestle_long.js` | Seen | PASS |
| P02 | 5-3 | Papers and ghost train untouched | – | Seen | PASS |
| P03 | 5-4 | Feather film as he leaves the woods, once, with sound | `story_films.js` | Test, Seen | PASS |
| W01 | 6 | Animals stand on something. The Owl stands to throw, or flies | `gimmicks.js` | Test, Seen | PASS |
| W02 | 6-1 | Crash, both down, a moment, Owl up first, takes him, film, flight | `owl_crash.js` | Test, Seen all the way to 6-2 | PASS |
| H01 | Timbit's part | Whale film before the cloud | `app.js` | Seen | PASS |
| H02 | Timbit's part | Everything stops; "Mrow?" and a meow | `clouds.js` | Test, Seen. The meow itself: Ear | PASS |
| H03 | Timbit's part | He looks, then rushes off | `clouds.js` | Test, Seen | PASS |
| H04 | Whale | Answered below | – | Looked at every whale picture | PASS |
| E01 | After Level 6 | Ember: "Smudge will be back, right?" Dexter: "He won't." | `level_stills.js` | Seen | PASS |
| B01 | Bay | Film before he can move | `app.js` | Seen | PASS |
| B02 | Bay | No hearts, and nothing there can hurt him | `app.js` | Seen | PASS |
| B03 | Bay | Five people, one at a time, all the way along | `story.js` | Test, Seen | PASS |
| B04 | Bay | Songs 07 and 19 | `epilogue.js` | Test; Ear | PARTIAL |
| B05 | Credits | "Timbit. Nobody else saw a thing." | `credits_roll.js` | Seen | PASS |

**H04, the whale.** The painted whale is a humpback: long pale flippers, throat grooves, bumps on the head, a small fin on a hump. Humpbacks do live off this coast. Nothing in the project names a species. The whale in Timbit's film is a cloud with the same flippers and grooves. Nothing was changed.

### The earlier "looks wrong" list

| What | Status |
|---|---|
| Knot-hole room and its shadow | PASS |
| The two Smudges on the title now match | PASS |
| The Owl is the blue crystal one everywhere, and warm light no longer turns it grey | PASS |
| Characters take the light of the room they are in | PASS |
| Pixel sizes match. The sky still enlarges for a moment as a level opens | PASS |
| Feet on the floor, and nothing cut off in mid-air, including two tree trunks and the syrup wave | PASS |
| No sticker over the title | PASS |
| Practice visits no longer change the real journey | PASS |

## C. Protected things

| What | State |
|---|---|
| Salmon, ghost train, blowing papers | Unchanged |
| Timbit's reflection | Unchanged; Smudge's is drawn alongside it |
| Whale | Same pictures and film |
| Approved songs | Same files, back in use |
| Character pictures | None redrawn. One Owl nest picture was cut from our own painting |
| Lanterns | Every one can still reach the way out (Test) |
| Fairies | Same rules; a new sound |
| Walking and jumping | Same numbers. New: Run, and catching a vine by himself |

## D. Changed files

- **New code:** `src/engine/finer.js`, `src/game/` `endings.js`, `logs.js`, `owl_crash.js`, `rainbow.js`
- **New sound and art:** songs 18 and 19, `get_smudged_1.mp3`, `owl_nest.png`
- **New tools and tests:** `tools/music/arrange.py`, `tools/play/survey.mjs`, `tests/test_corrections.mjs`
- **Order of films, the run, the camera, practice:** `app.js`, `src/engine/`, `src/game/story_films.js`, `cutaways.js`
- **Rooms:** `src/levels/`
- **How things are drawn:** `src/game/`
- **The parts between levels:** `src/interludes/`
- **Seven older tests** now expect the approved songs and the new button

## E. Checks

| Command | Result |
|---|---|
| `node --test tests/test_*.mjs` | 604 of 604 |
| `python3 -m unittest discover -s tests` | 8 of 8 |
| `python3 tools/build_manifest.py` | 595 files verified |
| `node tools/play/sound.mjs` | 4 of 4 |
| `node tools/play/story.mjs` | 5 of 5 |
| `node tools/play/ending.mjs` | Pier to credits, and sounds: both ok |

There is no build step for the browser game.

**Not done:** one unbroken play from the title to the credits, a real controller, a phone, and any listening.

## F. Still open

1. Listen to 01–08, 18, 19, the sting, the Fairy bells and the clapping.
2. Play the cedar vines and say whether they are still too hard.
3. Try Run on the real controller.
4. The Office film says "any minute", not "soon". Changing it would need a new recording.

## G. Second look, same day: eleven more things put right

| # | What | Now | Checked |
|---|---|---|---|
| 1 | Short posts on the trestle looked like stacked-stone figures | Plain squared timbers with an iron cap, cut from the painted beam | Seen |
| 2 | Nobody was told about Run | A sign in the first room shows the button. Touch has a RUN button: tap for on, tap for off, or hold | Test, Seen |
| 3 | Short freezes as new rock and furniture came into view | Made while the screen is still closed. Pictures made for the light are dropped between rooms | Measured in Safari's engine |
| 4 | Clicking on another window didn't pause | It does | Seen |
| 5 | The credits said "home by dark" after the snow | Dexter "Is still on the mountain". All three "Home by spring" | Test, Seen |
| 6 | People at the Bay explained the plot | Short, dry lines, including the ones that change with how he played | Read |
| 7 | The last line had two names and one voice | Dexter says it | Seen |
| 8 | Two company names | Developed by Stinky Weasel Entertainment, a division of Stinky Weasel Productions | Test, Seen |
| 9 | No dedication | Its own screen after everybody goes past, until a button is pressed. In the credits as well once the ending has been seen | Test, Seen |
| 9b | No sign-off from the company | The last shot of Andrew's new logo film plays after the dedication. The opening stamp is unchanged | Seen |
| 10 | Office posters over windows and the fridge | On clear wall, and they stay put when the view widens | Seen |
| 11 | Testing tools in Settings | Hidden. Shift+T with Settings open shows them | Seen |
