import pygame


class OthelloController:
    def __init__(self, model, view, black_player, white_player):
        self.model = model
        self.view = view
        self.players = {
            'B': black_player,
            'W': white_player,
        }
        self.clock = pygame.time.Clock()

    def run(self):
        running = True
        self.view.render(self.model)

        while running:
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_r:
                        self.model.reset()
                        self.view.render(self.model)
                elif event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
                    if not self.model.is_terminal():
                        active_player = self.players[self.model.current_player]
                        if hasattr(active_player, "set_move"):
                            coord = self.view.pixel_to_grid(*event.pos)
                            if coord is not None:
                                active_player.set_move(coord)

            if not running:
                break

            if not self.model.is_terminal():
                active_player = self.players[self.model.current_player]
                move = active_player.get_move(self.model)
                if move is not None:
                    self.model.make_move(move[0], move[1], self.model.current_player)
                    self.view.render(self.model)
                    pygame.event.clear(pygame.MOUSEBUTTONDOWN)

            self.clock.tick(60)

        pygame.quit()
