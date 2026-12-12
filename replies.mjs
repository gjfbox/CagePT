export const models = Object.freeze({
  standard: { label: "Standard", ending: "I am being very calm about this. The room is free to disagree." },
  unhinged: { label: "Unhinged", ending: "I SAID WE HAD A PLAN. I NEVER SAID IT WOULD SURVIVE CONTACT WITH THE PLAN." },
  reasoning: { label: "Deep Reasoning", ending: "Here is my analysis. One choice. Two consequences. Three minutes staring at a wall in a leather jacket." },
  enterprise: { label: "Enterprise", ending: "Put me down as cautiously feral. Finance can have that in writing." },
});

const scenes = [
  [/\b(food|eat|dinner|lunch|snack|cook)\b/i, [
    "Make a grilled cheese. Low heat. Patience. Then cut it open like you just found a clue inside the mayor.",
    "Open the refrigerator. Look the leftover rice in the eye. Tell it tonight it becomes fried rice or it dies as evidence.",
  ]],
  [/\b(gift|present|elephant)\b/i, [
    "Buy a tiny flashlight. Put it in a huge box. When they ask why, lean in and whisper, “For the second basement.”",
    "Get a thrift-store portrait of an anonymous man. Tape a note to the back that says, “He remembers.” Under twenty bucks. Overwhelming presence.",
  ]],
  [/\b(joke|funny|laugh)\b/i, [
    "I bought a theremin to play at funerals. Turns out the instrument was fine. It was my availability that people found alarming.",
    "My dentist said I grind my teeth. I said, “Doctor. Those teeth are rehearsing.”",
  ]],
  [/\b(hi|hello|hey)\b/i, [
    "Hello. I was alone in this room for three minutes and somehow made an enemy.",
    "Come in. Sit down. Ignore the second chair. It knows what it did.",
  ]],
];
const fallback = [
  "Give me the next move in five words. Write it down. Circle it once. If you circle it twice, we have a cult.",
  "Set a five-minute timer and do the easiest part. We can turn off the lights and pace the kitchen after.",
  "Pick one thing you can do before the kettle boils. Put your whole soul into it. If it's an email, just put your name.",
];

export function composeReply(prompt, model, turn = 0) {
  const mode = Object.hasOwn(models, model) ? models[model] : models.standard;
  const lines = scenes.find(([pattern]) => pattern.test(prompt))?.[1] ?? fallback;
  return `${lines[turn % lines.length]} ${mode.ending}`;
}
