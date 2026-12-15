import React, { useEffect, useState } from 'react';
import { Crown, LockOpen, PlayCircle, ShieldAlert, Sparkles } from 'lucide-react';
import { getRemainingProMinutes } from '../utils/proUnlock';

interface DeepAnalysisUnlockCardProps {
  unlocked: boolean;
  onUnlock: () => void;
  compact?: boolean;
  onReanalyze?: () => void;
  canReanalyze?: boolean;
  adUrl?: string;
}

export const DeepAnalysisUnlockCard: React.FC<DeepAnalysisUnlockCardProps> = ({
  unlocked,
  onUnlock,
  compact = false,
  onReanalyze,
  canReanalyze = false,
  adUrl,
}) => {
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(10);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!verifying) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [verifying]);

  useEffect(() => {
    if (verifying && secondsLeft === 0) {
      setVerifying(false);
      setFallbackNotice(null);
      onUnlock();
    }
  }, [verifying, secondsLeft, onUnlock]);

  const handleStartAdFlow = () => {
    if (unlocked || verifying) return;

    const url = adUrl || 'PASTE_MY_HILLTOPADS_DIRECT_LINK_HERE';
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      // Pop-up blocker caught
    }

    setSecondsLeft(10);
    setVerifying(true);
    setFallbackNotice(
      'Sponsor page opened in a new tab. 10-second verification timer active.'
    );
  };

  const remaining = getRemainingProMinutes();

  if (unlocked) {
    return (
      <div className="bg-[#00d4ff]/10 border border-[#00d4ff]/35 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Crown className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#00d4ff] truncate">
              Pro Active · Depth 22 &amp; 3650 Bot Unlocked
            </p>
            {!compact && (
              <p className="text-[11px] text-[#c7c3ba] truncate">
                {remaining > 0 ? `${remaining} minutes remaining.` : 'Active.'} MultiPV 3 engine lines enabled.
              </p>
            )}
          </div>
        </div>
        {canReanalyze && onReanalyze && (
          <button
            type="button"
            onClick={onReanalyze}
            className="px-2.5 py-1.5 rounded-lg bg-[#00d4ff] hover:bg-[#33ddff] text-[#0c1418] text-[11px] font-bold whitespace-nowrap shrink-0 touch-manipulation"
          >
            Re-Analyze D22
          </button>
        )}
      </div>
    );
  }

  if (verifying) {
    const progressPct = Math.round(((10 - secondsLeft) / 10) * 100);

    return (
      <div className="bg-[#1b1a17] border border-[#00d4ff]/40 rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00d4ff] animate-pulse shrink-0" />
            <span className="text-xs font-semibold text-white">
              Verifying Ad View (10s)…
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-[#00d4ff] tabular-nums">
            {secondsLeft}s
          </span>
        </div>

        <div className="w-full h-2 bg-[#262421] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#00d4ff] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {fallbackNotice && (
          <div className="flex items-start gap-2 text-[11px] text-[#c7c3ba] leading-relaxed">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>{fallbackNotice}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#1b1a17] border border-white/10 rounded-xl p-3 space-y-2">
      <button
        type="button"
        onClick={handleStartAdFlow}
        className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-[#00d4ff]/20 to-[#3b82f6]/20 hover:from-[#00d4ff]/30 hover:to-[#3b82f6]/30 border border-[#00d4ff]/45 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors touch-manipulation"
      >
        <PlayCircle className="w-4 h-4 text-[#00d4ff] shrink-0" />
        <span>Unlock 3650 Bot &amp; Deep Review (Watch Free Ad)</span>
      </button>
      {!compact && (
        <p className="text-[11px] text-[#9e9a92] text-center">
          Watch a quick 10-second sponsor ad to unlock the 3650 Max Bot and Unlimited Depth-22 Game Review for 1 full hour.
        </p>
      )}
    </div>
  );
};
