(function () {
  var COLS = 10, ROWS = 20;
  var BLOCK = 30;
  var canvas = document.getElementById("tetris-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("tetris-score");
  var levelEl = document.getElementById("tetris-level");
  var linesEl = document.getElementById("tetris-lines");
  var startBtn = document.getElementById("tetris-start");

  var colors = ["#f973a1", "#2dd4bf", "#eab308", "#ff40d2", "#1e3a5f", "#2d4a7c", "#94a3b8"];
  var shapes = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,1],[1,1,0]],
    [[1,1,0],[0,1,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[1,1,1],[0,1,0]]
  ];

  var grid = [];
  var piece = null;
  var nextPiece = null;
  var score = 0, level = 1, lines = 0;
  var running = false;
  var lastTime = 0;
  var dropInterval = 1000;

  function initGrid() {
    grid = [];
    for (var r = 0; r < ROWS; r++) {
      grid[r] = [];
      for (var c = 0; c < COLS; c++) grid[r][c] = 0;
    }
  }

  function randomPiece() {
    var i = Math.floor(Math.random() * shapes.length);
    return { shape: shapes[i].map(function(row) { return row.slice(); }), color: colors[i] };
  }

  function spawn() {
    if (nextPiece) piece = nextPiece;
    else piece = randomPiece();
    nextPiece = randomPiece();
    piece.x = Math.floor(COLS / 2) - Math.ceil(piece.shape[0].length / 2);
    piece.y = 0;
    if (collides(piece)) {
      running = false;
      startBtn.textContent = "Start";
    }
  }

  function collides(p, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (var r = 0; r < p.shape.length; r++) {
      for (var c = 0; c < p.shape[r].length; c++) {
        if (!p.shape[r][c]) continue;
        var ny = p.y + r + dy, nx = p.x + c + dx;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && grid[ny][nx]) return true;
      }
    }
    return false;
  }

  function merge() {
    for (var r = 0; r < piece.shape.length; r++) {
      for (var c = 0; c < piece.shape[0].length; c++) {
        if (piece.shape[r][c]) {
          var y = piece.y + r, x = piece.x + c;
          if (y >= 0) grid[y][x] = piece.color;
        }
      }
    }
  }

  function clearLines() {
    var cleared = 0;
    for (var r = ROWS - 1; r >= 0; r--) {
      if (grid[r].every(function(cell) { return cell !== 0; })) {
        grid.splice(r, 1);
        grid.unshift(Array(COLS).fill(0));
        cleared++;
        r++;
      }
    }
    if (cleared > 0) {
      lines += cleared;
      score += [0, 100, 300, 500, 800][cleared] * level;
      level = Math.floor(lines / 10) + 1;
      dropInterval = Math.max(100, 1000 - (level - 1) * 80);
    }
  }

  function rotate(p) {
    var out = [];
    for (var c = 0; c < p.shape[0].length; c++) {
      out[c] = [];
      for (var r = p.shape.length - 1; r >= 0; r--) out[c].push(p.shape[r][c]);
    }
    return out;
  }

  function drawBlock(x, y, color) {
    var px = x * BLOCK, py = y * BLOCK;
    ctx.fillStyle = color;
    ctx.fillRect(px + 1, py + 1, BLOCK - 2, BLOCK - 2);
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.fillRect(px + 1, py + 1, BLOCK - 4, 4);
  }

  function draw() {
    var w = canvas.width, h = canvas.height;
    ctx.fillStyle = "#050009";
    ctx.fillRect(0, 0, w, h);

    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (grid[r][c]) drawBlock(c, r, grid[r][c]);
      }
    }
    if (piece && running) {
      for (var r = 0; r < piece.shape.length; r++) {
        for (var c = 0; c < piece.shape[r].length; c++) {
          if (piece.shape[r][c]) drawBlock(piece.x + c, piece.y + r, piece.color);
        }
      }
    }

    if (scoreEl) scoreEl.textContent = score;
    if (levelEl) levelEl.textContent = level;
    if (linesEl) linesEl.textContent = lines;
  }

  function tick() {
    if (!running || !piece) return;
    if (collides(piece, 0, 1)) {
      merge();
      clearLines();
      spawn();
    } else {
      piece.y++;
    }
    draw();
  }

  function loop(now) {
    if (running && piece) {
      if (now - lastTime > dropInterval) {
        lastTime = now;
        tick();
      }
    }
    requestAnimationFrame(loop);
  }

  function handleInput(action) {
    if (!piece || !running) return;
    if (action === "left" && !collides(piece, -1, 0)) { piece.x--; draw(); }
    if (action === "right" && !collides(piece, 1, 0)) { piece.x++; draw(); }
    if (action === "down") { tick(); }
    if (action === "hard-drop") {
      while (!collides(piece, 0, 1)) piece.y++;
      tick();
    }
    if (action === "rotate") {
      var rotated = { shape: rotate(piece), x: piece.x, y: piece.y, color: piece.color };
      if (!collides(rotated)) { piece.shape = rotated.shape; draw(); }
    }
  }

  document.addEventListener("keydown", function (e) {
    if (!piece || !running) return;
    if (e.key === "ArrowLeft") { handleInput("left"); e.preventDefault(); }
    if (e.key === "ArrowRight") { handleInput("right"); e.preventDefault(); }
    if (e.key === "ArrowDown") { handleInput("down"); e.preventDefault(); }
    if (e.key === " ") { handleInput("hard-drop"); e.preventDefault(); }
    if (e.key === "ArrowUp") { handleInput("rotate"); e.preventDefault(); }
  });

  var tetrisButtons = document.querySelectorAll(".tetris-touch-btn");
  tetrisButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var action = btn.getAttribute("data-action");
      handleInput(action);
    });
  });

  if (startBtn) {
    startBtn.addEventListener("click", function () {
      if (running) {
        running = false;
        startBtn.textContent = "Resume";
      } else {
        if (!piece) {
          initGrid();
          score = 0; level = 1; lines = 0;
          dropInterval = 1000;
          nextPiece = null;
          spawn();
        }
        running = true;
        lastTime = performance.now();
        startBtn.textContent = "Pause";
      }
    });
  }

  initGrid();
  draw();
  requestAnimationFrame(loop);
})();
