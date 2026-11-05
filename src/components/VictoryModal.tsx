import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Star, ArrowRight, RotateCcw, Award, Flame, Zap } from 'lucide-react';
import { LevelData } from '../types';

interface VictoryModalProps {
  level: LevelData;
  stars: number;
  coinsEarned: number;
  onNextLevel: () => void;
  onReplay: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  level,
  stars,
  coinsEarned,
  onNextLevel,
  onReplay,
}) => {
  useEffect(() => {
    // Launch celebratory confetti burst
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
      });
    } catch {
      // Confetti fallback
    }
  }, []);

  const isRescue = !!level.rescueTarget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-xs bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-6 flex flex-col items-center text-center border border-slate-100 dark:border-zinc-800 animate-scale-up">
        {/* Top badge or animal icon */}
        {isRescue ? (
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border-2 border-emerald-400 flex items-center justify-center text-4xl shadow-inner mb-3 animate-bounce">
            {level.rescueTarget?.emoji}
          </div>
        ) : (
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 flex items-center justify-center text-amber-500 mb-3 shadow-inner">
            <Award className="w-9 h-9 stroke-[2.2]" />
          </div>
        )}

        <h2 className="text-2xl font-black font-heading text-slate-800 dark:text-zinc-100 tracking-tight">
          {isRescue ? 'Rescued! 🎉' : 'Level Cleared!'}
        </h2>

        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 mt-1 max-w-[220px]">
          {isRescue
            ? `You cleared the maze and freed the ${level.rescueTarget?.name}!`
            : `All arrows successfully untangled in ${level.name}!`}
        </p>

        {/* Stars rating */}
        <div className="flex items-center gap-2 my-4">
          {[1, 2, 3].map((starNum) => {
            const isEarned = starNum <= stars;
            return (
              <Star
                key={`star-${starNum}`}
                className={`w-9 h-9 transition-all duration-300 transform ${
                  isEarned
                    ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-md'
                    : 'text-slate-200 dark:text-zinc-700 fill-slate-100 dark:fill-zinc-800'
                }`}
              />
            );
          })}
        </div>

        {/* Reward pill */}
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-full px-4 py-1.5 flex items-center gap-2 mb-4">
          <span className="text-sm">🪙</span>
          <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
            +{coinsEarned} Coins Earned
          </span>
        </div>

        {/* 3x Harder Next Level Warning Banner */}
        <div className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-red-500/10 border border-amber-500/30 flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300 mb-4">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
            <span className="text-[11px] font-bold">Next Level: 3x HARDER!</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-600 text-white font-mono uppercase font-bold tracking-tight">
            3× जटिलता
          </span>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            id="btn-next-level"
            onClick={onNextLevel}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 via-emerald-600 to-teal-600 hover:from-amber-500 hover:to-teal-500 text-white font-bold text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
          >
            <span>Next Level (3x Harder)</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <button
            id="btn-replay-level"
            onClick={onReplay}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        </div>
      </div>
    </div>
  );
};
