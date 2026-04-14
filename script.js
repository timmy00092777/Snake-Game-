const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const gameOverBox = document.getElementById("gameOverBox");

let grid = 20;
let snake, apple, obstacles;
let count, speed, score;
let isPaused = false;

let highScore = localStorage.getItem("snakeHigh") || 0;
highScoreEl.textContent = highScore;

// 🔊 SOUND (NO MP3)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(freq, duration) {
  let osc = audioCtx.createOscillator();
  let gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.frequency.value = freq;
  osc.type = "square";

  osc.start();

  gain.gain.setValueAtTime(1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.stop(audioCtx.currentTime + duration);
}

// START GAME
function startGame() {
  gameOverBox.classList.add("hidden");

  let level = parseInt(document.getElementById("level").value);
  speed = parseInt(document.getElementById("difficulty").value);

  snake = {
    x: 160,
    y: 160,
    dx: grid,
    dy: 0,
    cells: [],
    maxCells: 4
  };

  apple = randomPos();
  obstacles = generateObstacles(level);

  score = 0;
  count = 0;
  isPaused = false;

  scoreEl.textContent = score;
}

// QUIT GAME
function quitGame() {
  snake = null;
  isPaused = false;
  gameOverBox.classList.add("hidden");
}

// RANDOM POSITION
function randomPos() {
  return {
    x: Math.floor(Math.random() * 20) * grid,
    y: Math.floor(Math.random() * 20) * grid
  };
}

// GENERATE OBSTACLES
function generateObstacles(level) {
  let arr = [];
  for (let i = 0; i < level * 3; i++) {
    arr.push(randomPos());
  }
  return arr;
}

// GAME LOOP
function loop() {
  requestAnimationFrame(loop);

  if (!snake || isPaused) return;

  if (++count < speed) return;
  count = 0;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // MOVE
  snake.x += snake.dx;
  snake.y += snake.dy;

  // WRAP WALLS
  if (snake.x < 0) snake.x = canvas.width - grid;
  if (snake.x >= canvas.width) snake.x = 0;
  if (snake.y < 0) snake.y = canvas.height - grid;
  if (snake.y >= canvas.height) snake.y = 0;

  // BODY
  snake.cells.unshift({ x: snake.x, y: snake.y });

  if (snake.cells.length > snake.maxCells) {
    snake.cells.pop();
  }

  // DRAW APPLE
  ctx.fillStyle = "red";
  ctx.fillRect(apple.x, apple.y, grid, grid);

  // DRAW OBSTACLES
  ctx.fillStyle = "gray";
  obstacles.forEach(o => {
    ctx.fillRect(o.x, o.y, grid, grid);

    if (snake.x === o.x && snake.y === o.y) {
      gameOver();
    }
  });

  // DRAW SNAKE
  ctx.fillStyle = "cyan";
  snake.cells.forEach((cell, index) => {

    ctx.fillRect(cell.x, cell.y, grid - 1, grid - 1);

    // 🍎 EAT
    if (cell.x === apple.x && cell.y === apple.y) {
      snake.maxCells++;
      score++;
      scoreEl.textContent = score;

      playSound(600, 0.1);

      apple = randomPos();
    }

    // 💥 SELF COLLISION
    for (let i = index + 1; i < snake.cells.length; i++) {
      let other = snake.cells[i];

      if (other && cell.x === other.x && cell.y === other.y) {
        gameOver();
      }
    }
  });

  // ⏸️ SHOW PAUSE TEXT
  if (isPaused) {
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("PAUSED", canvas.width / 2 - 40, canvas.height / 2);
  }
}

// GAME OVER
function gameOver() {
  playSound(100, 0.3);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHigh", highScore);
    highScoreEl.textContent = highScore;
  }

  gameOverBox.classList.remove("hidden");
  snake = null;
}

// CONTROLS
document.addEventListener("keydown", function (e) {
  if (!snake) return;

  // MOVE
  if (e.key === "ArrowLeft" && snake.dx === 0) {
    snake.dx = -grid;
    snake.dy = 0;
  } else if (e.key === "ArrowUp" && snake.dy === 0) {
    snake.dy = -grid;
    snake.dx = 0;
  } else if (e.key === "ArrowRight" && snake.dx === 0) {
    snake.dx = grid;
    snake.dy = 0;
  } else if (e.key === "ArrowDown" && snake.dy === 0) {
    snake.dy = grid;
    snake.dx = 0;
  }

  // ⏸️ PAUSE / RESUME
  if (e.key.toLowerCase() === "p") {
    isPaused = !isPaused;
    playSound(300, 0.05);
  }
});


// 📱 TOUCH CONTROLS FOR MOBILE
let startX = 0;
let startY = 0;

canvas.addEventListener("touchstart", function (e) {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});

canvas.addEventListener("touchend", function (e) {
  let endX = e.changedTouches[0].clientX;
  let endY = e.changedTouches[0].clientY;

  let dx = endX - startX;
  let dy = endY - startY;

  if (Math.abs(dx) > Math.abs(dy)) {
    // horizontal swipe
    if (dx > 0 && snake.dx === 0) {
      snake.dx = grid;
      snake.dy = 0;
    } else if (dx < 0 && snake.dx === 0) {
      snake.dx = -grid;
      snake.dy = 0;
    }
  } else {
    // vertical swipe
    if (dy > 0 && snake.dy === 0) {
      snake.dy = grid;
      snake.dx = 0;
    } else if (dy < 0 && snake.dy === 0) {
      snake.dy = -grid;
      snake.dx = 0;
    }
  }
});

// START LOOP
requestAnimationFrame(loop);