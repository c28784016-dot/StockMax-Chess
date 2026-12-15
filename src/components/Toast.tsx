import React from 'react';
import { Crown, Sparkles, X } from 'lucide-react';

interface ToastProps {
  message: string;
  subtext?: string;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, subtext, onClose }) => {
  return (
    <div
      role="alert"
      className="fixed top-15 right-3 sm:right-6 z-70 max-w-sm w-full bg-[#1e1c19] border border-amber-400/50 shadow-2xl rounded-2xl p-3.5 flex items-start gap-3 animate-in slide-in-from-top-4 duration-300"
    >
      <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
        <Crown className="w-5 h-5 text-amber-400" />
      </div>

      <div className="flex-1 min-w-0 pr-1">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-bold text-white truncate">{message}</p>
          <Sparkles className="w-3.5 h-3.5 text-[#00d4ff] shrink-0" />
        </div>
        {subtext && (
          <p className="text-[11px] text-[#c7c3ba] mt-0.5 leading-snug">
            {subtext}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-6 h-6 rounded-md flex items-center justify-center text-[#8b877f] hover:text-white transition-colors shrink-0"
        aria-label="Dismiss toast"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
