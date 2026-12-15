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

  if (clamped > 2200) {
    // 2201..2999: Advanced master to Grandmaster
    const tMid = (clamped - 2200) / (3000 - 2200);
    return {
      skillLevel: Math.min(20, Math.round(17 + tMid * 3)),
      depth: Math.round(10 + tMid * 6), // 10..16
      movetimeMs: Math.round(650 + tMid * 650), // 650..1300
      multiPV: clamped >= 2700 ? 1 : personality === 'balanced' ? 1 : 2,
      blunderProb: 0,
      maxCpDrop: 0,
      contempt,
      candidateWeights: [1.0],
    };
  }

  // Realistic low-Elo tuning for StockMax 400 through 800
  if (clamped <= 800) {
    if (clamped <= 500) {
      // 400..500: Depth 1-2, Skill Level 0-1, movetime 80-115ms, MultiPV 5
      const t = (clamped - 400) / 100; // 0..1
      const depth = clamped <= 450 ? 1 : 2;
      const skillLevel = clamped <= 450 ? 0 : 1;
      const movetimeMs = Math.round(80 + t * 35);
      const blunderProb = 0.38 - t * 0.08; // 0.38 at 400 -> 0.30 at 500
      const maxCpDrop = Math.round(650 - t * 100);
      // Weight move selection away from #1 (only 15%..22% on #1, 78%..85% on 2nd-5th)
      const w0 = 0.15 + t * 0.07;
      const w1 = 0.30 + t * 0.02;
      const w2 = 0.25 - t * 0.01;
      const w3 = 0.18 - t * 0.04;
      const w4 = 0.12 - t * 0.04;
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

    if (clamped <= 700) {
      // 501..700: Depth 2-3, Skill Level 1-2, movetime 115-170ms, MultiPV 5..4
      const t = (clamped - 500) / 200; // 0..1
      const depth = clamped <= 600 ? 2 : 3;
      const skillLevel = clamped <= 600 ? 1 : 2;
      const movetimeMs = Math.round(115 + t * 55);
      const blunderProb = 0.30 - t * 0.12; // 0.30 at 500 -> 0.18 at 700
      const maxCpDrop = Math.round(550 - t * 150);
      const w0 = 0.22 + t * 0.18; // 0.22 -> 0.40
      const w1 = 0.32;
      const w2 = 0.24 - t * 0.06;
      const w3 = 0.14 - t * 0.04;
      const w4 = Math.max(0.01, 0.08 - t * 0.07);
      return {
        skillLevel,
        depth,
        movetimeMs,
        multiPV: clamped <= 600 ? 5 : 4,
        blunderProb,
        maxCpDrop,
        contempt: 0,
        candidateWeights: clamped <= 600 ? [w0, w1, w2, w3, w4] : [w0, w1, w2, w3],
      };
    }

    // 701..800: Depth 3-4, Skill Level 2-3, movetime 170-220ms, MultiPV 4
    const t = (clamped - 700) / 100; // 0..1
    const depth = clamped <= 750 ? 3 : 4;
    const skillLevel = clamped <= 750 ? 2 : 3;
    const movetimeMs = Math.round(170 + t * 50);
    const blunderProb = 0.18 - t * 0.06; // 0.18 at 700 -> 0.12 at 800
    const maxCpDrop = Math.round(400 - t * 80);
    const w0 = 0.40 + t * 0.10; // 0.40 -> 0.50
    const w1 = 0.32 - t * 0.02; // 0.32 -> 0.30
    const w2 = 0.18 - t * 0.04; // 0.18 -> 0.14
    const w3 = 0.10 - t * 0.04; // 0.10 -> 0.06
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV: 4,
      blunderProb,
      maxCpDrop,
      contempt: 0,
      candidateWeights: [w0, w1, w2, w3],
    };
  }

  // 801..1000: Club Beginner (StockMax 900 & 1000)
  // Depth 3-4, Skill Level 3-5, movetime 180-240ms, MultiPV 4
  // Weights move selection so 2nd-4th candidate moves are played ~45-50% of the time
  if (clamped <= 1000) {
    const t = (clamped - 800) / 200; // 0..1
    const depth = clamped <= 950 ? 3 : 4;
    const skillLevel = Math.round(3 + t * 2); // 3..5
    const movetimeMs = Math.round(180 + t * 60); // 180..240ms
    const blunderProb = 0.11 - t * 0.04; // 0.11 at 800 -> 0.07 at 1000
    const maxCpDrop = Math.round(320 - t * 100); // 320 -> 220
    const w0 = 0.48 + t * 0.10; // 0.48 -> 0.58
    const w1 = 0.30 - t * 0.06; // 0.30 -> 0.24
    const w2 = 0.14 - t * 0.02; // 0.14 -> 0.12
    const w3 = 0.08 - t * 0.02; // 0.08 -> 0.06
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV: 4,
      blunderProb,
      maxCpDrop,
      contempt,
      candidateWeights: [w0, w1, w2, w3],
    };
  }

  // 1001..1200: Novice Club Player (StockMax 1100 & 1200)
  // Depth 5-6, Skill Level 6-8, movetime 250-320ms, MultiPV 4..3
  if (clamped <= 1200) {
    const t = (clamped - 1000) / 200; // 0..1
    const depth = clamped <= 1100 ? 5 : 6;
    const skillLevel = Math.round(5 + t * 3); // 5..8
    const movetimeMs = Math.round(250 + t * 70); // 250..320ms
    const blunderProb = 0.07 - t * 0.03; // 0.07 -> 0.04
    const maxCpDrop = Math.round(220 - t * 70); // 220 -> 150
    const multiPV = clamped <= 1150 ? 4 : 3;
    const weights =
      multiPV === 4
        ? [0.62 + t * 0.08, 0.23 - t * 0.04, 0.10 - t * 0.02, 0.05 - t * 0.02]
        : [0.70 + t * 0.06, 0.21 - t * 0.04, 0.09 - t * 0.02];
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV,
      blunderProb,
      maxCpDrop,
      contempt,
      candidateWeights: weights,
    };
  }

  // 1201..1400: Intermediate Club Player (StockMax 1300 & 1400)
  // Depth 7-8, Skill Level 8-10, movetime 330-420ms, MultiPV 3
  if (clamped <= 1400) {
    const t = (clamped - 1200) / 200; // 0..1
    const depth = clamped <= 1300 ? 7 : 8;
    const skillLevel = Math.round(8 + t * 2); // 8..10
    const movetimeMs = Math.round(330 + t * 90); // 330..420ms
    const blunderProb = 0.04 - t * 0.02; // 0.04 -> 0.02
    const maxCpDrop = Math.round(150 - t * 50); // 150 -> 100
    const w0 = 0.77 + t * 0.06; // 0.77 -> 0.83
    const w1 = 0.16 - t * 0.04; // 0.16 -> 0.12
    const w2 = 0.07 - t * 0.02; // 0.07 -> 0.05
    return {
      skillLevel,
      depth,
      movetimeMs,
      multiPV: 3,
      blunderProb,
      maxCpDrop,
      contempt,
      candidateWeights: [w0, w1, w2],
    };
  }

  // 1401..2200: Advanced Club Player to Candidate Master (StockMax 1500 to 2200)
  const t = (clamped - 1400) / (2200 - 1400); // 0..1
  const skillLevel = Math.round(10 + t * 6); // 10..16
  const depth = Math.round(8 + t * 4); // 8..12
  const movetimeMs = Math.round(430 + t * 220); // 430..650ms
  const blunderProb = Math.max(0.005, 0.02 * (1 - t));
  const maxCpDrop = Math.round(90 * (1 - t) + 20);
  const multiPV = clamped <= 1800 ? 3 : 2;
  const candidateWeights =
    multiPV === 3
      ? [0.86 + t * 0.08, 0.10 - t * 0.05, 0.04 - t * 0.03]
      : [0.93 + t * 0.07, 0.07 - t * 0.07];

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

    // Controlled blunder & missed-tactic chance for low/intermediate Elo bots (400 to 800)
    const shouldBlunder = profile.blunderProb > 0 && Math.random() < profile.blunderProb;

    if (shouldBlunder && legalMoves.length > 1) {
      // 1. Check if candidates have suboptimal drop lines (missed tactic, dropped pawn/piece)
      if (candidates.length > 1) {
        const bestScore = candidates[0].scoreCp;
        const blunderPool = candidates.slice(1).filter((cand) => {
          const drop = turn === 'w' ? bestScore - cand.scoreCp : cand.scoreCp - bestScore;
          return drop >= 80 && drop <= profile.maxCpDrop;
        });

        if (blunderPool.length > 0) {
          chosen = blunderPool[Math.floor(Math.random() * blunderPool.length)];
        }
      }

      // 2. If no candidate had significant eval drop (e.g. all top moves are quiet or opening moves),
      // look among legal moves for beginner hanging pieces or passive suboptimal moves
      if (chosen === candidates[0] && rating <= 1200) {
        const avoidsMate = legalMoves.filter((m) => !allowsInstantMate(chess, m));
        const legalPool = avoidsMate.length > 0 ? avoidsMate : legalMoves;

        // Try hanging a piece or pawn (typical 400-700 blunder, occasional 800-1000 slip, rare 1100-1200)
        const hangingMoves = legalPool.filter((m) => hangsPieceOnSquare(chess, m));
        const hangPieceChance =
          rating <= 500
            ? 0.70
            : rating <= 700
              ? 0.45
              : rating <= 800
                ? 0.25
                : rating <= 1000
                  ? 0.12
                  : 0.05;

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
        } else {
          // Passive or suboptimal non-#1 legal move
          const nonBest = legalPool.filter(
            (m) => `${m.from}${m.to}${m.promotion ?? ''}` !== candidates[0]?.uci
          );
          if (nonBest.length > 0) {
            const m = nonBest[Math.floor(Math.random() * nonBest.length)];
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
        }
      }
    } else if (candidates.length > 1) {
      // Weighted candidate selection away from #1 for lower-rated bots
      if (profile.candidateWeights && profile.candidateWeights.length > 1) {
        const count = Math.min(candidates.length, profile.candidateWeights.length);
        const weights = profile.candidateWeights.slice(0, count);

        // Personality subtle weighting
        if (personality === 'aggressive' || personality === 'solid') {
          for (let i = 0; i < count; i++) {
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
        const drop = turn === 'w' ? top.scoreCp - alt.scoreCp : alt.scoreCp - top.scoreCp;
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
