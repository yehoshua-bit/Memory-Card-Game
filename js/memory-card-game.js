//  GAME STATE & DOM SELECTION
const symbols = [
    'assets/memory-card-game-images/card1.jpg',
    'assets/memory-card-game-images/card2.jpg',
    'assets/memory-card-game-images/card3.jpg',
    'assets/memory-card-game-images/card4.jpg',
    'assets/memory-card-game-images/card5.jpg',
    'assets/memory-card-game-images/card6.jpg',
    'assets/memory-card-game-images/card7.jpg',
    'assets/memory-card-game-images/card8.jpg'
];
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let seconds = 0;
let timerInterval = null;
let gameStarted = false;
let lockBoard = false; // Flag to disable clicks during evaluation

const grid = document.getElementById('grid');
const movesDisplay = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const winMessage = document.getElementById('win-message');
const restartBtn = document.getElementById('restart');

// SHUFFLE ALGORITHM (Fisher-Yates)
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// TIMER UTILITIES
function startTimer() {
  if (!gameStarted) {
    gameStarted = true;
    timerInterval = setInterval(() => {
      seconds++;
      timerDisplay.textContent = `${seconds}s`;
    }, 1000);
  }
}

function stopTimer() {
  clearInterval(timerInterval);
}

function resetTimer() {
  stopTimer();
  seconds = 0;
  gameStarted = false;
  timerDisplay.textContent = '0s';
}

// BOARD CREATION & GAME INITIALIZATION
function createBoard() {

  // Reset state
  grid.innerHTML = '';
  winMessage.textContent = '';
  moves = 0;
  matchedPairs = 0;
  movesDisplay.textContent = '0';
  resetTimer();
  lockBoard = false;
  flippedCards = [];

  // Duplicate symbols array to create 8 pairs (16 cards total)
  cards = shuffle([...symbols, ...symbols]);

  // Dynamically generate card elements
  cards.forEach((symbol, index) => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.symbol = symbol;
    card.dataset.index = index;

    const front = document.createElement('div');
    front.classList.add('card-face', 'card-front');

    const back = document.createElement('div');
    back.classList.add('card-face', 'card-back');

    // Create an image element
    const img = document.createElement('img');
    img.src = symbol;
    img.alt = 'Card Symbol';

    back.appendChild(img);

    card.appendChild(front);
    card.appendChild(back);

    card.addEventListener('click', () => handleCardClick(card));
    grid.appendChild(card);
  });
}

// CARD INTERACTION LOGIC 
function handleCardClick(card) {

  // Prevent click if board is locked or card is already open
  if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) {
    return;
  }

  startTimer();

  card.classList.add('flipped');
  flippedCards.push(card);

  // Evaluate pair once 2 cards are turned face-up
  if (flippedCards.length === 2) {
    moves++;
    movesDisplay.textContent = moves;
    checkMatch();
  }
}

function checkMatch() {
  const [card1, card2] = flippedCards;
  const isMatch = card1.dataset.symbol === card2.dataset.symbol;

  if (isMatch) {
    // Keep matched cards face-up
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedPairs++;
    flippedCards = [];

    // Check win condition
    if (matchedPairs === symbols.length) {
      stopTimer();
      winMessage.textContent = `🎉 You won in ${moves} moves and ${seconds} seconds!`;
    }
  } else {
    // Lock board temporarily and flip non-matching cards back over after 1s
    lockBoard = true;
    setTimeout(() => {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      flippedCards = [];
      lockBoard = false;
    }, 1000);
  }
}

// EVENT LISTENERS & INITIAL EXECUTION
restartBtn.addEventListener('click', createBoard);

// Initialize game on script load
createBoard();