import { composeReply, models } from "./replies.mjs?v=2";
import { soundboard } from "./sounds.mjs?v=2";
import { makeEffect } from "./effects.mjs?v=2";

const byId = id => document.getElementById(id);
const messages = byId("messages");
const prompt = byId("prompt");
const model = byId("model");
const mic = byId("mic");
const speak = byId("speak");
const voiceStatus = byId("voice-status");
const soundStatus = byId("sound-status");
const synthesis = window.speechSynthesis;
const player = byId("effect-player");
const replay = byId("replay");
const canNarrate = Boolean(synthesis && window.SpeechSynthesisUtterance);
let turn = 0;
let stopPlayback = () => {};
let lastReply = "";

function stopAudio() {
  stopPlayback();
  stopPlayback = () => {};
  soundStatus.textContent = "";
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
  stopPlayback = () => synthesis.cancel();
  synthesis.resume();
  synthesis.speak(utterance);
}

async function playClip(clip, source) {
  if (!source) {
    narrate(clip.text, soundStatus);
    return;
  }

  stopAudio();
  let stopped = false;
  stopPlayback = () => {
    stopped = true;
    player.pause();
    player.hidden = true;
  };
  player.hidden = false;
  player.src = source;
  try {
    await player.play();
  } catch {
    if (!stopped) soundStatus.textContent = "Tap play on the audio controls to retry.";
  }
}

for (const { category, clips } of soundboard) {
  const group = document.createElement("section");
  group.className = "sound-group";
  const title = document.createElement("h3");
  title.textContent = category;
  group.append(title);
  for (const clip of clips) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = clip.label;
    const source = clip.src || (clip.notes && URL.createObjectURL(makeEffect(clip.notes)));
    if (!source && !canNarrate) {
      button.disabled = true;
      button.title = "Browser narration is unavailable";
    }
    button.addEventListener("click", () => playClip(clip, source));
    group.append(button);
    if (clip.credit) {
      const credit = document.createElement("p");
      credit.className = "hint";
      credit.textContent = clip.credit;
      group.append(credit);
    }
  }
  byId("sounds").append(group);
}
byId("stop").addEventListener("click", stopAudio);
replay.addEventListener("click", () => narrate(lastReply, voiceStatus));

function appendMessage(label, text, kind) {
  const bubble = document.createElement("p");
  bubble.classList.add("bubble", kind);
  const heading = document.createElement("strong");
  heading.textContent = label;
  bubble.append(heading, document.createTextNode(text));
  messages.append(bubble);
}

byId("composer").addEventListener("submit", event => {
  event.preventDefault();
  const input = prompt.value.trim();
  if (!input) {
    voiceStatus.textContent = "Enter a message to send.";
    return;
  }
  voiceStatus.textContent = "";
  appendMessage("You", input, "user");
  const reply = composeReply(input, model.value, turn++);
  lastReply = reply;
  replay.disabled = !canNarrate;
  appendMessage(`CagePT · ${models[model.value].label}`, reply, "oracle");
  prompt.value = "";
  messages.scrollTop = messages.scrollHeight;
  if (speak.checked) narrate(reply, voiceStatus);
  prompt.focus();
});

for (const button of document.querySelectorAll(".suggestions button")) {
  button.addEventListener("click", () => {
    prompt.value = button.textContent;
    prompt.focus();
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
