import random

WEIGHT_MATRIX = [
    [ 100, -20, 10,  5,  5, 10, -20, 100],
    [ -20, -50, -2, -2, -2, -2, -50, -20],
    [  10,  -2,  1,  1,  1,  1,  -2,  10],
    [   5,  -2,  1,  0,  0,  1,  -2,   5],
    [   5,  -2,  1,  0,  0,  1,  -2,   5],
    [  10,  -2,  1,  1,  1,  1,  -2,  10],
    [ -20, -50, -2, -2, -2, -2, -50, -20],
    [ 100, -20, 10,  5,  5, 10, -20, 100],
]


class Agent:
    def __init__(self, player):
        self.player = player
        self.opponent = 'W' if player == 'B' else 'B'

    def get_move(self, model):
        raise NotImplementedError


class HumanPlayer(Agent):
    def __init__(self, player):
        super().__init__(player)
        self.pending_move = None

    def set_move(self, coord):
        self.pending_move = coord

    def get_move(self, model):
        if self.pending_move is None:
            return None
        r, c = self.pending_move
        self.pending_move = None
        if len(model.get_flips(r, c, self.player)) > 0:
            return (r, c)
        return None


class RandomAgent(Agent):
    def get_move(self, model):
        valid_moves = model.get_valid_moves(self.player)
        if not valid_moves:
            return None
        return random.choice(valid_moves)


class MinimaxAgent(Agent):
    def __init__(self, player, depth=3):
        super().__init__(player)
        self.depth = depth

    def get_move(self, model):
        _, best_move = self.minimax(model, self.depth, True)
        if best_move is None:
            valid_moves = model.get_valid_moves(self.player)
            return valid_moves[0] if valid_moves else None
        return best_move

    def evaluate(self, state):
        scores = state.get_scores()
        my_pieces = scores[self.player]
        opp_pieces = scores[self.opponent]

        if state.is_terminal():
            if my_pieces > opp_pieces:
                return 10000
            if my_pieces < opp_pieces:
                return -10000
            return 0

        score = 0
        if state.N == 8:
            for r in range(state.N):
                for c in range(state.N):
                    if state.grid[r][c] == self.player:
                        score += WEIGHT_MATRIX[r][c]
                    elif state.grid[r][c] == self.opponent:
                        score -= WEIGHT_MATRIX[r][c]
        else:
            score = my_pieces - opp_pieces

        my_moves = state.get_valid_moves(self.player)
        opp_moves = state.get_valid_moves(self.opponent)
        score += 5 * (len(my_moves) - len(opp_moves))
        return score

    def minimax(self, state, depth, maximizing_player, alpha=float('-inf'), beta=float('inf')):
        if depth == 0 or state.is_terminal():
            return self.evaluate(state), None

        current_player = self.player if maximizing_player else self.opponent
        valid_moves = state.get_valid_moves(current_player)

        if not valid_moves:
            score, _ = self.minimax(state, depth - 1, not maximizing_player, alpha, beta)
            return score, None

        best_move = valid_moves[0]
        if maximizing_player:
            best_score = float('-inf')
            for move in valid_moves:
                sim_state = state.clone()
                sim_state.make_move(move[0], move[1], current_player)
                next_maximizing = sim_state.current_player == self.player
                score, _ = self.minimax(sim_state, depth - 1, next_maximizing, alpha, beta)
                if score > best_score:
                    best_score = score
                    best_move = move
                alpha = max(alpha, best_score)
                if beta <= alpha:
                    break
            return best_score, best_move
        else:
            best_score = float('inf')
            for move in valid_moves:
                sim_state = state.clone()
                sim_state.make_move(move[0], move[1], current_player)
                next_maximizing = sim_state.current_player == self.player
                score, _ = self.minimax(sim_state, depth - 1, next_maximizing, alpha, beta)
                if score < best_score:
                    best_score = score
                    best_move = move
                beta = min(beta, best_score)
                if beta <= alpha:
                    break
            return best_score, best_move
