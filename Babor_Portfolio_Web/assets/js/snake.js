(function () {
  var canvas = document.getElementById("snake-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("snake-score");
  var highEl = document.getElementById("snake-high");
  var startBtn = document.getElementById("snake-start");

  var GRID = 20;
  var w = canvas.width, h = canvas.height;
  var cols = w / GRID, rows = h / GRID;

  var snake = [];
  var food = { x: 0, y: 0 };
  var dx = 0, dy = 0;
  var score = 0, high = parseInt(localStorage.getItem("snakeHigh") || "0", 10);
  var running = false;
  var gameLoop = null;

  function randCell() {
    return { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
  }

  function placeFood() {
    do {
      food = randCell();
    } while (snake.some(function(s) { return s.x === food.x && s.y === food.y; }));
  }

  function init() {
    snake = [{ x: Math.floor(cols / 2), y: Math.floor(rows / 2) }];
    dx = 0; dy = 0;
    placeFood();
    score = 0;
  }

  function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * GRID + 1, y * GRID + 1, GRID - 2, GRID - 2);
  }

  function draw() {
    ctx.fillStyle = "#050009";
    ctx.fillRect(0, 0, w, h);

    snake.forEach(function(seg, i) {
      drawCell(seg.x, seg.y, i === 0 ? "#2dd4bf" : "#f973a1");
    });
    drawCell(food.x, food.y, "#eab308");

    if (scoreEl) scoreEl.textContent = score;
    if (highEl) highEl.textContent = high;
  }

  function step() {
    if (!running || (dx === 0 && dy === 0)) return;
    var head = { x: snake[0].x + dx, y: snake[0].y + dy };
    if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows ||
        snake.some(function(s) { return s.x === head.x && s.y === head.y; })) {
      running = false;
      startBtn.textContent = "Start";
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (score > high) { high = score; localStorage.setItem("snakeHigh", high); }
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function setDirection(dir) {
    if (dir === "left" && dx !== 1) { dx = -1; dy = 0; }
    if (dir === "right" && dx !== -1) { dx = 1; dy = 0; }
    if (dir === "up" && dy !== 1) { dy = -1; dx = 0; }
    if (dir === "down" && dy !== -1) { dy = 1; dx = 0; }
  }

  document.addEventListener("keydown", function (e) {
    switch (e.key) {
      case "ArrowLeft": case "a": case "A": setDirection("left"); e.preventDefault(); break;
      case "ArrowRight": case "d": case "D": setDirection("right"); e.preventDefault(); break;
      case "ArrowUp": case "w": case "W": setDirection("up"); e.preventDefault(); break;
      case "ArrowDown": case "s": case "S": setDirection("down"); e.preventDefault(); break;
    }
  });

  var touchButtons = document.querySelectorAll(".snake-touch-btn");
  touchButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dir = btn.getAttribute("data-dir");
      setDirection(dir);
    });
  });

  if (startBtn) {
    startBtn.addEventListener("click", function () {
      if (running) {
        running = false;
        clearInterval(gameLoop);
        startBtn.textContent = "Resume";
      } else {
        if (snake.length <= 1 && dx === 0 && dy === 0) init();
        running = true;
        startBtn.textContent = "Pause";
        gameLoop = setInterval(step, 120);
      }
    });
  }

  init();
  draw();
})();
