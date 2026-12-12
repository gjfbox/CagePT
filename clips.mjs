export const audioClips = [
  { label: "A Nice Guy", id: "nicolas-cage-a-nice-guy-39390", tags: ["hello", "hey", "hi", "nice", "friend", "kind", "thanks"] },
  { label: "Ordering a Pizza", id: "nicolas-cage-ordering-a-pizza", tags: ["pizza", "eat", "food", "dinner", "lunch", "hungry", "order", "takeout"] },
  { label: "You Want This Cake", id: "nicolas-cage-you-want-this-cake-63081", tags: ["cake", "birthday", "dessert", "party", "celebrate"] },
  { label: "Open It", id: "nicolas-cage-open-it-28626", tags: ["open", "box", "door", "gift", "present", "package", "treasure"] },
  { label: "Not the Bees", id: "not-the-bees", tags: ["bee", "bees", "bug", "bugs", "insects", "scared", "panic", "afraid", "emergency"] },
  { label: "Cage Driving", id: "nicolas-cage-driving-86457", tags: ["drive", "driving", "car", "traffic", "chase", "road", "race"] },
  {"label":"That's All You Had to Do","id":"thats-all-you-have-to-do-nick-cage-27551","tags":["work","job","boss","monday","meeting","help","simple","easy","plan","instructions","done","fail","mistake","gift","present"]},
  {"label":"Longlegs","id":"nicolas-cage-longlegs-3202","tags":["longlegs","creepy","scary","horror","panic","nightmare","halloween","afraid","scared"]},
  {"label":"Eat a Peach","id":"nic-cage-eat-a-peach-61951","tags":["peach","peaches","fruit","snack","food","eat","hungry","dinner","lunch"]},
  {"label":"Cage Drunk","id":"nic-cage-drunk-35836","tags":["drunk","beer","wine","drink","drinks","cocktail","bar","whiskey","party","cheers","hangover"]},
  {"label":"Divorce","id":"it-could-happen-divorce-42431","tags":["divorce","marriage","married","wedding","breakup","relationship","ex","dating"]},
  {"label":"The Tweet","id":"nic-cage-tweet-82120","tags":["tweet","twitter","phone","internet","online","post","social","message","text","news"]},
  {"label":"I'm a Vampire","id":"im-a-vampire-nic-cage-64400","tags":["vampire","vampires","fangs","night","sleep","tired","awake","coffee","halloween","scary","midnight"]},
  {"label":"Cage Loses It","id":"nicholas-cage-fuuuuuuuuck-2866","tags":["fuck","fucking","fucked","fuuuuuck"],"explicit":true},
  {"label":"Pissed Blood","id":"nicolas-cage-pissed-blood","tags":["pissed blood"],"explicit":true},
];

const videoSources = [
  {
    label: "A Vision From Hell", id: "CQ67ZyZtKjU", source: "Raising Arizona (1987)",
    tags: ["dream","nightmare","sleep","biker","vision","weird","weirdest","disaster"],
    windows: [[4,13],[14,23],[24,33],[34,43],[44,53]],
  },
  {
    label: "Alphabetical Order", id: "fOONIlhXFh4", source: "Vampire’s Kiss (1988)",
    tags: ["alphabet","letters","abc","abcd","sort","sorting","filing","office","paperwork","vampire","freakout","work","job"],
    windows: [[16,26],[27,37],[38,48],[49,59],[60,70]],
  },
  {
    label: "Put the Bunny Back in the Box", id: "shdtYM8MRhU", source: "Con Air (1997)",
    tags: ["bunny","rabbit","box","gift","toy","package","present","plane","flight","put it back"],
    windows: [[0,9],[8,17],[16,25],[24,33],[32,41]],
  },
  {
    label: "What a Predicament", id: "G5GJHYXrjhY", source: "Face/Off (1997)",
    related: "https://www.youtube.com/watch?v=C3S0QZeDGdE",
    relatedLabel: "Watch the peach line on YouTube",
    tags: ["peach","peaches","fruit","eat","snack","dinner","lunch","food","hungry","hours","face off"],
    windows: [[0,9],[8,17],[16,25],[24,33],[32,41]],
  },
  {
    label: "How’d It Get Burned?", id: "vzrDpj6M1ig", source: "The Wicker Man (2006)",
    tags: ["burn","burned","burnt","burning","toast","fire","questions","explain","freakout","bee","bees","bug","bugs","panic"],
    related: "https://www.youtube.com/watch?v=-1GadTfGFvU",
    relatedLabel: "Watch Not the Bees on YouTube",
    windows: [[0,8],[2,10],[4,12],[6,14],[8,16]],
  },
  {
    label: "Steal the Declaration of Independence", id: "AlI3vp_pp6g", source: "National Treasure (2004)",
    tags: ["steal","treasure","declaration","independence","history","clue","map","museum","heist","plan"],
    windows: [[0,9],[4,13],[8,17],[12,21],[16,25]],
  },
  {
    label: "Snap Out of It", id: "iLgMFwStTHc", source: "Moonstruck (1987)",
    tags: ["love","crush","romance","date","dating","relationship","snap","heart","wedding","advice","give up"],
    windows: [[6,16],[16,26],[26,36],[36,46],[46,56]],
  },
  {
    label: "Picking Up Diapers", id: "lixII1thTO4", source: "Raising Arizona (1987)",
    tags: ["diaper","diapers","huggies","baby","shopping","groceries","chase","running","run","errand","errands"],
    windows: [[5,15],[16,26],[27,37],[38,48],[49,59]],
  },
  {
    label: "His Soul Is Still Dancing", id: "I6Y3FVbJ-6c", source: "Bad Lieutenant (2009)",
    tags: ["dance","dancing","soul","party","move","groove","still","absurd","weird"],
    windows: [[5,15],[14,24],[23,33],[32,42],[41,51]],
  },
  {
    label: "First Transformation", id: "bS0nkJVlEqM", source: "Ghost Rider (2007)",
    tags: ["ghost","rider","motorcycle","bike","skull","transform","transformation","rage","freakout","fire","flames"],
    windows: [[7,17],[19,29],[31,41],[43,53],[55,65]],
  },
];

// Interleave sources so consecutive wild cards sample different uploads.
export const videoClips = videoSources[0].windows.flatMap((_, index) =>
  videoSources.map(({ windows, ...source }) => {
    const [start, end] = windows[index];
    return { ...source, start, end };
  }),
);

export function videoEmbedUrl(clip) {
  const query = new URLSearchParams({ start: clip.start, end: clip.end, playsinline: 1, rel: 0 });
  return "https://www.youtube-nocookie.com/embed/" + clip.id + "?" + query;
}

function scoreFor(prompt) {
  const words = (prompt.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ");
  const query = " " + words + " ";
  return clip => clip.tags.filter(tag => query.includes(" " + tag + " ")).length;
}

export function matchClip(prompt, clips, offset = 0) {
  const scoreClip = scoreFor(prompt);
  let bestScore = 0;
  let matches = [];
  for (const clip of clips) {
    const score = scoreClip(clip);
    if (clip.explicit && !score) continue;
    if (score < bestScore) continue;
    if (score > bestScore) {
      bestScore = score;
      matches = [];
    }
    matches.push(clip);
  }
  return { clip: matches[offset % matches.length], score: bestScore };
}

// Prefer the strongest match. For repeats, exhaust other relevant clips
// before choosing a wild card. Keep explicit clips opt-in.
export function createAudioPicker(random = Math.random) {
  const recent = [];
  return (input, another = false) => {
    const scoreClip = scoreFor(input);
    const ranked = audioClips.map(clip => ({ clip, score: scoreClip(clip) }))
      .filter(item => !item.clip.explicit || item.score);
    const score = Math.max(...ranked.map(item => item.score));
    let candidates = ranked.filter(item => item.score === score);
    if (another || (candidates.length === 1 && candidates[0].clip === recent.at(-1))) {
      const others = ranked.filter(item => item.clip !== recent.at(-1));
      const related = others.filter(item => item.score > 0);
      if (related.length || another) candidates = related.length ? related : others;
    }
    const fresh = candidates.filter(item => !recent.includes(item.clip));
    const pick = fresh.length ? fresh[Math.floor(random() * fresh.length)]
      : candidates.sort((a,b) => recent.indexOf(a.clip) - recent.indexOf(b.clip))[0];
    if (recent.includes(pick.clip)) recent.splice(recent.indexOf(pick.clip), 1);
    recent.push(pick.clip);
    return pick;
  };
}
