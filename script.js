const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const startButton = document.getElementById("start");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
let snake;
let food;
let direction;
let nextDirection;
let score;
let timer;
let best = Number(localStorage.getItem("snake-best") || 0);

bestEl.textContent = best;

function reset() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = score;
  placeFood();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function draw() {
  ctx.fillStyle = "#10291f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#74c69d";
  for (const segment of snake) {
    ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
  }

  ctx.fillStyle = "#ff758f";
  ctx.beginPath();
  ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2 - 3, 0, Math.PI * 2);
  ctx.fill();
}

function tick() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitWall = head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some(segment => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    clearInterval(timer);
    timer = null;
    startButton.textContent = "Play again";
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem("snake-best", best);
    }
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function setDirection(x, y) {
  if (direction.x + x !== 0 || direction.y + y !== 0) {
    nextDirection = { x, y };
  }
}

function startGame() {
  clearInterval(timer);
  reset();
  startButton.textContent = "Restart";
  timer = setInterval(tick, 100);
}

startButton.addEventListener("click", startGame);

document.querySelectorAll("[data-direction]").forEach(button => {
  button.addEventListener("click", () => {
    const directions = {
      up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]
    };
    setDirection(...directions[button.dataset.direction]);
  });
});

document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0]
  };
  if (keys[event.key]) {
    event.preventDefault();
    setDirection(...keys[event.key]);
  }
});

reset();
