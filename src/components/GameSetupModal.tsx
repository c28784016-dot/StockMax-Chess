import React, { useEffect, useState } from 'react';
import { X, Swords, Bot, Microscope, Flame, Shield, Scale, Crown, PlayCircle, Timer, Puzzle, GraduationCap } from 'lucide-react';
import {
  TIME_CONTROL_PRESETS,
  type BotConfig,
  type BotPersonality,
  type GameMode,
  type PlayerSideChoice,
  type TimeControlKey,
} from '../types/chessApp';

interface GameSetupModalProps {
  open: boolean;
  onClose: () => void;
  currentMode: GameMode;
  currentPlayerSide: PlayerSideChoice;
  currentPvbBot: BotConfig;
  currentWhiteBot: BotConfig;
  currentBlackBot: BotConfig;
  currentTimeControl: TimeControlKey;
  isPro: boolean;
  onTriggerAdUnlock: () => void;
  onOpenPuzzles: () => void;
  onOpenEndgames: () => void;
  onStartGame: (params: {
    mode: GameMode;
    playerSide: PlayerSideChoice;
    pvbBot: BotConfig;
    whiteBot: BotConfig;
    blackBot: BotConfig;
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

const BotSelectorBlock: React.FC<{
  title: string;
  config: BotConfig;
  onChange: (next: BotConfig) => void;
  isPro: boolean;
  onTriggerAdUnlock: () => void;
}> = ({ title, config, onChange, isPro, onTriggerAdUnlock }) => {
  const isMax = config.rating >= 3650;
  const isAboveFreeTier = config.rating > 2500;
  const isLocked = isAboveFreeTier && !isPro;

  return (
    <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-[#e5e2dc]">{title}</span>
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
          {config.rating} Elo · {getRatingTierLabel(config.rating)}
        </span>
      </div>

      <input
        type="range"
        min={400}
        max={3650}
        step={50}
        value={config.rating}
        onChange={(e) => {
          const val = Number(e.target.value);
          onChange({ ...config, rating: val });
        }}
        className="w-full accent-[#00d4ff] cursor-pointer h-2 bg-[#2e2c28] rounded-lg"
        aria-label={`${title} rating`}
      />

      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
        {RATING_PRESETS.map((preset) => {
          const active = config.rating === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => {
                if (preset.isPro && !isPro) {
                  onChange({ ...config, rating: preset.value });
                  onTriggerAdUnlock();
                } else {
                  onChange({ ...config, rating: preset.value });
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

      {isLocked && (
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
          const active = config.personality === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onChange({ ...config, personality: p.key })}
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
              <p className="text-[10px] text-[#8b877f] mt-0.5 truncate">{p.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const GameSetupModal: React.FC<GameSetupModalProps> = ({
  open,
  onClose,
  currentMode,
  currentPlayerSide,
  currentPvbBot,
  currentWhiteBot,
  currentBlackBot,
  currentTimeControl,
  isPro,
  onTriggerAdUnlock,
  onOpenPuzzles,
  onOpenEndgames,
  onStartGame,
}) => {
  const normalizedInitialMode: 'pvb' | 'bvb' | 'analysis' =
    currentMode === 'bvb' || currentMode === 'analysis' ? currentMode : 'pvb';
  const [mode, setMode] = useState<'pvb' | 'bvb' | 'analysis'>(normalizedInitialMode);
  const [playerSide, setPlayerSide] = useState<PlayerSideChoice>(currentPlayerSide);
  const [pvbBot, setPvbBot] = useState<BotConfig>(currentPvbBot);
  const [whiteBot, setWhiteBot] = useState<BotConfig>(currentWhiteBot);
  const [blackBot, setBlackBot] = useState<BotConfig>(currentBlackBot);
  const [timeControl, setTimeControl] = useState<TimeControlKey>(currentTimeControl);

  useEffect(() => {
    if (open) {
      setMode(currentMode === 'bvb' || currentMode === 'analysis' ? currentMode : 'pvb');
      setPlayerSide(currentPlayerSide);
      setPvbBot(currentPvbBot);
      setWhiteBot(currentWhiteBot);
      setBlackBot(currentBlackBot);
      setTimeControl(currentTimeControl);
    }
  }, [
    open,
    currentMode,
    currentPlayerSide,
    currentPvbBot,
    currentWhiteBot,
    currentBlackBot,
    currentTimeControl,
  ]);

  if (!open) return null;

  const requiresProToStart =
    !isPro &&
    ((mode === 'pvb' && pvbBot.rating > 2500) ||
      (mode === 'bvb' && (whiteBot.rating > 2500 || blackBot.rating > 2500)));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#262421] border border-white/12 rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-white">New Match &amp; Mode</h2>
            {isPro && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300">
                PRO ACTIVE
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors"
            aria-label="Close setup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto thin-scrollbar">
          {/* Mode Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#1b1a17] p-1 rounded-xl border border-white/8">
            <button
              type="button"
              onClick={() => setMode('pvb')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation ${
                mode === 'pvb'
                  ? 'bg-[#00d4ff] text-[#0c1418]'
                  : 'text-[#b8b4ac] hover:text-white'
              }`}
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span>Play Bot</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('bvb')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation ${
                mode === 'bvb'
                  ? 'bg-[#00d4ff] text-[#0c1418]'
                  : 'text-[#b8b4ac] hover:text-white'
              }`}
            >
              <Swords className="w-4 h-4 shrink-0" />
              <span>AI Clash</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('analysis')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap touch-manipulation ${
                mode === 'analysis'
                  ? 'bg-[#00d4ff] text-[#0c1418]'
                  : 'text-[#b8b4ac] hover:text-white'
              }`}
            >
              <Microscope className="w-4 h-4 shrink-0" />
              <span>Analysis</span>
            </button>
          </div>

          {/* Training Modes Quick Launchers */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPuzzles();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#1b1a17] hover:bg-[#22201c] border border-[#00d4ff]/35 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors touch-manipulation"
            >
              <Puzzle className="w-4 h-4 text-[#00d4ff] shrink-0" />
              <span>Tactical Puzzles</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEndgames();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#1b1a17] hover:bg-[#22201c] border border-amber-400/35 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors touch-manipulation"
            >
              <GraduationCap className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Endgame Drills</span>
            </button>
          </div>

          {mode === 'pvb' && (
            <>
              {/* Play as White / Black / Random */}
              <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3.5">
                <span className="block text-xs font-semibold text-[#e5e2dc] mb-2.5">
                  Play As
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'w', label: 'White', swatch: 'bg-[#f3f2ef] border-white/30' },
                      { key: 'b', label: 'Black', swatch: 'bg-[#1f1e1b] border-white/30' },
                      {
                        key: 'random',
                        label: 'Random',
                        swatch: 'bg-gradient-to-br from-[#f3f2ef] via-[#8b877f] to-[#1f1e1b] border-white/30',
                      },
                    ] as const
                  ).map((side) => (
                    <button
                      key={side.key}
                      type="button"
                      onClick={() => setPlayerSide(side.key)}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors touch-manipulation ${
                        playerSide === side.key
                          ? 'bg-white/12 border-[#00d4ff] text-white'
                          : 'bg-[#262421] border-white/8 text-[#b8b4ac] hover:text-white'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full border ${side.swatch}`} />
                      <span>{side.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <BotSelectorBlock
                title="Opponent Engine"
                config={pvbBot}
                onChange={setPvbBot}
                isPro={isPro}
                onTriggerAdUnlock={onTriggerAdUnlock}
              />
            </>
          )}

          {mode === 'bvb' && (
            <div className="space-y-3">
              {/* Quick Clash Presets */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setWhiteBot({ rating: 1500, personality: 'aggressive' });
                    setBlackBot({ rating: 2000, personality: 'balanced' });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-[#d6d3cc] transition-colors"
                >
                  1500 vs 2000 (Free)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWhiteBot({ rating: 800, personality: 'balanced' });
                    setBlackBot({ rating: 2500, personality: 'aggressive' });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-[#d6d3cc] transition-colors"
                >
                  800 vs 2500 GM (Free)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPro) {
                      setWhiteBot({ rating: 1500, personality: 'aggressive' });
                      setBlackBot({ rating: 3650, personality: 'balanced' });
                      onTriggerAdUnlock();
                    } else {
                      setWhiteBot({ rating: 1500, personality: 'aggressive' });
                      setBlackBot({ rating: 3650, personality: 'balanced' });
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-[#00d4ff] flex items-center gap-1 transition-colors"
                >
                  <span>1500 vs 3650 Max</span>
                  {!isPro && <Crown className="w-3 h-3 text-amber-400" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPro) {
                      setWhiteBot({ rating: 3650, personality: 'aggressive' });
                      setBlackBot({ rating: 3650, personality: 'solid' });
                      onTriggerAdUnlock();
                    } else {
                      setWhiteBot({ rating: 3650, personality: 'aggressive' });
                      setBlackBot({ rating: 3650, personality: 'solid' });
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-amber-300 flex items-center gap-1 transition-colors"
                >
                  <span>3650 vs 3650 Clashes</span>
                  {!isPro && <Crown className="w-3 h-3 text-amber-400" />}
                </button>
              </div>

              <BotSelectorBlock
                title="White Bot"
                config={whiteBot}
                onChange={setWhiteBot}
                isPro={isPro}
                onTriggerAdUnlock={onTriggerAdUnlock}
              />
              <BotSelectorBlock
                title="Black Bot"
                config={blackBot}
                onChange={setBlackBot}
                isPro={isPro}
                onTriggerAdUnlock={onTriggerAdUnlock}
              />
            </div>
          )}

          {/* Optional Game Clock / Time Control */}
          {mode !== 'analysis' && (
            <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4 text-[#00d4ff]" />
                  <span className="text-xs font-semibold text-[#e5e2dc]">Time Control</span>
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
          )}

          {mode === 'analysis' && (
            <div className="bg-[#1b1a17] border border-white/8 rounded-xl p-4 text-xs text-[#c7c3ba] leading-relaxed space-y-2">
              <p className="font-semibold text-white">Free Analysis Board</p>
              <p>
                Move pieces freely for both White and Black, toggle live Stockfish arrows,
                import PGN/FEN games, and run unlimited Game Reviews.
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/10 bg-[#1e1c19] flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#2c2925] hover:bg-[#38342f] text-xs font-semibold text-[#d6d3cc] transition-colors touch-manipulation"
          >
            Cancel
          </button>
          {requiresProToStart ? (
            <button
              type="button"
              onClick={onTriggerAdUnlock}
              className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-[#161512] flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
            >
              <Crown className="w-4 h-4 text-[#161512]" />
              <span>Unlock 3650 Bot &amp; Deep Review (Watch Free Ad)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onStartGame({ mode, playerSide, pvbBot, whiteBot, blackBot, timeControl });
                onClose();
              }}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#00d4ff] hover:bg-[#33ddff] text-xs font-bold text-[#0c1418] transition-colors touch-manipulation"
            >
              {mode === 'bvb'
                ? 'Start AI Clash'
                : mode === 'analysis'
                  ? 'Open Analysis Board'
                  : 'Start New Game'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
