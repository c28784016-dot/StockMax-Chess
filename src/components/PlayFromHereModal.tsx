import React, { useEffect, useState } from 'react';
import type { PieceColor } from 'chess.js';
import {
  X,
  Swords,
  Scale,
  Flame,
  Shield,
  Crown,
  PlayCircle,
  Timer,
} from 'lucide-react';
import {
  TIME_CONTROL_PRESETS,
  type BotConfig,
  type BotPersonality,
  type TimeControlKey,
} from '../types/chessApp';

interface PlayFromHereModalProps {
  open: boolean;
  onClose: () => void;
  turnToMove: PieceColor;
  positionSummary: string;
  openingLabel?: string | null;
  defaultBot: BotConfig;
  defaultTimeControl: TimeControlKey;
  isPro: boolean;
  onTriggerAdUnlock: () => void;
  onConfirm: (params: {
    playerColor: PieceColor;
    bot: BotConfig;
    timeControl: TimeControlKey;
  }) => void;
}

const RATING_PRESETS = [
  { label: '400', value: 400, isPro: false },
  { label: '800', value: 800, isPro: false },
  { label: '1200', value: 1200, isPro: false },
  { label: '1500', value: 1500, isPro: false },
  { label: '2000', value: 2000, isPro: false },
  { label: '2500', value: 2500, isPro: false },
  { label: '3650 Max', value: 3650, isPro: true },
];

const PERSONALITY_OPTIONS: {
  key: BotPersonality;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'balanced',
    label: 'Balanced',
    desc: 'Objective engine play',
    icon: <Scale className="w-3.5 h-3.5" />,
  },
  {
    key: 'aggressive',
    label: 'Aggressive',
    desc: 'Tal style · favors attacks',
    icon: <Flame className="w-3.5 h-3.5" />,
  },
  {
    key: 'solid',
    label: 'Solid',
    desc: 'Karpov style · positional',
    icon: <Shield className="w-3.5 h-3.5" />,
  },
];

function getRatingTierLabel(rating: number): string {
  if (rating >= 3650) return 'StockMax Max Engine (Pro)';
  if (rating >= 3000) return 'Superhuman GM';
  if (rating >= 2500) return 'Grandmaster (Free Max)';
  if (rating >= 2200) return 'Master';
  if (rating >= 1800) return 'Expert';
  if (rating >= 1400) return 'Intermediate';
  if (rating >= 900) return 'Casual Club';
  return 'Beginner';
}

export const PlayFromHereModal: React.FC<PlayFromHereModalProps> = ({
  open,
  onClose,
  turnToMove,
  positionSummary,
  openingLabel,
  defaultBot,
  defaultTimeControl,
  isPro,
  onTriggerAdUnlock,
  onConfirm,
}) => {
  const [playerColor, setPlayerColor] = useState<PieceColor>(turnToMove);
  const [bot, setBot] = useState<BotConfig>(defaultBot);
  const [timeControl, setTimeControl] = useState<TimeControlKey>(defaultTimeControl);

  useEffect(() => {
    if (open) {
      setPlayerColor(turnToMove);
      setBot(defaultBot);
      setTimeControl(defaultTimeControl);
    }
  }, [open, turnToMove, defaultBot, defaultTimeControl]);

  if (!open) return null;

  const isMax = bot.rating >= 3650;
  const requiresPro = !isPro && bot.rating > 2500;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#262421] border border-white/12 rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Play Bot From Here"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <Swords className="w-5 h-5 text-[#00d4ff] shrink-0" />
            <h2 className="font-display text-lg font-bold text-white truncate">
              Play Bot From Here
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto thin-scrollbar">
          {/* Position Summary */}
          <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {positionSummary}
              </p>
              {openingLabel && (
                <p className="text-[11px] text-[#9e9a92] truncate mt-0.5">
                  {openingLabel}
                </p>
              )}
            </div>
            <span className="px-2 py-1 rounded-lg bg-[#262421] border border-white/10 font-mono text-[11px] font-semibold text-[#00d4ff] whitespace-nowrap shrink-0">
              {turnToMove === 'w' ? 'White to move' : 'Black to move'}
            </span>
          </div>

          {/* Choose Side */}
          <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3.5">
            <span className="block text-xs font-semibold text-[#e5e2dc] mb-2.5">
              Play As
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    key: 'w' as PieceColor,
                    label: 'White',
                    swatch: 'bg-[#f3f2ef] border-white/30',
                  },
                  {
                    key: 'b' as PieceColor,
                    label: 'Black',
                    swatch: 'bg-[#1f1e1b] border-white/30',
                  },
                ]
              ).map((side) => {
                const isNext = side.key === turnToMove;
                return (
                  <button
                    key={side.key}
                    type="button"
                    onClick={() => setPlayerColor(side.key)}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors touch-manipulation ${
                      playerColor === side.key
                        ? 'bg-white/12 border-[#00d4ff] text-white'
                        : 'bg-[#262421] border-white/8 text-[#b8b4ac] hover:text-white'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full border ${side.swatch}`} />
                    <span>{side.label}</span>
                    {isNext && (
                      <span className="text-[10px] font-mono text-[#00d4ff]">
                        (Turn)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opponent Bot Rating & Personality */}
          <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#e5e2dc]">
                  Opponent Engine
                </span>
                {isMax && (
                  <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-300">
                    <Crown className="w-2.5 h-2.5 text-amber-400" />
                    <span>PRO</span>
                  </span>
                )}
              </div>
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  isMax ? 'text-[#00d4ff]' : 'text-white'
                }`}
              >
                {bot.rating} Elo · {getRatingTierLabel(bot.rating)}
              </span>
            </div>

            <input
              type="range"
              min={400}
              max={3650}
              step={50}
              value={bot.rating}
              onChange={(e) => setBot({ ...bot, rating: Number(e.target.value) })}
              className="w-full accent-[#00d4ff] cursor-pointer h-2 bg-[#2e2c28] rounded-lg"
              aria-label="Opponent Bot rating"
            />

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {RATING_PRESETS.map((preset) => {
                const active = bot.rating === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => {
                      if (preset.isPro && !isPro) {
                        setBot({ ...bot, rating: preset.value });
                        onTriggerAdUnlock();
                      } else {
                        setBot({ ...bot, rating: preset.value });
                      }
                    }}
                    className={`py-1.5 px-1 rounded-lg font-mono text-[11px] font-semibold transition-colors whitespace-nowrap touch-manipulation flex items-center justify-center gap-1 ${
                      active
                        ? preset.value === 3650
                          ? 'bg-[#00d4ff] text-[#0c1418]'
                          : 'bg-white text-[#161512]'
                        : 'bg-[#262421] text-[#b8b4ac] hover:text-white hover:bg-[#322f2b]'
                    }`}
                  >
                    <span>{preset.label}</span>
                    {preset.isPro && !isPro && (
                      <Crown className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {requiresPro && (
              <div className="bg-amber-400/10 border border-amber-400/35 rounded-xl p-2.5 space-y-1.5">
                <p className="text-[11px] text-amber-200">
                  3650 Max Bot is a Pro feature. Standard bots (400–2500 Elo) are 100% free!
                </p>
                <button
                  type="button"
                  onClick={onTriggerAdUnlock}
                  className="w-full py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#161512] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Unlock 3650 Bot &amp; Deep Review (Watch Free Ad)</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {PERSONALITY_OPTIONS.map((p) => {
                const active = bot.personality === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setBot({ ...bot, personality: p.key })}
                    className={`p-2 rounded-lg border text-left transition-colors touch-manipulation ${
                      active
                        ? 'bg-[#00d4ff]/12 border-[#00d4ff]/50 text-white'
                        : 'bg-[#262421] border-white/5 text-[#b8b4ac] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <span className={active ? 'text-[#00d4ff]' : 'text-[#8b877f]'}>
                        {p.icon}
                      </span>
                      <span className="truncate">{p.label}</span>
                    </div>
                    <p className="text-[10px] text-[#8b877f] mt-0.5 truncate">
                      {p.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Control */}
          <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#00d4ff]" />
                <span className="text-xs font-semibold text-[#e5e2dc]">
                  Time Control
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#00d4ff]">
                {TIME_CONTROL_PRESETS.find((p) => p.key === timeControl)?.label} ·{' '}
                {TIME_CONTROL_PRESETS.find((p) => p.key === timeControl)?.category}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {TIME_CONTROL_PRESETS.map((tc) => {
                const active = timeControl === tc.key;
                return (
                  <button
                    key={tc.key}
                    type="button"
                    onClick={() => setTimeControl(tc.key)}
                    className={`py-2 px-1 rounded-lg border text-center transition-colors touch-manipulation flex flex-col items-center justify-center gap-0.5 ${
                      active
                        ? 'bg-[#00d4ff]/15 border-[#00d4ff] text-white'
                        : 'bg-[#262421] border-white/8 text-[#b8b4ac] hover:text-white hover:bg-[#322f2b]'
                    }`}
                  >
                    <span className="font-mono text-xs font-bold whitespace-nowrap">
                      {tc.label}
                    </span>
                    <span className="text-[10px] text-[#8e8a82] leading-none">
                      {tc.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-white/10 bg-[#1e1c19] flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#2c2925] hover:bg-[#38342f] text-xs font-semibold text-[#d6d3cc] transition-colors touch-manipulation"
          >
            Cancel
          </button>
          {requiresPro ? (
            <button
              type="button"
              onClick={onTriggerAdUnlock}
              className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-[#161512] flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
            >
              <Crown className="w-4 h-4 text-[#161512]" />
              <span>Unlock 3650 Bot (Watch Free Ad)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onConfirm({ playerColor, bot, timeControl })}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#00d4ff] hover:bg-[#33ddff] text-xs font-bold text-[#0c1418] flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
            >
              <Swords className="w-4 h-4" />
              <span>
                Start vs {bot.rating} Bot ({playerColor === 'w' ? 'White' : 'Black'})
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
