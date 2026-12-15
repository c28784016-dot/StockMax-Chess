import React from 'react';
import type { PieceColor, PieceType } from 'chess.js';
import { Clock } from 'lucide-react';
import { ChessPiece } from './ChessPieces';

export function formatClockTime(ms: number): string {
  if (ms <= 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  // Show tenth of second under 10 seconds for high-precision bullet/blitz finish
  if (totalSeconds < 10) {
    const tenths = Math.floor((ms % 1000) / 100);
    return `0:0${totalSeconds}.${tenths}`;
  }

  const paddedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
  return `${minutes}:${paddedSeconds}`;
}

interface PlayerBarProps {
  color: PieceColor;
  name: string;
  subtitle?: string;
  isTurn: boolean;
  isThinking?: boolean;
  capturedPieces: PieceType[]; // Pieces captured BY this player (opponent's color)
  materialAdvantage: number; // Positive if this player is ahead in material
  timeRemainingMs?: number | null;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  color,
  name,
  subtitle,
  isTurn,
  isThinking = false,
  capturedPieces,
  materialAdvantage,
  timeRemainingMs = null,
}) => {
  const capturedColor: PieceColor = color === 'w' ? 'b' : 'w';
  const isClockActive = timeRemainingMs !== null && timeRemainingMs !== undefined;
  const isTimeOut = isClockActive && timeRemainingMs <= 0;
  const isLowTime = isClockActive && timeRemainingMs <= 20000 && !isTimeOut;

  return (
    <div
      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border transition-colors select-none ${
        isTurn
          ? 'bg-[#262421] border-[#00d4ff]/45'
          : 'bg-[#1e1c19] border-white/8'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
            color === 'w'
              ? 'bg-[#f3f2ef] border-white/40 text-[#161512]'
              : 'bg-[#24221f] border-white/15 text-[#f3f2ef]'
          }`}
        >
          <span className="font-display text-xs font-extrabold">
            {color === 'w' ? 'W' : 'B'}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold text-white truncate">
              {name}
            </span>
            {subtitle && (
              <span className="font-mono text-[11px] text-[#9e9a92] whitespace-nowrap shrink-0 tabular-nums">
                {subtitle}
              </span>
            )}
          </div>

          {/* Captured pieces & material advantage */}
          {(capturedPieces.length > 0 || materialAdvantage > 0) && (
            <div className="flex items-center gap-0.5 mt-0.5 h-4">
              {capturedPieces.slice(0, 12).map((pt, idx) => (
                <div key={`${pt}-${idx}`} className="w-3.5 h-3.5 -ml-0.5 first:ml-0">
                  <ChessPiece type={pt} color={capturedColor} />
                </div>
              ))}
              {materialAdvantage > 0 && (
                <span className="ml-1 font-mono text-[10px] font-bold text-[#c7c3ba] tabular-nums">
                  +{materialAdvantage}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Clock / Turn / Thinking state */}
      <div className="flex items-center gap-2 shrink-0">
        {isClockActive ? (
          <div
            className={`px-2.5 py-1 rounded-lg font-mono text-xs sm:text-sm font-bold tracking-tight transition-colors tabular-nums flex items-center gap-1.5 border ${
              isTimeOut
                ? 'bg-red-500/25 border-red-500/60 text-red-300'
                : isTurn
                  ? isLowTime
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 animate-pulse'
                    : 'bg-white/15 border-[#00d4ff]/60 text-white shadow-[0_0_12px_rgba(0,212,255,0.25)]'
                  : isLowTime
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300/80'
                    : 'bg-[#161512] border-white/10 text-[#9e9a92]'
            }`}
            title={`Time remaining: ${formatClockTime(timeRemainingMs)}`}
          >
            <Clock
              className={`w-3.5 h-3.5 ${
                isTimeOut
                  ? 'text-red-400'
                  : isTurn
                    ? isLowTime
                      ? 'text-amber-300'
                      : 'text-[#00d4ff]'
                    : 'text-[#736f67]'
              }`}
            />
            <span>{formatClockTime(timeRemainingMs)}</span>
          </div>
        ) : isTurn ? (
          <span className="font-mono text-[11px] font-semibold text-[#00d4ff] whitespace-nowrap">
            {isThinking ? 'Thinking…' : 'To Move'}
          </span>
        ) : (
          <span className="font-mono text-[11px] text-[#736f67] whitespace-nowrap">
            Wait
          </span>
        )}
      </div>
    </div>
  );
};
