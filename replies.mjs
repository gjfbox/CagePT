export const models = Object.freeze({
  standard: { label: "Standard", ending: "Proceed with modest ceremony." },
  unhinged: { label: "Unhinged", ending: "NOW GIVE THE RECEIPT A CAPE." },
  reasoning: { label: "Deep Reasoning", ending: "My reasoning: fewer moving parts means fewer opportunities for a surprise accordion." },
  enterprise: { label: "Enterprise", ending: "Please log this under Phase One: Achievable Theatrics." },
});

const scenes = [
  [/\b(food|eat|dinner|lunch|snack|cook)\b/i, [
    "Make toast. Add something crunchy. Cut it diagonally so it knows there's a dress code.",
    "Check the fridge for one vegetable and one sauce. Introduce them like rival detectives.",
  ]],
  [/\b(gift|present|elephant)\b/i, [
    "Put a tiny flashlight inside a very large box. The gift is illumination. The packaging is suspense.",
    "Give them a mug with a handwritten certificate declaring it Head of Beverages.",
  ]],
  [/\b(joke|funny|laugh)\b/i, [
    "Why did the cardboard box get promoted? It kept folding under pressure, but in a useful way.",
    "I once bought an invisible trophy. Still waiting to see what I won.",
  ]],
  [/\b(hi|hello|hey)\b/i, [
    "Hello. I was just rehearsing an entrance for the office supply closet.",
    "Welcome. I saved you the good chair. It squeaks with conviction.",
  ]],
];
const fallback = [
  "Write the smallest next step on a sticky note. Give the sticky note top billing.",
  "Set a five-minute timer. Make one concrete choice before the kitchen starts demanding royalties.",
  "Ask what would make tomorrow slightly easier. Then give that one thing a wildly unnecessary ribbon.",
];

export function composeReply(prompt, model, turn = 0) {
  const mode = Object.hasOwn(models, model) ? models[model] : models.standard;
  const lines = scenes.find(([pattern]) => pattern.test(prompt))?.[1] ?? fallback;
  return `${lines[turn % lines.length]} ${mode.ending}`;
}
