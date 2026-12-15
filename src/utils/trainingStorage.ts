import type { EndgameProgress, PuzzleStats } from '../types/chessApp';

const PUZZLE_STATS_KEY = 'stockmax_puzzle_stats';
const ENDGAME_PROGRESS_KEY = 'stockmax_endgame_progress';

const DEFAULT_PUZZLE_STATS: PuzzleStats = {
  solvedIds: [],
  currentStreak: 0,
  bestStreak: 0,
  dailyCompletedDates: [],
};

const DEFAULT_ENDGAME_PROGRESS: EndgameProgress = {
  completedIds: [],
  attemptsById: {},
};

export function loadPuzzleStats(): PuzzleStats {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_PUZZLE_STATS;
    const raw = window.localStorage.getItem(PUZZLE_STATS_KEY);
    if (!raw) return DEFAULT_PUZZLE_STATS;
    const parsed = JSON.parse(raw) as Partial<PuzzleStats>;
    return {
      solvedIds: Array.isArray(parsed.solvedIds)
        ? parsed.solvedIds.filter((x): x is string => typeof x === 'string')
        : [],
      currentStreak:
        typeof parsed.currentStreak === 'number' && Number.isFinite(parsed.currentStreak)
          ? Math.max(0, Math.round(parsed.currentStreak))
          : 0,
      bestStreak:
        typeof parsed.bestStreak === 'number' && Number.isFinite(parsed.bestStreak)
          ? Math.max(0, Math.round(parsed.bestStreak))
          : 0,
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return DEFAULT_PUZZLE_STATS;
  }
}

export function savePuzzleStats(stats: PuzzleStats): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PUZZLE_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function loadEndgameProgress(): EndgameProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_ENDGAME_PROGRESS;
    const raw = window.localStorage.getItem(ENDGAME_PROGRESS_KEY);
    if (!raw) return DEFAULT_ENDGAME_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<EndgameProgress>;
    return {
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((x): x is string => typeof x === 'string')
        : [],
      attemptsById:
        parsed.attemptsById && typeof parsed.attemptsById === 'object'
          ? (parsed.attemptsById as Record<string, number>)
          : {},
    };
  } catch {
    return DEFAULT_ENDGAME_PROGRESS;
  }
}

export function saveEndgameProgress(progress: EndgameProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(ENDGAME_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}
