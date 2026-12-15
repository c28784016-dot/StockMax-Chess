import type { Move, PieceColor, Square } from 'chess.js';

export type GameMode = 'pvb' | 'bvb' | 'analysis' | 'puzzle' | 'endgame';

export type PlayerSideChoice = 'w' | 'b' | 'random';

export type BotPersonality = 'balanced' | 'aggressive' | 'solid';

export type ClashSpeed = '0.5x' | '1x' | '2x' | 'instant';

export type SoundPackKey = 'wood' | 'modern';

export const SOUND_PACK_OPTIONS: Array<{
  key: SoundPackKey;
  label: string;
  sublabel: string;
}> = [
  { key: 'wood', label: 'Classic Wood', sublabel: 'Staunton acoustic' },
  { key: 'modern', label: 'Modern Digital', sublabel: 'Crisp snap & synth' },
];

export type BoardThemeKey = 'green' | 'wood' | 'blue';

export type PieceStyleKey = 'classic' | 'neo' | 'alpha' | 'clean2d' | 'raised3d' | 'illustrated2d' | 'marble3d';

export const PIECE_STYLE_OPTIONS: Array<{
  key: PieceStyleKey;
  label: string;
}> = [
  { key: 'classic', label: 'Classic' },
  { key: 'neo', label: 'Neo' },
  { key: 'alpha', label: 'Alpha' },
  { key: 'clean2d', label: 'Clean 2D' },
  { key: 'raised3d', label: 'Raised 3D' },
  { key: 'illustrated2d', label: 'Illustrated 2D' },
  { key: 'marble3d', label: 'Marble 3D' },
];

export type TimeControlKey =
  | 'none'
  | '1m'
  | '3m'
  | '3m2s'
  | '5m'
  | '5m3s'
  | '10m'
  | '15m10s';

export interface TimeControlConfig {
  key: TimeControlKey;
  label: string;
  sublabel: string;
  category: 'Untimed' | 'Bullet' | 'Blitz' | 'Rapid';
  baseMinutes: number;
  incrementSeconds: number;
}

export const TIME_CONTROL_PRESETS: TimeControlConfig[] = [
  { key: 'none', label: 'Untimed', sublabel: 'No clock', category: 'Untimed', baseMinutes: 0, incrementSeconds: 0 },
  { key: '1m', label: '1 min', sublabel: 'Bullet', category: 'Bullet', baseMinutes: 1, incrementSeconds: 0 },
  { key: '3m', label: '3 min', sublabel: 'Blitz', category: 'Blitz', baseMinutes: 3, incrementSeconds: 0 },
  { key: '3m2s', label: '3 | 2', sublabel: 'Blitz +2s', category: 'Blitz', baseMinutes: 3, incrementSeconds: 2 },
  { key: '5m', label: '5 min', sublabel: 'Blitz', category: 'Blitz', baseMinutes: 5, incrementSeconds: 0 },
  { key: '5m3s', label: '5 | 3', sublabel: 'Blitz +3s', category: 'Blitz', baseMinutes: 5, incrementSeconds: 3 },
  { key: '10m', label: '10 min', sublabel: 'Rapid', category: 'Rapid', baseMinutes: 10, incrementSeconds: 0 },
  { key: '15m10s', label: '15 | 10', sublabel: 'Rapid +10s', category: 'Rapid', baseMinutes: 15, incrementSeconds: 10 },
];

export interface BoardTheme {
  key: BoardThemeKey;
  label: string;
  light: string;
  dark: string;
  highlightLight: string;
  highlightDark: string;
  coordLight: string;
  coordDark: string;
}

export const BOARD_THEMES: Record<BoardThemeKey, BoardTheme> = {
  green: {
    key: 'green',
    label: 'Tournament Green',
    light: '#eeeed2',
    dark: '#769656',
    highlightLight: '#f6f669',
    highlightDark: '#baca2b',
    coordLight: '#769656',
    coordDark: '#eeeed2',
  },
  wood: {
    key: 'wood',
    label: 'Lichess Wood',
    light: '#f0d9b5',
    dark: '#b58863',
    highlightLight: '#cdd26a',
    highlightDark: '#aaa23a',
    coordLight: '#b58863',
    coordDark: '#f0d9b5',
  },
  blue: {
    key: 'blue',
    label: 'Midnight Blue',
    light: '#eae9d2',
    dark: '#4b7399',
    highlightLight: '#9be0ff',
    highlightDark: '#3f95bf',
    coordLight: '#4b7399',
    coordDark: '#eae9d2',
  },
};

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'good'
  | 'mistake'
  | 'blunder';

export interface ClassificationMeta {
  key: MoveClassification;
  symbol: string;
  label: string;
  color: string;
  bgClass: string;
  textClass: string;
}

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    key: 'brilliant',
    symbol: '!!',
    label: 'Brilliant',
    color: '#00d4ff',
    bgClass: 'bg-[#00d4ff] text-[#0c1418]',
    textClass: 'text-[#00d4ff]',
  },
  great: {
    key: 'great',
    symbol: '!',
    label: 'Great',
    color: '#3b82f6',
    bgClass: 'bg-[#3b82f6] text-white',
    textClass: 'text-[#3b82f6]',
  },
  best: {
    key: 'best',
    symbol: '★',
    label: 'Best',
    color: '#22c55e',
    bgClass: 'bg-[#22c55e] text-[#071a0e]',
    textClass: 'text-[#22c55e]',
  },
  good: {
    key: 'good',
    symbol: '✓',
    label: 'Good',
    color: '#84cc16',
    bgClass: 'bg-[#84cc16] text-[#111c04]',
    textClass: 'text-[#84cc16]',
  },
  mistake: {
    key: 'mistake',
    symbol: '?',
    label: 'Mistake',
    color: '#f59e0b',
    bgClass: 'bg-[#f59e0b] text-[#1c1102]',
    textClass: 'text-[#f59e0b]',
  },
  blunder: {
    key: 'blunder',
    symbol: '??',
    label: 'Blunder',
    color: '#ef4444',
    bgClass: 'bg-[#ef4444] text-white',
    textClass: 'text-[#ef4444]',
  },
};

export interface BotConfig {
  rating: number;
  personality: BotPersonality;
}

export interface EngineMoveCandidate {
  uci: string;
  from: Square;
  to: Square;
  promotion?: 'q' | 'r' | 'b' | 'n';
  scoreCp: number; // White perspective centipawns
  mate: number | null; // White perspective mate in N (positive = White mates)
  pv: string[];
}

export interface EngineEvaluation {
  scoreCp: number; // White perspective centipawns
  mate: number | null; // White perspective mate in N
  bestMoveUci: string | null;
  bestFrom: Square | null;
  bestTo: Square | null;
  bestSan?: string;
  depth: number;
  topMoves: EngineMoveCandidate[];
}

export interface GameMoveRecord {
  ply: number; // 1-based ply
  moveNumber: number; // 1-based full move number
  color: PieceColor;
  san: string;
  uci: string;
  from: Square;
  to: Square;
  captured?: string;
  promotion?: string;
  flags: string;
  fenBefore: string;
  fenAfter: string;
  moveObj: Move;
}

export interface AnalyzedMove {
  ply: number;
  color: PieceColor;
  san: string;
  uci: string;
  from: Square;
  to: Square;
  evalBeforeCp: number; // White perspective
  evalBeforeMate: number | null;
  evalAfterCp: number; // White perspective
  evalAfterMate: number | null;
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  bestFrom: Square | null;
  bestTo: Square | null;
  cpLoss: number;
  classification: MoveClassification;
  commentary: string;
}

export interface SideBreakdown {
  brilliant: number;
  great: number;
  best: number;
  good: number;
  mistake: number;
  blunder: number;
  accuracy: number;
  estimatedRating: number;
  avgCpLoss: number;
}

export interface GameReviewSummary {
  white: SideBreakdown;
  black: SideBreakdown;
  moves: AnalyzedMove[];
  totalPlies: number;
}

export interface BestArrow {
  from: Square;
  to: Square;
  variant: 'hint' | 'analysis' | 'best-correction';
}

export type PuzzleDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface TacticalPuzzle {
  id: string;
  title: string;
  difficulty: PuzzleDifficulty;
  rating: number;
  theme: string;
  fen: string;
  solutionUci: string[]; // Alternating player move, forced reply, player move, ...
  prompt: string;
  explanation: string;
}

export interface PuzzleStats {
  solvedIds: string[];
  currentStreak: number;
  bestStreak: number;
  dailyCompletedDates: string[]; // YYYY-MM-DD local dates
}

export type EndgameGoal = 'win' | 'draw';

export interface EndgameDrill {
  id: string;
  title: string;
  category: 'Checkmate' | 'Pawn Endgame' | 'Rook Endgame' | 'Minor Piece';
  difficulty: PuzzleDifficulty;
  goal: EndgameGoal;
  fen: string;
  botElo: number;
  subtitle: string;
  keyTip: string;
}

export interface EndgameProgress {
  completedIds: string[];
  attemptsById: Record<string, number>;
}

