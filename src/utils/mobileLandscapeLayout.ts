import type { StageBounds } from './calloutPalette';

export interface ViewportOrientationState {
  isPortraitPhone: boolean;
  isPhysicalLandscapePhone: boolean;
  isAutoRotatedLandscape: boolean;
  isMobileLandscape: boolean;
  stageWidth: number;
  stageHeight: number;
}

export interface LocalPoint {
  x: number;
  y: number;
}

export interface LocalRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

export interface OverlaySlotBox {
  x: number;
  y: number;
  width: number;
  height: number;
  band:
    | 'top-1'
    | 'bottom-1'
    | 'left-1'
    | 'right-1'
    | 'top-2'
    | 'bottom-2'
    | 'left-2'
    | 'right-2';
  side: 'left' | 'right';
}

export interface OverlayObstacleRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface OverlayLayoutOptions {
  chipWidth?: number;
  chipHeight?: number;
  gapX?: number;
  gapY?: number;
  edgePad?: number;
  pinSafeRadius?: number;
  reservedRects?: OverlayObstacleRect[];
  desiredCount?: number;
}

/**
 * Determines whether the current viewport is a mobile phone in portrait
 * (which should automatically rotate 90° into landscape unless the user
 * explicitly opted back into portrait) or a mobile phone already held sideways.
 * Desktop and large tablet viewports remain unaffected.
 */
export function computeViewportOrientation(
  viewportWidth: number,
  viewportHeight: number,
  userPreferPortrait = false
): ViewportOrientationState {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);

  const isPortraitPhone = safeW <= 768 && safeH > safeW && safeH >= 480;
  const isPhysicalLandscapePhone =
    safeW > safeH && safeH <= 560 && safeW <= 1024;
  const isAutoRotatedLandscape = isPortraitPhone && !userPreferPortrait;
  const isMobileLandscape = isAutoRotatedLandscape || isPhysicalLandscapePhone;

  return {
    isPortraitPhone,
    isPhysicalLandscapePhone,
    isAutoRotatedLandscape,
    isMobileLandscape,
    stageWidth: isAutoRotatedLandscape ? safeH : safeW,
    stageHeight: isAutoRotatedLandscape ? safeW : safeH,
  };
}

/**
 * Converts a viewport client point (clientX, clientY) into local coordinates
 * inside a stage element, accounting for CSS `rotate(90deg) translateY(-100%)`
 * when mobile auto-landscape rotation is active.
 */
export function clientPointToStageLocal(
  clientX: number,
  clientY: number,
  stageRect: Pick<DOMRectReadOnly, 'left' | 'top' | 'right' | 'bottom'>,
  isAutoRotated90: boolean
): LocalPoint {
  if (!isAutoRotated90) {
    return {
      x: clientX - stageRect.left,
      y: clientY - stageRect.top,
    };
  }
  // Under `transform: rotate(90deg) translateY(-100%)` with `transform-origin: top left`:
  // Local +X points down (+clientY) and local +Y points left (-clientX).
  // Local (0,0) lies at screen (stageRect.right, stageRect.top).
  return {
    x: clientY - stageRect.top,
    y: stageRect.right - clientX,
  };
}

/**
 * Converts a child DOMRect into stage-local coordinates, accounting for
 * 90° clockwise CSS rotation when auto-rotated mobile landscape is active.
 */
export function domRectToStageLocal(
  childRect: Pick<
    DOMRectReadOnly,
    'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'
  >,
  stageRect: Pick<DOMRectReadOnly, 'left' | 'top' | 'right' | 'bottom'>,
  isAutoRotated90: boolean
): LocalRect {
  if (!isAutoRotated90) {
    const left = childRect.left - stageRect.left;
    const top = childRect.top - stageRect.top;
    const right = childRect.right - stageRect.left;
    const bottom = childRect.bottom - stageRect.top;
    return {
      left,
      top,
      right,
      bottom,
      width: childRect.width,
      height: childRect.height,
      cx: left + childRect.width / 2,
      cy: top + childRect.height / 2,
    };
  }

  const left = childRect.top - stageRect.top;
  const right = childRect.bottom - stageRect.top;
  const top = stageRect.right - childRect.right;
  const bottom = stageRect.right - childRect.left;
  const width = Math.max(0, right - left);
  const height = Math.max(0, bottom - top);

  return {
    left,
    top,
    right,
    bottom,
    width,
    height,
    cx: left + width / 2,
    cy: top + height / 2,
  };
}

export function rectsIntersectWithGap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  gap = 0
): boolean {
  return !(
    ax + aw + gap <= bx ||
    bx + bw + gap <= ax ||
    ay + ah + gap <= by ||
    by + bh + gap <= ay
  );
}

/**
 * Computes neatly aligned, grid-ordered overlay button slots directly on top of
 * the map canvas while guaranteeing ZERO overlap with any visible map pin (plus
 * a generous safety buffer) and zero overlap with reserved corner controls.
 */
export function computeOverlayButtonSlots(
  bounds: StageBounds,
  pins: { id: string; x: number; y: number }[],
  options: OverlayLayoutOptions = {}
): OverlaySlotBox[] {
  const mapW = Math.max(0, bounds.right - bounds.left);
  const mapH = Math.max(0, bounds.bottom - bounds.top);
  if (mapW < 180 || mapH < 120) return [];

  const chipWidth =
    options.chipWidth ?? (mapW >= 720 ? 92 : mapW >= 580 ? 84 : 76);
  const chipHeight = options.chipHeight ?? 22;
  const gapX = options.gapX ?? 5;
  const gapY = options.gapY ?? 4;
  const edgePad = options.edgePad ?? 6;
  const pinSafeRadius = options.pinSafeRadius ?? 18;
  const reservedRects = options.reservedRects ?? [];

  const minX = bounds.left + edgePad;
  const maxX = bounds.right - edgePad;
  const minY = bounds.top + edgePad;
  const maxY = bounds.bottom - edgePad;
  const centerX = bounds.left + mapW / 2;

  const isSlotClear = (
    x: number,
    y: number,
    w: number,
    h: number,
    accepted: OverlaySlotBox[]
  ): boolean => {
    if (x < minX - 0.5 || x + w > maxX + 0.5 || y < minY - 0.5 || y + h > maxY + 0.5) {
      return false;
    }

    for (const pin of pins) {
      if (
        rectsIntersectWithGap(
          x,
          y,
          w,
          h,
          pin.x - pinSafeRadius,
          pin.y - pinSafeRadius,
          pinSafeRadius * 2,
          pinSafeRadius * 2,
          2
        )
      ) {
        return false;
      }
    }

    for (const obs of reservedRects) {
      if (rectsIntersectWithGap(x, y, w, h, obs.x, obs.y, obs.width, obs.height, 4)) {
        return false;
      }
    }

    for (const prev of accepted) {
      if (
        rectsIntersectWithGap(
          x,
          y,
          w,
          h,
          prev.x,
          prev.y,
          prev.width,
          prev.height,
          3
        )
      ) {
        return false;
      }
    }

    return true;
  };

  // Build evenly centered horizontal row candidates
  const buildHorizontalRow = (
    y: number,
    band: OverlaySlotBox['band'],
    insetX = 0
  ): OverlaySlotBox[] => {
    const startX = minX + insetX;
    const endX = maxX - insetX;
    const availW = endX - startX;
    if (availW < chipWidth) return [];
    const count = Math.floor((availW + gapX) / (chipWidth + gapX));
    const totalRowW = count * chipWidth + (count - 1) * gapX;
    const offset = startX + (availW - totalRowW) / 2;
    const slots: OverlaySlotBox[] = [];
    for (let i = 0; i < count; i++) {
      const x = Math.round(offset + i * (chipWidth + gapX));
      slots.push({
        x,
        y: Math.round(y),
        width: chipWidth,
        height: chipHeight,
        band,
        side: x + chipWidth / 2 <= centerX ? 'left' : 'right',
      });
    }
    return slots;
  };

  // Build evenly spaced vertical column candidates between top-1 and bottom-1
  const buildVerticalColumn = (
    x: number,
    band: OverlaySlotBox['band'],
    side: 'left' | 'right'
  ): OverlaySlotBox[] => {
    const startY = minY + chipHeight + gapY;
    const endY = maxY - chipHeight - gapY;
    const availH = endY - startY;
    if (availH < chipHeight) return [];
    const count = Math.floor((availH + gapY) / (chipHeight + gapY));
    const totalColH = count * chipHeight + (count - 1) * gapY;
    const offset = startY + (availH - totalColH) / 2;
    const slots: OverlaySlotBox[] = [];
    for (let i = 0; i < count; i++) {
      const y = Math.round(offset + i * (chipHeight + gapY));
      slots.push({
        x: Math.round(x),
        y,
        width: chipWidth,
        height: chipHeight,
        band,
        side,
      });
    }
    return slots;
  };

  const accepted: OverlaySlotBox[] = [];
  const tryAcceptBand = (candidates: OverlaySlotBox[]): OverlaySlotBox[] => {
    const bandAccepted: OverlaySlotBox[] = [];
    for (const c of candidates) {
      if (isSlotClear(c.x, c.y, c.width, c.height, accepted)) {
        accepted.push(c);
        bandAccepted.push(c);
      }
    }
    return bandAccepted;
  };

  // Priority order: clean outer perimeter first (Top -> Bottom -> Left -> Right),
  // then inner open-water rings (Top 2 -> Bottom 2 -> Left 2 -> Right 2)
  const top1 = tryAcceptBand(buildHorizontalRow(minY, 'top-1'));
  const bottom1 = tryAcceptBand(buildHorizontalRow(maxY - chipHeight, 'bottom-1'));
  const left1 = tryAcceptBand(buildVerticalColumn(minX, 'left-1', 'left'));
  const right1 = tryAcceptBand(
    buildVerticalColumn(maxX - chipWidth, 'right-1', 'right')
  );

  const innerInsetX = chipWidth + gapX;
  const top2 = tryAcceptBand(
    buildHorizontalRow(minY + chipHeight + gapY, 'top-2', innerInsetX)
  );
  const bottom2 = tryAcceptBand(
    buildHorizontalRow(maxY - 2 * chipHeight - gapY, 'bottom-2', innerInsetX)
  );
  const left2 = tryAcceptBand(
    buildVerticalColumn(minX + chipWidth + gapX, 'left-2', 'left')
  );
  const right2 = tryAcceptBand(
    buildVerticalColumn(maxX - 2 * chipWidth - gapX, 'right-2', 'right')
  );

  // If desiredCount fits symmetrically inside just top1 + bottom1, center them nicely
  // along top and bottom margins so the entire center landmass stays maximally open!
  const desired = options.desiredCount;
  if (desired && desired > 0 && desired <= top1.length + bottom1.length) {
    const topTarget = Math.min(top1.length, Math.ceil(desired / 2));
    const bottomTarget = Math.min(bottom1.length, desired - topTarget);
    const extraTop = Math.max(0, desired - topTarget - bottomTarget);
    const finalTopCount = Math.min(top1.length, topTarget + extraTop);
    const finalBottomCount = Math.min(bottom1.length, desired - finalTopCount);

    const pickCentered = (arr: OverlaySlotBox[], n: number): OverlaySlotBox[] => {
      if (n <= 0) return [];
      if (n >= arr.length) return arr;
      const start = Math.floor((arr.length - n) / 2);
      return arr.slice(start, start + n);
    };

    return [
      ...pickCentered(top1, finalTopCount),
      ...pickCentered(bottom1, finalBottomCount),
    ];
  }

  return [
    ...top1,
    ...bottom1,
    ...left1,
    ...right1,
    ...top2,
    ...bottom2,
    ...left2,
    ...right2,
  ];
}
