import { composeReply, models } from "./replies.mjs";
import { soundboard } from "./sounds.mjs";

const byId = id => document.getElementById(id);
const messages = byId("messages");
const prompt = byId("prompt");
const model = byId("model");
const mic = byId("mic");
const speak = byId("speak");
const voiceStatus = byId("voice-status");
const soundStatus = byId("sound-status");
const synthesis = window.speechSynthesis;
const AudioEngine = window.AudioContext ?? window.webkitAudioContext;
let turn = 0;
let stopPlayback = () => {};
let audioContext;

function stopAudio() {
  stopPlayback();
  stopPlayback = () => {};
  soundStatus.textContent = "";
}

function narrate(text, status) {
  stopAudio();
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    status.textContent = "Browser narration is unavailable.";
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.onerror = event => {
    if (event.error !== "canceled" && event.error !== "interrupted") {
      status.textContent = "Browser narration could not play.";
    }
  };
  stopPlayback = () => synthesis.cancel();
  synthesis.speak(utterance);
}

async function playEffect(notes) {
  if (!AudioEngine) throw new Error("Web Audio unavailable");
  audioContext ??= new AudioEngine();
  const voices = [];
  let stopped = false;
  stopPlayback = () => {
    stopped = true;
    voices.forEach(voice => voice.stop());
  };
  await audioContext.resume();
  if (stopped) return;
  const start = audioContext.currentTime;
  notes.forEach((pitch, index) => {
    const at = start + index * .13;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = pitch;
    gain.gain.setValueAtTime(.15, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + .22);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(at);
    oscillator.stop(at + .22);
    voices.push(oscillator);
  });
}

async function playClip(clip) {
  stopAudio();
  try {
    if (clip.src) {
      const audio = new Audio(clip.src);
      let stopped = false;
      stopPlayback = () => { stopped = true; audio.pause(); };
      try {
        await audio.play();
      } catch (error) {
        if (!stopped) throw error;
      }
    } else if (clip.notes) {
      await playEffect(clip.notes);
    } else {
      narrate(clip.text, soundStatus);
    }
  } catch {
    soundStatus.textContent = "This sound could not play. Try another.";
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
    button.addEventListener("click", () => playClip(clip));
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
if (!synthesis || !window.SpeechSynthesisUtterance) speak.disabled = true;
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
