import type {
  BasinFilter,
  BasinId,
  GameMode,
  MapPoint,
  River,
  RiverGeometry,
  UserProgress,
} from '../types/geography';
import {
  DEFAULT_RIVER_GEOMETRY,
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_WIDTH,
} from '../data/riverMapGeometry';

export function clampMapPoint(pt: MapPoint): MapPoint {
  return {
    x: Math.max(0, Math.min(MAP_IMAGE_WIDTH, Math.round(pt.x))),
    y: Math.max(0, Math.min(MAP_IMAGE_HEIGHT, Math.round(pt.y))),
  };
}

export function branchesToSvgPath(branches: MapPoint[][]): string {
  return branches
    .filter((branch) => branch.length >= 2)
    .map((branch) =>
      branch
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${Math.round(pt.x)} ${Math.round(pt.y)}`)
        .join(' ')
    )
    .join(' ');
}

export function simplifyPolyline(
  points: MapPoint[],
  minDistance = 14
): MapPoint[] {
  if (points.length <= 2) return points.map(clampMapPoint);
  const result: MapPoint[] = [clampMapPoint(points[0])];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = result[result.length - 1];
    const curr = clampMapPoint(points[i]);
    if (Math.hypot(curr.x - prev.x, curr.y - prev.y) >= minDistance) {
      result.push(curr);
    }
  }
  const last = clampMapPoint(points[points.length - 1]);
  const prevLast = result[result.length - 1];
  if (Math.hypot(last.x - prevLast.x, last.y - prevLast.y) > 2 || result.length < 2) {
    result.push(last);
  }
  return result;
}

export function moveVertexAt(
  branches: MapPoint[][],
  branchIndex: number,
  pointIndex: number,
  nextPoint: MapPoint
): MapPoint[][] {
  const clamped = clampMapPoint(nextPoint);
  return branches.map((branch, bIdx) => {
    if (bIdx !== branchIndex) return branch;
    return branch.map((pt, pIdx) => (pIdx === pointIndex ? clamped : pt));
  });
}

export function insertVertexAt(
  branches: MapPoint[][],
  branchIndex: number,
  afterPointIndex: number,
  newPoint: MapPoint
): MapPoint[][] {
  const clamped = clampMapPoint(newPoint);
  return branches.map((branch, bIdx) => {
    if (bIdx !== branchIndex) return branch;
    const copy = [...branch];
    copy.splice(afterPointIndex + 1, 0, clamped);
    return copy;
  });
}

export function removeVertexAt(
  branches: MapPoint[][],
  branchIndex: number,
  pointIndex: number
): MapPoint[][] {
  return branches.map((branch, bIdx) => {
    if (bIdx !== branchIndex || branch.length <= 2) return branch;
    return branch.filter((_, pIdx) => pIdx !== pointIndex);
  });
}

export function removeBranchAt(
  branches: MapPoint[][],
  branchIndex: number
): MapPoint[][] {
  if (branches.length <= 1) return branches;
  return branches.filter((_, bIdx) => bIdx !== branchIndex);
}

export function translateRiverGeometry(
  geom: RiverGeometry,
  dx: number,
  dy: number,
  movePin = true
): RiverGeometry {
  const nextPin = movePin
    ? clampMapPoint({ x: geom.pinX + dx, y: geom.pinY + dy })
    : { x: geom.pinX, y: geom.pinY };
  const nextBranches = geom.branches.map((branch) =>
    branch.map((pt) => clampMapPoint({ x: pt.x + dx, y: pt.y + dy }))
  );
  return {
    pinX: nextPin.x,
    pinY: nextPin.y,
    branches: nextBranches,
  };
}

export function getRiverGeometry(
  riverId: string,
  customMap: Record<string, RiverGeometry>
): RiverGeometry {
  return (
    customMap[riverId] ??
    DEFAULT_RIVER_GEOMETRY[riverId] ?? { pinX: 1000, pinY: 500, branches: [] }
  );
}

export function isGeometryCustomized(
  riverId: string,
  customMap: Record<string, RiverGeometry>
): boolean {
  const custom = customMap[riverId];
  if (!custom) return false;
  const def = DEFAULT_RIVER_GEOMETRY[riverId];
  if (!def) return true;
  return JSON.stringify(custom) !== JSON.stringify(def);
}

export const CUSTOM_MAP_STORAGE_KEY = 'turkiye-akarsu-custom-map-v1';

export function parseCustomGeometry(
  raw: string | null
): Record<string, RiverGeometry> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, RiverGeometry> = {};
    for (const [id, val] of Object.entries(parsed)) {
      const defaultGeom = DEFAULT_RIVER_GEOMETRY[id];
      const isCustomId = id.startsWith('custom-');
      if ((!defaultGeom && !isCustomId) || !val || typeof val !== 'object') continue;
      const g = val as Partial<RiverGeometry>;
      if (
        typeof g.pinX === 'number' &&
        typeof g.pinY === 'number' &&
        Array.isArray(g.branches)
      ) {
        const cleanBranches: MapPoint[][] = g.branches
          .filter((b): b is MapPoint[] => Array.isArray(b))
          .map((b) =>
            b
              .filter(
                (p) =>
                  p &&
                  typeof p.x === 'number' &&
                  typeof p.y === 'number' &&
                  Number.isFinite(p.x) &&
                  Number.isFinite(p.y)
              )
              .map(clampMapPoint)
          )
          .filter((b) => b.length >= 2);
        const clampedPin = clampMapPoint({ x: g.pinX, y: g.pinY });
        valid[id] = {
          pinX: clampedPin.x,
          pinY: clampedPin.y,
          branches:
            cleanBranches.length > 0
              ? cleanBranches
              : defaultGeom?.branches ?? [],
        };
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export function filterRivers(
  rivers: River[],
  basin: BasinFilter,
  query: string
): River[] {
  const normalized = query.trim().toLocaleLowerCase('tr-TR');
  return rivers.filter((river) => {
    const basinOk = basin === 'tumu' || river.basin === basin;
    if (!basinOk) return false;
    if (!normalized) return true;
    return (
      river.name.toLocaleLowerCase('tr-TR').includes(normalized) ||
      river.basinLabel.toLocaleLowerCase('tr-TR').includes(normalized) ||
      river.source.toLocaleLowerCase('tr-TR').includes(normalized) ||
      (river.delta?.toLocaleLowerCase('tr-TR').includes(normalized) ?? false)
    );
  });
}

export function splitRiversAlphabetically(rivers: River[]): {
  left: River[];
  right: River[];
} {
  const sorted = [...rivers].sort((a, b) =>
    a.name.localeCompare(b.name, 'tr-TR')
  );
  const mid = Math.ceil(sorted.length / 2);
  return {
    left: sorted.slice(0, mid),
    right: sorted.slice(mid),
  };
}

export const DEFAULT_MAP_TIMER_SECONDS = 180;

export function getInitialTimerSeconds(_itemCount: number, mode: GameMode): number {
  if (mode === 'kesif' || mode === 'duzenle') return 0;
  return DEFAULT_MAP_TIMER_SECONDS;
}

export function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateGameScore(params: {
  correctCount: number;
  totalCount: number;
  wrongAttempts: number;
  hintsUsed: number;
  bestStreak: number;
}): number {
  const { correctCount, totalCount, wrongAttempts, hintsUsed, bestStreak } = params;
  if (totalCount <= 0 || correctCount <= 0) return 0;
  const baseRatio = correctCount / totalCount;
  const basePoints = baseRatio * 90;
  const streakBonus = Math.min(10, bestStreak * 1.25);
  const penalty = wrongAttempts * 2.5 + hintsUsed * 2;
  return Math.max(0, Math.min(100, Math.round(basePoints + streakBonus - penalty)));
}

export function calculateAccuracy(correctCount: number, wrongAttempts: number): number {
  const totalAttempts = correctCount + wrongAttempts;
  if (totalAttempts <= 0) return 100;
  return Math.round((correctCount / totalAttempts) * 100);
}

export function gradeQuiz(
  answers: Record<string, number>,
  questions: { id: string; correctIndex: number }[]
): { correctCount: number; totalCount: number; scorePct: number } {
  const totalCount = questions.length;
  if (totalCount === 0) {
    return { correctCount: 0, totalCount: 0, scorePct: 0 };
  }
  const correctCount = questions.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);
  return {
    correctCount,
    totalCount,
    scorePct: Math.round((correctCount / totalCount) * 100),
  };
}

export function computeBasinMastery(
  rivers: River[],
  masteredRiverIds: string[]
): Record<BasinId, { mastered: number; total: number; pct: number }> {
  const masteredSet = new Set(masteredRiverIds);
  const basins: BasinId[] = [
    'karadeniz',
    'ege',
    'akdeniz',
    'marmara',
    'basra',
    'hazar',
  ];
  const result = {} as Record<BasinId, { mastered: number; total: number; pct: number }>;

  for (const basin of basins) {
    const basinRivers = rivers.filter((r) => r.basin === basin);
    const total = basinRivers.length;
    const mastered = basinRivers.filter((r) => masteredSet.has(r.id)).length;
    result[basin] = {
      mastered,
      total,
      pct: total > 0 ? Math.round((mastered / total) * 100) : 0,
    };
  }
  return result;
}

export const DEFAULT_USER_PROGRESS: UserProgress = {
  completedUnitIds: [],
  masteredRiverIds: [],
  missedRiverCounts: {},
  gameHistory: [],
  quizHistory: [],
};

export const STORAGE_KEY = 'turkiye-akarsu-atlas-progress-v1';

export function parseStoredProgress(raw: string | null): UserProgress {
  if (!raw) return DEFAULT_USER_PROGRESS;
  try {
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedUnitIds: Array.isArray(parsed.completedUnitIds)
        ? parsed.completedUnitIds
        : [],
      masteredRiverIds: Array.isArray(parsed.masteredRiverIds)
        ? parsed.masteredRiverIds
        : [],
      missedRiverCounts:
        parsed.missedRiverCounts && typeof parsed.missedRiverCounts === 'object'
          ? parsed.missedRiverCounts
          : {},
      gameHistory: Array.isArray(parsed.gameHistory) ? parsed.gameHistory : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
    };
  } catch {
    return DEFAULT_USER_PROGRESS;
  }
}

export function getWeakestRivers(
  rivers: River[],
  missedRiverCounts: Record<string, number>,
  limit = 6
): { river: River; misses: number }[] {
  return rivers
    .map((river) => ({
      river,
      misses: missedRiverCounts[river.id] ?? 0,
    }))
    .filter((entry) => entry.misses > 0)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, limit);
}
