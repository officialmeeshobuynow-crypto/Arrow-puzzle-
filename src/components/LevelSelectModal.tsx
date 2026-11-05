import React, { useState } from 'react';
import { X, Star, Lock, Sparkles, Trophy } from 'lucide-react';
import { LevelData } from '../types';

interface LevelSelectModalProps {
  levels: LevelData[];
  currentLevelId: number;
  completedLevels: number[];
  levelStars: Record<number, number>;
  onSelectLevel: (levelId: number) => void;
  onGenerateEndless: (difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert') => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  levels,
  currentLevelId,
  completedLevels,
  levelStars,
  onSelectLevel,
  onGenerateEndless,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'novice' | 'advanced' | 'master' | 'grandmaster' | 'endless'>('all');
  const [endlessDiff, setEndlessDiff] = useState<'Easy' | 'Medium' | 'Hard' | 'Expert'>('Hard');
  const [rangeFilter, setRangeFilter] = useState<'all' | '1-25' | '26-50' | '51-75' | '76-107'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  let filteredLevels = levels.filter((lvl) => {
    if (activeTab === 'novice') return lvl.id <= 25;
    if (activeTab === 'advanced') return lvl.id >= 26 && lvl.id <= 50;
    if (activeTab === 'master') return lvl.id >= 51 && lvl.id <= 75;
    if (activeTab === 'grandmaster') return lvl.id >= 76 && lvl.id <= 107;
    return true;
  });

  if (rangeFilter !== 'all') {
    const [minStr, maxStr] = rangeFilter.split('-');
    const min = parseInt(minStr, 10);
    const max = parseInt(maxStr, 10);
    filteredLevels = filteredLevels.filter((lvl) => lvl.id >= min && lvl.id <= max);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredLevels = filteredLevels.filter(
      (lvl) => lvl.id.toString() === q || lvl.name.toLowerCase().includes(q)
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in select-none">
      <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-5 flex flex-col max-h-[90vh] border border-slate-100 dark:border-zinc-800">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-bold font-heading text-slate-800 dark:text-zinc-100 leading-tight">
                Animal Rescue Levels (1 - 107)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                107 Hard Winding Labyrinth Mazes to Free Locked Animals
              </p>
            </div>
          </div>
          <button
            id="btn-close-level-select"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800 rounded-xl my-2.5 overflow-x-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 min-w-[70px] py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
            }`}
          >
            All (107)
          </button>
          <button
            onClick={() => setActiveTab('novice')}
            className={`flex-1 min-w-[85px] py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'novice'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
            }`}
          >
            Novice 🌀
          </button>
          <button
            onClick={() => setActiveTab('advanced')}
            className={`flex-1 min-w-[95px] py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'advanced'
                ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
            }`}
          >
            Advanced ⚡
          </button>
          <button
            onClick={() => setActiveTab('master')}
            className={`flex-1 min-w-[85px] py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'master'
                ? 'bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
            }`}
          >
            Master 🔥
          </button>
          <button
            onClick={() => setActiveTab('grandmaster')}
            className={`flex-1 min-w-[105px] py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'grandmaster'
                ? 'bg-white dark:bg-zinc-900 text-rose-600 dark:text-rose-400 shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
            }`}
          >
            Grandmaster 👑
          </button>
          <button
            onClick={() => setActiveTab('endless')}
            className={`flex-1 min-w-[75px] py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'endless'
                ? 'bg-white dark:bg-zinc-900 text-purple-600 dark:text-purple-400 shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800'
            }`}
          >
            Endless ♾️
          </button>
        </div>

        {/* Quick Range Jumps (1-25, 26-50, 51-75, 76-107) */}
        {activeTab !== 'endless' && (
          <div className="flex items-center gap-1.5 mb-2.5 overflow-x-auto pb-0.5">
            {(['all', '1-25', '26-50', '51-75', '76-107'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRangeFilter(r)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                  rangeFilter === r
                    ? 'border-blue-500 bg-blue-500 text-white shadow-xs'
                    : 'border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-400 hover:bg-slate-100'
                }`}
              >
                {r === 'all' ? 'All Range' : `Lv ${r}`}
              </button>
            ))}
          </div>
        )}

        {/* Levels Grid */}
        <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-3">
          {activeTab !== 'endless' ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {filteredLevels.map((lvl) => {
                const isCurrent = lvl.id === currentLevelId;
                const isCompleted = completedLevels.includes(lvl.id);
                const stars = levelStars[lvl.id] || 0;

                return (
                  <button
                    key={`level-card-${lvl.id}`}
                    id={`btn-select-level-${lvl.id}`}
                    onClick={() => onSelectLevel(lvl.id)}
                    className={`relative p-2.5 rounded-2xl border flex flex-col items-center justify-between text-center transition-all duration-150 cursor-pointer ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 shadow-md ring-2 ring-blue-500/20'
                        : isCompleted
                        ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/10 hover:border-emerald-400'
                        : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">
                        #{lvl.id}
                      </span>
                      {isCompleted && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-900" />
                      )}
                    </div>

                    {/* Animal Rescue Icon */}
                    <span className="text-2xl mb-1">
                      {lvl.rescueTarget?.emoji || (lvl.id <= 25 ? '🌀' : lvl.id <= 50 ? '⚡' : lvl.id <= 75 ? '🔥' : '👑')}
                    </span>

                    <span className="text-[11px] font-bold text-slate-800 dark:text-zinc-200 line-clamp-1">
                      {lvl.name}
                    </span>

                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                        {lvl.multiplier || '3x'}
                      </span>
                    </div>

                    {/* Stars count */}
                    <div className="flex items-center gap-0.5 mt-1.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={`lvl-${lvl.id}-s-${s}`}
                          className={`w-2.5 h-2.5 ${
                            s <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200 dark:text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            // Endless Procedural Level Generator UI
            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/80 dark:border-indigo-900/40 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center mb-2">
                <Sparkles className="w-6 h-6" />
              </div>

              <h3 className="font-bold text-slate-800 dark:text-zinc-100 font-heading">
                Infinite Puzzle Generator
              </h3>

              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 mb-4">
                Generates a fresh, 100% solvable puzzle maze with unique arrow combinations every time!
              </p>

              {/* Difficulty selector */}
              <div className="w-full grid grid-cols-2 gap-2 mb-4">
                {(['Easy', 'Medium', 'Hard', 'Expert'] as const).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setEndlessDiff(diff)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      endlessDiff === diff
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:border-slate-300'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              <button
                id="btn-generate-endless"
                onClick={() => onGenerateEndless(endlessDiff)}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all"
              >
                <span>Generate & Play</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
