# The three Meanwhile parts, and the hundred: what was built and what was checked

2026-12-23, test copy, branch `round1-test-rooms`. The live game was not touched.

## Where they come in the story

```
1 Office ─ film ─ 2 Duncan ─ flash ─ 3 River ─ otter ─ end card
   └► MEANWHILE, DEXTER ─► search film ("The map said there was a bridge.")
4 Trees ─ squirrel ─ end card
   └► MEANWHILE, EMBER ─► the broken limbs ─ the picture
5 Trestle ─ flash ─ 6 Owl: Tzouhalem ─ Prevost ─ the gust
   └► MEANWHILE, NOBODY ─► the catch film ─ the flats ─ 7 the Bay ─ the end
```

None has a number, changes the count of levels or gives a Fairy. Each can be left halfway and come back to, gone past from Pause, and played again from Extras. "Not My Fault" is in Extras after the ending.

Maps: [Dexter](level_maps/dexter.jpg), [Ember](level_maps/ember.jpg), [Timbit](level_maps/timbit.jpg). Remake them with `node tools/play/maps.mjs 8792 docs/level_maps`.

## Four separate results for each room

An empty box means it wasn't done.

| Room | Script pass | Simulated result | Browser run | Physical device |
|---|---|---|---|---|
| Dexter, first crossing | Pass | Dexter and Ember both get over | The part it belongs to was played or gone past by script in the real game | |
| Dexter, second crossing | Pass | Dexter and Ember both get over | The part it belongs to was played or gone past by script in the real game | |
| Dexter, third crossing | Pass | Dexter and Ember both get over | The part it belongs to was played or gone past by script in the real game | |
| Ember, The gully | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, A gate | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, Up and down | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, One branch | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, Two baskets | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, The crow | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, Two ways | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, The hill | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, The chute | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, All of it | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Ember, The view | Pass | Finished in order, and from its lantern | The part it belongs to was played or gone past by script in the real game | |
| Timbit, the bright sky | Pass | Flown to the end, and from every lantern | The part it belongs to was played or gone past by script in the real game | |
| Timbit, the cloud face | Pass | Flown to the end, and from every lantern | The part it belongs to was played or gone past by script in the real game | |
| Timbit, the storm | Pass | Flown to the end, and from every lantern | The part it belongs to was played or gone past by script in the real game | |
| Not My Fault | Pass | All 24 outcomes reached in six goes | Played in the real game | |

- **Script pass:** the rules tests in `tests/`.
- **Simulated:** the computer played the rules with no picture.
- **Browser run:** headless Chrome on Andrew's Mac, by script. Nobody was holding the controls.

## How everything else was checked

| Tool | What it does in a real browser |
|---|---|
| `tools/play/story.mjs` | Plays through each join in the story, with leaving, coming back and going past |
| `tools/play/menus.mjs` | Every menu page |
| `tools/play/fault.mjs` | The bonus |
| `tools/play/sound.mjs` | Clicks at the start and end of noises; songs changing on the bar |
| `tools/play/tough.mjs` | Files missing, and no connection at all |
| `tools/play/one.mjs` | One button through the three parts and The Throw |
| `tools/play/press.mjs` | Pictures between a press and the move |

## The hour

**Not done in full; Andrew called it off.** Two shorter runs by the computer, on a busy Mac: 31 minutes (which found one-button play stuck in The Throw, since fixed) and 18 minutes on the fixed game, from the Office to the Owl. Memory stayed between about 7 and 11 MB, with no errors.

## Known limits

- **No person has played any of this.** Whether Dexter's puzzle is clear, Timbit is nice to fly or any of it is funny is unknown. `PLAYTEST_SHEET.html` has a section for it.
- Not tried on a phone, a tablet or with a controller. Not heard by anybody.
- One-button play carries him past at least one spot in 16 of 29 parts. The Meanwhile parts need more than one button, so there each press goes on to the next bit; nothing is actually played. "Not My Fault" can't be played with one button.
- Offline play and the link preview start working for players only when the page is published.
- Not built: doors and curtains that move as he brushes by, and one border width for every menu.
- Not measured: sound against picture, the pause as it opens, his outline at night.
- Where the pictures came from, and whether they may be published, still needs filling in by hand in `PROVENANCE.md`.
