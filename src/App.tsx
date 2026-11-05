import React, { useState, useEffect } from 'react';
import { Arrow, CollisionResult, LevelData, PlayerStats, ThemeId, ToolType } from './types';
import { INITIAL_LEVELS } from './data/levels';
import { THEMES } from './utils/themes';
import { SoundEngine } from './utils/audio';
import { findMovableArrows } from './utils/collision';
import { generateSolvableLevel } from './utils/generator';

import { Header } from './components/Header';
import { GameBoard } from './components/GameBoard';
import { PowerUpBar } from './components/PowerUpBar';
import { VictoryModal } from './components/VictoryModal';
import { GameOverModal } from './components/GameOverModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { HelpModal } from './components/HelpModal';
import { SettingsModal } from './components/SettingsModal';

const STATS_STORAGE_KEY = 'movlo_player_stats_v1';

export default function App() {
  // Load persistent stats
  const [stats, setStats] = useState<PlayerStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          theme: parsed.theme || 'classic',
          gameMode: 'arrow', // Default to clean normal arrow movement as requested
          arrowSound: parsed.arrowSound || 'slither',
        };
      }
    } catch {
      // Fallback
    }
    return {
      completedLevels: [],
      levelStars: {},
      coins: 50,
      inventory: {
        hint: 4,
        scissors: 3,
        radar: 2,
      },
      theme: 'classic',
      gameMode: 'arrow',
      difficulty: 'Hard',
      soundEnabled: true,
      vibrationEnabled: true,
      snakeThickness: 0.20,
      snakeScaleStyle: 'diamondback',
      difficultyMultiplier3x: true,
      arrowSound: 'slither',
    };
  });

  // Save stats on changes
  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Fallback
    }
  }, [stats]);

  // Current Level Management
  const [levelsList, setLevelsList] = useState<LevelData[]>(INITIAL_LEVELS);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);

  // Active level data with mutable arrows
  const activeLevelTemplate = levelsList[currentLevelIndex] || INITIAL_LEVELS[0];
  const [activeArrows, setActiveArrows] = useState<Arrow[]>([]);
  const [initialArrowCount, setInitialArrowCount] = useState<number>(0);

  // Lives & Mistake Tracking
  const [lives, setLives] = useState(3);
  const [mistakesThisLevel, setMistakesThisLevel] = useState(0);

  // Tools & UI states
  const [activeTool, setActiveTool] = useState<ToolType | null>(null);
  const [hintArrowId, setHintArrowId] = useState<string | null>(null);
  const [isRadarActive, setIsRadarActive] = useState(false);

  // Modals
  const [showVictory, setShowVictory] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Load level into active state
  const loadLevel = (template: LevelData) => {
    // Deep copy arrows
    const clonedArrows: Arrow[] = template.arrows.map((a) => ({
      ...a,
      points: a.points.map((p) => ({ ...p })),
    }));

    setActiveArrows(clonedArrows);
    setInitialArrowCount(clonedArrows.length);
    setLives(3);
    setMistakesThisLevel(0);
    setActiveTool(null);
    setHintArrowId(null);
    setIsRadarActive(false);
    setShowVictory(false);
    setShowGameOver(false);
  };

  // Initialize level when template changes
  useEffect(() => {
    loadLevel(activeLevelTemplate);
  }, [currentLevelIndex]);

  const currentTheme = THEMES[stats.theme] || THEMES.rainbow;

  // Toggle Theme
  const handleToggleTheme = () => {
    const themeCycle: ThemeId[] = ['rainbow', 'classic', 'dark', 'pastel'];
    const currentIdx = themeCycle.indexOf(stats.theme);
    const nextTheme = themeCycle[(currentIdx + 1) % themeCycle.length];
    setStats((prev) => ({ ...prev, theme: nextTheme }));
  };

  // Toggle Sound
  const handleToggleSound = () => {
    setStats((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  // Toggle Game Mode (Snake vs Arrow)
  const handleToggleGameMode = () => {
    setStats((prev) => ({
      ...prev,
      gameMode: prev.gameMode === 'snake' ? 'arrow' : 'snake',
    }));
  };

  // Restart Current Level
  const handleRestart = () => {
    loadLevel(activeLevelTemplate);
  };

  // Arrow / Snake Escaped (Successful slither crawl finished)
  const handleArrowEscaped = (arrowId: string) => {
    // Sound has already been played instantaneously upon tapping in GameBoard!
    if (hintArrowId === arrowId) {
      setHintArrowId(null);
    }

    setActiveArrows((prev) => {
      const next = prev.filter((a) => a.id !== arrowId);

      // Check level completion
      if (next.length === 0) {
        // Level cleared!
        setTimeout(() => {
          handleLevelCompleted();
        }, 300);
      }
      return next;
    });
  };

  // Arrow / Snake Blocked (Collision bump & recoil)
  const handleArrowBlocked = (_arrow: Arrow, _col: CollisionResult) => {
    SoundEngine.playSnakeBump(stats.soundEnabled);
    SoundEngine.playHeartBreak(stats.soundEnabled);
    SoundEngine.vibrate(70, stats.vibrationEnabled);

    setMistakesThisLevel((prev) => prev + 1);
    setLives((prevLives) => {
      const newLives = prevLives - 1;
      if (newLives <= 0) {
        setTimeout(() => {
          setShowGameOver(true);
        }, 350);
      }
      return Math.max(0, newLives);
    });
  };

  // Arrow Snipped via Scissors
  const handleArrowSnipped = (arrowId: string) => {
    SoundEngine.playCut(stats.soundEnabled);
    setActiveArrows((prev) => {
      const next = prev.filter((a) => a.id !== arrowId);
      if (next.length === 0) {
        setTimeout(() => {
          handleLevelCompleted();
        }, 300);
      }
      return next;
    });

    // Deduct scissors
    setStats((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        scissors: Math.max(0, prev.inventory.scissors - 1),
      },
    }));

    setActiveTool(null);
  };

  // Level Completed Handler
  const handleLevelCompleted = () => {
    SoundEngine.playWin(stats.soundEnabled);

    // Calculate stars: 3 stars (0 mistakes), 2 stars (1 mistake), 1 star (2+ mistakes)
    let earnedStars = 3;
    if (mistakesThisLevel === 1) earnedStars = 2;
    if (mistakesThisLevel >= 2) earnedStars = 1;

    const coinsEarned = 15 * earnedStars;

    setStats((prev) => {
      const isAlreadyCompleted = prev.completedLevels.includes(activeLevelTemplate.id);
      const newCompleted = isAlreadyCompleted
        ? prev.completedLevels
        : [...prev.completedLevels, activeLevelTemplate.id];

      const bestStars = Math.max(prev.levelStars[activeLevelTemplate.id] || 0, earnedStars);

      return {
        ...prev,
        coins: prev.coins + coinsEarned,
        completedLevels: newCompleted,
        levelStars: {
          ...prev.levelStars,
          [activeLevelTemplate.id]: bestStars,
        },
      };
    });

    setShowVictory(true);
  };

  // Next Level (Strict 3x Escalation)
  const handleNextLevel = () => {
    setShowVictory(false);
    if (currentLevelIndex < levelsList.length - 1) {
      setCurrentLevelIndex(currentLevelIndex + 1);
    } else {
      // Procedurally generate 3x harder next level
      const nextLevelNum = levelsList.length + 1;
      const newEndlessLevel = generateSolvableLevel(nextLevelNum);
      setLevelsList((prev) => [...prev, newEndlessLevel]);
      setCurrentLevelIndex(levelsList.length);
    }
  };

  // Power-Up: Hint (Points directly to one of the open arrows that can escape)
  const handleUseHint = () => {
    if (stats.inventory.hint <= 0) return;
    const movable = findMovableArrows(
      activeArrows,
      activeLevelTemplate.width,
      activeLevelTemplate.height,
      activeLevelTemplate.rescueTarget
    );

    if (movable.length > 0) {
      setHintArrowId(movable[0].id);
      SoundEngine.playHint(stats.soundEnabled);

      setStats((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          hint: Math.max(0, prev.inventory.hint - 1),
        },
      }));
    }
  };

  // Power-Up: Scissors
  const handleSelectScissors = () => {
    if (stats.inventory.scissors <= 0) return;
    setActiveTool((prev) => (prev === 'scissors' ? null : 'scissors'));
  };

  // Power-Up: Radar
  const handleUseRadar = () => {
    if (stats.inventory.radar <= 0 || isRadarActive) return;
    setIsRadarActive(true);
    SoundEngine.playHint(stats.soundEnabled);

    setStats((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        radar: Math.max(0, prev.inventory.radar - 1),
      },
    }));

    setTimeout(() => {
      setIsRadarActive(false);
    }, 4500);
  };

  // Second Chance on Game Over
  const handleSecondChance = () => {
    setShowGameOver(false);
    setLives(1);
  };

  // Select Level from Modal
  const handleSelectLevel = (levelId: number) => {
    const idx = levelsList.findIndex((l) => l.id === levelId);
    if (idx !== -1) {
      setCurrentLevelIndex(idx);
      setShowLevelSelect(false);
    }
  };

  // Generate Endless Level
  const handleGenerateEndless = (_difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert') => {
    const newEndless = generateSolvableLevel(levelsList.length + 1);
    setLevelsList((prev) => [...prev, newEndless]);
    setCurrentLevelIndex(levelsList.length);
    setShowLevelSelect(false);
  };

  const clearedCount = initialArrowCount - activeArrows.length;

  return (
    <main
      className={`min-h-screen w-full flex flex-col items-center justify-between transition-colors duration-300 ${
        stats.theme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Centered Device / App Shell */}
      <div
        className={`w-full max-w-md min-h-screen flex flex-col justify-between shadow-2xl relative transition-colors duration-300 ${currentTheme.bgClass}`}
      >
        {/* Top Header */}
        <Header
          levelNumber={activeLevelTemplate.id}
          levelName={activeLevelTemplate.name}
          lives={lives}
          maxLives={3}
          clearedCount={clearedCount}
          totalCount={initialArrowCount}
          theme={currentTheme}
          gameMode={stats.gameMode || 'snake'}
          soundEnabled={stats.soundEnabled}
          multiplier={activeLevelTemplate.multiplier}
          onBack={() => setShowLevelSelect(true)}
          onRestart={handleRestart}
          onToggleTheme={handleToggleTheme}
          onToggleGameMode={handleToggleGameMode}
          onToggleSound={handleToggleSound}
          onOpenHelp={() => setShowHelp(true)}
          onOpenSettings={() => setShowSettings(true)}
        />

        {/* Central Rescue / Silhouette Prompt Banner */}
        {activeLevelTemplate.silhouetteType ? (
          <div className="text-center pt-1 pb-1 px-4 select-none">
            <h1 className="text-base font-extrabold font-heading text-slate-800 dark:text-zinc-100 flex items-center justify-center gap-1.5">
              <span>{activeLevelTemplate.name}</span>
              <span className="text-lg">
                {activeLevelTemplate.silhouetteType === 'lion'
                  ? '🦁'
                  : activeLevelTemplate.silhouetteType === 'peacock'
                  ? '🦚'
                  : activeLevelTemplate.silhouetteType === 'elephant'
                  ? '🐘'
                  : activeLevelTemplate.silhouetteType === 'eagle'
                  ? '🦅'
                  : activeLevelTemplate.silhouetteType === 'dragon'
                  ? '🐉'
                  : '🐅'}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold border border-amber-500/25">
                {activeLevelTemplate.multiplier || '3x Escalation'}
              </span>
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              {activeLevelTemplate.tutorialTip || 'Tap outward unblocked arrows to untie the animal silhouette!'}
            </p>
          </div>
        ) : activeLevelTemplate.rescueTarget ? (
          <div className="text-center pt-1 pb-1 px-4 select-none">
            <h1 className="text-lg font-extrabold font-heading text-slate-800 dark:text-zinc-100 flex items-center justify-center gap-1.5">
              <span>Can you help set it free?</span>
              <span className="text-xl animate-pulse">{activeLevelTemplate.rescueTarget.emoji}</span>
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              👀 Which {stats.gameMode === 'snake' ? 'snake' : 'arrow'} should crawl out first?
            </p>
          </div>
        ) : (
          <div className="text-center pt-1 pb-1 px-4 select-none">
            <h1 className="text-lg font-extrabold font-heading text-slate-800 dark:text-zinc-100 flex items-center justify-center gap-1.5">
              <span>🏹 Arrow Logic Puzzle</span>
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Sirf 3-4 open arrows hain, baki sab locked hain! Sahi arrow tap kare jo seedha aage nikal jaye.
            </p>
          </div>
        )}

        {/* The Core Interactive SVG Puzzle Board */}
        <div className="flex-1 flex items-center justify-center w-full my-auto">
          <GameBoard
            level={{
              ...activeLevelTemplate,
              arrows: activeArrows,
            }}
            theme={currentTheme}
            gameMode={stats.gameMode || 'snake'}
            snakeThickness={stats.snakeThickness}
            snakeScaleStyle={stats.snakeScaleStyle}
            soundEnabled={stats.soundEnabled}
            arrowSound={stats.arrowSound || 'slither'}
            activeTool={activeTool}
            hintArrowId={hintArrowId}
            isRadarActive={isRadarActive}
            onArrowEscaped={handleArrowEscaped}
            onArrowBlocked={handleArrowBlocked}
            onArrowSnipped={handleArrowSnipped}
          />
        </div>

        {/* Bottom Power-Ups Bar (Hint, Scissors, Radar matching Screenshot 2 & 3) */}
        <footer className="w-full pb-3 pt-1">
          <PowerUpBar
            inventory={stats.inventory}
            activeTool={activeTool}
            onUseHint={handleUseHint}
            onSelectScissors={handleSelectScissors}
            onUseRadar={handleUseRadar}
            isRadarActive={isRadarActive}
          />
        </footer>
      </div>

      {/* MODALS */}
      {showVictory && (
        <VictoryModal
          level={activeLevelTemplate}
          stars={mistakesThisLevel === 0 ? 3 : mistakesThisLevel === 1 ? 2 : 1}
          coinsEarned={15 * (mistakesThisLevel === 0 ? 3 : mistakesThisLevel === 1 ? 2 : 1)}
          onNextLevel={handleNextLevel}
          onReplay={handleRestart}
        />
      )}

      {showGameOver && (
        <GameOverModal
          onRetry={handleRestart}
          onSecondChance={handleSecondChance}
          coins={stats.coins}
        />
      )}

      {showLevelSelect && (
        <LevelSelectModal
          levels={levelsList}
          currentLevelId={activeLevelTemplate.id}
          completedLevels={stats.completedLevels}
          levelStars={stats.levelStars}
          onSelectLevel={handleSelectLevel}
          onGenerateEndless={handleGenerateEndless}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

      {/* Settings Modal (Snake Thickness, Scales, Audio) */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        stats={stats}
        theme={currentTheme}
        onUpdateStats={setStats}
      />
    </main>
  );
}
