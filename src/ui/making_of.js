/** Pictures that never made it, straight from the shelf. Fetched only when somebody opens the page. */
const at = (from, name) => `./assets/${from}_${name}.png`;
export const MAKING_OF = [
  { src: at("bg/bg", "title"), name: "The first title", line: "There was going to be a crystal castle. He was going to care about it." },
  { src: at("bg/bg", "meadow"), name: "A meadow", line: "Lovely. Not in Duncan." },
  { src: at("bg/bg", "bamboo"), name: "A bamboo forest", line: "Also not in Duncan." },
  { src: at("bg/bg", "obsidian"), name: "A volcano", line: "Nobody can explain the volcano." },
  { src: at("showstoppers/postcard", "6"), name: "The wrong owl", line: "Very good owl. Not our owl. Ours is blue, and furious." },
  { src: at("showstoppers/postcard", "1"), name: "A place that isn't", line: "It was meant to be the office. It's a dock. We kept it because it's nice." },
  { src: at("sprites/otter", "boss"), name: "The otter, first try", line: "The briefs were always red. Some things you just know.", small: true },
  { src: at("spark/cast/otter", "anim"), name: "The otter, second try", line: "Better eggplant.", small: true },
  { src: at("sprites/squirrel", "boss"), name: "The squirrel, first try", line: "He has asked us not to show this one.", small: true },
  { src: at("spark/cast/squirrel", "anim"), name: "The squirrel, second try", line: "He's fine with this one.", small: true },
  { src: at("ui/title", "hero"), name: "Smudge, from very close", line: "He did this to the camera. It was used for a week." },
  { src: at("spark/title/seated", "poses"), name: "Somebody at the meeting", line: "He was going to have a whole scene. He is still waiting.", small: true },
  { src: at("showstoppers/lookout", "night"), name: "The other lookout, at night", line: "Ember and Dexter had two hills to wait on. They chose the other one." },
  { src: at("showstoppers/lookout", "snow"), name: "The other lookout, in snow", line: "Somebody left a bench. Nobody told them there was a bench." },
];
