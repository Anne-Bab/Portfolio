(function () {
  var boardEl = document.getElementById("chess-board");
  var turnEl = document.getElementById("chess-turn");
  var resetBtn = document.getElementById("chess-reset");
  if (!boardEl) return;

  var SIZE = 8;
  var symbols = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var board = [];
  var selected = null;
  var turn = "w";

  function initBoard() {
    board = [
      ["r", "n", "b", "q", "k", "b", "n", "r"],
      ["p", "p", "p", "p", "p", "p", "p", "p"],
      ["", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      ["P", "P", "P", "P", "P", "P", "P", "P"],
      ["R", "N", "B", "Q", "K", "B", "N", "R"]
    ];
    selected = null;
    turn = "w";
    if (turnEl) turnEl.textContent = "White";
  }

  function isWhite(p) { return p && p === p.toUpperCase(); }
  function isBlack(p) { return p && p === p.toLowerCase(); }
  function pieceColor(p) { return isWhite(p) ? "w" : "b"; }

  function getMoves(r, c) {
    var piece = board[r][c];
    if (!piece) return [];
    var moves = [];
    var white = isWhite(piece);
    var P = white ? -1 : 1;

    function add(r2, c2) {
      if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
      var target = board[r2][c2];
      if (!target) moves.push([r2, c2]);
      else if (isWhite(target) !== white) moves.push([r2, c2]);
    }

    function addEmpty(r2, c2) {
      if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
      if (!board[r2][c2]) moves.push([r2, c2]);
    }

    function addCapture(r2, c2) {
      if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
      var target = board[r2][c2];
      if (target && isWhite(target) !== white) moves.push([r2, c2]);
    }

    function slide(dr, dc) {
      for (var i = 1; i < SIZE; i++) {
        var r2 = r + dr * i, c2 = c + dc * i;
        if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) break;
        var target = board[r2][c2];
        if (!target) moves.push([r2, c2]);
        else { if (isWhite(target) !== white) moves.push([r2, c2]); break; }
      }
    }

    var p = piece.toUpperCase();
    if (p === "P") {
      addEmpty(r + P, c);
      if ((white && r === 6) || (!white && r === 1)) {
        if (!board[r + P][c]) addEmpty(r + 2 * P, c);
      }
      addCapture(r + P, c - 1);
      addCapture(r + P, c + 1);
    } else if (p === "R") {
      slide(1, 0); slide(-1, 0); slide(0, 1); slide(0, -1);
    } else if (p === "B") {
      slide(1, 1); slide(1, -1); slide(-1, 1); slide(-1, -1);
    } else if (p === "Q") {
      slide(1, 0); slide(-1, 0); slide(0, 1); slide(0, -1);
      slide(1, 1); slide(1, -1); slide(-1, 1); slide(-1, -1);
    } else if (p === "N") {
      var jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      jumps.forEach(function(d) { add(r + d[0], c + d[1]); });
    } else if (p === "K") {
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) if (dr || dc) add(r + dr, c + dc);
    }
    return moves;
  }

  function render() {
    boardEl.innerHTML = "";
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var sq = document.createElement("div");
        sq.className = "chess-square " + ((r + c) % 2 === 0 ? "light" : "dark");
        sq.setAttribute("data-r", r);
        sq.setAttribute("data-c", c);
        if (board[r][c]) {
          var span = document.createElement("span");
          span.className = "chess-piece " + (isWhite(board[r][c]) ? "white" : "black");
          span.textContent = symbols[board[r][c]] || board[r][c];
          sq.appendChild(span);
        }
        if (selected && selected[0] === r && selected[1] === c) sq.classList.add("selected");
        boardEl.appendChild(sq);
      }
    }
    if (turnEl) turnEl.textContent = turn === "w" ? "White" : "Black";
  }

  function showMoves(moves) {
    moves.forEach(function(pos) {
      var sq = boardEl.querySelector("[data-r=\"" + pos[0] + "\"][data-c=\"" + pos[1] + "\"]");
      if (sq) sq.classList.add("highlight");
    });
  }

  function clearHighlights() {
    boardEl.querySelectorAll(".chess-square").forEach(function(sq) { sq.classList.remove("highlight"); });
  }

  boardEl.addEventListener("click", function (e) {
    var sq = e.target.closest(".chess-square");
    if (!sq) return;
    var r = parseInt(sq.getAttribute("data-r"), 10);
    var c = parseInt(sq.getAttribute("data-c"), 10);
    var piece = board[r][c];

    if (selected) {
      var moves = getMoves(selected[0], selected[1]);
      var valid = moves.some(function(m) { return m[0] === r && m[1] === c; });
      if (valid) {
        board[r][c] = board[selected[0]][selected[1]];
        board[selected[0]][selected[1]] = "";
        turn = turn === "w" ? "b" : "w";
        selected = null;
        clearHighlights();
        render();
        return;
      }
    }

    if (!piece) { selected = null; clearHighlights(); render(); return; }
    if (pieceColor(piece) !== turn) { selected = null; clearHighlights(); render(); return; }

    selected = [r, c];
    clearHighlights();
    render();
    showMoves(getMoves(r, c));
  });

  if (resetBtn) resetBtn.addEventListener("click", function() { initBoard(); render(); });
  initBoard();
  render();
})();
