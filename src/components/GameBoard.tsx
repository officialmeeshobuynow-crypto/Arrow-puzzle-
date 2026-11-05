import React, { useState, useEffect, useRef } from 'react';
import { Arrow, ArrowSoundType, CollisionResult, GameMode, LevelData, Point, SnakeScaleStyle, ThemeConfig, ToolType } from '../types';
import { checkArrowCollision, getAllOccupiedCells } from '../utils/collision';
import { getSilhouetteMask } from '../utils/silhouetteGenerator';
import { AnimalCage } from './AnimalCage';
import { SnakePiece } from './SnakePiece';
import { SoundEngine } from '../utils/audio';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface GameBoardProps {
  level: LevelData;
  theme: ThemeConfig;
  gameMode: GameMode;
  snakeThickness?: number;
  snakeScaleStyle?: SnakeScaleStyle;
  soundEnabled?: boolean;
  arrowSound?: ArrowSoundType;
  activeTool: ToolType | null;
  hintArrowId: string | null;
  isRadarActive: boolean;
  onArrowEscaped: (arrowId: string) => void;
  onArrowBlocked: (arrow: Arrow, collision: CollisionResult) => void;
  onArrowSnipped: (arrowId: string) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  theme,
  gameMode,
  snakeThickness,
  snakeScaleStyle,
  soundEnabled = true,
  arrowSound = 'slither',
  activeTool,
  hintArrowId,
  isRadarActive,
  onArrowEscaped,
  onArrowBlocked,
  onArrowSnipped,
}) => {
  const { width, height, arrows, rescueTarget, silhouetteType } = level;

  // Zoom mode: 'fit' allows seeing the entire silhouette structure zoomed out
  const [zoomMode, setZoomMode] = useState<'fit' | 'normal'>('fit');

  // Track strictly the single currently escaping arrow ID (no multi/fake arrows ever)
  const [escapingId, setEscapingId] = useState<string | null>(null);
  const [bumpingId, setBumpingId] = useState<string | null>(null);
  const [impactPoint, setImpactPoint] = useState<Point | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const lastActionTimeRef = useRef<number>(0);

  // Responsive dynamic viewport sizing
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 400,
    h: typeof window !== 'undefined' ? window.innerHeight : 700,
  });

  useEffect(() => {
    const onResize = () => {
      setViewport({
        w: window.innerWidth,
        h: window.innerHeight,
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Adjust cell size so the square box fits neatly and does not grow oversized
  const availableW = Math.min(viewport.w - 24, 460);
  const availableH = Math.min(viewport.h - 250, 490);

  const baseCellSize = Math.max(
    8,
    Math.min(
      Math.floor(availableW / width),
      Math.floor(availableH / height),
      22
    )
  );

  const cellSize = zoomMode === 'fit' ? baseCellSize : Math.min(Math.round(baseCellSize * 1.35), 26);

  const boardPixelW = width * cellSize;
  const boardPixelH = height * cellSize;

  // Clear animation states on level reset or level change
  useEffect(() => {
    setEscapingId(null);
    setBumpingId(null);
    setImpactPoint(null);
  }, [level.id]);

  const handleArrowClick = (arrow: Arrow) => {
    // Record action timestamp for debouncing duplicate pointer events
    lastActionTimeRef.current = Date.now();

    // STRICT CONSTRAINT: Only the single tapped arrow crawls out!
    // If an arrow is already in motion or bumping, ignore all other taps immediately
    if (escapingId !== null || bumpingId !== null) return;

    // Scissors mode: immediate snip
    if (activeTool === 'scissors') {
      onArrowSnipped(arrow.id);
      return;
    }

    // Natural physical collision check: if unblocked, arrow escapes!
    const col = checkArrowCollision(arrow, arrows, width, height, rescueTarget);

    if (col.canMove) {
      // Play selected arrow sound (from the 10 customizable sound options)
      SoundEngine.playArrowSound((arrowSound || 'slither') as ArrowSoundType, soundEnabled);
      // Only this exact single arrow crawls out
      setEscapingId(arrow.id);
    } else {
      // Physically blocked by another arrow in front of its head! Trigger recoil bump
      setBumpingId(arrow.id);
      if (col.collisionPoint) {
        setImpactPoint(col.collisionPoint);
      } else {
        const head = arrow.points[arrow.points.length - 1];
        setImpactPoint(head);
      }
      onArrowBlocked(arrow, col);
    }
  };

  const handleEscapeComplete = (arrowId: string) => {
    setEscapingId(null);
    onArrowEscaped(arrowId);
  };

  const handleBumpComplete = () => {
    setBumpingId(null);
    setImpactPoint(null);
  };

  // Instant 1-tap fallback on SVG canvas if tap landed slightly off-center on mobile
  const handleSvgTap = (e: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) => {
    const now = Date.now();
    // If handled within the last 350ms by SnakePiece directly, ignore
    if (now - lastActionTimeRef.current < 350) return;
    if (escapingId !== null || bumpingId !== null) return;
    if (!svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    // Convert screen coordinates into SVG coordinate system
    const totalSvgW = boardPixelW + 16;
    const totalSvgH = boardPixelH + 16;
    const svgX = ((e.clientX - rect.left) / rect.width) * totalSvgW - 8;
    const svgY = ((e.clientY - rect.top) / rect.height) * totalSvgH - 8;

    let closestArrow: Arrow | null = null;
    let minDistance = Infinity;

    for (const arrow of arrows) {
      // 1. Check head proximity (most common tap location)
      const head = arrow.points[arrow.points.length - 1];
      const hx = head.x * cellSize + cellSize / 2;
      const hy = head.y * cellSize + cellSize / 2;
      const distHead = Math.hypot(svgX - hx, svgY - hy);
      if (distHead < minDistance) {
        minDistance = distHead;
        closestArrow = arrow;
      }

      // 2. Check all segment cells
      const cells = getAllOccupiedCells(arrow);
      for (const c of cells) {
        const cx = c.x * cellSize + cellSize / 2;
        const cy = c.y * cellSize + cellSize / 2;
        const d = Math.hypot(svgX - cx, svgY - cy);
        if (d < minDistance) {
          minDistance = d;
          closestArrow = arrow;
        }
      }
    }

    // If tap landed within comfortable touch range (cellSize * 1.25 or 24px)
    if (closestArrow && minDistance <= Math.max(24, cellSize * 1.25)) {
      handleArrowClick(closestArrow);
    }
  };

  const clearedCount = level.arrows.length; // Total count
  const unlockedRatio = 1 - arrows.length / Math.max(1, clearedCount);

  // Compute silhouette cells for the ambient silhouette underlay
  const isSilhouette = Boolean(silhouetteType);
  const maskFn = silhouetteType ? getSilhouetteMask(silhouetteType, width, height) : null;

  return (
    <div className="relative flex flex-col items-center justify-center p-2 select-none overflow-hidden touch-none">
      {/* Zoom Mode & Structure Bar */}
      <div className="w-full max-w-md flex items-center justify-between px-2 mb-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-bold text-slate-700 dark:text-zinc-200">
            {level.name}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
            🎯 3-4 Open Paths
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20 font-semibold flex items-center gap-1">
            <span>🏹</span>
            <span>Straight Arrows</span>
          </span>
        </div>

        <button
          id="btn-toggle-zoom"
          onClick={() => setZoomMode((prev) => (prev === 'fit' ? 'normal' : 'fit'))}
          className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all cursor-pointer font-medium text-[11px]"
          title={zoomMode === 'fit' ? 'Zoom In for closer view' : 'Zoom Out to see entire maze'}
        >
          {zoomMode === 'fit' ? (
            <>
              <ZoomIn className="w-3.5 h-3.5 text-blue-500" />
              <span>Zoom In</span>
            </>
          ) : (
            <>
              <ZoomOut className="w-3.5 h-3.5 text-blue-500" />
              <span>Full Maze</span>
            </>
          )}
        </button>
      </div>

      {/* Outer Game Canvas Card */}
      <div
        className="relative rounded-2xl shadow-xl overflow-hidden border border-slate-200/80 dark:border-zinc-800 transition-all duration-200"
        style={{
          width: boardPixelW + 16,
          height: boardPixelH + 16,
          backgroundColor: theme.boardBg,
        }}
      >
        <svg
          ref={svgRef}
          width={boardPixelW + 16}
          height={boardPixelH + 16}
          viewBox={`-8 -8 ${boardPixelW + 16} ${boardPixelH + 16}`}
          className="w-full h-full cursor-pointer select-none"
          style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
          onPointerDown={handleSvgTap}
          onClick={handleSvgTap}
        >
          <defs>
            {/* Prison cage floor gradient */}
            <radialGradient id="cageBackdropGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#475569" stopOpacity="0.45" />
            </radialGradient>
          </defs>

          {/* 1. Dot-Matrix Grid Background (Clean plain canvas on silhouette levels, matching uploaded image) */}
          {!isSilhouette && (
            <g id="grid-dots" opacity={0.65}>
              {Array.from({ length: width }).map((_, col) =>
                Array.from({ length: height }).map((_, row) => (
                  <circle
                    key={`dot-${col}-${row}`}
                    cx={col * cellSize + cellSize / 2}
                    cy={row * cellSize + cellSize / 2}
                    r={1.5}
                    fill={theme.dotColor}
                  />
                ))
              )}
            </g>
          )}

          {/* 2. Animal Cage (If rescue level) */}
          {rescueTarget && (
            <AnimalCage
              rescueTarget={rescueTarget}
              cellSize={cellSize}
              isCompleted={arrows.length === 0}
              unlockedRatio={unlockedRatio}
            />
          )}

          {/* 3. Render Snakes / Arrows Layer */}
          <g id="snakes-layer">
            {arrows.map((arrow) => {
              const isEscaping = escapingId === arrow.id;
              const isBumping = bumpingId === arrow.id;
              const isHinted = hintArrowId === arrow.id;

              let isRadarSolvable = false;
              if (isRadarActive) {
                isRadarSolvable = checkArrowCollision(arrow, arrows, width, height, rescueTarget).canMove;
              }

              return (
                <SnakePiece
                  key={arrow.id}
                  arrow={arrow}
                  cellSize={cellSize}
                  boardWidth={width}
                  boardHeight={height}
                  theme={theme}
                  gameMode={gameMode}
                  snakeThickness={snakeThickness}
                  snakeScaleStyle={snakeScaleStyle}
                  isHinted={isHinted}
                  isRadarActive={isRadarActive}
                  isRadarSolvable={isRadarSolvable}
                  isEscaping={isEscaping}
                  isBumping={isBumping}
                  onClick={() => handleArrowClick(arrow)}
                  onEscapeComplete={() => handleEscapeComplete(arrow.id)}
                  onBumpComplete={handleBumpComplete}
                />
              );
            })}
          </g>

          {/* 4. Impact spark when bumping an obstacle */}
          {impactPoint && (
            <g
              transform={`translate(${impactPoint.x * cellSize + cellSize / 2}, ${
                impactPoint.y * cellSize + cellSize / 2
              })`}
              className="animate-ping pointer-events-none"
            >
              <circle r={cellSize * 0.4} fill="#ef4444" opacity={0.7} />
              <line x1={-8} y1={-8} x2={8} y2={8} stroke="#ffffff" strokeWidth={2} />
              <line x1={8} y1={-8} x2={-8} y2={8} stroke="#ffffff" strokeWidth={2} />
            </g>
          )}

          {/* 5. Tutorial Guide Hand matching reference screenshot at bottom */}
          {(hintArrowId || arrows.length === level.arrows.length) && (() => {
            const targetArrow = hintArrowId
              ? arrows.find((a) => a.id === hintArrowId)
              : arrows.find((a) => checkArrowCollision(a, arrows, width, height).canMove);
            if (!targetArrow) return null;
            const head = targetArrow.points[targetArrow.points.length - 1];
            const px = head.x * cellSize + cellSize / 2;
            const py = head.y * cellSize + cellSize / 2;
            return (
              <g
                transform={`translate(${px}, ${py + cellSize * 1.1})`}
                className="animate-bounce pointer-events-none transition-all duration-300"
              >
                <text x="0" y="0" textAnchor="middle" fontSize={cellSize * 1.6} style={{ userSelect: 'none' }}>
                  👆
                </text>
              </g>
            );
          })()}
        </svg>

        {/* Scissors Mode indicator floating banner */}
        {activeTool === 'scissors' && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 animate-pulse select-none">
            <span>✂️ Tap any arrow to snip!</span>
          </div>
        )}
      </div>
    </div>
  );
};

