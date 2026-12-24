from model import OthelloModel
from view import OthelloView
from controller import OthelloController
from agent import HumanPlayer, RandomAgent, MinimaxAgent


def main():
    model = OthelloModel(N=8)
    view = OthelloView(N=model.N, screen_width=640)

    black_player = HumanPlayer(player='B')
    white_player = MinimaxAgent(player='W', depth=3)

    controller = OthelloController(model, view, black_player, white_player)
    controller.run()


if __name__ == "__main__":
    main()
