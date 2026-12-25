# The title, cut from the film

`assets/media/title.mp4` is the first seven seconds of the title film, with the menu that was painted into it taken out.
The pieces in `assets/title/` are cut from its last picture, so the film can turn into the moving title without a join.

1. Frames of the film go in `f/001.png` onwards (1280 x 720), beside these scripts.
2. `clean.py` takes the painted menu out. `plate.py` makes the empty room.
3. `cut.py` cuts the lettering, the nameplate and Smudge in his chair.
4. `mend.py <room.png> <smudge_chair.png>` tidies the edges.

`close_gap.py` came later: Westcat is one word, so it slides CAT up against WEST in the film and in `wordmark.png`. Run it on the
old pieces (in git before that change), never on its own output.
