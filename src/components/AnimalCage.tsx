import React from 'react';
import { RescueTarget } from '../types';

interface AnimalCageProps {
  rescueTarget: RescueTarget;
  cellSize: number;
  isCompleted: boolean;
  unlockedRatio: number; // 0 (fully locked) to 1 (all arrows cleared)
}

export const AnimalCage: React.FC<AnimalCageProps> = ({
  rescueTarget,
  cellSize,
  isCompleted,
  unlockedRatio,
}) => {
  const { bounds, emoji, name } = rescueTarget;
  const x = bounds.x * cellSize;
  const y = bounds.y * cellSize;
  const w = bounds.w * cellSize;
  const h = bounds.h * cellSize;

  // Number of cage bars
  const barCount = 5;
  const barSpacing = w / (barCount + 1);

  return (
    <g
      id="animal-cage-group"
      className="transition-all duration-700 ease-out"
      style={{
        transformOrigin: `${x + w / 2}px ${y + h / 2}px`,
      }}
    >
      {/* Outer Cage Shadow & Interior Floor */}
      <rect
        x={x + 3}
        y={y + 3}
        width={w - 6}
        height={h - 6}
        rx={10}
        fill="#f1f5f9"
        stroke="#cbd5e1"
        strokeWidth={1.5}
        className="dark:fill-zinc-900 dark:stroke-zinc-700"
      />

      {/* Subtle interior prison backdrop gradient */}
      <rect
        x={x + 6}
        y={y + 6}
        width={w - 12}
        height={h - 12}
        rx={6}
        fill="url(#cageBackdropGrad)"
        opacity={0.85}
      />

      {/* The Trapped Animal */}
      <g
        id="trapped-animal"
        className={`transition-transform duration-700 ease-in-out ${
          isCompleted ? 'animate-bounce scale-110' : ''
        }`}
      >
        <text
          x={x + w / 2}
          y={y + h / 2 + (cellSize * 0.35)}
          fontSize={cellSize * 1.5}
          textAnchor="middle"
          dominantBaseline="middle"
          className="select-none pointer-events-none filter drop-shadow-md"
          style={{
            transform: isCompleted ? 'scale(1.2)' : 'scale(1)',
            transformOrigin: `${x + w / 2}px ${y + h / 2}px`,
          }}
        >
          {emoji}
        </text>
      </g>

      {/* Cage Iron Bars */}
      <g
        id="cage-iron-bars"
        className="transition-all duration-700 ease-out"
        style={{
          opacity: isCompleted ? 0 : Math.max(0.15, 1 - unlockedRatio * 0.8),
          transform: isCompleted ? `translateY(-${h * 0.9}px)` : 'translateY(0)',
        }}
      >
        {/* Horizontal top bar beam */}
        <rect
          x={x + 2}
          y={y + 6}
          width={w - 4}
          height={6}
          rx={3}
          fill="#64748b"
          stroke="#475569"
          strokeWidth={1}
        />

        {/* Horizontal bottom bar beam */}
        <rect
          x={x + 2}
          y={y + h - 12}
          width={w - 4}
          height={6}
          rx={3}
          fill="#64748b"
          stroke="#475569"
          strokeWidth={1}
        />

        {/* Vertical iron bars */}
        {Array.from({ length: barCount }).map((_, i) => {
          const bx = x + (i + 1) * barSpacing;
          return (
            <g key={`cage-bar-${i}`}>
              <line
                x1={bx}
                y1={y + 8}
                x2={bx}
                y2={y + h - 8}
                stroke="#64748b"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              <line
                x1={bx - 0.75}
                y1={y + 8}
                x2={bx - 0.75}
                y2={y + h - 8}
                stroke="#94a3b8"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Center padlock (unlocks as arrows are cleared) */}
        {!isCompleted && (
          <g transform={`translate(${x + w / 2 - 10}, ${y + h / 2 - 8})`}>
            <rect
              x={2}
              y={8}
              width={16}
              height={14}
              rx={3}
              fill="#f59e0b"
              stroke="#d97706"
              strokeWidth={1.5}
            />
            {/* Shackle */}
            <path
              d={
                unlockedRatio > 0.8
                  ? 'M 5 8 V 2 A 5 5 0 0 1 15 2' // opened shackle
                  : 'M 5 8 V 3 A 5 5 0 0 1 15 3 V 8' // locked shackle
              }
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={2.5}
            />
            {/* Keyhole */}
            <circle cx={10} cy={14} r={2} fill="#78350f" />
            <line x1={10} y1={14} x2={10} y2={18} stroke="#78350f" strokeWidth={1.5} />
          </g>
        )}
      </g>

      {/* Frame border */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill="none"
        stroke={isCompleted ? '#22c55e' : '#475569'}
        strokeWidth={isCompleted ? 3 : 2}
        strokeDasharray={isCompleted ? '6 4' : undefined}
        className="transition-colors duration-500"
      />

      {/* Animal status badge */}
      <g transform={`translate(${x + w / 2}, ${y + h + 14})`}>
        <rect
          x={-50}
          y={-10}
          width={100}
          height={18}
          rx={9}
          fill={isCompleted ? '#22c55e' : '#334155'}
          className="transition-colors duration-300"
        />
        <text
          x={0}
          y={2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#ffffff"
          fontSize={10}
          fontWeight="bold"
          className="select-none tracking-wide"
        >
          {isCompleted ? 'FREED! 🎉' : `${name}`}
        </text>
      </g>
    </g>
  );
};
