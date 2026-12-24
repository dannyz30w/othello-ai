import pygame

BOARD_GREEN = (34, 139, 34)
GRID_LINE = (20, 80, 20)
BLACK_COLOR = (20, 20, 20)
WHITE_COLOR = (240, 240, 240)
HINT_COLOR = (230, 230, 120)
STATUS_BG = (30, 30, 30)
TEXT_COLOR = (245, 245, 245)
ALERT_COLOR = (255, 195, 90)


class OthelloView:
    def __init__(self, N=8, screen_width=640, status_height=80):
        pygame.init()
        self.N = N
        self.cell_size = screen_width // self.N
        self.board_width = self.cell_size * self.N
        self.status_height = status_height
        self.screen = pygame.display.set_mode(
            (self.board_width, self.board_width + self.status_height)
        )
        pygame.display.set_caption("Othello AI")
        self.font = pygame.font.SysFont(None, 30)
        self.small_font = pygame.font.SysFont(None, 24)

    def grid_to_pixel(self, row, col):
        center_x = col * self.cell_size + self.cell_size // 2
        center_y = row * self.cell_size + self.cell_size // 2
        return (center_x, center_y)

    def pixel_to_grid(self, mouse_x, mouse_y):
        if 0 <= mouse_x < self.board_width and 0 <= mouse_y < self.board_width:
            col = mouse_x // self.cell_size
            row = mouse_y // self.cell_size
            return (row, col)
        return None

    def render(self, model):
        self.screen.fill(BOARD_GREEN)

        for i in range(model.N + 1):
            pos = i * self.cell_size
            pygame.draw.line(self.screen, GRID_LINE, (pos, 0), (pos, self.board_width), 2)
            pygame.draw.line(self.screen, GRID_LINE, (0, pos), (self.board_width, pos), 2)

        radius = int(self.cell_size * 0.4)
        for r in range(model.N):
            for c in range(model.N):
                cell = model.grid[r][c]
                if cell == 'B' or cell == 'W':
                    center = self.grid_to_pixel(r, c)
                    color = BLACK_COLOR if cell == 'B' else WHITE_COLOR
                    pygame.draw.circle(self.screen, color, center, radius)

        if not model.is_terminal():
            valid_moves = model.get_valid_moves(model.current_player)
            hint_radius = max(4, int(self.cell_size * 0.14))
            for r, c in valid_moves:
                center = self.grid_to_pixel(r, c)
                pygame.draw.circle(self.screen, HINT_COLOR, center, hint_radius, 2)

        status_rect = pygame.Rect(0, self.board_width, self.board_width, self.status_height)
        pygame.draw.rect(self.screen, STATUS_BG, status_rect)

        scores = model.get_scores()
        score_text = f"Black: {scores['B']} | White: {scores['W']}"
        score_surf = self.font.render(score_text, True, TEXT_COLOR)
        self.screen.blit(score_surf, (20, self.board_width + 12))

        if model.is_terminal():
            winner = model.get_winner()
            if winner == 'B':
                status_text = "Game Over - Black Wins! (Press R to restart)"
            elif winner == 'W':
                status_text = "Game Over - White Wins! (Press R to restart)"
            else:
                status_text = "Game Over - Tie! (Press R to restart)"
            status_surf = self.small_font.render(status_text, True, ALERT_COLOR)
        elif model.skipped_player is not None:
            turn_name = "Black" if model.current_player == 'B' else "White"
            status_text = f"No moves! Turn skipped. {turn_name}'s turn"
            status_surf = self.small_font.render(status_text, True, ALERT_COLOR)
        else:
            turn_name = "Black" if model.current_player == 'B' else "White"
            status_text = f"Turn: {turn_name}"
            status_surf = self.small_font.render(status_text, True, TEXT_COLOR)

        self.screen.blit(status_surf, (20, self.board_width + 46))
        pygame.display.flip()
