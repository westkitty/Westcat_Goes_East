
# DEX//FORGE integration note · West Cat Goes East

Public implementation record, separate from the owner’s design Bible. Candidate based on public main 488feacc12d4fbbc60ed6522a54a345db48d3c10. Runs in the game, not as linked demos.

| Forge brief | Implementation |
| --- | --- |
| 10‑02 + 50‑01 | Level 3‑3, E&N Railway Roof Escape: three original E&N layers, station bench, baggage cart, trackside post, and platform-edge sprite. Existing platform remains the sole collision authority. |
| 50‑02 | 4‑1 and 4‑2: three grades of timber bent and deck art behind the existing Kinsol traversal. The real trestle crosses the Koksilah River, not the Cowichan River. |
| 50‑03 | Opening Business Business office: existing playable-cat atlas, bored beat, walkout, exact caption for the offscreen human, auto-entry and shortcut. Reduced-motion mode shows the line as a still and requires deliberate entry. |
| 50‑04 | River-rim, bank and foreground reeds in the separate Level 1‑3 trail/riverbank scene. This is not a claimed sightline beneath Kinsol. |
| 50‑05 | Warm west-ridge and cooler east-slope pairs behind the playable geometry. |
| 50‑06 | Ancient Resonator: dormant → charging → resonating → spent. A fixed-step trigger keeps the ledge reveal tied to the same section and allows Yowl or touch. |
| 50‑07 | Existing Crystalline Owl uses different visual and text tells for sweep, volley, and dash, locked to the warning snapshot; no substitute Owl sprite. |
| 50‑08 | One placement per themed level. One banked rescue at a time, retained through section changes and reload; collected placements don’t reset on replay. A charge prevents one lethal hit or fall before any life decrement. Abstract anticipation effect only; approved runtime fairy character asset is still required for visual parity. If one rescue is already banked, the next encounter remains available rather than being lost. |
| 50‑09 | Five scenic travel postcards in an optional title flow. Automatic holds unless reduced motion; Previous/Next/Title provide a manual path. Relevant postcard appears on stage results. The montage does not imply map adjacency. |
| 50‑10 | Three-layer composite overlook with a 4.5-second settling motion, existing Smudge atlas, and results/replay over the real boss ending state. Not a surveyed observation point or new canon map. |

**Boundaries.** The player is Smudge. No side characters become playable. No background music starts; existing sound cues remain. No private reference, URL, unrelated character, original source fixture, or replacement atlas is shipped. The speaker is represented by the exact caption, not invented visual art or synthesized speech. Named real-world distinctions are preserved, not a claim that the 2D game coordinates are a survey.

**Sources.** Original local Forge artwork; asset names, source checksums, and kinds are enumerated in the source ledger. Geographic labels checked with [City of Duncan](https://duncan.ca/visitors/parks-recreation/charles-hoey-vc-memorial-park/), [Cowichan Valley Regional District](https://cvrd.ca/parks/kinsol-trestle/), and [Parks Canada’s federal heritage directory](https://www.pc.gc.ca/apps/dfhd/page_hrs_eng.aspx?id=2130).

**Verification.** Run python3 tools/build_manifest.py --verify, python3 -B -m unittest discover -s tests -v, and node --test tests/*.mjs. Runtime evidence must distinguish ordinary keyboard/UI paths, unit-level checks, and fixture-assisted tests. None provides proof for physical devices, every route, or unpublished character art.
