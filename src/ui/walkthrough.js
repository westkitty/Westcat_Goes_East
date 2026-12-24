/**
 * The way through, start to finish, for whoever has pressed a certain nose five times.
 * One entry for each part of each level, by the part's key. What is hidden there is worked out from the level itself.
 */
export const WALK = {
  office1: "Walk east and push things over. Mugs, crates, whole filing cabinets: walk into them. The office chair rolls if you stand on it. Climb the drawers of the big cabinets like stairs.",
  office2: "Stand still beside anything on an edge and he puts out a paw. In the filing room, push a cabinet off to get past. Start the first divider falling and run along on top of the rest.",
  office3: "The elevator has given up, so climb the shaft from ledge to ledge. Over the desks, past the reports, and out of the door.",
  duncan1: "Awnings bounce. Hold Jump to go higher, and use one to reach the next. The fairy is under the station eaves.",
  duncan2: "Go when the cars have gone by and when the drainpipe stops. Dexter goes when it's safe. Through the café, over the counter.",
  duncan3: "Find the s'more in the plaza. After that, press Dash in mid-air to cross the wide gaps. Up the fire escapes, then jump on the red caboose. Duck or hop under the yellow signs.",
  duncan4: "Jump on the roof of the Number 7 and ride. When the other bus comes by, change roofs in mid-air.",
  duncan5: "Awnings fill with rain and tip. Land on them to throw yourself up. Cross the roofs, then bounce down the last street: the first awning to tip brings out the rainbow.",
  duncan6: "Nothing here can hurt him. Walk up to Timbit and the pink can.",
  river1: "Step on a log and stay on. Some only leave when you are standing on them.",
  river2: "At the fork, high is quick and low is safe. Dark logs sink, so don't stop. Run on a rolling log to stay up. Ember stands on the other end of the last one.",
  river3: "Double Jump is here. Press Jump again in the air, and go up into the second sky.",
  river4: "Hold on. Duck under branches, jump the rocks, change lanes, and let the salmon carry him up the falls. Bounce on the foam, cross the log drive, and wave at the boat.",
  river5: "Knock out the one pale log that holds all the others. Then stand on the raft.",
  river6: "The Eggplant Otter. Dodge until he is puffed out, then get on the raft. He can't be beaten and doesn't need to be. The sail takes him the rest of the way.",
  trees1: "Climb the pegs in the bark. Bendy branches throw him higher the longer he stands on them.",
  trees2: "Pale branches break. Where they land is the way on, so break them on purpose. The fairy is up the side passage in the warm tree.",
  trees3: "Fall down the inside of the hollow tree, floor by floor. Then vines: Up climbs, Jump lets go, and he grabs the next one by himself. Climb the first of the three long vines to the very top and look left.",
  trees4: "Gold syrup holds, brown syrup lets go. Up the pantry shelves, over the branches, past the Owl's nest, and pat the tap. He comes out covered in syrup, and something blue sticks to him.",
  trees5: "The Maple Syrup Squirrel charges at wherever you are. Stand by a branch and move, so that he hits it. Climb what falls. Then go right out to the end of the long branch and let go.",
  trestle1: "Two floors. On top it is windy, below it is slow. Flags show the wind. The fairy is west of the first ladder, underneath.",
  trestle2: "Jump with the wind, not against it. Loose boards drop: keep moving. Down through the timbers and up the far side.",
  trestle3: "When the birds sit down, go. With no flags, watch the leaves. Hang on to the loose sheet when it fills, and change floors when the wind changes.",
  trestle4: "Follow the paper: where it goes, he can jump further. Ride it over the big gap. Then stand still for the train.",
  trestle5: "Walk up to the old stone with the feather on his back. The bridge comes by itself.",
  owl1: "The Owl dives at wherever you are standing. Stand by the wall that's in the way, then don't be there. Its stuck feathers are steps.",
  owl2: "Just keep going east. It breaks the trees for you. Hide from the gusts, run between the flashes, and then hold on.",
  owl3: "Timbit puts him down. The Owl tries once more and sits down, tired. Walk past, and the feather floats home.",
  bay: "Everybody is pleased to see him. Sit in front of the fish shop to spend fish on toys. Then all the way down the long pier, where the two of them are waiting, and look at the sea. If all seven balls of yarn went the whole way, his heated yarn bed is at the very end, past everybody. Hop in and hold still.",
};
/** The parts in between, when it is somebody else's turn. */
export const BETWEEN = [
  ["dexter", "After the river", "Dexter builds bridges for Ember. Heavy stones go in the water first, short logs reach from stone to stone, long logs go over the top. The logs you need last are the ones you have already walked on."],
  ["ember", "After the trees", "Down stops and starts Dexter; his weight moves the hill. Ember swats levers and jumps off walls to open the way for him."],
  ["timbit", "On the way down the mountain", "Touch cloud shapes: doughnuts are fast, chairs throw, teapots lift, donkeys stop the wind. Steer the whale through the doughnuts, tickle the cloud's nose, then catch Smudge."],
];
