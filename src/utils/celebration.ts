export type ConfettiShape = 'rect' | 'ribbon' | 'circle';

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  shape: ConfettiShape;
  opacity: number;
  drag: number;
  gravity: number;
}

export const CONFETTI_COLORS = [
  '#38BDF8', // sky
  '#34D399', // emerald
  '#FBBF24', // amber
  '#F472B6', // pink
  '#A78BFA', // violet
  '#FB7185', // rose
  '#2DD4BF', // teal
  '#F97316', // orange
];

/**
 * Returns true when a map matching / find-on-map round ends with 100% success
 * (every target matched with 100% accuracy or 100/100 score).
 */
export function isPerfectMatchingSuccess(
  matchedCount: number,
  totalCount: number,
  accuracyPct: number,
  score: number
): boolean {
  if (totalCount <= 0 || matchedCount < totalCount) return false;
  return accuracyPct >= 100 || score >= 100;
}

/**
 * Returns true when a quiz/exam finishes with 100% success.
 */
export function isPerfectQuizSuccess(
  correctCount: number,
  totalCount: number,
  scorePct: number
): boolean {
  if (totalCount <= 0) return false;
  return correctCount >= totalCount && scorePct >= 100;
}

/**
 * Generates multi-origin confetti particles (left cannon, right cannon, and top center shower)
 * for celebratory 100% success bursts.
 */
export function createConfettiParticles(
  viewportWidth: number,
  viewportHeight: number,
  count = 135,
  rng: () => number = Math.random
): ConfettiParticle[] {
  const safeW = Math.max(320, viewportWidth);
  const safeH = Math.max(320, viewportHeight);
  const shapes: ConfettiShape[] = ['rect', 'ribbon', 'circle'];
  const particles: ConfettiParticle[] = [];

  for (let i = 0; i < count; i++) {
    const originMode = i % 3; // 0 = left cannon, 1 = right cannon, 2 = top shower
    let x: number;
    let y: number;
    let vx: number;
    let vy: number;

    if (originMode === 0) {
      // Left cannon firing up & right
      x = safeW * (0.04 + rng() * 0.08);
      y = safeH * (0.58 + rng() * 0.18);
      const angle = (-68 + rng() * 38) * (Math.PI / 180);
      const speed = 10 + rng() * 11;
      vx = Math.cos(angle) * speed;
      vy = Math.sin(angle) * speed;
    } else if (originMode === 1) {
      // Right cannon firing up & left
      x = safeW * (0.88 + rng() * 0.08);
      y = safeH * (0.58 + rng() * 0.18);
      const angle = (-112 - rng() * 38) * (Math.PI / 180);
      const speed = 10 + rng() * 11;
      vx = Math.cos(angle) * speed;
      vy = Math.sin(angle) * speed;
    } else {
      // Top-center celebration burst
      x = safeW * (0.2 + rng() * 0.6);
      y = -12 - rng() * 40;
      vx = (rng() - 0.5) * 7;
      vy = 2.5 + rng() * 5.5;
    }

    const shape = shapes[Math.floor(rng() * shapes.length) % shapes.length];
    const size = shape === 'ribbon' ? 11 + rng() * 7 : 9 + rng() * 6;
    const aspect = shape === 'ribbon' ? 0.42 : shape === 'circle' ? 1 : 0.65;

    particles.push({
      x,
      y,
      vx,
      vy,
      size,
      aspect,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: rng() * Math.PI * 2,
      rotationSpeed: (rng() - 0.5) * 0.22,
      tiltAngle: rng() * Math.PI * 2,
      tiltSpeed: 0.06 + rng() * 0.1,
      shape,
      opacity: 1,
      drag: 0.985 + rng() * 0.008,
      gravity: 0.15 + rng() * 0.08,
    });
  }

  return particles;
}
