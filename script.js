const boardSize = 20;
const board = document.getElementById("board");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const speedEl = document.getElementById("speed");
const speedSelect = document.getElementById("speed-select");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");

const baseInterval = 220;
const minInterval = 110;
const stepPenalty = 4;
const defaultSpeedMultiplier = 1;

let cells = [];
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = { x: 10, y: 10 };
let score = 0;
let bestScore = Number(localStorage.getItem("snake-best-score") || 0);
let speedMultiplier = Number(speedSelect.value || defaultSpeedMultiplier);
let isRunning = false;
let isPaused = false;
let gameTimer = null;

function initBoard() {
  board.innerHTML = "";
  cells = [];

  for (let i = 0; i < boardSize * boardSize; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    board.appendChild(cell);
    cells.push(cell);
  }
}

function updateBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("snake-best-score", String(bestScore));
  }

  bestScoreEl.textContent = bestScore;
}

function getCurrentInterval() {
  const speedLevel = Math.floor(score / 60);
  const scoreBoost = Math.max(0, baseInterval - speedLevel * stepPenalty);
  return Math.max(minInterval, Math.round(scoreBoost / speedMultiplier));
}

function updateSpeedLabel() {
  const level = Math.max(1, Math.floor(score / 60) + 1);
  speedEl.textContent = `${(level * speedMultiplier).toFixed(2).replace(/\.00$/, "")}x`;
}

function setStatus(message) {
  statusEl.textContent = message;
}

function clearGameTimer() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
}

function scheduleTimer() {
  clearGameTimer();
  gameTimer = setInterval(step, getCurrentInterval());
}

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = score;
  speedMultiplier = Number(speedSelect.value || defaultSpeedMultiplier);
  updateSpeedLabel();
  food = generateFood();
  isRunning = true;
  isPaused = false;
  pauseBtn.textContent = "暂停";
  setStatus("游戏中，方向键或 W/A/S/D 控制移动");

  scheduleTimer();
  render();
}

function startGame() {
  if (!isRunning || isPaused) {
    resetGame();
    return;
  }

  setStatus("游戏已开始，尽情享受吧！");
}

function pauseGame() {
  if (!isRunning) {
    return;
  }

  isPaused = !isPaused;

  if (isPaused) {
    clearGameTimer();
    pauseBtn.textContent = "继续";
    setStatus("暂停中，按继续或任意方向键继续游戏");
    return;
  }

  pauseBtn.textContent = "暂停";
  setStatus("游戏中，方向键或 W/A/S/D 控制移动");
  scheduleTimer();
}

function generateFood() {
  let x = 0;
  let y = 0;
  let valid = false;

  while (!valid) {
    x = Math.floor(Math.random() * boardSize);
    y = Math.floor(Math.random() * boardSize);
    valid = !snake.some((segment) => segment.x === x && segment.y === y);
  }

  return { x, y };
}

function step() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitWall =
    head.x < 0 ||
    head.y < 0 ||
    head.x >= boardSize ||
    head.y >= boardSize;

  const hitSelf = snake.some(
    (segment, index) => index !== snake.length - 1 && segment.x === head.x && segment.y === head.y
  );

  if (hitWall || hitSelf) {
    clearGameTimer();
    isRunning = false;
    isPaused = false;
    updateBestScore();
    pauseBtn.textContent = "暂停";
    setStatus(`游戏结束！本次得分：${score}，点击开始游戏重新挑战`);
    render();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    updateSpeedLabel();
    updateBestScore();
    food = generateFood();
    scheduleTimer();
  } else {
    snake.pop();
  }

  render();
}

function render() {
  cells.forEach((cell) => {
    cell.classList.remove("snake", "snake-head", "food");
  });

  snake.forEach((segment, index) => {
    const cellIndex = segment.y * boardSize + segment.x;
    const cell = cells[cellIndex];

    if (!cell) {
      return;
    }

    cell.classList.add("snake");
    if (index === 0) {
      cell.classList.add("snake-head");
    }
  });

  const foodIndex = food.y * boardSize + food.x;
  if (cells[foodIndex]) {
    cells[foodIndex].classList.add("food");
  }
}

function handleKeyDirection(next) {
  if (!isRunning || isPaused) {
    return;
  }

  if (direction.x + next.x === 0 && direction.y + next.y === 0) {
    return;
  }

  nextDirection = next;
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (key === " " || key === "enter") {
    event.preventDefault();
    if (!isRunning) {
      resetGame();
    } else {
      pauseGame();
    }
    return;
  }

  if (key === "arrowup" || key === "w") {
    handleKeyDirection({ x: 0, y: -1 });
  } else if (key === "arrowdown" || key === "s") {
    handleKeyDirection({ x: 0, y: 1 });
  } else if (key === "arrowleft" || key === "a") {
    handleKeyDirection({ x: -1, y: 0 });
  } else if (key === "arrowright" || key === "d") {
    handleKeyDirection({ x: 1, y: 0 });
  }
});

startBtn.addEventListener("click", () => {
  resetGame();
});

pauseBtn.addEventListener("click", () => {
  if (!isRunning) {
    resetGame();
    return;
  }

  pauseGame();
});

speedSelect.addEventListener("change", () => {
  speedMultiplier = Number(speedSelect.value || defaultSpeedMultiplier);
  updateSpeedLabel();

  if (isRunning && !isPaused) {
    scheduleTimer();
  }
});

bestScoreEl.textContent = bestScore;
updateSpeedLabel();
initBoard();
render();
setStatus("准备开始，按下开始游戏吧！");
