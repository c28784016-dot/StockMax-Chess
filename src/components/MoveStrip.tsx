import React, { useEffect, useRef } from 'react';
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  CLASSIFICATION_META,
  type AnalyzedMove,
  type GameMoveRecord,
} from '../types/chessApp';

interface MoveStripProps {
  moves: GameMoveRecord[];
  viewPly: number; // 0 = starting position, N = after Nth half-move
  onSelectPly: (ply: number) => void;
  analyzedMoves?: AnalyzedMove[] | null;
}

export const MoveStrip: React.FC<MoveStripProps> = ({
  moves,
  viewPly,
  onSelectPly,
  analyzedMoves,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeBtnRef.current && scrollerRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [viewPly, moves.length]);

  const analysisByPly = new Map<number, AnalyzedMove>();
  if (analyzedMoves) {
    for (const am of analyzedMoves) {
      analysisByPly.set(am.ply, am);
    }
  }

  return (
    <div className="bg-[#262421] border border-white/8 rounded-xl p-1.5 sm:p-2 flex items-center gap-2 select-none">
      {/* Stepper Controls (Mobile-friendly min 44px x 44px tap targets) */}
      <div className="flex items-center gap-1.5 shrink-0 border-r border-white/10 pr-2">
        <button
          type="button"
          onClick={() => onSelectPly(0)}
          disabled={viewPly === 0}
          className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 text-[#dedbd4] hover:text-white disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent disabled:pointer-events-none transition-all shadow-xs touch-manipulation"
          title="First move"
          aria-label="Jump to start"
        >
          <ChevronFirst className="w-5 h-5" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          onClick={() => onSelectPly(Math.max(0, viewPly - 1))}
          disabled={viewPly === 0}
          className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 text-[#dedbd4] hover:text-white disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent disabled:pointer-events-none transition-all shadow-xs touch-manipulation"
          title="Previous move"
          aria-label="Previous move"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          onClick={() => onSelectPly(Math.min(moves.length, viewPly + 1))}
          disabled={viewPly >= moves.length}
          className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 text-[#dedbd4] hover:text-white disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent disabled:pointer-events-none transition-all shadow-xs touch-manipulation"
          title="Next move"
          aria-label="Next move"
        >
          <ChevronRight className="w-5 h-5" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          onClick={() => onSelectPly(moves.length)}
          disabled={viewPly >= moves.length}
          className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#1d1b18] hover:bg-[#34312c] active:bg-[#403c35] border border-white/8 text-[#dedbd4] hover:text-white disabled:opacity-25 disabled:bg-[#181715] disabled:border-transparent disabled:pointer-events-none transition-all shadow-xs touch-manipulation"
          title="Latest move"
          aria-label="Jump to latest move"
        >
          <ChevronLast className="w-5 h-5" strokeWidth={2.25} />
        </button>
      </div>

      {/* Horizontal Scrollable Move Strip */}
      <div
        ref={scrollerRef}
        className="flex-1 overflow-x-auto thin-scrollbar flex items-center gap-1 py-0.5 px-1"
      >
        {moves.length === 0 ? (
          <span className="text-xs text-[#8b877f] px-2 whitespace-nowrap">
            Starting position — make a move
          </span>
        ) : (
          moves.map((m) => {
            const isActive = m.ply === viewPly;
            const analyzed = analysisByPly.get(m.ply);
            const meta = analyzed ? CLASSIFICATION_META[analyzed.classification] : null;
            const showNumber = m.color === 'w' || m.ply === 1;

            return (
              <React.Fragment key={m.ply}>
                {showNumber && (
                  <span className="font-mono text-[11px] text-[#7c7870] pl-1 shrink-0 tabular-nums">
                    {m.moveNumber}.{m.color === 'b' ? '..' : ''}
                  </span>
                )}
                <button
                  ref={isActive ? activeBtnRef : undefined}
                  type="button"
                  onClick={() => onSelectPly(m.ply)}
                  className={`px-2 py-1 rounded-md font-mono text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors touch-manipulation ${
                    isActive
                      ? 'bg-[#00d4ff]/20 text-[#00d4ff] ring-1 ring-[#00d4ff]/45'
                      : 'text-[#e5e2dc] hover:bg-white/8'
                  }`}
                >
                  <span>{m.san}</span>
                  {meta && meta.key !== 'good' && (
                    <span
                      style={{ color: meta.color }}
                      className="text-[11px] font-bold leading-none"
                    >
                      {meta.symbol}
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })
        )}
      </div>
    </div>
  );
};
