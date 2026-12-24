# Othello AI

**[Play Live on GitHub Pages](https://dannyz30w.github.io/othello-ai/)**

A Python implementation of Othello (Reversi) built with an MVC architecture, a Pygame GUI, and AI agents including a Minimax agent with alpha-beta pruning — plus a matching web-playable version hosted on GitHub Pages.

## Project Structure

- `model.py` — Core Othello game state, move validation, disc flipping, turn skipping, and scoring (`OthelloModel`).
- `agent.py` — Player agents (`HumanPlayer`, `RandomAgent`, and `MinimaxAgent` with alpha-beta pruning, positional weight matrix, and mobility heuristic).
- `view.py` — Pygame renderer displaying the board, discs, valid move hints, score, and turn/game-over status (`OthelloView`).
- `controller.py` — Main game loop and user input handling (`OthelloController`).
- `main.py` — Entry point launching a Human (Black) vs. Minimax AI (White) game.
- `test_engine.py` — Quick CLI sanity test for the model and Minimax agent.
- `docs/` — Web-playable GitHub Pages version (`index.html`, `style.css`, `game.js`) porting the same `OthelloModel` and `MinimaxAgent` to the browser.

## Getting Started

### Prerequisites

- Python 3.8+
- `pygame`

### Installation

```bash
pip install -r requirements.txt
```

### Run the Game

```bash
python main.py
```

- **Left-click** a highlighted square to place a disc.
- **Press `R`** at any time to reset the board.

### Run the Engine Sanity Check

```bash
python test_engine.py
```
