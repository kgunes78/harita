export interface CalloutColorToken {
  id: string;
  /** Rich solid background color for the choice chip and pin handle */
  bg: string;
  /** Darker shade for borders, active rings, and hover states */
  border: string;
  /** Crisp high-contrast stroke color for the callout arm */
  stroke: string;
  /** Subtle tint background when matched/completed */
  softBg: string;
  /** Accessible foreground text color on `bg` */
  text: string;
}

/**
 * 12 distinct soft pastel color swatches with high-contrast dark ink text (WCAG AAA)
 * and refined pastel-vivid callout arm strokes clearly readable on maps.
 */
export const CALLOUT_PALETTE: CalloutColorToken[] = [
  {
    id: 'pastel-sky',
    bg: '#DFF1FF',
    border: '#93C5FD',
    stroke: '#4A9EE8',
    softBg: '#F0F9FF',
    text: '#0C4A6E',
  },
  {
    id: 'pastel-rose',
    bg: '#FFE4EC',
    border: '#FDA4AF',
    stroke: '#E46E8E',
    softBg: '#FFF1F2',
    text: '#881337',
  },
  {
    id: 'pastel-mint',
    bg: '#DCFCE7',
    border: '#86EFAC',
    stroke: '#3CB37A',
    softBg: '#F0FDF4',
    text: '#14532D',
  },
  {
    id: 'pastel-lavender',
    bg: '#EDE9FE',
    border: '#C4B5FD',
    stroke: '#8A6CE6',
    softBg: '#F5F3FF',
    text: '#4C1D95',
  },
  {
    id: 'pastel-peach',
    bg: '#FFEDD5',
    border: '#FDBA74',
    stroke: '#E58A4A',
    softBg: '#FFF7ED',
    text: '#7C2D12',
  },
  {
    id: 'pastel-teal',
    bg: '#CCFBF1',
    border: '#5EEAD4',
    stroke: '#2DA69A',
    softBg: '#F0FDFA',
    text: '#134E4A',
  },
  {
    id: 'pastel-butter',
    bg: '#FEF3C7',
    border: '#FCD34D',
    stroke: '#D6992E',
    softBg: '#FFFBEB',
    text: '#78350F',
  },
  {
    id: 'pastel-periwinkle',
    bg: '#E0E7FF',
    border: '#A5B4FC',
    stroke: '#6C7CE6',
    softBg: '#EEF2FF',
    text: '#312E81',
  },
  {
    id: 'pastel-lilac',
    bg: '#FAE8FF',
    border: '#F0ABFC',
    stroke: '#C468DC',
    softBg: '#FDF4FF',
    text: '#701A75',
  },
  {
    id: 'pastel-sage',
    bg: '#ECFCCB',
    border: '#BEF264',
    stroke: '#72A836',
    softBg: '#F7FEE7',
    text: '#365314',
  },
  {
    id: 'pastel-blush',
    bg: '#FCE7F3',
    border: '#F9A8D4',
    stroke: '#DC6BA8',
    softBg: '#FDF2F8',
    text: '#831843',
  },
  {
    id: 'pastel-ice',
    bg: '#CFFAFE',
    border: '#67E8F9',
    stroke: '#30A5BF',
    softBg: '#ECFEFF',
    text: '#164E63',
  },
];

export function getCalloutColor(index: number): CalloutColorToken {
  const safeIndex =
    ((index % CALLOUT_PALETTE.length) + CALLOUT_PALETTE.length) %
    CALLOUT_PALETTE.length;
  return CALLOUT_PALETTE[safeIndex];
}

export function buildCalloutColorMap(
  ids: string[]
): Record<string, CalloutColorToken> {
  const map: Record<string, CalloutColorToken> = {};
  ids.forEach((id, index) => {
    map[id] = getCalloutColor(index);
  });
  return map;
}

export function buildStrokeColorMap(
  colorMap: Record<string, CalloutColorToken>
): Record<string, string> {
  const strokes: Record<string, string> = {};
  for (const [id, token] of Object.entries(colorMap)) {
    strokes[id] = token.stroke;
  }
  return strokes;
}

export type CalloutSide = 'left' | 'right' | 'top' | 'bottom';

/**
 * Splits items evenly into Left and Right flanking columns (Wordwall labelled diagram layout).
 */
export function splitItemsLeftRight<T>(items: T[]): { left: T[]; right: T[] } {
  const midpoint = Math.ceil(items.length / 2);
  return {
    left: items.slice(0, midpoint),
    right: items.slice(midpoint),
  };
}

/**
 * Keeps unmatched items first and sends correctly matched items to the end of the list,
 * preserving each group's relative order.
 */
export function sortUnmatchedFirst<T>(
  items: T[],
  matchedIds: ReadonlySet<string>,
  getId: (item: T) => string
): T[] {
  const unmatched: T[] = [];
  const matched: T[] = [];
  for (const item of items) {
    if (matchedIds.has(getId(item))) {
      matched.push(item);
    } else {
      unmatched.push(item);
    }
  }
  return [...unmatched, ...matched];
}

export interface FourSidedDistribution<T> {
  left: T[];
  right: T[];
  top: T[];
  bottom: T[];
}

const SIDE_ASIDE_CHROME_PX = 36;
const MIN_COMFORTABLE_CHIP_SLOT_PX = 20;
const MIN_NO_SCROLL_CHIP_PX = 17;
const SINGLE_LINE_CHIP_SLOT_PX = 28;
const TWO_LINE_CHIP_SLOT_PX = 42;
const THREE_LINE_CHIP_SLOT_PX = 56;
const TWO_LINE_CHAR_THRESHOLD = 16;
const THREE_LINE_CHAR_THRESHOLD = 34;

/**
 * Estimates the vertical pixel slot height (button + gap) of a compact sidebar chip
 * inside a flanking column.
 */
export function estimateChipSlotHeight(label: string): number {
  const trimmed = label.trim();
  if (trimmed.length > THREE_LINE_CHAR_THRESHOLD) {
    return THREE_LINE_CHIP_SLOT_PX;
  }
  return trimmed.length > TWO_LINE_CHAR_THRESHOLD
    ? TWO_LINE_CHIP_SLOT_PX
    : SINGLE_LINE_CHIP_SLOT_PX;
}

/**
 * Orders unmatched items first (matched items settle at the bottom) and splits all items
 * evenly 50/50 between the Left and Right rails flanking the map, guaranteeing zero pins
 * hang below or float above the map.
 */
export function splitBalancedSideRails<T>(
  items: T[],
  matchedIds: ReadonlySet<string>,
  getId: (item: T) => string
): { left: T[]; right: T[] } {
  const ordered = sortUnmatchedFirst(items, matchedIds, getId);
  return splitItemsLeftRight(ordered);
}

/**
 * Computes the maximum number of chips per side (Left / Right) that fit within the
 * rendered height of the map without overflowing past the map's vertical bounds.
 * Accounts for automatic single-line compression on dense maps so standard modules
 * keep 100% of pins on the Left & Right rails.
 */
export function computeMaxPerSideForMapHeight<T>(
  mapHeightPx: number,
  items: T[],
  matchedIds: ReadonlySet<string>,
  getId: (item: T) => string,
  _getLabel: (item: T) => string
): number {
  if (items.length === 0) return 12;
  const effectiveMapHeight =
    Number.isFinite(mapHeightPx) && mapHeightPx > 120 ? mapHeightPx : 560;
  const availableHeight = Math.max(120, effectiveMapHeight - SIDE_ASIDE_CHROME_PX);

  const ordered = sortUnmatchedFirst(items, matchedIds, getId);
  const fullHalf = Math.ceil(ordered.length / 2);
  const maxSingleLinePerSide = Math.max(
    1,
    Math.floor(availableHeight / MIN_COMFORTABLE_CHIP_SLOT_PX)
  );

  if (fullHalf <= maxSingleLinePerSide) {
    return fullHalf;
  }

  return maxSingleLinePerSide;
}

/**
 * Places unmatched items first (matched at the end) and distributes chips around the map:
 * - Up to `maxPerSide` items flank the Left and Right edges so side rails fit within the map height.
 * - Any overflow items beyond `maxPerSide * 2` are distributed cleanly into Top (above map) and Bottom (below map) strips,
 *   with matched items naturally migrating to the very end (bottom strip or bottom of the right column).
 */
export function distributeChoicesAroundMap<T>(
  items: T[],
  matchedIds: ReadonlySet<string>,
  getId: (item: T) => string,
  maxPerSide = 9
): FourSidedDistribution<T> {
  const ordered = sortUnmatchedFirst(items, matchedIds, getId);
  const sideCap = Math.max(1, maxPerSide);

  if (ordered.length <= sideCap * 2) {
    const leftCount = Math.ceil(ordered.length / 2);
    return {
      left: ordered.slice(0, leftCount),
      right: ordered.slice(leftCount),
      top: [],
      bottom: [],
    };
  }

  const left = ordered.slice(0, sideCap);
  const right = ordered.slice(sideCap, sideCap * 2);
  const overflow = ordered.slice(sideCap * 2);
  const unmatchedOverflowCount = overflow.filter(
    (item) => !matchedIds.has(getId(item))
  ).length;
  // Never place matched items in the top strip above the map; send them to the bottom end.
  const topCount = Math.min(Math.ceil(overflow.length / 2), unmatchedOverflowCount);

  return {
    left,
    right,
    top: overflow.slice(0, topCount),
    bottom: overflow.slice(topCount),
  };
}

export interface SideRailMetrics {
  /** Compact mode when per-chip height is tight (<32px) */
  dense: boolean;
  /** Ultra-compact single-line mode for very dense rails (<25px per chip) */
  ultraCompact: boolean;
  /** Lock labels to single-line truncation with full-name tooltip so wrapping never pushes the rail past the map bottom */
  singleLine: boolean;
  /** Only enable internal rail scrolling for very large custom maps that exceed physical height */
  needsScroll: boolean;
  /** Vertical gap in pixels between chips */
  gapPx: number;
  /** Exact height ceiling per chip so rails align strictly from map top corner to bottom corner */
  maxChipHeightPx: number;
}

/**
 * Computes balanced vertical sizing metrics for a side choice column so the left and right
 * rails span strictly from the map's top corner to its bottom corner with zero overhang
 * and zero wasted vertical whitespace.
 */
export function computeBalancedSideRailMetrics(
  itemCount: number,
  mapHeightPx: number
): SideRailMetrics {
  const safeCount = Math.max(1, itemCount);
  const effectiveHeight =
    Number.isFinite(mapHeightPx) && mapHeightPx > 120 ? mapHeightPx : 560;
  const available = Math.max(120, effectiveHeight - SIDE_ASIDE_CHROME_PX);
  const rawSlotPx = available / safeCount;

  const gapPx =
    rawSlotPx < 25 ? 2 : rawSlotPx < 35 ? 3 : rawSlotPx < 48 ? 4 : 6;
  const totalGaps = gapPx * Math.max(0, safeCount - 1);
  const exactChipHeight = (available - totalGaps) / safeCount;

  const needsScroll = exactChipHeight < MIN_NO_SCROLL_CHIP_PX;
  const ultraCompact = exactChipHeight < 25;
  const dense = exactChipHeight < 32;
  const singleLine = exactChipHeight < 38;

  const maxChipHeightPx = needsScroll
    ? 24
    : safeCount <= 10
      ? Math.max(36, Math.min(92, Math.floor(exactChipHeight)))
      : Math.max(MIN_NO_SCROLL_CHIP_PX, Math.floor(exactChipHeight));

  return {
    dense,
    ultraCompact,
    singleLine,
    needsScroll,
    gapPx,
    maxChipHeightPx,
  };
}

/**
 * Builds a clean cartographic cubic Bézier arm starting out of the chip's
 * map-facing pin handle (left/right/top/bottom) before smoothly leading into the target pin on the map.
 */
export function computeCalloutCurvePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  side: CalloutSide
): string {
  if (side === 'top' || side === 'bottom') {
    const dy = Math.abs(y2 - y1);
    const exitOffset = Math.max(20, Math.min(84, dy * 0.38));
    const dir = side === 'top' ? 1 : -1;
    const cx1 = x1;
    const cy1 = y1 + dir * exitOffset;
    const cx2 = x2;
    const cy2 = y2 - dir * Math.min(32, dy * 0.18);
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  const dx = Math.abs(x2 - x1);
  const exitOffset = Math.max(24, Math.min(96, dx * 0.38));
  const dir = side === 'left' ? 1 : -1;
  const cx1 = x1 + dir * exitOffset;
  const cy1 = y1;
  const cx2 = x2 - dir * Math.min(36, dx * 0.18);
  const cy2 = y2;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export interface NearPinLabelTarget {
  id: string;
  pinX: number;
  pinY: number;
  width: number;
  height: number;
}

export interface StageBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface PlacedPinLabel {
  id: string;
  pinX: number;
  pinY: number;
  boxX: number;
  boxY: number;
  anchorX: number;
  anchorY: number;
  width: number;
  height: number;
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  gap = 4
): boolean {
  return !(
    ax + aw + gap <= bx ||
    bx + bw + gap <= ax ||
    ay + ah + gap <= by ||
    by + bh + gap <= ay
  );
}

/**
 * Repositions matched label boxes directly next to their map pin while keeping
 * them inside map bounds and preventing overlaps with pins and other matched boxes.
 */
export function computeNearPinLabelPositions(
  targets: NearPinLabelTarget[],
  bounds: StageBounds,
  allPins: { id: string; x: number; y: number }[] = []
): PlacedPinLabel[] {
  const pad = 8;
  const minX = bounds.left + pad;
  const minY = bounds.top + pad;
  const maxX = Math.max(minX, bounds.right - pad);
  const maxY = Math.max(minY, bounds.bottom - pad);

  const placed: PlacedPinLabel[] = [];
  const pinObstacleSize = 24;

  for (const target of targets) {
    const w = Math.min(target.width, Math.max(60, maxX - minX));
    const h = target.height;

    // Candidate offsets radiating close around the pin: right/left/above/below + diagonals
    const gaps = [18, 30, 46, 66];
    const candidates: { x: number; y: number; distPenalty: number }[] = [];

    for (let ringIdx = 0; ringIdx < gaps.length; ringIdx++) {
      const g = gaps[ringIdx];
      const ringCandidates: [number, number][] = [
        [target.pinX + g, target.pinY - h / 2], // right
        [target.pinX - g - w, target.pinY - h / 2], // left
        [target.pinX - w / 2, target.pinY - g - h], // above
        [target.pinX - w / 2, target.pinY + g], // below
        [target.pinX + g, target.pinY - g - h * 0.7], // top-right
        [target.pinX - g - w, target.pinY - g - h * 0.7], // top-left
        [target.pinX + g, target.pinY + g * 0.65], // bottom-right
        [target.pinX - g - w, target.pinY + g * 0.65], // bottom-left
      ];
      for (const [rawX, rawY] of ringCandidates) {
        const clampedX = Math.max(minX, Math.min(maxX - w, rawX));
        const clampedY = Math.max(minY, Math.min(maxY - h, rawY));
        const clampShift = Math.hypot(clampedX - rawX, clampedY - rawY);
        const centerDist = Math.hypot(
          clampedX + w / 2 - target.pinX,
          clampedY + h / 2 - target.pinY
        );
        candidates.push({
          x: clampedX,
          y: clampedY,
          distPenalty: centerDist + clampShift * 2.5 + ringIdx * 12,
        });
      }
    }

    let best = candidates[0];
    let bestScore = Number.POSITIVE_INFINITY;

    for (const cand of candidates) {
      let penalty = cand.distPenalty;

      // Avoid covering own pin
      if (
        rectsOverlap(
          cand.x,
          cand.y,
          w,
          h,
          target.pinX - pinObstacleSize / 2,
          target.pinY - pinObstacleSize / 2,
          pinObstacleSize,
          pinObstacleSize,
          3
        )
      ) {
        penalty += 900;
      }

      // Avoid covering other pins
      for (const pin of allPins) {
        if (pin.id === target.id) continue;
        if (
          rectsOverlap(
            cand.x,
            cand.y,
            w,
            h,
            pin.x - pinObstacleSize / 2,
            pin.y - pinObstacleSize / 2,
            pinObstacleSize,
            pinObstacleSize,
            2
          )
        ) {
          penalty += 320;
        }
      }

      // Avoid overlapping previously placed matched label boxes
      for (const prev of placed) {
        if (rectsOverlap(cand.x, cand.y, w, h, prev.boxX, prev.boxY, prev.width, prev.height, 4)) {
          penalty += 1200;
        }
      }

      if (penalty < bestScore) {
        bestScore = penalty;
        best = cand;
      }
    }

    const anchorX = Math.max(best.x, Math.min(best.x + w, target.pinX));
    const anchorY = Math.max(best.y, Math.min(best.y + h, target.pinY));

    placed.push({
      id: target.id,
      pinX: target.pinX,
      pinY: target.pinY,
      boxX: Math.round(best.x),
      boxY: Math.round(best.y),
      anchorX: Math.round(anchorX),
      anchorY: Math.round(anchorY),
      width: w,
      height: h,
    });
  }

  return placed;
}

