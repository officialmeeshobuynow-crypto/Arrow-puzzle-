import { Arrow, Direction, LevelData, Point, SilhouetteType } from '../types';
import { findMovableArrows } from './collision';
import { COLOR_PALETTE } from './themes';

export function getSilhouetteMask(type: SilhouetteType, width: number, height: number): (x: number, y: number) => boolean {
  switch (type) {
    case 'lion':
      // Faithfully reproduces the user's uploaded image (The Majestic Lion)
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Head, ears, snout & mane
        if (x >= 4 && x <= 7 && y >= 1 && y <= 2) return true; // ears
        if (x >= 2 && x <= 9 && y >= 3 && y <= 4) return true; // upper head/mane
        if (x >= 0 && x <= 9 && y >= 5 && y <= 7) return true; // snout & mid mane
        if (x >= 1 && x <= 8 && y >= 8 && y <= 10) return true; // chin & lower mane
        // Neck & Back spine
        if (x >= 8 && x <= 12 && y >= 5 && y <= 8) return true; // neck
        if (x >= 10 && x <= 18 && y >= 6 && y <= 11) return true; // body torso
        if (x >= 12 && x <= 16 && y >= 10 && y <= 12) return true; // belly line
        // Front leg & paw
        if (x >= 2 && x <= 6 && y >= 11 && y <= 14) return true; // shoulder/chest
        if (x >= 3 && x <= 6 && y >= 15 && y <= 18) return true; // foreleg
        if (x >= 2 && x <= 6 && y === 19) return true; // front paw
        // Hind leg & Rump
        if (x >= 17 && x <= 22 && y >= 7 && y <= 11) return true; // haunch/rump
        if (x >= 16 && x <= 21 && y >= 12 && y <= 15) return true; // thigh
        if (x >= 17 && x <= 20 && y >= 16 && y <= 18) return true; // hind leg
        if (x >= 16 && x <= 21 && y === 19) return true; // rear paw
        // Tail
        if (x >= 21 && x <= 23 && y >= 9 && y <= 11) return true; // tail root
        if (x >= 23 && x <= 25 && y >= 11 && y <= 15) return true; // tail drop
        if (x >= 21 && x <= 25 && y >= 16 && y <= 18) return true; // tail curl/tuft
        return false;
      };

    case 'elephant':
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        if (x >= 4 && x <= 9 && y >= 2 && y <= 5) return true; // dome
        if (x >= 7 && x <= 12 && y >= 3 && y <= 9) return true; // ear
        if (x >= 2 && x <= 4 && y >= 6 && y <= 10) return true; // upper trunk
        if (x >= 0 && x <= 2 && y >= 8 && y <= 12) return true; // mid trunk
        if (x >= 1 && x <= 3 && y >= 12 && y <= 13) return true; // trunk tip
        if (x >= 3 && x <= 5 && y >= 9 && y <= 11) return true; // tusk
        if (x >= 10 && x <= 21 && y >= 4 && y <= 13) return true; // body
        if (x >= 5 && x <= 9 && y >= 11 && y <= 18) return true; // front leg
        if (x >= 16 && x <= 20 && y >= 11 && y <= 18) return true; // rear leg
        if (x >= 21 && x <= 22 && y >= 8 && y <= 14) return true; // tail
        return false;
      };

    case 'eagle':
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        if (x >= 11 && x <= 14 && y >= 2 && y <= 5) return true; // head
        if (x >= 10 && x <= 15 && y >= 6 && y <= 14) return true; // body
        if (x >= 11 && x <= 14 && y >= 15 && y <= 17) return true; // talons
        if (x >= 1 && x <= 10 && y >= 3 && y <= 9) return true; // left wing
        if (x >= 0 && x <= 5 && y >= 2 && y <= 6) return true;
        if (x >= 15 && x <= 24 && y >= 3 && y <= 9) return true; // right wing
        if (x >= 20 && x <= 25 && y >= 2 && y <= 6) return true;
        if (x >= 9 && x <= 16 && y >= 14 && y <= 18) return true; // tail feathers
        return false;
      };

    case 'horse':
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        if (x >= 3 && x <= 5 && y >= 2 && y <= 4) return true; // muzzle
        if (x >= 4 && x <= 7 && y >= 4 && y <= 7) return true; // head/jaw
        if (x >= 6 && x <= 7 && y >= 2 && y <= 3) return true; // ears
        if (x >= 7 && x <= 11 && y >= 5 && y <= 10) return true; // arching neck & mane
        if (x >= 10 && x <= 20 && y >= 7 && y <= 13) return true; // muscular torso
        if (x >= 4 && x <= 9 && y >= 12 && y <= 18) return true; // galloping forelegs
        if (x >= 16 && x <= 21 && y >= 11 && y <= 18) return true; // stretched hindlegs
        if (x >= 21 && x <= 25 && y >= 8 && y <= 15) return true; // flowing tail
        return false;
      };

    case 'peacock':
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        if (x >= 11 && x <= 13 && y >= 1 && y <= 2) return true; // crest
        if (x >= 10 && x <= 14 && y >= 3 && y <= 5) return true; // head & beak
        if (x >= 11 && x <= 13 && y >= 6 && y <= 9) return true; // neck
        if (x >= 9 && x <= 15 && y >= 10 && y <= 14) return true; // breast
        if (x >= 11 && x <= 13 && y >= 15 && y <= 18) return true; // legs
        const dx = x - 12;
        const dy = y - 11;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= 10 && dist >= 3.5 && y <= 13) return true;
        if (x >= 3 && x <= 21 && y >= 7 && y <= 12) return true;
        return false;
      };

    case 'tiger':
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        if (x >= 2 && x <= 7 && y >= 2 && y <= 6) return true; // head
        if (x >= 0 && x <= 3 && y >= 5 && y <= 7) return true; // muzzle
        if (x >= 6 && x <= 18 && y >= 4 && y <= 11) return true; // body
        if (x >= 3 && x <= 6 && y >= 8 && y <= 17) return true; // foreleg
        if (x >= 15 && x <= 19 && y >= 8 && y <= 17) return true; // hindleg
        if (x >= 19 && x <= 24 && y >= 5 && y <= 12) return true; // tail
        return false;
      };

    case 'car':
      // Sleek Supercar silhouette with cockpit, aerodynamic hood, rear spoiler, wheels
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Low slung chassis
        if (x >= 1 && x <= 24 && y >= 13 && y <= 15) {
          // Wheel well cutouts
          if ((x >= 4 && x <= 7 && y >= 14) || (x >= 18 && x <= 21 && y >= 14)) return false;
          return true;
        }
        // Front nose / hood
        if (x >= 1 && x <= 7 && y >= 11 && y <= 13) return true;
        // Windshield and roof cabin
        if (x >= 8 && x <= 16 && y >= 7 && y <= 10) return true;
        if (x >= 10 && x <= 15 && y >= 6) return true;
        // Rear engine bay & spoiler
        if (x >= 17 && x <= 23 && y >= 10 && y <= 13) return true;
        if (x >= 22 && x <= 24 && y >= 8 && y <= 10) return true; // spoiler
        // Wheels
        if ((x >= 4 && x <= 7 && y >= 15 && y <= 17) || (x >= 18 && x <= 21 && y >= 15 && y <= 17)) return true;
        return false;
      };

    case 'jet':
      // Supersonic Fighter Jet silhouette with delta wings and missiles
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Needle nose
        if (x >= 11 && x <= 14 && y >= 1 && y <= 4) return true;
        // Fuselage / Cockpit
        if (x >= 10 && x <= 15 && y >= 5 && y <= 16) return true;
        // Delta swept wings
        if (x >= 1 && x <= 24 && y >= 10 && y <= 14) {
          const distFromCenter = Math.abs(x - 12.5);
          if (y >= 10 + (distFromCenter * 0.4)) return true;
        }
        // Twin vertical stabilizers / engines
        if ((x >= 8 && x <= 10 && y >= 16 && y <= 19) || (x >= 15 && x <= 17 && y >= 16 && y <= 19)) return true;
        return false;
      };

    case 'rocket':
      // Space Rocket silhouette with capsule nose, boosters, and flame plume
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Nose cone
        if (x >= 11 && x <= 14 && y >= 1 && y <= 3) return true;
        // Main cylindrical stage
        if (x >= 9 && x <= 16 && y >= 4 && y <= 14) return true;
        // Side booster pods
        if ((x >= 6 && x <= 8 && y >= 8 && y <= 15) || (x >= 17 && x <= 19 && y >= 8 && y <= 15)) return true;
        // Fins
        if ((x >= 4 && x <= 6 && y >= 14 && y <= 17) || (x >= 19 && x <= 21 && y >= 14 && y <= 17)) return true;
        // Engine nozzles & launch fire plume
        if (x >= 8 && x <= 17 && y >= 15 && y <= 19) return true;
        return false;
      };

    case 'motorcycle':
      // Sports Superbike with front fork, tank, rider seat, and wheels
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Wheels
        if (x >= 2 && x <= 6 && y >= 13 && y <= 17) return true; // front wheel
        if (x >= 19 && x <= 23 && y >= 13 && y <= 17) return true; // rear wheel
        // Frame, tank & engine
        if (x >= 7 && x <= 18 && y >= 11 && y <= 15) return true;
        // Front fairing & windshield
        if (x >= 5 && x <= 9 && y >= 6 && y <= 11) return true;
        // Seat & tail cowl
        if (x >= 13 && x <= 18 && y >= 8 && y <= 11) return true;
        return false;
      };

    case 'crown':
      // Imperial Crown silhouette (Royal/Celebrity structure)
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Crown Base band
        if (x >= 4 && x <= 21 && y >= 14 && y <= 17) return true;
        // 5 Imperial Peaks
        if (x >= 11 && x <= 14 && y >= 3 && y <= 13) return true; // center highest peak
        if (x >= 7 && x <= 9 && y >= 6 && y <= 13) return true; // mid-left peak
        if (x >= 16 && x <= 18 && y >= 6 && y <= 13) return true; // mid-right peak
        if (x >= 4 && x <= 6 && y >= 9 && y <= 13) return true; // outer-left peak
        if (x >= 19 && x <= 21 && y >= 9 && y <= 13) return true; // outer-right peak
        // Pedestal portrait base
        if (x >= 8 && x <= 17 && y >= 18 && y <= 20) return true;
        return false;
      };

    case 'guitar':
      // Rock Guitar silhouette
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Headstock
        if (x >= 3 && x <= 5 && y >= 1 && y <= 3) return true;
        // Neck with frets
        if (x >= 4 && x <= 7 && y >= 4 && y <= 9) return true;
        // Upper cutaway bout
        if (x >= 7 && x <= 14 && y >= 10 && y <= 13) return true;
        // Waist
        if (x >= 8 && x <= 15 && y >= 14 && y <= 15) return true;
        // Lower wide resonant guitar bout
        if (x >= 9 && x <= 21 && y >= 16 && y <= 20) return true;
        return false;
      };

    case 'trophy':
      // Champion Gold Trophy cup
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        // Trophy Cup bowl
        if (x >= 8 && x <= 17 && y >= 4 && y <= 11) return true;
        // Twin Ear Handles
        if ((x >= 5 && x <= 7 && y >= 5 && y <= 9) || (x >= 18 && x <= 20 && y >= 5 && y <= 9)) return true;
        // Stem
        if (x >= 11 && x <= 14 && y >= 12 && y <= 14) return true;
        // Tiered Pedestal Base
        if (x >= 7 && x <= 18 && y >= 15 && y <= 18) return true;
        return false;
      };

    case 'dragon':
    default:
      return (x: number, y: number) => {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        if (x >= 3 && x <= 8 && y >= 1 && y <= 4) return true;
        if (x >= 1 && x <= 4 && y >= 3 && y <= 6) return true;
        if (x >= 6 && x <= 10 && y >= 4 && y <= 8) return true;
        if (x >= 8 && x <= 18 && y >= 7 && y <= 12) return true;
        if (x >= 14 && x <= 22 && y >= 9 && y <= 14) return true;
        if (x >= 4 && x <= 7 && y >= 13 && y <= 17) return true;
        if (x >= 15 && x <= 18 && y >= 14 && y <= 18) return true;
        if (x >= 19 && x <= 25 && y >= 5 && y <= 11) return true;
        return false;
      };
  }
}

/**
 * Generates WINDING ARROWS (teda-meda, uljhe huye dhage jaise) packed inside the silhouette.
 * Every arrow is a winding path of orthogonal grid cells:
 * - Origin dot at tail [0]
 * - Winding body with 90-degree elbows, bends, and turns
 * - Sharp arrowhead at head [last] pointing strictly in arrow.direction
 * - When tapped, arrow exits STRICTLY in the direction of its head (nok)
 * - Guaranteed 100% solvable via reverse-simulation DAG
 */
export function generateSilhouetteLevel(
  levelId: number,
  silhouetteType: SilhouetteType,
  name: string,
  multiplier: string,
  targetArrowCount: number,
  category: 'animals' | 'vehicles' | 'celebrities' | 'silhouette' = 'animals',
  width = 28,
  height = 24
): LevelData {
  const isInside = getSilhouetteMask(silhouetteType, width, height);
  const dirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

  // Retry loop in case a seed gets stuck before reaching target
  for (let attempt = 0; attempt < 10; attempt++) {
    const occupied = new Set<string>();
    const placedArrows: Arrow[] = [];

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

    // Multi-pass generation:
    // Pass 1: Long winding threads (length 4 to 7) with bends & turns
    // Pass 2: Medium L-turns and bends (length 3 to 4)
    // Pass 3: Short filler segments (length 2) to fill crevices tightly
    for (const pass of [1, 2, 3]) {
      const maxLen = pass === 1 ? 6 : pass === 2 ? 4 : 2;
      const minLen = pass === 1 ? 3 : 2;

      let passTries = 0;
      while (placedArrows.length < targetArrowCount && passTries < 15000) {
        passTries++;

        // Find free cells inside mask
        const freeCells: Point[] = [];
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if (isInside(x, y) && !occupied.has(`${x},${y}`)) {
              freeCells.push({ x, y });
            }
          }
        }
        if (freeCells.length === 0) break;

        const head = freeCells[Math.floor(Math.random() * freeCells.length)];
        const validDirs = dirs.filter((d) => isRayClear(head.x, head.y, d));
        if (validDirs.length === 0) continue;

        const dir = validDirs[Math.floor(Math.random() * validDirs.length)];
        const bdx = dir === 'LEFT' ? 1 : dir === 'RIGHT' ? -1 : 0;
        const bdy = dir === 'UP' ? 1 : dir === 'DOWN' ? -1 : 0;

        const neck = { x: head.x + bdx, y: head.y + bdy };
        if (!isInside(neck.x, neck.y) || occupied.has(`${neck.x},${neck.y}`)) {
          continue;
        }

        const path: Point[] = [neck, head];
        const pathSet = new Set<string>([`${neck.x},${neck.y}`, `${head.x},${head.y}`]);
        const targetLen = Math.floor(Math.random() * (maxLen - minLen + 1)) + minLen;
        let curr = neck;
        let curStepDir = { dx: bdx, dy: bdy };

        while (path.length < targetLen) {
          const possible: Array<{ p: Point; dir: { dx: number; dy: number }; turn: boolean }> = [];
          const deltas = [
            { dx: 0, dy: -1 },
            { dx: 0, dy: 1 },
            { dx: -1, dy: 0 },
            { dx: 1, dy: 0 },
          ];

          for (const d of deltas) {
            // Do not immediately reverse 180 degrees back
            if (d.dx === -curStepDir.dx && d.dy === -curStepDir.dy) continue;
            const nx = curr.x + d.dx;
            const ny = curr.y + d.dy;
            if (!isInside(nx, ny) || occupied.has(`${nx},${ny}`) || pathSet.has(`${nx},${ny}`)) {
              continue;
            }
            const isTurn = d.dx !== curStepDir.dx || d.dy !== curStepDir.dy;
            possible.push({ p: { x: nx, y: ny }, dir: d, turn: isTurn });
          }

          if (possible.length === 0) break;
          // Prefer turns (bends) so arrows look like tangled threads (uljhye huye dhage)
          possible.sort((a, b) => (b.turn ? 1 : 0) - (a.turn ? 1 : 0));
          const chosen =
            Math.random() < 0.75 ? possible[0] : possible[Math.floor(Math.random() * possible.length)];

          path.unshift(chosen.p); // prepend so path order is tail [0] -> head [last]
          pathSet.add(`${chosen.p.x},${chosen.p.y}`);
          curr = chosen.p;
          curStepDir = chosen.dir;
        }

        if (path.length < minLen) continue;

        path.forEach((p) => occupied.add(`${p.x},${p.y}`));
        placedArrows.push({
          id: `sil_lvl${levelId}_${placedArrows.length + 1}`,
          points: path,
          direction: dir,
          color: COLOR_PALETTE[(placedArrows.length * 7) % COLOR_PALETTE.length],
        });
      }
    }

    if (placedArrows.length < 15) continue;

    // Verify 100% solvability with full forward solver
    let sim = placedArrows.map((a) => ({ ...a, points: a.points.map((p) => ({ ...p })) }));
    let solved = 0;
    while (sim.length > 0) {
      const mov = findMovableArrows(sim, width, height);
      if (mov.length === 0) break;
      sim = sim.filter((a) => a.id !== mov[0].id);
      solved++;
    }

    if (solved === placedArrows.length) {
      return {
        id: levelId,
        name,
        category,
        silhouetteType,
        width,
        height,
        arrows: placedArrows,
        multiplier,
        difficulty: levelId <= 2 ? 'Medium' : levelId <= 5 ? 'Hard' : 'Expert',
        tutorialTip:
          levelId === 1
            ? 'Tap unblocked arrows to free the tangled Lion silhouette!'
            : `Tap outer arrows whose tip points into clear open space!`,
      };
    }
  }

  throw new Error(`Failed to generate solvable silhouette level for ${name}`);
}
