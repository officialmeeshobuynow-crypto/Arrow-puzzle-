import React from 'react';
import { X, Sliders, Volume2, VolumeX, Smartphone, Eye, Sparkles, ShieldAlert, Check, Play, Music } from 'lucide-react';
import { ArrowSoundType, GameMode, PlayerStats, SnakeScaleStyle, ThemeConfig } from '../types';
import { ARROW_SOUND_OPTIONS, SoundEngine } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
  theme: ThemeConfig;
  onUpdateStats: (updater: (prev: PlayerStats) => PlayerStats) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  stats,
  theme,
  onUpdateStats,
}) => {
  if (!isOpen) return null;

  const handleThicknessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    onUpdateStats((prev) => ({
      ...prev,
      snakeThickness: val,
    }));
  };

  const setThicknessPreset = (val: number) => {
    onUpdateStats((prev) => ({
      ...prev,
      snakeThickness: val,
    }));
  };

  const handleScaleStyleChange = (style: SnakeScaleStyle) => {
    onUpdateStats((prev) => ({
      ...prev,
      snakeScaleStyle: style,
    }));
  };

  const handleArrowSoundChange = (soundId: ArrowSoundType) => {
    onUpdateStats((prev) => ({
      ...prev,
      arrowSound: soundId,
    }));
    SoundEngine.playArrowSound(soundId, true);
  };

  const handlePreviewSound = (e: React.MouseEvent, soundId: ArrowSoundType) => {
    e.stopPropagation();
    SoundEngine.playArrowSound(soundId, true);
  };

  const handleToggleSound = () => {
    onUpdateStats((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  };

  const handleToggleVibration = () => {
    onUpdateStats((prev) => ({
      ...prev,
      vibrationEnabled: !prev.vibrationEnabled,
    }));
  };

  const handleToggleGameMode = (mode: GameMode) => {
    onUpdateStats((prev) => ({
      ...prev,
      gameMode: mode,
    }));
  };

  const thickness = stats.snakeThickness || 0.20;
  const currentScaleStyle = stats.snakeScaleStyle || 'diamondback';

  // Preview dimensions
  const previewCell = 48;
  const previewStroke = previewCell * thickness;

  return (
    <div
      id="modal-settings-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="modal-settings-card"
        className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden text-slate-800 dark:text-zinc-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 dark:bg-emerald-400/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg leading-tight">Settings & Customization</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Snake Thickness & Realism Options</p>
            </div>
          </div>
          <button
            id="btn-close-settings"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Live Interactive Snake Preview */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900 text-white shadow-inner flex flex-col items-center justify-center relative overflow-hidden border border-slate-700/50">
            <div className="text-[11px] font-semibold text-emerald-400 tracking-wider uppercase mb-1 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>Real-Time Snake Preview (लाइव प्रिव्यू)</span>
            </div>

            {/* SVG Live Snake Graphic */}
            <svg width="220" height="70" viewBox="0 0 220 70" className="my-1">
              {/* Drop Shadow */}
              <path
                d="M 25 35 Q 70 15 110 35 T 180 35"
                fill="none"
                stroke="rgba(0,0,0,0.5)"
                strokeWidth={previewStroke + 3}
                strokeLinecap="round"
                transform="translate(2, 3)"
              />
              {/* Outer ventral rim */}
              <path
                d="M 25 35 Q 70 15 110 35 T 180 35"
                fill="none"
                stroke="#09090b"
                strokeWidth={previewStroke + 2}
                strokeLinecap="round"
              />
              {/* Muscular Snake Body */}
              <path
                d="M 25 35 Q 70 15 110 35 T 180 35"
                fill="none"
                stroke="#059669"
                strokeWidth={previewStroke}
                strokeLinecap="round"
              />
              {/* Scales pattern */}
              <path
                d="M 25 35 Q 70 15 110 35 T 180 35"
                fill="none"
                stroke="#ffffff"
                strokeWidth={previewStroke * 0.42}
                strokeDasharray="3 5"
                strokeLinecap="round"
                opacity={0.35}
              />
              {/* 3D Dorsal Spine Sheen */}
              <path
                d="M 25 35 Q 70 15 110 35 T 180 35"
                fill="none"
                stroke="#ffffff"
                strokeWidth={Math.max(1, previewStroke * 0.22)}
                strokeLinecap="round"
                opacity={0.45}
              />
              {/* Tapered Tail */}
              <g transform="translate(25, 35) rotate(180)">
                <path
                  d={`M -${previewStroke * 0.48} 0 L 0 ${previewStroke * 1.3} L ${previewStroke * 0.48} 0 Z`}
                  fill="#059669"
                  stroke="#09090b"
                  strokeWidth={0.8}
                />
              </g>
              {/* Viper Head */}
              <g transform="translate(185, 35) rotate(90)">
                {/* Forked red tongue */}
                <path
                  d="M 0 0 L 0 -8 M 0 -8 L -3 -12 M 0 -8 L 3 -12"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                />
                {/* Triangular skull */}
                <path
                  d={`M 0 -18 C -${previewStroke * 0.45} -14 -${previewStroke * 0.95} -4 -${previewStroke * 1.15} 6 C -${previewStroke * 0.85} 13 -${previewStroke * 0.32} 16 0 14 C ${previewStroke * 0.32} 16 ${previewStroke * 0.85} 13 ${previewStroke * 1.15} 6 C ${previewStroke * 0.95} -4 ${previewStroke * 0.45} -14 0 -18 Z`}
                  fill="#059669"
                  stroke="#09090b"
                  strokeWidth={1.4}
                />
                {/* Left eye slit */}
                <ellipse cx={-previewStroke * 0.65} cy={-2} rx={2.4} ry={3.4} fill="#f59e0b" stroke="#09090b" strokeWidth={0.8} />
                <ellipse cx={-previewStroke * 0.65} cy={-2} rx={0.65} ry={2.6} fill="#09090b" />
                <circle cx={-previewStroke * 0.65 - 0.7} cy={-3} r={0.5} fill="#ffffff" />
                {/* Right eye slit */}
                <ellipse cx={previewStroke * 0.65} cy={-2} rx={2.4} ry={3.4} fill="#f59e0b" stroke="#09090b" strokeWidth={0.8} />
                <ellipse cx={previewStroke * 0.65} cy={-2} rx={0.65} ry={2.6} fill="#09090b" />
                <circle cx={previewStroke * 0.65 - 0.7} cy={-3} r={0.5} fill="#ffffff" />
              </g>
            </svg>

            <div className="text-xs text-slate-300 font-mono mt-1">
              Thickness: <span className="text-emerald-400 font-bold">{Math.round(thickness * 100)}%</span> of cell (
              {thickness <= 0.18 ? 'Ultra Thin / एकदम पतला' : thickness <= 0.24 ? 'Slender / पतला (Default)' : thickness <= 0.32 ? 'Medium / मध्यम' : 'Thick / मोटा'}
              )
            </div>
          </div>

          {/* Section 2: Snake Thickness Slider & Presets */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="slider-snake-thickness" className="text-sm font-bold text-slate-700 dark:text-zinc-200">
                Snake Thickness (साँप की मोटाई)
              </label>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                {Math.round(thickness * 100)}%
              </span>
            </div>

            <input
              id="slider-snake-thickness"
              type="range"
              min="0.14"
              max="0.40"
              step="0.02"
              value={thickness}
              onChange={handleThicknessChange}
              className="w-full h-2 bg-slate-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />

            {/* Quick Thickness Buttons */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[
                { label: 'Ultra Thin', hindi: 'एकदम पतला', val: 0.16 },
                { label: 'Slender', hindi: 'पतला (Def)', val: 0.20 },
                { label: 'Medium', hindi: 'मध्यम', val: 0.28 },
                { label: 'Thick', hindi: 'मोटा', val: 0.38 },
              ].map((preset) => {
                const isActive = Math.abs(thickness - preset.val) < 0.03;
                return (
                  <button
                    key={preset.label}
                    onClick={() => setThicknessPreset(preset.val)}
                    className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800/60 text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-semibold">{preset.label}</div>
                    <div className="text-[10px] opacity-80">{preset.hindi}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Snake Scales & Skin Style */}
          <div className="space-y-2.5">
            <label className="text-sm font-bold text-slate-700 dark:text-zinc-200">
              Reptile Scale Texture (त्वचा की बनावट)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'diamondback', name: 'Diamondback', desc: 'डायमंड वाइपर' },
                { id: 'python', name: 'Reticulated Python', desc: 'अजगर स्केल्स' },
                { id: 'viper', name: 'Emerald Viper', desc: 'वाइपर शेवरॉन' },
                { id: 'cobra', name: 'Royal Cobra', desc: 'शाही कोबरा' },
              ].map((style) => {
                const isActive = currentScaleStyle === style.id;
                return (
                  <button
                    key={style.id}
                    onClick={() => handleScaleStyleChange(style.id as SnakeScaleStyle)}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-bold'
                        : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{style.name}</div>
                      <div className="text-[10px] opacity-75">{style.desc}</div>
                    </div>
                    {isActive && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Strict 3x Difficulty Escalation Rule */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/30 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                Next Level 3x Harder (3 गुना कठिन अगला लेवल)
              </div>
              <p className="text-[11px] text-amber-700/90 dark:text-amber-300/80 leading-relaxed mt-0.5">
                Strict Difficulty Escalation is ACTIVE: Every subsequent level multiplies grid density, serpent count, and interlocking cascade depth by 3x.
              </p>
            </div>
          </div>

          {/* Section 5: Mode & Audio Controls */}
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-3">
            {/* Visual Style: Realistic Snake vs Arrow */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-700 dark:text-zinc-200">Graphic Style</div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400">Realistic 3D Snake or Classic Arrow</div>
              </div>
              <div className="flex rounded-xl p-1 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                <button
                  onClick={() => handleToggleGameMode('snake')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    stats.gameMode === 'snake'
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  🐍 Snake
                </button>
                <button
                  onClick={() => handleToggleGameMode('arrow')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    stats.gameMode === 'arrow'
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  ➡️ Arrow
                </button>
              </div>
            </div>

            {/* Sound Effects Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {stats.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <div>
                  <div className="text-xs font-bold text-slate-700 dark:text-zinc-200">Sound Effects (ध्वनि)</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">Master audio switch for slither & collision sounds</div>
                </div>
              </div>
              <button
                onClick={handleToggleSound}
                className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  stats.soundEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    stats.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Section: Arrow Sound Customization (10 Sound Options) */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Music className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                    Arrow Sound Modification (तीर ध्वनि - 10 विकल्प)
                  </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                  10 Options
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight">
                तीर रेंगने की आवाज बदलने के लिए विकल्प चुनें। सुनने के लिए ▶️ दबाएं:
              </p>

              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {ARROW_SOUND_OPTIONS.map((opt) => {
                  const isSelected = (stats.arrowSound || 'slither') === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleArrowSoundChange(opt.id)}
                      className={`p-2 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer select-none ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold shadow-xs'
                          : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-700 dark:text-zinc-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 pr-1">
                        <span className="text-sm shrink-0">{opt.icon}</span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold truncate">{opt.name}</div>
                          <div className="text-[9px] opacity-75 truncate">{opt.hindiName}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          title="Preview sound"
                          onClick={(e) => handlePreviewSound(e, opt.id)}
                          className="p-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-slate-600 dark:text-zinc-400 hover:text-emerald-600 transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                        </button>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Vibration Feedback */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-500" />
                <div>
                  <div className="text-xs font-bold text-slate-700 dark:text-zinc-200">Haptic Feedback (कंपन)</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">Tactile rumble on mistake & clear</div>
                </div>
              </div>
              <button
                onClick={handleToggleVibration}
                className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  stats.vibrationEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    stats.vibrationEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex justify-end">
          <button
            id="btn-save-settings"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>Apply Changes (सहेजें)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
