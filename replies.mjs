export const models = Object.freeze({
  standard: { label: "Standard", ending: "I am being very calm about this. The room is free to disagree." },
  unhinged: { label: "Unhinged", ending: "I SAID WE HAD A PLAN. I NEVER SAID IT WOULD SURVIVE CONTACT WITH THE PLAN." },
  reasoning: { label: "Deep Reasoning", ending: "Here is my analysis. One choice. Two consequences. Three minutes staring at a wall in a leather jacket." },
  enterprise: { label: "Enterprise", ending: "Put me down as cautiously feral. Finance can have that in writing." },
});

const scenes = [
  [/\b(food|eat|dinner|lunch|snack|cook)\b/i, [
    "Gone in Sixty Slices. Make a grilled cheese, cut it diagonally, and give the first half a 60-second head start.",
    "The Unbearable Weight of Massive Leftovers. Fry the rice with an egg and whatever vegetables look like they still believe in you.",
  ]],
  [/\b(gift|present|elephant)\b/i, [
    "Con Hare rules. Put a tiny flashlight back in a huge box. Add a note that says, “For the second basement.”",
    "National Thrift Treasure. Find a strange portrait, hide a clue on the back, and let twenty dollars feel like a heist budget.",
  ]],
  [/\b(bee|bees|hive)\b/i, [
    "The Wicker Plan. Leave the hive alone and give the bees what every great actor deserves: room to work.",
    "Not the Bees: a one-act play about why the picnic moved indoors.",
  ]],
  [/\b(bunny|rabbit|box|package)\b/i, [
    "Con Hare. The bunny has returned to the box. The box would like a window seat.",
    "The Unbearable Weight of Massive Cardboard. Shake it once. If it shakes back, leave a forwarding address.",
  ]],
  [/\b(treasure|declaration|heist|clue)\b/i, [
    "National Treasure Hunt. Start with the junk drawer. The Declaration is probably under the expired coupons.",
    "Gone in Sixty Seconds. That’s how long I spent checking my pockets before accusing the museum.",
  ]],
  [/\b(joke|funny|laugh)\b/i, [
    "Ghost Writer? I bought a theremin to play at funerals. Turns out the instrument was fine. It was my availability that people found alarming.",
    "Vampire’s Kiss, sponsored by my dentist. She said I grind my teeth. I said, “Doctor. Those teeth are rehearsing.”",
  ]],
  [/\b(hi|hello|hey)\b/i, [
    "Hello. I was alone in this room for three minutes and somehow made an enemy.",
    "Come in. Sit down. Ignore the second chair. It knows what it did.",
  ]],
];
const fallback = [
  "The Wicker Plan. Write the next move in five words. Circle it once. If you circle it twice, we have a cult.",
  "Face/Off with your to-do list. Set a five-minute timer and do the easiest part. Save the identity crisis for after.",
  "Adaptation, but the screenplay is your afternoon. Pick one thing you can do before the kettle boils. Give it top billing.",
];

export function composeReply(prompt, model, turn = 0) {
  const mode = Object.hasOwn(models, model) ? models[model] : models.standard;
  const lines = scenes.find(([pattern]) => pattern.test(prompt))?.[1] ?? fallback;
  return `${lines[turn % lines.length]} ${mode.ending}`;
}
