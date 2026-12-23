import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Chess,
  type PieceColor,
  type PieceType,
  type PromotionPieceType,
  type Square,
} from 'chess.js';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  Crown,
  Eye,
  Flame,
  FlipVertical2,
  Flag,
  GitBranch,
  GraduationCap,
  Lightbulb,
  Loader2,
  Menu,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  Settings2,
  Share2,
  Sparkles,
  Swords,
  Undo2,
  Compass,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  BOARD_THEMES,
  CLASSIFICATION_META,
  TIME_CONTROL_PRESETS,
  type AnalyzedMove,
  type BestArrow,
  type BoardThemeKey,
  type BotConfig,
  type ClashSpeed,
  type EndgameDrill,
  type EndgameProgress,
  type EngineEvaluation,
  type GameMode,
  type GameMoveRecord,
  type GameReviewSummary,
  type MoveClassification,
  type PieceStyleKey,
  type PlayerSideChoice,
  type PuzzleStats,
  type SoundPackKey,
  type TacticalPuzzle,
  type TimeControlKey,
} from './types/chessApp';
import {
  stockfishService,
  type EngineBackendStatus,
} from './engine/stockfishService';
import {
  classifySingleMove,
  formatEvalDisplay,
  runFullGameReview,
} from './engine/reviewEngine';
import { soundFX } from './utils/sound';
import {
  getRemainingProMinutes,
  isProUnlocked,
  setProUnlockedFor60Minutes,
} from './utils/proUnlock';
import {
  loadSavedLastGame,
  saveLastGame,
  type SavedLastGame,
} from './utils/gameStorage';
import {
  loadEndgameProgress,
  loadPuzzleStats,
  saveEndgameProgress,
  savePuzzleStats,
} from './utils/trainingStorage';
import { CURATED_PUZZLES, getDailyPuzzle } from './data/puzzles';
import { ENDGAME_DRILLS } from './data/endgames';
import { identifyOpening } from './utils/openings';
import { ChessBoard } from './components/ChessBoard';
import { PieceStyleProvider } from './components/ChessPieces';
import { EvalBar } from './components/EvalBar';
import { MoveStrip } from './components/MoveStrip';
import { PlayerBar } from './components/PlayerBar';
import { GameSetupModal } from './components/GameSetupModal';
import { ImportModal } from './components/ImportModal';
import {
  GameReviewModal,
  type ReviewCategorySelection,
} from './components/GameReviewModal';
import { DeepAnalysisUnlockCard } from './components/DeepAnalysisUnlockCard';
import { OfflineIndicator } from './components/PWAInstallButton';
import { Toast } from './components/Toast';
import { AdVerificationModal } from './components/AdVerificationModal';
import { SimulatedVideoAdModal } from './components/SimulatedVideoAdModal';
import { MenuDrawer } from './components/MenuDrawer';
import { PlayFromHereModal } from './components/PlayFromHereModal';
import { TrainingModal } from './components/TrainingModal';
import {
  ADS_CONFIG,
  recordAnalysisAndCheckAdTrigger,
  triggerHilltopVideoAd,
} from './config/adsConfig';

export const HILLTOP_DIRECT_AD_URL = ADS_CONFIG.HILLTOP_DIRECT_AD_URL;

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const CLASH_DELAY_MS: Record<ClashSpeed, number> = {
  '0.5x': 1350,
  '1x': 650,
  '2x': 260,
  instant: 25,
};

function formatUciMoveToSan(
  fen: string,
  from: Square,
  to: Square
): { san: string; isLegal: boolean; promotion?: PromotionPieceType } {
  try {
    const c = new Chess(fen);
    const legal = c.moves({ verbose: true }).filter((m) => m.from === from && m.to === to);
    if (legal.length === 0) {
      return { san: `${from}→${to}`, isLegal: false };
    }
    const promo = legal.some((m) => m.promotion) ? ('q' as PromotionPieceType) : undefined;
    const res = c.move({ from, to, promotion: promo });
    return {
      san: res ? res.san : `${from}→${to}`,
      isLegal: Boolean(res),
      promotion: promo,
    };
  } catch {
    return { san: `${from}→${to}`, isLegal: false };
  }
}

function formatPvToSan(fen: string, pvMoves: string[] | undefined, maxMoves = 4): string {
  if (!pvMoves || pvMoves.length === 0) return '';
  try {
    const c = new Chess(fen);
    const sans: string[] = [];
    for (const uci of pvMoves.slice(0, maxMoves)) {
      if (uci.length < 4) break;
      const from = uci.slice(0, 2) as Square;
      const to = uci.slice(2, 4) as Square;
      const promotion = (uci[4] as PromotionPieceType | undefined) ?? undefined;
      const res = c.move({ from, to, promotion });
      if (!res) break;
      sans.push(res.san);
    }
    return sans.join(' · ');
  } catch {
    return '';
  }
}

function getTacticalHintExplanation(
  fen: string,
  from: Square,
  to: Square,
  scoreCp: number,
  mate: number | null,
  depth: number,
  opponentRating?: number
): string {
  try {
    const c = new Chess(fen);
    const turn = c.turn();
    const legalMoves = c.moves({ verbose: true });
    const matching = legalMoves.find((m) => m.from === from && m.to === to);
    if (!matching) return `Engine depth ${depth} tactical recommendation.`;

    const isWhite = turn === 'w';
    const isPlayerAhead = (isWhite && scoreCp > 120) || (!isWhite && scoreCp < -120);
    const isOpponentStrong = (opponentRating ?? 0) >= 3000;

    if (mate !== null) {
      if ((isWhite && mate > 0) || (!isWhite && mate < 0)) {
        return `Forced checkmate sequence in ${Math.abs(mate)} move${Math.abs(mate) === 1 ? '' : 's'}! Decisive tactical finish.`;
      } else {
        return `Best calculated defense to delay opponent checkmate threat.`;
      }
    }

    if (matching.san.includes('#')) {
      return `Delivers checkmate! Wins the match immediately.`;
    }

    if (matching.captured) {
      const capturedName =
        matching.captured === 'q'
          ? 'Queen'
          : matching.captured === 'r'
            ? 'Rook'
            : matching.captured === 'b'
              ? 'Bishop'
              : matching.captured === 'n'
                ? 'Knight'
                : 'pawn';
      if (matching.san.includes('+')) {
        return `Captures opponent's ${capturedName} with check! Disrupts king safety and wins material.`;
      }
      return `Captures opponent's ${capturedName}. Secures material balance and relieves tactical pressure.`;
    }

    if (matching.san.includes('+')) {
      return `Delivers check! Forces opponent response and seizes active initiative.`;
    }

    if (matching.flags.includes('k') || matching.flags.includes('q')) {
      return `Castles to safety, securing the king and activating the rook into the center.`;
    }

    if (Math.abs(scoreCp) <= 50) {
      return isOpponentStrong
        ? `High-precision equalizing move. Defuses StockMax 3650 tactical threats while coordinating pieces.`
        : `Maintains dynamic balance with sound piece coordination.`;
    }

    if (isPlayerAhead) {
      return `Sharpest tactical continuation. Converts position into an advantage against engine defenses.`;
    }

    return `Deep engine resource (Depth ${depth}). Fortifies defenses against tactical breakthroughs.`;
  } catch {
    return `Deep Stockfish tactical recommendation (Depth ${depth}).`;
  }
}

const PIECE_MAT_VAL: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

function computeCapturedAndAdvantage(fen: string): {
  capturedByWhite: PieceType[];
  capturedByBlack: PieceType[];
  whiteAdv: number;
  blackAdv: number;
} {
  const startCounts: Record<PieceColor, Record<PieceType, number>> = {
    w: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
    b: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
  };
  const currentCounts: Record<PieceColor, Record<PieceType, number>> = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
  };

  const chess = new Chess(fen);
  const board = chess.board();
  let whiteMat = 0;
  let blackMat = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      currentCounts[sq.color][sq.type]++;
      if (sq.color === 'w') whiteMat += PIECE_MAT_VAL[sq.type];
      else blackMat += PIECE_MAT_VAL[sq.type];
    }
  }

  const order: PieceType[] = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite: PieceType[] = [];
  const capturedByBlack: PieceType[] = [];

  for (const pt of order) {
    const missingBlack = Math.max(0, startCounts.b[pt] - currentCounts.b[pt]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite.push(pt);

    const missingWhite = Math.max(0, startCounts.w[pt] - currentCounts.w[pt]);
    for (let i = 0; i < missingWhite; i++) capturedByBlack.push(pt);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdv: Math.max(0, whiteMat - blackMat),
    blackAdv: Math.max(0, blackMat - whiteMat),
  };
}

export function checkThreefoldRepetition(
  moves: GameMoveRecord[],
  startFen: string = START_FEN
): boolean {
  if (moves.length < 8) return false;
  // Under FIDE Article 9.2, position repetition consists of: board layout, turn, castling rights, and en-passant square.
  const getPosKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
  const counts = new Map<string, number>();

  const startKey = getPosKey(startFen);
  counts.set(startKey, 1);

  for (const m of moves) {
    const key = getPosKey(m.fenAfter);
    const count = (counts.get(key) || 0) + 1;
    if (count >= 3) return true;
    counts.set(key, count);
  }
  return false;
}

function getGameOverDetails(
  fen: string,
  resignedBy: PieceColor | null = null,
  moves: GameMoveRecord[] = [],
  startFen: string = START_FEN,
  timeOutLoser: PieceColor | null = null
): {
  isOver: boolean;
  title: string;
  subtitle: string;
} | null {
  if (resignedBy) {
    const winner = resignedBy === 'w' ? 'Black' : 'White';
    const loser = resignedBy === 'w' ? 'White' : 'Black';
    return {
      isOver: true,
      title: `${winner} Wins by Resignation`,
      subtitle: `${loser} resigned the match.`,
    };
  }

  if (timeOutLoser) {
    const winner = timeOutLoser === 'w' ? 'Black' : 'White';
    const loser = timeOutLoser === 'w' ? 'White' : 'Black';
    const chess = new Chess(fen);
    if (chess.insufficient_material()) {
      return {
        isOver: true,
        title: 'Draw · Insufficient Material',
        subtitle: `${loser} ran out of time, but ${winner} has insufficient material to checkmate.`,
      };
    }
    return {
      isOver: true,
      title: `${winner} Wins on Time`,
      subtitle: `${loser} ran out of time on the clock.`,
    };
  }

  if (checkThreefoldRepetition(moves, startFen)) {
    return {
      isOver: true,
      title: 'Draw by Threefold Repetition',
      subtitle: 'The same board position occurred three times.',
    };
  }

  const chess = new Chess(fen);
  if (chess.in_checkmate()) {
    const winner = chess.turn() === 'w' ? 'Black' : 'White';
    return {
      isOver: true,
      title: `${winner} Wins by Checkmate`,
      subtitle: 'King has no legal escape squares.',
    };
  }
  if (chess.in_stalemate()) {
    return {
      isOver: true,
      title: 'Draw by Stalemate',
      subtitle: 'Side to move has no legal moves and is not in check.',
    };
  }
  if (chess.insufficient_material()) {
    return {
      isOver: true,
      title: 'Draw · Insufficient Material',
      subtitle: 'Neither side can force checkmate.',
    };
  }
  if (chess.in_draw()) {
    return {
      isOver: true,
      title: 'Draw by 50-Move Rule',
      subtitle: '50 moves played without pawn advance or capture.',
    };
  }
  if (chess.game_over()) {
    return {
      isOver: true,
      title: 'Game Over',
      subtitle: 'Match concluded.',
    };
  }
  return null;
}

function formatPersonalityTag(p: BotConfig['personality']): string {
  if (p === 'aggressive') return 'Tal';
  if (p === 'solid') return 'Karpov';
  return 'Balanced';
}

function getInitialTimeForPreset(tc: TimeControlKey): number | null {
  const preset = TIME_CONTROL_PRESETS.find((p) => p.key === tc);
  if (!preset || preset.baseMinutes === 0) return null;
  return preset.baseMinutes * 60 * 1000;
}

interface StudyBranch {
  anchorPly: number;
  moves: GameMoveRecord[];
  viewOffset: number;
}

export default function App() {
  // Restore last saved game once on initial mount
  const [initialSavedGame] = useState<SavedLastGame | null>(() => loadSavedLastGame());

  // Game mode & configuration
  const [mode, setMode] = useState<GameMode>(() => initialSavedGame?.mode ?? 'pvb');
  const [playerSideChoice, setPlayerSideChoice] = useState<PlayerSideChoice>(
    () => initialSavedGame?.playerSideChoice ?? 'w'
  );
  const [humanColor, setHumanColor] = useState<PieceColor>(
    () => initialSavedGame?.humanColor ?? 'w'
  );
  const [pvbBot, setPvbBot] = useState<BotConfig>(
    () =>
      initialSavedGame?.pvbBot ?? {
        rating: 1500,
        personality: 'balanced',
      }
  );
  const [whiteBot, setWhiteBot] = useState<BotConfig>(
    () =>
      initialSavedGame?.whiteBot ?? {
        rating: 1500,
        personality: 'aggressive',
      }
  );
  const [blackBot, setBlackBot] = useState<BotConfig>(
    () =>
      initialSavedGame?.blackBot ?? {
        rating: 3650,
        personality: 'balanced',
      }
  );

  // Clash controls (pause restored BvB matches cleanly so user can inspect, share, or resume)
  const [clashSpeed, setClashSpeed] = useState<ClashSpeed>(
    () => initialSavedGame?.clashSpeed ?? '1x'
  );
  const [clashPaused, setClashPaused] = useState<boolean>(() =>
    Boolean(initialSavedGame && initialSavedGame.mode === 'bvb' && initialSavedGame.moves.length > 0)
  );

  // Core game state
  const [startFen, setStartFen] = useState<string>(
    () => initialSavedGame?.startFen ?? START_FEN
  );
  const [moves, setMoves] = useState<GameMoveRecord[]>(
    () => initialSavedGame?.moves ?? []
  );
  const [viewPly, setViewPly] = useState<number>(
    () => initialSavedGame?.viewPly ?? 0
  );
  const [flipped, setFlipped] = useState<boolean>(
    () => initialSavedGame?.flipped ?? false
  );

  // UI & Theme state
  const [themeKey, setThemeKey] = useState<BoardThemeKey>('green');
  const [pieceStyle, setPieceStyle] = useState<PieceStyleKey>(() => {
    try {
      const saved = window.localStorage.getItem('stockmax_piece_style');
      if (
        saved === 'classic' ||
        saved === 'neo' ||
        saved === 'alpha' ||
        saved === 'raised3d' ||
        saved === 'modern3d' ||
        saved === 'illustrated2d'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'modern3d';
  });
  const [muted, setMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('stockmax_sound_volume');
      if (saved !== null) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          soundFX.setVolume(parsed);
          return parsed;
        }
      }
    } catch {}
    soundFX.setVolume(0.8);
    return 0.8;
  });
  const [soundPack, setSoundPack] = useState<SoundPackKey>(() => {
    try {
      const saved = window.localStorage.getItem('stockmax_sound_pack');
      if (saved === 'wood' || saved === 'modern') {
        soundFX.setSoundPack(saved);
        return saved;
      }
    } catch {}
    soundFX.setSoundPack('wood');
    return 'wood';
  });
  const [showAnalysisArrow, setShowAnalysisArrow] = useState<boolean>(false);
  const [hideInspectArrow, setHideInspectArrow] = useState<boolean>(false);
  const [studyBranch, setStudyBranch] = useState<StudyBranch | null>(null);
  const [reviewCategoryFilter, setReviewCategoryFilter] =
    useState<ReviewCategorySelection | null>(null);
  const [hintArrow, setHintArrow] = useState<BestArrow | null>(null);
  const [hintLoading, setHintLoading] = useState<boolean>(false);
  const [hintDepth, setHintDepth] = useState<number>(0);
  const [hintDetails, setHintDetails] = useState<{
    from: Square;
    to: Square;
    uci: string;
    san: string;
    depth: number;
    scoreCp: number;
    mate: number | null;
    pvSan: string;
    fen: string;
  } | null>(null);
  const hintAbortControllerRef = useRef<AbortController | null>(null);

  const clearHintState = useCallback(() => {
    hintAbortControllerRef.current?.abort();
    setHintArrow(null);
    setHintLoading(false);
    setHintDepth(0);
    setHintDetails(null);
  }, []);
  const [bestMoveArrow, setBestMoveArrow] = useState<{
    from: Square;
    to: Square;
    fen: string;
    pvMoves?: string[];
    scoreCp?: number;
    mate?: number | null;
    depth?: number;
  } | null>(null);
  const [quickAnalysesByFen, setQuickAnalysesByFen] = useState<Record<string, AnalyzedMove>>({});
  const [inspectedArrowOpen, setInspectedArrowOpen] = useState<boolean>(false);
  const [inspectedArrowPulse, setInspectedArrowPulse] = useState<number>(0);
  const [botThinking, setBotThinking] = useState<boolean>(false);
  const [setupOpen, setSetupOpen] = useState<boolean>(false);
  const [playFromHereOpen, setPlayFromHereOpen] = useState<boolean>(false);
  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [reviewOpen, setReviewOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [trainingModal, setTrainingModal] = useState<{
    open: boolean;
    tab: 'puzzles' | 'endgames';
  }>({ open: false, tab: 'puzzles' });
  const [puzzleStats, setPuzzleStats] = useState<PuzzleStats>(() => loadPuzzleStats());
  const [endgameProgress, setEndgameProgress] = useState<EndgameProgress>(() =>
    loadEndgameProgress()
  );
  const [activePuzzle, setActivePuzzle] = useState<TacticalPuzzle | null>(null);
  const [isDailyPuzzle, setIsDailyPuzzle] = useState<boolean>(false);
  const [puzzleStep, setPuzzleStep] = useState<number>(0);
  const [puzzleStatus, setPuzzleStatus] = useState<
    'solving' | 'checking' | 'wrong' | 'solved' | 'shown'
  >('solving');
  const [puzzleFeedback, setPuzzleFeedback] = useState<string>('');
  const [puzzleHadMistake, setPuzzleHadMistake] = useState<boolean>(false);
  const puzzleReplyTimerRef = useRef<number | null>(null);
  const puzzleRevertTimerRef = useRef<number | null>(null);

  const [activeEndgame, setActiveEndgame] = useState<EndgameDrill | null>(null);
  const [endgameFeedback, setEndgameFeedback] = useState<{
    tone: 'good' | 'warn' | 'bad' | 'done';
    text: string;
  } | null>(null);

  const [gameOverBannerDismissed, setGameOverBannerDismissed] = useState<boolean>(false);
  const [resignedBy, setResignedBy] = useState<PieceColor | null>(
    () => initialSavedGame?.resignedBy ?? null
  );

  // Optional Game Clock / Time Control State
  const [timeControl, setTimeControl] = useState<TimeControlKey>(() => {
    if (initialSavedGame?.timeControl) return initialSavedGame.timeControl;
    try {
      const saved = window.localStorage.getItem('stockmax_time_control');
      if (
        saved === 'none' ||
        saved === '1m' ||
        saved === '3m' ||
        saved === '3m2s' ||
        saved === '5m' ||
        saved === '5m3s' ||
        saved === '10m' ||
        saved === '15m10s'
      ) {
        return saved as TimeControlKey;
      }
    } catch {
      // Ignore
    }
    return 'none';
  });

  const [timeOutLoser, setTimeOutLoser] = useState<PieceColor | null>(() =>
    initialSavedGame?.timeOutLoser ?? null
  );

  const [whiteTimeMs, setWhiteTimeMs] = useState<number | null>(() => {
    if (initialSavedGame && initialSavedGame.whiteTimeMs !== undefined) {
      return initialSavedGame.whiteTimeMs;
    }
    return getInitialTimeForPreset(timeControl);
  });

  const [blackTimeMs, setBlackTimeMs] = useState<number | null>(() => {
    if (initialSavedGame && initialSavedGame.blackTimeMs !== undefined) {
      return initialSavedGame.blackTimeMs;
    }
    return getInitialTimeForPreset(timeControl);
  });
  const [evalBarOverride, setEvalBarOverride] = useState<boolean | null>(null);
  const [showLiveBadges, setShowLiveBadges] = useState<boolean>(false);
  const [engineStatus, setEngineStatus] = useState<EngineBackendStatus>(() =>
    stockfishService.getStatus()
  );

  // Live evaluation & classifications
  const [liveEval, setLiveEval] = useState<EngineEvaluation>({
    scoreCp: 15,
    mate: null,
    bestMoveUci: null,
    bestFrom: null,
    bestTo: null,
    depth: 0,
    topMoves: [],
  });
  const [liveClassifications, setLiveClassifications] = useState<
    Record<number, MoveClassification>
  >({});

  // Rewarded Ad Pro Unlock state (3650 Max Bot & Depth-22 Review for 60 min)
  const [isPro, setIsPro] = useState<boolean>(() => isProUnlocked());
  const [proRemainingMinutes, setProRemainingMinutes] = useState<number>(() =>
    getRemainingProMinutes()
  );
  const [adModalOpen, setAdModalOpen] = useState<boolean>(false);
  const [testAdModalState, setTestAdModalState] = useState<{
    open: boolean;
    count: number;
  }>({ open: false, count: 0 });
  const [toast, setToast] = useState<{ message: string; subtext?: string } | null>(null);

  const [reviewSummary, setReviewSummary] = useState<GameReviewSummary | null>(
    () => initialSavedGame?.reviewSummary ?? null
  );
  const [isReviewRunning, setIsReviewRunning] = useState<boolean>(false);
  const [reviewProgress, setReviewProgress] = useState<{
    completed: number;
    total: number;
  }>({ completed: 0, total: 0 });
  const reviewAbortRef = useRef<AbortController | null>(null);

  // Sync Pro expiration periodically
  useEffect(() => {
    const checkProStatus = () => {
      const active = isProUnlocked();
      setIsPro(active);
      setProRemainingMinutes(getRemainingProMinutes());
    };
    checkProStatus();
    const interval = window.setInterval(checkProStatus, 20000);
    return () => window.clearInterval(interval);
  }, []);

  // Auto-dismiss toast notification after 6 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleTriggerAdUnlock = useCallback(() => {
    setAdModalOpen(true);
  }, []);

  const handleAdVerificationSuccess = useCallback(() => {
    setProUnlockedFor60Minutes();
    setIsPro(true);
    setProRemainingMinutes(60);
    setAdModalOpen(false);
    setToast({
      message: 'Pro Features Unlocked for 1 Hour!',
      subtext: 'Full access to 3650 Max Bot and Unlimited Depth-22 Game Review.',
    });
    latestEvalByFenRef.current.clear();
  }, []);

  // Session ref to cancel stale async bot moves
  const sessionRef = useRef<number>(1);
  const latestEvalByFenRef = useRef<Map<string, EngineEvaluation>>(new Map());
  const currentFenRef = useRef<string>(START_FEN);
  const quickAnalysesRef = useRef<Record<string, AnalyzedMove>>({});
  quickAnalysesRef.current = quickAnalysesByFen;

  const theme = BOARD_THEMES[themeKey];

  // Derived FENs
  const latestFen = useMemo(
    () => (moves.length === 0 ? startFen : moves[moves.length - 1].fenAfter),
    [moves, startFen]
  );

  const currentFen = useMemo(() => {
    if (studyBranch) {
      if (studyBranch.viewOffset > 0 && studyBranch.moves[studyBranch.viewOffset - 1]) {
        return studyBranch.moves[studyBranch.viewOffset - 1].fenAfter;
      }
      if (studyBranch.anchorPly === 0 || moves.length === 0) return startFen;
      return moves[Math.min(studyBranch.anchorPly, moves.length) - 1].fenAfter;
    }
    if (viewPly === 0 || moves.length === 0) return startFen;
    const clamped = Math.min(viewPly, moves.length);
    return moves[clamped - 1].fenAfter;
  }, [moves, startFen, studyBranch, viewPly]);

  currentFenRef.current = currentFen;

  const currentChess = useMemo(() => new Chess(currentFen), [currentFen]);
  const latestChess = useMemo(() => new Chess(latestFen), [latestFen]);
  const currentTurn = currentChess.turn();
  const latestTurn = latestChess.turn();
  const isAtLiveTip = viewPly === moves.length && !studyBranch;

  const gameOverDetails = useMemo(
    () => getGameOverDetails(latestFen, resignedBy, moves, startFen, timeOutLoser),
    [latestFen, moves, resignedBy, startFen, timeOutLoser]
  );

  const isPuzzleSolvedOrShown =
    mode === 'puzzle' && (puzzleStatus === 'solved' || puzzleStatus === 'shown');
  const isUnsolvedPuzzle = mode === 'puzzle' && !isPuzzleSolvedOrShown;

  const canSandboxBranch =
    Boolean(studyBranch) ||
    (mode === 'analysis' && viewPly < moves.length) ||
    ((mode === 'pvb' ||
      mode === 'bvb' ||
      mode === 'endgame' ||
      isPuzzleSolvedOrShown) &&
      (Boolean(gameOverDetails?.isOver) ||
        !isAtLiveTip ||
        (mode === 'bvb' && clashPaused && moves.length > 0)));

  const isInspectOrAnalysisMode =
    !isUnsolvedPuzzle &&
    (mode === 'analysis' ||
      isPuzzleSolvedOrShown ||
      Boolean(studyBranch) ||
      Boolean(gameOverDetails?.isOver) ||
      !isAtLiveTip ||
      Boolean(reviewSummary));

  const effectiveShowAnalysisArrow =
    !isUnsolvedPuzzle &&
    (showAnalysisArrow || (isInspectOrAnalysisMode && !hideInspectArrow));

  const isReviewContext = Boolean(
    !isUnsolvedPuzzle &&
      (reviewSummary ||
        isReviewRunning ||
        reviewOpen ||
        mode === 'analysis' ||
        mode === 'endgame' ||
        studyBranch)
  );
  const effectiveShowEvalBar =
    evalBarOverride !== null ? evalBarOverride : isReviewContext;

  const handleToggleEvalBar = useCallback(() => {
    setEvalBarOverride(!effectiveShowEvalBar);
  }, [effectiveShowEvalBar]);

  const handleToggleLines = useCallback(() => {
    if (isInspectOrAnalysisMode && !showAnalysisArrow) {
      setHideInspectArrow((prev) => !prev);
    } else {
      setShowAnalysisArrow((v) => !v);
    }
  }, [isInspectOrAnalysisMode, showAnalysisArrow]);

  // Handle changing time control
  const handleSelectTimeControl = useCallback(
    (tc: TimeControlKey) => {
      setTimeControl(tc);
      try {
        window.localStorage.setItem('stockmax_time_control', tc);
      } catch {
        // Ignore
      }
      if (!gameOverDetails?.isOver) {
        const ms = getInitialTimeForPreset(tc);
        setWhiteTimeMs(ms);
        setBlackTimeMs(ms);
        setTimeOutLoser(null);
      }
    },
    [gameOverDetails?.isOver]
  );

  // Handle timeout (flagged on time)
  const handleTimeOut = useCallback((loser: PieceColor) => {
    setTimeOutLoser((current) => {
      if (current) return current;
      soundFX.playGameOver();
      setGameOverBannerDismissed(false);
      return loser;
    });
  }, []);

  // Countdown timer for active player (paused when browsing history, training, or studying variations)
  useEffect(() => {
    if (timeControl === 'none' || gameOverDetails?.isOver || timeOutLoser || studyBranch) return;
    if (
      !isAtLiveTip ||
      (mode === 'bvb' && clashPaused) ||
      mode === 'analysis' ||
      mode === 'puzzle' ||
      mode === 'endgame'
    ) {
      return;
    }

    let lastTick = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTick;
      lastTick = now;

      if (latestTurn === 'w') {
        setWhiteTimeMs((prev) => {
          if (prev === null) return null;
          const next = Math.max(0, prev - elapsed);
          if (next === 0 && prev > 0) {
            handleTimeOut('w');
          }
          return next;
        });
      } else {
        setBlackTimeMs((prev) => {
          if (prev === null) return null;
          const next = Math.max(0, prev - elapsed);
          if (next === 0 && prev > 0) {
            handleTimeOut('b');
          }
          return next;
        });
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    clashPaused,
    gameOverDetails?.isOver,
    handleTimeOut,
    isAtLiveTip,
    latestTurn,
    mode,
    studyBranch,
    timeControl,
    timeOutLoser,
  ]);

  const currentLastMove = useMemo(() => {
    if (studyBranch) {
      if (studyBranch.viewOffset > 0 && studyBranch.moves[studyBranch.viewOffset - 1]) {
        const m = studyBranch.moves[studyBranch.viewOffset - 1];
        return { from: m.from, to: m.to };
      }
      if (studyBranch.anchorPly === 0 || moves.length === 0) return null;
      const m = moves[Math.min(studyBranch.anchorPly, moves.length) - 1];
      return { from: m.from, to: m.to };
    }
    if (viewPly === 0 || moves.length === 0) return null;
    const m = moves[Math.min(viewPly, moves.length) - 1];
    return { from: m.from, to: m.to };
  }, [moves, studyBranch, viewPly]);

  // Active move path (supports both main game line and interactive study branch)
  const activePathMoves = useMemo(() => {
    if (studyBranch) {
      return [
        ...moves.slice(0, studyBranch.anchorPly),
        ...studyBranch.moves.slice(0, studyBranch.viewOffset),
      ];
    }
    return moves.slice(0, viewPly);
  }, [moves, studyBranch, viewPly]);

  const isCurrentPositionPlayable = useMemo(
    () => !currentChess.game_over() && !checkThreefoldRepetition(activePathMoves, startFen),
    [activePathMoves, currentChess, startFen]
  );

  const canShowPlayFromHere =
    !isUnsolvedPuzzle &&
    isCurrentPositionPlayable &&
    (mode === 'analysis' ||
      isPuzzleSolvedOrShown ||
      mode === 'endgame' ||
      Boolean(studyBranch) ||
      Boolean(gameOverDetails?.isOver) ||
      !isAtLiveTip ||
      (mode === 'bvb' && clashPaused && moves.length > 0));

  const playFromHereSummary = useMemo(() => {
    if (studyBranch) {
      const moveCount = activePathMoves.length;
      return `Study Branch · Move ${Math.max(1, Math.ceil(moveCount / 2))} (${moveCount} plies)`;
    }
    if (mode === 'analysis' && moves.length === 0) {
      return startFen !== START_FEN ? 'Imported Board Position (FEN)' : 'Starting Board Position';
    }
    const activePly = activePathMoves.length;
    if (activePly === 0) return 'Starting Position (Move 0)';
    const lastRec = activePathMoves[activePly - 1];
    return `After ${lastRec.moveNumber}.${lastRec.color === 'b' ? '..' : ''} ${lastRec.san} (Ply ${activePly})`;
  }, [activePathMoves, mode, moves.length, startFen, studyBranch]);

  // Real-time ECO opening detection (deepest matched variation, retained out of book)
  const currentOpening = useMemo(
    () => identifyOpening(activePathMoves, activePathMoves.length, startFen),
    [activePathMoves, startFen]
  );

  // Active move record that reached currentFen (works in both main game & Study Mode)
  const activeLastMoveRecord: GameMoveRecord | null = useMemo(() => {
    if (studyBranch) {
      if (studyBranch.viewOffset > 0 && studyBranch.moves[studyBranch.viewOffset - 1]) {
        return studyBranch.moves[studyBranch.viewOffset - 1];
      }
      if (studyBranch.anchorPly === 0 || moves.length === 0) return null;
      return moves[Math.min(studyBranch.anchorPly, moves.length) - 1] ?? null;
    }
    if (viewPly === 0 || moves.length === 0) return null;
    return moves[Math.min(viewPly, moves.length) - 1] ?? null;
  }, [moves, studyBranch, viewPly]);

  // Move classification for the currently viewed main-line move
  const currentMoveAnalysis = useMemo(() => {
    if (studyBranch || viewPly === 0) return null;
    return reviewSummary?.moves.find((m) => m.ply === viewPly) ?? null;
  }, [reviewSummary, studyBranch, viewPly]);

  const currentQuickAnalysis = useMemo(() => {
    if (!activeLastMoveRecord) return null;
    return quickAnalysesByFen[activeLastMoveRecord.fenAfter] ?? null;
  }, [activeLastMoveRecord, quickAnalysesByFen]);

  const effectiveMoveAnalysis = currentMoveAnalysis ?? currentQuickAnalysis;

  // Respect the Move Quality Badges toggle (showLiveBadges) on Back/history/study navigation:
  // only show badges automatically when Game Review is completed (currentMoveAnalysis),
  // when showLiveBadges is ON, or when the user explicitly taps the best-move arrow.
  const currentMoveBadge: MoveClassification | null = useMemo(() => {
    if (studyBranch) {
      if (studyBranch.viewOffset === 0 && viewPly === 0) return null;
      if (showLiveBadges || inspectedArrowOpen) {
        return effectiveMoveAnalysis?.classification ?? null;
      }
      return null;
    }
    if (viewPly === 0) return null;
    if (currentMoveAnalysis) return currentMoveAnalysis.classification;
    if (showLiveBadges || inspectedArrowOpen) {
      return currentQuickAnalysis?.classification ?? liveClassifications[viewPly] ?? null;
    }
    return null;
  }, [
    currentMoveAnalysis,
    currentQuickAnalysis,
    effectiveMoveAnalysis,
    inspectedArrowOpen,
    liveClassifications,
    showLiveBadges,
    studyBranch,
    viewPly,
  ]);

  // Captured pieces & material
  const { capturedByWhite, capturedByBlack, whiteAdv, blackAdv } = useMemo(
    () => computeCapturedAndAdvantage(currentFen),
    [currentFen]
  );

  const handleSelectPieceStyle = useCallback((style: PieceStyleKey) => {
    setPieceStyle(style);
    try {
      window.localStorage.setItem('stockmax_piece_style', style);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Match player names for PGN headers & persistence
  const matchPlayers = useMemo(() => {
    const white =
      mode === 'pvb'
        ? humanColor === 'w'
          ? 'You'
          : `StockMax ${pvbBot.rating}`
        : mode === 'bvb'
          ? `StockMax ${whiteBot.rating}`
          : 'White';
    const black =
      mode === 'pvb'
        ? humanColor === 'b'
          ? 'You'
          : `StockMax ${pvbBot.rating}`
        : mode === 'bvb'
          ? `StockMax ${blackBot.rating}`
          : 'Black';
    return { white, black };
  }, [blackBot.rating, humanColor, mode, pvbBot.rating, whiteBot.rating]);

  // PGN export string with full headers (White, Black, Result, Date)
  const currentPgn = useMemo(() => {
    if (moves.length === 0) return '';
    const c = new Chess(startFen === START_FEN ? undefined : startFen);
    for (const m of moves) {
      c.move({ from: m.from, to: m.to, promotion: m.moveObj.promotion });
    }

    let resultStr = '*';
    if (resignedBy) {
      resultStr = resignedBy === 'w' ? '0-1' : '1-0';
    } else if (timeOutLoser) {
      const hasInsufficient = c.insufficient_material();
      resultStr = hasInsufficient ? '1/2-1/2' : timeOutLoser === 'w' ? '0-1' : '1-0';
    } else if (c.in_checkmate()) {
      resultStr = c.turn() === 'w' ? '0-1' : '1-0';
    } else if (c.in_draw() || checkThreefoldRepetition(moves, startFen)) {
      resultStr = '1/2-1/2';
    }

    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

    c.header(
      'Event',
      mode === 'bvb' ? 'StockMax AI Clash' : 'StockMax Chess Match',
      'Site',
      'StockMax Chess',
      'Date',
      dateStr,
      'White',
      matchPlayers.white,
      'Black',
      matchPlayers.black,
      'Result',
      resultStr
    );

    if (timeControl !== 'none') {
      const tc = TIME_CONTROL_PRESETS.find((p) => p.key === timeControl);
      if (tc && tc.baseMinutes > 0) {
        c.header('TimeControl', `${tc.baseMinutes * 60}+${tc.incrementSeconds}`);
      }
    }

    if (timeOutLoser) {
      c.header('Termination', 'Time forfeit');
    } else if (checkThreefoldRepetition(moves, startFen)) {
      c.header('Termination', 'Normal - Draw by Threefold Repetition');
    }

    return c.pgn();
  }, [
    matchPlayers.black,
    matchPlayers.white,
    mode,
    moves,
    resignedBy,
    startFen,
    timeControl,
    timeOutLoser,
  ]);

  // Automatically save current and most recent game (moves, PGN, players, last review) to localStorage
  useEffect(() => {
    if (mode !== 'pvb' && mode !== 'bvb' && mode !== 'analysis') return;
    if (moves.length === 0 && startFen === START_FEN) return;
    saveLastGame({
      version: 1,
      savedAt: Date.now(),
      mode,
      playerSideChoice,
      humanColor,
      pvbBot,
      whiteBot,
      blackBot,
      clashSpeed,
      startFen,
      moves,
      pgn: currentPgn,
      players: matchPlayers,
      viewPly,
      flipped,
      resignedBy,
      timeControl,
      whiteTimeMs,
      blackTimeMs,
      timeOutLoser,
      reviewSummary,
    });
  }, [
    blackBot,
    blackTimeMs,
    clashSpeed,
    currentPgn,
    flipped,
    humanColor,
    matchPlayers,
    mode,
    moves,
    playerSideChoice,
    pvbBot,
    resignedBy,
    reviewSummary,
    startFen,
    timeControl,
    timeOutLoser,
    viewPly,
    whiteBot,
    whiteTimeMs,
  ]);

  // Quick Share / Copy PGN handler
  const handleSharePgn = useCallback(async () => {
    if (!currentPgn) return;

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentPgn);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = currentPgn;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    setToast({
      message: copied ? 'PGN Copied!' : 'PGN Ready to Share',
      subtext: copied
        ? 'Full game PGN with match headers copied to clipboard.'
        : 'Use the share sheet to save or send your game PGN.',
    });

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'StockMax Chess PGN',
          text: currentPgn,
        });
      } catch {
        // User cancelled share sheet or platform disallowed share after await
      }
    }
  }, [currentPgn]);

  // Active Best Move SVG Arrow (kept persistent across moves/study lines until new pv arrives or terminal/lines off)
  const activeBestArrow: BestArrow | null = useMemo(() => {
    if (currentChess.game_over()) return null;
    if (hintArrow) return hintArrow;

    if (
      !studyBranch &&
      currentMoveAnalysis &&
      (currentMoveAnalysis.classification === 'mistake' ||
        currentMoveAnalysis.classification === 'blunder') &&
      currentMoveAnalysis.bestFrom &&
      currentMoveAnalysis.bestTo
    ) {
      const isLegal = currentChess
        .moves({ verbose: true })
        .some(
          (m) =>
            m.from === currentMoveAnalysis.bestFrom &&
            m.to === currentMoveAnalysis.bestTo
        );
      if (isLegal) {
        return {
          from: currentMoveAnalysis.bestFrom,
          to: currentMoveAnalysis.bestTo,
          variant: 'best-correction',
        };
      }
    }

    if (effectiveShowAnalysisArrow) {
      // 1. Exact match from streaming/latest bestMoveArrow
      if (bestMoveArrow && bestMoveArrow.fen === currentFen) {
        return {
          from: bestMoveArrow.from,
          to: bestMoveArrow.to,
          variant: 'analysis',
        };
      }
      // 2. Synchronous lookup from eval cache
      const cachedForFen = latestEvalByFenRef.current.get(currentFen);
      if (cachedForFen?.bestFrom && cachedForFen?.bestTo) {
        return {
          from: cachedForFen.bestFrom,
          to: cachedForFen.bestTo,
          variant: 'analysis',
        };
      }
      // 3. Synchronous lookup from completed Game Review
      if (!studyBranch && reviewSummary) {
        const nextReviewed =
          viewPly === 0
            ? reviewSummary.moves[0]
            : reviewSummary.moves.find((m) => m.ply === viewPly + 1);
        if (nextReviewed?.bestFrom && nextReviewed?.bestTo) {
          return {
            from: nextReviewed.bestFrom,
            to: nextReviewed.bestTo,
            variant: 'analysis',
          };
        }
      }
      // 4. Keep showing previous valid arrow briefly while Stockfish computes the next pv move (never blank out)
      if (bestMoveArrow) {
        return {
          from: bestMoveArrow.from,
          to: bestMoveArrow.to,
          variant: 'analysis',
        };
      }
      if (liveEval.bestFrom && liveEval.bestTo) {
        return {
          from: liveEval.bestFrom,
          to: liveEval.bestTo,
          variant: 'analysis',
        };
      }
    }
    return null;
  }, [
    bestMoveArrow,
    currentChess,
    currentFen,
    currentMoveAnalysis,
    effectiveShowAnalysisArrow,
    hintArrow,
    liveEval.bestFrom,
    liveEval.bestTo,
    reviewSummary,
    studyBranch,
    viewPly,
  ]);

  // Pre-warm Stockfish Worker & subscribe to engine status on mount
  useEffect(() => {
    const unsub = stockfishService.subscribeStatus((st) => {
      setEngineStatus(st);
    });
    stockfishService.init().catch(() => {});
    return unsub;
  }, []);

  // Sound toggle sync
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  };

  const handleVolumeChange = useCallback(
    (newVol: number) => {
      const clamped = Math.max(0, Math.min(1, newVol));
      setVolume(clamped);
      soundFX.setVolume(clamped);
      if (clamped > 0 && muted) {
        setMuted(false);
        soundFX.setMuted(false);
      }
      try {
        window.localStorage.setItem('stockmax_sound_volume', clamped.toString());
      } catch {}
    },
    [muted]
  );

  const handleSoundPackChange = useCallback((newPack: SoundPackKey) => {
    setSoundPack(newPack);
    soundFX.setSoundPack(newPack);
    try {
      window.localStorage.setItem('stockmax_sound_pack', newPack);
    } catch {}
    soundFX.playMove();
  }, []);

  // Play appropriate sound for a move
  const playMoveAudio = useCallback(
    (moveObj: GameMoveRecord, fenAfter: string, forceGameOver = false) => {
      const afterChess = new Chess(fenAfter);
      if (afterChess.in_checkmate()) {
        soundFX.playCheckmate();
      } else if (afterChess.game_over() || forceGameOver) {
        soundFX.playGameOver();
      } else if (afterChess.in_check()) {
        soundFX.playCheck();
      } else if (moveObj.promotion) {
        soundFX.playPromote();
      } else if (moveObj.flags.includes('k') || moveObj.flags.includes('q')) {
        soundFX.playCastle();
      } else if (moveObj.captured || moveObj.flags.includes('e')) {
        soundFX.playCapture();
      } else {
        soundFX.playMove();
      }
    },
    []
  );

  // Commit a move onto the board
  const commitMove = useCallback(
    (
      from: Square,
      to: Square,
      promotion?: PromotionPieceType,
      preMoveEval?: EngineEvaluation | null
    ): boolean => {
      const baseMoves = mode === 'analysis' && viewPly < moves.length ? moves.slice(0, viewPly) : moves;
      const baseFen = baseMoves.length === 0 ? startFen : baseMoves[baseMoves.length - 1].fenAfter;
      const chess = new Chess(baseFen);

      const result = chess.move({ from, to, promotion });
      if (!result) return false;

      const fenAfter = chess.fen();
      const ply = baseMoves.length + 1;
      const moveNumber = Math.ceil(ply / 2);
      const uci = `${result.from}${result.to}${result.promotion ?? ''}`;

      const record: GameMoveRecord = {
        ply,
        moveNumber,
        color: result.color,
        san: result.san,
        uci,
        from: result.from,
        to: result.to,
        captured: result.captured,
        promotion: result.promotion,
        flags: result.flags,
        fenBefore: baseFen,
        fenAfter,
        moveObj: result,
      };

      const nextMoves = [...baseMoves, record];
      const isThreefold = checkThreefoldRepetition(nextMoves, startFen);
      setMoves(nextMoves);
      setViewPly(nextMoves.length);
      clearHintState();
      setReviewSummary(null);
      setGameOverBannerDismissed(false);
      playMoveAudio(record, fenAfter, isThreefold);

      // Apply Fischer clock increment if timed mode is active and game didn't just end
      if (
        timeControl !== 'none' &&
        mode !== 'analysis' &&
        mode !== 'puzzle' &&
        mode !== 'endgame' &&
        !isThreefold &&
        !chess.game_over()
      ) {
        const preset = TIME_CONTROL_PRESETS.find((p) => p.key === timeControl);
        if (preset && preset.incrementSeconds > 0) {
          const incMs = preset.incrementSeconds * 1000;
          if (result.color === 'w') {
            setWhiteTimeMs((prev) => (prev !== null ? prev + incMs : null));
          } else {
            setBlackTimeMs((prev) => (prev !== null ? prev + incMs : null));
          }
        }
      }

      // Check immediate Endgame Drill terminal outcome
      const endgameSnapshot = activeEndgame;
      const markEndgameMastered = (drill: EndgameDrill, message: string) => {
        setEndgameFeedback({ tone: 'done', text: message });
        setEndgameProgress((prev) => {
          const completedIds = prev.completedIds.includes(drill.id)
            ? prev.completedIds
            : [...prev.completedIds, drill.id];
          const next: EndgameProgress = {
            ...prev,
            completedIds,
            attemptsById: {
              ...prev.attemptsById,
              [drill.id]: prev.attemptsById[drill.id] ?? 1,
            },
          };
          saveEndgameProgress(next);
          return next;
        });
      };

      let endgameTerminalHandled = false;
      if (mode === 'endgame' && endgameSnapshot) {
        if (chess.in_checkmate()) {
          endgameTerminalHandled = true;
          if (result.color === humanColor && endgameSnapshot.goal === 'win') {
            markEndgameMastered(
              endgameSnapshot,
              `Checkmate delivered! "${endgameSnapshot.title}" mastered.`
            );
          } else {
            setEndgameFeedback({
              tone: 'bad',
              text: 'Checkmated — reset the drill to practice the defensive resource.',
            });
          }
        } else if (chess.in_draw() || isThreefold) {
          endgameTerminalHandled = true;
          if (endgameSnapshot.goal === 'draw') {
            markEndgameMastered(
              endgameSnapshot,
              `Draw secured! "${endgameSnapshot.title}" mastered.`
            );
          } else {
            setEndgameFeedback({
              tone: 'bad',
              text: 'Draw allowed (stalemate/repetition) — reset drill to convert the win cleanly.',
            });
          }
        }
      }

      // Quick real-time move evaluation and classification
      const sessionSnapshot = sessionRef.current;
      const cachedBefore = preMoveEval ?? latestEvalByFenRef.current.get(baseFen) ?? null;

      // Provide immediate feedback to live evaluation bar
      if (cachedBefore && cachedBefore.topMoves.length > 0) {
        const chosen = cachedBefore.topMoves.find((c) => c.uci === uci);
        if (chosen) {
          setLiveEval((prev) => ({
            ...prev,
            scoreCp: chosen.scoreCp,
            mate: chosen.mate,
          }));
        }
      }

      stockfishService
        .evaluatePosition(fenAfter, {
          depth: mode === 'bvb' ? 10 : 12,
          movetimeMs: mode === 'bvb' ? 160 : 260,
          multiPV: 1,
        })
        .then((evalAfter) => {
          if (sessionRef.current !== sessionSnapshot) return;
          latestEvalByFenRef.current.set(fenAfter, evalAfter);
          setLiveEval(evalAfter);

          if (cachedBefore) {
            const analyzed = classifySingleMove({
              move: record,
              evalBefore: cachedBefore,
              evalAfter,
            });
            setLiveClassifications((prev) => ({
              ...prev,
              [ply]: analyzed.classification,
            }));
          }

          // Live Stockfish Endgame Technique Feedback
          if (
            mode === 'endgame' &&
            endgameSnapshot &&
            !endgameTerminalHandled &&
            result.color === humanColor
          ) {
            const humanSign = humanColor === 'w' ? 1 : -1;
            const afterMate =
              evalAfter.mate !== null ? evalAfter.mate * humanSign : null;
            const afterCp =
              afterMate !== null
                ? (afterMate > 0 ? 1 : -1) * 10000
                : evalAfter.scoreCp * humanSign;
            const beforeCp = cachedBefore
              ? cachedBefore.mate !== null
                ? cachedBefore.mate * humanSign > 0
                  ? 10000
                  : -10000
                : cachedBefore.scoreCp * humanSign
              : null;

            if (endgameSnapshot.goal === 'win') {
              if (afterMate !== null && afterMate > 0) {
                setEndgameFeedback({
                  tone: 'good',
                  text: `Forced mate in ${Math.abs(afterMate)} detected — keep tightening the net!`,
                });
              } else if (beforeCp !== null && beforeCp - afterCp >= 220) {
                setEndgameFeedback({
                  tone: 'bad',
                  text: 'Accuracy slipped — check the eval bar or tap Hint for sharper technique.',
                });
              } else if (afterCp >= 220) {
                setEndgameFeedback({
                  tone: 'good',
                  text: 'Strong endgame technique — maintaining a decisive winning advantage.',
                });
              } else {
                setEndgameFeedback({
                  tone: 'warn',
                  text: 'Margin narrowed — activate your king and restrict enemy counterplay.',
                });
              }
            } else {
              if (Math.abs(afterCp) <= 60 && nextMoves.length >= 24) {
                markEndgameMastered(
                  endgameSnapshot,
                  `Theoretical draw held cleanly for 12+ moves! "${endgameSnapshot.title}" mastered.`
                );
              } else if (afterCp <= -150) {
                setEndgameFeedback({
                  tone: 'bad',
                  text: 'Defense slipped — watch key opposition squares or 3rd-rank checks.',
                });
              } else {
                setEndgameFeedback({
                  tone: 'good',
                  text: 'Accurate defense — holding the theoretical draw cleanly.',
                });
              }
            }
          }
        })
        .catch(() => {});

      return true;
    },
    [activeEndgame, clearHintState, humanColor, mode, moves, playMoveAudio, startFen, timeControl, viewPly]
  );

  // Interactive sandbox / study move handler (preserves original match PGN & history)
  const commitStudyMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPieceType): boolean => {
      const chess = new Chess(currentFen);
      const result = chess.move({ from, to, promotion });
      if (!result) return false;

      const fenAfter = chess.fen();
      const anchorPly = studyBranch ? studyBranch.anchorPly : viewPly;
      const baseBranch = studyBranch
        ? studyBranch.moves.slice(0, studyBranch.viewOffset)
        : [];
      const ply = anchorPly + baseBranch.length + 1;

      const record: GameMoveRecord = {
        ply,
        moveNumber: Math.ceil(ply / 2),
        color: result.color,
        san: result.san,
        uci: `${result.from}${result.to}${result.promotion ?? ''}`,
        from: result.from,
        to: result.to,
        captured: result.captured,
        promotion: result.promotion,
        flags: result.flags,
        fenBefore: currentFen,
        fenAfter,
        moveObj: result,
      };

      const nextBranchMoves = [...baseBranch, record];
      if (!studyBranch) {
        setHideInspectArrow(false);
      }
      setStudyBranch({
        anchorPly,
        moves: nextBranchMoves,
        viewOffset: nextBranchMoves.length,
      });
      setInspectedArrowOpen(false);
      clearHintState();
      const branchPath = [...moves.slice(0, anchorPly), ...nextBranchMoves];
      playMoveAudio(record, fenAfter, checkThreefoldRepetition(branchPath, startFen));
      return true;
    },
    [clearHintState, currentFen, moves, playMoveAudio, startFen, studyBranch, viewPly]
  );

  const handleReturnToGameLine = useCallback(() => {
    if (!studyBranch) return;
    const anchor = studyBranch.anchorPly;
    setStudyBranch(null);
    setHideInspectArrow(false);
    setInspectedArrowOpen(false);
    clearHintState();
    setViewPly(anchor);
  }, [clearHintState, studyBranch]);

  const handleSelectMainPly = useCallback((ply: number) => {
    setStudyBranch(null);
    setInspectedArrowOpen(false);
    clearHintState();
    setViewPly(ply);
  }, [clearHintState]);

  const handleJumpToCategory = useCallback(
    (ply: number, selection: ReviewCategorySelection) => {
      setStudyBranch(null);
      setHideInspectArrow(false);
      setInspectedArrowOpen(false);
      clearHintState();
      setViewPly(ply);
      setReviewCategoryFilter(selection);
      setReviewOpen(false);
    },
    [clearHintState]
  );

  const handleCycleCategoryMove = useCallback(
    (direction: -1 | 1) => {
      if (!reviewCategoryFilter || reviewCategoryFilter.plies.length === 0) return;
      const plies = reviewCategoryFilter.plies;
      const currentIdx = plies.indexOf(viewPly);
      const nextIdx =
        currentIdx >= 0
          ? (currentIdx + direction + plies.length) % plies.length
          : 0;
      setStudyBranch(null);
      setHideInspectArrow(false);
      setInspectedArrowOpen(false);
      clearHintState();
      setViewPly(plies[nextIdx]);
    },
    [clearHintState, reviewCategoryFilter, viewPly]
  );

  const clearPuzzleTimers = useCallback(() => {
    if (puzzleReplyTimerRef.current !== null) {
      window.clearTimeout(puzzleReplyTimerRef.current);
      puzzleReplyTimerRef.current = null;
    }
    if (puzzleRevertTimerRef.current !== null) {
      window.clearTimeout(puzzleRevertTimerRef.current);
      puzzleRevertTimerRef.current = null;
    }
  }, []);

  const recordPuzzleSolve = useCallback(
    (puzzle: TacticalPuzzle, daily: boolean, hadMistake: boolean) => {
      const { dateKey } = getDailyPuzzle();
      setPuzzleStats((prev) => {
        const solvedIds = prev.solvedIds.includes(puzzle.id)
          ? prev.solvedIds
          : [...prev.solvedIds, puzzle.id];
        const nextStreak = hadMistake ? 0 : prev.currentStreak + 1;
        const bestStreak = Math.max(prev.bestStreak, nextStreak);
        const dailyCompletedDates =
          daily && !prev.dailyCompletedDates.includes(dateKey)
            ? [...prev.dailyCompletedDates, dateKey]
            : prev.dailyCompletedDates;
        const next: PuzzleStats = {
          solvedIds,
          currentStreak: nextStreak,
          bestStreak,
          dailyCompletedDates,
        };
        savePuzzleStats(next);
        return next;
      });
    },
    []
  );

  // Start / Load a Tactical Puzzle
  const handleSelectPuzzle = useCallback(
    (puzzle: TacticalPuzzle, daily = false) => {
      clearPuzzleTimers();
      sessionRef.current += 1;
      stockfishService.stopCurrent();

      const puzzleTurn = new Chess(puzzle.fen).turn();

      setMode('puzzle');
      setActivePuzzle(puzzle);
      setIsDailyPuzzle(daily);
      setActiveEndgame(null);
      setEndgameFeedback(null);
      setPuzzleStep(0);
      setPuzzleStatus('solving');
      setPuzzleFeedback(puzzle.prompt);
      setPuzzleHadMistake(false);

      setHumanColor(puzzleTurn);
      setPlayerSideChoice(puzzleTurn);
      setFlipped(puzzleTurn === 'b');
      setStartFen(puzzle.fen);
      setMoves([]);
      setViewPly(0);
      setStudyBranch(null);
      setHideInspectArrow(false);
      setReviewCategoryFilter(null);
      clearHintState();
      setBestMoveArrow(null);
      setInspectedArrowOpen(false);
      setQuickAnalysesByFen({});
      setReviewSummary(null);
      setLiveClassifications({});
      setGameOverBannerDismissed(false);
      setResignedBy(null);
      setTimeOutLoser(null);
      setBotThinking(false);
      setClashPaused(false);
    },
    [clearHintState, clearPuzzleTimers]
  );

  // Start / Load an Endgame Drill
  const handleSelectEndgame = useCallback(
    (drill: EndgameDrill) => {
      clearPuzzleTimers();
      sessionRef.current += 1;
      stockfishService.stopCurrent();
      stockfishService.notifyNewGame();

      const drillTurn = new Chess(drill.fen).turn();

      setMode('endgame');
      setActiveEndgame(drill);
      setEndgameFeedback({ tone: 'good', text: drill.keyTip });
      setActivePuzzle(null);
      setIsDailyPuzzle(false);
      setPuzzleFeedback('');

      setHumanColor(drillTurn);
      setPlayerSideChoice(drillTurn);
      setPvbBot({ rating: drill.botElo, personality: 'balanced' });
      setFlipped(drillTurn === 'b');
      setStartFen(drill.fen);
      setMoves([]);
      setViewPly(0);
      setStudyBranch(null);
      setHideInspectArrow(false);
      setReviewCategoryFilter(null);
      clearHintState();
      setBestMoveArrow(null);
      setInspectedArrowOpen(false);
      setQuickAnalysesByFen({});
      setReviewSummary(null);
      setLiveClassifications({});
      setGameOverBannerDismissed(false);
      setResignedBy(null);
      setTimeOutLoser(null);
      setBotThinking(false);
      setClashPaused(false);

      setEndgameProgress((prev) => {
        const next: EndgameProgress = {
          ...prev,
          attemptsById: {
            ...prev.attemptsById,
            [drill.id]: (prev.attemptsById[drill.id] ?? 0) + 1,
          },
        };
        saveEndgameProgress(next);
        return next;
      });
    },
    [clearHintState, clearPuzzleTimers]
  );

  // Validate & advance Tactical Puzzle moves (with Stockfish verification for alternate winning tactics)
  const handlePuzzleMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPieceType): boolean => {
      if (
        !activePuzzle ||
        (puzzleStatus !== 'solving' && puzzleStatus !== 'wrong') ||
        !isAtLiveTip ||
        latestTurn !== humanColor
      ) {
        return false;
      }

      clearPuzzleTimers();
      const baseMoves = moves;
      const baseFen = baseMoves.length === 0 ? startFen : baseMoves[baseMoves.length - 1].fenAfter;
      const chess = new Chess(baseFen);
      const result = chess.move({ from, to, promotion });
      if (!result) return false;

      const fenAfter = chess.fen();
      const ply = baseMoves.length + 1;
      const uci = `${result.from}${result.to}${result.promotion ?? ''}`;
      const record: GameMoveRecord = {
        ply,
        moveNumber: Math.ceil(ply / 2),
        color: result.color,
        san: result.san,
        uci,
        from: result.from,
        to: result.to,
        captured: result.captured,
        promotion: result.promotion,
        flags: result.flags,
        fenBefore: baseFen,
        fenAfter,
        moveObj: result,
      };

      const nextMoves = [...baseMoves, record];
      setMoves(nextMoves);
      setViewPly(nextMoves.length);
      clearHintState();
      playMoveAudio(record, fenAfter, false);

      const expectedUci = activePuzzle.solutionUci[puzzleStep];
      const matchesLine = uci === expectedUci || chess.in_checkmate();
      const sessionSnapshot = sessionRef.current;

      if (matchesLine) {
        const nextStep = puzzleStep + 1;
        if (chess.in_checkmate() || nextStep >= activePuzzle.solutionUci.length) {
          setPuzzleStep(nextStep);
          setPuzzleStatus('solved');
          setPuzzleFeedback(
            chess.in_checkmate()
              ? `Checkmate! "${activePuzzle.title}" solved.`
              : `Tactic completed! "${activePuzzle.title}" solved.`
          );
          recordPuzzleSolve(activePuzzle, isDailyPuzzle, puzzleHadMistake);
          return true;
        }

        const replyUci = activePuzzle.solutionUci[nextStep];
        setPuzzleStatus('solving');
        setPuzzleFeedback('Great move! Keep going to complete the tactic…');
        setPuzzleStep(nextStep + 1);

        puzzleReplyTimerRef.current = window.setTimeout(() => {
          if (sessionRef.current !== sessionSnapshot) return;
          const replyChess = new Chess(fenAfter);
          const rFrom = replyUci.slice(0, 2) as Square;
          const rTo = replyUci.slice(2, 4) as Square;
          const rPromo = (replyUci[4] as PromotionPieceType | undefined) ?? undefined;
          const replyRes = replyChess.move({ from: rFrom, to: rTo, promotion: rPromo });
          if (!replyRes) return;

          const replyFenAfter = replyChess.fen();
          const replyPly = nextMoves.length + 1;
          const replyRecord: GameMoveRecord = {
            ply: replyPly,
            moveNumber: Math.ceil(replyPly / 2),
            color: replyRes.color,
            san: replyRes.san,
            uci: `${replyRes.from}${replyRes.to}${replyRes.promotion ?? ''}`,
            from: replyRes.from,
            to: replyRes.to,
            captured: replyRes.captured,
            promotion: replyRes.promotion,
            flags: replyRes.flags,
            fenBefore: fenAfter,
            fenAfter: replyFenAfter,
            moveObj: replyRes,
          };
          const updated = [...nextMoves, replyRecord];
          setMoves(updated);
          setViewPly(updated.length);
          playMoveAudio(replyRecord, replyFenAfter, false);
        }, 360);

        return true;
      }

      // Check with Stockfish whether the user found an alternate winning tactic / forced mate
      setPuzzleStatus('checking');
      setPuzzleFeedback('Checking alternative move with Stockfish…');
      stockfishService.stopCurrent();

      (async () => {
        try {
          const evalBefore = await stockfishService.evaluatePosition(baseFen, {
            depth: 12,
            movetimeMs: 420,
            multiPV: 1,
          });
          if (sessionRef.current !== sessionSnapshot) return;

          const evalAfter = await stockfishService.evaluatePosition(fenAfter, {
            depth: 12,
            movetimeMs: 420,
            multiPV: 1,
          });
          if (sessionRef.current !== sessionSnapshot) return;

          const humanSign = humanColor === 'w' ? 1 : -1;
          const beforeMate =
            evalBefore.mate !== null ? evalBefore.mate * humanSign : null;
          const afterMate =
            evalAfter.mate !== null ? evalAfter.mate * humanSign : null;
          const beforeCp = evalBefore.scoreCp * humanSign;
          const afterCp = evalAfter.scoreCp * humanSign;

          const isAltWin =
            (afterMate !== null && afterMate > 0) ||
            (beforeMate === null && afterCp >= 350 && beforeCp - afterCp <= 75);

          if (isAltWin) {
            setPuzzleStatus('solved');
            setPuzzleFeedback(
              `Stockfish-verified winning tactic! "${activePuzzle.title}" solved.`
            );
            recordPuzzleSolve(activePuzzle, isDailyPuzzle, puzzleHadMistake);
          } else {
            setPuzzleHadMistake(true);
            setPuzzleStatus('wrong');
            setPuzzleFeedback(
              'Not quite — try a sharper check, capture, or forcing threat.'
            );
            setPuzzleStats((prev) => {
              const next: PuzzleStats = { ...prev, currentStreak: 0 };
              savePuzzleStats(next);
              return next;
            });

            puzzleRevertTimerRef.current = window.setTimeout(() => {
              if (sessionRef.current !== sessionSnapshot) return;
              setMoves(baseMoves);
              setViewPly(baseMoves.length);
              setPuzzleStatus('solving');
            }, 680);
          }
        } catch {
          if (sessionRef.current !== sessionSnapshot) return;
          setMoves(baseMoves);
          setViewPly(baseMoves.length);
          setPuzzleStatus('solving');
        }
      })();

      return true;
    },
    [
      activePuzzle,
      clearHintState,
      clearPuzzleTimers,
      humanColor,
      isAtLiveTip,
      isDailyPuzzle,
      latestTurn,
      moves,
      playMoveAudio,
      puzzleHadMistake,
      puzzleStatus,
      puzzleStep,
      recordPuzzleSolve,
      startFen,
    ]
  );

  // Reveal full solution moves on the board in Puzzle Mode
  const handleShowPuzzleSolution = useCallback(() => {
    if (!activePuzzle) return;
    clearPuzzleTimers();
    sessionRef.current += 1;
    stockfishService.stopCurrent();

    const replay = new Chess(activePuzzle.fen);
    const solutionMoves: GameMoveRecord[] = [];
    for (let i = 0; i < activePuzzle.solutionUci.length; i++) {
      const uci = activePuzzle.solutionUci[i];
      const from = uci.slice(0, 2) as Square;
      const to = uci.slice(2, 4) as Square;
      const promotion = (uci[4] as PromotionPieceType | undefined) ?? undefined;
      const fenBefore = replay.fen();
      const res = replay.move({ from, to, promotion });
      if (!res) break;
      const ply = i + 1;
      solutionMoves.push({
        ply,
        moveNumber: Math.ceil(ply / 2),
        color: res.color,
        san: res.san,
        uci: `${res.from}${res.to}${res.promotion ?? ''}`,
        from: res.from,
        to: res.to,
        captured: res.captured,
        promotion: res.promotion,
        flags: res.flags,
        fenBefore,
        fenAfter: replay.fen(),
        moveObj: res,
      });
    }

    setMoves(solutionMoves);
    setViewPly(solutionMoves.length);
    setStudyBranch(null);
    setPuzzleStep(solutionMoves.length);
    setPuzzleStatus('shown');
    setPuzzleFeedback(
      `Solution: ${solutionMoves.map((m) => m.san).join(' → ')} (${activePuzzle.theme}).`
    );
    clearHintState();
    setHideInspectArrow(false);
    const lastRec = solutionMoves[solutionMoves.length - 1];
    if (lastRec) {
      playMoveAudio(lastRec, lastRec.fenAfter, false);
    }
  }, [activePuzzle, clearHintState, clearPuzzleTimers, playMoveAudio]);

  const handleNextPuzzle = useCallback(() => {
    if (!activePuzzle) {
      handleSelectPuzzle(CURATED_PUZZLES[0], false);
      return;
    }
    const idx = CURATED_PUZZLES.findIndex((p) => p.id === activePuzzle.id);
    const unsolvedAfter = CURATED_PUZZLES.slice(idx + 1).find(
      (p) => !puzzleStats.solvedIds.includes(p.id)
    );
    const next =
      unsolvedAfter ?? CURATED_PUZZLES[(idx + 1) % CURATED_PUZZLES.length];
    handleSelectPuzzle(next, false);
  }, [activePuzzle, handleSelectPuzzle, puzzleStats.solvedIds]);

  // Human board move handler
  const handleHumanMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPieceType): boolean => {
      if (canSandboxBranch) {
        return commitStudyMove(from, to, promotion);
      }
      if (mode === 'puzzle') {
        return handlePuzzleMove(from, to, promotion);
      }
      if (mode === 'bvb' || gameOverDetails?.isOver) return false;
      if (
        (mode === 'pvb' || mode === 'endgame') &&
        (!isAtLiveTip || latestTurn !== humanColor || botThinking)
      ) {
        return false;
      }
      return commitMove(from, to, promotion);
    },
    [
      botThinking,
      canSandboxBranch,
      commitMove,
      commitStudyMove,
      gameOverDetails?.isOver,
      handlePuzzleMove,
      humanColor,
      isAtLiveTip,
      latestTurn,
      mode,
    ]
  );

  // Live Eval Bar & Best-Move Arrow effect (skipped during full review batch and unsolved puzzles)
  useEffect(() => {
    if (isReviewRunning || isUnsolvedPuzzle) return;

    const isPositionGameOver = currentChess.game_over();
    const cached = latestEvalByFenRef.current.get(currentFen);

    if (isPositionGameOver) {
      stockfishService.stopCurrent();
      setBestMoveArrow(null);
      if (currentMoveAnalysis) {
        setLiveEval((prev) => ({
          ...prev,
          scoreCp: currentMoveAnalysis.evalAfterCp,
          mate: currentMoveAnalysis.evalAfterMate,
          bestMoveUci: null,
          bestFrom: null,
          bestTo: null,
        }));
      } else {
        setLiveEval((prev) =>
          prev.bestFrom || prev.bestTo || prev.bestMoveUci
            ? { ...prev, bestMoveUci: null, bestFrom: null, bestTo: null }
            : prev
        );
      }
      return;
    }

    // Only clear bestMoveArrow if user explicitly turned off analysis/lines (and no hint is active)
    if (!effectiveShowAnalysisArrow && !hintArrow) {
      setBestMoveArrow(null);
      setInspectedArrowOpen(false);
    }

    // Check if we already have a known best move for currentFen (from cache or reviewSummary)
    let initialKnownBest: {
      from: Square;
      to: Square;
      cp: number;
      mate: number | null;
      uci: string;
      pvMoves?: string[];
      depth?: number;
    } | null = null;

    if (cached && cached.bestFrom && cached.bestTo) {
      initialKnownBest = {
        from: cached.bestFrom,
        to: cached.bestTo,
        cp: cached.scoreCp,
        mate: cached.mate,
        uci: cached.bestMoveUci ?? '',
        pvMoves: cached.topMoves[0]?.pv,
        depth: cached.depth,
      };
      setLiveEval(cached);

      // Classify active move immediately if evalBefore is already cached
      if (
        activeLastMoveRecord &&
        activeLastMoveRecord.fenAfter === currentFen &&
        !currentMoveAnalysis &&
        !quickAnalysesRef.current[activeLastMoveRecord.fenAfter]
      ) {
        const evalBefore = latestEvalByFenRef.current.get(activeLastMoveRecord.fenBefore);
        if (evalBefore) {
          const analyzed = classifySingleMove({
            move: activeLastMoveRecord,
            evalBefore,
            evalAfter: cached,
          });
          setQuickAnalysesByFen((prev) => ({
            ...prev,
            [activeLastMoveRecord.fenAfter]: analyzed,
          }));
          if (!studyBranch) {
            setLiveClassifications((prev) => ({
              ...prev,
              [activeLastMoveRecord.ply]: analyzed.classification,
            }));
          }
        }
      }
    } else if (!studyBranch && reviewSummary) {
      if (viewPly === 0 && reviewSummary.moves.length > 0) {
        const firstAnalyzed = reviewSummary.moves[0];
        if (firstAnalyzed.bestFrom && firstAnalyzed.bestTo) {
          initialKnownBest = {
            from: firstAnalyzed.bestFrom,
            to: firstAnalyzed.bestTo,
            cp: firstAnalyzed.evalBeforeCp,
            mate: firstAnalyzed.evalBeforeMate,
            uci: firstAnalyzed.bestMoveUci ?? '',
          };
        }
      } else {
        const matchingMove = reviewSummary.moves.find((m) => m.ply === viewPly + 1);
        if (matchingMove?.bestFrom && matchingMove?.bestTo) {
          initialKnownBest = {
            from: matchingMove.bestFrom,
            to: matchingMove.bestTo,
            cp: matchingMove.evalBeforeCp,
            mate: matchingMove.evalBeforeMate,
            uci: matchingMove.bestMoveUci ?? '',
          };
        }
      }
      if (initialKnownBest) {
        setLiveEval((prev) => ({
          ...prev,
          scoreCp: initialKnownBest!.cp,
          mate: initialKnownBest!.mate,
          bestFrom: initialKnownBest!.from,
          bestTo: initialKnownBest!.to,
          bestMoveUci: initialKnownBest!.uci,
        }));
      }
    }

    if (initialKnownBest && effectiveShowAnalysisArrow) {
      setBestMoveArrow({
        from: initialKnownBest.from,
        to: initialKnownBest.to,
        fen: currentFen,
        pvMoves: initialKnownBest.pvMoves,
        scoreCp: initialKnownBest.cp,
        mate: initialKnownBest.mate,
        depth: initialKnownBest.depth,
      });
    }

    // In active AI Clash (bvb) at live tip without Lines/Hint active, moves evaluate positions directly
    if (
      mode === 'bvb' &&
      !studyBranch &&
      !gameOverDetails?.isOver &&
      isAtLiveTip &&
      !clashPaused &&
      !effectiveShowAnalysisArrow &&
      !hintArrow
    ) {
      return;
    }

    // If already evaluated to sufficient depth, keep evaluation and arrow active
    if (
      cached &&
      cached.bestFrom &&
      cached.bestTo &&
      cached.depth >= (isPro ? 22 : 14)
    ) {
      return;
    }

    // Stop any in-flight background search before querying new position
    stockfishService.stopCurrent();

    const targetFen = currentFen;
    const lastMoveForTarget = activeLastMoveRecord;
    const abortController = new AbortController();
    let cancelled = false;

    const targetDepth = isPro
      ? effectiveShowAnalysisArrow || mode === 'analysis' || Boolean(studyBranch)
        ? 22
        : 16
      : effectiveShowAnalysisArrow || Boolean(studyBranch) || isInspectOrAnalysisMode
        ? 14
        : 10;
    const targetMovetime = isPro
      ? effectiveShowAnalysisArrow || mode === 'analysis' || Boolean(studyBranch)
        ? 1800
        : 750
      : effectiveShowAnalysisArrow || Boolean(studyBranch) || isInspectOrAnalysisMode
        ? 550
        : 260;
    const targetMultiPV = isPro ? 3 : 2;

    stockfishService
      .evaluatePosition(targetFen, {
        depth: targetDepth,
        movetimeMs: targetMovetime,
        multiPV: targetMultiPV,
        signal: abortController.signal,
        onProgress: (prog) => {
          if (cancelled || abortController.signal.aborted) return;
          if (prog.fen !== currentFenRef.current) return;

          if (effectiveShowAnalysisArrow) {
            setBestMoveArrow({
              from: prog.bestFrom,
              to: prog.bestTo,
              fen: prog.fen,
              pvMoves: prog.pvMoves,
              scoreCp: prog.scoreCp,
              mate: prog.mate,
              depth: prog.depth,
            });
          }
          setLiveEval((prev) => ({
            ...prev,
            scoreCp: prog.scoreCp,
            mate: prog.mate,
            bestFrom: prog.bestFrom,
            bestTo: prog.bestTo,
            bestMoveUci: prog.uci,
            depth: prog.depth,
          }));
        },
      })
      .then((res) => {
        if (cancelled || abortController.signal.aborted) return;
        if (targetFen !== currentFenRef.current) return;
        if (!res.bestFrom && res.depth === 0) return;

        latestEvalByFenRef.current.set(targetFen, res);
        setLiveEval(res);
        if (res.bestFrom && res.bestTo && effectiveShowAnalysisArrow) {
          setBestMoveArrow({
            from: res.bestFrom,
            to: res.bestTo,
            fen: targetFen,
            pvMoves: res.topMoves[0]?.pv,
            scoreCp: res.scoreCp,
            mate: res.mate,
            depth: res.depth,
          });
        }

        // Classify active move if evalBefore is already cached
        if (
          lastMoveForTarget &&
          lastMoveForTarget.fenAfter === targetFen &&
          !currentMoveAnalysis
        ) {
          const evalBefore = latestEvalByFenRef.current.get(lastMoveForTarget.fenBefore);
          if (evalBefore) {
            const analyzed = classifySingleMove({
              move: lastMoveForTarget,
              evalBefore,
              evalAfter: res,
            });
            setQuickAnalysesByFen((prev) => ({
              ...prev,
              [lastMoveForTarget.fenAfter]: analyzed,
            }));
            if (!studyBranch) {
              setLiveClassifications((prev) => ({
                ...prev,
                [lastMoveForTarget.ply]: analyzed.classification,
              }));
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      abortController.abort();
      stockfishService.stopCurrent();
    };
  }, [
    activeLastMoveRecord,
    clashPaused,
    currentChess,
    currentFen,
    currentMoveAnalysis,
    effectiveShowAnalysisArrow,
    gameOverDetails?.isOver,
    isAtLiveTip,
    isInspectOrAnalysisMode,
    isPro,
    isReviewRunning,
    isUnsolvedPuzzle,
    mode,
    reviewSummary,
    studyBranch,
    viewPly,
  ]);

  // Bot turn execution for PvB, Endgame Drills, and Bot vs Bot (AI Clash)
  useEffect(() => {
    if (isReviewRunning || gameOverDetails?.isOver || !isAtLiveTip || studyBranch) return;

    const shouldBotPlay =
      (mode === 'pvb' && latestTurn !== humanColor) ||
      (mode === 'endgame' && Boolean(activeEndgame) && latestTurn !== humanColor) ||
      (mode === 'bvb' && !clashPaused);

    if (!shouldBotPlay) return;

    const activeBot: BotConfig =
      mode === 'endgame' && activeEndgame
        ? { rating: activeEndgame.botElo, personality: 'balanced' }
        : mode === 'pvb'
          ? pvbBot
          : latestTurn === 'w'
            ? whiteBot
            : blackBot;

    const delayMs = mode === 'pvb' || mode === 'endgame' ? 240 : CLASH_DELAY_MS[clashSpeed];
    const currentSession = sessionRef.current;
    let cancelled = false;

    setBotThinking(true);

    const timer = window.setTimeout(async () => {
      try {
        const result = await stockfishService.getBotMove(
          latestFen,
          activeBot.rating,
          activeBot.personality
        );
        if (cancelled || sessionRef.current !== currentSession) return;
        setBotThinking(false);

        if (result) {
          latestEvalByFenRef.current.set(latestFen, result.evaluation);
          commitMove(result.from, result.to, result.promotion, result.evaluation);
        }
      } catch {
        if (!cancelled) setBotThinking(false);
      }
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      setBotThinking(false);
    };
  }, [
    activeEndgame,
    blackBot,
    clashPaused,
    clashSpeed,
    commitMove,
    gameOverDetails?.isOver,
    humanColor,
    isAtLiveTip,
    isReviewRunning,
    latestFen,
    latestTurn,
    mode,
    pvbBot,
    studyBranch,
    whiteBot,
  ]);

  // Start / Reset game from setup modal
  const handleStartGame = useCallback(
    (params: {
      mode: GameMode;
      playerSide: PlayerSideChoice;
      pvbBot: BotConfig;
      whiteBot: BotConfig;
      blackBot: BotConfig;
      timeControl?: TimeControlKey;
    }) => {
      sessionRef.current += 1;
      stockfishService.stopCurrent();
      stockfishService.notifyNewGame();

      const resolvedColor: PieceColor =
        params.playerSide === 'random'
          ? Math.random() < 0.5
            ? 'w'
            : 'b'
          : params.playerSide;

      const nextTimeControl = params.timeControl ?? timeControl;
      try {
        window.localStorage.setItem('stockmax_time_control', nextTimeControl);
      } catch {
        // Ignore
      }
      const initialClockMs = getInitialTimeForPreset(nextTimeControl);

      clearPuzzleTimers();
      setActivePuzzle(null);
      setIsDailyPuzzle(false);
      setActiveEndgame(null);
      setEndgameFeedback(null);
      setMode(params.mode);
      setPlayerSideChoice(params.playerSide);
      setHumanColor(resolvedColor);
      setPvbBot(params.pvbBot);
      setWhiteBot(params.whiteBot);
      setBlackBot(params.blackBot);
      setTimeControl(nextTimeControl);
      setWhiteTimeMs(initialClockMs);
      setBlackTimeMs(initialClockMs);
      setTimeOutLoser(null);

      setStartFen(START_FEN);
      setMoves([]);
      setViewPly(0);
      setStudyBranch(null);
      setHideInspectArrow(false);
      setReviewCategoryFilter(null);
      clearHintState();
      setBestMoveArrow(null);
      setInspectedArrowOpen(false);
      setQuickAnalysesByFen({});
      setReviewSummary(null);
      setLiveClassifications({});
      setGameOverBannerDismissed(false);
      setResignedBy(null);
      setClashPaused(false);
      setBotThinking(false);
      setPlayFromHereOpen(false);
      setLiveEval({
        scoreCp: 15,
        mate: null,
        bestMoveUci: null,
        bestFrom: null,
        bestTo: null,
        depth: 0,
        topMoves: [],
      });

      if (params.mode === 'pvb') {
        setFlipped(resolvedColor === 'b');
      } else {
        setFlipped(false);
      }
    },
    [timeControl]
  );

  // Resume live PvB match against a chosen bot directly from the currently viewed position/line
  const handlePlayBotFromHere = useCallback(
    (params: {
      playerColor: PieceColor;
      bot: BotConfig;
      timeControl: TimeControlKey;
    }) => {
      const carriedMoves = activePathMoves.map((m, idx) => {
        const ply = idx + 1;
        return {
          ...m,
          ply,
          moveNumber: Math.ceil(ply / 2),
        };
      });

      sessionRef.current += 1;
      stockfishService.stopCurrent();
      stockfishService.notifyNewGame();

      try {
        window.localStorage.setItem('stockmax_time_control', params.timeControl);
      } catch {
        // Ignore
      }
      const initialClockMs = getInitialTimeForPreset(params.timeControl);

      clearPuzzleTimers();
      setActivePuzzle(null);
      setIsDailyPuzzle(false);
      setActiveEndgame(null);
      setEndgameFeedback(null);
      setMode('pvb');
      setPlayerSideChoice(params.playerColor);
      setHumanColor(params.playerColor);
      setPvbBot(params.bot);
      setTimeControl(params.timeControl);
      setWhiteTimeMs(initialClockMs);
      setBlackTimeMs(initialClockMs);
      setTimeOutLoser(null);

      setMoves(carriedMoves);
      setViewPly(carriedMoves.length);
      setStudyBranch(null);
      setHideInspectArrow(false);
      setReviewCategoryFilter(null);
      clearHintState();
      setBestMoveArrow(null);
      setInspectedArrowOpen(false);
      setQuickAnalysesByFen({});
      setReviewSummary(null);
      setLiveClassifications({});
      setGameOverBannerDismissed(false);
      setResignedBy(null);
      setClashPaused(false);
      setBotThinking(false);
      setFlipped(params.playerColor === 'b');
      setPlayFromHereOpen(false);
      setReviewOpen(false);

      setToast({
        message: `Playing as ${params.playerColor === 'w' ? 'White' : 'Black'} vs ${params.bot.rating} Bot`,
        subtext:
          carriedMoves.length > 0
            ? `Resumed live match from ply ${carriedMoves.length}.`
            : 'Started live match from the current board position.',
      });
    },
    [activePathMoves]
  );

  // Quick Restart current mode (reloads puzzle or endgame drill when in training modes)
  const handleQuickRestart = () => {
    if (mode === 'puzzle' && activePuzzle) {
      handleSelectPuzzle(activePuzzle, isDailyPuzzle);
      return;
    }
    if (mode === 'endgame' && activeEndgame) {
      handleSelectEndgame(activeEndgame);
      return;
    }
    handleStartGame({
      mode,
      playerSide: playerSideChoice,
      pvbBot,
      whiteBot,
      blackBot,
      timeControl,
    });
  };

  // Resign active Human vs. Bot match
  const handleResign = useCallback(() => {
    if (mode !== 'pvb' || gameOverDetails?.isOver) return;
    sessionRef.current += 1;
    stockfishService.stopCurrent();
    setBotThinking(false);
    setResignedBy(humanColor);
    setGameOverBannerDismissed(false);
    soundFX.playGameOver();
  }, [gameOverDetails?.isOver, humanColor, mode]);

  // Undo / Takeback move (steps back within active study branch or main game)
  const handleUndo = () => {
    if (studyBranch) {
      if (studyBranch.viewOffset > 1) {
        const trimmed = studyBranch.moves.slice(0, studyBranch.viewOffset - 1);
        setStudyBranch({
          ...studyBranch,
          moves: trimmed,
          viewOffset: trimmed.length,
        });
        clearHintState();
      } else {
        handleReturnToGameLine();
      }
      return;
    }

    if (mode === 'bvb' || mode === 'puzzle' || moves.length === 0 || botThinking || resignedBy || timeOutLoser) return;
    sessionRef.current += 1;
    let stepsBack = 1;
    if (mode === 'pvb' || mode === 'endgame') {
      // Undo back to player's previous turn
      const lastMover = moves[moves.length - 1].color;
      stepsBack = lastMover === humanColor ? 1 : Math.min(2, moves.length);
    }
    const nextMoves = moves.slice(0, moves.length - stepsBack);
    setMoves(nextMoves);
    setViewPly(nextMoves.length);
    clearHintState();
    setReviewSummary(null);
    setReviewCategoryFilter(null);
    setGameOverBannerDismissed(false);
  };

  // Request Deeper & Smarter Hint Arrow (in Puzzle mode, highlights the tactical puzzle move cleanly)
  const handleHint = useCallback(async () => {
    if (gameOverDetails?.isOver && isAtLiveTip && !studyBranch) return;

    // Toggle OFF if a hint is already shown for current position
    if (hintArrow && hintDetails?.fen === currentFen) {
      clearHintState();
      stockfishService.stopCurrent();
      return;
    }

    if (mode === 'puzzle' && activePuzzle && isUnsolvedPuzzle) {
      const expectedUci = activePuzzle.solutionUci[puzzleStep];
      if (expectedUci && expectedUci.length >= 4) {
        const hFrom = expectedUci.slice(0, 2) as Square;
        const hTo = expectedUci.slice(2, 4) as Square;
        const sanInfo = formatUciMoveToSan(currentFen, hFrom, hTo);
        if (sanInfo.isLegal) {
          setHintArrow({ from: hFrom, to: hTo, variant: 'hint' });
          setHintDepth(18);
          setHintDetails({
            from: hFrom,
            to: hTo,
            uci: expectedUci,
            san: sanInfo.san,
            depth: 18,
            scoreCp: humanColor === 'w' ? 450 : -450,
            mate: null,
            pvSan: `${sanInfo.san} (${activePuzzle.theme})`,
            fen: currentFen,
          });
          setPuzzleFeedback(`Hint: Look at ${sanInfo.san} (${activePuzzle.theme}).`);
          return;
        }
      }
    }

    const targetFen = currentFen;

    // Abort any prior in-flight hint search and stop Stockfish cleanly
    hintAbortControllerRef.current?.abort();
    const abortController = new AbortController();
    hintAbortControllerRef.current = abortController;
    stockfishService.stopCurrent();

    setHintLoading(true);
    setHintDepth(0);

    const hintDepthTarget = isPro ? 22 : 18;
    const hintMovetimeCap = isPro ? 1600 : 1200;

    try {
      const res = await stockfishService.evaluatePosition(targetFen, {
        depth: hintDepthTarget,
        movetimeMs: hintMovetimeCap,
        multiPV: 1, // Single PV focused search to maximize depth & speed on mobile
        skillLevel: 20, // Full engine strength to counter StockMax 3650
        signal: abortController.signal,
        onProgress: (prog) => {
          if (abortController.signal.aborted || prog.fen !== currentFenRef.current) return;
          setHintDepth(prog.depth);
          setHintArrow({
            from: prog.bestFrom,
            to: prog.bestTo,
            variant: 'hint',
          });
          const sanInfo = formatUciMoveToSan(prog.fen, prog.bestFrom, prog.bestTo);
          const pvSan = formatPvToSan(prog.fen, prog.pvMoves, 4);
          setHintDetails({
            from: prog.bestFrom,
            to: prog.bestTo,
            uci: prog.uci,
            san: sanInfo.san,
            depth: prog.depth,
            scoreCp: prog.scoreCp,
            mate: prog.mate,
            pvSan,
            fen: prog.fen,
          });
        },
      });

      if (abortController.signal.aborted || targetFen !== currentFenRef.current) {
        return;
      }

      latestEvalByFenRef.current.set(targetFen, res);
      setLiveEval(res);

      if (res.bestFrom && res.bestTo) {
        setHintArrow({
          from: res.bestFrom,
          to: res.bestTo,
          variant: 'hint',
        });
        setHintDepth(res.depth);
        const sanInfo = formatUciMoveToSan(targetFen, res.bestFrom, res.bestTo);
        const pvSan = formatPvToSan(targetFen, res.topMoves[0]?.pv, 4);
        setHintDetails({
          from: res.bestFrom,
          to: res.bestTo,
          uci: res.bestMoveUci ?? `${res.bestFrom}${res.bestTo}`,
          san: sanInfo.san,
          depth: res.depth,
          scoreCp: res.scoreCp,
          mate: res.mate,
          pvSan,
          fen: targetFen,
        });
      }
    } catch {
      // Aborted or interrupted
    } finally {
      if (targetFen === currentFenRef.current) {
        setHintLoading(false);
      }
    }
  }, [activePuzzle, clearHintState, currentFen, gameOverDetails?.isOver, hintArrow, hintDetails?.fen, humanColor, isAtLiveTip, isPro, isUnsolvedPuzzle, mode, puzzleStep, studyBranch]);

  const handleCancelHint = useCallback(() => {
    clearHintState();
    stockfishService.stopCurrent();
  }, [clearHintState]);

  // Click Best Move Arrow to inspect Move Quality icon and coach explanation
  const handleBestArrowClick = useCallback(async () => {
    setInspectedArrowOpen(true);
    setInspectedArrowPulse((n) => n + 1);

    const rec = activeLastMoveRecord;
    if (!rec) return;
    if (!studyBranch && reviewSummary?.moves.some((m) => m.ply === rec.ply)) return;
    if (quickAnalysesByFen[rec.fenAfter]) return;

    const fenTarget = rec.fenAfter;
    let evalBefore = latestEvalByFenRef.current.get(rec.fenBefore);
    let evalAfter = latestEvalByFenRef.current.get(fenTarget);

    if (!evalBefore) {
      evalBefore = await stockfishService.evaluatePosition(rec.fenBefore, {
        depth: 10,
        movetimeMs: 220,
        multiPV: 2,
      });
      latestEvalByFenRef.current.set(rec.fenBefore, evalBefore);
    }
    if (!evalAfter) {
      evalAfter = await stockfishService.evaluatePosition(fenTarget, {
        depth: 10,
        movetimeMs: 220,
        multiPV: 2,
      });
      latestEvalByFenRef.current.set(fenTarget, evalAfter);
    }

    const analyzed = classifySingleMove({
      move: rec,
      evalBefore,
      evalAfter,
    });
    setQuickAnalysesByFen((prev) => ({
      ...prev,
      [fenTarget]: analyzed,
    }));
    if (!studyBranch) {
      setLiveClassifications((prev) => ({
        ...prev,
        [rec.ply]: analyzed.classification,
      }));
    }
  }, [activeLastMoveRecord, quickAnalysesByFen, reviewSummary, studyBranch]);

  // Import PGN or FEN
  const handleImport = (raw: string): { ok: boolean; error?: string } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return {
        ok: false,
        error: 'Please paste a valid PGN game or FEN position string.',
      };
    }

    const testChess = new Chess();

    // Check if input is a FEN first (contains ranks / or standard FEN tokens)
    const isFenCandidate = trimmed.split(/\s+/).length >= 2 || trimmed.includes('/');
    const fenCheck = testChess.validate_fen(trimmed);
    if (fenCheck.valid) {
      clearPuzzleTimers();
      sessionRef.current += 1;
      stockfishService.stopCurrent();
      setActivePuzzle(null);
      setIsDailyPuzzle(false);
      setActiveEndgame(null);
      setEndgameFeedback(null);
      setMode('analysis');
      setStartFen(trimmed);
      setMoves([]);
      setViewPly(0);
      setStudyBranch(null);
      setHideInspectArrow(false);
      setReviewCategoryFilter(null);
      clearHintState();
      setBestMoveArrow(null);
      setInspectedArrowOpen(false);
      setQuickAnalysesByFen({});
      setReviewSummary(null);
      setLiveClassifications({});
      setGameOverBannerDismissed(false);
      setResignedBy(null);
      setTimeOutLoser(null);
      const resetClockMs = getInitialTimeForPreset(timeControl);
      setWhiteTimeMs(resetClockMs);
      setBlackTimeMs(resetClockMs);
      setFlipped(new Chess(trimmed).turn() === 'b');
      setImportOpen(false);
      return { ok: true };
    } else if (isFenCandidate && !trimmed.includes('1.')) {
      return {
        ok: false,
        error: `Invalid FEN: ${fenCheck.error ?? 'Please check piece placement and active turn color.'}`,
      };
    }

    // Try loading as PGN
    let loaded = testChess.load_pgn(trimmed, { sloppy: true });
    if (!loaded) {
      // Try stripping bracketed clock / eval annotations like { [%clk 0:03:00] }
      const sanitized = trimmed.replace(/\{[^}]*\}/g, ' ').replace(/\s+/g, ' ');
      loaded = testChess.load_pgn(sanitized, { sloppy: true });
    }

    if (!loaded) {
      return {
        ok: false,
        error: 'Invalid PGN format: Could not parse moves. Please check algebraic notation (e.g. 1. e4 e5) and try again.',
      };
    }

    const verboseHistory = testChess.history({ verbose: true });
    if (verboseHistory.length === 0) {
      return {
        ok: false,
        error: 'No valid chess moves found in the provided PGN.',
      };
    }

    const headers = testChess.header();
    const initialFen = headers.FEN && testChess.validate_fen(headers.FEN).valid
      ? headers.FEN
      : START_FEN;

    const replay = new Chess(initialFen);
    const records: GameMoveRecord[] = [];
    for (let i = 0; i < verboseHistory.length; i++) {
      const m = verboseHistory[i];
      const fenBefore = replay.fen();
      const executed = replay.move(m);
      if (!executed) break;
      const fenAfter = replay.fen();
      const ply = i + 1;
      records.push({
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

    clearPuzzleTimers();
    sessionRef.current += 1;
    stockfishService.stopCurrent();
    setActivePuzzle(null);
    setIsDailyPuzzle(false);
    setActiveEndgame(null);
    setEndgameFeedback(null);
    setMode('analysis');
    setStartFen(initialFen);
    setMoves(records);
    setViewPly(records.length);
    setStudyBranch(null);
    setHideInspectArrow(false);
    setReviewCategoryFilter(null);
    clearHintState();
    setBestMoveArrow(null);
      setInspectedArrowOpen(false);
      setQuickAnalysesByFen({});
      setReviewSummary(null);
    setLiveClassifications({});
    setGameOverBannerDismissed(false);
    setResignedBy(null);
    setTimeOutLoser(null);
    const resetClockMs = getInitialTimeForPreset(timeControl);
    setWhiteTimeMs(resetClockMs);
    setBlackTimeMs(resetClockMs);
    setFlipped(false);
    setImportOpen(false);
    return { ok: true };
  };

  // Run Unlimited Post-Game Review
  const handleRunGameReview = async (forceRefresh = false) => {
    setReviewOpen(true);
    if (moves.length === 0) return;

    // If review already exists for exact move count (and not forcing Depth 22 re-run), just open modal
    if (!forceRefresh && reviewSummary && reviewSummary.totalPlies === moves.length) {
      return;
    }

    // Rate-limited HilltopAds video ad trigger on actual Game Review / Re-Analyze execution
    const adCheck = recordAnalysisAndCheckAdTrigger();
    if (adCheck.shouldTrigger) {
      triggerHilltopVideoAd(() => {
        setTestAdModalState({ open: true, count: adCheck.currentCount });
      }).catch(() => {});
    }

    reviewAbortRef.current?.abort();
    const controller = new AbortController();
    reviewAbortRef.current = controller;

    setIsReviewRunning(true);
    setReviewProgress({ completed: 0, total: moves.length });

    try {
      const whiteHint =
        mode === 'bvb'
          ? whiteBot.rating
          : mode === 'pvb' && humanColor === 'b'
            ? pvbBot.rating
            : undefined;
      const blackHint =
        mode === 'bvb'
          ? blackBot.rating
          : mode === 'pvb' && humanColor === 'w'
            ? pvbBot.rating
            : undefined;

      const summary = await runFullGameReview(moves, {
        whiteRatingHint: whiteHint,
        blackRatingHint: blackHint,
        deepAnalysis: isPro,
        onProgress: (completed, total) => setReviewProgress({ completed, total }),
        signal: controller.signal,
      });

      setReviewSummary(summary);
      setReviewCategoryFilter(null);
      // Jump to first interesting move (or latest move)
      const firstKeyMove =
        summary.moves.find(
          (m) =>
            m.classification === 'brilliant' ||
            m.classification === 'blunder' ||
            m.classification === 'mistake'
        ) ?? summary.moves[summary.moves.length - 1];
      if (firstKeyMove) {
        setStudyBranch(null);
        setHideInspectArrow(false);
        setViewPly(firstKeyMove.ply);
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        // Keep clean UI if interrupted
      }
    } finally {
      setIsReviewRunning(false);
    }
  };

  const handleCancelReview = () => {
    reviewAbortRef.current?.abort();
    setIsReviewRunning(false);
  };

  // Determine top vs bottom player metadata based on board flip
  const topColor: PieceColor = flipped ? 'w' : 'b';
  const bottomColor: PieceColor = flipped ? 'b' : 'w';

  const getSideLabel = (c: PieceColor): { name: string; subtitle: string } => {
    if (mode === 'puzzle') {
      if (c === humanColor) {
        return { name: 'You', subtitle: isDailyPuzzle ? 'Daily Puzzle' : 'Puzzle Solver' };
      }
      return {
        name: activePuzzle ? activePuzzle.title : 'Tactical Defense',
        subtitle: activePuzzle ? activePuzzle.theme : 'Puzzle',
      };
    }
    if (mode === 'endgame') {
      if (c === humanColor) {
        return {
          name: 'You',
          subtitle: activeEndgame?.goal === 'draw' ? 'Hold Draw' : 'Convert Win',
        };
      }
      return {
        name: `Stockfish ${activeEndgame?.botElo ?? 2200}`,
        subtitle: activeEndgame?.category ?? 'Endgame Drill',
      };
    }
    if (mode === 'pvb') {
      if (c === humanColor) {
        return { name: 'You', subtitle: 'Human' };
      }
      return {
        name: `StockMax ${pvbBot.rating}`,
        subtitle: formatPersonalityTag(pvbBot.personality),
      };
    }
    if (mode === 'bvb') {
      const cfg = c === 'w' ? whiteBot : blackBot;
      return {
        name: `StockMax ${cfg.rating}`,
        subtitle: formatPersonalityTag(cfg.personality),
      };
    }
    return {
      name: c === 'w' ? 'White' : 'Black',
      subtitle: 'Analysis',
    };
  };

  const topMeta = getSideLabel(topColor);
  const bottomMeta = getSideLabel(bottomColor);

  const isBoardInteractive =
    mode === 'analysis' ||
    canSandboxBranch ||
    (mode === 'puzzle' &&
      (puzzleStatus === 'solving' || puzzleStatus === 'wrong') &&
      isAtLiveTip &&
      latestTurn === humanColor) ||
    ((mode === 'pvb' || mode === 'endgame') &&
      isAtLiveTip &&
      latestTurn === humanColor &&
      !botThinking &&
      !gameOverDetails?.isOver);

  // Pair moves for desktop vertical move table
  const pairedMoves = useMemo(() => {
    const pairs: Array<{
      moveNumber: number;
      white?: GameMoveRecord;
      black?: GameMoveRecord;
    }> = [];
    for (const m of moves) {
      if (m.color === 'w' || pairs.length === 0) {
        pairs.push({
          moveNumber: m.moveNumber,
          white: m.color === 'w' ? m : undefined,
          black: m.color === 'b' ? m : undefined,
        });
      } else {
        pairs[pairs.length - 1].black = m;
      }
    }
    return pairs;
  }, [moves]);

  const evalText = formatEvalDisplay(liveEval.scoreCp, liveEval.mate);

  return (
    <PieceStyleProvider value={pieceStyle}>
      <div className="min-h-screen bg-[#161512] text-[#f3f2ef] flex flex-col select-none">
        {/* Clean 3-Zone Top Header: StockMax Chess | New Match | Menu (+ Desktop Review & Share) */}
        <header className="sticky top-0 z-30 h-12 sm:h-13 bg-[#161512]/95 backdrop-blur-md border-b border-white/8 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand Title */}
          <div className="flex items-center shrink-0">
            <span className="font-display text-[15px] sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
              StockMax <span className="text-[#00d4ff]">Chess</span>
            </span>
          </div>

          {/* Zone 2 & 3: Visible New Match, Game Review + Share PGN (md+), Pro status (md+), and Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#262421] hover:bg-[#302d29] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 touch-manipulation"
            >
              <Settings2 className="w-3.5 h-3.5 text-[#00d4ff] shrink-0" />
              <span>New Match</span>
            </button>

            <button
              type="button"
              onClick={() => handleRunGameReview()}
              disabled={moves.length === 0}
              className="hidden md:flex min-h-[36px] px-3 py-1.5 rounded-lg bg-[#00d4ff] hover:bg-[#33ddff] disabled:opacity-40 disabled:pointer-events-none text-[#0c1418] text-xs font-bold items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 touch-manipulation"
            >
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span>Game Review</span>
            </button>

            {moves.length > 0 && (
              <button
                type="button"
                onClick={handleSharePgn}
                className="hidden md:flex min-h-[36px] px-3 py-1.5 rounded-lg bg-[#262421] hover:bg-[#302d29] border border-white/10 text-xs font-semibold text-[#e5e2dc] hover:text-white items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 touch-manipulation"
                title="Share or Copy Game PGN"
              >
                <Share2 className="w-3.5 h-3.5 text-[#00d4ff] shrink-0" />
                <span>Share PGN</span>
              </button>
            )}

          {isPro && (
            <div
              className="hidden sm:flex px-2.5 py-1.5 rounded-lg bg-amber-400/10 border border-amber-400/35 text-amber-300 text-xs font-semibold items-center gap-1 whitespace-nowrap shrink-0"
              title={`Pro access active for ${proRemainingMinutes} minutes`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{proRemainingMinutes}m</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#262421] hover:bg-[#302d29] border border-white/10 text-xs font-semibold text-[#e5e2dc] hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 touch-manipulation"
            aria-label="Open menu"
          >
            <Menu className="w-4 h-4 shrink-0" />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* Main Arena Layout: Full-Width Edge-to-Edge Mobile Board / Desktop 2-Column */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-0 sm:px-6 py-1.5 sm:py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,520px)_1fr] gap-2.5 sm:gap-5 items-start">
        {/* Left Column: Board & Player Bars (up to 520px max-width) */}
        <section className="flex flex-col gap-1.5 sm:gap-2 w-full max-w-[520px] mx-auto lg:mx-0">
          {/* Top Player Bar */}
          <div className="px-1.5 sm:px-0">
            <PlayerBar
              color={topColor}
              name={topMeta.name}
              subtitle={topMeta.subtitle}
              isTurn={(Boolean(studyBranch) || !gameOverDetails?.isOver) && currentTurn === topColor}
              isThinking={
                botThinking &&
                isAtLiveTip &&
                !studyBranch &&
                latestTurn === topColor &&
                (mode === 'bvb' || ((mode === 'pvb' || mode === 'endgame') && topColor !== humanColor))
              }
              capturedPieces={topColor === 'w' ? capturedByWhite : capturedByBlack}
              materialAdvantage={topColor === 'w' ? whiteAdv : blackAdv}
              timeRemainingMs={
                mode === 'analysis' || mode === 'puzzle' || mode === 'endgame' || timeControl === 'none'
                  ? null
                  : topColor === 'w'
                    ? whiteTimeMs
                    : blackTimeMs
              }
            />
          </div>

          {/* Mobile Horizontal Eval Bar (Full-Width Slim Bar Directly Above Chessboard) */}
          {effectiveShowEvalBar && (
            <div className="sm:hidden w-full px-0 mb-1">
              <EvalBar
                scoreCp={liveEval.scoreCp}
                mate={liveEval.mate}
                flipped={flipped}
                orientation="horizontal"
              />
            </div>
          )}

          {/* Toggleable Eval Bar (Desktop) + Full-Width 8x8 Flat 2D Board */}
          <div
            className={`flex items-stretch ${
              effectiveShowEvalBar ? 'sm:gap-1.5' : ''
            } px-0`}
          >
            {/* Desktop Vertical Eval Bar */}
            {effectiveShowEvalBar && (
              <div className="hidden sm:flex flex-col shrink-0">
                <EvalBar
                  scoreCp={liveEval.scoreCp}
                  mate={liveEval.mate}
                  flipped={flipped}
                  orientation="vertical"
                />
              </div>
            )}

            <div className="relative flex-1 min-w-0 w-full">
              <ChessBoard
                fen={currentFen}
                theme={theme}
                flipped={flipped}
                interactive={isBoardInteractive}
                allowedColor={
                  canSandboxBranch || mode === 'analysis'
                    ? 'both'
                    : mode === 'pvb' || mode === 'endgame' || mode === 'puzzle'
                      ? humanColor
                      : 'both'
                }
                lastMove={currentLastMove}
                lastMoveClassification={currentMoveBadge}
                bestArrow={activeBestArrow}
                hintSquares={hintArrow ? { from: hintArrow.from, to: hintArrow.to } : null}
                onBestArrowClick={activeBestArrow ? handleBestArrowClick : undefined}
                onMoveAttempt={handleHumanMove}
              />

              {/* Compact Game Over Banner Overlay (dismissible so user can inspect board) */}
              {gameOverDetails?.isOver && isAtLiveTip && !gameOverBannerDismissed && !studyBranch && (
                <div className="absolute inset-x-2.5 sm:inset-x-3 bottom-2.5 sm:bottom-3 z-35 bg-[#1b1a17]/95 backdrop-blur-md border border-white/15 rounded-xl p-3.5 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {gameOverDetails.title}
                    </p>
                    <p className="text-[11px] text-[#a39f97] mt-0.5">
                      {gameOverDetails.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={moves.length === 0}
                      onClick={() => handleRunGameReview()}
                      className="px-3 py-2 rounded-lg bg-[#00d4ff] hover:bg-[#33ddff] disabled:opacity-40 disabled:pointer-events-none text-[#0c1418] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap touch-manipulation"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Game Review</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickRestart}
                      className="px-3 py-2 rounded-lg bg-[#2c2925] hover:bg-[#3a3630] text-white text-xs font-semibold whitespace-nowrap touch-manipulation"
                    >
                      Rematch
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameOverBannerDismissed(true)}
                      className="px-2 py-2 rounded-lg text-xs text-[#a39f97] hover:text-white"
                      aria-label="Dismiss banner"
                    >
                      Hide
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Player Bar */}
          <div className="px-1.5 sm:px-0">
            <PlayerBar
              color={bottomColor}
              name={bottomMeta.name}
              subtitle={bottomMeta.subtitle}
              isTurn={(Boolean(studyBranch) || !gameOverDetails?.isOver) && currentTurn === bottomColor}
              isThinking={
                botThinking &&
                isAtLiveTip &&
                !studyBranch &&
                latestTurn === bottomColor &&
                (mode === 'bvb' || ((mode === 'pvb' || mode === 'endgame') && bottomColor !== humanColor))
              }
              capturedPieces={bottomColor === 'w' ? capturedByWhite : capturedByBlack}
              materialAdvantage={bottomColor === 'w' ? whiteAdv : blackAdv}
              timeRemainingMs={
                mode === 'analysis' || mode === 'puzzle' || mode === 'endgame' || timeControl === 'none'
                  ? null
                  : bottomColor === 'w'
                    ? whiteTimeMs
                    : blackTimeMs
              }
            />
          </div>

          {/* Training Context Banner (Tactical Puzzle or Endgame Drill) or ECO Opening Pill */}
          {mode === 'puzzle' && activePuzzle ? (
            <div className="px-1.5 sm:px-0">
              <div
                className={`rounded-xl border px-3 py-2.5 space-y-2 transition-colors ${
                  puzzleStatus === 'solved'
                    ? 'bg-emerald-500/12 border-emerald-400/50'
                    : puzzleStatus === 'wrong'
                      ? 'bg-rose-500/12 border-rose-400/50'
                      : 'bg-[#1e1c19] border-[#00d4ff]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <Puzzle className="w-3.5 h-3.5 text-[#00d4ff] shrink-0" />
                    {isDailyPuzzle && (
                      <span className="px-1.5 py-0.5 rounded bg-[#00d4ff] text-[#0c1418] font-mono text-[10px] font-extrabold shrink-0">
                        DAILY
                      </span>
                    )}
                    <span className="text-xs font-bold text-white truncate">
                      {activePuzzle.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#9e9a92] shrink-0">
                      {activePuzzle.rating}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-300 tabular-nums">
                      <Flame className="w-3 h-3 text-amber-400" />
                      {puzzleStats.currentStreak}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#00d4ff] tabular-nums">
                      {puzzleStats.solvedIds.length}/{CURATED_PUZZLES.length}
                    </span>
                  </div>
                </div>

                <p
                  className={`text-[11px] leading-snug font-medium flex items-center gap-1.5 ${
                    puzzleStatus === 'solved'
                      ? 'text-emerald-300'
                      : puzzleStatus === 'wrong'
                        ? 'text-rose-300'
                        : 'text-[#d6d3cc]'
                  }`}
                >
                  {puzzleStatus === 'solved' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  {puzzleStatus === 'checking' && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00d4ff] shrink-0" />}
                  <span>{puzzleFeedback || activePuzzle.prompt}</span>
                </p>

                {isPuzzleSolvedOrShown && (
                  <p className="text-[11px] text-[#b8b4ac] leading-snug">
                    {activePuzzle.explanation}
                  </p>
                )}

                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <button
                    type="button"
                    onClick={handleHint}
                    disabled={isPuzzleSolvedOrShown || puzzleStatus === 'checking'}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 disabled:opacity-40 text-[11px] font-semibold text-[#00d4ff] flex items-center gap-1 transition-colors touch-manipulation"
                  >
                    <Lightbulb className="w-3 h-3" />
                    <span>Hint</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShowPuzzleSolution}
                    disabled={puzzleStatus === 'shown' || puzzleStatus === 'checking'}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 disabled:opacity-40 text-[11px] font-semibold text-[#e5e2dc] flex items-center gap-1 transition-colors touch-manipulation"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Solution</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPuzzle(activePuzzle, isDailyPuzzle)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 text-[11px] font-semibold text-[#e5e2dc] flex items-center gap-1 transition-colors touch-manipulation"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPuzzle}
                    className="px-2.5 py-1.5 rounded-lg bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-[11px] font-bold flex items-center gap-1 transition-colors touch-manipulation ml-auto"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrainingModal({ open: true, tab: 'puzzles' })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 text-[11px] font-semibold text-[#c7c3ba] transition-colors touch-manipulation"
                  >
                    All Puzzles
                  </button>
                </div>
              </div>
            </div>
          ) : mode === 'endgame' && activeEndgame ? (
            <div className="px-1.5 sm:px-0">
              <div
                className={`rounded-xl border px-3 py-2.5 space-y-2 transition-colors ${
                  endgameFeedback?.tone === 'done'
                    ? 'bg-emerald-500/12 border-emerald-400/50'
                    : endgameFeedback?.tone === 'bad'
                      ? 'bg-rose-500/12 border-rose-400/45'
                      : 'bg-[#1e1c19] border-amber-400/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="text-xs font-bold text-white truncate">
                      {activeEndgame.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                        activeEndgame.goal === 'win'
                          ? 'bg-[#00d4ff]/15 text-[#00d4ff]'
                          : 'bg-amber-400/15 text-amber-300'
                      }`}
                    >
                      {activeEndgame.goal === 'win' ? 'Goal: Win' : 'Goal: Hold Draw'}
                    </span>
                  </div>
                  {endgameProgress.completedIds.includes(activeEndgame.id) && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mastered
                    </span>
                  )}
                </div>

                <p
                  className={`text-[11px] leading-snug font-medium ${
                    endgameFeedback?.tone === 'done'
                      ? 'text-emerald-300'
                      : endgameFeedback?.tone === 'bad'
                        ? 'text-rose-300'
                        : endgameFeedback?.tone === 'warn'
                          ? 'text-amber-200'
                          : 'text-[#d6d3cc]'
                  }`}
                >
                  {endgameFeedback?.text ?? activeEndgame.keyTip}
                </p>

                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <button
                    type="button"
                    onClick={handleHint}
                    disabled={Boolean(gameOverDetails?.isOver)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 disabled:opacity-40 text-[11px] font-semibold text-[#00d4ff] flex items-center gap-1 transition-colors touch-manipulation"
                  >
                    <Lightbulb className="w-3 h-3" />
                    <span>Hint</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectEndgame(activeEndgame)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 text-[11px] font-semibold text-[#e5e2dc] flex items-center gap-1 transition-colors touch-manipulation"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Drill</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrainingModal({ open: true, tab: 'endgames' })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-white/10 text-[11px] font-semibold text-[#c7c3ba] transition-colors touch-manipulation ml-auto"
                  >
                    All Drills
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Real-Time ECO Opening Identification Pill */
            <div className="px-1.5 sm:px-0">
              <div
                className="h-7 px-2.5 rounded-lg bg-[#1e1c19] border border-white/8 flex items-center gap-2 min-w-0"
                title={
                  currentOpening
                    ? `${currentOpening.eco} · ${currentOpening.name}`
                    : 'Standard Starting Position'
                }
              >
                <BookOpen
                  className={`w-3.5 h-3.5 shrink-0 ${
                    currentOpening ? 'text-[#00d4ff]' : 'text-[#7c7870]'
                  }`}
                />
                {currentOpening ? (
                  <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
                    <span className="font-mono font-bold text-[#00d4ff] shrink-0">
                      {currentOpening.eco}
                    </span>
                    <span className="text-[#6e6a62] shrink-0">·</span>
                    <span className="text-[#d6d3cc] font-medium truncate">
                      {currentOpening.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] text-[#7c7870] truncate">
                    Starting Position
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Subtle Thinking Deeper Progress Bar */}
          {hintLoading && (
            <div className="px-1.5 sm:px-0">
              <div className="px-3 py-2 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/35 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Loader2 className="w-4 h-4 text-[#00d4ff] animate-spin shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#e6f9ff] text-xs truncate">
                      Thinking deeper… Searching tactical refutation against StockMax
                    </p>
                    <p className="font-mono text-[11px] text-[#8ecae0]">
                      Target: Depth {isPro ? 22 : 18} {hintDepth > 0 ? `· Reached: Depth ${hintDepth}` : '· Computing lines…'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCancelHint}
                  className="px-2 py-1 rounded-md bg-[#1b1a17] hover:bg-white/10 text-[11px] font-semibold text-[#8ecae0] hover:text-white shrink-0 touch-manipulation transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Tactical Hint Context Card */}
          {!hintLoading && hintDetails && hintArrow && hintDetails.fen === currentFen && !currentChess.game_over() && (
            <div className="px-1.5 sm:px-0">
              <div className="rounded-xl bg-[#1a2227] border border-[#00d4ff]/50 px-3 py-2.5 shadow-lg space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-[#00d4ff] text-[#0c1418] font-mono text-[11px] font-extrabold flex items-center gap-1 shrink-0">
                      <Lightbulb className="w-3 h-3 fill-current" />
                      HINT
                    </span>
                    <span className="font-mono text-xs font-bold text-white truncate">
                      {hintDetails.san}
                    </span>
                    <span className="font-mono text-[11px] text-[#00d4ff] font-semibold tabular-nums shrink-0">
                      ({formatEvalDisplay(hintDetails.scoreCp, hintDetails.mate)})
                    </span>
                    <span className="font-mono text-[10px] text-[#8ecae0] bg-[#00d4ff]/15 px-1.5 py-0.5 rounded shrink-0">
                      Depth {hintDetails.depth}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {isBoardInteractive && (
                      <button
                        type="button"
                        onClick={() => {
                          const promo = formatUciMoveToSan(currentFen, hintDetails.from, hintDetails.to).promotion;
                          handleHumanMove(hintDetails.from, hintDetails.to, promo);
                          clearHintState();
                        }}
                        className="px-2.5 py-1 rounded-md bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-[11px] font-bold transition-colors touch-manipulation"
                      >
                        Play Move
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={clearHintState}
                      className="w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center text-[#9e9a92] hover:text-white touch-manipulation"
                      aria-label="Dismiss hint"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-[#d6d3cc] leading-relaxed">
                  {getTacticalHintExplanation(
                    currentFen,
                    hintDetails.from,
                    hintDetails.to,
                    hintDetails.scoreCp,
                    hintDetails.mate,
                    hintDetails.depth,
                    mode === 'pvb' ? pvbBot.rating : 3650
                  )}
                  {hintDetails.pvSan ? ` · Line: ${hintDetails.pvSan}` : ''}
                </p>
              </div>
            </div>
          )}

          {/* Click-to-Inspect Move Quality & Best Move Arrow Insight Card */}
          {inspectedArrowOpen && activeBestArrow && (!hintArrow || hintDetails?.fen !== currentFen) && !currentChess.game_over() && (() => {
            const arrowMoveInfo = formatUciMoveToSan(
              currentFen,
              activeBestArrow.from,
              activeBestArrow.to
            );
            const pvMovesForFen =
              bestMoveArrow && bestMoveArrow.fen === currentFen
                ? bestMoveArrow.pvMoves
                : latestEvalByFenRef.current.get(currentFen)?.topMoves[0]?.pv;
            const pvSan = formatPvToSan(currentFen, pvMovesForFen, 4);
            const qMeta = effectiveMoveAnalysis
              ? CLASSIFICATION_META[effectiveMoveAnalysis.classification]
              : currentMoveBadge
                ? CLASSIFICATION_META[currentMoveBadge]
                : null;
            const playedLabel = activeLastMoveRecord
              ? `${activeLastMoveRecord.moveNumber}.${activeLastMoveRecord.color === 'b' ? '..' : ''} ${activeLastMoveRecord.san}`
              : 'Starting Position';

            return (
              <div
                key={inspectedArrowPulse}
                className="px-1.5 sm:px-0"
              >
                <div className="rounded-xl bg-[#24221f] border border-[#00d4ff]/45 px-3 py-2.5 shadow-lg space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                      {qMeta ? (
                        <span
                          style={{ backgroundColor: qMeta.color }}
                          className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] font-extrabold shrink-0 ${
                            qMeta.key === 'great' || qMeta.key === 'blunder'
                              ? 'text-white'
                              : 'text-[#111]'
                          }`}
                        >
                          {qMeta.symbol} {qMeta.label}
                        </span>
                      ) : activeLastMoveRecord ? (
                        <span className="px-1.5 py-0.5 rounded-md bg-white/10 font-mono text-[10px] font-semibold text-[#c9c5bd] shrink-0">
                          Analyzing…
                        </span>
                      ) : null}
                      <span className="font-mono text-xs font-bold text-white truncate">
                        {playedLabel}
                      </span>
                      <span className="text-[#6e6a62] text-xs">·</span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#00d4ff] shrink-0">
                        Best: {arrowMoveInfo.san}
                      </span>
                      <span className="font-mono text-[11px] text-[#c9c5bd] tabular-nums shrink-0">
                        ({evalText})
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {arrowMoveInfo.isLegal && isBoardInteractive && (
                        <button
                          type="button"
                          onClick={() =>
                            handleHumanMove(
                              activeBestArrow.from,
                              activeBestArrow.to,
                              arrowMoveInfo.promotion
                            )
                          }
                          className="px-2 py-1 rounded-md bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-[11px] font-bold transition-colors touch-manipulation"
                        >
                          Play
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setInspectedArrowOpen(false)}
                        className="w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center text-[#9e9a92] hover:text-white touch-manipulation"
                        aria-label="Close arrow insight"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#d6d3cc] leading-relaxed">
                    {effectiveMoveAnalysis?.commentary
                      ? `${effectiveMoveAnalysis.commentary} `
                      : ''}
                    {arrowMoveInfo.isLegal
                      ? `Arrow suggests ${arrowMoveInfo.san} (${evalText})${pvSan ? ` · Line: ${pvSan}` : ''}.`
                      : `Updating engine recommendation for current position (${evalText})…`}
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Interactive Study Variation / "Return to Game Line" Banner */}
          {studyBranch && (
            <div className="px-1.5 sm:px-0">
              <div className="bg-[#00d4ff]/10 border border-[#00d4ff]/35 rounded-xl px-2.5 py-2 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <GitBranch className="w-3.5 h-3.5 text-[#00d4ff] shrink-0" />
                    <span className="text-xs font-semibold text-[#e6f9ff] truncate">
                      Study Line · {studyBranch.moves.length} move
                      {studyBranch.moves.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedArrowOpen(false);
                        if (studyBranch.viewOffset > 1) {
                          setStudyBranch({
                            ...studyBranch,
                            viewOffset: studyBranch.viewOffset - 1,
                          });
                        } else {
                          handleReturnToGameLine();
                        }
                      }}
                      className="w-7 h-7 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dedbd4] touch-manipulation"
                      title="Previous study move"
                      aria-label="Previous study move"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={studyBranch.viewOffset >= studyBranch.moves.length}
                      onClick={() => {
                        setInspectedArrowOpen(false);
                        setStudyBranch({
                          ...studyBranch,
                          viewOffset: Math.min(
                            studyBranch.moves.length,
                            studyBranch.viewOffset + 1
                          ),
                        });
                      }}
                      className="w-7 h-7 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 disabled:opacity-30 flex items-center justify-center text-[#dedbd4] touch-manipulation"
                      title="Next study move"
                      aria-label="Next study move"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReturnToGameLine}
                      className="px-2.5 py-1.5 rounded-lg bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap touch-manipulation"
                    >
                      <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Return to Game Line</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 overflow-x-auto thin-scrollbar pb-0.5">
                  {studyBranch.moves.map((bm, idx) => {
                    const offset = idx + 1;
                    const active = offset === studyBranch.viewOffset;
                    const showNum = bm.color === 'w' || idx === 0;
                    return (
                      <React.Fragment key={`${bm.ply}-${bm.uci}-${idx}`}>
                        {showNum && (
                          <span className="font-mono text-[10px] text-[#8ecae0] shrink-0 tabular-nums">
                            {bm.moveNumber}.{bm.color === 'b' ? '..' : ''}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setInspectedArrowOpen(false);
                            setStudyBranch({ ...studyBranch, viewOffset: offset });
                          }}
                          className={`px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[#00d4ff] text-[#0c1418]'
                              : 'bg-[#1b1a17]/80 text-[#d8f3ff] hover:bg-[#1b1a17]'
                          }`}
                        >
                          {bm.san}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Horizontal Scrollable Move List */}
          <div className="px-1.5 sm:px-0">
            <MoveStrip
              moves={moves}
              viewPly={studyBranch ? studyBranch.anchorPly : viewPly}
              onSelectPly={handleSelectMainPly}
              analyzedMoves={reviewSummary?.moves}
            />
          </div>

          {/* Return to Live Tip prompt when viewing past moves in PvB/BvB */}
          {!isAtLiveTip && !studyBranch && mode !== 'analysis' && (
            <div className="px-1.5 sm:px-0">
              <button
                type="button"
                onClick={() => handleSelectMainPly(moves.length)}
                className="w-full py-2 rounded-xl bg-[#00d4ff]/15 border border-[#00d4ff]/40 text-xs font-semibold text-[#00d4ff] hover:bg-[#00d4ff]/20 transition-colors touch-manipulation"
              >
                Viewing move {viewPly} of {moves.length} · Tap to return to live game
              </button>
            </div>
          )}

          {/* Play vs Bot From Current Inspected / PGN / Study Position */}
          {canShowPlayFromHere && (
            <div className="px-1.5 sm:px-0">
              <button
                type="button"
                onClick={() => setPlayFromHereOpen(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-[#262421] hover:bg-[#302d29] border border-[#00d4ff]/40 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors touch-manipulation shadow-sm"
              >
                <Swords className="w-4 h-4 text-[#00d4ff] shrink-0" />
                <span>Play Bot From Here</span>
              </button>
            </div>
          )}
        </section>

        {/* Right Column: Action Controls, AI Clash Bar, Coach Commentary & Desktop Move Sheet */}
        <aside className="flex flex-col gap-3 w-full max-w-[520px] mx-auto lg:max-w-none px-1.5 sm:px-0">
          {/* Quick Board Actions Row */}
          <div className="bg-[#262421] border border-white/8 rounded-xl p-1.5 sm:p-2 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="min-h-[40px] py-2 px-2 rounded-lg bg-[#1b1a17] hover:bg-white/8 text-xs font-medium text-[#e5e2dc] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
              title="Flip Board"
            >
              <FlipVertical2 className="w-3.5 h-3.5" />
              <span>Flip</span>
            </button>

            <button
              type="button"
              onClick={handleToggleEvalBar}
              className={`min-h-[40px] py-2 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation ${
                effectiveShowEvalBar
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] ring-1 ring-[#00d4ff]/45'
                  : 'bg-[#1b1a17] hover:bg-white/8 text-[#e5e2dc]'
              }`}
              title="Toggle Evaluation Bar"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Eval</span>
            </button>

            <button
              type="button"
              onClick={handleHint}
              className={`min-h-[40px] py-2 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation ${
                hintLoading
                  ? 'bg-[#00d4ff]/25 text-[#00d4ff] ring-1 ring-[#00d4ff]/60 animate-pulse'
                  : hintArrow
                    ? 'bg-[#00d4ff]/20 text-[#00d4ff] ring-1 ring-[#00d4ff]/45'
                    : 'bg-[#1b1a17] hover:bg-white/8 text-[#e5e2dc]'
              }`}
              title={
                hintLoading
                  ? 'Computing deep tactical hint… Tap to cancel'
                  : hintArrow
                    ? 'Hide Engine Hint'
                    : 'Show Deep Tactical Hint (Depth 18)'
              }
            >
              {hintLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 text-[#00d4ff] animate-spin shrink-0" />
                  <span className="font-mono text-[11px] font-bold">
                    {hintDepth > 0 ? `D${hintDepth}…` : 'Thinking…'}
                  </span>
                </>
              ) : (
                <>
                  <Lightbulb
                    className={`w-3.5 h-3.5 ${
                      hintArrow ? 'text-[#00d4ff] fill-[#00d4ff]/30' : 'text-[#00d4ff]'
                    }`}
                  />
                  <span>Hint{hintDepth && hintArrow ? ` (D${hintDepth})` : ''}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleLines}
              className={`min-h-[40px] py-2 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation ${
                effectiveShowAnalysisArrow
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] ring-1 ring-[#00d4ff]/45'
                  : 'bg-[#1b1a17] hover:bg-white/8 text-[#e5e2dc]'
              }`}
              title="Toggle Live Best-Move Arrow"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Lines</span>
            </button>

            {mode === 'pvb' && !gameOverDetails?.isOver ? (
              <button
                type="button"
                onClick={handleResign}
                className="min-h-[40px] py-2 px-2 rounded-lg bg-[#ef4444]/12 hover:bg-[#ef4444]/22 border border-[#ef4444]/30 text-xs font-semibold text-[#fca5a5] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
                title="Resign current match"
              >
                <Flag className="w-3.5 h-3.5 text-[#ef4444]" />
                <span>Resign</span>
              </button>
            ) : mode === 'bvb' ? (
              <button
                type="button"
                onClick={() => setClashPaused((p) => !p)}
                className="min-h-[40px] py-2 px-2 rounded-lg bg-[#00d4ff] text-[#0c1418] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
              >
                {clashPaused ? (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleUndo}
                disabled={
                  !studyBranch &&
                  (moves.length === 0 || botThinking || Boolean(resignedBy) || Boolean(timeOutLoser))
                }
                className="min-h-[40px] py-2 px-2 rounded-lg bg-[#1b1a17] hover:bg-white/8 disabled:opacity-35 text-xs font-medium text-[#e5e2dc] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
                title="Undo Move"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
            )}

            {mode === 'pvb' && !gameOverDetails?.isOver ? (
              <button
                type="button"
                onClick={handleUndo}
                disabled={
                  !studyBranch &&
                  (moves.length === 0 || botThinking || Boolean(resignedBy) || Boolean(timeOutLoser))
                }
                className="min-h-[40px] py-2 px-2 rounded-lg bg-[#1b1a17] hover:bg-white/8 disabled:opacity-35 text-xs font-medium text-[#e5e2dc] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
                title="Undo Move"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleQuickRestart}
                className="min-h-[40px] py-2 px-2 rounded-lg bg-[#1b1a17] hover:bg-white/8 text-xs font-medium text-[#e5e2dc] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
                title="Reset Match"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Mobile quick Game Review & Share PGN triggers */}
          {moves.length > 0 && (
            <div className="md:hidden grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleRunGameReview()}
                className="min-h-[42px] py-2.5 px-3 rounded-xl bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
              >
                <BarChart3 className="w-4 h-4 shrink-0" />
                <span>Game Review</span>
              </button>
              <button
                type="button"
                onClick={handleSharePgn}
                className="min-h-[42px] py-2.5 px-3 rounded-xl bg-[#262421] hover:bg-[#302d29] border border-white/10 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
              >
                <Share2 className="w-4 h-4 text-[#00d4ff] shrink-0" />
                <span>Share PGN</span>
              </button>
            </div>
          )}

          {/* Bot vs. Bot AI Clash Speed & Controls */}
          {mode === 'bvb' && (
            <div className="bg-[#262421] border border-white/8 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white">AI Clash Speed</span>
                <span className="font-mono text-[11px] text-[#9e9a92]">
                  {whiteBot.rating} vs {blackBot.rating}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-[#1b1a17] p-1 rounded-lg border border-white/8">
                {(['0.5x', '1x', '2x', 'instant'] as ClashSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setClashSpeed(spd)}
                    className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold transition-colors whitespace-nowrap touch-manipulation ${
                      clashSpeed === spd
                        ? 'bg-[#00d4ff] text-[#0c1418]'
                        : 'text-[#b8b4ac] hover:text-white'
                    }`}
                  >
                    {spd === 'instant' ? 'Instant' : spd}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Coach Commentary / Review Callout (shown when reviewing or after moves) */}
          {(currentMoveAnalysis || reviewSummary) && (
            <div className="bg-[#262421] border border-white/8 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">Coach Commentary</span>
                {reviewSummary && (
                  <button
                    type="button"
                    onClick={() => setReviewOpen(true)}
                    className="text-[11px] font-semibold text-[#00d4ff] hover:underline"
                  >
                    Summary ({reviewSummary.white.accuracy}% · {reviewSummary.black.accuracy}%)
                  </button>
                )}
              </div>

              {/* Category quick-cycler when user clicked a Move Quality row/count in Game Review */}
              {reviewCategoryFilter && reviewCategoryFilter.plies.length > 0 && !studyBranch && (() => {
                const fMeta = CLASSIFICATION_META[reviewCategoryFilter.classification];
                const activeIdx = reviewCategoryFilter.plies.indexOf(viewPly);
                const sideText =
                  reviewCategoryFilter.color === 'w'
                    ? 'White'
                    : reviewCategoryFilter.color === 'b'
                      ? 'Black'
                      : 'All';
                return (
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#1b1a17] border border-white/10">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        style={{ backgroundColor: fMeta.color }}
                        className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-extrabold shrink-0 ${
                          fMeta.key === 'great' || fMeta.key === 'blunder'
                            ? 'text-white'
                            : 'text-[#111]'
                        }`}
                      >
                        {fMeta.symbol}
                      </span>
                      <span className="text-[11px] font-semibold text-[#e5e2dc] truncate">
                        {sideText} {fMeta.label}s
                      </span>
                      <span className="font-mono text-[10px] text-[#9e9a92] tabular-nums shrink-0">
                        {activeIdx >= 0 ? `${activeIdx + 1}/${reviewCategoryFilter.plies.length}` : `(${reviewCategoryFilter.plies.length})`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {reviewCategoryFilter.plies.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCycleCategoryMove(-1)}
                            className="w-7 h-7 rounded-md bg-[#262421] hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dedbd4] touch-manipulation"
                            aria-label="Previous move in category"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCycleCategoryMove(1)}
                            className="w-7 h-7 rounded-md bg-[#262421] hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dedbd4] touch-manipulation"
                            aria-label="Next move in category"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setReviewCategoryFilter(null)}
                        className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center text-[#8b877f] hover:text-white touch-manipulation"
                        aria-label="Clear category filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {effectiveMoveAnalysis &&
              (!studyBranch || showLiveBadges || inspectedArrowOpen) ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        backgroundColor:
                          CLASSIFICATION_META[effectiveMoveAnalysis.classification].color,
                      }}
                      className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-extrabold ${
                        effectiveMoveAnalysis.classification === 'great' ||
                        effectiveMoveAnalysis.classification === 'blunder'
                          ? 'text-white'
                          : 'text-[#111]'
                      }`}
                    >
                      {CLASSIFICATION_META[effectiveMoveAnalysis.classification].symbol}{' '}
                      {CLASSIFICATION_META[effectiveMoveAnalysis.classification].label}
                    </span>
                    <span className="font-mono text-[11px] text-[#9e9a92] tabular-nums">
                      Move {Math.ceil(effectiveMoveAnalysis.ply / 2)}
                      {studyBranch ? ' · Study' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-[#e5e2dc] leading-relaxed">
                    {effectiveMoveAnalysis.commentary}
                  </p>
                  {studyBranch && (
                    <p className="text-[11px] text-[#9e9a92]">
                      Tap{' '}
                      <button
                        type="button"
                        onClick={handleReturnToGameLine}
                        className="text-[#00d4ff] font-semibold hover:underline"
                      >
                        Return to Game Line
                      </button>{' '}
                      to resume main match commentary.
                    </p>
                  )}
                </div>
              ) : studyBranch ? (
                <p className="text-xs text-[#9e9a92]">
                  Exploring a study variation with live Stockfish eval and best-move arrows. Tap{' '}
                  <button
                    type="button"
                    onClick={handleReturnToGameLine}
                    className="text-[#00d4ff] font-semibold hover:underline"
                  >
                    Return to Game Line
                  </button>{' '}
                  to resume match commentary.
                </p>
              ) : (
                <p className="text-xs text-[#9e9a92]">
                  Tap any move in the move list or click the best-move arrow to inspect Move Quality and Coach Commentary.
                </p>
              )}
            </div>
          )}

          {/* Engine Readout, Deep Analysis Unlock & Theme Selector Card */}
          <div className="bg-[#262421] border border-white/8 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-sm font-bold text-[#00d4ff] tabular-nums">
                  {evalText}
                </span>
                <span className="text-xs text-[#9e9a92] truncate">
                  {hintLoading
                    ? `Searching Depth ${hintDepth || '…'} / 18 (Tactical Hint)…`
                    : liveEval.bestMoveUci
                      ? `Best: ${liveEval.bestMoveUci}`
                      : 'Evaluating…'}
                  {liveEval.depth > 0 && !hintLoading ? ` · Depth ${liveEval.depth}` : ''}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#9e9a92] whitespace-nowrap">
                {mode === 'pvb'
                  ? `vs ${pvbBot.rating} Elo`
                  : mode === 'bvb'
                    ? 'AI Clash'
                    : mode === 'puzzle'
                      ? 'Puzzle Mode'
                      : mode === 'endgame'
                        ? `Endgame · ${activeEndgame?.botElo ?? 2200}`
                        : 'Analysis'}
              </span>
            </div>

            {/* MultiPV top lines when Depth 22 Deep Analysis is unlocked */}
            {isPro && liveEval.topMoves.length > 0 && (
              <div className="space-y-1 pt-1 border-t border-white/8">
                {liveEval.topMoves.slice(0, 3).map((cand, idx) => (
                  <div
                    key={`${cand.uci}-${idx}`}
                    className="flex items-center justify-between gap-2 text-[11px] font-mono"
                  >
                    <span className="text-[#9e9a92] truncate">
                      <span className="text-[#00d4ff] font-bold mr-1.5">#{idx + 1}</span>
                      {cand.pv.slice(0, 5).join(' ')}
                    </span>
                    <span className="text-white font-semibold tabular-nums shrink-0">
                      {formatEvalDisplay(cand.scoreCp, cand.mate)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* HilltopAds Deep Analysis (Depth 22) Unlock */}
            <DeepAnalysisUnlockCard
              unlocked={isPro}
              onUnlock={handleTriggerAdUnlock}
              adUrl={HILLTOP_DIRECT_AD_URL}
              compact
            />
          </div>

          {/* Desktop 2-Column Move Table (hidden on compact mobile to preserve one-screen ergonomics) */}
          <div className="hidden lg:flex flex-col bg-[#262421] border border-white/8 rounded-xl overflow-hidden max-h-[340px]">
            <div className="px-3.5 py-2.5 border-b border-white/8 flex items-center justify-between">
              <span className="text-xs font-semibold text-white">Move Sheet</span>
              <span className="font-mono text-[11px] text-[#9e9a92] tabular-nums">
                {moves.length} plies
              </span>
            </div>

            <div className="flex-1 overflow-y-auto thin-scrollbar p-2 space-y-0.5">
              {pairedMoves.length === 0 ? (
                <p className="text-xs text-[#8b877f] text-center py-8">
                  Make a move on the board or import a PGN/FEN to begin.
                </p>
              ) : (
                pairedMoves.map((pair) => {
                  const wAnalyzed = pair.white
                    ? reviewSummary?.moves.find((am) => am.ply === pair.white?.ply)
                    : undefined;
                  const bAnalyzed = pair.black
                    ? reviewSummary?.moves.find((am) => am.ply === pair.black?.ply)
                    : undefined;
                  const wMeta = wAnalyzed
                    ? CLASSIFICATION_META[wAnalyzed.classification]
                    : null;
                  const bMeta = bAnalyzed
                    ? CLASSIFICATION_META[bAnalyzed.classification]
                    : null;

                  return (
                    <div
                      key={pair.moveNumber}
                      className="grid grid-cols-[36px_1fr_1fr] items-center gap-1 text-xs"
                    >
                      <span className="font-mono text-[11px] text-[#7c7870] px-1.5 tabular-nums">
                        {pair.moveNumber}.
                      </span>
                      {pair.white ? (
                        <button
                          type="button"
                          onClick={() => handleSelectMainPly(pair.white!.ply)}
                          className={`px-2 py-1.5 rounded-md font-mono text-left flex items-center justify-between transition-colors ${
                            (studyBranch ? studyBranch.anchorPly : viewPly) === pair.white.ply
                              ? 'bg-[#00d4ff]/20 text-[#00d4ff]'
                              : 'text-[#e5e2dc] hover:bg-white/6'
                          }`}
                        >
                          <span>{pair.white.san}</span>
                          {wMeta && wMeta.key !== 'good' && (
                            <span
                              style={{ color: wMeta.color }}
                              className="font-bold text-[11px]"
                            >
                              {wMeta.symbol}
                            </span>
                          )}
                        </button>
                      ) : (
                        <span className="px-2 py-1.5 text-[#5c5953]">...</span>
                      )}

                      {pair.black ? (
                        <button
                          type="button"
                          onClick={() => handleSelectMainPly(pair.black!.ply)}
                          className={`px-2 py-1.5 rounded-md font-mono text-left flex items-center justify-between transition-colors ${
                            (studyBranch ? studyBranch.anchorPly : viewPly) === pair.black.ply
                              ? 'bg-[#00d4ff]/20 text-[#00d4ff]'
                              : 'text-[#e5e2dc] hover:bg-white/6'
                          }`}
                        >
                          <span>{pair.black.san}</span>
                          {bMeta && bMeta.key !== 'good' && (
                            <span
                              style={{ color: bMeta.color }}
                              className="font-bold text-[11px]"
                            >
                              {bMeta.symbol}
                            </span>
                          )}
                        </button>
                      ) : (
                        <span />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </aside>
      </main>

      {/* Modals */}
      <GameSetupModal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        currentMode={mode}
        currentPlayerSide={playerSideChoice}
        currentPvbBot={pvbBot}
        currentWhiteBot={whiteBot}
        currentBlackBot={blackBot}
        currentTimeControl={timeControl}
        isPro={isPro}
        onTriggerAdUnlock={handleTriggerAdUnlock}
        onOpenPuzzles={() => setTrainingModal({ open: true, tab: 'puzzles' })}
        onOpenEndgames={() => setTrainingModal({ open: true, tab: 'endgames' })}
        onStartGame={handleStartGame}
      />

      <TrainingModal
        open={trainingModal.open}
        initialTab={trainingModal.tab}
        onClose={() => setTrainingModal((prev) => ({ ...prev, open: false }))}
        puzzleStats={puzzleStats}
        endgameProgress={endgameProgress}
        activePuzzleId={mode === 'puzzle' ? activePuzzle?.id ?? null : null}
        activeEndgameId={mode === 'endgame' ? activeEndgame?.id ?? null : null}
        onSelectPuzzle={handleSelectPuzzle}
        onSelectEndgame={handleSelectEndgame}
      />

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        currentFen={currentFen}
        currentPgn={currentPgn}
        onImport={handleImport}
      />

      <PlayFromHereModal
        open={playFromHereOpen}
        onClose={() => setPlayFromHereOpen(false)}
        turnToMove={currentTurn}
        positionSummary={playFromHereSummary}
        openingLabel={
          currentOpening ? `${currentOpening.eco} · ${currentOpening.name}` : null
        }
        defaultBot={pvbBot}
        defaultTimeControl={timeControl}
        isPro={isPro}
        onTriggerAdUnlock={handleTriggerAdUnlock}
        onConfirm={handlePlayBotFromHere}
      />

      <GameReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        isRunning={isReviewRunning}
        progress={reviewProgress}
        summary={reviewSummary}
        selectedPly={studyBranch ? studyBranch.anchorPly : viewPly}
        onSelectPly={handleSelectMainPly}
        onJumpToCategory={handleJumpToCategory}
        onCancelReview={handleCancelReview}
        deepAnalysisUnlocked={isPro}
        onUnlockDeepAnalysis={handleTriggerAdUnlock}
        onRerunDeepReview={() => handleRunGameReview(true)}
        canSharePgn={moves.length > 0}
        onSharePgn={handleSharePgn}
        adUrl={HILLTOP_DIRECT_AD_URL}
      />

      <AdVerificationModal
        open={adModalOpen}
        onClose={() => setAdModalOpen(false)}
        onSuccess={handleAdVerificationSuccess}
        adUrl={HILLTOP_DIRECT_AD_URL}
      />

      <SimulatedVideoAdModal
        open={testAdModalState.open}
        onClose={() => setTestAdModalState((prev) => ({ ...prev, open: false }))}
        analysisCount={testAdModalState.count}
      />

      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenNewMatch={() => setSetupOpen(true)}
        onOpenPuzzles={() => setTrainingModal({ open: true, tab: 'puzzles' })}
        onOpenEndgames={() => setTrainingModal({ open: true, tab: 'endgames' })}
        puzzleSolvedCount={puzzleStats.solvedIds.length}
        puzzleTotalCount={CURATED_PUZZLES.length}
        endgameCompletedCount={endgameProgress.completedIds.length}
        endgameTotalCount={ENDGAME_DRILLS.length}
        onOpenImport={() => setImportOpen(true)}
        onOpenGameReview={() => handleRunGameReview()}
        canRunReview={moves.length > 0}
        canResign={mode === 'pvb' && !gameOverDetails?.isOver}
        onResign={handleResign}
        showEvalBar={effectiveShowEvalBar}
        onToggleEvalBar={handleToggleEvalBar}
        showLiveBadges={showLiveBadges}
        onToggleLiveBadges={() => setShowLiveBadges((v) => !v)}
        muted={muted}
        onToggleMute={toggleMute}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        soundPack={soundPack}
        onSelectSoundPack={handleSoundPackChange}
        themeKey={themeKey}
        onSelectTheme={setThemeKey}
        pieceStyle={pieceStyle}
        onSelectPieceStyle={handleSelectPieceStyle}
        isPro={isPro}
        proRemainingMinutes={proRemainingMinutes}
        onTriggerAdUnlock={handleTriggerAdUnlock}
        engineStatus={engineStatus}
        onRetryStockfish={() => {
          stockfishService.retryStockfish().catch(() => {});
        }}
      />

      {toast && (
        <Toast
          message={toast.message}
          subtext={toast.subtext}
          onClose={() => setToast(null)}
        />
      )}

      <OfflineIndicator />
      </div>
    </PieceStyleProvider>
  );
}
