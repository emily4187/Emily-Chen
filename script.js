
// =====================================
// 1. LIGHT / DARK MODE
// =====================================

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  themeToggle.textContent =
    document.body.classList.contains("dark") ? "☀" : "☾";
});


// =====================================
// 2. ANIMATED STAR BACKGROUND
// =====================================

const starCanvas = document.getElementById("stars");
const starCtx = starCanvas.getContext("2d");

let stars = [];

function resizeStars() {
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

window.addEventListener("resize", resizeStars);
resizeStars();
animateStars();


// =====================================
// 3. DRAWING STUDIO
// =====================================

const drawingCanvas = document.getElementById("drawingCanvas");
const ctx = drawingCanvas.getContext("2d");

let drawing = false;
let currentColor = "#a78bfa";
let brushSize = 5;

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

document.getElementById("brushSize").addEventListener("input", event => {
  brushSize = Number(event.target.value);
});

document.getElementById("clearDrawing").addEventListener("click", () => {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
});

document.getElementById("saveDrawing").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "my-little-drawing.png";
  link.href = drawingCanvas.toDataURL("image/png");
  link.click();
});


// =====================================
// 4. TIC TAC TOE - PLAY AGAINST COMPUTER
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

  // Try to win first, then block the player.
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

  // Prefer center and corners.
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

document.getElementById("resetGame").addEventListener("click", () => {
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
  "I've explored molecular structure through UCLA COSMOS. 🧪"
];

const randomFact = document.getElementById("randomFact");

document.getElementById("factButton").addEventListener("click", () => {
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

document.getElementById("wishButton").addEventListener("click", () => {
  const stars = ["✦", "✧", "★", "☆", "⋆"];

  wishSky.innerHTML = "";

  for (let i = 0; i < 12; i++) {
    const star = document.createElement("span");

    star.textContent = stars[Math.floor(Math.random() * stars.length)];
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
// 7. SCROLL REVEAL ANIMATIONS
// =====================================

const revealItems = document.querySelectorAll(
  ".section-heading, .about-card, .feature-card, .info-card, " +
  ".timeline-item, .award-card, .gallery-placeholder, .game-card"
);

revealItems.forEach(item => {
  item.style.opacity = "0";
  item.style.transform = "translateY(18px)";
  item.style.transition = "opacity .7s ease, transform .7s ease";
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

console.log("Welcome to my little world! ✿");
