import { Chess, type ChessInstance, type Move, type Square } from 'chess.js';
import type {
  BotPersonality,
  EngineEvaluation,
  EngineMoveCandidate,
} from '../types/chessApp';
import { runFallbackEvaluation } from './fallbackEngine';

const STOCKFISH_CDN_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js',
  'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js',
  'https://unpkg.com/stockfish.js@10.0.2/stockfish.js',
];

export type EngineBackendStatus = 'loading' | 'stockfish' | 'fallback';

function parseUciMove(uci: string): {
  from: Square;
  to: Square;
  promotion?: 'q' | 'r' | 'b' | 'n';
} | null {
  if (!uci || uci.length < 4 || uci === '(none)') return null;
  const from = uci.slice(0, 2) as Square;
  const to = uci.slice(2, 4) as Square;
  const promoChar = uci.length > 4 ? uci[4] : undefined;
  const promotion =
    promoChar === 'q' || promoChar === 'r' || promoChar === 'b' || promoChar === 'n'
      ? promoChar
      : undefined;
  return { from, to, promotion };
}

export interface BotStrengthProfile {
  skillLevel: number; // 0..20
  depth: number;
  movetimeMs: number;
  multiPV: number;
  blunderProb: number; // Probability to trigger an intentional blunder/missed-tactic
  maxCpDrop: number;
  contempt: number;
  candidateWeights: number[]; // Relative weights for candidate moves [1st, 2nd, 3rd, 4th, 5th]
}

export function getBotProfile(rating: number, personality: BotPersonality): BotStrengthProfile {
  const clamped = Math.max(400, Math.min(3650, rating));

  let contempt = 0;
  if (personality === 'aggressive') contempt = 55;
  else if (personality === 'solid') contempt = -25;

  if (clamped >= 3650) {
    // StockMax Max Engine (3650 Elo): Maximum search depth 22, 2200ms movetime, zero blunders, highest tactical precision
    return {
      skillLevel: 20,
      depth: 22,
      movetimeMs: 2200,
      multiPV: 1,
      blunderProb: 0,
      maxCpDrop: 0,
      contempt: personality === 'aggressive' ? 80 : personality === 'solid' ? -25 : 20,
      candidateWeights: [1.0],
    };
  }

  if (clamped >= 3000) {
    // High-rated bots (3000 to 3649 Elo, including 3250):
    // Search depth 17 to 20, movetime 1350ms to 1850ms, single PV to prevent search tree dilution,
    // zero blunder probability, and high contempt for Tal aggressive play without blunders.
    const tHigh = (clamped - 3000) / (3650 - 3000); // 0..1
    const depth = Math.round(17 + tHigh * 3.5); // 3000 -> 17, 3250 -> 19, 3500 -> 20
    const movetimeMs = Math.round(1350 + tHigh * 700); // 3000 -> 1350ms, 3250 -> 1620ms
    const highContempt =
      personality === 'aggressive'
        ? Math.round(65 + tHigh * 12)
        : personality === 'solid'
          ? -25
          : Math.round(10 + tHigh * 10);

    return {
      skillLevel: 20,
      depth,
      movetimeMs,
      multiPV: 1,
      blunderProb: 0,
      maxCpDrop: 0,
      contempt: highContempt,
      candidateWeights: [1.0],
    };
  }

  // Realistic beginner tuning for StockMax 400 through 700
  // Very shallow search depth (1-2), low Skill Level (0-1), high blunder/mistake rate,
  // strong weighting away from the #1 Stockfish line so pieces hang & threats are missed.
  if (clamped <= 700) {
    const t = (clamped - 400) / 300; // 0..1
    const depth = clamped <= 500 ? 1 : 2;
    const skillLevel = clamped <= 550 ? 0 : 1;
    const movetimeMs = Math.round(70 + t * 60); // 70..130ms
    const blunderProb = 0.48 - t * 0.22; // 0.48 at 400 -> 0.26 at 700
    const maxCpDrop = Math.round(950 - t * 350); // 950 at 400 -> 600 at 700
    // Heavily weight away from #1 (only 12%..28% on #1, 72%..88% on 2nd-5th)
    const w0 = 0.12 + t * 0.16;
    const w1 = 0.24 + t * 0.04;
    const w2 = 0.26 - t * 0.04;
    const w3 = 0.22 - t * 0.08;
    const w4 = 0.16 - t * 0.08;
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV: 5,
      blunderProb,
      maxCpDrop,
      contempt: 0,
      candidateWeights: [w0, w1, w2, w3, w4],
    };
  }

  // Realistic casual tuning for StockMax 800 through 1100 (covers 701..1100)
  // Shallow search depth (2-4), low-to-modest Skill Level (1-4), noticeable mistake/blunder rate,
  // misses 2-move forks/pins occasionally.
  if (clamped <= 1100) {
    const t = (clamped - 700) / 400; // 0..1
    const depth = clamped <= 850 ? 2 : clamped <= 1000 ? 3 : 4;
    const skillLevel = Math.round(1 + t * 3); // 1..4
    const movetimeMs = Math.round(135 + t * 85); // 135..220ms
    const blunderProb = 0.25 - t * 0.11; // 0.25 at 700 -> 0.14 at 1100
    const maxCpDrop = Math.round(520 - t * 200); // 520 -> 320
    const multiPV = clamped <= 900 ? 5 : 4;
    const weights =
      multiPV === 5
        ? [0.30 + t * 0.14, 0.28, 0.21 - t * 0.04, 0.13 - t * 0.04, Math.max(0.04, 0.08 - t * 0.06)]
        : [0.38 + t * 0.12, 0.28 - t * 0.02, 0.21 - t * 0.05, 0.13 - t * 0.05];
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV,
      blunderProb,
      maxCpDrop,
      contempt: clamped <= 900 ? 0 : Math.round(contempt * 0.4),
      candidateWeights: weights,
    };
  }

  // Realistic club/intermediate tuning for StockMax 1200 through 1600 (covers 1101..1600)
  // Controlled depth (4-6), Skill Level (4-8), MultiPV 3-4 with randomness weighting so they
  // don't robotically play #1 Stockfish moves and make occasional inaccuracies/mistakes in sharp lines.
  if (clamped <= 1600) {
    const t = (clamped - 1100) / 500; // 0..1
    const depth = clamped <= 1300 ? 4 : clamped <= 1500 ? 5 : 6;
    const skillLevel = Math.round(4 + t * 4); // 4..8
    const movetimeMs = Math.round(220 + t * 120); // 220..340ms
    const blunderProb = 0.135 - t * 0.075; // 0.135 near 1100 -> 0.06 at 1600
    const maxCpDrop = Math.round(270 - t * 120); // 270 -> 150
    const multiPV = clamped <= 1450 ? 4 : 3;
    const weights =
      multiPV === 4
        ? [0.48 + t * 0.16, 0.28 - t * 0.06, 0.15 - t * 0.05, 0.09 - t * 0.05]
        : [0.64 + (t - 0.7) * 0.20, 0.24 - (t - 0.7) * 0.10, 0.12 - (t - 0.7) * 0.10];
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV,
      blunderProb,
      maxCpDrop,
      contempt: Math.round(contempt * 0.65),
      candidateWeights: weights,
    };
  }

  // Realistic club/expert tuning for StockMax 1700 through 1900 (covers 1601..1950, including 1850)
  // Moderate depth cap (6-8), Skill Level (8-12), MultiPV 3 with move-selection variance so ACPL
  // sits at human club/expert range (~40-65 in sharp games) instead of ~19 ACPL / 93%+ engine play.
  if (clamped <= 1950) {
    const t = (clamped - 1600) / 350; // 0..1
    const depth = clamped <= 1750 ? 6 : clamped <= 1875 ? 7 : 8;
    const skillLevel = Math.round(8 + t * 4); // 8..12
    const movetimeMs = Math.round(340 + t * 140); // 340..480ms
    const blunderProb = 0.055 - t * 0.025; // 0.055 at 1600 -> 0.037 at 1850 -> 0.030 at 1950
    const maxCpDrop = Math.round(140 - t * 50); // 140 -> 90 cp (subtle positional/tactical inaccuracies)
    // MultiPV 3: ~81% top move at 1850, ~14% 2nd line, ~5% 3rd line
    const w0 = 0.72 + t * 0.12;
    const w1 = 0.20 - t * 0.08;
    const w2 = 0.08 - t * 0.04;
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV: 3,
      blunderProb,
      maxCpDrop,
      contempt: Math.round(contempt * 0.8),
      candidateWeights: [w0, w1, w2],
    };
  }

  // Realistic Expert / National Master tuning for StockMax 2000 through 2300 (covers 1951..2350)
  // Stronger depth (8-11), Skill Level (12-16), tighter accuracy with fewer inaccuracies,
  // but still human-like without playing full-strength Stockfish.
  if (clamped <= 2350) {
    const t = (clamped - 1950) / 400; // 0..1
    const depth = clamped <= 2050 ? 8 : clamped <= 2150 ? 9 : clamped <= 2250 ? 10 : 11;
    const skillLevel = Math.round(12 + t * 4); // 12..16
    const movetimeMs = Math.round(480 + t * 220); // 480..700ms
    const blunderProb = Math.max(0.008, 0.028 - t * 0.020); // 0.028 at 1950 -> 0.008 at 2350
    const maxCpDrop = Math.round(85 - t * 35); // 85 -> 50 cp
    const multiPV = clamped <= 2100 ? 3 : 2;
    const weights =
      multiPV === 3
        ? [0.85 + t * 0.06, 0.11 - t * 0.04, 0.04 - t * 0.02]
        : [0.92 + (t - 0.375) * 0.06, 0.08 - (t - 0.375) * 0.06];
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV,
      blunderProb,
      maxCpDrop,
      contempt: Math.round(contempt * 0.9),
      candidateWeights: weights,
    };
  }

  // Elite master tuning for StockMax 2400 through 2900 (covers 2351..2999)
  // High depth (11-14), Skill Level (16-20), movetime (700-1300ms), high positional and tactical precision.
  const t = (clamped - 2350) / 650; // 0..1
  const depth = Math.min(14, Math.round(11 + t * 3.5)); // 11..14
  const skillLevel = Math.min(20, Math.round(16 + t * 4)); // 16..20
  const movetimeMs = Math.round(700 + t * 600); // 700..1300ms
  const multiPV = clamped >= 2700 ? 1 : 2;
  const blunderProb = clamped >= 2600 ? 0 : Math.max(0, 0.006 * (1 - t));
  const maxCpDrop = Math.round(45 * (1 - t));
  const candidateWeights =
    multiPV === 1
      ? [1.0]
      : [0.96 + t * 0.03, 0.04 - t * 0.03];

  return {
    skillLevel,
    depth,
    movetimeMs,
    multiPV,
    blunderProb,
    maxCpDrop,
    contempt,
    candidateWeights,
  };
}

export interface EvaluatePositionProgress {
  fen: string;
  bestFrom: Square;
  bestTo: Square;
  uci: string;
  depth: number;
  scoreCp: number;
  mate: number | null;
  pvMoves: string[];
}

export interface EvaluatePositionOptions {
  depth?: number;
  movetimeMs?: number;
  multiPV?: number;
  skillLevel?: number;
  contempt?: number;
  personality?: BotPersonality;
  onProgress?: (progress: EvaluatePositionProgress) => void;
  signal?: AbortSignal;
}

const PIECE_WEIGHT: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function allowsInstantMate(chess: ChessInstance, move: Move): boolean {
  const res = chess.move(move);
  if (!res) return true;
  const oppMoves = chess.moves({ verbose: true });
  const hasMate = oppMoves.some((om: Move) => om.san.includes('#'));
  chess.undo();
  return hasMate;
}

function hangsPieceOnSquare(chess: ChessInstance, move: Move): boolean {
  if (move.piece === 'k') return false;
  const res = chess.move(move);
  if (!res) return false;
  const oppMoves = chess.moves({ verbose: true });
  const directCaptures = oppMoves.filter((om: Move) => om.to === move.to);
  chess.undo();

  if (directCaptures.length > 0) {
    const movedVal = PIECE_WEIGHT[move.piece] ?? 1;
    const capturedVal = move.captured ? (PIECE_WEIGHT[move.captured] ?? 1) : 0;
    const minAttackerVal = Math.min(...directCaptures.map((dc: Move) => PIECE_WEIGHT[dc.piece] ?? 1));
    if (minAttackerVal <= movedVal && movedVal > capturedVal) {
      return true;
    }
  }
  return false;
}

function getCandidateDrop(
  turn: 'w' | 'b',
  topCand: EngineMoveCandidate,
  cand: EngineMoveCandidate
): number {
  return turn === 'w' ? topCand.scoreCp - cand.scoreCp : cand.scoreCp - topCand.scoreCp;
}

class StockfishEngineService {
  private worker: Worker | null = null;
  private workerBlobUrl: string | null = null;
  private initPromise: Promise<boolean> | null = null;
  private useFallback = false;
  private status: EngineBackendStatus = 'loading';
  private statusListeners = new Set<(status: EngineBackendStatus) => void>();
  private queue: Promise<unknown> = Promise.resolve();
  private activeListeners = new Set<(line: string) => void>();

  public isUsingStockfish(): boolean {
    return this.worker !== null && !this.useFallback;
  }

  public getStatus(): EngineBackendStatus {
    return this.status;
  }

  public subscribeStatus(listener: (status: EngineBackendStatus) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private setStatus(next: EngineBackendStatus): void {
    this.status = next;
    this.statusListeners.forEach((fn) => fn(next));
  }

  public async retryStockfish(): Promise<boolean> {
    if (this.worker && !this.useFallback) return true;
    this.dispose();
    this.useFallback = false;
    this.initPromise = null;
    this.setStatus('loading');
    return this.init();
  }

  public notifyNewGame(): void {
    if (this.worker && !this.useFallback) {
      this.sendCommand('ucinewgame');
    }
  }

  public async init(): Promise<boolean> {
    if (this.worker && !this.useFallback) return true;
    if (this.useFallback) return false;
    if (this.initPromise) return this.initPromise;

    this.setStatus('loading');
    this.initPromise = this.loadWorker();
    return this.initPromise;
  }

  private async loadWorker(): Promise<boolean> {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      this.useFallback = true;
      this.setStatus('fallback');
      return false;
    }

    for (const url of STOCKFISH_CDN_URLS) {
      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 9000);
        const res = await fetch(url, { signal: controller.signal });
        window.clearTimeout(timeoutId);

        if (!res.ok) continue;
        const scriptText = await res.text();
        if (!scriptText || scriptText.length < 1000) continue;

        const blob = new Blob([scriptText], { type: 'application/javascript' });
        const blobUrl = URL.createObjectURL(blob);
        const worker = new Worker(blobUrl);

        const ready = await new Promise<boolean>((resolve) => {
          const timer = window.setTimeout(() => {
            resolve(false);
          }, 4500);

          const onMsg = (e: MessageEvent) => {
            const line = String(e.data ?? '');
            if (line === 'uciok' || line === 'readyok') {
              window.clearTimeout(timer);
              worker.removeEventListener('message', onMsg);
              resolve(true);
            }
          };

          worker.addEventListener('message', onMsg);
          worker.addEventListener('error', () => {
            window.clearTimeout(timer);
            resolve(false);
          });
          worker.postMessage('uci');
        });

        if (ready) {
          this.worker = worker;
          this.workerBlobUrl = blobUrl;
          this.worker.onmessage = (e: MessageEvent) => {
            const line = String(e.data ?? '');
            this.activeListeners.forEach((fn) => fn(line));
          };
          await this.sendCommandWait('isready', 'readyok', 2000);
          this.useFallback = false;
          this.setStatus('stockfish');
          return true;
        } else {
          worker.terminate();
          URL.revokeObjectURL(blobUrl);
        }
      } catch {
        // Try next CDN URL
      }
    }

    this.useFallback = true;
    this.setStatus('fallback');
    return false;
  }

  private sendCommand(cmd: string): void {
    this.worker?.postMessage(cmd);
  }

  private sendCommandWait(cmd: string, waitForToken: string, timeoutMs = 3000): Promise<void> {
    return new Promise((resolve) => {
      if (!this.worker) {
        resolve();
        return;
      }
      const timer = window.setTimeout(() => {
        this.activeListeners.delete(handler);
        resolve();
      }, timeoutMs);

      const handler = (line: string) => {
        if (line.includes(waitForToken)) {
          window.clearTimeout(timer);
          this.activeListeners.delete(handler);
          resolve();
        }
      };

      this.activeListeners.add(handler);
      this.sendCommand(cmd);
    });
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.queue.then(task, task);
    this.queue = next.catch(() => undefined);
    return next;
  }

  public stopCurrent(): void {
    if (this.worker && !this.useFallback) {
      this.sendCommand('stop');
    }
  }

  public async evaluatePosition(
    fen: string,
    options: EvaluatePositionOptions = {}
  ): Promise<EngineEvaluation> {
    return this.enqueue(async () => {
      if (options.signal?.aborted) {
        return {
          scoreCp: 0,
          mate: null,
          bestMoveUci: null,
          bestFrom: null,
          bestTo: null,
          depth: 0,
          topMoves: [],
        };
      }
      const hasStockfish = await this.init();
      if (options.signal?.aborted) {
        return {
          scoreCp: 0,
          mate: null,
          bestMoveUci: null,
          bestFrom: null,
          bestTo: null,
          depth: 0,
          topMoves: [],
        };
      }
      const depth = options.depth ?? 12;
      const multiPV = options.multiPV ?? 3;
      const personality = options.personality ?? 'balanced';

      if (!hasStockfish || !this.worker) {
        const mappedFallbackDepth =
          depth <= 2 ? 1 : depth <= 6 ? 2 : depth <= 12 ? 3 : depth <= 17 ? 4 : 5;
        return runFallbackEvaluation(
          fen,
          mappedFallbackDepth,
          multiPV,
          personality,
          options.movetimeMs ?? 550,
          options.onProgress
            ? (partial) =>
                options.onProgress?.({
                  fen,
                  bestFrom: partial.bestFrom,
                  bestTo: partial.bestTo,
                  uci: partial.uci,
                  depth: partial.depth,
                  scoreCp: partial.scoreCp,
                  mate: partial.mate,
                  pvMoves: [partial.uci],
                })
            : undefined
        );
      }

      const chess = new Chess(fen);
      if (chess.game_over()) {
        if (chess.in_checkmate()) {
          const mateScore = chess.turn() === 'w' ? -29000 : 29000;
          return {
            scoreCp: mateScore,
            mate: chess.turn() === 'w' ? -1 : 1,
            bestMoveUci: null,
            bestFrom: null,
            bestTo: null,
            depth: 0,
            topMoves: [],
          };
        }
        return {
          scoreCp: 0,
          mate: null,
          bestMoveUci: null,
          bestFrom: null,
          bestTo: null,
          depth: 0,
          topMoves: [],
        };
      }

      const sideSign = chess.turn() === 'w' ? 1 : -1;
      const skillLevel = options.skillLevel ?? 20;
      const contempt = options.contempt ?? 0;

      this.sendCommand(`setoption name Skill Level value ${skillLevel}`);
      this.sendCommand(`setoption name Contempt value ${contempt}`);
      this.sendCommand(`setoption name MultiPV value ${multiPV}`);
      await this.sendCommandWait('isready', 'readyok', 1500);
      if (options.signal?.aborted) {
        return {
          scoreCp: 0,
          mate: null,
          bestMoveUci: null,
          bestFrom: null,
          bestTo: null,
          depth: 0,
          topMoves: [],
        };
      }
      this.sendCommand(`position fen ${fen}`);

      return new Promise<EngineEvaluation>((resolve) => {
        const pvMap = new Map<number, EngineMoveCandidate>();
        let maxDepthSeen = 0;

        const finishTimeout = (options.movetimeMs ?? 1200) + 1800;
        const safetyTimer = window.setTimeout(() => {
          this.sendCommand('stop');
        }, finishTimeout);

        const onAbort = () => {
          this.sendCommand('stop');
        };
        if (options.signal) {
          options.signal.addEventListener('abort', onAbort, { once: true });
        }

        const cleanupAndResolve = (bestMoveUciRaw: string | null) => {
          window.clearTimeout(safetyTimer);
          if (options.signal) {
            options.signal.removeEventListener('abort', onAbort);
          }
          this.activeListeners.delete(handler);

          const sortedCandidates = Array.from(pvMap.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([, cand]) => cand);

          let bestMoveUci = bestMoveUciRaw && bestMoveUciRaw !== '(none)' ? bestMoveUciRaw : null;
          if (!bestMoveUci && sortedCandidates.length > 0) {
            bestMoveUci = sortedCandidates[0].uci;
          }

          const parsed = bestMoveUci ? parseUciMove(bestMoveUci) : null;
          const top = sortedCandidates[0];

          resolve({
            scoreCp: top ? top.scoreCp : 0,
            mate: top ? top.mate : null,
            bestMoveUci,
            bestFrom: parsed ? parsed.from : null,
            bestTo: parsed ? parsed.to : null,
            depth: maxDepthSeen || depth,
            topMoves: sortedCandidates,
          });
        };

        const handler = (line: string) => {
          if (line.startsWith('info ') && line.includes(' pv ')) {
            const depthMatch = line.match(/\bdepth\s+(\d+)/);
            const multipvMatch = line.match(/\bmultipv\s+(\d+)/);
            const cpMatch = line.match(/\bscore\s+cp\s+(-?\d+)/);
            const mateMatch = line.match(/\bscore\s+mate\s+(-?\d+)/);
            const pvMatch = line.match(/\bpv\s+(.+)$/);

            const d = depthMatch ? parseInt(depthMatch[1], 10) : 1;
            const pvIdx = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
            if (d > maxDepthSeen) maxDepthSeen = d;

            if (pvMatch) {
              const pvMoves = pvMatch[1].trim().split(/\s+/);
              const firstMove = pvMoves[0];
              const parsed = parseUciMove(firstMove);
              if (parsed) {
                let scoreCp = 0;
                let mate: number | null = null;
                if (mateMatch) {
                  const rawMate = parseInt(mateMatch[1], 10);
                  mate = rawMate * sideSign;
                  scoreCp = mate > 0 ? 29000 - Math.abs(mate) * 10 : -29000 + Math.abs(mate) * 10;
                } else if (cpMatch) {
                  scoreCp = parseInt(cpMatch[1], 10) * sideSign;
                }

                pvMap.set(pvIdx, {
                  uci: firstMove,
                  from: parsed.from,
                  to: parsed.to,
                  promotion: parsed.promotion,
                  scoreCp,
                  mate,
                  pv: pvMoves,
                });

                // Immediately emit progress on pv 1 so UI renders best move arrow without waiting for bestmove
                if (pvIdx === 1 && options.onProgress) {
                  options.onProgress({
                    fen,
                    bestFrom: parsed.from,
                    bestTo: parsed.to,
                    uci: firstMove,
                    depth: d,
                    scoreCp,
                    mate,
                    pvMoves,
                  });
                }
              }
            }
          } else if (line.startsWith('bestmove')) {
            const parts = line.split(/\s+/);
            cleanupAndResolve(parts[1] ?? null);
          }
        };

        this.activeListeners.add(handler);
        if (options.movetimeMs && !options.depth) {
          this.sendCommand(`go movetime ${options.movetimeMs}`);
        } else if (options.movetimeMs && options.depth) {
          this.sendCommand(`go depth ${depth} movetime ${options.movetimeMs}`);
        } else {
          this.sendCommand(`go depth ${depth}`);
        }
      });
    });
  }

  public async getBotMove(
    fen: string,
    rating: number,
    personality: BotPersonality
  ): Promise<{
    from: Square;
    to: Square;
    promotion?: 'q' | 'r' | 'b' | 'n';
    evaluation: EngineEvaluation;
  } | null> {
    const profile = getBotProfile(rating, personality);
    const chess = new Chess(fen);
    const turn = chess.turn();

    const evalResult = await this.evaluatePosition(fen, {
      depth: profile.depth,
      movetimeMs: profile.movetimeMs,
      multiPV: profile.multiPV,
      skillLevel: profile.skillLevel,
      contempt: profile.contempt,
      personality,
    });

    const candidates = evalResult.topMoves;
    if (candidates.length === 0 && !evalResult.bestMoveUci) {
      return null;
    }

    let chosen: EngineMoveCandidate | undefined = candidates[0];
    const legalMoves = chess.moves({ verbose: true });

    // Tactical sanity guard for bot move selection (specifically 1200–2500):
    // Never skip obvious free captures / recaptures (e.g. capturing an unprotected Queen like Bxe1 after Qxe1),
    // forced defenses, or overwhelmingly winning tactics due to MultiPV randomness.
    // If the top move is better by more than +400 centipawns (4.0 pawns) compared to all other candidate moves,
    // force the bot to play candidates[0] and bypass MultiPV variance and blundering.
    const leadOverSecond =
      candidates.length > 1 ? getCandidateDrop(turn, candidates[0], candidates[1]) : 0;
    const isOverwhelmingTacticalMove =
      rating >= 1200 && candidates.length > 1 && leadOverSecond >= 400;

    if (!isOverwhelmingTacticalMove) {
      // Sharpness detection for 400–2100 bots so tactical spikes don't make club/expert bots play like 3000+ engines
      let effectiveBlunderProb = profile.blunderProb;
      if (rating <= 2100 && candidates.length > 1) {
        const topMove = legalMoves.find(
          (m) => `${m.from}${m.to}${m.promotion ?? ''}` === candidates[0].uci
        );
        const spread = leadOverSecond;
        const isSharpPosition =
          spread >= 120 ||
          chess.in_check() ||
          Boolean(topMove && (topMove.captured || topMove.promotion || topMove.san.includes('+')));
        if (isSharpPosition) {
          const sharpBonus =
            rating <= 700
              ? 0.08
              : rating <= 1100
                ? 0.07
                : rating <= 1600
                  ? 0.06
                  : rating <= 1900
                    ? 0.035
                    : 0.015;
          effectiveBlunderProb = Math.min(0.75, profile.blunderProb + sharpBonus);
        }
      }

      // Controlled blunder & missed-tactic chance for low/intermediate Elo bots
      const shouldBlunder = effectiveBlunderProb > 0 && Math.random() < effectiveBlunderProb;

      if (shouldBlunder && legalMoves.length > 1) {
        // 1. Check if candidates have suboptimal drop lines (inaccuracy, missed tactic, dropped pawn/piece)
        if (candidates.length > 1) {
          const minDrop =
            rating <= 700
              ? 60
              : rating <= 1100
                ? 65
                : rating <= 1600
                  ? 45
                  : rating <= 1950
                    ? 35
                    : rating <= 2300
                      ? 25
                      : 20;
          const blunderPool = candidates.slice(1).filter((cand) => {
            const drop = getCandidateDrop(turn, candidates[0], cand);
            return drop >= minDrop && drop <= profile.maxCpDrop;
          });

          if (blunderPool.length > 0) {
            chosen = blunderPool[Math.floor(Math.random() * blunderPool.length)];
          }
        }

        // 2. If no candidate had significant eval drop (e.g. all top moves are quiet or opening moves),
        // look among legal moves for hanging pieces or passive suboptimal moves
        if (chosen === candidates[0] && rating <= 1900) {
          if (rating <= 1600) {
            const avoidsMate = legalMoves.filter((m) => !allowsInstantMate(chess, m));
            const legalPool = avoidsMate.length > 0 ? avoidsMate : legalMoves;

            // Try hanging a piece or pawn (frequent 400–700, occasional 800–1100, rare 1200–1600)
            const hangingMoves = legalPool.filter((m) => hangsPieceOnSquare(chess, m));
            const hangPieceChance =
              rating <= 550
                ? 0.78
                : rating <= 700
                  ? 0.55
                  : rating <= 900
                    ? 0.30
                    : rating <= 1100
                      ? 0.16
                      : rating <= 1300
                        ? 0.06
                        : rating <= 1500
                          ? 0.025
                          : 0.01;

            if (hangingMoves.length > 0 && Math.random() < hangPieceChance) {
              const m = hangingMoves[Math.floor(Math.random() * hangingMoves.length)];
              const uci = `${m.from}${m.to}${m.promotion ?? ''}`;
              chosen = {
                uci,
                from: m.from as Square,
                to: m.to as Square,
                promotion: m.promotion,
                scoreCp: candidates[0] ? candidates[0].scoreCp - (turn === 'w' ? 240 : -240) : 0,
                mate: null,
                pv: [uci],
              };
            } else if (rating <= 1200 || candidates.length === 1) {
              // Passive or suboptimal non-#1 legal move (for 1201–1600, prefer non-hanging quiet slips)
              const nonBest = legalPool.filter(
                (m) => `${m.from}${m.to}${m.promotion ?? ''}` !== candidates[0]?.uci
              );
              const safeNonBest =
                rating > 1100 ? nonBest.filter((m) => !hangsPieceOnSquare(chess, m)) : nonBest;
              const pool = safeNonBest.length > 0 ? safeNonBest : nonBest;
              if (pool.length > 0) {
                const m = pool[Math.floor(Math.random() * pool.length)];
                const uci = `${m.from}${m.to}${m.promotion ?? ''}`;
                chosen = {
                  uci,
                  from: m.from as Square,
                  to: m.to as Square,
                  promotion: m.promotion,
                  scoreCp: candidates[0] ? candidates[0].scoreCp - (turn === 'w' ? 160 : -160) : 0,
                  mate: null,
                  pv: [uci],
                };
              }
            } else {
              // For 1201–1600, pick a non-#1 MultiPV candidate to introduce natural inaccuracy without hanging pieces blindly
              const safeAltPool = candidates.slice(1).filter((cand) => {
                const drop = getCandidateDrop(turn, candidates[0], cand);
                return drop <= profile.maxCpDrop;
              });
              if (safeAltPool.length > 0) {
                chosen = safeAltPool[Math.floor(Math.random() * safeAltPool.length)];
              }
            }
          } else {
            // For 1601–1900: NEVER hang pieces blindly. Pick a secondary MultiPV candidate line to introduce human inaccuracy
            const safeAltPool = candidates.slice(1).filter((cand) => {
              const drop = getCandidateDrop(turn, candidates[0], cand);
              return drop <= profile.maxCpDrop;
            });
            if (safeAltPool.length > 0) {
              chosen = safeAltPool[Math.floor(Math.random() * safeAltPool.length)];
            }
          }
        }
      } else if (candidates.length > 1) {
        // Weighted candidate selection away from #1 for lower-rated bots
        if (profile.candidateWeights && profile.candidateWeights.length > 1) {
          const count = Math.min(candidates.length, profile.candidateWeights.length);
          const weights = profile.candidateWeights.slice(0, count);

          // Tactical sanity guard for candidate selection (specifically 1200–2500):
          // Candidate move variance should ONLY choose between moves within human positional/tactical bounds (<= 250 cp drop).
          // Moves that drop more than 250 cp (such as missing a tactic or hanging a piece) have their weight set to 0.
          if (rating >= 1200) {
            for (let i = 1; i < count; i++) {
              const candDrop = getCandidateDrop(turn, candidates[0], candidates[i]);
              if (candDrop > 250) {
                weights[i] = 0;
              }
            }
          }

          // Personality subtle weighting
          if (personality === 'aggressive' || personality === 'solid') {
            for (let i = 0; i < count; i++) {
              if (weights[i] === 0) continue;
              const cand = candidates[i];
              const lm = legalMoves.find((m) => `${m.from}${m.to}${m.promotion ?? ''}` === cand.uci);
              if (lm) {
                if (personality === 'aggressive' && (lm.captured || lm.san.includes('+'))) {
                  weights[i] *= 1.35;
                } else if (personality === 'solid' && (lm.flags.includes('k') || lm.flags.includes('q'))) {
                  weights[i] *= 1.35;
                }
              }
            }
          }

          const sumWeight = weights.reduce((a, b) => a + b, 0);
          if (sumWeight > 0) {
            const roll = Math.random();
            let cumulative = 0;
            let pickedIdx = 0;
            for (let i = 0; i < count; i++) {
              cumulative += weights[i] / sumWeight;
              if (roll <= cumulative) {
                pickedIdx = i;
                break;
              }
            }
            chosen = candidates[pickedIdx];
          }
        } else if (personality !== 'balanced' && rating < 3000) {
          // Slight personality flavor for intermediate bots when top two moves are close (within 20cp)
          const top = candidates[0];
          const alt = candidates[1];
          const drop = getCandidateDrop(turn, top, alt);
          if (drop >= 0 && drop <= 20) {
            const altMove = legalMoves.find(
              (m) => `${m.from}${m.to}${m.promotion ?? ''}` === alt.uci
            );
            if (altMove) {
              const isAggressiveMove = Boolean(altMove.captured || altMove.san.includes('+'));
              const isSolidMove = Boolean(altMove.flags.includes('k') || altMove.flags.includes('q'));
              if (personality === 'aggressive' && isAggressiveMove) {
                chosen = alt;
              } else if (personality === 'solid' && isSolidMove) {
                chosen = alt;
              }
            }
          }
        }
      }
    }

    if (chosen) {
      return {
        from: chosen.from,
        to: chosen.to,
        promotion: chosen.promotion,
        evaluation: evalResult,
      };
    }

    if (evalResult.bestMoveUci) {
      const parsed = parseUciMove(evalResult.bestMoveUci);
      if (parsed) {
        return {
          ...parsed,
          evaluation: evalResult,
        };
      }
    }

    return null;
  }

  public dispose(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.workerBlobUrl) {
      URL.revokeObjectURL(this.workerBlobUrl);
      this.workerBlobUrl = null;
    }
  }
}

export const stockfishService = new StockfishEngineService();
