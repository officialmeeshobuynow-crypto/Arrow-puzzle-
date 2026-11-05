import { Arrow, LevelData, RescueTarget, Point } from '../types';
import { checkArrowCollision } from './collision';

export interface SolveStep {
  arrowId: string;
  remainingCount: number;
}

export function solveLevel(level: LevelData): { solvable: boolean; solutionOrder: string[] } {
  const width = level.width;
  const height = level.height;
  const rescueTarget = level.rescueTarget;

  let remainingArrows: Arrow[] = level.arrows.map((a) => ({
    ...a,
    points: a.points.map((p) => ({ ...p })),
  }));

  const solutionOrder: string[] = [];

  while (remainingArrows.length > 0) {
    // Find any arrow that can move
    const movable = remainingArrows.find((arrow) => {
      const col = checkArrowCollision(arrow, remainingArrows, width, height, rescueTarget);
      return col.canMove;
    });

    if (!movable) {
      return { solvable: false, solutionOrder };
    }

    solutionOrder.push(movable.id);
    remainingArrows = remainingArrows.filter((a) => a.id !== movable.id);
  }

  return { solvable: true, solutionOrder };
}
