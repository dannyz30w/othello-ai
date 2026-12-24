# Othello AI

Playable web version: https://dannyz30w.github.io/othello-ai/

Minimal MVC Othello (Reversi) implementation in Python with depth-limited Minimax and positional heuristic evaluation.

## Files

- `model.py` — Pure game state, raycasting flips, turn skipping, terminal/winner checks (`OthelloModel`).
- `agent.py` — `Agent`, `HumanPlayer`, `RandomAgent`, and `MinimaxAgent` (depth-limited search + `WEIGHT_MATRIX`).
- `view.py` — Stateless Pygame board renderer with dynamic `N`-based scaling and valid move hints (`OthelloView`).
- `controller.py` — Polymorphic Pygame game loop (`OthelloController`).
- `main.py` — Entry point supporting `human`, `minimax`, and `random` players via dependency injection.
- `test_engine.py` — Headless engine and Minimax sanity test.
- `docs/index.html` — Web-playable GitHub Pages port.

## Run

```bash
pip install -r requirements.txt
python main.py
python main.py minimax human
python main.py minimax random
python test_engine.py
```
