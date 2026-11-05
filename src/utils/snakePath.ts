import { Direction, Point } from '../types';
import { getDirectionOffset } from './collision';

// Calculate Euclidean distance between two points
export function distance(p1: Point, p2: Point): number {
  return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
}

// Extended path with straight exit ray
export function getExtendedPath(
  points: Point[],
  direction: Direction,
  exitDistance: number = 20
): Point[] {
  if (points.length === 0) return [];
  const head = points[points.length - 1];
  const { dx, dy } = getDirectionOffset(direction);

  const exitPoint: Point = {
    x: head.x + dx * exitDistance,
    y: head.y + dy * exitDistance,
  };

  return [...points, exitPoint];
}

// Total length of a polyline in grid units
export function getPolylineLength(points: Point[]): number {
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += distance(points[i], points[i + 1]);
  }
  return total;
}

// Slice a polyline between startDistance and endDistance along its length
export function slicePolyline(
  points: Point[],
  startDist: number,
  endDist: number
): Point[] {
  if (points.length < 2) return points;

  const totalLength = getPolylineLength(points);
  const clampedStart = Math.max(0, Math.min(startDist, totalLength));
  const clampedEnd = Math.max(clampedStart, Math.min(endDist, totalLength));

  if (clampedStart >= totalLength) {
    // Already exited completely
    return [];
  }

  const result: Point[] = [];
  let currentDist = 0;
  let startAdded = false;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const segLen = distance(p1, p2);
    const nextDist = currentDist + segLen;

    if (segLen === 0) continue;

    // Check if start falls within this segment
    if (!startAdded && clampedStart >= currentDist && clampedStart <= nextDist) {
      const t = (clampedStart - currentDist) / segLen;
      result.push({
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t,
      });
      startAdded = true;
    }

    // Check if intermediate vertices fall between start and end
    if (startAdded) {
      if (nextDist > clampedStart && nextDist < clampedEnd) {
        result.push({ ...p2 });
      }
    }

    // Check if end falls within this segment
    if (clampedEnd >= currentDist && clampedEnd <= nextDist) {
      const t = (clampedEnd - currentDist) / segLen;
      result.push({
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t,
      });
      break; // Reached end
    }

    currentDist = nextDist;
  }

  return result;
}

export interface SerpentinePathResult {
  pathD: string;
  headPixel: Point;
  headAngle: number;
  tailPixel: Point;
  tailAngle: number;
}

/**
 * Builds a realistic serpentine snake path.
 * When idle: Crisp rounded 90-degree corner path aligned to the puzzle grid.
 * When slithering (moving/escaping): Generates a living sinusoidal serpentine S-wave
 * that dynamically undulates like a real snake as it crawls forward along its track.
 */
export function buildSerpentineSnakePath(
  points: Point[],
  cellSize: number,
  isSlithering: boolean,
  slitherDist: number = 0,
  amplitudeFactor: number = 0.22
): SerpentinePathResult {
  if (points.length < 2) {
    return {
      pathD: '',
      headPixel: { x: 0, y: 0 },
      headAngle: 0,
      tailPixel: { x: 0, y: 0 },
      tailAngle: 0,
    };
  }

  // Calculate cumulative distances along polyline
  const cumDist: number[] = [0];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    cumDist.push(cumDist[i] + Math.sqrt(dx * dx + dy * dy));
  }
  const totalLen = cumDist[cumDist.length - 1];

  if (totalLen <= 0.001) {
    const px = points[0].x * cellSize + cellSize / 2;
    const py = points[0].y * cellSize + cellSize / 2;
    return {
      pathD: '',
      headPixel: { x: px, y: py },
      headAngle: 0,
      tailPixel: { x: px, y: py },
      tailAngle: 0,
    };
  }

  // 1. Idle Path: Crisp rounded corners for stationary puzzle pieces
  if (!isSlithering) {
    const pixelPoints = points.map((p) => ({
      x: p.x * cellSize + cellSize / 2,
      y: p.y * cellSize + cellSize / 2,
    }));

    const cornerRadius = cellSize * 0.44;
    let d = `M ${pixelPoints[0].x.toFixed(1)} ${pixelPoints[0].y.toFixed(1)}`;

    for (let i = 1; i < pixelPoints.length - 1; i++) {
      const pPrev = pixelPoints[i - 1];
      const pCurr = pixelPoints[i];
      const pNext = pixelPoints[i + 1];

      const d1x = pCurr.x - pPrev.x;
      const d1y = pCurr.y - pPrev.y;
      const len1 = Math.sqrt(d1x * d1x + d1y * d1y) || 1;

      const d2x = pNext.x - pCurr.x;
      const d2y = pNext.y - pCurr.y;
      const len2 = Math.sqrt(d2x * d2x + d2y * d2y) || 1;

      const r = Math.min(cornerRadius, len1 * 0.48, len2 * 0.48);

      const startX = pCurr.x - (d1x / len1) * r;
      const startY = pCurr.y - (d1y / len1) * r;
      const endX = pCurr.x + (d2x / len2) * r;
      const endY = pCurr.y + (d2y / len2) * r;

      d += ` L ${startX.toFixed(1)} ${startY.toFixed(1)}`;
      d += ` Q ${pCurr.x.toFixed(1)} ${pCurr.y.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
    }

    const last = pixelPoints[pixelPoints.length - 1];
    d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

    // Head orientation
    const prevToHead = points[points.length - 2] || points[points.length - 1];
    const hdx = points[points.length - 1].x - prevToHead.x;
    const hdy = points[points.length - 1].y - prevToHead.y;
    let headAngle = 0;
    if (Math.abs(hdx) > Math.abs(hdy)) {
      headAngle = hdx > 0 ? 90 : 270;
    } else {
      headAngle = hdy > 0 ? 180 : 0;
    }

    // Tail orientation
    const secondPoint = points[1] || points[0];
    const tdx = points[0].x - secondPoint.x;
    const tdy = points[0].y - secondPoint.y;
    let tailAngle = 0;
    if (Math.abs(tdx) > Math.abs(tdy)) {
      tailAngle = tdx > 0 ? 90 : 270;
    } else {
      tailAngle = tdy > 0 ? 180 : 0;
    }

    return {
      pathD: d,
      headPixel: last,
      headAngle,
      tailPixel: pixelPoints[0],
      tailAngle,
    };
  }

  // 2. Active Slithering: True Serpentine Sinusoidal Crawl ("saanp jaisa chalte hue")
  // Resample polyline with fine resolution
  const step = 0.15;
  const numSteps = Math.max(12, Math.ceil(totalLen / step));
  const pixelPoints: Point[] = [];
  const waveAmp = cellSize * Math.max(0.12, Math.min(amplitudeFactor, 0.32));
  const waveFreq = 2.4; // Cycles per grid unit
  const phase = slitherDist * 4.2; // Phase propagates backwards as snake crawls forward

  let finalHeadTangent = { x: 1, y: 0 };
  let finalTailTangent = { x: -1, y: 0 };

  for (let i = 0; i <= numSteps; i++) {
    const s = Math.min(totalLen, (i / numSteps) * totalLen);

    // Locate segment
    let segIdx = 0;
    while (segIdx < cumDist.length - 2 && cumDist[segIdx + 1] < s) {
      segIdx++;
    }

    const segStartDist = cumDist[segIdx];
    const segEndDist = cumDist[segIdx + 1];
    const segLen = segEndDist - segStartDist;
    const t = segLen > 0 ? (s - segStartDist) / segLen : 0;

    const p1 = points[segIdx];
    const p2 = points[segIdx + 1];
    const px = (p1.x + (p2.x - p1.x) * t) * cellSize + cellSize / 2;
    const py = (p1.y + (p2.y - p1.y) * t) * cellSize + cellSize / 2;

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dlen = Math.sqrt(dx * dx + dy * dy) || 1;
    const tx = dx / dlen;
    const ty = dy / dlen;
    const nx = -ty; // Normal orthogonal to travel
    const ny = tx;

    if (i === 0) finalTailTangent = { x: -tx, y: -ty };
    if (i === numSteps) finalHeadTangent = { x: tx, y: ty };

    // Anatomical snake wave envelope:
    // Tail (s = 0) has gentle swish; body has full undulating S-curves;
    // head (s = totalLen) leads with subtle steering wave so nose points cleanly forward
    const sNorm = s / totalLen; // 0 (tail) -> 1 (head)
    const envelope = Math.sin(Math.PI * (0.2 + 0.8 * (1 - sNorm * 0.75)));
    const wave = Math.sin(s * waveFreq - phase) * waveAmp * envelope;

    pixelPoints.push({
      x: px + nx * wave,
      y: py + ny * wave,
    });
  }

  // Smooth Bezier spline through the undulating snake spine
  let d = `M ${pixelPoints[0].x.toFixed(1)} ${pixelPoints[0].y.toFixed(1)}`;
  for (let i = 1; i < pixelPoints.length - 1; i++) {
    const xc = (pixelPoints[i].x + pixelPoints[i + 1].x) / 2;
    const yc = (pixelPoints[i].y + pixelPoints[i + 1].y) / 2;
    d += ` Q ${pixelPoints[i].x.toFixed(1)} ${pixelPoints[i].y.toFixed(1)} ${xc.toFixed(1)} ${yc.toFixed(1)}`;
  }
  const last = pixelPoints[pixelPoints.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

  // Dynamic head angle following the undulating wave tangent
  const pNearHead = pixelPoints[pixelPoints.length - 2] || last;
  const hWaveDx = last.x - pNearHead.x;
  const hWaveDy = last.y - pNearHead.y;
  const headAngle = (Math.atan2(hWaveDy, hWaveDx) * 180) / Math.PI + 90;

  // Dynamic tail angle following the undulating tail tangent
  const pNearTail = pixelPoints[1] || pixelPoints[0];
  const tWaveDx = pixelPoints[0].x - pNearTail.x;
  const tWaveDy = pixelPoints[0].y - pNearTail.y;
  const tailAngle = (Math.atan2(tWaveDy, tWaveDx) * 180) / Math.PI + 90;

  return {
    pathD: d,
    headPixel: last,
    headAngle,
    tailPixel: pixelPoints[0],
    tailAngle,
  };
}

// Convert polyline points to smooth organic curving SVG path with optional crawling undulation
export function buildSmoothSnakePathD(
  points: Point[],
  cellSize: number,
  undulation = 0,
  time = 0
): string {
  const result = buildSerpentineSnakePath(points, cellSize, undulation > 0, time, 0.22);
  return result.pathD;
}
