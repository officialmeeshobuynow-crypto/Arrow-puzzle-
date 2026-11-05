import { writeFileSync } from 'fs';
import { Arrow, Direction, LevelData, Point, RescueTarget } from '../src/types';
import { findMovableArrows, isInsideCage } from '../src/utils/collision';
import { COLOR_PALETTE } from '../src/utils/themes';

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ANIMALS: Array<{ name: string; emoji: string }> = [
  { name: 'Royal Peacock', emoji: '🦚' },
  { name: 'Bengal Tiger', emoji: '🐅' },
  { name: 'Golden Lion', emoji: '🦁' },
  { name: 'Giant Panda', emoji: '🐼' },
  { name: 'Faithful Pup', emoji: '🐶' },
  { name: 'Persian Cat', emoji: '🐱' },
  { name: 'Snow Leopard', emoji: '🐆' },
  { name: 'Playful Monkey', emoji: '🐵' },
  { name: 'Gentle Deer', emoji: '🦌' },
  { name: 'Red Fox', emoji: '🦊' },
  { name: 'Polar Bear', emoji: '🐻‍❄️' },
  { name: 'Mountain Zebra', emoji: '🦓' },
  { name: 'Swift Cheetah', emoji: '🐆' },
  { name: 'Desert Camel', emoji: '🐫' },
  { name: 'Golden Eagle', emoji: '🦅' },
  { name: 'Wild Wolf', emoji: '🐺' },
  { name: 'Cute Penguin', emoji: '🐧' },
  { name: 'Baby Koala', emoji: '🐨' },
  { name: 'Red Kangaroo', emoji: '🦘' },
  { name: 'African Elephant', emoji: '🐘' },
  { name: 'White Rhino', emoji: '🦏' },
  { name: 'River Hippo', emoji: '🦛' },
  { name: 'Tall Giraffe', emoji: '🦒' },
  { name: 'Forest Orangutan', emoji: '🦧' },
  { name: 'Pink Flamingo', emoji: '🦩' },
  { name: 'Night Owl', emoji: '🦉' },
  { name: 'Scarlet Macaw', emoji: '🦜' },
  { name: 'Oceanic Dolphin', emoji: '🐬' },
  { name: 'Blue Whale', emoji: '🐋' },
  { name: 'Sea Turtle', emoji: '🐢' },
  { name: 'Arctic Seal', emoji: '🦭' },
  { name: 'River Otter', emoji: '🦦' },
  { name: 'Honey Badger', emoji: '🦡' },
  { name: 'Pygmy Hedgehog', emoji: '🦔' },
  { name: 'Beaver', emoji: '🦫' },
  { name: 'Chipmunk', emoji: '🐿️' },
  { name: 'Snow Rabbit', emoji: '🐇' },
  { name: 'Raccoon', emoji: '🦝' },
  { name: 'Skunk', emoji: '🦨' },
  { name: 'Mountain Llama', emoji: '🦙' },
  { name: 'Alpine Ibex', emoji: '🐐' },
  { name: 'Bighorn Ram', emoji: '🐏' },
  { name: 'Wild Stallion', emoji: '🐎' },
  { name: 'Prairie Bull', emoji: '🐂' },
  { name: 'Water Buffalo', emoji: '🐃' },
  { name: 'Nile Crocodile', emoji: '🐊' },
  { name: 'Chameleon', emoji: '🦎' },
  { name: 'Emerald Boa', emoji: '🐍' },
  { name: 'Tree Frog', emoji: '🐸' },
  { name: 'Mandarin Duck', emoji: '🦆' },
  { name: 'White Swan', emoji: '🦢' },
  { name: 'Royal Turkey', emoji: '🦃' },
  { name: 'Rooster', emoji: '🐓' },
  { name: 'Peace Dove', emoji: '🕊️' },
  { name: 'Fruit Bat', emoji: '🦇' },
  { name: 'Sloth', emoji: '🦥' },
  { name: 'Spotted Civet', emoji: '🦨' },
  { name: 'Red Badger', emoji: '🦡' },
  { name: 'Shibainu', emoji: '🐕' },
  { name: 'Toy Poodle', emoji: '🐩' },
  { name: 'Golden Tabby', emoji: '🐈' },
  { name: 'Black Panther', emoji: '🐆' },
  { name: 'Mountain Puma', emoji: '🦁' },
  { name: 'Arctic Wolf', emoji: '🐺' },
  { name: 'Fennec Fox', emoji: '🦊' },
  { name: 'Grizzly Bear', emoji: '🐻' },
  { name: 'Red Panda', emoji: '🐼' },
  { name: 'Forest Koala', emoji: '🐨' },
  { name: 'Wallaby', emoji: '🦘' },
  { name: 'Spotted Giraffe', emoji: '🦒' },
  { name: 'Plains Zebra', emoji: '🦓' },
  { name: 'Bactrian Camel', emoji: '🐫' },
  { name: 'Royal Alpaca', emoji: '🦙' },
  { name: 'Fallow Deer', emoji: '🦌' },
  { name: 'Wild Elk', emoji: '🦌' },
  { name: 'American Bison', emoji: '🦬' },
  { name: 'Wild Boar', emoji: '🐗' },
  { name: 'Indian Rhino', emoji: '🦏' },
  { name: 'Pygmy Hippo', emoji: '🦛' },
  { name: 'Asian Elephant', emoji: '🐘' },
  { name: 'Bornean Ape', emoji: '🦧' },
  { name: 'Capuchin Monkey', emoji: '🐒' },
  { name: 'Three-Toed Sloth', emoji: '🦥' },
  { name: 'Forest Hedgehog', emoji: '🦔' },
  { name: 'Sea Otter', emoji: '🦦' },
  { name: 'Harbor Seal', emoji: '🦭' },
  { name: 'Emperor Penguin', emoji: '🐧' },
  { name: 'Andean Flamingo', emoji: '🦩' },
  { name: 'Azure Peacock', emoji: '🦚' },
  { name: 'Blue Parrot', emoji: '🦜' },
  { name: 'Barn Owl', emoji: '🦉' },
  { name: 'Bald Eagle', emoji: '🦅' },
  { name: 'Snow Dove', emoji: '🕊️' },
  { name: 'Black Swan', emoji: '🦢' },
  { name: 'Wood Duck', emoji: '🦆' },
  { name: 'Desert Tortoise', emoji: '🐢' },
  { name: 'Marsh Croc', emoji: '🐊' },
  { name: 'Forest Gecko', emoji: '🦎' },
  { name: 'Spotted Dolphin', emoji: '🐬' },
  { name: 'Humpback Whale', emoji: '🐋' },
  { name: 'Tiger Shark', emoji: '🦈' },
  { name: 'Giant Octopus', emoji: '🐙' },
  { name: 'King Crab', emoji: '🦀' },
  { name: 'Spiny Lobster', emoji: '🦞' },
  { name: 'Mythic Pegasus', emoji: '🦄' },
  { name: 'Jade Dragon', emoji: '🐲' },
  { name: 'Supreme King Lion', emoji: '🦁' },
];

function getTargetArrowCount(levelId: number): number {
  if (levelId === 1) return 70;
  if (levelId === 2) return 80;
  if (levelId === 3) return 95;
  if (levelId === 4) return 115;
  if (levelId <= 15) {
    // 10-15 arrows added per level
    return 115 + (levelId - 4) * 12 + (levelId % 2 === 1 ? 1 : 0);
  }
  // Continues to increase steadily across levels up to 107
  return Math.min(285, 252 + Math.floor((levelId - 15) * 0.36));
}

function getGridDimensions(target: number): { width: number; height: number } {
  const mult = target < 85 ? 6.2 : target < 120 ? 6.4 : target < 180 ? 6.7 : 7.1;
  const cells = target * mult + 16;
  const width = Math.round(Math.sqrt(cells / 1.15));
  const height = Math.round(width * 1.15);
  return { width, height };
}

function fastSim(arrows: Arrow[], width: number, height: number, cage: RescueTarget): boolean {
  const grid = new Int32Array(width * height).fill(-1);
  for (let cy = cage.bounds.y; cy < cage.bounds.y + cage.bounds.h; cy++) {
    for (let cx = cage.bounds.x; cx < cage.bounds.x + cage.bounds.w; cx++) {
      grid[cy * width + cx] = -2;
    }
  }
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

function generateAnimalRescueLevel(levelId: number, seed: number): LevelData {
  const rng = mulberry32(seed);
  const animal = ANIMALS[(levelId - 1) % ANIMALS.length];

  const targetCount = getTargetArrowCount(levelId);
  const { width, height } = getGridDimensions(targetCount);

  // Cage in the center
  const cageW = 4;
  const cageH = 4;
  const cageX = Math.floor((width - cageW) / 2);
  const cageY = Math.floor((height - cageH) / 2);

  const rescueTarget: RescueTarget = {
    id: `rescue_${levelId}`,
    name: animal.name,
    emoji: animal.emoji,
    bounds: {
      x: cageX,
      y: cageY,
      w: cageW,
      h: cageH,
    },
  };

  const occupied = new Set<string>();
  // Mark cage cells as occupied
  for (let cy = cageY; cy < cageY + cageH; cy++) {
    for (let cx = cageX; cx < cageX + cageW; cx++) {
      occupied.add(`${cx},${cy}`);
    }
  }

  const freeCells: Point[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isInsideCage(x, y, rescueTarget)) {
        freeCells.push({ x, y });
      }
    }
  }

  // Pre-sort freeCells by distance to center once to grow tightly from cage outward
  const centerX = width / 2;
  const centerY = height / 2;
  freeCells.sort((a, b) => {
    const da = Math.hypot(a.x - centerX, a.y - centerY);
    const db = Math.hypot(b.x - centerX, b.y - centerY);
    return da - db;
  });

  // User specified ratios:
  // 10% largest arrows (length 7-8)
  // 30% long arrows (length 5-6)
  // 50% medium arrows (length 3-4)
  // 10% smallest arrows (length 2)
  const targetLargest = Math.round(targetCount * 0.10);
  const targetLong = Math.round(targetCount * 0.30);
  const targetSmallest = Math.round(targetCount * 0.10);
  const targetMedium = targetCount - targetLargest - targetLong - targetSmallest;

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
    while (rx >= 0 && rx < width && ry >= 0 && ry < height) {
      if (occupied.has(`${rx},${ry}`) || isInsideCage(rx, ry, rescueTarget)) {
        return false;
      }
      rx += d.dx;
      ry += d.dy;
    }
    return true;
  };

  const placedArrows: Arrow[] = [];

  for (let attempt = 0; attempt < 60000 && placedArrows.length < targetCount; attempt++) {
    if (freeCells.length === 0) break;

    // Windowed sampling outward from center
    const progress = placedArrows.length / targetCount;
    const windowStart = Math.floor(progress * 0.7 * freeCells.length);
    const windowLen = Math.max(8, Math.floor(freeCells.length * 0.35));
    const headIdx = Math.min(freeCells.length - 1, windowStart + Math.floor(rng() * windowLen));
    const head = freeCells[headIdx];

    const validDirs = dirs.filter((d) => isRayClear(head.x, head.y, d));
    if (validDirs.length === 0) continue;

    const dir = validDirs[Math.floor(rng() * validDirs.length)];
    const b = dirDeltas[dir];
    const neck = { x: head.x - b.dx, y: head.y - b.dy };
    if (
      neck.x < 0 ||
      neck.x >= width ||
      neck.y < 0 ||
      neck.y >= height ||
      occupied.has(`${neck.x},${neck.y}`) ||
      isInsideCage(neck.x, neck.y, rescueTarget)
    ) {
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

    while (path.length < targetLen) {
      const deltas = [
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
        { dx: -1, dy: 0 },
        { dx: 1, dy: 0 },
      ];
      const possible: Point[] = [];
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
          !isInsideCage(nx, ny, rescueTarget) &&
          !pathSet.has(`${nx},${ny}`)
        ) {
          possible.push({ x: nx, y: ny });
        }
      }
      if (possible.length === 0) break;
      const chosen = possible[Math.floor(rng() * possible.length)];
      path.unshift(chosen);
      pathSet.add(`${chosen.x},${chosen.y}`);
      curStepDir = { dx: chosen.x - curr.x, dy: chosen.y - curr.y };
      curr = chosen;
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
        id: `rescue${levelId}_${placedArrows.length + 1}`,
        points: path,
        direction: dir,
        color: COLOR_PALETTE[(placedArrows.length * 7 + levelId * 5) % COLOR_PALETTE.length],
      });
    }
  }

  if (placedArrows.length !== targetCount) {
    throw new Error(`Level ${levelId} only placed ${placedArrows.length} / ${targetCount} arrows`);
  }

  // Verify 100% solvability with fastSim
  if (!fastSim(placedArrows, width, height, rescueTarget)) {
    throw new Error(`Level ${levelId} is not 100% solvable`);
  }

  const power = Math.pow(3, Math.min(levelId, 14));
  const mult =
    levelId === 1
      ? 'Hard (1x Baseline)'
      : power >= 1000000
      ? `${(power / 1000000).toFixed(0)}M× Harder`
      : power >= 1000
      ? `${(power / 1000).toFixed(0)}K× Harder`
      : `${power}x Harder`;

  return {
    id: levelId,
    name: `Rescue ${animal.name} ${animal.emoji}`,
    category: 'rescue',
    width,
    height,
    arrows: placedArrows,
    rescueTarget,
    difficulty: 'Hard',
    multiplier: mult,
    tutorialTip: `Level ${levelId}: Untangle all ${placedArrows.length} arrows to unlock the cage and rescue ${animal.name}!`,
  };
}

async function main() {
  console.log('Generating 107 Hard Locked-Animal Rescue Labyrinths...');
  const levels: LevelData[] = [];
  const t0 = Date.now();

  for (let id = 1; id <= 107; id++) {
    let lvl: LevelData | null = null;
    const baseSeed = id * 7919;
    for (let trySeed = 0; trySeed < 30; trySeed++) {
      try {
        lvl = generateAnimalRescueLevel(id, baseSeed + trySeed * 37);
        break;
      } catch (err) {
        // Retry
      }
    }

    if (!lvl) {
      throw new Error(`Failed to generate solvable Animal Rescue Level ${id}`);
    }

    levels.push(lvl);
    if (id % 20 === 0 || id === 107) {
      console.log(
        `Generated Level ${id}/107 (${lvl.name}, ${lvl.arrows.length} arrows, ${lvl.width}x${lvl.height}) in ${
          Date.now() - t0
        }ms`
      );
    }
  }

  console.log(`Successfully generated all ${levels.length} levels in ${Date.now() - t0}ms!`);

  const fileContent = `// Auto-generated 107 Hard Locked-Animal Rescue Labyrinth Levels
// Starting from Level 1 with Hard dense winding maze to free locked animals in 3D iron cage
// 100% Solvable guaranteed via reverse simulation DAG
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
