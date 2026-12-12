import { composeReply, models } from "./replies.mjs?v=4";
import { planReply, clipRiff } from "./director.mjs?v=2";
import { audioClips, matchClip, videoClips, videoEmbedUrl } from "./clips.mjs?v=8";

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
let videoTurn = 0;
let lastReply = "";
let previousRequest;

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

function appendClip(input, format) {
  const video = format === "video";
  const { clip, score } = matchClip(input, video ? videoClips : audioClips, video ? videoTurn++ : 0);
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

  const frame = document.createElement("iframe");
  frame.className = "clip-frame " + format;
  frame.title = clip.label + (video ? " — " + clip.source : " — Myinstants");
  frame.loading = "lazy";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  if (video) {
    frame.allow = "encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.src = videoEmbedUrl(clip);
  } else {
    frame.src = "https://www.myinstants.com/instant/" + clip.id + "/embed/";
  }

  const source = document.createElement("a");
  source.href = video
    ? "https://www.youtube.com/watch?v=" + clip.id + "&t=" + clip.start + "s"
    : "https://www.myinstants.com/en/instant/" + clip.id + "/";
  source.textContent = video ? "Open full source on YouTube" : "Open on Myinstants";
  bubble.append(frame, source);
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
    ...(request.format === "audio" ? [] : [["Another take", request.format]]),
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
    appendClip(request.topic, request.format);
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
