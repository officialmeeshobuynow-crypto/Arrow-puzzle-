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
const dirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

const PALETTE = [
  '#f97316', // Orange
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#eab308', // Yellow
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#8b5cf6', // Violet
  '#f59e0b', // Amber
];

function createGreenSpiral(cx: number, cy: number): Arrow {
  const points: Point[] = [];
  let x = cx;
  let y = cy;
  points.push({ x, y });
  const steps = [
    { dx: 1, dy: 0, len: 1 },
    { dx: 0, dy: 1, len: 1 },
    { dx: -1, dy: 0, len: 2 },
    { dx: 0, dy: -1, len: 2 },
    { dx: 1, dy: 0, len: 3 },
    { dx: 0, dy: 1, len: 3 },
    { dx: -1, dy: 0, len: 4 },
    { dx: 0, dy: -1, len: 4 },
    { dx: 1, dy: 0, len: 5 },
    { dx: 0, dy: -1, len: 6 },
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
    color: '#16a34a',
  };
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

function growBodyBackwards(
  headPt: Point,
  headDir: Direction,
  targetLen: number,
  occupied: Set<string>,
  W: number,
  H: number,
  rng: () => number
): Point[] | null {
  const oppDelta = { dx: -dirDeltas[headDir].dx, dy: -dirDeltas[headDir].dy };
  const body: Point[] = [headPt];
  const bodySet = new Set<string>([`${headPt.x},${headPt.y}`]);
  let curr = headPt;
  let currDelta = oppDelta;

  // RULE 1: Neck MUST be strictly straight in opposite direction for at least 2 steps!
  // This guarantees that the arrowhead (mundi) sits on a perfectly straight neck and is NEVER crooked ("aada teda")!
  const minNeckLen = 2;
  for (let l = 1; l <= minNeckLen; l++) {
    const nextPt = { x: curr.x + oppDelta.dx, y: curr.y + oppDelta.dy };
    if (
      nextPt.x < 0 || nextPt.x >= W || nextPt.y < 0 || nextPt.y >= H ||
      occupied.has(`${nextPt.x},${nextPt.y}`) || bodySet.has(`${nextPt.x},${nextPt.y}`)
    ) {
      return null; // Cannot make a straight neck, reject!
    }
    body.unshift(nextPt);
    bodySet.add(`${nextPt.x},${nextPt.y}`);
    curr = nextPt;
  }

  // RULE 2: Behind the straight neck, the body MUST NOT be straight! ("arrow ka body koi bhi sadha nhi hona chahiye")
  // It MUST have at least 1 or 2 turns (elbows, U-turns, winding labyrinth shapes)!
  let numTurns = 0;
  for (let l = minNeckLen + 1; l < targetLen; l++) {
    const straight = { x: curr.x + currDelta.dx, y: curr.y + currDelta.dy };
    const canStraight =
      straight.x >= 0 && straight.x < W && straight.y >= 0 && straight.y < H &&
      !occupied.has(`${straight.x},${straight.y}`) && !bodySet.has(`${straight.x},${straight.y}`);

    const turnDeltas = currDelta.dx !== 0
      ? [{ dx: 0, dy: 1 }, { dx: 0, dy: -1 }]
      : [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }];

    const validTurns = turnDeltas
      .map(td => ({ x: curr.x + td.dx, y: curr.y + td.dy, td }))
      .filter(t =>
        t.x >= 0 && t.x < W && t.y >= 0 && t.y < H &&
        !occupied.has(`${t.x},${t.y}`) && !bodySet.has(`${t.x},${t.y}`)
      );

    let nextPt: Point;
    let nextDelta = currDelta;

    // Prefer turns so that the arrow body winds like the labyrinth in the reference screenshot
    if (validTurns.length > 0 && (numTurns === 0 || rng() < 0.45)) {
      const chosenTurn = validTurns[Math.floor(rng() * validTurns.length)];
      nextPt = { x: chosenTurn.x, y: chosenTurn.y };
      nextDelta = chosenTurn.td;
      numTurns++;
    } else if (canStraight) {
      nextPt = straight;
    } else if (validTurns.length > 0) {
      const chosenTurn = validTurns[Math.floor(rng() * validTurns.length)];
      nextPt = { x: chosenTurn.x, y: chosenTurn.y };
      nextDelta = chosenTurn.td;
      numTurns++;
    } else {
      break;
    }

    body.unshift(nextPt);
    bodySet.add(`${nextPt.x},${nextPt.y}`);
    curr = nextPt;
    currDelta = nextDelta;
  }

  // Ensure minimum length and at least 1 bend: "arrow ka body koi bhi sadha nhi hona chahiye"
  if (body.length >= 5 && numTurns >= 1) return body;
  return null;
}

function generateLabyrinthLevel(levelId: number, baseSeed: number): LevelData {
  const W = 19;
  const H = 23;
  const cx = Math.floor(W / 2);
  const cy = Math.floor(H / 2);

  for (let trial = 0; trial < 400; trial++) {
    const rng = mulberry32(baseSeed + trial * 41113);
    const occupied = new Set<string>();
    const arrows: Arrow[] = [];

    const spiral = createGreenSpiral(cx, cy);
    const spiralSet = new Set<string>();
    spiral.points.forEach(p => spiralSet.add(`${p.x},${p.y}`));

    const borderEdges = [
      { head: { x: 3 + Math.floor(rng() * 4), y: 0 }, dir: 'UP' as Direction },
      { head: { x: 11 + Math.floor(rng() * 5), y: H - 1 }, dir: 'DOWN' as Direction },
      { head: { x: 0, y: 5 + Math.floor(rng() * 5) }, dir: 'LEFT' as Direction },
      { head: { x: W - 1, y: 13 + Math.floor(rng() * 6) }, dir: 'RIGHT' as Direction },
    ];

    // Exactly 3 or 4 open arrows at initial state
    const openCount = 3 + (rng() < 0.5 ? 1 : 0);
    let openPlaced = 0;
    for (let i = 0; i < openCount; i++) {
      const edge = borderEdges[i % borderEdges.length];
      const body = growBodyBackwards(edge.head, edge.dir, Math.floor(rng() * 6) + 8, new Set([...occupied, ...spiralSet]), W, H, rng);
      if (!body) break;
      body.forEach(p => occupied.add(`${p.x},${p.y}`));
      arrows.push({
        id: `arrow_open_${i}`,
        points: body,
        direction: edge.dir,
        color: PALETTE[arrows.length % PALETTE.length],
      });
      openPlaced++;
    }
    if (openPlaced < 3) continue;

    // Arrow count scales from 32 to 55 as levels advance
    const targetCount = Math.min(55, 32 + Math.floor(levelId * 0.22));

    for (let attempt = 0; attempt < 14000 && arrows.length < targetCount; attempt++) {
      const targetIdx = Math.floor(rng() * arrows.length);
      const targetArrow = arrows[targetIdx];
      const targetPt = targetArrow.points[Math.floor(rng() * targetArrow.points.length)];

      const candHeadDirs = dirs.map(d => ({
        hx: targetPt.x + dirDeltas[d].dx,
        hy: targetPt.y + dirDeltas[d].dy,
        dirToTarget: (d === 'LEFT' ? 'RIGHT' : d === 'RIGHT' ? 'LEFT' : d === 'UP' ? 'DOWN' : 'UP') as Direction,
      })).filter(c => c.hx >= 0 && c.hx < W && c.hy >= 0 && c.hy < H &&
        !occupied.has(`${c.hx},${c.hy}`) && !spiralSet.has(`${c.hx},${c.hy}`));

      if (candHeadDirs.length === 0) continue;

      const chosenHead = candHeadDirs[Math.floor(rng() * candHeadDirs.length)];
      const headPt: Point = { x: chosenHead.hx, y: chosenHead.hy };
      const headDir: Direction = chosenHead.dirToTarget;

      // Ensure that in headDir direction to the border, all cells are already owned!
      let rx = headPt.x + dirDeltas[headDir].dx;
      let ry = headPt.y + dirDeltas[headDir].dy;
      let rayValid = true;
      while (rx >= 0 && rx < W && ry >= 0 && ry < H) {
        if (!occupied.has(`${rx},${ry}`)) {
          rayValid = false;
          break;
        }
        rx += dirDeltas[headDir].dx;
        ry += dirDeltas[headDir].dy;
      }
      if (!rayValid) continue;

      const body = growBodyBackwards(headPt, headDir, Math.floor(rng() * 10) + 6, new Set([...occupied, ...spiralSet]), W, H, rng);
      if (!body) continue;

      body.forEach(p => occupied.add(`${p.x},${p.y}`));
      arrows.push({
        id: `arrow_${arrows.length}`,
        points: body,
        direction: headDir,
        color: PALETTE[arrows.length % PALETTE.length],
      });
    }

    // Check spiral exit ray
    const head = spiral.points[spiral.points.length - 1];
    let srx = head.x + dirDeltas[spiral.direction].dx;
    let sry = head.y + dirDeltas[spiral.direction].dy;
    let spiralRayClear = true;
    while (srx >= 0 && srx < W && sry >= 0 && sry < H) {
      if (!occupied.has(`${srx},${sry}`)) {
        spiralRayClear = false;
        break;
      }
      srx += dirDeltas[spiral.direction].dx;
      sry += dirDeltas[spiral.direction].dy;
    }
    if (!spiralRayClear) continue;

    spiral.points.forEach(p => occupied.add(`${p.x},${p.y}`));
    arrows.push(spiral);

    if (arrows.length >= 26) {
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
  console.log('Generating 107 authentic Labyrinth levels with exactly 3-4 open arrows...');
  const allLevels: LevelData[] = [];
  for (let lvl = 1; lvl <= 107; lvl++) {
    const level = generateLabyrinthLevel(lvl, lvl * 9119);
    allLevels.push(level);
    if (lvl % 15 === 0 || lvl === 107) {
      console.log(`Generated level ${lvl}/107 (Arrows: ${level.arrows.length})`);
    }
  }

  const outPath = path.join(process.cwd(), 'src/data/levels107.ts');
  const fileContent = `import { LevelData } from '../types';\n\nexport const LEVELS_107: LevelData[] = ${JSON.stringify(allLevels, null, 2)};\n`;
  fs.writeFileSync(outPath, fileContent, 'utf-8');
  console.log(`Successfully written 107 levels to ${outPath}`);
}

run().catch(console.error);
