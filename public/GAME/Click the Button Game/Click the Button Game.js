"use strict";

const $ = (id) => document.getElementById(id);
const els = {
  start: $("startBtn"), pause: $("pauseBtn"), sound: $("soundBtn"),
  difficulty: $("difficulty"), timer: $("timer"), score: $("score"),
  combo: $("combo"), best: $("bestScore"), timeBar: $("timeBar"),
  arena: $("arena"), placeholder: $("arenaPlaceholder"),
  target: $("targetBtn"), targetIcon: $("targetIcon"),
  floating: $("floatingScore"), level: $("levelLabel"),
  message: $("message"), tip: $("tip"), hits: $("hits"),
  accuracy: $("accuracy"), overlay: $("resultOverlay"),
  resultTitle: $("resultTitle"), resultMessage: $("resultMessage"),
  finalScore: $("finalScore"), resultDetails: $("resultDetails"),
  playAgain: $("playAgainBtn")
};

const levels = {
  easy:   { duration: 30000, speed: 1350, size: 82 },
  medium: { duration: 30000, speed: 920,  size: 72 },
  hard:   { duration: 30000, speed: 610,  size: 58 }
};

let running = false;
let armed = false;
let paused = false;
let score = 0;
let combo = 0;
let hits = 0;
let attempts = 0;
let remaining = 30000;
let lastTick = 0;
let clock = null;
let mover = null;
let currentType = "normal";
let audioEnabled = true;
let audioContext = null;

function config() {
  return levels[els.difficulty.value];
}
function highScoreKey() {
  return "mrbazz_click_rush_best_" + els.difficulty.value;
}
function getBest() {
  try { return Number(localStorage.getItem(highScoreKey()) || 0); }
  catch { return 0; }
}
function saveBest() {
  if (score > getBest()) {
    try { localStorage.setItem(highScoreKey(), String(score)); }
    catch { /* Game still works without browser storage. */ }
    return true;
  }
  return false;
}
function sound(frequency = 600, duration = .08) {
  if (!audioEnabled) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audioContext = audioContext || new Context();
    if (audioContext.state === "suspended") audioContext.resume();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(.06, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + duration);
  } catch { /* Audio is optional. */ }
}

function render() {
  els.timer.textContent = (remaining / 1000).toFixed(1);
  els.score.textContent = score;
  els.combo.textContent = combo + "x";
  els.best.textContent = Math.max(score, getBest());
  els.hits.textContent = hits;
  els.accuracy.textContent =
    (attempts ? Math.round(hits / attempts * 100) : 100) + "%";
  els.timeBar.style.width = Math.max(0, remaining / 300) + "%";
  els.timeBar.style.background =
    remaining < 6000 ? "linear-gradient(90deg,#ff6b78,#ffba7a)" :
    "linear-gradient(90deg,#61e9ac,#a28bff)";
}

function setMessage(message, tip = "") {
  els.message.textContent = message;
  els.tip.textContent = tip;
}

function stopClocks() {
  clearInterval(clock);
  clearTimeout(mover);
  clock = null;
  mover = null;
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function moveTarget() {
  if ((!running && !armed) || paused) return;

  // First ball is always green and stays still until clicked.
  const roll = armed ? 0.5 : Math.random();
  currentType = roll < .13 ? "danger" : roll < .29 ? "bonus" : "normal";
  els.target.className = "target-btn";
  if (currentType !== "normal") els.target.classList.add(currentType);

  els.targetIcon.textContent =
    currentType === "bonus" ? "★" :
    currentType === "danger" ? "✕" : "✦";

  els.target.setAttribute("aria-label",
    currentType === "bonus" ? "Bonus target" :
    currentType === "danger" ? "Danger target, avoid" : "Hit target");

  const availableWidth = els.arena.clientWidth;
  const availableHeight = els.arena.clientHeight;
  const size = Math.min(config().size, availableWidth - 20, availableHeight - 20);
  els.target.style.width = size + "px";
  els.target.style.height = size + "px";

  const maxX = Math.max(0, availableWidth - size - 16);
  const maxY = Math.max(0, availableHeight - size - 16);
  els.target.style.left = Math.round(randomBetween(8, maxX + 8)) + "px";
  els.target.style.top = Math.round(randomBetween(8, maxY + 8)) + "px";
  els.target.hidden = false;

  clearTimeout(mover);

  // Do not move the first ball before the player taps it.
  if (!armed) {
    mover = setTimeout(() => {
      if (!running || paused) return;
      combo = 0;
      render();
      moveTarget();
    }, config().speed);
  }
}

function showPoints(text, good) {
  els.floating.textContent = text;
  els.floating.style.left = els.target.style.left;
  els.floating.style.top = els.target.style.top;
  els.floating.style.color = good ? "#96ffda" : "#ff8c9d";
  els.floating.classList.remove("show");
  void els.floating.offsetWidth;
  els.floating.classList.add("show");
}

function hitTarget(event) {
  event.stopPropagation();
  if ((!running && !armed) || paused) return;

  // The first tap starts the clock and also scores a hit.
  if (armed) {
    armed = false;
    running = true;
    lastTick = performance.now();
    clock = setInterval(tick, 50);
    els.pause.disabled = false;
  }

  attempts++;

  if (currentType === "danger") {
    score = Math.max(0, score - 10);
    combo = 0;
    showPoints("-10", false);
    setMessage("Danger target! -10 points", "Avoid red targets.");
    sound(180, .17);
  } else {
    hits++;
    combo++;
    const multiplier = Math.min(5, 1 + Math.floor((combo - 1) / 5));
    const points = (currentType === "bonus" ? 25 : 10) * multiplier;
    score += points;
    showPoints("+" + points, true);
    setMessage(
      currentType === "bonus" ? "Golden bonus! +" + points :
      "Great hit! +" + points,
      "Combo " + combo + " • Multiplier x" + multiplier
    );
    sound(currentType === "bonus" ? 920 : 650, .09);
  }

  render();
  moveTarget();
}

function miss(event) {
  if (event.target !== els.arena &&
      !event.target.classList.contains("arena-grid")) return;
  if (!running || paused) return;
  attempts++;
  combo = 0;
  setMessage("Missed!", "Aim carefully and keep your streak going.");
  render();
  sound(230, .06);
}

function tick() {
  if (!running || paused) return;
  const now = performance.now();
  remaining = Math.max(0, remaining - (now - lastTick));
  lastTick = now;
  render();
  if (remaining <= 0) endGame();
}

function startGame() {
  stopClocks();

  // Prepare the first ball without starting the timer.
  running = false;
  armed = true;
  paused = false;
  score = 0;
  combo = 0;
  hits = 0;
  attempts = 0;
  remaining = config().duration;

  els.overlay.hidden = true;
  els.placeholder.hidden = true;
  els.difficulty.disabled = true;
  els.start.disabled = true;
  els.pause.disabled = true;
  els.pause.textContent = "Ⅱ Pause";
  els.level.textContent =
    els.difficulty.value.toUpperCase() + " MODE";

  setMessage(
    "Ready! Tap the first green ball to begin.",
    "The 30-second timer starts on your first hit."
  );

  render();
  moveTarget();

  // Show the arena immediately on mobile and desktop.
  requestAnimationFrame(() => {
    setTimeout(() => {
      const position =
        els.arena.getBoundingClientRect().top + window.scrollY;

      window.scrollTo(0, Math.max(0, position - 12));
    }, 60);
  });
}

function pauseGame() {
  if (!running) return;
  if (!paused) {
    tick();
    if (!running) return;
    paused = true;
    clearTimeout(mover);
    els.target.hidden = true;
    els.pause.textContent = "▶ Resume";
    setMessage("Game paused", "Press Resume when you are ready.");
  } else {
    paused = false;
    els.pause.textContent = "Ⅱ Pause";
    lastTick = performance.now();
    setMessage("Back in action!", "Keep the combo going.");
    moveTarget();
  }
}

function endGame() {
  if (!running) return;
  running = false;
  paused = false;
  stopClocks();
  els.target.hidden = true;
  els.start.disabled = false;
  els.pause.disabled = true;
  els.difficulty.disabled = false;
  const isRecord = saveBest();
  render();
  els.resultTitle.textContent = isRecord ? "New High Score!" : "Game Over!";
  els.resultMessage.textContent =
    isRecord ? "Amazing reflexes! You set a new personal best." :
    "Nice run! Ready for another challenge?";
  els.finalScore.textContent = score;
  els.resultDetails.textContent =
    hits + " hits • " + (attempts ? Math.round(hits / attempts * 100) : 100) +
    "% accuracy • " + els.difficulty.value.toUpperCase() + " mode";
  els.overlay.hidden = false;
  setMessage("Round finished!", "Press Play Again to start a new round.");
  sound(800, .18);
}

els.start.addEventListener("click", startGame);
els.playAgain.addEventListener("click", startGame);
els.pause.addEventListener("click", pauseGame);
els.target.addEventListener("click", hitTarget);
els.arena.addEventListener("click", miss);

els.difficulty.addEventListener("change", () => {
  els.level.textContent = els.difficulty.value.toUpperCase() + " MODE";
  els.best.textContent = getBest();
});

els.sound.addEventListener("click", () => {
  audioEnabled = !audioEnabled;
  els.sound.textContent = audioEnabled ? "🔊 Sound On" : "🔇 Sound Off";
  els.sound.setAttribute("aria-pressed", String(audioEnabled));
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && running && !paused) pauseGame();
});

window.addEventListener("resize", () => {
  if (running && !paused) moveTarget();
});

render();