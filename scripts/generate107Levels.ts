import { writeFileSync } from 'fs';
import { Arrow, Direction, LevelData, Point } from '../src/types';
import { findMovableArrows } from '../src/utils/collision';
import { COLOR_PALETTE } from '../src/utils/themes';

// Seeded PRNG for determinism
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Convert number to Roman numerals for epic Bhulbhulaiya titles
function toRoman(num: number): string {
  const lookup: Record<string, number> = {
    C: 100,
    XC: 90,
    L: 50,
    XL: 40,
    X: 10,
    IX: 9,
    V: 5,
    IV: 4,
    I: 1,
  };
  let roman = '';
  for (const i in lookup) {
    while (num >= lookup[i]) {
      roman += i;
      num -= lookup[i];
    }
  }
  return roman;
}

interface BhulbhulaiyaSpec {
  id: number;
  name: string;
  width: number;
  height: number;
  targetCount: number;
  maxLen: number;
  minLen: number;
  multiplier: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
}

function create107BhulbhulaiyaSpecs(): BhulbhulaiyaSpec[] {
  const specs: BhulbhulaiyaSpec[] = [];

  for (let id = 1; id <= 107; id++) {
    const power = Math.pow(3, Math.min(id - 1, 14));
    const mult =
      id === 1
        ? '1x Baseline'
        : power >= 1000000
        ? `${(power / 1000000).toFixed(0)}M× Harder`
        : power >= 1000
        ? `${(power / 1000).toFixed(0)}K× Harder`
        : `${power}x Harder`;

    let width = 10;
    let height = 12;
    let targetCount = 20;
    let maxLen = 4;
    let minLen = 2;
    let difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert' = 'Easy';

    if (id <= 5) {
      width = 9 + id;
      height = 11 + id;
      targetCount = 18 + id * 2;
      maxLen = 4;
      minLen = 2;
      difficulty = 'Easy';
    } else if (id <= 20) {
      width = Math.min(13, 10 + Math.floor((id - 5) / 5));
      height = Math.min(16, 12 + Math.floor((id - 5) / 4));
      targetCount = Math.min(42, 28 + Math.floor((id - 5) * 1.0));
      maxLen = 5;
      minLen = 2;
      difficulty = 'Medium';
    } else if (id <= 50) {
      width = Math.min(15, 12 + Math.floor((id - 20) / 10));
      height = Math.min(19, 15 + Math.floor((id - 20) / 8));
      targetCount = Math.min(62, 42 + Math.floor((id - 20) * 0.7));
      maxLen = 6;
      minLen = 3;
      difficulty = 'Hard';
    } else if (id <= 80) {
      width = Math.min(16, 14 + Math.floor((id - 50) / 15));
      height = Math.min(21, 18 + Math.floor((id - 50) / 12));
      targetCount = Math.min(78, 62 + Math.floor((id - 50) * 0.55));
      maxLen = 7;
      minLen = 3;
      difficulty = 'Expert';
    } else {
      width = Math.min(17, 15 + Math.floor((id - 80) / 15));
      height = Math.min(23, 20 + Math.floor((id - 80) / 10));
      targetCount = Math.min(92, 78 + Math.floor((id - 80) * 0.5));
      maxLen = 8;
      minLen = 3;
      difficulty = 'Expert';
    }

    const roman = toRoman(id);
    specs.push({
      id,
      name: `Bhulbhulaiya ${roman} 🌀`,
      width,
      height,
      targetCount,
      maxLen,
      minLen,
      multiplier: mult,
      difficulty,
    });
  }

  return specs;
}

function generateBhulbhulaiya(spec: BhulbhulaiyaSpec, seed: number): LevelData {
  const rng = mulberry32(seed);
  const dirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
  const { width, height, targetCount } = spec;

  const occupied = new Set<string>();
  const freeCells: Point[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      freeCells.push({ x, y });
    }
  }

  const isRayClear = (x: number, y: number, dir: Direction) => {
    const dx = dir === 'LEFT' ? -1 : dir === 'RIGHT' ? 1 : 0;
    const dy = dir === 'UP' ? -1 : dir === 'DOWN' ? 1 : 0;
    let rx = x + dx;
    let ry = y + dy;
    while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
      if (occupied.has(`${rx},${ry}`)) return false;
      rx += dx;
      ry += dy;
    }
    return true;
  };

  const placedArrows: Arrow[] = [];

  for (const pass of [1, 2, 3]) {
    const passMaxLen = pass === 1 ? spec.maxLen : pass === 2 ? Math.max(3, spec.maxLen - 2) : 2;
    const passMinLen = pass === 1 ? spec.minLen : 2;

    for (let attempt = 0; attempt < 4000 && placedArrows.length < targetCount; attempt++) {
      if (freeCells.length === 0) break;
      const idx = Math.floor(rng() * freeCells.length);
      const head = freeCells[idx];

      const validDirs = dirs.filter((d) => isRayClear(head.x, head.y, d));
      if (validDirs.length === 0) continue;

      const dir = validDirs[Math.floor(rng() * validDirs.length)];
      const bdx = dir === 'LEFT' ? 1 : dir === 'RIGHT' ? -1 : 0;
      const bdy = dir === 'UP' ? 1 : dir === 'DOWN' ? -1 : 0;

      const neck = { x: head.x + bdx, y: head.y + bdy };
      if (neck.x < 0 || neck.x >= width || neck.y < 0 || neck.y >= height || occupied.has(`${neck.x},${neck.y}`)) {
        continue;
      }

      const path: Point[] = [neck, head];
      const pathSet = new Set<string>([`${neck.x},${neck.y}`, `${head.x},${head.y}`]);
      const targetLen = Math.floor(rng() * (passMaxLen - passMinLen + 1)) + passMinLen;
      let curr = neck;
      let curStepDir = { dx: bdx, dy: bdy };

      while (path.length < targetLen) {
        const possible: Array<{ p: Point; dir: { dx: number; dy: number } }> = [];
        const deltas = [
          { dx: 0, dy: -1 },
          { dx: 0, dy: 1 },
          { dx: -1, dy: 0 },
          { dx: 1, dy: 0 },
        ];
        for (const d of deltas) {
          if (d.dx === -curStepDir.dx && d.dy === -curStepDir.dy) continue;
          const nx = curr.x + d.dx;
          const ny = curr.y + d.dy;
          if (
            nx >= 0 &&
            nx < width &&
            ny >= 0 &&
            ny < height &&
            !occupied.has(`${nx},${ny}`) &&
            !pathSet.has(`${nx},${ny}`)
          ) {
            possible.push({ p: { x: nx, y: ny }, dir: d });
          }
        }
        if (possible.length === 0) break;
        const chosen = possible[Math.floor(rng() * possible.length)];
        path.unshift(chosen.p);
        pathSet.add(`${chosen.p.x},${chosen.p.y}`);
        curr = chosen.p;
        curStepDir = chosen.dir;
      }

      if (path.length >= 2) {
        path.forEach((p) => {
          occupied.add(`${p.x},${p.y}`);
          const fIdx = freeCells.findIndex((fc) => fc.x === p.x && fc.y === p.y);
          if (fIdx !== -1) freeCells.splice(fIdx, 1);
        });

        placedArrows.push({
          id: `maze${spec.id}_${placedArrows.length + 1}`,
          points: path,
          direction: dir,
          color: COLOR_PALETTE[(placedArrows.length * 5 + spec.id * 3) % COLOR_PALETTE.length],
        });
      }
    }
  }

  // Verify 100% solvability
  let sim = [...placedArrows];
  while (sim.length > 0) {
    const movable = findMovableArrows(sim, width, height);
    if (movable.length === 0) {
      throw new Error(`Maze ${spec.id} got stuck with ${sim.length} unmovable arrows!`);
    }
    sim = sim.filter((a) => a.id !== movable[0].id);
  }

  return {
    id: spec.id,
    name: spec.name,
    category: 'challenge',
    width,
    height,
    arrows: placedArrows,
    difficulty: spec.difficulty,
    multiplier: spec.multiplier,
    tutorialTip: `Level ${spec.id}: Tap an unblocked arrow to start unraveling the maze!`,
  };
}

async function main() {
  console.log('Generating 107 Pure Bhulbhulaiya Winding Arrow Mazes...');
  const specs = create107BhulbhulaiyaSpecs();
  const levels: LevelData[] = [];
  const t0 = Date.now();

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    let lvl: LevelData | null = null;
    const baseSeed = spec.id * 8923;
    for (let trySeed = 0; trySeed < 25; trySeed++) {
      try {
        lvl = generateBhulbhulaiya(spec, baseSeed + trySeed * 53);
        break;
      } catch (err) {
        // Retry with next seed
      }
    }

    if (!lvl) {
      throw new Error(`Failed to generate solvable Bhulbhulaiya Level ${spec.id}`);
    }

    levels.push(lvl);
    if (spec.id % 20 === 0 || spec.id === 107) {
      console.log(
        `Generated Level ${spec.id}/107 (${lvl.arrows.length} winding arrows, ${lvl.width}x${lvl.height}) in ${
          Date.now() - t0
        }ms`
      );
    }
  }

  console.log(`Successfully generated all ${levels.length} pure Bhulbhulaiya levels in ${Date.now() - t0}ms!`);

  const fileContent = `// Auto-generated 107 Pure Bhulbhulaiya Winding Arrow Levels
// Exactly matching the reference image layout: Winding arrows with elbows, U-turns, S-curves, and dot-matrix grid
// Guaranteed 100% Solvable with Reverse-Simulation DAG
import { LevelData } from '../types';

export const LEVELS_107: LevelData[] = ${JSON.stringify(levels, null, 2)};
`;

  writeFileSync('./src/data/levels107.ts', fileContent, 'utf-8');
  console.log('Successfully written to src/data/levels107.ts');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
