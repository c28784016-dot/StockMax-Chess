import React, { useEffect, useState } from 'react';
import {
  X,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Eye,
  Share2,
} from 'lucide-react';
import {
  CLASSIFICATION_META,
  type GameReviewSummary,
  type MoveClassification,
} from '../types/chessApp';
import { DeepAnalysisUnlockCard } from './DeepAnalysisUnlockCard';
import { ADS_CONFIG, getAdDebugStatus, type AdDebugStatus } from '../config/adsConfig';

export interface ReviewCategorySelection {
  classification: MoveClassification;
  color: 'w' | 'b' | 'all';
  plies: number[];
}

interface GameReviewModalProps {
  open: boolean;
  onClose: () => void;
  isRunning: boolean;
  progress: { completed: number; total: number };
  summary: GameReviewSummary | null;
  selectedPly: number;
  onSelectPly: (ply: number) => void;
  onJumpToCategory?: (ply: number, selection: ReviewCategorySelection) => void;
  onCancelReview: () => void;
  deepAnalysisUnlocked: boolean;
  onUnlockDeepAnalysis: () => void;
  onRerunDeepReview: () => void;
  canSharePgn?: boolean;
  onSharePgn?: () => void;
  adUrl?: string;
}

const BREAKDOWN_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'mistake',
  'blunder',
];

export const GameReviewModal: React.FC<GameReviewModalProps> = ({
  open,
  onClose,
  isRunning,
  progress,
  summary,
  selectedPly,
  onSelectPly,
  onJumpToCategory,
  onCancelReview,
  deepAnalysisUnlocked,
  onUnlockDeepAnalysis,
  onRerunDeepReview,
  canSharePgn = false,
  onSharePgn,
  adUrl,
}) => {
  const [adDebug, setAdDebug] = useState<AdDebugStatus>(() => getAdDebugStatus());

  useEffect(() => {
    if (!open || !ADS_CONFIG.TEST_AD_MODE) return;
    setAdDebug(getAdDebugStatus());
    const interval = window.setInterval(() => {
      setAdDebug(getAdDebugStatus());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open, isRunning, summary]);

  if (!open) return null;

  const pct =
    progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  const currentAnalyzed = summary?.moves.find((m) => m.ply === selectedPly) ?? null;
  const currentMeta = currentAnalyzed
    ? CLASSIFICATION_META[currentAnalyzed.classification]
    : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#262421] border border-white/12 rounded-t-2xl sm:rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#00d4ff]" />
            <h2 className="font-display text-lg font-bold text-white">
              StockMax Game Review
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors"
            aria-label="Close game review modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto thin-scrollbar">
          {!isRunning && (
            <DeepAnalysisUnlockCard
              unlocked={deepAnalysisUnlocked}
              onUnlock={onUnlockDeepAnalysis}
              onReanalyze={onRerunDeepReview}
              canReanalyze={Boolean(summary && summary.totalPlies > 0)}
              adUrl={adUrl}
            />
          )}
          {isRunning ? (
            <div className="py-8 px-4 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#00d4ff]/15 border border-[#00d4ff]/40 mx-auto flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-[#00d4ff] animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Analyzing every move with engine...
                </p>
                <p className="font-mono text-xs text-[#a39f97] mt-1 tabular-nums">
                  Ply {progress.completed} of {progress.total} ({pct}%)
                </p>
              </div>
              <div className="w-full h-2.5 bg-[#161512] rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-[#00d4ff] transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <button
                type="button"
                onClick={onCancelReview}
                className="px-4 py-2 rounded-lg bg-[#1b1a17] hover:bg-white/10 text-xs font-semibold text-[#c7c3ba]"
              >
                Cancel Analysis
              </button>
            </div>
          ) : summary ? (
            <>
              {/* Accuracy % & Estimated Game Rating Header Cards */}
              <div className="grid grid-cols-2 gap-3">
                {/* White */}
                <div className="bg-[#1b1a17] border border-white/10 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#f3f2ef] border border-white/30" />
                      <span className="text-xs font-semibold text-white">White</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#9e9a92] tabular-nums">
                      ACPL {summary.white.avgCpLoss}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-2xl font-bold text-white tabular-nums">
                      {summary.white.accuracy}%
                    </span>
                    <span className="text-[11px] font-medium text-[#a39f97]">Accuracy</span>
                  </div>
                  <div className="pt-1.5 border-t border-white/8 flex items-center justify-between text-xs">
                    <span className="text-[#9e9a92]">Est. Rating</span>
                    <span className="font-mono font-bold text-[#00d4ff] tabular-nums">
                      {summary.white.estimatedRating}
                    </span>
                  </div>
                </div>

                {/* Black */}
                <div className="bg-[#1b1a17] border border-white/10 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#252320] border border-white/30" />
                      <span className="text-xs font-semibold text-white">Black</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#9e9a92] tabular-nums">
                      ACPL {summary.black.avgCpLoss}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-2xl font-bold text-white tabular-nums">
                      {summary.black.accuracy}%
                    </span>
                    <span className="text-[11px] font-medium text-[#a39f97]">Accuracy</span>
                  </div>
                  <div className="pt-1.5 border-t border-white/8 flex items-center justify-between text-xs">
                    <span className="text-[#9e9a92]">Est. Rating</span>
                    <span className="font-mono font-bold text-[#00d4ff] tabular-nums">
                      {summary.black.estimatedRating}
                    </span>
                  </div>
                </div>
              </div>

              {/* Move Breakdown Table (Clickable Move Quality Categories & Counts) */}
              <div className="bg-[#1b1a17] border border-white/10 rounded-xl overflow-hidden">
                <div className="grid grid-cols-[1fr_68px_68px] items-center px-3.5 py-2 border-b border-white/8 text-[11px] font-semibold text-[#9e9a92]">
                  <span>Move Quality · Tap to inspect</span>
                  <span className="text-center">White</span>
                  <span className="text-center">Black</span>
                </div>
                <div className="divide-y divide-white/6">
                  {BREAKDOWN_ORDER.map((cls) => {
                    const meta = CLASSIFICATION_META[cls];
                    const matchingMoves = summary.moves.filter(
                      (m) => m.classification === cls
                    );
                    const allPlies = matchingMoves.map((m) => m.ply);
                    const whitePlies = matchingMoves
                      .filter((m) => m.color === 'w')
                      .map((m) => m.ply);
                    const blackPlies = matchingMoves
                      .filter((m) => m.color === 'b')
                      .map((m) => m.ply);

                    const pickNextPly = (plies: number[]): number | null => {
                      if (plies.length === 0) return null;
                      const currentIdx = plies.indexOf(selectedPly);
                      if (currentIdx >= 0) {
                        return plies[(currentIdx + 1) % plies.length];
                      }
                      return plies[0];
                    };

                    const handleJump = (
                      plies: number[],
                      color: 'w' | 'b' | 'all'
                    ) => {
                      const target = pickNextPly(plies);
                      if (target === null) return;
                      if (onJumpToCategory) {
                        onJumpToCategory(target, {
                          classification: cls,
                          color,
                          plies,
                        });
                      } else {
                        onSelectPly(target);
                        onClose();
                      }
                    };

                    const isRowActive = allPlies.includes(selectedPly);
                    const isWhiteActive = whitePlies.includes(selectedPly);
                    const isBlackActive = blackPlies.includes(selectedPly);

                    return (
                      <div
                        key={cls}
                        className={`grid grid-cols-[1fr_68px_68px] items-center px-2.5 py-1.5 text-xs transition-colors ${
                          isRowActive ? 'bg-white/[0.04]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          disabled={allPlies.length === 0}
                          onClick={() => handleJump(allPlies, 'all')}
                          className={`flex items-center justify-between gap-2 px-1.5 py-1.5 rounded-lg text-left transition-colors touch-manipulation ${
                            allPlies.length > 0
                              ? 'hover:bg-white/8 active:bg-white/12 cursor-pointer'
                              : 'opacity-55 cursor-default'
                          }`}
                          title={
                            allPlies.length > 0
                              ? `Jump to ${meta.label} move (${allPlies.length})`
                              : `No ${meta.label} moves`
                          }
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              style={{ backgroundColor: meta.color }}
                              className={`w-6 h-5 rounded-md flex items-center justify-center font-mono text-[11px] font-extrabold shrink-0 ${
                                cls === 'great' || cls === 'blunder'
                                  ? 'text-white'
                                  : 'text-[#111]'
                              }`}
                            >
                              {meta.symbol}
                            </span>
                            <span className="font-medium text-[#e5e2dc] truncate">
                              {meta.label}
                            </span>
                          </div>
                          {allPlies.length > 0 && (
                            <ChevronRight className="w-3.5 h-3.5 text-[#8b877f] shrink-0" />
                          )}
                        </button>

                        <div className="flex justify-center">
                          {whitePlies.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleJump(whitePlies, 'w')}
                              className={`min-w-[38px] h-8 px-2 rounded-lg font-mono text-xs font-bold tabular-nums transition-all touch-manipulation border ${
                                isWhiteActive
                                  ? 'bg-[#00d4ff]/20 border-[#00d4ff] text-[#00d4ff]'
                                  : 'bg-[#262421] hover:bg-[#322f2b] border-white/12 text-white'
                              }`}
                              title={`Inspect White's ${meta.label} move${whitePlies.length > 1 ? 's' : ''}`}
                            >
                              {summary.white[cls]}
                            </button>
                          ) : (
                            <span className="font-mono text-xs text-[#625e57] tabular-nums">
                              0
                            </span>
                          )}
                        </div>

                        <div className="flex justify-center">
                          {blackPlies.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleJump(blackPlies, 'b')}
                              className={`min-w-[38px] h-8 px-2 rounded-lg font-mono text-xs font-bold tabular-nums transition-all touch-manipulation border ${
                                isBlackActive
                                  ? 'bg-[#00d4ff]/20 border-[#00d4ff] text-[#00d4ff]'
                                  : 'bg-[#262421] hover:bg-[#322f2b] border-white/12 text-white'
                              }`}
                              title={`Inspect Black's ${meta.label} move${blackPlies.length > 1 ? 's' : ''}`}
                            >
                              {summary.black[cls]}
                            </button>
                          ) : (
                            <span className="font-mono text-xs text-[#625e57] tabular-nums">
                              0
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Move AI Coach Commentary & Scrubber */}
              <div className="bg-[#1b1a17] border border-white/10 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    AI Coach Commentary
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPly(1)}
                      disabled={selectedPly <= 1}
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent flex items-center justify-center text-[#dedbd4] hover:text-white transition-all shadow-xs touch-manipulation"
                      aria-label="First analyzed move"
                    >
                      <ChevronFirst className="w-5 h-5" strokeWidth={2.25} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPly(Math.max(1, selectedPly - 1))}
                      disabled={selectedPly <= 1}
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent flex items-center justify-center text-[#dedbd4] hover:text-white transition-all shadow-xs touch-manipulation"
                      aria-label="Previous analyzed move"
                    >
                      <ChevronLeft className="w-5 h-5" strokeWidth={2.25} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPly(Math.min(summary.totalPlies, selectedPly + 1))
                      }
                      disabled={selectedPly >= summary.totalPlies}
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent flex items-center justify-center text-[#dedbd4] hover:text-white transition-all shadow-xs touch-manipulation"
                      aria-label="Next analyzed move"
                    >
                      <ChevronRight className="w-5 h-5" strokeWidth={2.25} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPly(summary.totalPlies)}
                      disabled={selectedPly >= summary.totalPlies}
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent flex items-center justify-center text-[#dedbd4] hover:text-white transition-all shadow-xs touch-manipulation"
                      aria-label="Last analyzed move"
                    >
                      <ChevronLast className="w-5 h-5" strokeWidth={2.25} />
                    </button>
                  </div>
                </div>

                {currentAnalyzed && currentMeta ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: currentMeta.color }}
                        className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-extrabold ${
                          currentMeta.key === 'great' || currentMeta.key === 'blunder'
                            ? 'text-white'
                            : 'text-[#111]'
                        }`}
                      >
                        {currentMeta.symbol} {currentMeta.label}
                      </span>
                      <span className="font-mono text-xs text-[#9e9a92] tabular-nums">
                        Ply {currentAnalyzed.ply}/{summary.totalPlies}
                      </span>
                    </div>
                    <p className="text-xs text-[#e5e2dc] leading-relaxed">
                      {currentAnalyzed.commentary}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[#9e9a92]">
                    Select a move using the arrows above to read move-by-move coaching.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-[#9e9a92] text-center py-6">
              Play or import a game with at least 1 move to run Game Review.
            </p>
          )}
        </div>

        <div className="p-4 border-t border-white/10 bg-[#1e1c19] space-y-2">
          <div className="flex items-center gap-2.5">
            {canSharePgn && onSharePgn && (
              <button
                type="button"
                onClick={onSharePgn}
                className="py-2.5 px-4 rounded-xl bg-[#262421] hover:bg-[#33302c] border border-white/12 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation"
              >
                <Share2 className="w-4 h-4 text-[#00d4ff]" />
                <span>Share PGN</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#00d4ff] hover:bg-[#33ddff] text-xs font-bold text-[#0c1418] flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
            >
              <Eye className="w-4 h-4" />
              <span>Inspect on Board</span>
            </button>
          </div>

          {ADS_CONFIG.TEST_AD_MODE && (
            <p className="text-[11px] font-mono text-[#8b877f] text-center tabular-nums truncate">
              Ad Test Counter: {adDebug.cycleCount}/{adDebug.analysesPerAd} · Cooldown: {adDebug.cooldownLabel}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
