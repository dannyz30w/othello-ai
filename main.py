import sys
from model import OthelloModel
from view import OthelloView
from controller import OthelloController
from agent import HumanPlayer, RandomAgent, MinimaxAgent


def create_player(kind, player, depth=3):
    if kind == "human":
        return HumanPlayer(player)
    if kind == "random":
        return RandomAgent(player)
    return MinimaxAgent(player, depth=depth)


def main():
    black_type = sys.argv[1] if len(sys.argv) > 1 else "human"
    white_type = sys.argv[2] if len(sys.argv) > 2 else "minimax"

    model = OthelloModel(N=8)
    view = OthelloView(N=model.N, screen_width=640)
    black_player = create_player(black_type, 'B')
    white_player = create_player(white_type, 'W')

    controller = OthelloController(model, view, black_player, white_player)
    controller.run()


if __name__ == "__main__":
    main()
