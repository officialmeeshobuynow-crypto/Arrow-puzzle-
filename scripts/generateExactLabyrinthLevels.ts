import * as fs from 'fs';
import * as path from 'path';
import { Arrow, Direction, Point, LevelData } from '../src/types';

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fastSim(arrows: Arrow[], width: number, height: number): boolean {
  const grid = new Int32Array(width * height).fill(-1);
  arrows.forEach((a, idx) => {
    a.points.forEach((p) => {
      grid[p.y * width + p.x] = idx;
    });
  });

  const removed = new Uint8Array(arrows.length);
  let remaining = arrows.length;

  const canEscape = (idx: number): boolean => {
    const a = arrows[idx];
    const head = a.points[a.points.length - 1];
    const dx = a.direction === 'LEFT' ? -1 : a.direction === 'RIGHT' ? 1 : 0;
    const dy = a.direction === 'UP' ? -1 : a.direction === 'DOWN' ? 1 : 0;
    let rx = head.x + dx;
    let ry = head.y + dy;
    while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
      const cell = grid[ry * width + rx];
      if (cell !== -1 && cell !== idx) return false;
      rx += dx;
      ry += dy;
    }
    return true;
  };

  while (remaining > 0) {
    let moved = false;
    for (let i = 0; i < arrows.length; i++) {
      if (removed[i]) continue;
      if (canEscape(i)) {
        removed[i] = 1;
        arrows[i].points.forEach((p) => {
          grid[p.y * width + p.x] = -1;
        });
        remaining--;
        moved = true;
      }
    }
    if (!moved) return false;
  }
  return true;
}

// Center Green Spiral Arrow (The central prize / core to escape)
function createGreenSpiral(cx: number, cy: number): Arrow {
  const points: Point[] = [];
  let x = cx;
  let y = cy;
  points.push({ x, y });

  // Concentric rectangular spiral winding outward from center
  const steps = [
    { dx: 1, dy: 0, len: 1 },
    { dx: 0, dy: 1, len: 1 },
    { dx: -1, dy: 0, len: 2 },
    { dx: 0, dy: -1, len: 2 },
    { dx: 1, dy: 0, len: 3 },
    { dx: 0, dy: 1, len: 3 },
    { dx: -1, dy: 0, len: 4 },
    { dx: 0, dy: -1, len: 5 }, // Arrowhead points UP
  ];
  for (const s of steps) {
    for (let i = 0; i < s.len; i++) {
      x += s.dx;
      y += s.dy;
      points.push({ x, y });
    }
  }
  return {
    id: 'center_green_spiral',
    points,
    direction: 'UP',
    color: '#16a34a', // Iconic vivid emerald green from reference image
  };
}

function getTargetArrowCount(levelId: number): number {
  if (levelId === 1) return 70;
  if (levelId === 2) return 80;
  if (levelId === 3) return 95;
  if (levelId === 4) return 115;
  if (levelId <= 15) {
    return 115 + (levelId - 4) * 12 + (levelId % 2 === 1 ? 1 : 0);
  }
  return Math.min(270, 245 + Math.floor((levelId - 15) * 0.28));
}

function getGridDimensions(target: number): { width: number; height: number } {
  const mult = target < 85 ? 5.8 : target < 120 ? 6.1 : target < 180 ? 6.4 : 6.8;
  const cells = target * mult + 20;
  const width = Math.round(Math.sqrt(cells / 1.15));
  const height = Math.round(width * 1.15);
  return { width, height };
}

function generateSingleLabyrinthLevel(levelId: number, baseSeed: number): LevelData {
  const targetCount = getTargetArrowCount(levelId);
  const { width: W, height: H } = getGridDimensions(targetCount);

  for (let trial = 0; trial < 25; trial++) {
    const rng = mulberry32(baseSeed + trial * 8191);
    const occupied = new Set<string>();

    const cx = Math.floor(W / 2);
    const cy = Math.floor(H / 2);
    const greenSpiral = createGreenSpiral(cx, cy);
    greenSpiral.points.forEach((p) => occupied.add(`${p.x},${p.y}`));

    const freeCells: Point[] = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!occupied.has(`${x},${y}`)) freeCells.push({ x, y });
      }
    }

    // Sort by distance to center so arrows pack tightly around the green spiral
    freeCells.sort((a, b) => {
      const da = Math.hypot(a.x - cx, a.y - cy);
      const db = Math.hypot(b.x - cx, b.y - cy);
      return da - db;
    });

    const targetLargest = Math.round((targetCount - 1) * 0.10);
    const targetLong = Math.round((targetCount - 1) * 0.30);
    const targetSmallest = Math.round((targetCount - 1) * 0.10);
    const targetMedium = (targetCount - 1) - targetLargest - targetLong - targetSmallest;
    const counts = { largest: 0, long: 0, medium: 0, smallest: 0 };

    const dirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
    const dirDeltas: Record<Direction, { dx: number; dy: number }> = {
      LEFT: { dx: -1, dy: 0 },
      RIGHT: { dx: 1, dy: 0 },
      UP: { dx: 0, dy: -1 },
      DOWN: { dx: 0, dy: 1 },
    };

    const isRayClear = (x: number, y: number, dir: Direction) => {
      const d = dirDeltas[dir];
      let rx = x + d.dx;
      let ry = y + d.dy;
      while (rx >= 0 && rx < W && ry >= 0 && ry < H) {
        if (occupied.has(`${rx},${ry}`)) return false;
        rx += d.dx;
        ry += d.dy;
      }
      return true;
    };

    const placedArrows: Arrow[] = [];

    for (let attempt = 0; attempt < 70000 && placedArrows.length < targetCount - 1; attempt++) {
      if (freeCells.length === 0) break;

      const progress = placedArrows.length / targetCount;
      const windowStart = Math.floor(progress * 0.7 * freeCells.length);
      const windowLen = Math.max(8, Math.floor(freeCells.length * 0.35));
      const headIdx = Math.min(freeCells.length - 1, windowStart + Math.floor(rng() * windowLen));
      const head = freeCells[headIdx];

      const vDirs = dirs.filter((d) => isRayClear(head.x, head.y, d));
      if (vDirs.length === 0) continue;

      const dir = vDirs[Math.floor(rng() * vDirs.length)];
      const b = dirDeltas[dir];
      const neck = { x: head.x - b.dx, y: head.y - b.dy };
      if (neck.x < 0 || neck.x >= W || neck.y < 0 || neck.y >= H || occupied.has(`${neck.x},${neck.y}`)) {
        continue;
      }

      let targetLen = 3;
      if (counts.largest < targetLargest) targetLen = rng() < 0.5 ? 7 : 8;
      else if (counts.long < targetLong) targetLen = rng() < 0.5 ? 5 : 6;
      else if (counts.medium < targetMedium) targetLen = rng() < 0.5 ? 3 : 4;
      else targetLen = 2;

      let path: Point[] = [neck, head];
      const pathSet = new Set<string>([`${neck.x},${neck.y}`, `${head.x},${head.y}`]);
      let curr = neck;
      let curStepDir = { dx: -b.dx, dy: -b.dy };

      // Labyrinth corridor generation: prioritize straight lines to create authentic maze corridors
      while (path.length < targetLen) {
        const straightX = curr.x + curStepDir.dx;
        const straightY = curr.y + curStepDir.dy;
        const canStraight =
          straightX >= 0 &&
          straightX < W &&
          straightY >= 0 &&
          straightY < H &&
          !occupied.has(`${straightX},${straightY}`) &&
          !pathSet.has(`${straightX},${straightY}`);

        if (canStraight && rng() < 0.72) {
          path.unshift({ x: straightX, y: straightY });
          pathSet.add(`${straightX},${straightY}`);
          curr = { x: straightX, y: straightY };
          continue;
        }

        const turns = [
          { dx: -curStepDir.dy, dy: curStepDir.dx },
          { dx: curStepDir.dy, dy: -curStepDir.dx },
        ];
        const possible: { dx: number; dy: number }[] = [];
        for (const t of turns) {
          const nx = curr.x + t.dx;
          const ny = curr.y + t.dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H && !occupied.has(`${nx},${ny}`) && !pathSet.has(`${nx},${ny}`)) {
            possible.push(t);
          }
        }

        if (possible.length === 0) {
          if (canStraight) {
            path.unshift({ x: straightX, y: straightY });
            pathSet.add(`${straightX},${straightY}`);
            curr = { x: straightX, y: straightY };
            continue;
          }
          break;
        }

        const chosenDir = possible[Math.floor(rng() * possible.length)];
        const nx = curr.x + chosenDir.dx;
        const ny = curr.y + chosenDir.dy;
        path.unshift({ x: nx, y: ny });
        pathSet.add(`${nx},${ny}`);
        curStepDir = chosenDir;
        curr = { x: nx, y: ny };
      }

      let acceptTier: 'largest' | 'long' | 'medium' | 'smallest' | null = null;
      if (path.length >= 7 && counts.largest < targetLargest) acceptTier = 'largest';
      else if (path.length >= 5 && counts.long < targetLong) acceptTier = 'long';
      else if (path.length >= 3 && counts.medium < targetMedium) acceptTier = 'medium';
      else if (path.length === 2 && counts.smallest < targetSmallest) acceptTier = 'smallest';
      else {
        if (path.length > 4 && counts.medium < targetMedium) {
          path = path.slice(path.length - (rng() < 0.5 ? 3 : 4));
          acceptTier = 'medium';
        } else if (counts.smallest < targetSmallest && path.length >= 2) {
          path = path.slice(path.length - 2);
          acceptTier = 'smallest';
        } else if (counts.medium < targetMedium && path.length >= 3) {
          acceptTier = 'medium';
        } else if (targetCount - placedArrows.length <= 15 && path.length >= 2) {
          acceptTier = path.length >= 3 ? 'medium' : 'smallest';
        }
      }

      if (acceptTier && path.length >= 2) {
        counts[acceptTier]++;
        path.forEach((p) => {
          occupied.add(`${p.x},${p.y}`);
          const fIdx = freeCells.findIndex((fc) => fc.x === p.x && fc.y === p.y);
          if (fIdx !== -1) freeCells.splice(fIdx, 1);
        });
        placedArrows.push({
          id: `arrow_${placedArrows.length}`,
          points: path,
          direction: dir,
          color: '#09090b', // Solid crisp black ink
        });
      }
    }

    if (placedArrows.length === targetCount - 1) {
      const allArrows = [...placedArrows, greenSpiral];
      if (fastSim(allArrows, W, H)) {
        return {
          id: levelId,
          name: `Labyrinth Level ${levelId}`,
          width: W,
          height: H,
          arrows: allArrows,
        };
      }
    }
  }

  throw new Error(`Failed to generate solvable level ${levelId}`);
}

async function main() {
  console.log('Generating 107 exact Labyrinth puzzle levels...');
  const t0 = Date.now();
  const levels: LevelData[] = [];

  for (let id = 1; id <= 107; id++) {
    const level = generateSingleLabyrinthLevel(id, id * 1337 + 42);
    levels.push(level);
    if (id % 10 === 0 || id === 1 || id === 107) {
      console.log(`Level ${id} generated (${level.arrows.length} arrows, ${level.width}x${level.height})`);
    }
  }

  console.log(`Generated all 107 levels in ${((Date.now() - t0) / 1000).toFixed(2)}s. Writing to file...`);

  const code = `import { LevelData } from '../types';

export const LEVELS_107: LevelData[] = ${JSON.stringify(levels, null, 2)};
`;

  const outPath = path.join(process.cwd(), 'src', 'data', 'levels107.ts');
  fs.writeFileSync(outPath, code, 'utf-8');
  console.log(`Successfully written 107 levels to ${outPath}!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
