import { composeReply, models } from "./replies.mjs?v=4";
import { planReply, clipRiff } from "./director.mjs?v=5";
import { createAudioPicker, matchClip, videoClips, videoEmbedUrl } from "./clips.mjs?v=11";

const byId = id => document.getElementById(id);
const messages = byId("messages");
const prompt = byId("prompt");
const model = byId("model");
const mode = byId("mode");
const mic = byId("mic");
const speak = byId("speak");
const voiceStatus = byId("voice-status");
const synthesis = window.speechSynthesis;
const replay = byId("replay");
const canNarrate = Boolean(synthesis && window.SpeechSynthesisUtterance);
let turn = 0;
const pickAudio = createAudioPicker();
let videoTurn = 0;
let lastReply = "";
let previousRequest;

const mute = document.createElement("button");
mute.type = "button";
mute.textContent = "Mute clips";
mute.setAttribute("aria-pressed", "false");
document.querySelector(".chat-settings").append(mute);
let muted = false;

// Media stays on Myinstants. Its download filenames can differ from the button IDs.
const sounds = new Map([
  ["cage-laugh-12837", "cage-laugh.mp3"],
  ["nicolas-cage-pissed-blood", "pissed-blood-nicolas-cage-best-line-hd.mp3"],
  ["nicholas-cage-fuuuuuuuuck-2866", "nicolas-cage-fuuuuuuuu.mp3"],
  ["im-a-vampire-nic-cage-64400", "im-a-vampire-nic-cage.mp3"],
  ["nic-cage-tweet-82120", "niccage-tweet.mp3"],
  ["it-could-happen-divorce-42431", "it-could-happen-divorce.mp3"],
  ["nic-cage-drunk-35836", "nic-cage-drunk.mp3"],
  ["nic-cage-eat-a-peach-61951", "nic-cage-eat-a-peach_2i0j4CH.mp3"],
  ["nicolas-cage-longlegs-3202", "nicolas-cage-longlegs.mp3"],
  ["thats-all-you-have-to-do-nick-cage-27551", "nicolas-cage-thats-all-you-had-to-do.mp3"],
  ["nicolas-cage-a-nice-guy-39390", "nicolas-cage-a-nice-guy.mp3"],
  ["nicolas-cage-ordering-a-pizza", "nicolas-cage-ordering-a-pizza.mp3"],
  ["nicolas-cage-you-want-this-cake-63081", "untitled_GUVMq2f.mp3"],
  ["nicolas-cage-open-it-28626", "nicolas-cage-open-it.mp3"],
  ["not-the-bees", "not-the-bees.mp3"],
  ["nicolas-cage-driving-86457", "nicolas-cage-driving.mp3"],
]);

function stopClips(except) {
  for (const audio of messages.querySelectorAll("audio")) {
    if (audio === except) continue;
    audio.pause();
    audio.currentTime = 0;
  }
  // Removing a cross-origin player also cancels pending autoplay.
  for (const frame of messages.querySelectorAll("iframe.clip-frame")) {
    frame.replaceWith(frame.replayButton);
  }
}

mute.addEventListener("click", () => {
  muted = !muted;
  mute.setAttribute("aria-pressed", String(muted));
  mute.textContent = muted ? "Unmute clips" : "Mute clips";
  if (muted) stopClips();
  for (const audio of messages.querySelectorAll("audio")) audio.muted = muted;
});

function stopAudio() {
  synthesis?.cancel();
}

function narrate(text, status) {
  stopAudio();
  if (!canNarrate) {
    status.textContent = "Browser narration is unavailable.";
    return;
  }
  status.textContent = "";
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.onerror = event => {
    if (event.error !== "canceled" && event.error !== "interrupted") {
      status.textContent = "Browser narration could not play. Try your phone’s main browser.";
    }
  };
  synthesis.resume();
  synthesis.speak(utterance);
}

replay.addEventListener("click", () => narrate(lastReply, voiceStatus));

function appendMessage(label, text, kind) {
  const bubble = document.createElement("div");
  bubble.classList.add("bubble", kind);
  const heading = document.createElement("strong");
  heading.textContent = label;
  bubble.append(heading, document.createTextNode(text));
  messages.append(bubble);
  return bubble;
}

function appendClip(input, format, another) {
  const video = format === "video";
  const { clip, score } = video ? matchClip(input, videoClips, videoTurn++) : pickAudio(input, another);
  const label = video ? "Video" : "Audio";
  const title = (score ? "" : "Wild card · ") + clip.label;
  const caption = video ? title + " · " + (clip.end - clip.start) + " sec · " + clip.source : title;
  const bubble = appendMessage("CagePT · " + label, caption, "oracle");
  bubble.classList.add("media");
  const riff = clipRiff(clip.label);
  if (riff) {
    const line = document.createElement("p");
    line.className = "reaction-line";
    line.textContent = riff;
    bubble.append(line);
  }

  const play = document.createElement("button");
  play.type = "button";
  play.textContent = video ? "Play video with sound" : "Enable sound button";
  play.addEventListener("click", () => {
    stopClips();
    if (muted) mute.click();
    const frame = document.createElement("iframe");
    frame.replayButton = play;
    frame.className = "clip-frame " + format;
    frame.title = clip.label + (video ? " — " + clip.source : " — Myinstants");
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    if (video) {
      frame.allow = "autoplay; encrypted-media; picture-in-picture";
      frame.allowFullscreen = true;
      const url = new URL(videoEmbedUrl(clip));
      url.searchParams.set("autoplay", "1");
      frame.src = url.href;
    } else {
      frame.src = "https://www.myinstants.com/instant/" + clip.id + "/embed/";
    }
    play.replaceWith(frame);
  });

  const source = document.createElement("a");
  source.href = video
    ? "https://www.youtube.com/watch?v=" + clip.id + "&t=" + clip.start + "s"
    : clip.sourceUrl ?? "https://www.myinstants.com/en/instant/" + clip.id + "/";
  source.textContent = video ? "Open full source on YouTube" : "Open on " + (clip.provider ?? "Myinstants");
  bubble.append(play, document.createElement("br"), source);
  if (!video && (clip.audioUrl || sounds.has(clip.id))) {
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.className = "clip-frame";
    audio.style.width = "100%";
    audio.setAttribute("aria-label", clip.label);
    audio.muted = muted;
    audio.addEventListener("error", () => audio.replaceWith(clip.audioUrl ? "Clip unavailable. Try Another take." : play), { once: true });
    audio.addEventListener("play", () => {
      if (audio.paused) return;
      stopClips(audio);
    });
    audio.src = clip.audioUrl ?? "https://www.myinstants.com/media/sounds/" + sounds.get(clip.id);
    play.replaceWith(audio);
    // Keep play() in the Send gesture. Native controls remain if autoplay is denied.
    if (!muted) audio.play().catch(() => {});
  } else if (!muted) {
    play.click();
  }
  if (clip.related) {
    const related = document.createElement("a");
    related.href = clip.related;
    related.textContent = clip.relatedLabel;
    bubble.append(document.createElement("br"), related);
  }
}

function syncMode() {
  const textMode = mode.value === "text" || mode.value === "auto";
  byId("style-control").hidden = mode.value !== "text";
  speak.closest("label").hidden = !textMode;
  replay.hidden = !textMode || !lastReply || !canNarrate;
}

mode.addEventListener("change", syncMode);
syncMode();

function renderFollowUps(request) {
  const followUps = byId("follow-ups");
  const options = [
    ["Another take", request.format],
    ...[["Audio", "audio"], ["Video", "video"], ["Text", "text"]]
      .filter(([, format]) => format !== request.format),
  ];
  followUps.replaceChildren(...options.map(([label, format]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => respond(request.topic, format, label));
    return button;
  }));
  followUps.hidden = false;
}

function respond(input, preference, display = input) {
  const request = planReply(input, preference, previousRequest);
  stopClips();
  previousRequest = request;
  voiceStatus.textContent = "";
  appendMessage("You", display, "user");
  stopAudio();
  if (request.format === "text") {
    lastReply = composeReply(request.topic, model.value, turn++);
    replay.disabled = !canNarrate;
    syncMode();
    appendMessage("CagePT · " + models[model.value].label, lastReply, "oracle");
    if (speak.checked) narrate(lastReply, voiceStatus);
  } else {
    appendClip(request.topic, request.format, /^(another( take| one| clip)?|one more|again)[.!?]*$/i.test(display));
  }
  byId("starters").hidden = true;
  renderFollowUps(request);
  messages.scrollTop = messages.scrollHeight;
  prompt.focus();
}

byId("composer").addEventListener("submit", event => {
  event.preventDefault();
  const input = prompt.value.trim();
  if (!input) {
    voiceStatus.textContent = "Enter a message to send.";
    return;
  }
  prompt.value = "";
  respond(input, mode.value);
});

for (const button of document.querySelectorAll("#starters button")) {
  button.addEventListener("click", () => {
    prompt.value = "";
    respond(button.dataset.prompt, mode.value);
  });
}

const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
speak.disabled = !canNarrate;
speak.addEventListener("change", () => { if (!speak.checked && synthesis.speaking) stopAudio(); });
if (!Recognition || !window.isSecureContext) {
  mic.disabled = true;
  voiceStatus.textContent = "Dictation requires a supported browser on HTTPS or localhost.";
} else {
  const recognition = new Recognition();
  recognition.lang = "en-US";
  let listening = false;
  recognition.onstart = () => {
    mic.setAttribute("aria-pressed", "true");
    mic.textContent = "Stop dictation";
    voiceStatus.textContent = "Listening…";
  };
  recognition.onresult = event => {
    prompt.value = event.results[0][0].transcript.slice(0, prompt.maxLength);
    voiceStatus.textContent = "Dictation added. Review it before sending.";
    prompt.focus();
  };
  recognition.onerror = event => {
    voiceStatus.textContent = event.error === "not-allowed"
      ? "Microphone permission was denied. You can still type."
      : "Dictation could not capture speech. You can still type.";
  };
  recognition.onend = () => {
    listening = false;
    mic.setAttribute("aria-pressed", "false");
    mic.textContent = "Dictate";
    if (voiceStatus.textContent === "Listening…") voiceStatus.textContent = "Dictation ended.";
  };
  mic.addEventListener("click", () => {
    try {
      if (listening) {
        recognition.stop();
      } else {
        stopAudio();
        recognition.start();
        listening = true;
      }
    } catch {
      voiceStatus.textContent = "Dictation is unavailable right now. You can still type.";
    }
  });
}
