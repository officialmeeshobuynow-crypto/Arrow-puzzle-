import React from 'react';
import { RotateCcw, Heart, Sparkles } from 'lucide-react';

interface GameOverModalProps {
  onRetry: () => void;
  onSecondChance: () => void;
  coins: number;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  onRetry,
  onSecondChance,
  coins,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-xs bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-6 flex flex-col items-center text-center border border-slate-100 dark:border-zinc-800 animate-scale-up">
        {/* Broken Hearts Icon */}
        <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/60 border border-rose-200 flex items-center justify-center text-rose-500 mb-3 shadow-inner">
          <Heart className="w-8 h-8 stroke-[2.2] fill-rose-500/20" />
        </div>

        <h2 className="text-2xl font-black font-heading text-slate-800 dark:text-zinc-100 tracking-tight">
          3 Dil Khatm! (Out of Lives)
        </h2>

        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 mt-1 mb-5 max-w-[240px]">
          Galat arrow par tap hua. Maze me sirf 1 hi right arrow chhipa hai!
        </p>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2.5">
          {/* Main Restart Button requested by user */}
          <button
            id="btn-retry-level"
            onClick={onRetry}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>Dobara Khele (Restart 3 Lives)</span>
          </button>

          {/* Second chance button */}
          <button
            id="btn-second-chance"
            onClick={onSecondChance}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>+1 Life & Resume Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};
