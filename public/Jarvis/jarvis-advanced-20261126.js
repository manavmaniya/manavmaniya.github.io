// JARVIS Advanced: browser-based voice, chat, search, utility and website commands.
const chatLog = document.querySelector("#chat-log");
const messageInput = document.querySelector("#message-input");
const sendButton = document.querySelector("#send-button");
const micButton = document.querySelector("#mic-button");
const languageSelect = document.querySelector("#language");
const listeningState = document.querySelector("#listening-state");
const systemStatus = document.querySelector("#system-status");
const clearButton = document.querySelector("#clear-chat");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;

const websites = {
  google: "https://www.google.com/",
  youtube: "https://www.youtube.com/",
  gmail: "https://mail.google.com/",
  maps: "https://maps.google.com/",
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
  wikipedia: "https://www.wikipedia.org/",
  github: "https://github.com/",
  chatgpt: "https://chatgpt.com/"
};

function addMessage(text, sender = "assistant") {
  const article = document.createElement("article");
  article.className = `message ${sender}`;
  const tag = document.createElement("span");
  tag.className = "message-tag";
  tag.textContent = sender === "user" ? "YOU" : "JARVIS";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  article.append(tag, paragraph);
  chatLog.append(article);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = languageSelect.value;
  utterance.rate = 1;
  utterance.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(item => item.lang.toLowerCase() === utterance.lang.toLowerCase())
    || voices.find(item => item.lang.toLowerCase().startsWith(utterance.lang.slice(0, 2).toLowerCase()));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

function reply(text, shouldSpeak = true) {
  addMessage(text, "assistant");
  if (shouldSpeak) speak(text);
}

function openUrl(url, message) {
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  reply(opened ? message : `${message} If the tab did not open, allow pop-ups for this site.`, false);
}

function searchWeb(query, engine = "google") {
  const base = engine === "youtube"
    ? "https://www.youtube.com/results?search_query="
    : "https://www.google.com/search?q=";
  openUrl(base + encodeURIComponent(query), `Searching ${engine === "youtube" ? "YouTube" : "the web"} for: ${query}`);
}

function calculate(expression) {
  // Accept only arithmetic characters; never execute arbitrary JavaScript.
  const cleaned = expression.replace(/,/g, "").replace(/[×]/g, "*").replace(/[÷]/g, "/").replace(/[−]/g, "-").trim();
  if (!cleaned || !/^[0-9+\-*/().%\s]+$/.test(cleaned)) return null;
  try {
    const tokens = cleaned.match(/(?:\d+(?:\.\d*)?|\.\d+|[()+\-*/%])/g) || [];
    if (tokens.join("") !== cleaned.replace(/\s/g, "")) return null;
    let index = 0;
    function primary() {
      const token = tokens[index++];
      if (token === "(") {
        const value = sum();
        if (tokens[index++] !== ")") throw new Error("Bracket mismatch");
        return value;
      }
      if (token === "+") return primary();
      if (token === "-") return -primary();
      if (token === undefined || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) throw new Error("Invalid number");
      return Number(token);
    }
    function product() {
      let value = primary();
      while (["*", "/", "%"].includes(tokens[index])) {
        const operator = tokens[index++];
        const right = primary();
        if ((operator === "/" || operator === "%") && right === 0) throw new Error("Cannot divide by zero");
        value = operator === "*" ? value * right : operator === "/" ? value / right : value % right;
      }
      return value;
    }
    function sum() {
      let value = product();
      while (tokens[index] === "+" || tokens[index] === "-") {
        const operator = tokens[index++];
        const right = product();
        value = operator === "+" ? value + right : value - right;
      }
      return value;
    }
    const result = sum();
    if (index !== tokens.length || !Number.isFinite(result)) return null;
    return Number(result.toFixed(8)).toString();
  } catch {
    return null;
  }
}

function getHelp() {
  return "I can tell time and date, calculate arithmetic, open Google, YouTube, Gmail, Maps, Facebook, Instagram, GitHub, Wikipedia or ChatGPT, search the web, search YouTube, and open a weather page. Try: “calculate 25 times 4” or “search for AI news”.";
}

function processCommand(raw) {
  const original = raw.trim();
  const text = original.toLowerCase();
  if (!text) return;
  addMessage(original, "user");

  if (/^(hi|hello|hey|hii|namaste|નમસ્તે)\b/.test(text)) {
    reply("Hello! JARVIS is online. What can I do for you?");
  } else if (/\b(help|what can you do|commands)\b/.test(text)) {
    reply(getHelp());
  } else if (/\b(who are you|your name|introduce yourself)\b/.test(text)) {
    reply("I am JARVIS, your browser-based personal assistant. I can understand voice or typed commands, speak replies, calculate, tell time and date, and open websites or searches. I do not have a connected large language model, so I cannot answer every open-ended question like ChatGPT.");
  } else if (/\b(time|what time)\b/.test(text)) {
    reply(`The current time is ${new Date().toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}.`);
  } else if (/\b(date|today|day is it)\b/.test(text)) {
    reply(`Today is ${new Date().toLocaleDateString([], {weekday:"long", year:"numeric", month:"long", day:"numeric"})}.`);
  } else if (/\b(calculate|what is|what's)\b/.test(text) && /[0-9]/.test(text)) {
    const expression = text.replace(/^.*?\b(?:calculate|what is|what's)\b/, "").replace(/\b(times|multiplied by)\b/g, "*").replace(/\b(divided by|divide by)\b/g, "/").replace(/\b(plus|add)\b/g, "+").replace(/\b(minus)\b/g, "-").replace(/\b(percent|mod)\b/g, "%").replace(/[?=]/g, "").trim();
    const answer = calculate(expression);
    reply(answer === null ? "I could not understand that calculation. Try an expression like: calculate 25 * 4." : `The answer is ${answer}.`);
  } else if (/\b(joke|make me laugh)\b/.test(text)) {
    const jokes = [
      "Why did the computer go to the doctor? Because it had a virus.",
      "Why do programmers prefer dark mode? Because light attracts bugs.",
      "I told my computer I needed a break, and it said: no problem, I'll go to sleep."
    ];
    reply(jokes[Math.floor(Math.random() * jokes.length)]);
  } else if (/\b(weather|temperature|forecast|mausam)\b/.test(text)) {
    openUrl("/weather", "Opening the Weather App in a new tab.");
  } else if (/\b(search youtube|youtube search|youtube par search)\b/.test(text)) {
    searchWeb(original.replace(/search youtube|youtube search/i, "").trim() || "trending videos", "youtube");
  } else if (/\b(search|find|look up)\b/.test(text)) {
    const query = original.replace(/^(please\s+)?(search|find|look up)(\s+for)?\s*/i, "").trim();
    searchWeb(query || original);
  } else {
    const openMatch = text.match(/\bopen\s+(google|youtube|gmail|maps|facebook|instagram|wikipedia|github|chatgpt)\b/);
    if (openMatch) {
      const key = openMatch[1];
      openUrl(websites[key], `Opening ${key}.`);
    } else if (/\b(stop|quiet|be silent|stop speaking|chup)\b/.test(text)) {
      window.speechSynthesis?.cancel();
      reply("Voice output stopped.", false);
    } else {
      reply("I don't have an AI language model connected, so I can't answer that directly yet. I can search the web for it.", false);
      searchWeb(original);
    }
  }
}

function sendCurrentMessage() {
  const value = messageInput.value.trim();
  if (!value) return;
  messageInput.value = "";
  processCommand(value);
  messageInput.focus();
}

sendButton.addEventListener("click", sendCurrentMessage);
messageInput.addEventListener("keydown", event => {
  if (event.key === "Enter") sendCurrentMessage();
});
document.querySelectorAll("[data-command]").forEach(button => {
  button.addEventListener("click", () => processCommand(button.dataset.command));
});
clearButton.addEventListener("click", () => {
  chatLog.replaceChildren();
  reply("Chat cleared. JARVIS is ready for your next command.", false);
});

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = languageSelect.value;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.addEventListener("start", () => {
    isListening = true;
    micButton.classList.add("listening");
    listeningState.textContent = "Listening... speak now";
    systemStatus.textContent = "VOICE INPUT ACTIVE";
  });
  recognition.addEventListener("result", event => {
    let transcript = "";
    let finalTranscript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
    }
    if (transcript) listeningState.textContent = `Heard: ${transcript}`;
    if (finalTranscript.trim()) processCommand(finalTranscript.trim());
  });
  recognition.addEventListener("error", event => {
    const message = event.error === "not-allowed"
      ? "Microphone permission denied. Allow microphone access in your browser."
      : `Voice input error: ${event.error}. Try again.`;
    listeningState.textContent = message;
  });
  recognition.addEventListener("end", () => {
    isListening = false;
    micButton.classList.remove("listening");
    systemStatus.textContent = "SYSTEM ONLINE";
    if (listeningState.textContent.startsWith("Listening")) listeningState.textContent = "Enter to send · Microphone for voice commands";
  });
  micButton.addEventListener("click", () => {
    if (isListening) {
      recognition.stop();
      return;
    }
    recognition.lang = languageSelect.value;
    try { recognition.start(); }
    catch { listeningState.textContent = "Voice session is busy. Please wait a moment."; }
  });
} else {
  micButton.disabled = true;
  micButton.title = "Voice recognition is not supported. Use Chrome or Edge.";
  listeningState.textContent = "Voice input needs Chrome or Edge. You can still type commands.";
}

languageSelect.addEventListener("change", () => {
  if (recognition) recognition.lang = languageSelect.value;
  listeningState.textContent = `Voice language set to ${languageSelect.options[languageSelect.selectedIndex].text}.`;
});

window.addEventListener("load", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
});
