import React from 'react';
import { formatEvalDisplay } from '../engine/reviewEngine';

interface EvalBarProps {
  scoreCp: number; // White perspective centipawns
  mate: number | null; // White perspective mate in N
  flipped: boolean;
  isEvaluating?: boolean;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  scoreCp,
  mate,
  flipped,
}) => {
  // Convert centipawns/mate to White fill percentage (5%..95%, or 0%/100% for mate)
  let whitePercent = 50;
  if (mate !== null) {
    whitePercent = mate > 0 ? 100 : 0;
  } else {
    // Logistic sigmoid mapping: +400cp -> ~85%, +100cp -> ~62%
    const clamped = Math.max(-1000, Math.min(1000, scoreCp));
    const winProb = 50 + 50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1);
    whitePercent = Math.max(4, Math.min(96, winProb));
  }

  const label = formatEvalDisplay(scoreCp, mate);
  const whiteWinning = mate !== null ? mate > 0 : scoreCp >= 0;

  // When not flipped: Black at top, White at bottom.
  // When flipped: White at top, Black at bottom.
  const topIsWhite = flipped;
  const topPercent = topIsWhite ? whitePercent : 100 - whitePercent;
  const bottomPercent = 100 - topPercent;

  const displayText = label.replace('+', '');
  const isLongScore = displayText.length >= 5; // e.g. -12.3, -M12
  const isMediumScore = displayText.length === 4; // e.g. -4.9, 12.5

  return (
    <div
      className="relative w-7 sm:w-8 min-w-[28px] sm:min-w-[32px] h-full rounded-none sm:rounded-[3px] overflow-hidden border border-white/10 bg-[#1c1a17] select-none shrink-0 flex flex-col"
      title={`Engine Evaluation: ${label}`}
      aria-label={`Evaluation bar: ${label}`}
    >
      {/* Top half */}
      <div
        className={`w-full transition-all duration-300 ease-out ${
          topIsWhite ? 'bg-[#eeece6]' : 'bg-[#252320]'
        }`}
        style={{ height: `${topPercent}%` }}
      />
      {/* Bottom half */}
      <div
        className={`w-full transition-all duration-300 ease-out ${
          topIsWhite ? 'bg-[#252320]' : 'bg-[#eeece6]'
        }`}
        style={{ height: `${bottomPercent}%` }}
      />

      {/* Midline tick */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#00d4ff]/35" />

      {/* Score label positioned in winning side's end without horizontal clipping */}
      <span
        className={`pointer-events-none absolute inset-x-0 flex items-center justify-center text-center font-mono font-bold tracking-tighter tabular-nums leading-none px-0.5 whitespace-nowrap ${
          isLongScore
            ? 'text-[8.5px] sm:text-[9.5px]'
            : isMediumScore
              ? 'text-[9px] sm:text-[10px]'
              : 'text-[9.5px] sm:text-[10.5px]'
        } ${
          whiteWinning
            ? flipped
              ? 'top-1.5 text-[#1b1a17]'
              : 'bottom-1.5 text-[#1b1a17]'
            : flipped
              ? 'bottom-1.5 text-[#f3f2ef]'
              : 'top-1.5 text-[#f3f2ef]'
        }`}
      >
        {displayText}
      </span>
    </div>
  );
};
