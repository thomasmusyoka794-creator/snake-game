const canvas = document.getElementById('game');
const ctx =canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
let best = Number(localStorage.getItem('best')) || 0;
bestEl.textContent = best;

const GRID = 20;
const COLS =canvas.width /GRID;
const ROWS = canvas.height /GRID;
const SPEEDS = {
    slow: 200,
    normal: 100,
    fast: 50,
};
const speedSelect = document.getElementById('speed');
let speed = SPEEDS[speedSelect.value];

let snake, direction, nextDirection, food, score, gameOver, started, paused, timer;

function reset() {
    snake = [
        { x:10, y:10 },
        { x:9, y:10 },
        { x:8, y:10 },
    ];
    direction = { x:1, y: 0 };
    nextDirection = { x:1, y: 0 };
    score = 0;
    gameOver = false;
    started = false;
    paused = false;
    clearInterval(timer);
    scoreEl.textContent = score;
    placeFood();
    draw();
    drawStartScreen();
    gameOverScreen.classList.add('hidden');
}

function drawStartScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = '24px Arial';
    ctx.fillText('Press Space to start', canvas.width / 2, canvas.height / 2);
}

function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = '24px Arial';
    ctx.fillText('Paused', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '16px Arial';
    ctx.fillText('Press P to resume', canvas.width / 2, canvas.height / 2 + 20);
}

function placeFood() {
    while (true) {
        const pos = {
            x: Math.floor(Math.random() * COLS),
            y: Math.floor(Math.random() * ROWS)
        };
        // make sure the food does not appear on the snake
        if (!snake.some(s => s.x === pos.x && s.y === pos.y)) {
            food = pos;
            return;
        }
    }
}

function update() {
    if (!started || gameOver || paused) return;

    direction = nextDirection;
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    //wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
        return endGame();
    }

    //self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
        return endGame();
    }

    snake.unshift(head);  // add the new head

    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreEl.textContent = score;
        placeFood();  // grow: keep the tail, so don't remove it
    }   else {
        snake.pop();  // move: remove the tail
    }

    draw();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = GRID; x < canvas.width; x += GRID) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = GRID; y < canvas.height; y += GRID) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    const foodX = food.x * GRID + GRID / 2;
    const foodY = food.y * GRID + GRID / 2;
    ctx.save();
    ctx.shadowColor = '#fb7185';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(foodX, foodY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.ellipse(foodX + 4, foodY - 7, 3, 1.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    for (let i = snake.length - 1; i >= 0; i--) {
        const segment = snake[i];
        const x = segment.x * GRID + GRID / 2;
        const y = segment.y * GRID + GRID / 2;
        if (i === snake.length - 1) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 18;
    ctx.stroke();
    const snakeGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    snakeGradient.addColorStop(0, '#a3e635');
    snakeGradient.addColorStop(1, '#34d399');
    ctx.strokeStyle = snakeGradient;
    ctx.lineWidth = 14;
    ctx.stroke();

    const headX = snake[0].x * GRID + GRID / 2;
    const headY = snake[0].y * GRID + GRID / 2;
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(Math.atan2(direction.y, direction.x));
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const eyeY of [-3.5, 3.5]) {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(3, eyeY, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#102a22';
        ctx.beginPath();
        ctx.arc(4, eyeY, 1, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

function endGame() {
  gameOver = true;
  started = false;
  clearInterval(timer);

  if (score > best) {
    best = score;
    localStorage.setItem('best', best);
    bestEl.textContent = best;
  }

  finalScoreEl.textContent = `Score: ${score}   Best: ${best}`;
  gameOverScreen.classList.remove('hidden');
}

function startGame() {
  if (started || gameOver) return;

  started = true;
  paused = false;
  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  draw();
  clearInterval(timer);
  timer = setInterval(update, speed);
}

document.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();

  // stop arrow keys and space from scrolling the page
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    e.preventDefault();
  }

  if (key === ' ') {
    if (gameOver) reset();
    startGame();
    return;
  }

  // P pauses and unpauses
  if (key === 'p' && started && !gameOver) {
    paused = !paused;
    if (paused) {
      drawPauseScreen();
    } else {
      draw();
    }
    return;
  }

  // the checks stop the snake from turning straight back into itself
  if ((key === 'arrowup' || key === 'w') && direction.y !== 1) {
    nextDirection = { x: 0, y: -1 };
  } else if ((key === 'arrowdown' || key === 's') && direction.y !== -1) {
    nextDirection = { x: 0, y: 1 };
  } else if ((key === 'arrowleft' || key === 'a') && direction.x !== 1) {
    nextDirection = { x: -1, y: 0 };
  } else if ((key === 'arrowright' || key === 'd') && direction.x !== -1) {
    nextDirection = { x: 1, y: 0 };
  }
});

speedSelect.addEventListener('change', () => {   
  speed = SPEEDS[speedSelect.value];
  if (started) {
    clearInterval(timer);
    if (!paused) {
      timer = setInterval(update, speed);
    }
  }
});

const startScreen = document.getElementById('start-screen');
const playBtn = document.getElementById('play-btn');

playBtn.addEventListener('click', () => {
  startGame();
}); 

const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const againBtn = document.getElementById('again-btn');

againBtn.addEventListener('click', () => {
  reset();
  startGame();
});

reset();
