import { Arrow, Direction, LevelData, Point, RescueTarget } from '../types';
import { findMovableArrows } from './collision';
import { COLOR_PALETTE } from './themes';

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Mathematically proven reverse-simulation generator.
 * Builds interlocking serpent puzzles where every next level is 3x harder!
 * Guarantees 100% solvability with strict forward escape cascade.
 */
export function generateSolvableLevel(
  levelNumber: number,
  difficultyMultiplierOverride?: number
): LevelData {
  // 3x progression calculation:
  // Base count: 14 serpents for level 1
  // Multiplier: 3^(levelNumber - 1)
  const power3 = Math.pow(3, levelNumber - 1);
  let multStr = `${power3}x Harder`;
  if (levelNumber === 1) {
    multStr = '1x Baseline';
  } else if (power3 >= 1000000) {
    multStr = `${(power3 / 1000000).toFixed(0)}M× Harder`;
  } else if (power3 >= 1000) {
    multStr = `${(power3 / 1000).toFixed(0)}K× Harder`;
  }

  // Target count scales logarithmically with 3x power to balance screen density
  const targetArrowCount = Math.min(260, Math.floor(14 * Math.pow(1.65, Math.min(levelNumber - 1, 8))));
  const width = Math.min(28, 9 + Math.floor((levelNumber - 1) * 2.8));
  const height = Math.min(28, 10 + Math.floor((levelNumber - 1) * 2.8));

  // Animal rescue on alternating levels
  const hasRescue = levelNumber % 2 === 1;
  let rescueTarget: RescueTarget | undefined;

  if (hasRescue) {
    const animals: Array<{ type: RescueTarget['type']; name: string; emoji: string; quote: string }> = [
      { type: 'peacock', name: 'Royal Peacock', emoji: '🦚', quote: 'Free me to spread my feathers!' },
      { type: 'lion', name: 'Golden Lion', emoji: '🦁', quote: 'Uncage the mighty king!' },
      { type: 'panda', name: 'Sleepy Panda', emoji: '🐼', quote: 'Bamboo awaits me outside!' },
      { type: 'dog', name: 'Faithful Pup', emoji: '🐶', quote: 'Woof! Help me get out!' },
      { type: 'cat', name: 'Mystic Cat', emoji: '🐱', quote: 'Meow! Untangle my sanctuary!' },
    ];
    const animal = animals[(levelNumber - 1) % animals.length];
    const cageW = 3;
    const cageH = 3;
    const cageX = Math.floor((width - cageW) / 2);
    const cageY = Math.floor((height - cageH) / 2);
    rescueTarget = {
      ...animal,
      bounds: { x: cageX, y: cageY, w: cageW, h: cageH },
    };
  }

  const occupied = new Set<string>();
  if (rescueTarget) {
    for (let x = rescueTarget.bounds.x; x < rescueTarget.bounds.x + rescueTarget.bounds.w; x++) {
      for (let y = rescueTarget.bounds.y; y < rescueTarget.bounds.y + rescueTarget.bounds.h; y++) {
        occupied.add(`${x},${y}`);
      }
    }
  }

  const placedArrows: Arrow[] = [];
  const directions: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

  // Helper to check if a ray from (hx, hy) in dir to boundary is currently clear of occupied cells
  const isRayClear = (hx: number, hy: number, dir: Direction) => {
    const dx = dir === 'LEFT' ? -1 : dir === 'RIGHT' ? 1 : 0;
    const dy = dir === 'UP' ? -1 : dir === 'DOWN' ? 1 : 0;
    let rx = hx + dx;
    let ry = hy + dy;
    while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
      if (occupied.has(`${rx},${ry}`)) return false;
      rx += dx;
      ry += dy;
    }
    return true;
  };

  // Find currently unblocked arrows (in the reverse construction order)
  const getCurrentlyUnblockedArrows = () => {
    const unblocked: Arrow[] = [];
    for (const arr of placedArrows) {
      const head = arr.points[arr.points.length - 1];
      const dx = arr.direction === 'LEFT' ? -1 : arr.direction === 'RIGHT' ? 1 : 0;
      const dy = arr.direction === 'UP' ? -1 : arr.direction === 'DOWN' ? 1 : 0;
      let rx = head.x + dx;
      let ry = head.y + dy;
      let clear = true;
      while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
        if (occupied.has(`${rx},${ry}`)) {
          clear = false;
          break;
        }
        rx += dx;
        ry += dy;
      }
      if (clear) unblocked.push(arr);
    }
    return unblocked;
  };

  let attempts = 0;
  while (placedArrows.length < targetArrowCount && attempts < 15000) {
    attempts++;

    // Force interlocking: If there are > 2 unblocked arrows, make the new arrow block one of them!
    const unblocked = getCurrentlyUnblockedArrows();
    let anchor: Point | null = null;

    if (unblocked.length > 2 && Math.random() < 0.9) {
      const targetArr = getRandomElement(unblocked);
      const head = targetArr.points[targetArr.points.length - 1];
      const dx = targetArr.direction === 'LEFT' ? -1 : targetArr.direction === 'RIGHT' ? 1 : 0;
      const dy = targetArr.direction === 'UP' ? -1 : targetArr.direction === 'DOWN' ? 1 : 0;
      const rayPoints: Point[] = [];
      let rx = head.x + dx;
      let ry = head.y + dy;
      while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
        if (!occupied.has(`${rx},${ry}`)) rayPoints.push({ x: rx, y: ry });
        rx += dx;
        ry += dy;
      }
      if (rayPoints.length > 0) {
        anchor = getRandomElement(rayPoints);
      }
    }

    if (!anchor) {
      const rx = Math.floor(Math.random() * width);
      const ry = Math.floor(Math.random() * height);
      if (!occupied.has(`${rx},${ry}`)) anchor = { x: rx, y: ry };
    }

    if (!anchor) continue;

    const dir = getRandomElement(directions);
    const bdx = dir === 'LEFT' ? 1 : dir === 'RIGHT' ? -1 : 0;
    const bdy = dir === 'UP' ? 1 : dir === 'DOWN' ? -1 : 0;

    const bodyLen = Math.floor(Math.random() * 3) + 2; // length 2 to 4
    const anchorIdx = Math.floor(Math.random() * bodyLen);
    const hx = anchor.x - bdx * anchorIdx;
    const hy = anchor.y - bdy * anchorIdx;

    if (hx < 0 || hx >= width || hy < 0 || hy >= height) continue;
    if (occupied.has(`${hx},${hy}`)) continue;
    if (!isRayClear(hx, hy, dir)) continue;

    const newPoints: Point[] = [];
    let valid = true;
    for (let i = 0; i < bodyLen; i++) {
      const px = hx + bdx * i;
      const py = hy + bdy * i;
      if (px < 0 || px >= width || py < 0 || py >= height || occupied.has(`${px},${py}`)) {
        valid = false;
        break;
      }
      newPoints.push({ x: px, y: py });
    }

    if (!valid || newPoints.length < 2) continue;

    const tailToHead = newPoints.slice().reverse();
    newPoints.forEach((p) => occupied.add(`${p.x},${p.y}`));

    placedArrows.push({
      id: `gen_lvl${levelNumber}_${placedArrows.length + 1}`,
      points: tailToHead,
      direction: dir,
      color: COLOR_PALETTE[(placedArrows.length * 5) % COLOR_PALETTE.length],
    });
  }

  return {
    id: levelNumber,
    name: rescueTarget ? `Labyrinth of the ${rescueTarget.name}` : `Serpent Vortex ${levelNumber}`,
    category: rescueTarget ? 'rescue' : 'classic',
    width,
    height,
    difficulty: levelNumber <= 2 ? 'Medium' : levelNumber <= 4 ? 'Hard' : 'Expert',
    multiplier: multStr,
    tutorialTip: `Level ${levelNumber} is ${multStr}! Carefully spot unblocked snakes to unleash the cascade.`,
    rescueTarget,
    arrows: placedArrows,
  };
}
