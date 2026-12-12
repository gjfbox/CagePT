export const audioClips = [
  { label: "A Nice Guy", id: "nicolas-cage-a-nice-guy-39390", tags: ["hello", "hey", "hi", "nice", "friend", "kind", "thanks"] },
  { label: "Ordering a Pizza", id: "nicolas-cage-ordering-a-pizza", tags: ["pizza", "eat", "food", "dinner", "lunch", "hungry", "order", "takeout"] },
  { label: "You Want This Cake", id: "nicolas-cage-you-want-this-cake-63081", tags: ["cake", "birthday", "dessert", "party", "celebrate"] },
  { label: "Open It", id: "nicolas-cage-open-it-28626", tags: ["open", "box", "door", "gift", "present", "package", "treasure"] },
  { label: "Not the Bees", id: "not-the-bees", tags: ["bee", "bees", "bug", "bugs", "insects", "scared", "panic", "afraid", "emergency"] },
  { label: "Cage Driving", id: "nicolas-cage-driving-86457", tags: ["drive", "driving", "car", "traffic", "chase", "road", "race"] },
];

const videoSources = [
  {
    label: "I Am Javi", id: "DrW1x64KYIs", publisher: "Lionsgate",
    tags: ["javi","hello","hey","hi","meet","name","friend","awkward"],
    windows: [[1,10],[6,15],[11,20],[16,25],[21,30]],
  },
  {
    label: "You Can’t Quit", id: "5JC_zCCv40U", publisher: "Lionsgate",
    tags: ["quit","quitting","job","career","motivation","retire","retirement","work","acting","give up"],
    windows: [[0,10],[5,15],[10,20],[15,25],[20,30]],
  },
  {
    label: "Oh My God", id: "kWkdYnAvg0g", publisher: "Lionsgate",
    tags: ["wow","surprise","excited","shocked","omg","unbelievable","amazed","amazing"],
    windows: [[0,9],[5,14],[10,19],[15,24],[20,29]],
  },
  {
    label: "Goodbye Nicolas Cage", id: "-98T6KVWzF0", publisher: "Lionsgate",
    tags: ["goodbye","bye","leave","leaving","farewell","goodnight","miss"],
    windows: [[1,10],[6,15],[11,20],[16,25],[21,30]],
  },
  {
    label: "Cage Answers Fans", id: "IJZ1N7Ioevg", publisher: "GQ",
    tags: ["fan","fans","internet","question","questions","reddit","meme","online"],
    windows: [[12,22],[32,42],[58,68],[96,106],[126,136]],
  },
  {
    label: "Cage on His Iconic Roles", id: "j_WDLsLnOSM", publisher: "GQ",
    tags: ["role","roles","character","characters","actor","acting","face off","vampire","movie"],
    windows: [[13,23],[42,52],[90,100],[145,155],[212,222]],
  },
  {
    label: "Cage’s Top Five Cage Movies", id: "gOIkw7SyWus", publisher: "The Late Show",
    tags: ["favorite","favourite","best","top","recommend","ranking","rank","movies","film"],
    windows: [[20,30],[49,59],[76,86],[104,114],[132,142]],
  },
  {
    label: "Cage on Dreams and Drawing", id: "6djXkNfT3Ww", publisher: "Team Coco",
    tags: ["drawing","art","paint","picture","draw","dream","dreams","weird"],
    windows: [[9,19],[23,33],[40,50],[57,67],[74,84]],
  },
  {
    label: "Cage on 60 Minutes", id: "QqrhKjrgFrk", publisher: "CBS News",
    tags: ["interview","serious","life","family","advice","meaning","career"],
    windows: [[42,52],[68,78],[103,113],[159,169],[228,238]],
  },
  {
    label: "Dream Scenario", id: "q3x9iUL-74w", publisher: "A24",
    tags: ["dream","dreams","sleep","nightmare","awkward","strange","fame","famous"],
    windows: [[6,16],[21,31],[38,48],[60,70],[83,93]],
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

export function matchClip(prompt, clips, offset = 0) {
  const words = (prompt.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ");
  const query = " " + words + " ";
  let bestScore = 0;
  let matches = [];
  for (const clip of clips) {
    const score = clip.tags.filter(tag => query.includes(" " + tag + " ")).length;
    if (score < bestScore) continue;
    if (score > bestScore) {
      bestScore = score;
      matches = [];
    }
    matches.push(clip);
  }
  return { clip: matches[offset % matches.length], score: bestScore };
}
