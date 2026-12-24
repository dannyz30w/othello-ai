EMPTY = '.'

DIRECTIONS = [
    (-1, -1), (-1, 0), (-1, 1),
    ( 0, -1),          ( 0, 1),
    ( 1, -1), ( 1, 0), ( 1, 1)
]


class OthelloModel:
    def __init__(self, N=8):
        self.N = N
        self.reset()

    def reset(self):
        self.grid = [[EMPTY for _ in range(self.N)] for _ in range(self.N)]
        mid = self.N // 2
        self.grid[mid - 1][mid - 1] = 'W'
        self.grid[mid][mid] = 'W'
        self.grid[mid - 1][mid] = 'B'
        self.grid[mid][mid - 1] = 'B'
        self.current_player = 'B'
        self.skipped_player = None

    def clone(self):
        new_model = OthelloModel(self.N)
        new_model.grid = [row[:] for row in self.grid]
        new_model.current_player = self.current_player
        new_model.skipped_player = self.skipped_player
        return new_model

    def _in_bounds(self, r, c):
        return 0 <= r < self.N and 0 <= c < self.N

    def _get_flips_in_direction(self, r, c, dr, dc, player):
        flips = []
        curr_r, curr_c = r + dr, c + dc
        opponent = 'W' if player == 'B' else 'B'

        while self._in_bounds(curr_r, curr_c):
            cell = self.grid[curr_r][curr_c]
            if cell == opponent:
                flips.append((curr_r, curr_c))
                curr_r += dr
                curr_c += dc
            elif cell == player:
                return flips
            else:
                return []

        return []

    def get_flips(self, r, c, player):
        if not self._in_bounds(r, c) or self.grid[r][c] != EMPTY:
            return []
        flips = []
        for dr, dc in DIRECTIONS:
            flips.extend(self._get_flips_in_direction(r, c, dr, dc, player))
        return flips

    def get_valid_moves(self, player):
        valid_moves = []
        for r in range(self.N):
            for c in range(self.N):
                if len(self.get_flips(r, c, player)) > 0:
                    valid_moves.append((r, c))
        return valid_moves

    def make_move(self, r, c, player=None):
        if player is None:
            player = self.current_player
        flips = self.get_flips(r, c, player)
        if not flips:
            return False

        self.grid[r][c] = player
        for fr, fc in flips:
            self.grid[fr][fc] = player

        opponent = 'W' if player == 'B' else 'B'
        self.current_player = opponent
        self.skipped_player = None

        if len(self.get_valid_moves(opponent)) == 0:
            if len(self.get_valid_moves(player)) > 0:
                self.current_player = player
                self.skipped_player = opponent

        return True

    def is_terminal(self):
        return len(self.get_valid_moves('B')) == 0 and len(self.get_valid_moves('W')) == 0

    def get_scores(self):
        black_count = sum(row.count('B') for row in self.grid)
        white_count = sum(row.count('W') for row in self.grid)
        return {'B': black_count, 'W': white_count}

    def get_winner(self):
        if not self.is_terminal():
            return None
        scores = self.get_scores()
        if scores['B'] > scores['W']:
            return 'B'
        if scores['W'] > scores['B']:
            return 'W'
        return 'TIE'
