export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type SilhouetteType =
  | 'lion'
  | 'peacock'
  | 'elephant'
  | 'eagle'
  | 'horse'
  | 'tiger'
  | 'car'
  | 'jet'
  | 'rocket'
  | 'motorcycle'
  | 'crown'
  | 'guitar'
  | 'trophy'
  | 'dragon';

export interface Point {
  x: number;
  y: number;
}

export interface Arrow {
  id: string;
  points: Point[]; // from tail to head
  direction: Direction; // direction the arrowhead at the last point points
  color?: string; // custom color if vibrant theme
  isBonus?: boolean;
}

export interface RescueTarget {
  id?: string;
  type?: string;
  name: string;
  emoji: string;
  bounds: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  quote?: string;
}

export interface LevelData {
  id: number;
  name: string;
  category?: 'animals' | 'vehicles' | 'celebrities' | 'silhouette' | 'rescue' | 'classic' | 'challenge';
  silhouetteType?: SilhouetteType;
  width: number; // grid columns
  height: number; // grid rows
  arrows: Arrow[];
  rescueTarget?: RescueTarget;
  tutorialTip?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  multiplier?: string; // e.g. "1x Baseline", "3x Harder", "9x Harder", "27x Harder"
}

export type ThemeId = 'classic' | 'rainbow' | 'dark' | 'pastel';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  bgClass: string;
  dotColor: string;
  boardBg: string;
  defaultArrowColor: string;
  highlightColor: string;
  activeHeartColor: string;
  emptyHeartColor: string;
  textColor: string;
}

export interface CollisionResult {
  canMove: boolean;
  blockedBy?: Arrow | 'cage' | 'obstacle';
  collisionPoint?: Point;
  distance: number;
}

export type ToolType = 'hint' | 'scissors' | 'radar';

export type GameMode = 'snake' | 'arrow';

export type SnakeScaleStyle = 'diamondback' | 'viper' | 'python' | 'cobra';

export type ArrowSoundType =
  | 'slither'
  | 'whoosh'
  | 'laser'
  | 'woodpop'
  | 'bubble'
  | 'metal'
  | 'spring'
  | 'zap'
  | 'slash'
  | 'retro';

export interface PlayerStats {
  completedLevels: number[];
  levelStars: Record<number, number>;
  coins: number;
  inventory: {
    hint: number;
    scissors: number;
    radar: number;
  };
  theme: ThemeId;
  gameMode: GameMode;
  difficulty: 'Normal' | 'Hard' | 'Master';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  snakeThickness: number; // 0.14 (ultra-slender) to 0.42 (thick), default 0.20
  snakeScaleStyle: SnakeScaleStyle;
  difficultyMultiplier3x: boolean;
  arrowSound?: ArrowSoundType;
}
