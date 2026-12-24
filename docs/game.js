(() => {
  "use strict";

  const EMPTY = ".";

  const DIRECTIONS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  const WEIGHT_MATRIX = [
    [100, -20, 10,  5,  5, 10, -20, 100],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [ 10,  -2,  1,  1,  1,  1,  -2,  10],
    [  5,  -2,  1,  0,  0,  1,  -2,   5],
    [  5,  -2,  1,  0,  0,  1,  -2,   5],
    [ 10,  -2,  1,  1,  1,  1,  -2,  10],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [100, -20, 10,  5,  5, 10, -20, 100],
  ];

  class OthelloModel {
    constructor(N = 8) {
      this.N = N;
      this.reset();
    }

    reset() {
      this.grid = Array.from({ length: this.N }, () =>
        Array.from({ length: this.N }, () => EMPTY)
      );
      const mid = Math.floor(this.N / 2);
      this.grid[mid - 1][mid - 1] = "W";
      this.grid[mid][mid] = "W";
      this.grid[mid - 1][mid] = "B";
      this.grid[mid][mid - 1] = "B";
      this.currentPlayer = "B";
      this.skippedPlayer = null;
    }

    clone() {
      const next = new OthelloModel(this.N);
      next.grid = this.grid.map((row) => row.slice());
      next.currentPlayer = this.currentPlayer;
      next.skippedPlayer = this.skippedPlayer;
      return next;
    }

    _inBounds(r, c) {
      return r >= 0 && r < this.N && c >= 0 && c < this.N;
    }

    _getFlipsInDirection(r, c, dr, dc, player) {
      const flips = [];
      let currR = r + dr;
      let currC = c + dc;
      const opponent = player === "B" ? "W" : "B";

      while (this._inBounds(currR, currC)) {
        const cell = this.grid[currR][currC];
        if (cell === opponent) {
          flips.push([currR, currC]);
          currR += dr;
          currC += dc;
        } else if (cell === player) {
          return flips;
        } else {
          return [];
        }
      }
      return [];
    }

    getFlips(r, c, player) {
      if (!this._inBounds(r, c) || this.grid[r][c] !== EMPTY) {
        return [];
      }
      const flips = [];
      for (const [dr, dc] of DIRECTIONS) {
        const dirFlips = this._getFlipsInDirection(r, c, dr, dc, player);
        for (const coord of dirFlips) {
          flips.push(coord);
        }
      }
      return flips;
    }

    getValidMoves(player) {
      const validMoves = [];
      for (let r = 0; r < this.N; r++) {
        for (let c = 0; c < this.N; c++) {
          if (this.getFlips(r, c, player).length > 0) {
            validMoves.push([r, c]);
          }
        }
      }
      return validMoves;
    }

    makeMove(r, c, player = null) {
      const active = player ?? this.currentPlayer;
      const flips = this.getFlips(r, c, active);
      if (flips.length === 0) {
        return null;
      }

      this.grid[r][c] = active;
      for (const [fr, fc] of flips) {
        this.grid[fr][fc] = active;
      }

      const opponent = active === "B" ? "W" : "B";
      this.currentPlayer = opponent;
      this.skippedPlayer = null;

      if (this.getValidMoves(opponent).length === 0) {
        if (this.getValidMoves(active).length > 0) {
          this.currentPlayer = active;
          this.skippedPlayer = opponent;
        }
      }

      return flips;
    }

    isTerminal() {
      return (
        this.getValidMoves("B").length === 0 &&
        this.getValidMoves("W").length === 0
      );
    }

    getScores() {
      let black = 0;
      let white = 0;
      for (let r = 0; r < this.N; r++) {
        for (let c = 0; c < this.N; c++) {
          if (this.grid[r][c] === "B") black++;
          else if (this.grid[r][c] === "W") white++;
        }
      }
      return { B: black, W: white };
    }

    getWinner() {
      if (!this.isTerminal()) return null;
      const scores = this.getScores();
      if (scores.B > scores.W) return "B";
      if (scores.W > scores.B) return "W";
      return "TIE";
    }
  }

  class RandomAgent {
    constructor(player) {
      this.player = player;
      this.opponent = player === "B" ? "W" : "B";
    }

    getMove(model) {
      const validMoves = model.getValidMoves(this.player);
      if (validMoves.length === 0) return null;
      return validMoves[Math.floor(Math.random() * validMoves.length)];
    }
  }

  class MinimaxAgent {
    constructor(player, depth = 3) {
      this.player = player;
      this.opponent = player === "B" ? "W" : "B";
      this.depth = depth;
    }

    getMove(model) {
      const [, bestMove] = this.minimax(model, this.depth, true);
      if (!bestMove) {
        const validMoves = model.getValidMoves(this.player);
        return validMoves.length > 0 ? validMoves[0] : null;
      }
      return bestMove;
    }

    evaluate(state) {
      const scores = state.getScores();
      const myPieces = scores[this.player];
      const oppPieces = scores[this.opponent];

      if (state.isTerminal()) {
        if (myPieces > oppPieces) return 10000;
        if (myPieces < oppPieces) return -10000;
        return 0;
      }

      let score = 0;
      if (state.N === 8) {
        for (let r = 0; r < state.N; r++) {
          for (let c = 0; c < state.N; c++) {
            const cell = state.grid[r][c];
            if (cell === this.player) score += WEIGHT_MATRIX[r][c];
            else if (cell === this.opponent) score -= WEIGHT_MATRIX[r][c];
          }
        }
      } else {
        score = myPieces - oppPieces;
      }

      const myMoves = state.getValidMoves(this.player);
      const oppMoves = state.getValidMoves(this.opponent);
      score += 5 * (myMoves.length - oppMoves.length);
      return score;
    }

    minimax(
      state,
      depth,
      maximizingPlayer,
      alpha = -Infinity,
      beta = Infinity
    ) {
      if (depth === 0 || state.isTerminal()) {
        return [this.evaluate(state), null];
      }

      const currentPlayer = maximizingPlayer ? this.player : this.opponent;
      const validMoves = state.getValidMoves(currentPlayer);

      if (validMoves.length === 0) {
        const [score] = this.minimax(
          state,
          depth - 1,
          !maximizingPlayer,
          alpha,
          beta
        );
        return [score, null];
      }

      let bestMove = validMoves[0];
      if (maximizingPlayer) {
        let bestScore = -Infinity;
        for (const move of validMoves) {
          const simState = state.clone();
          simState.makeMove(move[0], move[1], currentPlayer);
          const nextMaximizing = simState.currentPlayer === this.player;
          const [score] = this.minimax(
            simState,
            depth - 1,
            nextMaximizing,
            alpha,
            beta
          );
          if (score > bestScore) {
            bestScore = score;
            bestMove = move;
          }
          alpha = Math.max(alpha, bestScore);
          if (beta <= alpha) break;
        }
        return [bestScore, bestMove];
      } else {
        let bestScore = Infinity;
        for (const move of validMoves) {
          const simState = state.clone();
          simState.makeMove(move[0], move[1], currentPlayer);
          const nextMaximizing = simState.currentPlayer === this.player;
          const [score] = this.minimax(
            simState,
            depth - 1,
            nextMaximizing,
            alpha,
            beta
          );
          if (score < bestScore) {
            bestScore = score;
            bestMove = move;
          }
          beta = Math.min(beta, bestScore);
          if (beta <= alpha) break;
        }
        return [bestScore, bestMove];
      }
    }
  }

  // DOM elements
  const boardEl = document.getElementById("board");
  const colLabelsEl = document.getElementById("col-labels");
  const rowLabelsEl = document.getElementById("row-labels");
  const statusBarEl = document.getElementById("status-bar");
  const scoreBlackCard = document.getElementById("score-black");
  const scoreWhiteCard = document.getElementById("score-white");
  const blackCountEl = document.getElementById("black-count");
  const whiteCountEl = document.getElementById("white-count");
  const blackRoleEl = document.getElementById("black-role");
  const whiteRoleEl = document.getElementById("white-role");
  const ratioBlackEl = document.getElementById("ratio-black");
  const ratioWhiteEl = document.getElementById("ratio-white");

  const blackAgentSelect = document.getElementById("black-agent");
  const whiteAgentSelect = document.getElementById("white-agent");
  const aiDepthInput = document.getElementById("ai-depth");
  const depthValueEl = document.getElementById("depth-value");
  const showHintsCheckbox = document.getElementById("show-hints");
  const restartBtn = document.getElementById("restart-btn");
  const undoBtn = document.getElementById("undo-btn");

  const model = new OthelloModel(8);
  let history = [];
  let lastMove = null;
  let lastFlips = new Set();
  let aiThinking = false;
  let aiTimerId = null;
  let sessionId = 0;

  function buildLabels() {
    colLabelsEl.innerHTML = "";
    rowLabelsEl.innerHTML = "";
    for (let i = 0; i < 8; i++) {
      const colSpan = document.createElement("span");
      colSpan.textContent = String.fromCharCode(65 + i);
      colLabelsEl.appendChild(colSpan);

      const rowSpan = document.createElement("span");
      rowSpan.textContent = String(i + 1);
      rowLabelsEl.appendChild(rowSpan);
    }
  }

  function getAgentType(player) {
    return player === "B" ? blackAgentSelect.value : whiteAgentSelect.value;
  }

  function getDepth() {
    return Number.parseInt(aiDepthInput.value, 10) || 3;
  }

  function formatRole(type) {
    if (type === "human") return "Human";
    if (type === "random") return "Random AI";
    return `Minimax (D${getDepth()})`;
  }

  function createAgent(player) {
    const type = getAgentType(player);
    if (type === "random") return new RandomAgent(player);
    if (type === "minimax") return new MinimaxAgent(player, getDepth());
    return null;
  }

  function cancelPendingAI() {
    sessionId++;
    if (aiTimerId !== null) {
      clearTimeout(aiTimerId);
      aiTimerId = null;
    }
    aiThinking = false;
  }

  function saveSnapshot() {
    history.push({
      model: model.clone(),
      lastMove: lastMove ? [...lastMove] : null,
    });
  }

  function applyMove(r, c, recordHistory = true) {
    if (recordHistory) {
      saveSnapshot();
    }
    const flips = model.makeMove(r, c, model.currentPlayer);
    if (!flips) {
      if (recordHistory) history.pop();
      return false;
    }
    lastMove = [r, c];
    lastFlips = new Set(flips.map(([fr, fc]) => `${fr},${fc}`));
    render();
    scheduleAITurnIfNeeded();
    return true;
  }

  function scheduleAITurnIfNeeded() {
    if (model.isTerminal()) return;
    const activeType = getAgentType(model.currentPlayer);
    if (activeType === "human") return;

    const currentSession = sessionId;
    aiThinking = true;
    renderStatus();

    const delay =
      getAgentType("B") !== "human" && getAgentType("W") !== "human"
        ? 300
        : 240;

    aiTimerId = window.setTimeout(() => {
      aiTimerId = null;
      if (currentSession !== sessionId || model.isTerminal()) return;
      const agent = createAgent(model.currentPlayer);
      if (!agent) {
        aiThinking = false;
        render();
        return;
      }
      const move = agent.getMove(model);
      aiThinking = false;
      if (currentSession !== sessionId) return;
      if (move) {
        applyMove(move[0], move[1], false);
      } else {
        render();
      }
    }, delay);
  }

  function handleCellClick(r, c) {
    if (aiThinking || model.isTerminal()) return;
    if (getAgentType(model.currentPlayer) !== "human") return;
    applyMove(r, c, true);
  }

  function resetGame() {
    cancelPendingAI();
    model.reset();
    history = [];
    lastMove = null;
    lastFlips = new Set();
    render();
    scheduleAITurnIfNeeded();
  }

  function undoMove() {
    if (history.length === 0) return;
    cancelPendingAI();
    const snapshot = history.pop();
    model.grid = snapshot.model.grid.map((row) => row.slice());
    model.currentPlayer = snapshot.model.currentPlayer;
    model.skippedPlayer = snapshot.model.skippedPlayer;
    lastMove = snapshot.lastMove;
    lastFlips = new Set();
    render();
    scheduleAITurnIfNeeded();
  }

  function renderStatus() {
    const terminal = model.isTerminal();
    let text = "";
    let alert = false;

    if (terminal) {
      const winner = model.getWinner();
      alert = true;
      if (winner === "B") {
        text = "Game Over — Black Wins! (Press R to restart)";
      } else if (winner === "W") {
        text = "Game Over — White Wins! (Press R to restart)";
      } else {
        text = "Game Over — Tie! (Press R to restart)";
      }
    } else {
      const turnName = model.currentPlayer === "B" ? "Black" : "White";
      const thinkingSuffix = aiThinking ? " (AI thinking...)" : "";
      if (model.skippedPlayer !== null) {
        alert = true;
        text = `No moves! Turn skipped. ${turnName}'s turn${thinkingSuffix}`;
      } else {
        text = `Turn: ${turnName}${thinkingSuffix}`;
      }
    }

    statusBarEl.textContent = text;
    statusBarEl.classList.toggle("alert", alert);
  }

  function render() {
    const terminal = model.isTerminal();
    const isHumanTurn =
      !terminal && !aiThinking && getAgentType(model.currentPlayer) === "human";
    const validMoves = terminal
      ? []
      : model.getValidMoves(model.currentPlayer);
    const validSet = new Set(validMoves.map(([r, c]) => `${r},${c}`));
    const showHints = showHintsCheckbox.checked;

    const scores = model.getScores();
    blackCountEl.textContent = String(scores.B);
    whiteCountEl.textContent = String(scores.W);
    blackRoleEl.textContent = formatRole(getAgentType("B"));
    whiteRoleEl.textContent = formatRole(getAgentType("W"));

    const total = scores.B + scores.W;
    const blackPct = total > 0 ? (scores.B / total) * 100 : 50;
    ratioBlackEl.style.width = `${blackPct}%`;
    ratioWhiteEl.style.width = `${100 - blackPct}%`;

    scoreBlackCard.classList.toggle(
      "active",
      !terminal && model.currentPlayer === "B"
    );
    scoreWhiteCard.classList.toggle(
      "active",
      !terminal && model.currentPlayer === "W"
    );

    undoBtn.disabled = history.length === 0;

    boardEl.innerHTML = "";
    for (let r = 0; r < model.N; r++) {
      for (let c = 0; c < model.N; c++) {
        const key = `${r},${c}`;
        const cellVal = model.grid[r][c];
        const isValid = validSet.has(key);

        const cellBtn = document.createElement("button");
        cellBtn.type = "button";
        cellBtn.className = "cell";
        cellBtn.setAttribute("role", "gridcell");
        const coordLabel = `${String.fromCharCode(65 + c)}${r + 1}`;
        cellBtn.setAttribute(
          "aria-label",
          cellVal === "B"
            ? `${coordLabel}, Black disc`
            : cellVal === "W"
            ? `${coordLabel}, White disc`
            : isValid
            ? `${coordLabel}, valid move`
            : `${coordLabel}, empty`
        );

        if (isValid && isHumanTurn) {
          cellBtn.classList.add("valid");
          cellBtn.addEventListener("click", () => handleCellClick(r, c));
        } else {
          cellBtn.tabIndex = -1;
        }

        if (cellVal === "B" || cellVal === "W") {
          const disc = document.createElement("span");
          disc.className = `disc ${cellVal === "B" ? "black" : "white"}`;
          if (lastMove && lastMove[0] === r && lastMove[1] === c) {
            disc.classList.add("placed", "last-move");
          } else if (lastFlips.has(key)) {
            disc.classList.add("flipped");
          }
          cellBtn.appendChild(disc);
        } else if (isValid && showHints) {
          const hint = document.createElement("span");
          hint.className = "hint-ring";
          cellBtn.appendChild(hint);
        }

        boardEl.appendChild(cellBtn);
      }
    }

    renderStatus();
  }

  // Event listeners
  restartBtn.addEventListener("click", resetGame);
  undoBtn.addEventListener("click", undoMove);

  blackAgentSelect.addEventListener("change", () => {
    cancelPendingAI();
    render();
    scheduleAITurnIfNeeded();
  });

  whiteAgentSelect.addEventListener("change", () => {
    cancelPendingAI();
    render();
    scheduleAITurnIfNeeded();
  });

  aiDepthInput.addEventListener("input", () => {
    depthValueEl.textContent = aiDepthInput.value;
    render();
  });

  showHintsCheckbox.addEventListener("change", render);

  window.addEventListener("keydown", (event) => {
    if (
      event.key.toLowerCase() === "r" &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      resetGame();
    }
  });

  buildLabels();
  render();
  scheduleAITurnIfNeeded();
})();
