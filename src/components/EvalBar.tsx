import React from 'react';
import { formatEvalDisplay } from '../engine/reviewEngine';

interface EvalBarProps {
  scoreCp: number; // White perspective centipawns
  mate: number | null; // White perspective mate in N
  flipped: boolean;
  orientation?: 'vertical' | 'horizontal';
  isEvaluating?: boolean;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  scoreCp,
  mate,
  flipped,
  orientation = 'vertical',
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

  const displayText = label.replace('+', '');
  const isLongScore = displayText.length >= 5; // e.g. -12.3, -M12
  const isMediumScore = displayText.length === 4; // e.g. -4.9, 12.5

  if (orientation === 'horizontal') {
    const leftIsWhite = !flipped;
    const leftPercent = leftIsWhite ? whitePercent : 100 - whitePercent;
    const rightPercent = 100 - leftPercent;
    const winningSideIsLeft = whiteWinning ? leftIsWhite : !leftIsWhite;
    const textColor = whiteWinning ? 'text-[#1b1a17]' : 'text-[#f3f2ef]';
    const horizontalDisplayText = label;

    return (
      <div
        className="relative w-full h-3.5 sm:h-4 rounded-[3px] overflow-hidden border border-white/10 bg-[#1c1a17] select-none flex items-stretch shrink-0 shadow-inner"
        title={`Engine Evaluation: ${label}`}
        aria-label={`Evaluation bar: ${label}`}
      >
        {/* Left half */}
        <div
          className={`h-full transition-all duration-300 ease-out ${
            leftIsWhite ? 'bg-[#eeece6]' : 'bg-[#252320]'
          }`}
          style={{ width: `${leftPercent}%` }}
        />
        {/* Right half */}
        <div
          className={`h-full transition-all duration-300 ease-out ${
            leftIsWhite ? 'bg-[#252320]' : 'bg-[#eeece6]'
          }`}
          style={{ width: `${rightPercent}%` }}
        />

        {/* Center 50% guideline tick */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-[#00d4ff]/40 z-10" />

        {/* Score label positioned inside winning side's bar without horizontal clipping */}
        <span
          className={`pointer-events-none absolute inset-y-0 ${
            winningSideIsLeft ? 'left-2.5' : 'right-2.5'
          } flex items-center z-20 font-mono text-[10px] font-bold tracking-tight tabular-nums leading-none select-none ${textColor}`}
        >
          {horizontalDisplayText}
        </span>
      </div>
    );
  }

  // When not flipped: Black at top, White at bottom.
  // When flipped: White at top, Black at bottom.
  const topIsWhite = flipped;
  const topPercent = topIsWhite ? whitePercent : 100 - whitePercent;
  const bottomPercent = 100 - topPercent;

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
