import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#262421] hover:bg-[#33302c] border border-white/12 text-[11px] sm:text-xs font-semibold text-[#e5e2dc] hover:text-white flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 touch-manipulation"
        title="Install StockMax Chess as an app"
      >
        <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#00d4ff]" />
        <span className="hidden md:inline">Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#262421] hover:bg-[#33302c] border border-white/12 text-[11px] sm:text-xs font-semibold text-[#e5e2dc] hover:text-white flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 touch-manipulation"
          title="Install on iPhone or iPad"
        >
          <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#00d4ff]" />
          <span className="hidden md:inline">Install</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="bg-[#262421] border border-white/12 rounded-t-2xl sm:rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">
                  Install StockMax Chess
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8"
                  aria-label="Close install instructions"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-xs text-[#d6d3cc] space-y-2 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#1b1a17] border border-white/10 font-mono text-[11px] flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Tap the <strong className="text-white inline-flex items-center gap-1">Share <Share className="w-3 h-3 inline text-[#00d4ff]" /></strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#1b1a17] border border-white/10 font-mono text-[11px] flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Scroll down and select <strong className="text-white">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#00d4ff] text-[#0c1418] text-xs font-bold touch-manipulation"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-40 flex items-center gap-2 rounded-lg bg-[#262421] border border-amber-500/50 px-3 py-1.5 text-xs font-medium text-amber-300 shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode · Built-in chess engine active</span>
    </div>
  );
};
