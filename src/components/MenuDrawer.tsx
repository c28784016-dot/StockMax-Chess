import React from 'react';
import {
  X,
  Settings2,
  Upload,
  BarChart3,
  Flag,
  Volume2,
  VolumeX,
  Crown,
  Cpu,
  RefreshCw,
  Sliders,
  Puzzle,
  GraduationCap,
} from 'lucide-react';
import {
  BOARD_THEMES,
  PIECE_STYLE_OPTIONS,
  SOUND_PACK_OPTIONS,
  type BoardThemeKey,
  type PieceStyleKey,
  type SoundPackKey,
} from '../types/chessApp';
import type { EngineBackendStatus } from '../engine/stockfishService';
import { PWAInstallButton } from './PWAInstallButton';
import { ChessPiece } from './ChessPieces';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenNewMatch: () => void;
  onOpenPuzzles: () => void;
  onOpenEndgames: () => void;
  puzzleSolvedCount: number;
  puzzleTotalCount: number;
  endgameCompletedCount: number;
  endgameTotalCount: number;
  onOpenImport: () => void;
  onOpenGameReview: () => void;
  canRunReview: boolean;
  canResign: boolean;
  onResign: () => void;
  showEvalBar: boolean;
  onToggleEvalBar: () => void;
  showLiveBadges: boolean;
  onToggleLiveBadges: () => void;
  muted: boolean;
  onToggleMute: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  soundPack: SoundPackKey;
  onSelectSoundPack: (pack: SoundPackKey) => void;
  themeKey: BoardThemeKey;
  onSelectTheme: (key: BoardThemeKey) => void;
  pieceStyle: PieceStyleKey;
  onSelectPieceStyle: (key: PieceStyleKey) => void;
  isPro: boolean;
  proRemainingMinutes: number;
  onTriggerAdUnlock: () => void;
  engineStatus: EngineBackendStatus;
  onRetryStockfish: () => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  open,
  onClose,
  onOpenNewMatch,
  onOpenPuzzles,
  onOpenEndgames,
  puzzleSolvedCount,
  puzzleTotalCount,
  endgameCompletedCount,
  endgameTotalCount,
  onOpenImport,
  onOpenGameReview,
  canRunReview,
  canResign,
  onResign,
  showEvalBar,
  onToggleEvalBar,
  showLiveBadges,
  onToggleLiveBadges,
  muted,
  onToggleMute,
  volume,
  onVolumeChange,
  soundPack,
  onSelectSoundPack,
  themeKey,
  onSelectTheme,
  pieceStyle,
  onSelectPieceStyle,
  isPro,
  proRemainingMinutes,
  onTriggerAdUnlock,
  engineStatus,
  onRetryStockfish,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs sm:max-w-sm h-full bg-[#1e1c19] border-l border-white/10 flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Game Menu"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
          <h2 className="font-display text-base font-bold text-white">Menu</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors touch-manipulation"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto thin-scrollbar p-4 space-y-5">
          {/* Primary Match Actions */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#9e9a92] px-1 mb-2">Play &amp; Analysis</p>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenNewMatch();
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] border border-white/8 text-left text-sm font-semibold text-white flex items-center gap-3 transition-colors touch-manipulation"
            >
              <Settings2 className="w-4 h-4 text-[#00d4ff] shrink-0" />
              <span>New Match / AI Clash</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPuzzles();
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] border border-white/8 text-left text-sm font-semibold text-white flex items-center justify-between gap-3 transition-colors touch-manipulation"
            >
              <span className="flex items-center gap-3 min-w-0">
                <Puzzle className="w-4 h-4 text-[#00d4ff] shrink-0" />
                <span className="truncate">Tactical Puzzles &amp; Daily</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-[#00d4ff] bg-[#00d4ff]/15 px-1.5 py-0.5 rounded shrink-0 tabular-nums">
                {puzzleSolvedCount}/{puzzleTotalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEndgames();
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] border border-white/8 text-left text-sm font-semibold text-white flex items-center justify-between gap-3 transition-colors touch-manipulation"
            >
              <span className="flex items-center gap-3 min-w-0">
                <GraduationCap className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">Endgame Drills</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-amber-300 bg-amber-400/15 px-1.5 py-0.5 rounded shrink-0 tabular-nums">
                {endgameCompletedCount}/{endgameTotalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenImport();
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] border border-white/8 text-left text-sm font-semibold text-white flex items-center gap-3 transition-colors touch-manipulation"
            >
              <Upload className="w-4 h-4 text-[#c7c3ba] shrink-0" />
              <span>Import / Export PGN &amp; FEN</span>
            </button>

            <button
              type="button"
              disabled={!canRunReview}
              onClick={() => {
                onClose();
                onOpenGameReview();
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] disabled:opacity-40 disabled:pointer-events-none border border-white/8 text-left text-sm font-semibold text-white flex items-center gap-3 transition-colors touch-manipulation"
            >
              <BarChart3 className="w-4 h-4 text-[#00d4ff] shrink-0" />
              <span>Game Review</span>
            </button>

            {canResign && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onResign();
                }}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#ef4444]/12 hover:bg-[#ef4444]/20 border border-[#ef4444]/30 text-left text-sm font-semibold text-[#fca5a5] flex items-center gap-3 transition-colors touch-manipulation"
              >
                <Flag className="w-4 h-4 text-[#ef4444] shrink-0" />
                <span>Resign Match</span>
              </button>
            )}
          </div>

          {/* Display & Gameplay Toggles */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold text-[#9e9a92] px-1">Display &amp; Feedback</p>

            {/* Show Evaluation Bar Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={showEvalBar}
              onClick={onToggleEvalBar}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] border border-white/8 flex items-center justify-between gap-3 transition-colors touch-manipulation"
            >
              <div className="text-left">
                <span className="block text-sm font-semibold text-white">Show Evaluation Bar</span>
                <span className="block text-[11px] text-[#9e9a92]">
                  Auto-shown in Game Review unless hidden
                </span>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  showEvalBar ? 'bg-[#00d4ff]' : 'bg-[#3a3630]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    showEvalBar ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            {/* Live Move Badges Toggle (OFF by default) */}
            <button
              type="button"
              role="switch"
              aria-checked={showLiveBadges}
              onClick={onToggleLiveBadges}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#262421] hover:bg-[#2f2c28] border border-white/8 flex items-center justify-between gap-3 transition-colors touch-manipulation"
            >
              <div className="text-left">
                <span className="block text-sm font-semibold text-white">Live Move Badges</span>
                <span className="block text-[11px] text-[#9e9a92]">
                  Show ? / ?? badges during active play
                </span>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  showLiveBadges ? 'bg-[#00d4ff]' : 'bg-[#3a3630]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    showLiveBadges ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            {/* Sound Effects & Audio Settings */}
            <div className="bg-[#262421] border border-white/8 rounded-xl p-3.5 space-y-3">
              {/* Sound Effects Master Switch */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {muted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-[#9e9a92] shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#00d4ff] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-white">Sound Effects</span>
                    <span className="block text-[11px] text-[#9e9a92] truncate">
                      Moves, captures &amp; checkmate
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!muted && volume > 0}
                  onClick={onToggleMute}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                    !muted && volume > 0 ? 'bg-[#00d4ff]' : 'bg-[#3a3630]'
                  }`}
                  aria-label="Toggle sound effects"
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      !muted && volume > 0 ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1.5 pt-2 border-t border-white/8">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#9e9a92]">Volume</span>
                  <span className="font-mono text-xs font-bold text-white tabular-nums">
                    {muted ? '0%' : `${Math.round(volume * 100)}%`}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <VolumeX className="w-3.5 h-3.5 text-[#736f68] shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={muted ? 0 : Math.round(volume * 100)}
                    onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                    className="w-full accent-[#00d4ff] h-1.5 bg-[#3a3630] rounded-lg cursor-pointer"
                    aria-label="Sound effect volume slider"
                  />
                  <Volume2 className="w-3.5 h-3.5 text-[#9e9a92] shrink-0" />
                </div>
              </div>

              {/* Alternate Sound Pack Toggle */}
              <div className="space-y-1.5 pt-2 border-t border-white/8">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#9e9a92]">Sound Pack</span>
                  <span className="text-[11px] font-bold text-[#00d4ff]">
                    {soundPack === 'wood' ? 'Classic Wood' : 'Modern Digital'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#1b1a17] rounded-xl border border-white/8">
                  {SOUND_PACK_OPTIONS.map((opt) => {
                    const active = soundPack === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => onSelectSoundPack(opt.key)}
                        className={`py-2 px-2.5 rounded-lg text-xs transition-colors flex flex-col items-center justify-center gap-0.5 touch-manipulation ${
                          active
                            ? 'bg-[#00d4ff] text-[#0c1418] shadow-sm font-bold'
                            : 'text-[#b8b4ac] hover:text-white font-medium hover:bg-white/5'
                        }`}
                      >
                        <span className="leading-tight">{opt.label}</span>
                        <span
                          className={`text-[10px] leading-tight ${
                            active ? 'text-[#0c1418]/80 font-medium' : 'text-[#736f68]'
                          }`}
                        >
                          {opt.sublabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Board Theme */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold text-[#9e9a92] px-1">Board Theme</p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(BOARD_THEMES) as BoardThemeKey[]).map((key) => {
                const t = BOARD_THEMES[key];
                const active = themeKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectTheme(key)}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-1.5 border transition-colors touch-manipulation ${
                      active
                        ? 'bg-white/10 border-[#00d4ff] text-white'
                        : 'bg-[#262421] border-white/8 text-[#b8b4ac] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center rounded-xs overflow-hidden border border-white/20">
                      <span className="w-3.5 h-3.5" style={{ backgroundColor: t.light }} />
                      <span className="w-3.5 h-3.5" style={{ backgroundColor: t.dark }} />
                    </span>
                    <span>{key === 'green' ? 'Green' : key === 'wood' ? 'Wood' : 'Blue'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Piece Style Selector (below Board Theme) */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold text-[#9e9a92] px-1">Piece Style</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PIECE_STYLE_OPTIONS.map((opt) => {
                const active = pieceStyle === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSelectPieceStyle(opt.key)}
                    className={`min-h-[56px] px-2.5 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-1 border transition-colors whitespace-nowrap touch-manipulation last:col-span-2 sm:last:col-span-3 ${
                      active
                        ? 'bg-white/10 border-[#00d4ff] text-white'
                        : 'bg-[#262421] border-white/8 text-[#b8b4ac] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <div className="w-6 h-6">
                        <ChessPiece type="n" color="w" styleKey={opt.key} />
                      </div>
                      <div className="w-6 h-6">
                        <ChessPiece type="n" color="b" styleKey={opt.key} />
                      </div>
                    </div>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pro Access & App Install */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold text-[#9e9a92] px-1">Pro &amp; App</p>
            {isPro ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-400/10 border border-amber-400/35 text-amber-300 text-xs font-semibold flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Pro Active (3650 &amp; Depth-22)</span>
                </span>
                <span className="font-mono tabular-nums">{proRemainingMinutes}m</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTriggerAdUnlock();
                }}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400/15 to-[#00d4ff]/15 hover:from-amber-400/25 hover:to-[#00d4ff]/25 border border-amber-400/35 text-xs font-semibold text-amber-300 hover:text-white flex items-center justify-between gap-2 transition-colors touch-manipulation"
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Unlock 3650 Bot &amp; Depth-22 Review</span>
                </span>
                <span className="text-[11px] font-bold text-[#00d4ff] shrink-0">Free Ad</span>
              </button>
            )}
            <div className="flex items-center">
              <PWAInstallButton />
            </div>
          </div>

          {/* Engine Status */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <p className="text-xs font-semibold text-[#9e9a92] px-1">Engine Status</p>
            <div className="px-3.5 py-3 rounded-xl bg-[#262421] border border-white/8 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Cpu
                    className={`w-4 h-4 shrink-0 ${
                      engineStatus === 'stockfish'
                        ? 'text-[#22c55e]'
                        : engineStatus === 'loading'
                          ? 'text-[#00d4ff]'
                          : 'text-amber-400'
                    }`}
                  />
                  <span className="text-xs font-semibold text-white truncate">
                    {engineStatus === 'stockfish'
                      ? 'Stockfish 10.0.2 Active'
                      : engineStatus === 'loading'
                        ? 'Loading Stockfish Engine…'
                        : 'Built-in JS Fallback Active'}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#9e9a92] shrink-0">
                  {engineStatus === 'stockfish'
                    ? 'UCI'
                    : engineStatus === 'loading'
                      ? 'Init'
                      : 'Minimax'}
                </span>
              </div>
              <p className="text-[11px] text-[#9e9a92] leading-relaxed">
                {engineStatus === 'stockfish'
                  ? 'Full UCI Stockfish engine running in Web Worker for bots and Game Review.'
                  : engineStatus === 'loading'
                    ? 'Fetching Stockfish Web Worker engine…'
                    : 'Running offline-safe JavaScript alpha-beta engine because Stockfish CDN was unreachable.'}
              </p>
              {engineStatus === 'fallback' && (
                <button
                  type="button"
                  onClick={onRetryStockfish}
                  className="w-full py-2 px-3 rounded-lg bg-[#161512] hover:bg-white/8 border border-white/10 text-xs font-semibold text-[#00d4ff] flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Stockfish Connection</span>
                </button>
              )}
            </div>
          </div>

          {/* Clean App & Engine Credit Footer */}
          <div className="pt-2 pb-1 text-center">
            <p className="text-[11px] text-[#78756e]">
              StockMax Chess · <span className="text-[#a39f97] font-medium">Powered by Stockfish</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
