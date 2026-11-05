import React from 'react';
import { Lightbulb, Scissors, Grid3X3 } from 'lucide-react';
import { ToolType } from '../types';

interface PowerUpBarProps {
  inventory: {
    hint: number;
    scissors: number;
    radar: number;
  };
  activeTool: ToolType | null;
  onUseHint: () => void;
  onSelectScissors: () => void;
  onUseRadar: () => void;
  isRadarActive: boolean;
}

export const PowerUpBar: React.FC<PowerUpBarProps> = ({
  inventory,
  activeTool,
  onUseHint,
  onSelectScissors,
  onUseRadar,
  isRadarActive,
}) => {
  return (
    <div className="w-full max-w-xs mx-auto py-3 px-4 flex items-center justify-around gap-4 select-none">
      {/* 1. Hint Power-Up */}
      <div className="relative flex flex-col items-center">
        <button
          id="btn-powerup-hint"
          onClick={onUseHint}
          disabled={inventory.hint <= 0}
          aria-label="Use Hint"
          className="w-14 h-14 rounded-full bg-white dark:bg-zinc-800 shadow-md border border-slate-200/80 dark:border-zinc-700 flex items-center justify-center text-amber-500 hover:scale-105 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none cursor-pointer group"
          title="Hint: Show an arrow ready to move"
        >
          <div className="relative flex items-center justify-center">
            <Lightbulb className="w-7 h-7 stroke-[2.2] group-hover:fill-amber-100 transition-colors" />
            <span className="absolute -top-1 -right-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
              ✦
            </span>
          </div>
        </button>
        {/* Count Badge */}
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
          {inventory.hint}
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 mt-1">
          Hint
        </span>
      </div>

      {/* 2. Scissors Power-Up (Snip) */}
      <div className="relative flex flex-col items-center">
        <button
          id="btn-powerup-scissors"
          onClick={onSelectScissors}
          disabled={inventory.scissors <= 0}
          aria-label="Use Scissors"
          className={`w-14 h-14 rounded-full bg-white dark:bg-zinc-800 shadow-md border flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
            activeTool === 'scissors'
              ? 'border-indigo-600 ring-4 ring-indigo-500/30 text-indigo-600 bg-indigo-50/50'
              : 'border-slate-200/80 dark:border-zinc-700 text-indigo-500'
          }`}
          title="Scissors: Tap any arrow to snip it away"
        >
          <Scissors className="w-7 h-7 stroke-[2.2]" />
        </button>
        {/* Count Badge */}
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
          {inventory.scissors}
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 mt-1">
          {activeTool === 'scissors' ? 'Tap Arrow' : 'Cut'}
        </span>
      </div>

      {/* 3. Radar / Grid Scanner Power-Up */}
      <div className="relative flex flex-col items-center">
        <button
          id="btn-powerup-radar"
          onClick={onUseRadar}
          disabled={inventory.radar <= 0 || isRadarActive}
          aria-label="Use Radar Scanner"
          className={`w-14 h-14 rounded-full bg-white dark:bg-zinc-800 shadow-md border flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
            isRadarActive
              ? 'border-emerald-500 ring-4 ring-emerald-500/30 text-emerald-600 animate-pulse'
              : 'border-slate-200/80 dark:border-zinc-700 text-emerald-600'
          }`}
          title="Radar: Reveal all currently unblocked arrows"
        >
          <Grid3X3 className="w-7 h-7 stroke-[2.2]" />
        </button>
        {/* Count Badge */}
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
          {inventory.radar}
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 mt-1">
          Radar
        </span>
      </div>
    </div>
  );
};
