import { Arrow, CollisionResult, Point, RescueTarget } from '../types';

export function getCellsOnSegment(p1: Point, p2: Point): Point[] {
  const cells: Point[] = [];
  const dx = Math.sign(p2.x - p1.x);
  const dy = Math.sign(p2.y - p1.y);

  let curX = p1.x;
  let curY = p1.y;

  cells.push({ x: curX, y: curY });
  while (curX !== p2.x || curY !== p2.y) {
    if (curX !== p2.x) curX += dx;
    if (curY !== p2.y) curY += dy;
    cells.push({ x: curX, y: curY });
  }

  return cells;
}

export function getAllOccupiedCells(arrow: Arrow): Point[] {
  if (arrow.points.length === 0) return [];
  if (arrow.points.length === 1) return [{ ...arrow.points[0] }];

  const cells: Point[] = [];
  const visited = new Set<string>();

  for (let i = 0; i < arrow.points.length - 1; i++) {
    const segCells = getCellsOnSegment(arrow.points[i], arrow.points[i + 1]);
    for (const pt of segCells) {
      const key = `${pt.x},${pt.y}`;
      if (!visited.has(key)) {
        visited.add(key);
        cells.push(pt);
      }
    }
  }

  return cells;
}

export function getDirectionOffset(direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): { dx: number; dy: number } {
  switch (direction) {
    case 'UP':
      return { dx: 0, dy: -1 };
    case 'DOWN':
      return { dx: 0, dy: 1 };
    case 'LEFT':
      return { dx: -1, dy: 0 };
    case 'RIGHT':
      return { dx: 1, dy: 0 };
  }
}

export function isInsideCage(x: number, y: number, rescueTarget?: RescueTarget): boolean {
  if (!rescueTarget) return false;
  const { bounds } = rescueTarget;
  return (
    x >= bounds.x &&
    x < bounds.x + bounds.w &&
    y >= bounds.y &&
    y < bounds.y + bounds.h
  );
}

export function checkArrowCollision(
  arrow: Arrow,
  allArrows: Arrow[],
  width: number,
  height: number,
  rescueTarget?: RescueTarget
): CollisionResult {
  const head = arrow.points[arrow.points.length - 1];
  const { dx, dy } = getDirectionOffset(arrow.direction);

  // Map other arrows cells for fast O(1) collision detection
  const cellToArrowMap = new Map<string, Arrow>();
  for (const other of allArrows) {
    if (other.id === arrow.id) continue;
    const cells = getAllOccupiedCells(other);
    for (const c of cells) {
      cellToArrowMap.set(`${c.x},${c.y}`, other);
    }
  }

  let step = 1;
  while (true) {
    const nx = head.x + step * dx;
    const ny = head.y + step * dy;

    // Check cage obstacle first
    if (isInsideCage(nx, ny, rescueTarget)) {
      return {
        canMove: false,
        blockedBy: 'cage',
        collisionPoint: { x: nx, y: ny },
        distance: step,
      };
    }

    // Check if stepped off the board boundaries => ESCAPED!
    if (nx < 0 || nx >= width || ny < 0 || ny >= height) {
      return {
        canMove: true,
        distance: step,
      };
    }

    // Check if collided with another arrow
    const hitArrow = cellToArrowMap.get(`${nx},${ny}`);
    if (hitArrow) {
      return {
        canMove: false,
        blockedBy: hitArrow,
        collisionPoint: { x: nx, y: ny },
        distance: step,
      };
    }

    step++;
    // Failsafe safety bound
    if (step > Math.max(width, height) * 2) {
      return { canMove: true, distance: step };
    }
  }
}

export function findMovableArrows(
  allArrows: Arrow[],
  width: number,
  height: number,
  rescueTarget?: RescueTarget
): Arrow[] {
  return allArrows.filter((arrow) => {
    const result = checkArrowCollision(arrow, allArrows, width, height, rescueTarget);
    return result.canMove;
  });
}

/**
 * Strict Rule Enforcer: In every puzzle state, selects the single most deeply hidden
 * movable arrow as the ONE TRUE RIGHT ARROW.
 * It favors arrows furthest from borders and most tightly surrounded by labyrinth coils.
 */
export function getSingleHiddenRightArrow(
  allArrows: Arrow[],
  width: number,
  height: number,
  rescueTarget?: RescueTarget
): Arrow | null {
  const movable = findMovableArrows(allArrows, width, height, rescueTarget);
  if (movable.length === 0) return null;
  if (movable.length === 1) return movable[0];

  const occ = new Set<string>();
  allArrows.forEach((a) => a.points.forEach((p) => occ.add(`${p.x},${p.y}`)));

  let bestArrow = movable[0];
  let bestScore = -Infinity;

  for (const a of movable) {
    const head = a.points[a.points.length - 1];
    const headBorderDist = Math.min(head.x, width - 1 - head.x, head.y, height - 1 - head.y);

    let bodyBorderDistSum = 0;
    let neighborOccupancy = 0;

    for (const p of a.points) {
      bodyBorderDistSum += Math.min(p.x, width - 1 - p.x, p.y, height - 1 - p.y);
      const neighbors = [
        { x: p.x + 1, y: p.y },
        { x: p.x - 1, y: p.y },
        { x: p.x, y: p.y + 1 },
        { x: p.x, y: p.y - 1 },
      ];
      for (const n of neighbors) {
        if (occ.has(`${n.x},${n.y}`)) neighborOccupancy++;
      }
    }

    const avgBodyDist = bodyBorderDistSum / a.points.length;
    // Score heavily favors deeply buried arrow surrounded by maze corridors
    const score = headBorderDist * 25 + avgBodyDist * 15 + neighborOccupancy * 3;
    if (score > bestScore) {
      bestScore = score;
      bestArrow = a;
    }
  }

  return bestArrow;
}
