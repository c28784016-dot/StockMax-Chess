import { Chess, type ChessInstance, type Move, type PieceType, type Square } from 'chess.js';
import type { BotPersonality, EngineEvaluation, EngineMoveCandidate } from '../types/chessApp';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables from White's perspective (rank 8 at index 0, rank 1 at index 7)
const PST_PAWN = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -22, -22, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const PST_BISHOP = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const PST_ROOK = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const PST_QUEEN = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const PST_KING_MID = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

const PST_KING_END = [
  [-50, -40, -30, -20, -20, -30, -40, -50],
  [-30, -20, -10, 0, 0, -10, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -30, 0, 0, 0, 0, -30, -30],
  [-50, -30, -30, -30, -30, -30, -30, -50],
];

function getPstBonus(type: PieceType, color: 'w' | 'b', row: number, col: number, isEndgame: boolean): number {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p':
      return PST_PAWN[r][col];
    case 'n':
      return PST_KNIGHT[r][col];
    case 'b':
      return PST_BISHOP[r][col];
    case 'r':
      return PST_ROOK[r][col];
    case 'q':
      return PST_QUEEN[r][col];
    case 'k':
      return (isEndgame ? PST_KING_END : PST_KING_MID)[r][col];
  }
}

/**
 * Evaluates board from White's perspective in centipawns.
 */
export function evaluateBoardWhite(chess: ChessInstance, personality: BotPersonality = 'balanced'): number {
  if (chess.in_checkmate()) {
    return chess.turn() === 'w' ? -29000 : 29000;
  }
  if (chess.in_draw() || chess.in_stalemate() || chess.in_threefold_repetition() || chess.insufficient_material()) {
    return 0;
  }

  const board = chess.board();
  let nonKingMaterial = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (sq && sq.type !== 'k') {
        nonKingMaterial += PIECE_VALUES[sq.type];
      }
    }
  }
  const isEndgame = nonKingMaterial < 2600;

  let score = 0;
  let wBishops = 0;
  let bBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      let val = PIECE_VALUES[piece.type] + getPstBonus(piece.type, piece.color, r, c, isEndgame);

      // Personality tuning
      if (personality === 'aggressive') {
        // Encourage advanced pieces toward enemy camp
        const advancement = piece.color === 'w' ? 7 - r : r;
        if (piece.type === 'n' || piece.type === 'b' || piece.type === 'q') {
          val += advancement * 4;
        }
      } else if (personality === 'solid') {
        // Favor pawn structure and safe back-rank king
        if (piece.type === 'p' && (c === 3 || c === 4)) {
          val += 6;
        }
      }

      if (piece.type === 'b') {
        if (piece.color === 'w') wBishops++;
        else bBishops++;
      }

      if (piece.color === 'w') score += val;
      else score -= val;
    }
  }

  if (wBishops >= 2) score += 30;
  if (bBishops >= 2) score -= 30;

  if (chess.in_check()) {
    score += chess.turn() === 'w' ? -25 : 25;
  }

  return score;
}

function orderMoves(moves: Move[], personality: BotPersonality): Move[] {
  return moves.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.captured) scoreA += 10 * PIECE_VALUES[a.captured] - PIECE_VALUES[a.piece];
    if (b.captured) scoreB += 10 * PIECE_VALUES[b.captured] - PIECE_VALUES[b.piece];
    if (a.promotion) scoreA += PIECE_VALUES[a.promotion];
    if (b.promotion) scoreB += PIECE_VALUES[b.promotion];
    if (a.san.includes('+')) scoreA += personality === 'aggressive' ? 95 : 45;
    if (b.san.includes('+')) scoreB += personality === 'aggressive' ? 95 : 45;
    if (a.flags.includes('k') || a.flags.includes('q')) scoreA += personality === 'solid' ? 65 : 30;
    if (b.flags.includes('k') || b.flags.includes('q')) scoreB += personality === 'solid' ? 65 : 30;
    return scoreB - scoreA;
  });
}

function quiescence(
  chess: ChessInstance,
  alpha: number,
  beta: number,
  maximizingWhite: boolean,
  personality: BotPersonality,
  qDepth: number,
  deadline: number
): number {
  const standPat = evaluateBoardWhite(chess, personality);
  if (qDepth <= 0 || Date.now() > deadline) return standPat;

  if (maximizingWhite) {
    if (standPat >= beta) return beta;
    if (alpha < standPat) alpha = standPat;
    const captures = orderMoves(
      chess.moves({ verbose: true }).filter((m: Move) => Boolean(m.captured || m.promotion)),
      personality
    );
    for (const move of captures) {
      chess.move(move);
      const score = quiescence(chess, alpha, beta, false, personality, qDepth - 1, deadline);
      chess.undo();
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  } else {
    if (standPat <= alpha) return alpha;
    if (beta > standPat) beta = standPat;
    const captures = orderMoves(
      chess.moves({ verbose: true }).filter((m: Move) => Boolean(m.captured || m.promotion)),
      personality
    );
    for (const move of captures) {
      chess.move(move);
      const score = quiescence(chess, alpha, beta, true, personality, qDepth - 1, deadline);
      chess.undo();
      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
    return beta;
  }
}

function minimax(
  chess: ChessInstance,
  depth: number,
  alpha: number,
  beta: number,
  maximizingWhite: boolean,
  personality: BotPersonality,
  deadline: number
): number {
  if (chess.game_over()) {
    const evalScore = evaluateBoardWhite(chess, personality);
    // Prefer faster mates
    if (evalScore > 20000) return evalScore + depth * 50;
    if (evalScore < -20000) return evalScore - depth * 50;
    return evalScore;
  }

  if (depth <= 0 || Date.now() > deadline) {
    return quiescence(chess, alpha, beta, maximizingWhite, personality, 3, deadline);
  }

  const moves = orderMoves(chess.moves({ verbose: true }), personality);

  if (maximizingWhite) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = minimax(chess, depth - 1, alpha, beta, false, personality, deadline);
      chess.undo();
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = minimax(chess, depth - 1, alpha, beta, true, personality, deadline);
      chess.undo();
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

export async function runFallbackEvaluation(
  fen: string,
  depth = 3,
  multiPV = 3,
  personality: BotPersonality = 'balanced',
  timeBudgetMs = 650,
  onProgress?: (partial: {
    bestFrom: Square;
    bestTo: Square;
    uci: string;
    depth: number;
    scoreCp: number;
    mate: number | null;
  }) => void
): Promise<EngineEvaluation> {
  // Yield briefly to keep UI responsive
  await new Promise((resolve) => setTimeout(resolve, 4));

  const chess = new Chess(fen);
  const maximizingWhite = chess.turn() === 'w';
  const legalMoves = orderMoves(chess.moves({ verbose: true }), personality);

  if (legalMoves.length === 0) {
    const terminalEval = evaluateBoardWhite(chess, personality);
    return {
      scoreCp: terminalEval,
      mate: chess.in_checkmate() ? (maximizingWhite ? -1 : 1) : null,
      bestMoveUci: null,
      bestFrom: null,
      bestTo: null,
      depth: 0,
      topMoves: [],
    };
  }

  const deadline = Date.now() + timeBudgetMs;
  const effectiveDepth = Math.max(1, Math.min(5, depth));
  const candidates: EngineMoveCandidate[] = [];

  for (const move of legalMoves) {
    chess.move(move);
    const score = minimax(
      chess,
      effectiveDepth - 1,
      -Infinity,
      Infinity,
      !maximizingWhite,
      personality,
      deadline
    );
    chess.undo();

    let mate: number | null = null;
    if (score > 25000) mate = 1;
    else if (score < -25000) mate = -1;

    const uci = `${move.from}${move.to}${move.promotion ?? ''}`;
    candidates.push({
      uci,
      from: move.from as Square,
      to: move.to as Square,
      promotion: move.promotion,
      scoreCp: score,
      mate,
      pv: [uci],
    });

    if (onProgress && candidates.length === 1) {
      onProgress({
        bestFrom: move.from as Square,
        bestTo: move.to as Square,
        uci,
        depth: 1,
        scoreCp: score,
        mate,
      });
    }

    if (Date.now() > deadline && candidates.length >= Math.min(legalMoves.length, multiPV)) {
      break;
    }
  }

  candidates.sort((a, b) => (maximizingWhite ? b.scoreCp - a.scoreCp : a.scoreCp - b.scoreCp));
  const topMoves = candidates.slice(0, Math.max(1, multiPV));
  const best = topMoves[0];

  return {
    scoreCp: best.scoreCp,
    mate: best.mate,
    bestMoveUci: best.uci,
    bestFrom: best.from,
    bestTo: best.to,
    depth: effectiveDepth,
    topMoves,
  };
}
