// Variables for tracking scores
let playerScore = 0;
let computerScore = 0;

// Function to get computer's choice
function getComputerChoice() {
  const choices = ["rock", "paper", "scissors"];
  const randomIndex = Math.floor(Math.random() * 3);
  return choices[randomIndex];
}

// Function to determine the winner
function determineWinner(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return "It's a tie!";
  }

  if (
    (playerChoice === "rock" && computerChoice === "scissors") ||
    (playerChoice === "scissors" && computerChoice === "paper") ||
    (playerChoice === "paper" && computerChoice === "rock")
  ) {
    playerScore++;
    return "You win!";
  } else {
    computerScore++;
    return "Computer wins!";
  }
}

// Function to update the UI with results
function updateUI(playerChoice, computerChoice, result) {
  const resultElement = document.getElementById("result");
  const playerScoreElement = document.getElementById("playerScore");
  const computerScoreElement = document.getElementById("computerScore");

  resultElement.textContent = `You chose ${playerChoice}. Computer chose ${computerChoice}. ${result}`;
  playerScoreElement.textContent = playerScore;
  computerScoreElement.textContent = computerScore;
}

// Event listeners for player choices
document.getElementById("rock").addEventListener("click", () => {
  const playerChoice = "rock";
  const computerChoice = getComputerChoice();
  const result = determineWinner(playerChoice, computerChoice);
  updateUI(playerChoice, computerChoice, result);
});

document.getElementById("paper").addEventListener("click", () => {
  const playerChoice = "paper";
  const computerChoice = getComputerChoice();
  const result = determineWinner(playerChoice, computerChoice);
  updateUI(playerChoice, computerChoice, result);
});

document.getElementById("scissors").addEventListener("click", () => {
  const playerChoice = "scissors";
  const computerChoice = getComputerChoice();
  const result = determineWinner(playerChoice, computerChoice);
  updateUI(playerChoice, computerChoice, result);
});

// Reset button functionality
document.getElementById("resetButton").addEventListener("click", () => {
  playerScore = 0;
  computerScore = 0;
  updateUI("", "", "Game reset. Choose your weapon!");
});
