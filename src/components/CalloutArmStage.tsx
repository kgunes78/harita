import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import type {
  CalloutColorToken,
  CalloutSide,
  NearPinLabelTarget,
  PlacedPinLabel,
  StageBounds,
} from '../utils/calloutPalette';
import {
  computeCalloutCurvePath,
  computeNearPinLabelPositions,
} from '../utils/calloutPalette';
import { useMobileLandscapeContext } from '../hooks/useMobileLandscape';
import {
  clientPointToStageLocal,
  computeOverlayButtonSlots,
  domRectToStageLocal,
  type OverlayObstacleRect,
  type OverlaySlotBox,
} from '../utils/mobileLandscapeLayout';

export type { CalloutSide };

export interface MobileOverlayQueryItem {
  id: string;
  label: string;
  pinNumber?: number;
  isMatched: boolean;
  isSelected: boolean;
}

interface ActiveArmDrag {
  itemId: string;
  side: CalloutSide;
  startX: number;
  startY: number;
  currX: number;
  currY: number;
  startClientX: number;
  startClientY: number;
  hasMoved: boolean;
  hoveredTargetId: string | null;
}

interface PlacedLabelRender extends PlacedPinLabel {
  label: string;
  pinNumber?: number;
  color: CalloutColorToken;
}

export interface CalloutStageControls {
  startArmDrag: (
    itemId: string,
    side: CalloutSide,
    e: ReactPointerEvent<HTMLElement>
  ) => void;
  draggingItemId: string | null;
  dragHoveredTargetId: string | null;
}

interface CalloutArmStageProps {
  enabled: boolean;
  matchedIds: Set<string>;
  colorById: Record<string, CalloutColorToken>;
  labelById?: Record<string, string>;
  pinNumberById?: Record<string, number>;
  hoveredItemId?: string | null;
  selectedItemId?: string | null;
  layoutVersion?: string | number;
  mobileOverlayItems?: MobileOverlayQueryItem[];
  showMatchedLabels?: boolean;
  onArmDrop: (itemId: string, targetId: string) => void;
  onChipClick: (itemId: string) => void;
  onDragHoverTargetChange?: (targetId: string | null) => void;
  onMatchedLabelHover?: (itemId: string | null) => void;
  children: (controls: CalloutStageControls) => ReactNode;
}

const SNAP_RADIUS_PX = 38;
const DRAG_THRESHOLD_PX = 6;

const DEFAULT_TOKEN: CalloutColorToken = {
  id: 'default',
  bg: '#DCFCE7',
  border: '#86EFAC',
  stroke: '#3CB37A',
  softBg: '#F0FDF4',
  text: '#14532D',
};

function estimateLabelBoxWidth(label: string, hasPinNumber: boolean): number {
  const charCount = Math.min(24, label.length);
  const base = Math.round(charCount * 6.4) + (hasPinNumber ? 48 : 34);
  return Math.max(84, Math.min(182, base));
}

export function CalloutArmStage({
  enabled,
  matchedIds,
  colorById,
  labelById,
  pinNumberById,
  hoveredItemId = null,
  selectedItemId = null,
  layoutVersion = 0,
  mobileOverlayItems,
  showMatchedLabels = false,
  onArmDrop,
  onChipClick,
  onDragHoverTargetChange,
  onMatchedLabelHover,
  children,
}: CalloutArmStageProps) {
  const { isMobileLandscape, isAutoRotatedLandscape } =
    useMobileLandscapeContext();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveArmDrag | null>(null);
  const activeDragRef = useRef<ActiveArmDrag | null>(null);
  const [placedLabels, setPlacedLabels] = useState<PlacedLabelRender[]>([]);
  const [overlaySlots, setOverlaySlots] = useState<OverlaySlotBox[]>([]);
  const [mapBoundsState, setMapBoundsState] = useState<StageBounds | null>(null);
  const [overlayPage, setOverlayPage] = useState(0);
  const [overlayHidden, setOverlayHidden] = useState(false);

  const onArmDropRef = useRef(onArmDrop);
  const onChipClickRef = useRef(onChipClick);
  const onDragHoverRef = useRef(onDragHoverTargetChange);
  onArmDropRef.current = onArmDrop;
  onChipClickRef.current = onChipClick;
  onDragHoverRef.current = onDragHoverTargetChange;

  const isRotatedRef = useRef(isAutoRotatedLandscape);
  isRotatedRef.current = isAutoRotatedLandscape;

  const unmatchedOverlayItems = useMemo(
    () => (mobileOverlayItems ?? []).filter((item) => !item.isMatched),
    [mobileOverlayItems]
  );

  const showMobileOverlay =
    enabled && isMobileLandscape && Boolean(mobileOverlayItems);

  const findNearestTarget = useCallback(
    (
      clientX: number,
      clientY: number
    ): { id: string; cx: number; cy: number } | null => {
      const stage = stageRef.current;
      if (!stage) return null;
      const stageRect = stage.getBoundingClientRect();
      const rotated = isRotatedRef.current;
      const pointerLocal = clientPointToStageLocal(
        clientX,
        clientY,
        stageRect,
        rotated
      );

      // 1. Check all numbered pin targets within generous snap radius in stage-local space
      const pinEls = stage.querySelectorAll<HTMLElement | SVGElement>(
        '[data-callout-target]'
      );
      let best: { id: string; cx: number; cy: number; dist: number } | null = null;
      pinEls.forEach((el) => {
        const id = el.getAttribute('data-callout-target');
        if (!id) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        const local = domRectToStageLocal(rect, stageRect, rotated);
        const dist = Math.hypot(
          pointerLocal.x - local.cx,
          pointerLocal.y - local.cy
        );
        if (dist <= SNAP_RADIUS_PX && (!best || dist < best.dist)) {
          best = {
            id,
            cx: local.cx,
            cy: local.cy,
            dist,
          };
        }
      });

      if (best) {
        const hit = best as { id: string; cx: number; cy: number; dist: number };
        return { id: hit.id, cx: hit.cx, cy: hit.cy };
      }

      // 2. Fallback: check if cursor is directly over a river line / feature polygon
      const elementsUnder = document.elementsFromPoint(clientX, clientY);
      for (const el of elementsUnder) {
        const lineTarget = (el as Element).closest?.('[data-callout-line-target]');
        if (lineTarget) {
          const targetId = lineTarget.getAttribute('data-callout-line-target');
          if (targetId) {
            const pin = stage.querySelector<HTMLElement | SVGElement>(
              `[data-callout-target="${CSS.escape(targetId)}"]`
            );
            if (pin) {
              const local = domRectToStageLocal(
                pin.getBoundingClientRect(),
                stageRect,
                rotated
              );
              return {
                id: targetId,
                cx: local.cx,
                cy: local.cy,
              };
            }
            return {
              id: targetId,
              cx: pointerLocal.x,
              cy: pointerLocal.y,
            };
          }
        }
      }

      return null;
    },
    []
  );

  const recomputeStageOverlays = useCallback(() => {
    const stage = stageRef.current;
    if (!enabled || !stage) {
      setPlacedLabels([]);
      setOverlaySlots([]);
      setMapBoundsState(null);
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    if (stageRect.width === 0 || stageRect.height === 0) return;
    const rotated = isRotatedRef.current;

    const mapBoundsEl = stage.querySelector<HTMLElement>(
      '[data-callout-map-bounds="true"]'
    );
    const localBoundsRect = mapBoundsEl
      ? domRectToStageLocal(mapBoundsEl.getBoundingClientRect(), stageRect, rotated)
      : domRectToStageLocal(stageRect, stageRect, rotated);

    const bounds: StageBounds = {
      left: localBoundsRect.left,
      top: localBoundsRect.top,
      right: localBoundsRect.right,
      bottom: localBoundsRect.bottom,
    };
    setMapBoundsState(bounds);

    // Collect all currently visible pins on the map in stage-local coordinates
    const allPins: { id: string; x: number; y: number }[] = [];
    const pinCoordsById = new Map<string, { x: number; y: number }>();
    stage
      .querySelectorAll<HTMLElement | SVGElement>('[data-callout-target]')
      .forEach((el) => {
        const id = el.getAttribute('data-callout-target');
        if (!id) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        const local = domRectToStageLocal(r, stageRect, rotated);
        if (
          local.cx < bounds.left - 8 ||
          local.cx > bounds.right + 8 ||
          local.cy < bounds.top - 8 ||
          local.cy > bounds.bottom + 8
        ) {
          return;
        }
        allPins.push({ id, x: local.cx, y: local.cy });
        pinCoordsById.set(id, { x: local.cx, y: local.cy });
      });

    // 1. Compute matched near-pin label boxes only when explicitly enabled
    if (!showMatchedLabels || matchedIds.size === 0) {
      setPlacedLabels([]);
    } else {
      const targets: NearPinLabelTarget[] = [];
      matchedIds.forEach((id) => {
        const coords = pinCoordsById.get(id);
        if (!coords) return;
        const labelText = labelById?.[id] ?? id;
        const hasPinNum = pinNumberById?.[id] !== undefined;
        targets.push({
          id,
          pinX: coords.x,
          pinY: coords.y,
          width: isMobileLandscape
            ? Math.min(120, estimateLabelBoxWidth(labelText, hasPinNum) - 10)
            : estimateLabelBoxWidth(labelText, hasPinNum),
          height: isMobileLandscape ? 19 : 21,
        });
      });

      const layout = computeNearPinLabelPositions(targets, bounds, allPins);
      const rendered: PlacedLabelRender[] = layout.map((item) => ({
        ...item,
        label: labelById?.[item.id] ?? item.id,
        pinNumber: pinNumberById?.[item.id],
        color: colorById[item.id] ?? DEFAULT_TOKEN,
      }));
      setPlacedLabels(rendered);
    }

    // 2. Compute neatly aligned pin-free query button slots on top of the map in mobile landscape
    if (showMobileOverlay && unmatchedOverlayItems.length > 0) {
      const reservedRects: OverlayObstacleRect[] = [
        // Top-right corner floating zoom controls inside map canvas
        {
          x: bounds.right - 108,
          y: bounds.top + 4,
          width: 104,
          height: 28,
        },
        // Bottom-right corner floating overlay pager & hide/show controls
        {
          x: bounds.right - 124,
          y: bounds.bottom - 30,
          width: 120,
          height: 28,
        },
      ];

      const slots = computeOverlayButtonSlots(bounds, allPins, {
        reservedRects,
        desiredCount: unmatchedOverlayItems.length,
        pinSafeRadius: 17,
        chipWidth: 108,
      });
      setOverlaySlots(slots);
    } else {
      setOverlaySlots([]);
    }
  }, [
    enabled,
    matchedIds,
    colorById,
    labelById,
    pinNumberById,
    isMobileLandscape,
    showMatchedLabels,
    showMobileOverlay,
    unmatchedOverlayItems.length,
  ]);

  useLayoutEffect(() => {
    recomputeStageOverlays();
    const raf = window.requestAnimationFrame(recomputeStageOverlays);
    const timer = window.setTimeout(recomputeStageOverlays, 120);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [recomputeStageOverlays, layoutVersion, isAutoRotatedLandscape, isMobileLandscape]);

  useEffect(() => {
    if (!enabled) return;
    const stage = stageRef.current;
    if (!stage) return;

    const scheduleUpdate = () => {
      window.requestAnimationFrame(recomputeStageOverlays);
    };

    const ro = new ResizeObserver(scheduleUpdate);
    ro.observe(stage);
    window.addEventListener('resize', scheduleUpdate);
    stage.addEventListener('scroll', scheduleUpdate, true);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', scheduleUpdate);
      stage.removeEventListener('scroll', scheduleUpdate, true);
    };
  }, [enabled, recomputeStageOverlays]);

  // Keep overlay page within valid bounds as items are matched
  const slotsPerPage = Math.max(1, overlaySlots.length);
  const totalOverlayPages = Math.max(
    1,
    Math.ceil(unmatchedOverlayItems.length / slotsPerPage)
  );
  const safeOverlayPage = Math.min(overlayPage, totalOverlayPages - 1);

  useEffect(() => {
    if (overlayPage !== safeOverlayPage) {
      setOverlayPage(safeOverlayPage);
    }
  }, [overlayPage, safeOverlayPage]);

  const visibleOverlayButtons = useMemo(() => {
    if (!showMobileOverlay || overlayHidden || overlaySlots.length === 0) {
      return [];
    }
    const startIdx = safeOverlayPage * overlaySlots.length;
    const slice = unmatchedOverlayItems.slice(
      startIdx,
      startIdx + overlaySlots.length
    );
    return slice.map((item, idx) => ({
      item,
      slot: overlaySlots[idx],
      color: colorById[item.id] ?? DEFAULT_TOKEN,
    }));
  }, [
    showMobileOverlay,
    overlayHidden,
    overlaySlots,
    safeOverlayPage,
    unmatchedOverlayItems,
    colorById,
  ]);

  const startArmDrag = useCallback(
    (
      itemId: string,
      side: CalloutSide,
      e: ReactPointerEvent<HTMLElement>
    ) => {
      if (!enabled || e.button !== 0) return;
      const stage = stageRef.current;
      if (!stage) return;

      const stageRect = stage.getBoundingClientRect();
      const rotated = isRotatedRef.current;
      const sourceEl = stage.querySelector<HTMLElement>(
        `[data-callout-source="${CSS.escape(itemId)}"]`
      );
      const sRect = sourceEl
        ? sourceEl.getBoundingClientRect()
        : e.currentTarget.getBoundingClientRect();

      const localSource = domRectToStageLocal(sRect, stageRect, rotated);
      const localPointer = clientPointToStageLocal(
        e.clientX,
        e.clientY,
        stageRect,
        rotated
      );

      const initial: ActiveArmDrag = {
        itemId,
        side,
        startX: localSource.cx,
        startY: localSource.cy,
        currX: localPointer.x,
        currY: localPointer.y,
        startClientX: e.clientX,
        startClientY: e.clientY,
        hasMoved: false,
        hoveredTargetId: null,
      };
      activeDragRef.current = initial;
      setActiveDrag(initial);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const curr = activeDragRef.current;
        if (!curr || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        const dist = Math.hypot(
          moveEvent.clientX - curr.startClientX,
          moveEvent.clientY - curr.startClientY
        );
        const hasMoved = curr.hasMoved || dist >= DRAG_THRESHOLD_PX;
        const hit = hasMoved
          ? findNearestTarget(moveEvent.clientX, moveEvent.clientY)
          : null;
        const moveLocal = clientPointToStageLocal(
          moveEvent.clientX,
          moveEvent.clientY,
          rect,
          isRotatedRef.current
        );

        const next: ActiveArmDrag = {
          ...curr,
          hasMoved,
          currX: hit ? hit.cx : moveLocal.x,
          currY: hit ? hit.cy : moveLocal.y,
          hoveredTargetId: hit?.id ?? null,
        };
        activeDragRef.current = next;
        setActiveDrag(next);
        onDragHoverRef.current?.(hit?.id ?? null);
      };

      const handlePointerUp = (upEvent: PointerEvent) => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);

        const finished = activeDragRef.current;
        activeDragRef.current = null;
        setActiveDrag(null);
        onDragHoverRef.current?.(null);

        if (!finished) return;
        if (!finished.hasMoved) {
          onChipClickRef.current(finished.itemId);
          return;
        }
        const hit = findNearestTarget(upEvent.clientX, upEvent.clientY);
        if (hit) {
          onArmDropRef.current(finished.itemId, hit.id);
        }
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    },
    [enabled, findNearestTarget]
  );

  const activeColor = activeDrag
    ? colorById[activeDrag.itemId]?.stroke ?? '#2563EB'
    : '#2563EB';

  const highlightedId = hoveredItemId || selectedItemId || null;

  return (
    <div ref={stageRef} className="relative">
      {children({
        startArmDrag,
        draggingItemId: activeDrag?.hasMoved ? activeDrag.itemId : null,
        dragHoveredTargetId: activeDrag?.hasMoved
          ? activeDrag.hoveredTargetId
          : null,
      })}

      {/* Mobile Landscape Pin-Free Map Overlay Query Buttons */}
      {showMobileOverlay && unmatchedOverlayItems.length > 0 && mapBoundsState && (
        <div
          data-testid="mobile-landscape-query-overlay"
          className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        >
          {visibleOverlayButtons.map(({ item, slot, color }) => {
            const isDragging =
              Boolean(activeDrag?.hasMoved) && activeDrag?.itemId === item.id;
            return (
              <button
                key={`overlay-${item.id}`}
                type="button"
                data-mobile-overlay-chip={item.id}
                data-callout-source={item.id}
                data-callout-side={slot.side}
                aria-pressed={item.isSelected}
                onPointerDown={(e) => {
                  e.preventDefault();
                  startArmDrag(item.id, slot.side, e);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onChipClick(item.id);
                  }
                }}
                style={{
                  left: `${slot.x}px`,
                  top: `${slot.y}px`,
                  width: `${slot.width}px`,
                  height: `${slot.height}px`,
                  backgroundColor: color.bg,
                  borderColor:
                    item.isSelected || isDragging ? color.stroke : color.border,
                  color: color.text,
                  touchAction: 'none',
                }}
                className={`pointer-events-auto absolute flex items-center gap-1 rounded-md border-[1.5px] px-1.5 text-[10px] font-bold shadow-xs backdrop-blur-[2px] transition-transform duration-150 select-none cursor-pointer ${
                  item.isSelected || isDragging
                    ? 'z-30 scale-[1.06] shadow-md ring-2 ring-sky-600/60'
                    : 'z-20 opacity-[0.94] hover:opacity-100 hover:scale-[1.02]'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: color.stroke }}
                  className="h-2 w-2 shrink-0 rounded-full"
                />
                <span className="truncate leading-none">{item.label}</span>
              </button>
            );
          })}

          {/* Compact Corner Pager & Visibility Controls inside Reserved Bottom-Right Corner */}
          <div
            data-testid="mobile-overlay-controls"
            style={{
              left: `${Math.max(
                mapBoundsState.left + 6,
                mapBoundsState.right - 122
              )}px`,
              top: `${Math.max(
                mapBoundsState.top + 6,
                mapBoundsState.bottom - 28
              )}px`,
            }}
            className="pointer-events-auto absolute z-30 flex items-center gap-1 rounded-md border border-slate-300/90 bg-white/92 px-1.5 py-0.5 text-[10px] font-bold text-slate-800 shadow-sm backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/92 dark:text-slate-100"
          >
            {totalOverlayPages > 1 && !overlayHidden && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setOverlayPage((p) => (p - 1 + totalOverlayPages) % totalOverlayPages)
                  }
                  aria-label="Önceki sorgu grubu"
                  className="inline-flex h-5 w-5 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono tabular-nums px-0.5">
                  {safeOverlayPage + 1}/{totalOverlayPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setOverlayPage((p) => (p + 1) % totalOverlayPages)
                  }
                  aria-label="Sonraki sorgu grubu"
                  className="inline-flex h-5 w-5 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-slate-200 dark:bg-slate-700"
                />
              </>
            )}
            <button
              type="button"
              onClick={() => setOverlayHidden((h) => !h)}
              aria-pressed={overlayHidden}
              aria-label={
                overlayHidden
                  ? 'Sorgu butonlarını göster'
                  : 'Sorgu butonlarını gizle'
              }
              title={
                overlayHidden
                  ? 'Sorgu butonlarını göster'
                  : 'Sorgu butonlarını gizle'
              }
              className="inline-flex h-5 items-center gap-1 rounded px-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {overlayHidden ? (
                <>
                  <Eye className="h-3 w-3" />
                  <span>Göster</span>
                </>
              ) : (
                <EyeOff className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Short Near-Pin Leader Lines + Live Elastic Dragging Arm SVG Overlay */}
      {enabled &&
        ((showMatchedLabels && placedLabels.length > 0) ||
          (activeDrag && activeDrag.hasMoved)) && (
        <svg
          aria-hidden="true"
          data-testid="callout-arms-overlay"
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
        >
          {/* Short crisp semi-transparent leader connectors linking each matched label box to its pin */}
          {showMatchedLabels && placedLabels.map((item) => {
            const isEmphasized = highlightedId === item.id;
            const isDimmed = Boolean(highlightedId && highlightedId !== item.id);
            return (
              <g
                key={`leader-${item.id}`}
                data-callout-arm-id={item.id}
                style={{
                  opacity: isEmphasized ? 0.95 : isDimmed ? 0.16 : 0.38,
                  transition: 'opacity 150ms ease',
                }}
              >
                <line
                  x1={item.anchorX}
                  y1={item.anchorY}
                  x2={item.pinX}
                  y2={item.pinY}
                  stroke="#FFFFFF"
                  strokeWidth={isEmphasized ? 4.5 : 3.2}
                  strokeLinecap="round"
                  strokeOpacity={0.85}
                />
                <line
                  x1={item.anchorX}
                  y1={item.anchorY}
                  x2={item.pinX}
                  y2={item.pinY}
                  stroke={item.color.stroke}
                  strokeWidth={isEmphasized ? 2.6 : 1.7}
                  strokeLinecap="round"
                />
                <circle
                  cx={item.pinX}
                  cy={item.pinY}
                  r={isEmphasized ? 4.2 : 3}
                  fill={item.color.stroke}
                  stroke="#FFFFFF"
                  strokeWidth={1.3}
                />
              </g>
            );
          })}

          {/* Live Elastic Dragging Arm */}
          {activeDrag && activeDrag.hasMoved && (
            <g data-testid="callout-active-drag-arm">
              <path
                d={computeCalloutCurvePath(
                  activeDrag.startX,
                  activeDrag.startY,
                  activeDrag.currX,
                  activeDrag.currY,
                  activeDrag.side
                )}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={8.5}
                strokeLinecap="round"
                strokeOpacity={0.95}
              />
              <path
                d={computeCalloutCurvePath(
                  activeDrag.startX,
                  activeDrag.startY,
                  activeDrag.currX,
                  activeDrag.currY,
                  activeDrag.side
                )}
                fill="none"
                stroke={activeColor}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <circle
                cx={activeDrag.startX}
                cy={activeDrag.startY}
                r={5.5}
                fill={activeColor}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <circle
                cx={activeDrag.currX}
                cy={activeDrag.currY}
                r={activeDrag.hoveredTargetId ? 13 : 9}
                fill={activeColor}
                fillOpacity={0.22}
              />
              <circle
                cx={activeDrag.currX}
                cy={activeDrag.currY}
                r={activeDrag.hoveredTargetId ? 7.5 : 6}
                fill={activeColor}
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
            </g>
          )}
        </svg>
      )}

      {/* Repositioned Semi-Transparent Matched Label Boxes Placed Right Next to Each Pin */}
      {enabled && showMatchedLabels && placedLabels.length > 0 && (
        <div
          data-testid="matched-pin-labels-layer"
          className="pointer-events-none absolute inset-0 z-30 overflow-visible"
        >
          {placedLabels.map((item) => {
            const isEmphasized = highlightedId === item.id;
            const isDimmed = Boolean(highlightedId && highlightedId !== item.id);
            return (
              <div
                key={`placed-${item.id}`}
                data-matched-pin-label={item.id}
                onMouseEnter={() => onMatchedLabelHover?.(item.id)}
                onMouseLeave={() => onMatchedLabelHover?.(null)}
                style={{
                  left: `${item.boxX}px`,
                  top: `${item.boxY}px`,
                  maxWidth: `${item.width}px`,
                  backgroundColor: item.color.bg,
                  borderColor: isEmphasized ? item.color.stroke : item.color.border,
                  color: item.color.text,
                  opacity: isEmphasized ? 0.96 : isDimmed ? 0.3 : 0.48,
                }}
                className={`pointer-events-auto absolute inline-flex items-center gap-1 rounded border font-bold shadow-xs transition-all duration-150 ${
                  isMobileLandscape
                    ? 'h-[19px] px-1 text-[9px]'
                    : 'h-[21px] px-1.5 text-[10px]'
                } ${isEmphasized ? 'z-40 scale-105 shadow-md' : 'z-30'}`}
              >
                {item.pinNumber !== undefined && (
                  <span
                    style={{
                      backgroundColor: item.color.stroke,
                    }}
                    className="inline-flex h-3.5 min-w-[14px] shrink-0 items-center justify-center rounded px-0.5 font-mono text-[8.5px] font-bold text-white"
                  >
                    {item.pinNumber}
                  </span>
                )}
                <span className="truncate leading-none">{item.label}</span>
                <Check className="h-2.5 w-2.5 shrink-0 stroke-[3]" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ColoredChoiceChipProps {
  id: string;
  label: string;
  side: CalloutSide;
  color: CalloutColorToken;
  isMatched: boolean;
  isSelected: boolean;
  isDragging: boolean;
  pinNumber?: number;
  disabled?: boolean;
  fillHeight?: boolean;
  maxHeightPx?: number;
  dense?: boolean;
  ultraCompact?: boolean;
  singleLine?: boolean;
  onPointerStart: (
    itemId: string,
    side: CalloutSide,
    e: ReactPointerEvent<HTMLElement>
  ) => void;
  onKeyboardActivate: (itemId: string) => void;
  onHoverChange?: (itemId: string | null) => void;
}

/**
 * Wordwall-inspired colorful choice chip with a map-facing pin handle (●)
 * that pulls out an elastic colored callout arm on pointer drag.
 * Once matched, the label repositions directly beside its map pin and the sidebar
 * chip settles into a soft completed slot.
 */
export function ColoredChoiceChip({
  id,
  label,
  side,
  color,
  isMatched,
  isSelected,
  isDragging,
  pinNumber,
  disabled = false,
  fillHeight = false,
  maxHeightPx,
  dense = false,
  ultraCompact = false,
  singleLine = false,
  onPointerStart,
  onKeyboardActivate,
  onHoverChange,
}: ColoredChoiceChipProps) {
  const isHorizontalStrip = side === 'top' || side === 'bottom';
  const isLeft = side === 'left';
  const isTop = side === 'top';
  const stretchVertical = fillHeight && !isHorizontalStrip;

  const flexDirClass = isHorizontalStrip
    ? isTop
      ? 'flex-col pb-0.5'
      : 'flex-col-reverse pt-0.5'
    : isLeft
      ? 'flex-row pr-0.5'
      : 'flex-row-reverse pl-0.5';

  return (
    <button
      type="button"
      title={label}
      data-callout-chip={id}
      data-chip-matched={isMatched ? 'true' : 'false'}
      disabled={disabled}
      aria-pressed={isSelected}
      onPointerDown={(e) => {
        if (disabled || isMatched) return;
        e.preventDefault();
        onPointerStart(id, side, e);
      }}
      onKeyDown={(e) => {
        if (disabled || isMatched) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onKeyboardActivate(id);
        }
      }}
      onMouseEnter={() => onHoverChange?.(id)}
      onMouseLeave={() => onHoverChange?.(null)}
      style={{
        touchAction: 'none',
        ...(stretchVertical && maxHeightPx
          ? { maxHeight: `${maxHeightPx}px` }
          : undefined),
      }}
      className={`group relative flex items-center select-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
        isHorizontalStrip
          ? 'w-auto max-w-[170px]'
          : stretchVertical
            ? 'w-full flex-1 min-h-0'
            : 'w-full shrink-0'
      } ${flexDirClass} ${
        isMatched
          ? 'cursor-default'
          : isDragging
            ? 'cursor-grabbing'
            : isSelected
              ? 'cursor-pointer'
              : 'cursor-grab'
      }`}
    >
      {/* Compact Soft Pastel choice pill */}
      <span
        style={{
          backgroundColor: isMatched ? color.softBg : color.bg,
          borderColor: isSelected || isDragging ? color.stroke : color.border,
          color: color.text,
          opacity: isMatched ? 0.45 : 1,
        }}
        className={`flex items-center justify-between gap-1 overflow-hidden rounded-md border-[1.5px] text-left font-semibold shadow-xs transition-all duration-150 ${
          ultraCompact
            ? 'text-[10.5px]'
            : dense
              ? 'text-[11px]'
              : 'text-[11px] xl:text-xs'
        } ${
          isHorizontalStrip
            ? 'px-2 py-1'
            : stretchVertical
              ? `flex-1 h-full min-w-0 ${
                  ultraCompact
                    ? 'px-1.5 py-0'
                    : dense
                      ? 'px-2 py-0.5'
                      : 'px-2 py-1'
                }`
              : `flex-1 min-w-0 ${ultraCompact ? 'px-1.5 py-0.5' : 'px-2 py-1'}`
        } ${
          isMatched
            ? 'border-dashed group-hover:opacity-85'
            : isDragging
              ? 'scale-[1.03] shadow-md ring-2 ring-slate-900/15 dark:ring-white/35'
              : isSelected
                ? 'scale-[1.02] shadow-md ring-2 ring-slate-900/20 dark:ring-white/40'
                : 'group-hover:brightness-95 group-hover:shadow-sm group-active:scale-[0.99]'
        }`}
      >
        <span
          className={`${ultraCompact ? 'leading-none' : 'leading-tight'} ${
            isHorizontalStrip
              ? 'truncate max-w-[132px]'
              : singleLine
                ? 'truncate whitespace-nowrap'
                : 'line-clamp-2'
          } ${isMatched ? 'line-through decoration-current/45' : ''}`}
        >
          {label}
        </span>
        {isMatched && (
          <span
            style={{ color: color.text, borderColor: color.border }}
            className={`inline-flex shrink-0 items-center gap-0.5 rounded border bg-white/85 font-mono font-bold ${
              ultraCompact ? 'px-1 py-0 text-[8.5px] leading-tight' : 'px-1 py-0.5 text-[9px]'
            }`}
          >
            {pinNumber !== undefined && <span>#{pinNumber}</span>}
            <Check className="h-2.5 w-2.5 stroke-[3]" />
          </span>
        )}
      </span>

      {/* Compact Map-Facing Connector Stem + Draggable Pin Handle */}
      {!isMatched && (
        <span
          aria-hidden="true"
          className={`flex shrink-0 items-center ${
            isHorizontalStrip
              ? isTop
                ? 'flex-col -mt-0.5'
                : 'flex-col-reverse -mb-0.5'
              : isLeft
                ? 'flex-row -ml-0.5'
                : 'flex-row-reverse -mr-0.5'
          }`}
        >
          <span
            className={isHorizontalStrip ? 'block h-1.5 w-[2px]' : 'block h-[2px] w-1.5'}
            style={{ backgroundColor: color.stroke }}
          />
          <span
            data-callout-source={id}
            data-callout-side={side}
            className={`block shrink-0 rounded-full border-[1.5px] border-white shadow-xs transition-transform ${
              ultraCompact ? 'h-2 w-2' : 'h-2.5 w-2.5'
            } ${
              isDragging || isSelected ? 'scale-125' : 'group-hover:scale-115'
            }`}
            style={{
              backgroundColor: color.stroke,
              boxShadow: `0 0 0 1px ${color.border}`,
            }}
          />
        </span>
      )}
    </button>
  );
}
