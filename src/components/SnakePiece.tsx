import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Arrow, Point, ThemeConfig } from '../types';
import { getExtendedPath, getPolylineLength, slicePolyline } from '../utils/snakePath';

interface SnakePieceProps {
  arrow: Arrow;
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  theme: ThemeConfig;
  gameMode?: 'snake' | 'arrow';
  snakeThickness?: number;
  isHinted: boolean;
  isRadarActive: boolean;
  isRadarSolvable: boolean;
  isEscaping: boolean;
  isBumping: boolean;
  onClick: () => void;
  onEscapeComplete: () => void;
  onBumpComplete: () => void;
}

export const SnakePiece: React.FC<SnakePieceProps> = ({
  arrow,
  cellSize,
  boardWidth,
  boardHeight,
  theme,
  isHinted,
  isRadarActive,
  isRadarSolvable,
  isEscaping,
  isBumping,
  onClick,
  onEscapeComplete,
  onBumpComplete,
}) => {
  // Movement distance along the polyline path
  const [moveDist, setMoveDist] = useState(0);
  const animRef = useRef<number | null>(null);

  const totalBodyLen = useMemo(() => getPolylineLength(arrow.points), [arrow.points]);
  const exitDistance = Math.max(boardWidth, boardHeight) + totalBodyLen + 10;

  const extPath = useMemo(() => {
    return getExtendedPath(arrow.points, arrow.direction, exitDistance + 5);
  }, [arrow.points, arrow.direction, exitDistance]);

  // Crawling / slithering motion along the polyline track ("rengte huye nikalna na ki slide hona")
  useEffect(() => {
    if (!isEscaping) return;

    const startTime = performance.now();
    const totalTravel = totalBodyLen + exitDistance;
    // Comfortable, clear crawl speed so the slither around every bend is visible
    const duration = Math.max(750, Math.min(1300, totalTravel * 32));

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      // Continuous forward crawl along the winding track
      const travel = p * totalTravel;
      setMoveDist(travel);

      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        onEscapeComplete();
      }
    };

    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isEscaping, totalBodyLen, exitDistance, onEscapeComplete]);

  // Handle bump recoil when blocked: nudges slightly along its neck and snaps back
  useEffect(() => {
    if (!isBumping) return;

    const startTime = performance.now();
    const duration = 200;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);

      let offset = 0;
      if (p < 0.3) {
        offset = (p / 0.3) * 0.22;
      } else {
        offset = 0.22 * (1 - (p - 0.3) / 0.7);
      }

      setMoveDist(Math.max(0, offset));

      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setMoveDist(0);
        onBumpComplete();
      }
    };

    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isBumping, onBumpComplete]);

  // Active polyline points sliced along the track (slithering around every bend)
  const activePoints = useMemo(() => {
    if (moveDist === 0) return arrow.points;
    return slicePolyline(extPath, moveDist, moveDist + totalBodyLen);
  }, [arrow.points, extPath, moveDist, totalBodyLen]);

  if (activePoints.length < 2) {
    return null;
  }

  const headPt = activePoints[activePoints.length - 1];
  const headPixelX = headPt.x * cellSize + cellSize / 2;
  const headPixelY = headPt.y * cellSize + cellSize / 2;

  // Render the complete labyrinth polyline with crisp 90° bends matching the reference screenshot
  const pathD = useMemo(() => {
    if (activePoints.length < 2) return '';
    let d = `M ${(activePoints[0].x * cellSize + cellSize / 2).toFixed(1)} ${(activePoints[0].y * cellSize + cellSize / 2).toFixed(1)}`;
    for (let i = 1; i < activePoints.length; i++) {
      const px = (activePoints[i].x * cellSize + cellSize / 2).toFixed(1);
      const py = (activePoints[i].y * cellSize + cellSize / 2).toFixed(1);
      d += ` L ${px} ${py}`;
    }
    return d;
  }, [activePoints, cellSize]);

  // Head angle strictly points in arrow.direction (the mundi orientation is 100% straight)
  const headAngle =
    arrow.direction === 'UP'
      ? 0
      : arrow.direction === 'RIGHT'
      ? 90
      : arrow.direction === 'DOWN'
      ? 180
      : 270;

  // Color selection: Center green spiral is green (#16a34a), all other labyrinth arrows are solid crisp black (#111827)
  const isGreenPiece = arrow.id.includes('spiral') || arrow.color === '#16a34a';
  let baseColor = isGreenPiece ? '#16a34a' : '#111827';
  if (isEscaping) {
    baseColor = isGreenPiece ? '#22c55e' : '#0284c7';
  } else if (isRadarActive) {
    baseColor = isRadarSolvable ? '#16a34a' : '#dc2626';
  }

  // Arrow thickness - crisp uniform line art matching the screenshot
  const strokeWidth = Math.max(2.2, cellSize * 0.2);
  // Broad hitbox for effortless single-tap on mobile and desktop
  const hitStrokeWidth = Math.max(26, cellSize * 1.2);

  // Arrowhead dimensions: sharp, crisp, classic triangle
  const headWidth = Math.max(3.8, cellSize * 0.28);
  const headLength = Math.max(5.8, cellSize * 0.45);
  // Head tap target radius for immediate finger tap
  const headTapRadius = Math.max(20, cellSize * 0.95);

  const lastTriggerRef = useRef<number>(0);

  const handleTrigger = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (isEscaping) return;
    const now = Date.now();
    // Guard against duplicate execution when both onPointerDown and onClick fire
    if (now - lastTriggerRef.current < 350) return;
    lastTriggerRef.current = now;
    onClick();
  };

  return (
    <g
      id={`arrow-${arrow.id}`}
      onPointerDown={handleTrigger}
      onClick={handleTrigger}
      className={`transition-opacity duration-150 select-none ${isEscaping ? 'pointer-events-none' : 'cursor-pointer'}`}
      style={{
        pointerEvents: isEscaping ? 'none' : 'auto',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* 1. Radar Scan Aura */}
      {isRadarActive && (
        <path
          d={pathD}
          fill="none"
          stroke={isRadarSolvable ? '#22c55e' : '#ef4444'}
          strokeWidth={strokeWidth * 2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.45}
        />
      )}

      {/* 2. Hint Highlight Halo */}
      {isHinted && (
        <path
          d={pathD}
          fill="none"
          stroke="#fbbf24"
          strokeWidth={strokeWidth * 2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
          className="animate-pulse"
        />
      )}

      {/* 3. Ultra-responsive 1-tap Hitbox (Body + Head) */}
      {!isEscaping && (
        <>
          {/* Broad body stroke with strokeOpacity=0.001 so all browser SVG engines register hit testing on first tap */}
          <path
            d={pathD}
            fill="none"
            stroke="#000000"
            strokeOpacity={0.001}
            strokeWidth={hitStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
          />
          {/* Broad head touch target circle: users tap right on the arrowhead */}
          <circle
            cx={headPixelX}
            cy={headPixelY}
            r={headTapRadius}
            fill="#000000"
            fillOpacity={0.001}
            style={{ pointerEvents: 'all', cursor: 'pointer' }}
          />
        </>
      )}

      {/* 4. Main Arrow Body Path (Only this single authentic arrow slithers out) */}
      <path
        d={pathD}
        fill="none"
        stroke={baseColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 5. Precision Arrowhead (Mundi is 100% straight, sitting squarely on straight neck) */}
      <g transform={`translate(${headPixelX}, ${headPixelY}) rotate(${headAngle})`} style={{ cursor: 'pointer' }}>
        <path
          d={`M 0 0 L -${headWidth.toFixed(1)} ${headLength.toFixed(1)} L ${headWidth.toFixed(1)} ${headLength.toFixed(1)} Z`}
          fill={baseColor}
        />
      </g>
    </g>
  );
};
