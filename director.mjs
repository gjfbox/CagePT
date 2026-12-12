import { audioClips, matchClip, videoClips } from "./clips.mjs?v=11";

const videoRequest = /\b(?:video|movie clip|show me|watch|on screen)\b/i;
const audioRequest = /\b(?:audio|sound bite|soundboard|let me hear|play me)\b/i;
const textRequest = /\b(?:text only|write it|write me|put it in writing|no (?:clips|audio|video))\b/i;
const followUp = /^(?:another(?: take| one| clip)?|one more|again|same again|show me that|let me hear that|write it out|try (?:audio|video|text))[.!?]*$/i;
const practicalRequest = /^(?:what should i|how (?:do|can|should) i|help me|give me advice|tell me a joke)\b/i;

export function planReply(input, preference, previous) {
  const topic = previous && followUp.test(input) ? previous.topic : input;
  if (preference !== "auto") return { topic, format: preference };
  if (textRequest.test(input) || /^try text/i.test(input)) return { topic, format: "text" };
  if (audioRequest.test(input)) return { topic, format: "audio" };
  if (videoRequest.test(input)) return { topic, format: "video" };
  if (topic !== input && previous) return { topic, format: previous.format };
  if (practicalRequest.test(input)) return { topic, format: "text" };

  const audio = matchClip(topic, audioClips).score;
  const video = matchClip(topic, videoClips).score;
  if (video > 0 && video >= audio) return { topic, format: "video" };
  return { topic, format: audio > 0 ? "audio" : "text" };
}

const riffs = {
  "A Vision From Hell": "Raising Arizona? At this hour we’re barely raising an eyebrow.",
  "Alphabetical Order": "Vampire’s Kiss presents a blood feud with the filing cabinet.",
  "Put the Bunny Back in the Box": "Con Hare. One passenger, one box, a surprisingly strict carry-on policy.",
  "What a Predicament": "This meeting has become a Face/Off. Please label your face before leaving.",
  "How’d It Get Burned?": "The Wicker Plan is simple. Find the toast. Question everyone.",
  "Steal the Declaration of Independence": "National Treasure rules apply. The first clue is usually under an old battery.",
  "Snap Out of It": "Moonstruck. A remarkably direct approach to couples counseling.",
  "Picking Up Diapers": "Raising Arizona. Lowering expectations. Buying diapers.",
  "His Soul Is Still Dancing": "Bad Lieutenant, excellent dance floor attendance.",
  "First Transformation": "Ghost Rider has entered the group chat. The group chat is now on fire.",
  "That's All You Had to Do": "I made a checklist. It has one item. We’re behind schedule.",
  "Longlegs": "I’ve decided we can leave the lights on.",
  "Eat a Peach": "Face/Off. Farmers market edition.",
  "Cage Drunk": "The bartender has asked me to stop narrating the ice.",
  "Divorce": "We settled everything except who gets the Declaration of Independence.",
  "The Tweet": "I’ve given the matter 280 characters of serious thought.",
  "I'm a Vampire": "The night shift has a very strict dress code.",
  "Cage Loses It": "The meeting has moved to the parking lot.",
  "Pissed Blood": "I’m leaving that off the incident report.",
  "A Nice Guy": "A very normal greeting. From a normal distance. With no dramatic lighting.",
  "Ordering a Pizza": "Gone in Sixty Slices. Extra cheese is a tactical decision.",
  "You Want This Cake": "The Unbearable Weight of Massive Cake. I’ll need a larger fork.",
  "Open It": "National Treasure rules apply. If it rattles, call it a clue.",
  "Not the Bees": "A small misunderstanding with a very organized group.",
  "Cage Driving": "The Rock, now with the parking brake off and absolutely no calm.",
};

export function clipRiff(label) {
  return riffs[label] ?? "";
}
