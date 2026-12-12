export const audioClips = [
  { label: "A Nice Guy", id: "nicolas-cage-a-nice-guy-39390", tags: ["hello", "hey", "hi", "nice", "friend", "kind", "thanks"] },
  { label: "Ordering a Pizza", id: "nicolas-cage-ordering-a-pizza", tags: ["pizza", "eat", "food", "dinner", "lunch", "hungry", "order", "takeout"] },
  { label: "You Want This Cake", id: "nicolas-cage-you-want-this-cake-63081", tags: ["cake", "birthday", "dessert", "party", "celebrate"] },
  { label: "Open It", id: "nicolas-cage-open-it-28626", tags: ["open", "box", "door", "gift", "present", "package", "treasure"] },
  { label: "Not the Bees", id: "not-the-bees", tags: ["bee", "bees", "bug", "bugs", "insects", "scared", "panic", "afraid", "emergency"] },
  { label: "Cage Driving", id: "nicolas-cage-driving-86457", tags: ["drive", "driving", "car", "traffic", "chase", "road", "race"] },
];

export const videoClips = [
  { label: "I Am Javi", id: "DrW1x64KYIs", tags: ["javi", "hello", "hey", "hi", "meet", "name", "friend", "awkward"] },
  { label: "You Can’t Quit", id: "5JC_zCCv40U", tags: ["quit", "quitting", "job", "career", "motivation", "retire", "retirement", "work", "acting", "give up"] },
];

export function matchClip(prompt, clips) {
  const words = (prompt.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ");
  const query = " " + words + " ";
  let best = { clip: clips[0], score: 0 };
  for (const clip of clips) {
    const score = clip.tags.filter(tag => query.includes(" " + tag + " ")).length;
    if (score > best.score) best = { clip, score };
  }
  return best;
}
