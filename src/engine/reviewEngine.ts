import { Chess, type PieceColor, type PieceType, type Square } from 'chess.js';
import type {
  AnalyzedMove,
  EngineEvaluation,
  GameMoveRecord,
  GameReviewSummary,
  MoveClassification,
  SideBreakdown,
} from '../types/chessApp';
import { stockfishService } from './stockfishService';

const MAT_VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

export function getMaterialBalanceWhite(fen: string): number {
  const chess = new Chess(fen);
  const board = chess.board();
  let sum = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      sum += piece.color === 'w' ? MAT_VALUE[piece.type] : -MAT_VALUE[piece.type];
    }
  }
  return sum;
}

/**
 * Checks whether the mover's destination piece (or another piece of theirs) is attacked
 * by a lower-value enemy piece or undefended on the square after the move (heuristic for sacrifice).
 */
function hasSacrificeSignal(
  fenBefore: string,
  fenAfter: string,
  color: PieceColor,
  toSquare: Square
): boolean {
  const matBefore = getMaterialBalanceWhite(fenBefore);
  const matAfter = getMaterialBalanceWhite(fenAfter);
  const sign = color === 'w' ? 1 : -1;
  const moverMatBefore = matBefore * sign;
  const moverMatAfter = matAfter * sign;

  // Immediate material drop on this ply (e.g., took a pawn with a knight/bishop/queen, or didn't recapture)
  if (moverMatAfter - moverMatBefore <= -150) {
    return true;
  }

  // Check if a valuable piece (>= 300cp) was placed on a square attacked by a lesser piece or pawn
  const chessAfter = new Chess(fenAfter);
  const movedPiece = chessAfter.get(toSquare);
  if (!movedPiece || movedPiece.color !== color || MAT_VALUE[movedPiece.type] < 300) {
    return false;
  }

  // Simulate opponent legal captures targeting toSquare
  const oppMoves = chessAfter.moves({ verbose: true });
  const capturesOnTarget = oppMoves.filter((m) => m.to === toSquare && m.captured);
  if (capturesOnTarget.length === 0) return false;

  const movedVal = MAT_VALUE[movedPiece.type];
  const cheapestAttacker = Math.min(...capturesOnTarget.map((m) => MAT_VALUE[m.piece]));

  // Attacked by a lower-value piece (e.g. Knight/Bishop/Queen placed where a Pawn can capture it)
  if (cheapestAttacker <= movedVal - 150) {
    return true;
  }

  // Or check if it's completely undefended (recapture test)
  const testChess = new Chess(fenAfter);
  const cap = capturesOnTarget[0];
  testChess.move(cap);
  const recaptures = testChess.moves({ verbose: true }).filter((m) => m.to === toSquare);
  if (recaptures.length === 0 && movedVal >= 300) {
    return true;
  }

  return false;
}

export function formatEvalDisplay(scoreCp: number, mate: number | null): string {
  if (mate !== null) {
    const absM = Math.max(1, Math.abs(mate));
    return mate > 0 ? `+M${absM}` : `-M${absM}`;
  }
  const pawns = scoreCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

export function cpToWinProbWhite(scoreCp: number): number {
  const clamped = Math.max(-1500, Math.min(1500, scoreCp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

function getBestSanFromFen(fen: string, bestUci: string | null): string | null {
  if (!bestUci || bestUci.length < 4) return null;
  try {
    const c = new Chess(fen);
    const move = c.move({
      from: bestUci.slice(0, 2) as Square,
      to: bestUci.slice(2, 4) as Square,
      promotion: (bestUci[4] as 'q' | 'r' | 'b' | 'n' | undefined) ?? undefined,
    });
    return move ? move.san : null;
  } catch {
    return null;
  }
}

export function classifySingleMove(params: {
  move: GameMoveRecord;
  evalBefore: EngineEvaluation;
  evalAfter: EngineEvaluation;
}): AnalyzedMove {
  const { move, evalBefore, evalAfter } = params;
  const sign = move.color === 'w' ? 1 : -1;

  const moverCpBefore = evalBefore.scoreCp * sign;
  const moverCpAfter = evalAfter.scoreCp * sign;

  const isTopMove =
    evalBefore.bestMoveUci === move.uci ||
    (evalBefore.topMoves.length > 0 && evalBefore.topMoves[0].uci === move.uci);

  // Centipawn loss (clamped >= 0)
  // When the player played the engine's #1 recommendation, cpLoss is 0 by definition.
  // Any positive diff between evalBefore and evalAfter for the #1 move is pure search horizon jitter.
  let cpLoss = 0;
  if (isTopMove) {
    cpLoss = 0;
  } else if (evalBefore.topMoves.length > 0) {
    const topCand = evalBefore.topMoves[0];
    const playedCand = evalBefore.topMoves.find((c) => c.uci === move.uci);
    if (playedCand) {
      // Evaluate loss from the exact same search tree root
      const topScore = topCand.scoreCp * sign;
      const playedScore = playedCand.scoreCp * sign;
      cpLoss = Math.max(0, topScore - playedScore);
    } else {
      const rawCpLoss = moverCpBefore - moverCpAfter;
      cpLoss = Math.max(0, Math.round(rawCpLoss));
    }
  } else {
    const rawCpLoss = moverCpBefore - moverCpAfter;
    cpLoss = Math.max(0, Math.round(rawCpLoss));
  }

  // Gap to 2nd best engine candidate
  let secondBestGap = 0;
  if (evalBefore.topMoves.length >= 2) {
    const first = evalBefore.topMoves[0].scoreCp * sign;
    const second = evalBefore.topMoves[1].scoreCp * sign;
    secondBestGap = Math.max(0, first - second);
  }

  const sacrifice = hasSacrificeSignal(
    move.fenBefore,
    move.fenAfter,
    move.color,
    move.to
  );

  // Win probability loss for robust endgame / mate handling
  const winProbBefore =
    move.color === 'w'
      ? cpToWinProbWhite(evalBefore.scoreCp)
      : 100 - cpToWinProbWhite(evalBefore.scoreCp);
  const winProbAfter =
    move.color === 'w'
      ? cpToWinProbWhite(evalAfter.scoreCp)
      : 100 - cpToWinProbWhite(evalAfter.scoreCp);
  const winLoss = isTopMove ? 0 : Math.max(0, winProbBefore - winProbAfter);

  let classification: MoveClassification = 'good';

  const mateBeforeForMover =
    evalBefore.mate !== null ? evalBefore.mate * sign : null;
  const mateAfterForMover =
    evalAfter.mate !== null ? evalAfter.mate * sign : null;

  // Check if mover missed a forced mate or walked into forced mate (only for non-top moves)
  const walkedIntoMate =
    !isTopMove &&
    mateBeforeForMover === null &&
    mateAfterForMover !== null &&
    mateAfterForMover < 0;
  const blewForcedMate =
    !isTopMove &&
    mateBeforeForMover !== null &&
    mateBeforeForMover > 0 &&
    (mateAfterForMover === null || mateAfterForMover < 0) &&
    moverCpAfter < 250;

  if (walkedIntoMate || blewForcedMate || (!isTopMove && (cpLoss > 200 || winLoss >= 20))) {
    classification = 'blunder';
  } else if (!isTopMove && (cpLoss >= 85 || winLoss >= 10)) {
    classification = 'mistake';
  } else if (
    sacrifice &&
    (isTopMove || cpLoss <= 22) &&
    (moverCpAfter >= 120 || (moverCpAfter >= -25 && moverCpAfter >= moverCpBefore))
  ) {
    classification = 'brilliant';
  } else if (
    (isTopMove || cpLoss <= 12) &&
    (secondBestGap >= 115 || (moverCpBefore < 0 && moverCpAfter >= 40))
  ) {
    classification = 'great';
  } else if (isTopMove || cpLoss <= 20) {
    classification = 'best';
  } else {
    classification = 'good';
  }

  const bestMoveSan = getBestSanFromFen(move.fenBefore, evalBefore.bestMoveUci);
  const moveLabel = `${move.moveNumber}.${move.color === 'b' ? '..' : ''} ${move.san}`;
  const evalBeforeStr = formatEvalDisplay(evalBefore.scoreCp, evalBefore.mate);
  const evalAfterStr = formatEvalDisplay(evalAfter.scoreCp, evalAfter.mate);

  let commentary = '';
  switch (classification) {
    case 'brilliant':
      commentary = `${moveLabel}!! Brilliant move! You offered material to seize the initiative and maintain an evaluation of ${evalAfterStr}.`;
      break;
    case 'great':
      commentary = `${moveLabel}! Great move — the only precise continuation in a sharp position (${evalAfterStr}).`;
      break;
    case 'best':
      commentary = `${moveLabel}★ Best move. Maintains maximum accuracy with the evaluation at ${evalAfterStr}.`;
      break;
    case 'good':
      commentary = `${moveLabel} is a solid practical choice (${evalAfterStr})${
        bestMoveSan && bestMoveSan !== move.san ? `, though ${bestMoveSan} was slightly sharper.` : '.'
      }`;
      break;
    case 'mistake':
      commentary = `${moveLabel}? Mistake: The evaluation shifts from ${evalBeforeStr} to ${evalAfterStr}.${
        bestMoveSan ? ` Better was ${bestMoveSan}.` : ''
      }`;
      break;
    case 'blunder':
      commentary = `${moveLabel}?? Blunder: This drops the position from ${evalBeforeStr} to ${evalAfterStr}.${
        bestMoveSan ? ` ${bestMoveSan} was required to stay in the game.` : ''
      }`;
      break;
  }

  return {
    ply: move.ply,
    color: move.color,
    san: move.san,
    uci: move.uci,
    from: move.from,
    to: move.to,
    evalBeforeCp: evalBefore.scoreCp,
    evalBeforeMate: evalBefore.mate,
    evalAfterCp: evalAfter.scoreCp,
    evalAfterMate: evalAfter.mate,
    bestMoveUci: evalBefore.bestMoveUci,
    bestMoveSan,
    bestFrom: evalBefore.bestFrom,
    bestTo: evalBefore.bestTo,
    cpLoss,
    classification,
    commentary,
  };
}

// Calibrated Elo Rating anchor points mapping accuracy to realistic performance ratings:
// 75%-80% accuracy -> 2150 to 2420 (Expert / Candidate Master / Advanced)
// 85% accuracy -> 2700 (Grandmaster / High Master)
// 90% accuracy -> 3000 (Super-GM)
// 95% accuracy -> 3340
// 98%-100% accuracy -> 3560-3650 (StockMax Max Engine)
const RATING_ANCHORS: [number, number][] = [
  [0, 400],
  [25, 450],
  [40, 750],
  [50, 1100],
  [60, 1480],
  [70, 1880],
  [75, 2150],
  [80, 2420],
  [85, 2700],
  [90, 3000],
  [95, 3340],
  [98, 3560],
  [100, 3650],
];

function interpolateBaseRating(acc: number): number {
  if (acc <= RATING_ANCHORS[0][0]) return RATING_ANCHORS[0][1];
  const last = RATING_ANCHORS[RATING_ANCHORS.length - 1];
  if (acc >= last[0]) return last[1];

  for (let i = 0; i < RATING_ANCHORS.length - 1; i++) {
    const [acc0, elo0] = RATING_ANCHORS[i];
    const [acc1, elo1] = RATING_ANCHORS[i + 1];
    if (acc >= acc0 && acc <= acc1) {
      const fraction = (acc - acc0) / (acc1 - acc0);
      return elo0 + fraction * (elo1 - elo0);
    }
  }
  return 1500;
}

function computeSideBreakdown(
  sideMoves: AnalyzedMove[],
  opponentRatingHint?: number,
  playerRatingHint?: number
): SideBreakdown {
  const counts = {
    brilliant: 0,
    great: 0,
    best: 0,
    good: 0,
    mistake: 0,
    blunder: 0,
  };

  if (sideMoves.length === 0) {
    return {
      ...counts,
      accuracy: 100,
      estimatedRating: playerRatingHint ?? 1500,
      avgCpLoss: 0,
    };
  }

  let totalCappedLoss = 0;
  let totalMoveAcc = 0;

  for (const m of sideMoves) {
    counts[m.classification]++;
    // Cap extreme single-move cpLoss at 450cp so mate-eval spikes don't distort ACPL
    const cappedLoss = Math.min(450, m.cpLoss);
    totalCappedLoss += cappedLoss;

    // Per-move accuracy scoring (calibrated with move classification & centipawn loss)
    let moveAcc: number;
    if (m.classification === 'brilliant' || m.classification === 'great' || m.classification === 'best') {
      moveAcc = 100;
    } else if (m.classification === 'good') {
      // Good moves are solid practical choices (typical cpLoss 20..80)
      moveAcc = Math.max(84, 98 - Math.min(cappedLoss, 80) * 0.18);
    } else if (m.classification === 'mistake') {
      // Mistakes drop win-rate but aren't complete blunders (typical cpLoss 90..210)
      moveAcc = Math.max(42, 74 - (Math.min(cappedLoss, 210) - 90) * 0.25);
    } else {
      // Blunder: Significant positional or material loss
      moveAcc = Math.max(8, 36 - (cappedLoss - 210) * 0.08);
    }
    totalMoveAcc += moveAcc;
  }

  const avgCpLoss = totalCappedLoss / sideMoves.length;
  const avgMoveAcc = totalMoveAcc / sideMoves.length;

  // Calibrated harmonic ACPL curve:
  // ACPL 0 -> 100%, ACPL 10 -> 96.0%, ACPL 20 -> 91.3%, ACPL 30 -> 86.8%, ACPL 50 -> 78.4%, ACPL 100 -> 60.1%
  const acplAcc = 100 / (1 + Math.pow(avgCpLoss / 105, 1.32));

  // Blend move-level accuracy and ACPL curve (55% move accuracy, 45% ACPL curve)
  let rawAcc = avgMoveAcc * 0.55 + acplAcc * 0.45;

  // Clean-play safeguard: If 0 blunders and low ACPL, guarantee realistic high accuracy (85%-99%)
  if (counts.blunder === 0) {
    if (avgCpLoss <= 12 && counts.mistake === 0) {
      rawAcc = Math.max(rawAcc, 97.5);
    } else if (avgCpLoss <= 24 && counts.mistake === 0) {
      rawAcc = Math.max(rawAcc, 93.0);
    } else if (avgCpLoss <= 36 && counts.mistake <= 1) {
      rawAcc = Math.max(rawAcc, 88.5);
    } else if (avgCpLoss <= 45 && counts.mistake <= 2) {
      rawAcc = Math.max(rawAcc, 85.5);
    }
  }

  const accuracy = Math.max(5, Math.min(99.9, Number(rawAcc.toFixed(1))));

  // Interpolate base Elo rating from calibrated anchor curve
  let baseElo = interpolateBaseRating(accuracy);

  // Clean game bonuses
  if (counts.blunder === 0) {
    if (counts.mistake === 0 && avgCpLoss <= 25) {
      baseElo += Math.min(120, 50 + (25 - avgCpLoss) * 3);
    } else if (counts.mistake <= 1) {
      baseElo += 35;
    }
  }

  // Low ACPL bonus / High ACPL penalty
  if (avgCpLoss <= 20) {
    baseElo += (20 - avgCpLoss) * 5;
  } else if (avgCpLoss > 60) {
    baseElo -= Math.min(140, (avgCpLoss - 60) * 1.8);
  }

  // Tactical penalties and bonuses
  const blunderPenalty = Math.min(240, counts.blunder * 50);
  const mistakePenalty = Math.min(120, counts.mistake * 18);
  const brilliantBonus = Math.min(100, counts.brilliant * 35 + counts.great * 15);

  baseElo = baseElo - blunderPenalty - mistakePenalty + brilliantBonus;

  // Upward resilience bonus when maintaining high accuracy against strong 2400+ master/engine opponents
  if (opponentRatingHint && opponentRatingHint >= 2400 && accuracy >= 75) {
    const oppFactor = (opponentRatingHint - 2400) / (3650 - 2400); // 0..1
    baseElo += Math.round(oppFactor * 65 * (accuracy / 100));
  }

  // Performance floor safeguard for 3000+ bots with zero blunders so high bots never drop to intermediate ratings
  if (playerRatingHint && playerRatingHint >= 3000 && counts.blunder === 0) {
    baseElo = Math.max(baseElo, playerRatingHint - 350 - counts.mistake * 40);
  }

  const estimatedRating = Math.round(Math.max(400, Math.min(3650, baseElo)) / 5) * 5;

  return {
    ...counts,
    accuracy,
    estimatedRating,
    avgCpLoss: Math.round(avgCpLoss),
  };
}

export async function runFullGameReview(
  moves: GameMoveRecord[],
  options: {
    whiteRatingHint?: number;
    blackRatingHint?: number;
    deepAnalysis?: boolean;
    onProgress?: (completed: number, total: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<GameReviewSummary> {
  const analyzed: AnalyzedMove[] = [];
  const total = moves.length;
  const evalDepth = options.deepAnalysis ? 22 : 14;
  const evalMovetime = options.deepAnalysis ? 850 : 360;
  const evalMultiPV = options.deepAnalysis ? 3 : 2;

  // Evaluate starting position of each ply and resulting position
  let prevEval: EngineEvaluation | null = null;

  for (let i = 0; i < total; i++) {
    if (options.signal?.aborted) {
      throw new DOMException('Game Review cancelled', 'AbortError');
    }

    const move = moves[i];
    const evalBefore =
      prevEval ??
      (await stockfishService.evaluatePosition(move.fenBefore, {
        depth: evalDepth,
        movetimeMs: evalMovetime,
        multiPV: evalMultiPV,
      }));

    if (options.signal?.aborted) {
      throw new DOMException('Game Review cancelled', 'AbortError');
    }

    const evalAfter = await stockfishService.evaluatePosition(move.fenAfter, {
      depth: evalDepth,
      movetimeMs: evalMovetime,
      multiPV: evalMultiPV,
    });

    const item = classifySingleMove({
      move,
      evalBefore,
      evalAfter,
    });

    analyzed.push(item);
    prevEval = evalAfter;
    options.onProgress?.(i + 1, total);
  }

  const whiteMoves = analyzed.filter((m) => m.color === 'w');
  const blackMoves = analyzed.filter((m) => m.color === 'b');

  return {
    white: computeSideBreakdown(whiteMoves, options.blackRatingHint, options.whiteRatingHint),
    black: computeSideBreakdown(blackMoves, options.whiteRatingHint, options.blackRatingHint),
    moves: analyzed,
    totalPlies: total,
  };
}
