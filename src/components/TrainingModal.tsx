import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Flame,
  GraduationCap,
  Puzzle,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { CURATED_PUZZLES, getDailyPuzzle } from '../data/puzzles';
import { ENDGAME_DRILLS } from '../data/endgames';
import type {
  EndgameDrill,
  EndgameProgress,
  PuzzleDifficulty,
  PuzzleStats,
  TacticalPuzzle,
} from '../types/chessApp';

interface TrainingModalProps {
  open: boolean;
  initialTab: 'puzzles' | 'endgames';
  onClose: () => void;
  puzzleStats: PuzzleStats;
  endgameProgress: EndgameProgress;
  activePuzzleId: string | null;
  activeEndgameId: string | null;
  onSelectPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onSelectEndgame: (drill: EndgameDrill) => void;
}

const DIFFICULTY_META: Record<
  PuzzleDifficulty,
  { label: string; badgeClass: string }
> = {
  beginner: {
    label: 'Beginner',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  intermediate: {
    label: 'Intermediate',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  advanced: {
    label: 'Advanced',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
};

export const TrainingModal: React.FC<TrainingModalProps> = ({
  open,
  initialTab,
  onClose,
  puzzleStats,
  endgameProgress,
  activePuzzleId,
  activeEndgameId,
  onSelectPuzzle,
  onSelectEndgame,
}) => {
  const [tab, setTab] = useState<'puzzles' | 'endgames'>(initialTab);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | PuzzleDifficulty>('all');

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  const { puzzle: dailyPuzzle, dateKey } = useMemo(() => getDailyPuzzle(), []);
  const dailyCompleted = puzzleStats.dailyCompletedDates.includes(dateKey);

  const filteredPuzzles = useMemo(() => {
    if (difficultyFilter === 'all') return CURATED_PUZZLES;
    return CURATED_PUZZLES.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
      onClick={onClose}
    >
      <div
        className="bg-[#262421] border border-white/12 rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Chess Training Center"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#00d4ff]" />
            <h2 className="font-display text-lg font-bold text-white">Training Arena</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors touch-manipulation"
            aria-label="Close training modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 pt-3">
          <div className="grid grid-cols-2 gap-1.5 bg-[#1b1a17] p-1 rounded-xl border border-white/8">
            <button
              type="button"
              onClick={() => setTab('puzzles')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors touch-manipulation ${
                tab === 'puzzles'
                  ? 'bg-[#00d4ff] text-[#0c1418]'
                  : 'text-[#b8b4ac] hover:text-white'
              }`}
            >
              <Puzzle className="w-4 h-4 shrink-0" />
              <span>Tactical Puzzles</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('endgames')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors touch-manipulation ${
                tab === 'endgames'
                  ? 'bg-[#00d4ff] text-[#0c1418]'
                  : 'text-[#b8b4ac] hover:text-white'
              }`}
            >
              <Swords className="w-4 h-4 shrink-0" />
              <span>Endgame Drills</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto thin-scrollbar">
          {tab === 'puzzles' ? (
            <>
              {/* Streak & Solved Summary */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#1b1a17] border border-white/8 rounded-xl px-3 py-2 text-center">
                  <p className="text-[10px] font-semibold text-[#9e9a92]">Solved</p>
                  <p className="font-mono text-sm font-bold text-white tabular-nums mt-0.5">
                    {puzzleStats.solvedIds.length}/{CURATED_PUZZLES.length}
                  </p>
                </div>
                <div className="bg-[#1b1a17] border border-white/8 rounded-xl px-3 py-2 text-center">
                  <p className="text-[10px] font-semibold text-[#9e9a92] flex items-center justify-center gap-1">
                    <Flame className="w-3 h-3 text-amber-400" />
                    <span>Streak</span>
                  </p>
                  <p className="font-mono text-sm font-bold text-amber-300 tabular-nums mt-0.5">
                    {puzzleStats.currentStreak}
                  </p>
                </div>
                <div className="bg-[#1b1a17] border border-white/8 rounded-xl px-3 py-2 text-center">
                  <p className="text-[10px] font-semibold text-[#9e9a92] flex items-center justify-center gap-1">
                    <Trophy className="w-3 h-3 text-[#00d4ff]" />
                    <span>Best</span>
                  </p>
                  <p className="font-mono text-sm font-bold text-[#00d4ff] tabular-nums mt-0.5">
                    {puzzleStats.bestStreak}
                  </p>
                </div>
              </div>

              {/* Daily Challenge Card */}
              <div className="rounded-xl bg-gradient-to-br from-[#00d4ff]/15 via-[#1b1a17] to-[#1b1a17] border border-[#00d4ff]/40 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-[#00d4ff] text-[#0c1418] font-mono text-[10px] font-extrabold flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3" />
                      DAILY
                    </span>
                    <span className="text-xs font-bold text-white truncate">
                      {dailyPuzzle.title}
                    </span>
                  </div>
                  {dailyCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-[#8ecae0] shrink-0">
                      {dateKey}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#c7c3ba]">
                  {dailyPuzzle.theme} · Rating {dailyPuzzle.rating}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPuzzle(dailyPuzzle, true);
                    onClose();
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{dailyCompleted ? 'Replay Daily Puzzle' : 'Solve Daily Puzzle'}</span>
                </button>
              </div>

              {/* Difficulty Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto thin-scrollbar pb-0.5">
                {(
                  [
                    { key: 'all', label: 'All Tactics' },
                    { key: 'beginner', label: 'Beginner' },
                    { key: 'intermediate', label: 'Intermediate' },
                    { key: 'advanced', label: 'Advanced' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setDifficultyFilter(item.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors touch-manipulation ${
                      difficultyFilter === item.key
                        ? 'bg-white text-[#161512]'
                        : 'bg-[#1b1a17] text-[#b8b4ac] hover:text-white border border-white/8'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Curated Puzzle List */}
              <div className="space-y-2">
                {filteredPuzzles.map((p) => {
                  const isSolved = puzzleStats.solvedIds.includes(p.id);
                  const isCurrent = activePuzzleId === p.id;
                  const diff = DIFFICULTY_META[p.difficulty];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPuzzle(p, false);
                        onClose();
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-colors touch-manipulation flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-[#00d4ff]/12 border-[#00d4ff]/60'
                          : 'bg-[#1b1a17] hover:bg-[#22201c] border-white/8'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-white truncate">
                            {p.title}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${diff.badgeClass}`}
                          >
                            {diff.label}
                          </span>
                          <span className="font-mono text-[10px] text-[#9e9a92] tabular-nums">
                            {p.rating}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#a39f97] truncate">{p.theme}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                        {isSolved ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <span className="text-[11px] font-semibold text-[#00d4ff]">
                            Solve
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* Endgame Mastery Summary */}
              <div className="bg-[#1b1a17] border border-white/8 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-white">Endgame Mastery</p>
                  <p className="text-[11px] text-[#9e9a92]">
                    Spar live against Stockfish from theoretical positions
                  </p>
                </div>
                <span className="font-mono text-sm font-bold text-[#00d4ff] tabular-nums shrink-0">
                  {endgameProgress.completedIds.length}/{ENDGAME_DRILLS.length}
                </span>
              </div>

              {/* Drill List */}
              <div className="space-y-2">
                {ENDGAME_DRILLS.map((drill) => {
                  const isDone = endgameProgress.completedIds.includes(drill.id);
                  const isCurrent = activeEndgameId === drill.id;
                  const diff = DIFFICULTY_META[drill.difficulty];
                  return (
                    <button
                      key={drill.id}
                      type="button"
                      onClick={() => {
                        onSelectEndgame(drill);
                        onClose();
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors touch-manipulation space-y-1.5 ${
                        isCurrent
                          ? 'bg-[#00d4ff]/12 border-[#00d4ff]/60'
                          : 'bg-[#1b1a17] hover:bg-[#22201c] border-white/8'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          <span className="text-xs font-bold text-white truncate">
                            {drill.title}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${diff.badgeClass}`}
                          >
                            {diff.label}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              drill.goal === 'win'
                                ? 'bg-[#00d4ff]/15 text-[#00d4ff]'
                                : 'bg-amber-400/15 text-amber-300'
                            }`}
                          >
                            {drill.goal === 'win' ? 'Goal: Win' : 'Goal: Hold Draw'}
                          </span>
                        </div>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <span className="text-[11px] font-semibold text-[#00d4ff] shrink-0">
                            Train
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#c7c3ba]">{drill.subtitle}</p>
                      <p className="text-[10px] text-[#8b877f]">
                        {drill.category} · Opponent: Stockfish {drill.botElo}
                      </p>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
