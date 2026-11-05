import { ThemeConfig, ThemeId } from '../types';

export const THEMES: Record<ThemeId, ThemeConfig> = {
  rainbow: {
    id: 'rainbow',
    name: 'Vibrant Colors',
    bgClass: 'bg-slate-50 text-slate-800',
    dotColor: 'rgba(148, 163, 184, 0.4)',
    boardBg: '#ffffff',
    defaultArrowColor: '#2563eb',
    highlightColor: '#0284c7',
    activeHeartColor: '#ef4444',
    emptyHeartColor: '#cbd5e1',
    textColor: '#1e293b',
  },
  classic: {
    id: 'classic',
    name: 'Classic Ink (Labyrinth)',
    bgClass: 'bg-white text-zinc-900',
    dotColor: 'transparent',
    boardBg: '#ffffff',
    defaultArrowColor: '#09090b',
    highlightColor: '#16a34a',
    activeHeartColor: '#f43f5e',
    emptyHeartColor: '#e4e4e7',
    textColor: '#09090b',
  },
  dark: {
    id: 'dark',
    name: 'Neon Dark',
    bgClass: 'bg-zinc-950 text-zinc-100',
    dotColor: 'rgba(255, 255, 255, 0.15)',
    boardBg: '#09090b',
    defaultArrowColor: '#38bdf8',
    highlightColor: '#ec4899',
    activeHeartColor: '#f43f5e',
    emptyHeartColor: '#3f3f46',
    textColor: '#f8fafc',
  },
  pastel: {
    id: 'pastel',
    name: 'Pastel Meadow',
    bgClass: 'bg-amber-50/50 text-stone-800',
    dotColor: 'rgba(180, 150, 120, 0.25)',
    boardBg: '#fffdfa',
    defaultArrowColor: '#475569',
    highlightColor: '#14b8a6',
    activeHeartColor: '#fb7185',
    emptyHeartColor: '#e2e8f0',
    textColor: '#292524',
  },
};

export const COLOR_PALETTE = [
  '#0284c7', // Sky Blue
  '#16a34a', // Emerald Green
  '#dc2626', // Crimson Red
  '#ca8a04', // Golden Amber
  '#9333ea', // Royal Purple
  '#ea580c', // Bright Orange
  '#0891b2', // Cyan
  '#db2777', // Magenta Pink
  '#2563eb', // Indigo Blue
  '#059669', // Mint Teal
];
