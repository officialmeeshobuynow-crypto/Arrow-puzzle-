import React from 'react';
import { ArrowLeft, RotateCcw, Palette, Volume2, VolumeX, Grid, HelpCircle, Settings, Flame } from 'lucide-react';
import { GameMode, ThemeConfig } from '../types';

interface HeaderProps {
  levelNumber: number;
  levelName: string;
  lives: number;
  maxLives: number;
  clearedCount: number;
  totalCount: number;
  theme: ThemeConfig;
  gameMode: GameMode;
  soundEnabled: boolean;
  multiplier?: string;
  onBack: () => void;
  onRestart: () => void;
  onToggleTheme: () => void;
  onToggleGameMode: () => void;
  onToggleSound: () => void;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  levelNumber,
  levelName,
  lives,
  maxLives,
  clearedCount,
  totalCount,
  theme,
  gameMode,
  soundEnabled,
  multiplier,
  onBack,
  onRestart,
  onToggleTheme,
  onToggleGameMode,
  onToggleSound,
  onOpenHelp,
  onOpenSettings,
}) => {
  const progressPercent = totalCount > 0 ? (clearedCount / totalCount) * 100 : 0;

  return (
    <header className="w-full max-w-md mx-auto pt-3 pb-2 px-4 select-none">
      {/* Top action row */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Back / Level selection button */}
        <button
          id="btn-level-select"
          onClick={onBack}
          aria-label="Level Select"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-slate-700 dark:text-zinc-200 font-semibold text-sm"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          <span className="font-heading tracking-tight">Level {levelNumber} / 107</span>
        </button>

        {/* Center: Lives (Hearts) Indicator */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxLives }).map((_, idx) => {
              const isAlive = idx < lives;
              return (
                <div
                  key={`heart-${idx}`}
                  className={`transition-all duration-300 transform ${
                    isAlive ? 'scale-100' : 'scale-90 opacity-40 grayscale'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-6 h-6 fill-current filter drop-shadow-sm transition-colors duration-200"
                    style={{
                      color: isAlive ? theme.activeHeartColor : theme.emptyHeartColor,
                    }}
                  >
                    {isAlive ? (
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    ) : (
                      // Broken Heart
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09L10 9l2 3-1 2 2 3-1 2 1.45 1.35z M13.5 17l1-2-2-3 1-2-1.5-3.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L13.5 17z" />
                    )}
                  </svg>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right utility buttons */}
        <div className="flex items-center gap-1">
          {/* Settings Button */}
          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="p-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-slate-600 dark:text-zinc-300"
            title="Snake Settings & Thickness"
          >
            <Settings className="w-4.5 h-4.5 stroke-[2]" />
          </button>

          {/* Restart */}
          <button
            id="btn-restart-level"
            onClick={onRestart}
            aria-label="Restart Level"
            className="p-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-slate-600 dark:text-zinc-300"
            title="Restart Level"
          >
            <RotateCcw className="w-4.5 h-4.5 stroke-[2]" />
          </button>

          {/* Theme Palette Switcher */}
          <button
            id="btn-toggle-theme"
            onClick={onToggleTheme}
            aria-label="Switch Theme"
            className="p-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-slate-600 dark:text-zinc-300"
            title="Switch Theme"
          >
            <Palette className="w-4.5 h-4.5 stroke-[2]" />
          </button>

          {/* Help button */}
          <button
            id="btn-help"
            onClick={onOpenHelp}
            aria-label="Instructions"
            className="p-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-slate-600 dark:text-zinc-300"
            title="Game Rules"
          >
            <HelpCircle className="w-4.5 h-4.5 stroke-[2]" />
          </button>
        </div>
      </div>

      {/* Level Progress Bar & Title & 3x Multiplier */}
      <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-zinc-400">
        <div className="flex items-center gap-1.5 truncate max-w-[200px]">
          <span className="font-semibold text-slate-700 dark:text-zinc-200 truncate">{levelName}</span>
          {multiplier && (
            <span className="shrink-0 flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-500/15 dark:bg-amber-400/15 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-bold border border-amber-500/25">
              <Flame className="w-2.5 h-2.5 text-amber-500" />
              <span>{multiplier}</span>
            </span>
          )}
        </div>
        <span>
          {clearedCount} / {totalCount} Cleared
        </span>
      </div>

      <div className="w-full bg-slate-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden mt-1 shadow-inner">
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: theme.highlightColor,
          }}
        />
      </div>
    </header>
  );
};
