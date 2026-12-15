import React, { useEffect, useState } from 'react';
import { Play, CheckCircle2, X, Film } from 'lucide-react';

interface SimulatedVideoAdModalProps {
  open: boolean;
  onClose: () => void;
  analysisCount?: number;
}

const TEST_AD_DURATION_SECONDS = 5;

export const SimulatedVideoAdModal: React.FC<SimulatedVideoAdModalProps> = ({
  open,
  onClose,
  analysisCount,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(TEST_AD_DURATION_SECONDS);

  useEffect(() => {
    if (!open) {
      setSecondsLeft(TEST_AD_DURATION_SECONDS);
      return;
    }

    setSecondsLeft(TEST_AD_DURATION_SECONDS);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [open]);

  if (!open) return null;

  const isComplete = secondsLeft === 0;
  const progressPct = Math.round(
    ((TEST_AD_DURATION_SECONDS - secondsLeft) / TEST_AD_DURATION_SECONDS) * 100
  );

  return (
    <div
      className="fixed inset-0 z-60 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Simulated Video Ad (Test Mode)"
    >
      <div
        className="bg-[#262421] border border-white/15 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-[#1e1c19]">
          <div className="flex items-center gap-2 min-w-0">
            <Film className="w-4 h-4 text-[#00d4ff] shrink-0" />
            <h3 className="font-display text-sm font-bold text-white truncate">
              Simulated Video Ad (Test Mode)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors touch-manipulation"
            aria-label="Close simulated video ad"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Simulated Video Viewport */}
        <div className="p-4 space-y-4">
          <div className="relative aspect-video rounded-xl bg-[#161512] border border-white/10 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="w-12 h-12 rounded-full bg-[#00d4ff]/15 border border-[#00d4ff]/40 flex items-center justify-center mb-2.5">
              {isComplete ? (
                <CheckCircle2 className="w-6 h-6 text-[#22c55e]" />
              ) : (
                <Play className="w-5 h-5 text-[#00d4ff] ml-0.5" />
              )}
            </div>
            <p className="text-sm font-semibold text-white">
              {isComplete ? 'Preview Ad Complete' : 'Simulated Video Ad Playing'}
            </p>
            <p className="text-xs text-[#9e9a92] mt-1">
              {analysisCount
                ? `Triggered on Analysis #${analysisCount} · 3m cooldown started`
                : 'No external HilltopAds script loaded in Test Mode'}
            </p>

            {/* Top-right Countdown Counter */}
            <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/70 border border-white/15 font-mono text-xs font-bold text-white tabular-nums">
              {isComplete ? 'Done' : `${secondsLeft}s`}
            </div>
          </div>

          {/* 5-second Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#9e9a92]">
              <span>Countdown</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {isComplete ? '0s remaining' : `${secondsLeft}s remaining`}
              </span>
            </div>
            <div className="w-full h-2 bg-[#161512] rounded-full overflow-hidden border border-white/10">
              <div
                className={`h-full transition-all duration-700 ease-linear ${
                  isComplete ? 'bg-[#22c55e]' : 'bg-[#00d4ff]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-[#00d4ff] hover:bg-[#33ddff] text-xs font-bold text-[#0c1418] transition-colors touch-manipulation"
          >
            Close Test Ad
          </button>
        </div>
      </div>
    </div>
  );
};
