// Start button, target button, timer, score, and message elements ko DOM se fetch kar rahe hain
const startBtn = document.getElementById("startBtn");
const targetBtn = document.getElementById("targetBtn");
const timerElement = document.getElementById("timer");
const scoreElement = document.getElementById("score");
const messageElement = document.getElementById("message");

// Initial variables ko define kar rahe hain
let score = 0; // Score ko 0 se shuru kar rahe hain
let timeLeft = 30; // Game ka time 30 seconds hai
let gameInterval; // Isko timer ke liye use karenge
let timerInterval; // Isko game timer ke liye use karenge

// Game shuru karne ka function
function startGame() {
  // Jab game start ho, score aur timer ko reset karenge
  score = 0; // Score ko 0 kar rahe hain
  timeLeft = 30; // Timer ko 30 seconds pe reset kar rahe hain
  scoreElement.textContent = score; // Score ko UI pe update kar rahe hain
  timerElement.textContent = timeLeft; // Timer ko UI pe update kar rahe hain
  messageElement.textContent = ""; // Kisi bhi purani message ko clear kar rahe hain

  // Target button ko dikhana (initially target button hidden hota hai)
  targetBtn.style.display = "inline-block";
  // Target button ko random position pe move karna
  moveTargetBtn();

  // Timer countdown start kar rahe hain
  timerInterval = setInterval(() => {
    timeLeft--; // Har second pe timeLeft ko reduce karenge
    timerElement.textContent = timeLeft; // Timer ko UI pe update karenge
    // Agar time khatam ho jata hai
    if (timeLeft <= 0) {
      endGame(); // Game end karenge
    }
  }, 1000); // Har 1000ms (1 second) ke baad function execute hoga

  // Start button ko disable kar denge jab game start ho jaye
  startBtn.disabled = true;
}

// Target button ko random position pe move karne ka function
function moveTargetBtn() {
  // Game container ko find kar rahe hain
  const container = document.querySelector(".game-container");
  // Container ka width aur height le rahe hain
  const containerWidth = container.offsetWidth;
  const containerHeight = container.offsetHeight;

  // Target button ka width aur height le rahe hain
  const targetWidth = targetBtn.offsetWidth;
  const targetHeight = targetBtn.offsetHeight;

  // Maximum possible X aur Y position calculate kar rahe hain, taki button screen ke bahar na chala jaye
  const maxX = containerWidth - targetWidth; // Max X position (right side limit)
  const maxY = containerHeight - targetHeight; // Max Y position (bottom side limit)

  // Random X aur Y position generate kar rahe hain
  const randomX = Math.floor(Math.random() * maxX);
  const randomY = Math.floor(Math.random() * maxY);

  // Target button ko new random position pe set kar rahe hain
  targetBtn.style.left = `${randomX}px`;
  targetBtn.style.top = `${randomY}px`;
}

// Game end hone pe ye function chalega
function endGame() {
  // Timer ko stop kar rahe hain
  clearInterval(timerInterval);
  // Target button ko hide kar rahe hain
  targetBtn.style.display = "none";
  // Game over ka message dikhana
  messageElement.textContent = `Game Over! Your score is ${score}.`;

  // Start button ko phir se enable kar denge taaki player dobara game start kar sake
  startBtn.disabled = false;
}

// Target button ko click karne par ye function chalega
function handleTargetClick() {
  // Jab target button click ho, score ko 1 increment karenge
  score++;
  scoreElement.textContent = score; // UI par score update karenge

  // Target button ko nayi random position pe move karenge
  moveTargetBtn();
}

// Event listener for the start button
startBtn.addEventListener("click", startGame); // Start button click hone par startGame function chalega

// Event listener for the target button
targetBtn.addEventListener("click", handleTargetClick); // Target button click hone par handleTargetClick function chalega
