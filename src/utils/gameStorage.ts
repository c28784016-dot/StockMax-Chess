import { Chess, type PieceColor, type PromotionPieceType, type Square } from 'chess.js';
import type {
  BotConfig,
  BotPersonality,
  ClashSpeed,
  GameMode,
  GameMoveRecord,
  GameReviewSummary,
  PlayerSideChoice,
  TimeControlKey,
} from '../types/chessApp';

export const LAST_GAME_STORAGE_KEY = 'stockmax_last_game';
export const DEFAULT_START_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export interface SavedLastGame {
  version: number;
  savedAt: number;
  mode: GameMode;
  playerSideChoice: PlayerSideChoice;
  humanColor: PieceColor;
  pvbBot: BotConfig;
  whiteBot: BotConfig;
  blackBot: BotConfig;
  clashSpeed: ClashSpeed;
  startFen: string;
  moves: GameMoveRecord[];
  pgn: string;
  players: {
    white: string;
    black: string;
  };
  viewPly: number;
  flipped: boolean;
  resignedBy: PieceColor | null;
  timeControl?: TimeControlKey;
  whiteTimeMs?: number | null;
  blackTimeMs?: number | null;
  timeOutLoser?: PieceColor | null;
  reviewSummary: GameReviewSummary | null;
}

function isValidMode(val: unknown): val is GameMode {
  return val === 'pvb' || val === 'bvb' || val === 'analysis';
}

function isValidPlayerSideChoice(val: unknown): val is PlayerSideChoice {
  return val === 'w' || val === 'b' || val === 'random';
}

function isValidColor(val: unknown): val is PieceColor {
  return val === 'w' || val === 'b';
}

function isValidClashSpeed(val: unknown): val is ClashSpeed {
  return val === '0.5x' || val === '1x' || val === '2x' || val === 'instant';
}

function sanitizeBotConfig(raw: unknown, fallback: BotConfig): BotConfig {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;
  const rating =
    typeof obj.rating === 'number' && Number.isFinite(obj.rating)
      ? Math.max(400, Math.min(3650, Math.round(obj.rating)))
      : fallback.rating;
  const personality: BotPersonality =
    obj.personality === 'balanced' ||
    obj.personality === 'aggressive' ||
    obj.personality === 'solid'
      ? obj.personality
      : fallback.personality;
  return { rating, personality };
}

function isValidReviewSummary(
  raw: unknown,
  expectedPlies: number
): raw is GameReviewSummary {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.totalPlies !== 'number' ||
    obj.totalPlies !== expectedPlies ||
    !Array.isArray(obj.moves) ||
    obj.moves.length !== expectedPlies
  ) {
    return false;
  }
  const hasWhite =
    Boolean(obj.white) &&
    typeof (obj.white as Record<string, unknown>).accuracy === 'number' &&
    typeof (obj.white as Record<string, unknown>).estimatedRating === 'number';
  const hasBlack =
    Boolean(obj.black) &&
    typeof (obj.black as Record<string, unknown>).accuracy === 'number' &&
    typeof (obj.black as Record<string, unknown>).estimatedRating === 'number';
  return hasWhite && hasBlack;
}

export function loadSavedLastGame(): SavedLastGame | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LAST_GAME_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    const validator = new Chess();
    const rawStartFen =
      typeof parsed.startFen === 'string' && parsed.startFen.trim().length > 0
        ? parsed.startFen.trim()
        : DEFAULT_START_FEN;
    const startFen =
      rawStartFen === DEFAULT_START_FEN || validator.validate_fen(rawStartFen).valid
        ? rawStartFen
        : DEFAULT_START_FEN;

    const rawMoves = Array.isArray(parsed.moves) ? parsed.moves : [];
    const replay = new Chess(startFen === DEFAULT_START_FEN ? undefined : startFen);
    const verifiedMoves: GameMoveRecord[] = [];

    for (let i = 0; i < rawMoves.length; i++) {
      const item = rawMoves[i] as Record<string, unknown> | null;
      if (!item || typeof item !== 'object') break;
      const from = item.from;
      const to = item.to;
      if (typeof from !== 'string' || typeof to !== 'string') break;

      const moveObjRaw =
        item.moveObj && typeof item.moveObj === 'object'
          ? (item.moveObj as Record<string, unknown>)
          : null;
      const promoRaw = item.promotion ?? moveObjRaw?.promotion;
      const promotion =
        promoRaw === 'q' || promoRaw === 'r' || promoRaw === 'b' || promoRaw === 'n'
          ? (promoRaw as PromotionPieceType)
          : undefined;

      const fenBefore = replay.fen();
      const executed = replay.move({
        from: from as Square,
        to: to as Square,
        promotion,
      });
      if (!executed) break;

      const fenAfter = replay.fen();
      const ply = i + 1;
      verifiedMoves.push({
        ply,
        moveNumber: Math.ceil(ply / 2),
        color: executed.color,
        san: executed.san,
        uci: `${executed.from}${executed.to}${executed.promotion ?? ''}`,
        from: executed.from,
        to: executed.to,
        captured: executed.captured,
        promotion: executed.promotion,
        flags: executed.flags,
        fenBefore,
        fenAfter,
        moveObj: executed,
      });
    }

    // Only restore if we actually have moves or a custom starting position
    if (verifiedMoves.length === 0 && startFen === DEFAULT_START_FEN) {
      return null;
    }

    const mode: GameMode = isValidMode(parsed.mode) ? parsed.mode : 'pvb';
    const playerSideChoice: PlayerSideChoice = isValidPlayerSideChoice(
      parsed.playerSideChoice
    )
      ? parsed.playerSideChoice
      : 'w';
    const humanColor: PieceColor = isValidColor(parsed.humanColor)
      ? parsed.humanColor
      : 'w';

    const pvbBot = sanitizeBotConfig(parsed.pvbBot, {
      rating: 1500,
      personality: 'balanced',
    });
    const whiteBot = sanitizeBotConfig(parsed.whiteBot, {
      rating: 1500,
      personality: 'aggressive',
    });
    const blackBot = sanitizeBotConfig(parsed.blackBot, {
      rating: 3650,
      personality: 'balanced',
    });
    const clashSpeed: ClashSpeed = isValidClashSpeed(parsed.clashSpeed)
      ? parsed.clashSpeed
      : '1x';

    const viewPly =
      typeof parsed.viewPly === 'number' && Number.isFinite(parsed.viewPly)
        ? Math.max(0, Math.min(verifiedMoves.length, Math.round(parsed.viewPly)))
        : verifiedMoves.length;

    const flipped = typeof parsed.flipped === 'boolean' ? parsed.flipped : false;
    const resignedBy: PieceColor | null = isValidColor(parsed.resignedBy)
      ? parsed.resignedBy
      : null;

    const reviewSummary = isValidReviewSummary(
      parsed.reviewSummary,
      verifiedMoves.length
    )
      ? parsed.reviewSummary
      : null;

    const rawPlayers =
      parsed.players && typeof parsed.players === 'object'
        ? (parsed.players as Record<string, unknown>)
        : {};
    const players = {
      white: typeof rawPlayers.white === 'string' ? rawPlayers.white : 'White',
      black: typeof rawPlayers.black === 'string' ? rawPlayers.black : 'Black',
    };

    const rawTc = parsed.timeControl;
    const timeControl: TimeControlKey =
      rawTc === '1m' ||
      rawTc === '3m' ||
      rawTc === '3m2s' ||
      rawTc === '5m' ||
      rawTc === '5m3s' ||
      rawTc === '10m' ||
      rawTc === '15m10s'
        ? rawTc
        : 'none';
    const whiteTimeMs =
      typeof parsed.whiteTimeMs === 'number' && Number.isFinite(parsed.whiteTimeMs)
        ? Math.max(0, parsed.whiteTimeMs)
        : null;
    const blackTimeMs =
      typeof parsed.blackTimeMs === 'number' && Number.isFinite(parsed.blackTimeMs)
        ? Math.max(0, parsed.blackTimeMs)
        : null;
    const timeOutLoser: PieceColor | null = isValidColor(parsed.timeOutLoser)
      ? parsed.timeOutLoser
      : null;

    return {
      version: 1,
      savedAt:
        typeof parsed.savedAt === 'number' && Number.isFinite(parsed.savedAt)
          ? parsed.savedAt
          : Date.now(),
      mode,
      playerSideChoice,
      humanColor,
      pvbBot,
      whiteBot,
      blackBot,
      clashSpeed,
      startFen,
      moves: verifiedMoves,
      pgn: typeof parsed.pgn === 'string' ? parsed.pgn : '',
      players,
      viewPly,
      flipped,
      resignedBy,
      timeControl,
      whiteTimeMs,
      blackTimeMs,
      timeOutLoser,
      reviewSummary,
    };
  } catch {
    return null;
  }
}

export function saveLastGame(snapshot: SavedLastGame): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(LAST_GAME_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Fallback if storage quota is tight: retry without per-ply commentary bloat if needed
    try {
      const compact: SavedLastGame = {
        ...snapshot,
        reviewSummary: null,
      };
      window.localStorage.setItem(LAST_GAME_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage access/quota errors
    }
  }
}
