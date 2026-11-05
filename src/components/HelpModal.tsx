import React from 'react';
import { X, CheckCircle, AlertTriangle, Sparkles, Heart } from 'lucide-react';

interface HelpModalProps {
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in select-none">
      <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-6 flex flex-col max-h-[85vh] border border-slate-100 dark:border-zinc-800">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏹</span>
            <h2 className="text-lg font-bold font-heading text-slate-800 dark:text-zinc-100">
              How to Play / कैसे खेलें
            </h2>
          </div>
          <button
            id="btn-close-help"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3.5 text-xs text-slate-600 dark:text-zinc-300">
          {/* Rule 1 */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
            <CheckCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800 dark:text-zinc-100">
                1. Tap Unblocked Arrows
              </p>
              <p className="text-slate-500 dark:text-zinc-400 mt-0.5">
                Observe the arrow's head. If its forward path to the outside border is completely clear, tap it to set it free!
              </p>
            </div>
          </div>

          {/* Rule 2 */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40">
            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800 dark:text-zinc-100">
                2. Avoid Collisions (3 Lives)
              </p>
              <p className="text-slate-500 dark:text-zinc-400 mt-0.5">
                If the arrow bumps into another arrow, it will bounce back and you lose 1 Heart (<Heart className="w-3 h-3 inline text-rose-500 fill-rose-500" />)!
              </p>
            </div>
          </div>

          {/* Rule 3 */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
            <span className="text-xl shrink-0">🦚</span>
            <div>
              <p className="font-bold text-slate-800 dark:text-zinc-100">
                3. Animal Rescue Mode
              </p>
              <p className="text-slate-500 dark:text-zinc-400 mt-0.5">
                In rescue levels, untangle the arrows surrounding the cage. Once cleared, the cage unlocks and the animal is freed!
              </p>
            </div>
          </div>

          {/* Rule 4 */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800 dark:text-zinc-100">
                4. Power-ups
              </p>
              <p className="text-slate-500 dark:text-zinc-400 mt-0.5">
                • 💡 <b>Hint</b>: Highlights an arrow that is ready to move.<br />
                • ✂️ <b>Cut</b>: Snips away any stuck arrow safely.<br />
                • ⌗ <b>Radar</b>: Temporarily colors free arrows green!
              </p>
            </div>
          </div>
        </div>

        {/* Got it button */}
        <button
          id="btn-got-it-help"
          onClick={onClose}
          className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-xs shadow hover:opacity-90 transition-opacity cursor-pointer"
        >
          Got It, Let's Play!
        </button>
      </div>
    </div>
  );
};
