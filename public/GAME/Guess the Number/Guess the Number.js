// Get references to elements
const userGuessInput = document.getElementById("userGuess");
const submitGuessButton = document.getElementById("submitGuess");
const messageElement = document.getElementById("message");
const attemptsElement = document.getElementById("attempts");

// Variables for the game
let randomNumber = Math.floor(Math.random() * 100) + 1; // Random number between 1 and 100
let attempts = 0;

// Function to handle user input and check the guess
function checkGuess() {
  const userGuess = parseInt(userGuessInput.value);

  if (isNaN(userGuess) || userGuess < 1 || userGuess > 100) {
    messageElement.textContent =
      "Please enter a valid number between 1 and 100.";
    messageElement.style.color = "red";
    return;
  }

  attempts++;

  if (userGuess === randomNumber) {
    messageElement.textContent = `Congratulations! You guessed the number in ${attempts} attempts.`;
    messageElement.style.color = "green";
    resetGame();
  } else if (userGuess < randomNumber) {
    messageElement.textContent = "Too low! Try again.";
    messageElement.style.color = "orange";
  } else {
    messageElement.textContent = "Too high! Try again.";
    messageElement.style.color = "orange";
  }

  attemptsElement.textContent = `Attempts: ${attempts}`;
}

// Function to reset the game
function resetGame() {
  randomNumber = Math.floor(Math.random() * 100) + 1;
  attempts = 0;
  attemptsElement.textContent = `Attempts: 0`;
  userGuessInput.value = "";
}

// Event listener for the button
submitGuessButton.addEventListener("click", checkGuess);
