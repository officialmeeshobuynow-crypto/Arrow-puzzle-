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

const dirDeltas: Record<Direction, { dx: number; dy: number }> = {
  LEFT: { dx: -1, dy: 0 },
  RIGHT: { dx: 1, dy: 0 },
  UP: { dx: 0, dy: -1 },
  DOWN: { dx: 0, dy: 1 },
};

const PALETTE = [
  '#f97316', // Vibrant Orange
  '#3b82f6', // Bright Blue
  '#a855f7', // Purple
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#eab308', // Amber Yellow
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#8b5cf6', // Violet
];

function createStraightArrow(id: string, head: Point, dir: Direction, len: number, color?: string): Arrow {
  const opp = { dx: -dirDeltas[dir].dx, dy: -dirDeltas[dir].dy };
  const points: Point[] = [];
  for (let i = len - 1; i >= 0; i--) {
    points.push({
      x: head.x + opp.dx * i,
      y: head.y + opp.dy * i,
    });
  }
  return { id, points, direction: dir, color };
}

function fullSim(arrows: Arrow[], width: number, height: number): { solvable: boolean; movableHistory: number[] } {
  const grid = new Int32Array(width * height).fill(-1);
  arrows.forEach((a, idx) => {
    a.points.forEach((p) => {
      grid[p.y * width + p.x] = idx;
    });
  });

  const removed = new Uint8Array(arrows.length);
  let remaining = arrows.length;
  const movableHistory: number[] = [];

  const getMovableList = (): number[] => {
    const list: number[] = [];
    for (let i = 0; i < arrows.length; i++) {
      if (removed[i]) continue;
      const a = arrows[i];
      const head = a.points[a.points.length - 1];
      const d = dirDeltas[a.direction];
      let rx = head.x + d.dx;
      let ry = head.y + d.dy;
      let ok = true;
      while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
        const cell = grid[ry * width + rx];
        if (cell !== -1 && cell !== i) {
          ok = false;
          break;
        }
        rx += d.dx;
        ry += d.dy;
      }
      if (ok) list.push(i);
    }
    return list;
  };

  while (remaining > 0) {
    const mov = getMovableList();
    movableHistory.push(mov.length);
    if (mov.length === 0) return { solvable: false, movableHistory };
    const toRemove = mov[0];
    removed[toRemove] = 1;
    arrows[toRemove].points.forEach((p) => {
      grid[p.y * width + p.x] = -1;
    });
    remaining--;
  }
  return { solvable: true, movableHistory };
}

function generateStraightLevel(levelId: number, baseSeed: number): LevelData {
  const W = 15;
  const H = 18;

  for (let trial = 0; trial < 15000; trial++) {
    const rng = mulberry32(baseSeed + trial * 9119);
    const occupied = new Set<string>();
    const arrows: Arrow[] = [];

    // Exactly 3 or 4 open border arrows at initial state
    const openCount = (trial % 2 === 0) ? 3 : 4;
    const borderCandidates = [
      { head: { x: 2 + Math.floor(rng() * 4), y: 0 }, dir: 'UP' as Direction, len: 4 + Math.floor(rng() * 5) },
      { head: { x: 8 + Math.floor(rng() * 5), y: H - 1 }, dir: 'DOWN' as Direction, len: 4 + Math.floor(rng() * 5) },
      { head: { x: 0, y: 3 + Math.floor(rng() * 5) }, dir: 'LEFT' as Direction, len: 4 + Math.floor(rng() * 5) },
      { head: { x: W - 1, y: 10 + Math.floor(rng() * 5) }, dir: 'RIGHT' as Direction, len: 4 + Math.floor(rng() * 5) },
    ];

    let openPlaced = 0;
    for (let i = 0; i < openCount; i++) {
      const cand = borderCandidates[i % borderCandidates.length];
      const arrow = createStraightArrow(`open_${i}`, cand.head, cand.dir, cand.len, PALETTE[arrows.length % PALETTE.length]);
      let fits = true;
      for (const p of arrow.points) {
        if (p.x < 0 || p.x >= W || p.y < 0 || p.y >= H || occupied.has(`${p.x},${p.y}`)) {
          fits = false;
          break;
        }
      }
      if (!fits) continue;
      arrow.points.forEach(p => occupied.add(`${p.x},${p.y}`));
      arrows.push(arrow);
      openPlaced++;
    }
    if (openPlaced < 3) continue;

    // Target arrows escalate smoothly with level ID
    const targetScale = trial > 4000 ? 0.1 : 0.15;
    const targetArrows = Math.min(38, 22 + Math.floor(levelId * targetScale));

    for (let attempt = 0; attempt < 8000 && arrows.length < targetArrows; attempt++) {
      const targetArrow = arrows[Math.floor(rng() * arrows.length)];
      const targetPt = targetArrow.points[Math.floor(rng() * targetArrow.points.length)];

      const candDirs = targetArrow.direction === 'UP' || targetArrow.direction === 'DOWN'
        ? ['LEFT', 'RIGHT'] as Direction[]
        : ['UP', 'DOWN'] as Direction[];

      const chosenDir = candDirs[Math.floor(rng() * candDirs.length)];
      const d = dirDeltas[chosenDir];
      // Head must point right at targetPt
      const headPt = { x: targetPt.x - d.dx, y: targetPt.y - d.dy };
      if (headPt.x < 0 || headPt.x >= W || headPt.y < 0 || headPt.y >= H || occupied.has(`${headPt.x},${headPt.y}`)) {
        continue;
      }

      // Check straight exit ray towards targetPt
      let rx = headPt.x + d.dx;
      let ry = headPt.y + d.dy;
      let rayHitsTarget = false;
      while (rx >= 0 && rx < W && ry >= 0 && ry < H) {
        if (occupied.has(`${rx},${ry}`)) {
          rayHitsTarget = true;
          break;
        }
        rx += d.dx;
        ry += d.dy;
      }
      if (!rayHitsTarget) continue;

      // Choose length between 3 and 7
      const len = 3 + Math.floor(rng() * 5);
      const opp = { dx: -d.dx, dy: -d.dy };
      const points: Point[] = [];
      let valid = true;
      for (let i = 0; i < len; i++) {
        const px = headPt.x + opp.dx * i;
        const py = headPt.y + opp.dy * i;
        if (px < 0 || px >= W || py < 0 || py >= H || occupied.has(`${px},${py}`)) {
          valid = false;
          break;
        }
        points.unshift({ x: px, y: py });
      }
      if (!valid || points.length < 3) continue;

      points.forEach(p => occupied.add(`${p.x},${p.y}`));
      arrows.push({
        id: `arrow_${arrows.length}`,
        points,
        direction: chosenDir,
        color: PALETTE[arrows.length % PALETTE.length],
      });
    }

    if (arrows.length >= 18) {
      const sim = fullSim(arrows, W, H);
      if (sim.solvable && sim.movableHistory[0] >= 3 && sim.movableHistory[0] <= 4) {
        return {
          id: levelId,
          name: `Level ${levelId}`,
          width: W,
          height: H,
          arrows,
          difficulty: levelId <= 10 ? 'Easy' : levelId <= 35 ? 'Medium' : 'Hard',
          multiplier: levelId === 1 ? '1x Baseline' : `${levelId}x Escalation`,
        };
      }
    }
  }

  throw new Error(`Failed to generate level ${levelId}`);
}

async function run() {
  console.log('Generating 107 authentic straight-arrow levels with exactly 3-4 open arrows...');
  const allLevels: LevelData[] = [];
  for (let lvl = 1; lvl <= 107; lvl++) {
    const level = generateStraightLevel(lvl, lvl * 17311);
    allLevels.push(level);
    if (lvl % 20 === 0 || lvl === 107) {
      console.log(`Generated level ${lvl}/107 (Arrows: ${level.arrows.length})`);
    }
  }

  const outPath = path.join(process.cwd(), 'src/data/levels107.ts');
  const fileContent = `import { LevelData } from '../types';\n\nexport const LEVELS_107: LevelData[] = ${JSON.stringify(allLevels, null, 2)};\n`;
  fs.writeFileSync(outPath, fileContent, 'utf-8');
  console.log(`Successfully written 107 levels to ${outPath}`);
}

run().catch(console.error);
