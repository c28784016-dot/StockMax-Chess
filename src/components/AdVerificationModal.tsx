import React, { useEffect, useState } from 'react';
import { Crown, ShieldCheck, Sparkles, X, ExternalLink } from 'lucide-react';

interface AdVerificationModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  adUrl: string;
}

export const AdVerificationModal: React.FC<AdVerificationModalProps> = ({
  open,
  onClose,
  onSuccess,
  adUrl,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [popupNotice, setPopupNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setSecondsLeft(10);
      setPopupNotice(null);
      return;
    }

    // Attempt to open the ad link in a new tab
    try {
      const win = window.open(adUrl, '_blank', 'noopener,noreferrer');
      if (!win || win.closed || typeof win.closed === 'undefined') {
        setPopupNotice(
          'Pop-up was blocked by your browser, but your 10-second verification is running! You can still tap below to open the sponsor page.'
        );
      } else {
        setPopupNotice(
          'Sponsor tab opened! Please keep this app active while we verify your view.'
        );
      }
    } catch {
      setPopupNotice('10-second verification timer active.');
    }

    setSecondsLeft(10);

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [open, adUrl]);

  useEffect(() => {
    if (open && secondsLeft === 0) {
      onSuccess();
    }
  }, [open, secondsLeft, onSuccess]);

  if (!open) return null;

  const progressPct = Math.round(((10 - secondsLeft) / 10) * 100);

  return (
    <div
      className="fixed inset-0 z-60 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#262421] border border-[#00d4ff]/40 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5 text-center relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient background accent */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#00d4ff]/15 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00d4ff]/20 to-amber-400/20 border border-[#00d4ff]/40 mx-auto flex items-center justify-center shadow-lg">
          <Crown className="w-7 h-7 text-amber-400 animate-pulse" />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-bold text-white flex items-center justify-center gap-1.5">
            <span>Verifying Ad View</span>
            <Sparkles className="w-4 h-4 text-[#00d4ff]" />
          </h3>
          <p className="text-xs text-[#c7c3ba] max-w-xs mx-auto leading-relaxed">
            Unlocking <strong className="text-white">3650 Max Bot</strong> and <strong className="text-white">Unlimited Depth-22 Deep Review</strong> for 1 full hour.
          </p>
        </div>

        {/* Big countdown badge */}
        <div className="py-2">
          <div className="inline-flex items-baseline justify-center gap-1 px-5 py-2.5 rounded-2xl bg-[#1b1a17] border border-white/10 shadow-inner">
            <span className="font-mono text-3xl font-extrabold text-[#00d4ff] tabular-nums">
              {secondsLeft}
            </span>
            <span className="font-mono text-xs font-semibold text-[#8b877f]">
              seconds remaining
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2.5 bg-[#1b1a17] rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#00d4ff] to-[#3b82f6] transition-all duration-700 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {popupNotice && (
          <p className="text-[11px] text-[#9e9a92] leading-relaxed bg-[#1b1a17] p-2.5 rounded-xl border border-white/6">
            {popupNotice}
          </p>
        )}

        <div className="pt-1 flex items-center justify-center gap-3">
          <a
            href={adUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#00d4ff] hover:underline inline-flex items-center gap-1"
          >
            <span>Open Sponsor Tab</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-[#555] text-xs">·</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#8b877f] hover:text-[#c7c3ba]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
