
// =====================================
// 1. LIGHT / DARK MODE
// =====================================

const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    themeToggle.textContent =
      document.body.classList.contains("dark") ? "☀" : "☾";
  });
}


// =====================================
// 2. ANIMATED STAR BACKGROUND
// =====================================

const starCanvas = document.getElementById("stars");
const starCtx = starCanvas?.getContext("2d");

let stars = [];

function resizeStars() {
  if (!starCanvas || !starCtx) return;

  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight;

  stars = Array.from({ length: 75 }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    size: Math.random() * 2 + 0.5,
    opacity: Math.random(),
    speed: Math.random() * 0.015 + 0.003
  }));
}

function animateStars() {
  if (!starCanvas || !starCtx) return;

  starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);

  stars.forEach(star => {
    star.opacity += star.speed;

    if (star.opacity > 1 || star.opacity < 0.15) {
      star.speed *= -1;
    }

    starCtx.beginPath();
    starCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    starCtx.fillStyle = `rgba(165, 135, 210, ${star.opacity})`;
    starCtx.fill();
  });

  requestAnimationFrame(animateStars);
}

if (starCanvas) {
  window.addEventListener("resize", resizeStars);
  resizeStars();
  animateStars();
}


// =====================================
// 3. DRAWING STUDIO
// =====================================

const drawingCanvas = document.getElementById("drawingCanvas");
const ctx = drawingCanvas?.getContext("2d");

let drawing = false;
let currentColor = "#a78bfa";
let brushSize = 5;

if (drawingCanvas && ctx) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  function getPosition(event) {
    const rect = drawingCanvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) *
        (drawingCanvas.width / rect.width),
      y: (event.clientY - rect.top) *
        (drawingCanvas.height / rect.height)
    };
  }

  drawingCanvas.addEventListener("pointerdown", event => {
    drawing = true;
    drawingCanvas.setPointerCapture(event.pointerId);

    const pos = getPosition(event);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineTo(pos.x + 0.1, pos.y + 0.1);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.stroke();
  });

  drawingCanvas.addEventListener("pointermove", event => {
    if (!drawing) return;

    const pos = getPosition(event);

    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.stroke();
  });

  function stopDrawing() {
    drawing = false;
    ctx.beginPath();
  }

  drawingCanvas.addEventListener("pointerup", stopDrawing);
  drawingCanvas.addEventListener("pointercancel", stopDrawing);
  drawingCanvas.addEventListener("lostpointercapture", stopDrawing);

  document.querySelectorAll(".color-btn").forEach(button => {
    button.addEventListener("click", () => {
      currentColor = button.dataset.color;

      document.querySelectorAll(".color-btn")
        .forEach(b => b.classList.remove("active"));

      button.classList.add("active");
    });
  });

  document.getElementById("brushSize")?.addEventListener("input", event => {
    brushSize = Number(event.target.value);
  });

  document.getElementById("clearDrawing")?.addEventListener("click", () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
  });

  document.getElementById("saveDrawing")?.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "my-little-drawing.png";
    link.href = drawingCanvas.toDataURL("image/png");
    link.click();
  });
}


// =====================================
// 4. TIC TAC TOE
// =====================================

const cells = [...document.querySelectorAll(".tic-cell")];
const gameStatus = document.getElementById("gameStatus");

let board = Array(9).fill("");
let gameOver = false;
let playerTurn = true;

const winningCombos = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function getWinner(state) {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;

    if (state[a] && state[a] === state[b] &&
        state[a] === state[c]) {
      return state[a];
    }
  }

  return state.every(Boolean) ? "draw" : null;
}

function updateBoard() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index];
    cell.disabled = Boolean(board[index]) || gameOver;
  });
}

function checkGame() {
  const result = getWinner(board);

  if (result === "X") {
    gameStatus.textContent = "You win! Great job! 🎉";
    gameOver = true;
  } else if (result === "O") {
    gameStatus.textContent = "The computer wins! Try again!";
    gameOver = true;
  } else if (result === "draw") {
    gameStatus.textContent = "It's a tie! 🤝";
    gameOver = true;
  }

  updateBoard();
  return Boolean(result);
}

function computerMove() {
  if (gameOver) return;

  const empty = board
    .map((value, index) => value === "" ? index : -1)
    .filter(index => index !== -1);

  if (!empty.length) return;

  function findMove(symbol) {
    for (const index of empty) {
      const testBoard = [...board];
      testBoard[index] = symbol;

      if (getWinner(testBoard) === symbol) {
        return index;
      }
    }
    return null;
  }

  let move = findMove("O");

  if (move === null) move = findMove("X");

  if (move === null && empty.includes(4)) move = 4;

  if (move === null) {
    const corners = [0, 2, 6, 8].filter(i => empty.includes(i));
    if (corners.length) {
      move = corners[Math.floor(Math.random() * corners.length)];
    }
  }

  if (move === null) {
    move = empty[Math.floor(Math.random() * empty.length)];
  }

  board[move] = "O";
  playerTurn = true;

  updateBoard();

  if (!checkGame()) {
    gameStatus.textContent = "Your turn! Place an X.";
  }
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {
    if (gameOver || !playerTurn || board[index]) return;

    board[index] = "X";
    playerTurn = false;

    updateBoard();

    if (checkGame()) return;

    gameStatus.textContent = "Computer's turn...";

    setTimeout(computerMove, 400);
  });
});

document.getElementById("resetGame")?.addEventListener("click", () => {
  board = Array(9).fill("");
  gameOver = false;
  playerTurn = true;

  gameStatus.textContent = "Your turn! X goes first.";
  updateBoard();
});

updateBoard();


// =====================================
// 5. RANDOM FACT GENERATOR
// =====================================

const facts = [
  "I've been dancing for over 10 years! 💃",
  "I've studied piano for 11 years. 🎹",
  "I love pandas. 🐼",
  "Lavender is my favorite color. 💜",
  "I would love to visit Tokyo, Japan. 🇯🇵",
  "I'm interested in immunology and neuroscience. 🧠",
  "I love matcha desserts. 🍵",
  "I enjoy making science more accessible to younger students. 🔬",
  "I love both biology and chemistry. 🧬",
  "I've explored molecular structure through hands-on experiments. 🧪"
];

const randomFact = document.getElementById("randomFact");

document.getElementById("factButton")?.addEventListener("click", () => {
  if (!randomFact) return;

  const current = randomFact.textContent;
  let next;

  do {
    next = facts[Math.floor(Math.random() * facts.length)];
  } while (next === current);

  randomFact.textContent = next;
});


// =====================================
// 6. WISH UPON A STAR
// =====================================

const wishSky = document.getElementById("wishSky");

document.getElementById("wishButton")?.addEventListener("click", () => {
  if (!wishSky) return;

  const starSymbols = ["✦", "✧", "★", "☆", "⋆"];

  wishSky.innerHTML = "";

  for (let i = 0; i < 12; i++) {
    const star = document.createElement("span");

    star.textContent =
      starSymbols[Math.floor(Math.random() * starSymbols.length)];

    star.style.fontSize = `${15 + Math.random() * 25}px`;
    star.style.opacity = 0;
    star.style.transition = "opacity .5s";

    wishSky.appendChild(star);

    setTimeout(() => {
      star.style.opacity = 1;
    }, i * 60);
  }
});


// =====================================
// 7. ENCOURAGEMENT GENERATOR
// =====================================

const encouragements = [
  "You don't have to have everything figured out to keep growing. 💜",
  "Small steps still move you forward. 🌷",
  "Your curiosity can take you somewhere wonderful. ✨",
  "Progress matters more than perfection.",
  "It's okay to learn something slowly. Keep going. 🌱",
  "You are allowed to try, make mistakes, and try again.",
  "Every expert was once a beginner. 🧪",
  "Your effort today is building something for tomorrow.",
  "Take a breath. One thing at a time. ☁️",
  "There is no single timeline for figuring things out.",
  "Be proud of the things you are learning along the way. 🌸",
  "Keep asking questions. That's where discoveries begin. 🔬"
];

const encouragementText = document.getElementById("encouragementText");

document.getElementById("encouragementButton")
  ?.addEventListener("click", () => {
    if (!encouragementText) return;

    let next;

    do {
      next = encouragements[
        Math.floor(Math.random() * encouragements.length)
      ];
    } while (next === encouragementText.textContent);

    encouragementText.textContent = next;
  });



// =====================================
// 8. MEMORY MATCH
// =====================================

const memoryTiles = [...document.querySelectorAll(".memory-tile")];
console.log("Memory tiles found:", memoryTiles.length);
console.log("Memory reset button:", document.getElementById("memoryReset"));
console.log("Reaction start button:", document.getElementById("reactionStart"));
console.log("Scramble button:", document.getElementById("scrambleCheck"));
const memoryMovesDisplay = document.getElementById("memoryMoves");
const memoryPairsDisplay = document.getElementById("memoryPairs");
const memoryStatus = document.getElementById("memoryStatus");

const memorySymbols = ["🌸", "🐼", "🪻", "🌙", "🍵", "⭐"];

let memoryCards = [];
let flippedCards = [];
let memoryMoves = 0;
let matchedPairs = 0;
let memoryLocked = false;

function shuffleArray(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function startMemoryGame() {
  memoryCards = shuffleArray([...memorySymbols, ...memorySymbols]);
  flippedCards = [];
  memoryMoves = 0;
  matchedPairs = 0;
  memoryLocked = false;

  memoryMovesDisplay.textContent = "0";
  memoryPairsDisplay.textContent = "0";
  memoryStatus.textContent = "Find the matching pairs!";

  memoryTiles.forEach(tile => {
    tile.textContent = "?";
    tile.classList.remove("matched");
    tile.disabled = false;
  });
}

memoryTiles.forEach(tile => {
  tile.addEventListener("click", () => {
    if (
      memoryLocked ||
      tile.classList.contains("matched") ||
      flippedCards.includes(tile)
    ) return;

    const index = Number(tile.dataset.card);

    tile.textContent = memoryCards[index];
    flippedCards.push(tile);

    if (flippedCards.length !== 2) return;

    memoryMoves++;
    memoryMovesDisplay.textContent = memoryMoves;

    const [first, second] = flippedCards;

    if (first.textContent === second.textContent) {
      first.classList.add("matched");
      second.classList.add("matched");

      first.disabled = true;
      second.disabled = true;

      matchedPairs++;
      memoryPairsDisplay.textContent = matchedPairs;
      flippedCards = [];

      if (matchedPairs === 6) {
        memoryStatus.textContent =
          `You found all the pairs in ${memoryMoves} moves! 🎉`;
      }
    } else {
      memoryLocked = true;

      setTimeout(() => {
        first.textContent = "?";
        second.textContent = "?";
        flippedCards = [];
        memoryLocked = false;
      }, 900);
    }
  });
});

document.getElementById("memoryReset")
  ?.addEventListener("click", startMemoryGame);

if (memoryTiles.length === 12) {
  startMemoryGame();
}


// =====================================
// 9. REACTION TIME
// =====================================

const reactionBox = document.getElementById("reactionBox");
const reactionStart = document.getElementById("reactionStart");
const reactionStatus = document.getElementById("reactionStatus");

let reactionTimeout;
let reactionStartTime = 0;
let reactionState = "idle";

reactionStart?.addEventListener("click", () => {
  clearTimeout(reactionTimeout);

  reactionState = "waiting";
  reactionStart.disabled = true;

  reactionBox.classList.remove("go");
  reactionBox.classList.add("waiting");
  reactionBox.textContent = "Wait for green...";
  reactionStatus.textContent = "Don't click yet!";

  reactionTimeout = setTimeout(() => {
    reactionState = "go";
    reactionStartTime = performance.now();

    reactionBox.classList.remove("waiting");
    reactionBox.classList.add("go");
    reactionBox.textContent = "CLICK NOW!";
    reactionStatus.textContent = "Go! Go! Go!";
  }, 1500 + Math.random() * 3000);
});

reactionBox?.addEventListener("click", () => {
  if (reactionState === "waiting") {
    clearTimeout(reactionTimeout);
    reactionState = "idle";

    reactionBox.classList.remove("waiting");
    reactionBox.textContent = "Too early!";
    reactionStatus.textContent = "Wait until the box turns green.";
    reactionStart.disabled = false;

  } else if (reactionState === "go") {
    const time = Math.round(performance.now() - reactionStartTime);

    reactionState = "idle";
    reactionBox.classList.remove("go");
    reactionBox.textContent = `${time} ms`;

    reactionStatus.textContent =
      time < 250 ? "Amazing reflexes! ⚡" : "Nice reaction! Try again!";

    reactionStart.disabled = false;
  }
});


// =====================================
// 10. WORD SCRAMBLE
// =====================================

const scrambleWords = [
  { word: "LAVENDER", hint: "A soft purple color 💜" },
  { word: "SCIENCE", hint: "The study of the natural world 🔬" },
  { word: "PANDA", hint: "A black-and-white animal 🐼" },
  { word: "PIANO", hint: "A musical instrument 🎹" },
  { word: "GALAXY", hint: "A huge collection of stars 🌌" },
  { word: "FLOWER", hint: "A colorful part of a plant 🌸" },
  { word: "DANCING", hint: "Moving to music 💃" },
  { word: "CHEMISTRY", hint: "The study of matter 🧪" }
];

const scrambleWord = document.getElementById("scrambleWord");
const scrambleInput = document.getElementById("scrambleInput");
const scrambleStatus = document.getElementById("scrambleStatus");

let currentScramble;

function createScrambledWord(word) {
  let letters = shuffleArray(word.split("")).join("");

  // Make sure the scrambled word isn't accidentally unchanged.
  if (letters === word) {
    letters = letters.slice(1) + letters[0];
  }

  return letters;
}

function newScramble() {
  currentScramble =
    scrambleWords[Math.floor(Math.random() * scrambleWords.length)];

  const scrambled = createScrambledWord(currentScramble.word);

  scrambleWord.textContent = scrambled.split("").join(" ");
  scrambleInput.value = "";
  scrambleStatus.textContent = `Hint: ${currentScramble.hint}`;
}

document.getElementById("scrambleCheck")
  ?.addEventListener("click", () => {
    const answer = scrambleInput.value.trim().toUpperCase();

    if (!answer) {
      scrambleStatus.textContent = "Type your guess first!";
      return;
    }

    if (answer === currentScramble.word) {
      scrambleStatus.textContent = "Correct! You got it! 🎉";
    } else {
      scrambleStatus.textContent = "Not quite! Try again. 💜";
    }
  });

document.getElementById("scrambleNext")
  ?.addEventListener("click", newScramble);

scrambleInput?.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    document.getElementById("scrambleCheck").click();
  }
});

if (scrambleWord) newScramble();


// =====================================
// 11. GUESS THE NUMBER
// =====================================

const numberGuessInput = document.getElementById("numberGuessInput");
const numberGuessStatus = document.getElementById("numberGuessStatus");
const numberGuessButton = document.getElementById("numberGuessButton");

let secretNumber;
let numberTries;
let numberFinished = false;

function startNumberGame() {
  secretNumber = Math.floor(Math.random() * 50) + 1;
  numberTries = 7;
  numberFinished = false;

  numberGuessInput.value = "";
  numberGuessInput.disabled = false;
  numberGuessButton.disabled = false;

  numberGuessStatus.textContent = "You have 7 tries. Good luck!";
}

numberGuessButton?.addEventListener("click", () => {
  if (numberFinished) return;

  const guess = Number(numberGuessInput.value);

  if (
    numberGuessInput.value.trim() === "" ||
    !Number.isInteger(guess) ||
    guess < 1 ||
    guess > 50
  ) {
    numberGuessStatus.textContent = "Enter a whole number from 1 to 50!";
    return;
  }

  numberTries--;

  if (guess === secretNumber) {
    numberGuessStatus.textContent = "You got it! Amazing! 🎉";
    numberFinished = true;

  } else if (numberTries === 0) {
    numberGuessStatus.textContent =
      `Out of tries! The number was ${secretNumber}.`;
    numberFinished = true;

  } else if (guess < secretNumber) {
    numberGuessStatus.textContent =
      `Too low! ${numberTries} tries left.`;

  } else {
    numberGuessStatus.textContent =
      `Too high! ${numberTries} tries left.`;
  }

  if (numberFinished) {
    numberGuessInput.disabled = true;
    numberGuessButton.disabled = true;
  }
});

numberGuessInput?.addEventListener("keydown", event => {
  if (event.key === "Enter") numberGuessButton.click();
});

document.getElementById("numberGuessReset")
  ?.addEventListener("click", startNumberGame);

if (numberGuessInput) startNumberGame();


// =====================================
// 12. ROCK PAPER SCISSORS
// =====================================

let playerScore = 0;
let computerScore = 0;

const rpsStatus = document.getElementById("rpsStatus");
const rpsScore = document.getElementById("rpsScore");

document.querySelectorAll(".choice-btn").forEach(button => {
  button.addEventListener("click", () => {
    const player = button.dataset.choice;
    const choices = ["rock", "paper", "scissors"];

    const computer =
      choices[Math.floor(Math.random() * choices.length)];

    if (player === computer) {
      rpsStatus.textContent =
        `You both chose ${player}. It's a tie! 🤝`;

    } else if (
      (player === "rock" && computer === "scissors") ||
      (player === "paper" && computer === "rock") ||
      (player === "scissors" && computer === "paper")
    ) {
      playerScore++;
      rpsStatus.textContent =
        `You chose ${player}, computer chose ${computer}. You win! 🎉`;

    } else {
      computerScore++;
      rpsStatus.textContent =
        `You chose ${player}, computer chose ${computer}. Computer wins!`;
    }

    rpsScore.textContent =
      `You: ${playerScore} · Computer: ${computerScore}`;
  });
});


// =====================================
// 13. QUICK MATH
// =====================================

const mathQuestion = document.getElementById("mathQuestion");
const mathAnswer = document.getElementById("mathAnswer");
const mathStatus = document.getElementById("mathStatus");

let correctMathAnswer;
let mathScore = 0;

function newMathQuestion() {
  const a = Math.floor(Math.random() * 15) + 1;
  const b = Math.floor(Math.random() * 15) + 1;

  const operations = ["+", "-", "×"];
  const operation =
    operations[Math.floor(Math.random() * operations.length)];

  if (operation === "+") {
    correctMathAnswer = a + b;
  } else if (operation === "-") {
    correctMathAnswer = a - b;
  } else {
    correctMathAnswer = a * b;
  }

  mathQuestion.textContent = `${a} ${operation} ${b} = ?`;
  mathAnswer.value = "";
}

document.getElementById("mathSubmit")
  ?.addEventListener("click", () => {
    if (mathAnswer.value.trim() === "") {
      mathStatus.textContent = `Score: ${mathScore} · Enter an answer first!`;
      return;
    }

    if (Number(mathAnswer.value) === correctMathAnswer) {
      mathScore++;
      mathStatus.textContent = `Correct! 🎉 Score: ${mathScore}`;
    } else {
      mathStatus.textContent =
        `Not quite! The answer was ${correctMathAnswer}. Score: ${mathScore}`;
    }

    newMathQuestion();
  });

document.getElementById("mathNew")
  ?.addEventListener("click", newMathQuestion);

mathAnswer?.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    document.getElementById("mathSubmit").click();
  }
});

if (mathQuestion) newMathQuestion();


// =====================================
// 14. COLOR SEQUENCE
// =====================================

const sequenceButtons = [
  ...document.querySelectorAll(".sequence-btn")
];

const sequenceStatus = document.getElementById("sequenceStatus");
const sequenceStart = document.getElementById("sequenceStart");

const sequenceColors = ["pink", "purple", "blue", "green"];

let colorSequence = [];
let sequencePlayerIndex = 0;
let sequenceActive = false;
let sequenceRound = 0;
let sequenceTimers = [];

function clearSequenceTimers() {
  sequenceTimers.forEach(timer => clearTimeout(timer));
  sequenceTimers = [];
}

function flashColor(color) {
  const button = sequenceButtons.find(
    item => item.dataset.color === color
  );

  if (!button) return;

  button.classList.add("active");

  const timer = setTimeout(() => {
    button.classList.remove("active");
  }, 350);

  sequenceTimers.push(timer);
}

function showSequence() {
  sequenceActive = false;
  sequencePlayerIndex = 0;

  sequenceStatus.textContent = "Watch carefully...";

  colorSequence.forEach((color, index) => {
    const timer = setTimeout(() => {
      flashColor(color);

      if (index === colorSequence.length - 1) {
        const finalTimer = setTimeout(() => {
          sequenceActive = true;
          sequenceStatus.textContent = "Your turn! Repeat the sequence.";
        }, 450);

        sequenceTimers.push(finalTimer);
      }
    }, index * 750);

    sequenceTimers.push(timer);
  });
}

function addSequenceColor() {
  colorSequence.push(
    sequenceColors[Math.floor(Math.random() * sequenceColors.length)]
  );

  sequenceRound = colorSequence.length;
  showSequence();
}

function startSequenceGame() {
  clearSequenceTimers();

  sequenceButtons.forEach(button => button.classList.remove("active"));

  colorSequence = [];
  sequenceRound = 0;
  sequenceStatus.textContent = "Watch the colors!";

  addSequenceColor();
}

sequenceButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (!sequenceActive) return;

    const chosen = button.dataset.color;
    flashColor(chosen);

    if (chosen !== colorSequence[sequencePlayerIndex]) {
      sequenceActive = false;
      sequenceStatus.textContent =
        `Game over! You reached level ${sequenceRound - 1}. Try again!`;
      return;
    }

    sequencePlayerIndex++;

    if (sequencePlayerIndex === colorSequence.length) {
      sequenceActive = false;
      sequenceStatus.textContent = "Correct! Next level! 🌟";

      const timer = setTimeout(addSequenceColor, 900);
      sequenceTimers.push(timer);
    }
  });
});

sequenceStart?.addEventListener("click", startSequenceGame);


// =====================================
// 15. CLICK CHALLENGE
// =====================================

const clickCount = document.getElementById("clickCount");
const clickStatus = document.getElementById("clickStatus");
const clickStart = document.getElementById("clickStart");
const clickTarget = document.getElementById("clickTarget");

let clicks = 0;
let clickTimeLeft = 10;
let clickTimer = null;
let clickGameActive = false;

clickStart?.addEventListener("click", () => {
  clearInterval(clickTimer);

  clicks = 0;
  clickTimeLeft = 10;
  clickGameActive = true;

  clickCount.textContent = "0";
  clickStatus.textContent = "10 seconds left!";
  clickTarget.disabled = false;
  clickStart.disabled = true;

  clickTimer = setInterval(() => {
    clickTimeLeft--;

    clickStatus.textContent =
      `${clickTimeLeft} seconds left!`;

    if (clickTimeLeft <= 0) {
      clearInterval(clickTimer);

      clickGameActive = false;
      clickTarget.disabled = true;
      clickStart.disabled = false;

      clickStatus.textContent =
        `Time's up! You clicked ${clicks} times! 🎉`;
    }
  }, 1000);
});

clickTarget?.addEventListener("click", () => {
  if (!clickGameActive) return;

  clicks++;
  clickCount.textContent = clicks;
});


// =====================================
// 16. SCROLL REVEAL
// =====================================

const revealItems = document.querySelectorAll(
  ".section-heading, .about-card, .feature-card, .info-card, " +
  ".timeline-item, .award-card, .gallery-placeholder, .game-card"
);

if ("IntersectionObserver" in window) {
  revealItems.forEach(item => {
    item.style.opacity = "0";
    item.style.transform = "translateY(18px)";
    item.style.transition =
      "opacity .7s ease, transform .7s ease";
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => observer.observe(item));
}

console.log("Welcome to my little world! ✿");

/* =====================================
   INTERACTIVE GALAXY COVER
===================================== */

// 1. CREATE TWINKLING STARS

const galaxyStars = document.getElementById("galaxyStars");

if (galaxyStars) {
  for (let i = 0; i < 90; i++) {
    const star = document.createElement("span");

    star.className = "galaxy-star";
    star.textContent = Math.random() > 0.5 ? "✦" : "·";

    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.fontSize = (Math.random() * 12 + 5) + "px";
    star.style.setProperty("--duration", (Math.random() * 3 + 2) + "s");
    star.style.animationDelay = Math.random() * 3 + "s";

    galaxyStars.appendChild(star);
  }
}



/* =====================================
   CLICK TO MAKE A WISH
===================================== */

const galaxyHero = document.querySelector(".galaxy-hero");
const wishCount = document.getElementById("wishCount");

let totalWishes = 0;

if (galaxyHero) {
  galaxyHero.addEventListener("click", function(event) {

    // Ignore clicks on buttons and links
    if (event.target.closest("a, button")) return;

    // Increase wish counter
    totalWishes++;

    if (wishCount) {
      wishCount.textContent = totalWishes;
    }

    // Create a sparkle burst
    const rect = galaxyHero.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    for (let i = 0; i < 8; i++) {
      const sparkle = document.createElement("span");

      sparkle.className = "galaxy-burst";
      sparkle.textContent = ["✦", "✧", "⋆", "·"][i % 4];

      sparkle.style.left = x + "px";
      sparkle.style.top = y + "px";

      const angle = (Math.PI * 2 * i) / 8;
      const distance = 35 + Math.random() * 30;

      sparkle.style.setProperty(
        "--dx",
        Math.cos(angle) * distance + "px"
      );

      sparkle.style.setProperty(
        "--dy",
        Math.sin(angle) * distance + "px"
      );

      galaxyHero.appendChild(sparkle);

      setTimeout(() => sparkle.remove(), 1000);
    }
  });
}


// 3. CLICK THE MOON TO REVEAL A MESSAGE

const galaxyMoon = document.getElementById("galaxyMoon");
const moonMessage = document.getElementById("moonMessage");

if (galaxyMoon && moonMessage) {
  galaxyMoon.addEventListener("click", function() {
    moonMessage.classList.toggle("show");
  });
}


// 4. SHOOTING STARS


/* =====================================
   SHOOTING STARS
===================================== */

if (galaxyHero) {
  function createShootingStar() {
    const star = document.createElement("span");
    star.className = "shooting-star";

    const startX = Math.random() * galaxyHero.clientWidth;
    const startY = Math.random() * galaxyHero.clientHeight * 0.65;

    star.style.left = startX + "px";
    star.style.top = startY + "px";

    galaxyHero.appendChild(star);

    setTimeout(() => star.remove(), 1600);
  }

  function scheduleShootingStar() {
    const delay = 3500 + Math.random() * 5000;

    setTimeout(() => {
      createShootingStar();
      scheduleShootingStar();
    }, delay);
  }

  scheduleShootingStar();
}


// 5. STARS REACT TO YOUR MOUSE

if (galaxyStars && galaxyHero) {
  galaxyHero.addEventListener("mousemove", function(event) {
    const rect = galaxyHero.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    galaxyStars.querySelectorAll(".galaxy-star").forEach(star => {
      const starX = parseFloat(star.style.left) / 100 * rect.width;
      const starY = parseFloat(star.style.top) / 100 * rect.height;

      const distance = Math.hypot(mouseX - starX, mouseY - starY);

      if (distance < 100) {
        star.style.color = "#e5b8ff";
        star.style.textShadow = "0 0 12px #b99cff";
      } else {
        star.style.color = "";
        star.style.textShadow = "";
      }
    });
  });
}

console.log("Interactive galaxy loaded! ✨");




/* PLANET SECRET MESSAGES */

document.querySelectorAll(".planet").forEach(function(planet) {
  planet.onclick = function(event) {
    event.preventDefault();
    event.stopPropagation();

    const messageBox = document.getElementById("planetMessage");
    if (!messageBox) return;

    // Clicking the same planet again hides the message
    if (
      messageBox.classList.contains("show") &&
      messageBox.dataset.activePlanet === this.dataset.message
    ) {
      messageBox.classList.remove("show");
      messageBox.dataset.activePlanet = "";
      return;
    }

    // Show the selected planet's message
    messageBox.innerText = this.dataset.message;
    messageBox.dataset.activePlanet = this.dataset.message;
    messageBox.classList.add("show");
  };
});
