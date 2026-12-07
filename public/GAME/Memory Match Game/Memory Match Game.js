const board = document.getElementById("board");
const movesElement = document.getElementById("moves");
const messageElement = document.getElementById("message");
const resetButton = document.getElementById("resetButton");

let cards = [];
let flippedCards = [];
let matchedCards = [];
let moves = 0;

// Generate the card values (pairs)
function generateCards() {
  const values = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",    
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z", // 26 unique values
  ];

  const cardValues = [...values, ...values]; // Duplicate for pairs
  return shuffle(cardValues);
}

// Shuffle the array (Fisher-Yates algorithm)
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Create the game board
function createBoard() {
  const cardValues = generateCards();
  board.innerHTML = "";

  // Ensure the number of cards is a multiple of 10
  while (cardValues.length % 10 !== 0) {
    cardValues.pop(); // Remove extra cards to make the number a multiple of 10
  }

  // Create cards
  cardValues.forEach((value, index) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.index = index;
    card.dataset.value = value;
    card.textContent = ""; // Card face is hidden initially
    card.addEventListener("click", flipCard);
    board.appendChild(card);
    cards.push(card);
  });
}

// Handle card flip
function flipCard(event) {
  const card = event.target;

  if (
    flippedCards.length < 2 &&
    !card.classList.contains("flipped") &&
    !card.classList.contains("matched")
  ) {
    card.classList.add("flipped");
    card.textContent = card.dataset.value;
    flippedCards.push(card);

    // If two cards are flipped, check for match
    if (flippedCards.length === 2) {
      checkForMatch();
    }
  }
}

// Check if the flipped cards match
function checkForMatch() {
  const [card1, card2] = flippedCards;

  if (card1.dataset.value === card2.dataset.value) {
    card1.classList.add("matched");
    card2.classList.add("matched");
    matchedCards.push(card1, card2);
    if (matchedCards.length === cards.length) {
      messageElement.textContent = "You win! All pairs matched!";
    }
  } else {
    setTimeout(() => {
      card1.classList.remove("flipped");
      card2.classList.remove("flipped");
      card1.textContent = "";
      card2.textContent = "";
    }, 1000);
  }

  flippedCards = [];
  moves++;
  movesElement.textContent = moves;
}

// Reset the game
function resetGame() {
  cards = [];
  flippedCards = [];
  matchedCards = [];
  moves = 0;
  movesElement.textContent = moves;
  messageElement.textContent = "";
  createBoard();
}

// Event listener for reset button
resetButton.addEventListener("click", resetGame);

// Start a new game when the page loads
createBoard();
