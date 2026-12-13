import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  GitBranch,
  Hand,
  MapPin,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  EditorTool,
  MapPoint,
  River,
  RiverGeometry,
} from '../types/geography';
import {
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_SRC,
  MAP_IMAGE_WIDTH,
} from '../data/riverMapGeometry';
import { RIVERS, RIVERS_BY_ID } from '../data/rivers';
import {
  branchesToSvgPath,
  clampMapPoint,
  getRiverGeometry,
  insertVertexAt,
  moveVertexAt,
  removeVertexAt,
  simplifyPolyline,
  translateRiverGeometry,
} from '../utils/gameEngine';
import { EDITOR_MAX_ZOOM, stepMapZoom } from '../utils/atlasMapEngine';
import { useMobileLandscapeContext } from '../hooks/useMobileLandscape';

interface TurkeyRiverMapProps {
  allRivers?: River[];
  activeRivers: River[];
  customGeometry: Record<string, RiverGeometry>;
  matchedRiverIds: Set<string>;
  matchedColorById?: Record<string, string>;
  dragHoveredTargetId?: string | null;
  selectedPinRiverId: string | null;
  wrongPinRiverId?: string | null;
  hoveredRiverId?: string | null;
  showFlowAnimation?: boolean;
  compact?: boolean;
  instructionText?: string;
  onPinClick: (riverId: string) => void;
  onPinDrop?: (pinRiverId: string, draggedRiverId: string) => void;
  onPinHover?: (riverId: string | null) => void;
  onLayoutChange?: () => void;
  // Precision Map Editor props
  editorMode?: boolean;
  editorRiverId?: string;
  editorTool?: EditorTool;
  linkPinToRiver?: boolean;
  onEditorToolChange?: (tool: EditorTool) => void;
  onUpdateGeometry?: (
    riverId: string,
    next: RiverGeometry,
    recordHistory?: boolean
  ) => void;
}

const EDITOR_TOOLS: { id: EditorTool; label: string; icon: typeof Pencil }[] = [
  { id: 'draw', label: 'Çiz (Yeni)', icon: Pencil },
  { id: 'branch', label: 'Kol Ekle', icon: GitBranch },
  { id: 'edit-points', label: 'Nokta Düzenle', icon: SlidersHorizontal },
  { id: 'move-pin', label: 'Pin Taşı', icon: MapPin },
  { id: 'pan', label: 'Kaydır', icon: Hand },
];

export function TurkeyRiverMap({
  allRivers = RIVERS,
  activeRivers,
  customGeometry,
  matchedRiverIds,
  matchedColorById,
  dragHoveredTargetId = null,
  selectedPinRiverId,
  wrongPinRiverId = null,
  hoveredRiverId = null,
  showFlowAnimation = false,
  compact = false,
  instructionText,
  onPinClick,
  onPinDrop,
  onPinHover,
  onLayoutChange,
  editorMode = false,
  editorRiverId,
  editorTool = 'draw',
  linkPinToRiver = true,
  onEditorToolChange,
  onUpdateGeometry,
}: TurkeyRiverMapProps) {
  const { isMobileLandscape, isAutoRotatedLandscape, stageHeight } =
    useMobileLandscapeContext();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragOverRiverId, setDragOverRiverId] = useState<string | null>(null);
  const [draftPoints, setDraftPoints] = useState<MapPoint[] | null>(null);
  const [draggingVertex, setDraggingVertex] = useState<{
    branchIndex: number;
    pointIndex: number;
  } | null>(null);
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  const [draggingWholeRiver, setDraggingWholeRiver] = useState<{
    riverId: string;
    startPt: MapPoint;
    baseGeom: RiverGeometry;
    movePin: boolean;
  } | null>(null);
  const [imgError, setImgError] = useState(false);
  const [hoveredHandleKey, setHoveredHandleKey] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const vertexStartGeomRef = useRef<RiverGeometry | null>(null);

  const activeRiverIdSet = useMemo(
    () => new Set(activeRivers.map((r) => r.id)),
    [activeRivers]
  );

  const maxZoom = editorMode ? EDITOR_MAX_ZOOM : 2.5;

  const riversById = useMemo(() => {
    const rec: Record<string, River> = {};
    for (const r of allRivers) rec[r.id] = r;
    return rec;
  }, [allRivers]);

  const editingRiver =
    editorMode && editorRiverId ? riversById[editorRiverId] ?? RIVERS_BY_ID[editorRiverId] ?? null : null;
  const editingGeom =
    editorMode && editorRiverId
      ? getRiverGeometry(editorRiverId, customGeometry)
      : null;

  const clampPanForZoom = (nextPan: { x: number; y: number }, targetZoom: number) => {
    if (targetZoom <= 1) return { x: 0, y: 0 };
    const rect = stageRef.current?.getBoundingClientRect();
    const stageW = rect?.width || 900;
    const stageH = rect?.height || 460;
    const maxPanX = Math.max(140, (stageW * (targetZoom - 1)) / 2 + 48);
    const maxPanY = Math.max(90, (stageH * (targetZoom - 1)) / 2 + 48);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, nextPan.x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, nextPan.y)),
    };
  };

  const applyZoomDirection = (direction: 'in' | 'out') => {
    setZoom((prevZoom) => {
      const nextZoom = stepMapZoom(prevZoom, direction, {
        editorMode,
        maxZoom,
        standardStep: 0.35,
      });
      if (nextZoom === prevZoom) return prevZoom;
      if (nextZoom <= 1) {
        setPan({ x: 0, y: 0 });
      } else if (prevZoom === 1 && editorMode && editingGeom) {
        const rect = stageRef.current?.getBoundingClientRect();
        const stageW = rect?.width || 900;
        const stageH = rect?.height || 460;
        const fx = editingGeom.pinX / MAP_IMAGE_WIDTH;
        const fy = editingGeom.pinY / MAP_IMAGE_HEIGHT;
        setPan(
          clampPanForZoom(
            {
              x: -(fx - 0.5) * stageW * nextZoom,
              y: -(fy - 0.5) * stageH * nextZoom,
            },
            nextZoom
          )
        );
      } else {
        const ratio = nextZoom / prevZoom;
        setPan((prevPan) =>
          clampPanForZoom({ x: prevPan.x * ratio, y: prevPan.y * ratio }, nextZoom)
        );
      }
      return nextZoom;
    });
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !editorMode) return;
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      applyZoomDirection(e.deltaY < 0 ? 'in' : 'out');
    };
    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  });

  const clientToMapPoint = (clientX: number, clientY: number): MapPoint | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (ctm) {
      try {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const local = pt.matrixTransform(ctm.inverse());
        return clampMapPoint({ x: local.x, y: local.y });
      } catch {
        // Fall back to bounding rect math if CTM is non-invertible
      }
    }
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * MAP_IMAGE_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * MAP_IMAGE_HEIGHT;
    return clampMapPoint({ x, y });
  };

  const handleZoomIn = () => {
    applyZoomDirection('in');
  };

  const handleZoomOut = () => {
    applyZoomDirection('out');
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow panning when zoomed in (outside editor) or when 'pan' tool is selected in editor
    const canPan = editorMode ? editorTool === 'pan' : zoom > 1;
    if (canPan) {
      if (!editorMode && (e.target as HTMLElement).closest('button')) return;
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
      return;
    }

    if (!editorMode || !editorRiverId || !editingGeom || !onUpdateGeometry) return;
    if ((e.target as HTMLElement).closest('button[data-editor-control="true"]')) {
      return;
    }

    const pt = clientToMapPoint(e.clientX, e.clientY);
    if (!pt) return;

    if (editorTool === 'draw' || editorTool === 'branch') {
      e.preventDefault();
      setDraftPoints([pt]);
    } else if (editorTool === 'move-pin') {
      e.preventDefault();
      setDraggingPinId(editorRiverId);
      onUpdateGeometry(
        editorRiverId,
        { ...editingGeom, pinX: pt.x, pinY: pt.y },
        true
      );
    }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPanning && panStartRef.current) {
      const rawDx = e.clientX - panStartRef.current.x;
      const rawDy = e.clientY - panStartRef.current.y;
      const dx = isAutoRotatedLandscape ? rawDy : rawDx;
      const dy = isAutoRotatedLandscape ? -rawDx : rawDy;
      setPan(
        clampPanForZoom(
          {
            x: panStartRef.current.panX + dx,
            y: panStartRef.current.panY + dy,
          },
          zoom
        )
      );
      return;
    }

    if (!editorMode || !editorRiverId || !editingGeom || !onUpdateGeometry) return;

    if (draftPoints) {
      const pt = clientToMapPoint(e.clientX, e.clientY);
      if (!pt) return;
      const last = draftPoints[draftPoints.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 6) {
        setDraftPoints((prev) => (prev ? [...prev, pt] : [pt]));
      }
      return;
    }

    if (draggingVertex) {
      const pt = clientToMapPoint(e.clientX, e.clientY);
      if (!pt) return;
      const nextBranches = moveVertexAt(
        editingGeom.branches,
        draggingVertex.branchIndex,
        draggingVertex.pointIndex,
        pt
      );
      onUpdateGeometry(editorRiverId, { ...editingGeom, branches: nextBranches }, false);
      return;
    }

    if (draggingWholeRiver) {
      const pt = clientToMapPoint(e.clientX, e.clientY);
      if (!pt) return;
      const dx = pt.x - draggingWholeRiver.startPt.x;
      const dy = pt.y - draggingWholeRiver.startPt.y;
      const translated = translateRiverGeometry(
        draggingWholeRiver.baseGeom,
        dx,
        dy,
        draggingWholeRiver.movePin
      );
      onUpdateGeometry(draggingWholeRiver.riverId, translated, false);
      return;
    }

    if (draggingPinId) {
      const pt = clientToMapPoint(e.clientX, e.clientY);
      if (!pt) return;
      const targetGeom = getRiverGeometry(draggingPinId, customGeometry);
      onUpdateGeometry(
        draggingPinId,
        { ...targetGeom, pinX: pt.x, pinY: pt.y },
        false
      );
    }
  };

  const handleViewportPointerUp = () => {
    if (isPanning) {
      setIsPanning(false);
      panStartRef.current = null;
    }

    if (draftPoints && editorMode && editorRiverId && editingGeom && onUpdateGeometry) {
      const cleaned = simplifyPolyline(draftPoints, 16);
      if (cleaned.length >= 2) {
        const nextBranches =
          editorTool === 'branch'
            ? [...editingGeom.branches, cleaned]
            : [cleaned];
        onUpdateGeometry(
          editorRiverId,
          { ...editingGeom, branches: nextBranches },
          true
        );
      }
      setDraftPoints(null);
    }

    if (draggingVertex) {
      setDraggingVertex(null);
      vertexStartGeomRef.current = null;
    }

    if (draggingWholeRiver) {
      setDraggingWholeRiver(null);
    }

    if (draggingPinId) {
      setDraggingPinId(null);
    }
  };

  const riverRenderData = useMemo(
    () =>
      allRivers.map((river) => {
        const geom = getRiverGeometry(river.id, customGeometry);
        return {
          river,
          geom,
          pathD: branchesToSvgPath(geom.branches),
          leftPct: (geom.pinX / MAP_IMAGE_WIDTH) * 100,
          topPct: (geom.pinY / MAP_IMAGE_HEIGHT) * 100,
        };
      }),
    [allRivers, customGeometry]
  );

  const cursorClass = editorMode
    ? editorTool === 'pan'
      ? isPanning
        ? 'cursor-grabbing'
        : 'cursor-grab'
      : editorTool === 'draw' || editorTool === 'branch' || editorTool === 'move-pin'
        ? 'cursor-crosshair'
        : 'cursor-default'
    : zoom > 1
      ? isPanning
        ? 'cursor-grabbing'
        : 'cursor-grab'
      : '';

  const editorZoomScale = Math.pow(Math.max(1, zoom), 0.68);
  const vertexRadius = Math.max(1.15, Number((4.0 / editorZoomScale).toFixed(2)));
  const pinCounterScale =
    editorMode && zoom > 1 ? Number((1 / Math.pow(zoom, 0.7)).toFixed(3)) : 1;

  const hideHeaderForMobileLandscape = isMobileLandscape && !editorMode;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
      {/* Map Header Controls (Hidden in non-editor mobile landscape so map gets full vertical space) */}
      {!hideHeaderForMobileLandscape && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
          {editorMode && editingRiver && onEditorToolChange ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-orange-700 dark:text-orange-400 whitespace-nowrap">
                #{editingRiver.pinNumber} {editingRiver.name}
              </span>
              <div
                role="group"
                aria-label="Harita düzenleme araçları"
                className="flex flex-wrap items-center gap-1"
              >
                {EDITOR_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  const active = editorTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onEditorToolChange(tool.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tool.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
              {instructionText ??
                'Haritada bir akarsu çizgisine veya numaralı noktaya tıklayın ya da listeden sürükleyip bırakın'}
            </p>
          )}

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Haritayı uzaklaştır"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span
              data-testid="turkey-zoom-level"
              className="min-w-[46px] text-center font-mono text-xs font-medium text-slate-700 tabular-nums dark:text-slate-300"
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= maxZoom}
              aria-label="Haritayı yakınlaştır"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Harita görünümünü sıfırla"
                className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Interactive Map Stage using Exact Official Map Image + Vector River Trace Lines */}
      <div
        ref={stageRef}
        data-testid="turkey-river-map"
        data-callout-map-bounds="true"
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onPointerLeave={handleViewportPointerUp}
        className={`relative w-full overflow-hidden select-none touch-none bg-[#DCEEFB] dark:bg-slate-950 ${
          hideHeaderForMobileLandscape ? 'flex items-center justify-center' : ''
        } ${cursorClass}`}
        style={
          hideHeaderForMobileLandscape
            ? { height: `${Math.max(220, stageHeight - 92)}px` }
            : { aspectRatio: `${MAP_IMAGE_WIDTH} / ${MAP_IMAGE_HEIGHT}` }
        }
      >
        <div
          className={`relative transition-transform duration-100 ease-out ${
            hideHeaderForMobileLandscape ? 'mx-auto h-full max-w-full' : 'h-full w-full'
          }`}
          style={{
            ...(hideHeaderForMobileLandscape
              ? { aspectRatio: `${MAP_IMAGE_WIDTH} / ${MAP_IMAGE_HEIGHT}` }
              : {}),
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Base Map Image */}
          {!imgError ? (
            <img
              src={MAP_IMAGE_SRC}
              alt="Türkiye Dilsiz Akarsular ve Göller Haritası"
              data-skip-inline-image-edit="true"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImgError(true)}
              className="block h-full w-full object-contain dark:brightness-90 dark:contrast-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-sky-100 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              Türkiye Dilsiz Akarsular Haritası yüklenemedi.
            </div>
          )}

          {/* Interactive Vector River Line Overlay (Exact 2005 x 1062 Coordinate System) */}
          <svg
            ref={svgRef}
            viewBox={`0 0 ${MAP_IMAGE_WIDTH} ${MAP_IMAGE_HEIGHT}`}
            className="absolute inset-0 h-full w-full"
            aria-label="Etkileşimli akarsu çizgi katmanı"
          >
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {riverRenderData.map(({ river, pathD }) => {
                if (!pathD) return null;
                const isActive = activeRiverIdSet.has(river.id);
                const isEditingThis = editorMode && editorRiverId === river.id;
                const isMatched = !editorMode && matchedRiverIds.has(river.id);
                const isSelected = !editorMode && selectedPinRiverId === river.id;
                const isHovered = !editorMode && hoveredRiverId === river.id;
                const isWrong = !editorMode && wrongPinRiverId === river.id;
                const isDragHighlight =
                  !editorMode &&
                  (dragOverRiverId === river.id || dragHoveredTargetId === river.id);
                const matchedHex = matchedColorById?.[river.id] ?? '#059669';

                let stroke = 'rgba(2, 132, 199, 0.28)';
                let strokeWidth = 4.5;
                let strokeOpacity = 1;
                let glowColor: string | null = null;

                if (editorMode) {
                  if (isEditingThis) {
                    stroke = '#EA580C';
                    strokeWidth = Number(
                      ((editorTool === 'edit-points' ? 1.5 : 1.9) / editorZoomScale).toFixed(2)
                    );
                    strokeOpacity = 0.72;
                    glowColor = null;
                  } else {
                    stroke = 'rgba(14, 116, 144, 0.16)';
                    strokeWidth = Number((1.3 / editorZoomScale).toFixed(2));
                  }
                } else if (!isActive) {
                  stroke = 'rgba(148, 163, 184, 0.14)';
                  strokeWidth = 3;
                } else if (isWrong) {
                  stroke = '#E11D48';
                  strokeWidth = 9;
                  glowColor = 'rgba(225, 29, 72, 0.35)';
                } else if (isMatched) {
                  stroke = matchedHex;
                  strokeWidth = isHovered || isSelected ? 7.5 : 6;
                  strokeOpacity = isHovered || isSelected ? 0.92 : 0.4;
                  glowColor = isHovered || isSelected ? `${matchedHex}38` : null;
                } else if (isSelected || isDragHighlight) {
                  stroke = '#0284C7';
                  strokeWidth = 8.5;
                  glowColor = 'rgba(2, 132, 199, 0.34)';
                } else if (isHovered) {
                  stroke = '#0369A1';
                  strokeWidth = 7.5;
                  glowColor = 'rgba(3, 105, 161, 0.25)';
                }

                const interactiveLine = !editorMode && isActive;

                return (
                  <g key={river.id}>
                    {glowColor && (
                      <path
                        d={pathD}
                        stroke={glowColor}
                        strokeWidth={strokeWidth + 9}
                        className="pointer-events-none"
                      />
                    )}
                    <path
                      d={pathD}
                      stroke={stroke}
                      strokeOpacity={strokeOpacity}
                      strokeWidth={strokeWidth}
                      className="pointer-events-none transition-all duration-150"
                    />
                    {!editorMode &&
                      isActive &&
                      (isSelected || isHovered || (showFlowAnimation && isSelected)) && (
                        <path
                          d={pathD}
                          stroke="#E0F2FE"
                          strokeWidth={3.2}
                          strokeDasharray="10 18"
                          className="pointer-events-none animate-river-flow"
                        />
                      )}

                    {/* Wide transparent hit target so users can click/drop in game mode or drag river line in edit-points mode */}
                    {interactiveLine && (
                      <path
                        d={pathD}
                        data-callout-line-target={river.id}
                        stroke="transparent"
                        strokeWidth={26}
                        className="cursor-pointer"
                        style={{ pointerEvents: 'stroke' }}
                        onClick={() => onPinClick(river.id)}
                        onMouseEnter={() => onPinHover?.(river.id)}
                        onMouseLeave={() => onPinHover?.(null)}
                        onDragOver={(e) => {
                          if (!onPinDrop) return;
                          e.preventDefault();
                          setDragOverRiverId(river.id);
                        }}
                        onDragLeave={() => {
                          if (dragOverRiverId === river.id) setDragOverRiverId(null);
                        }}
                        onDrop={(e) => {
                          if (!onPinDrop) return;
                          e.preventDefault();
                          setDragOverRiverId(null);
                          const draggedId = e.dataTransfer.getData('text/plain');
                          if (draggedId) {
                            onPinDrop(river.id, draggedId);
                          }
                        }}
                      />
                    )}

                    {/* Whole-river translation is handled cleanly via dragging the numbered pin so vertex editing never conflicts with dragging the whole line */}
                  </g>
                );
              })}

              {/* Live Freehand Drawing Preview in Editor Mode */}
              {editorMode && draftPoints && draftPoints.length >= 2 && (
                <path
                  d={branchesToSvgPath([draftPoints])}
                  stroke="#EA580C"
                  strokeOpacity={0.8}
                  strokeWidth={Number((1.9 / editorZoomScale).toFixed(2))}
                  strokeDasharray="5 3.5"
                  className="pointer-events-none"
                />
              )}

              {/* Precision Vertex & Midpoint Insert Handles in 'Nokta Düzenle' Tool */}
              {editorMode &&
                editorTool === 'edit-points' &&
                editorRiverId &&
                editingGeom &&
                onUpdateGeometry && (
                  <g>
                    {editingGeom.branches.map((branch, bIdx) => (
                      <g key={`branch-${bIdx}`}>
                        {/* Midpoint insert-and-drag handles */}
                        {branch.slice(0, -1).map((pt, pIdx) => {
                          const next = branch[pIdx + 1];
                          const midX = Math.round((pt.x + next.x) / 2);
                          const midY = Math.round((pt.y + next.y) / 2);
                          if (Math.hypot(next.x - pt.x, next.y - pt.y) < 26) return null;
                          const midKey = `mid-${bIdx}-${pIdx}`;
                          const isMidHovered = hoveredHandleKey === midKey;
                          return (
                            <g
                              key={`mid-${bIdx}-${pIdx}`}
                              className="cursor-default"
                              onMouseEnter={() => setHoveredHandleKey(midKey)}
                              onMouseLeave={() =>
                                setHoveredHandleKey((prev) => (prev === midKey ? null : prev))
                              }
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                const nextBranches = insertVertexAt(
                                  editingGeom.branches,
                                  bIdx,
                                  pIdx,
                                  { x: midX, y: midY }
                                );
                                onUpdateGeometry(
                                  editorRiverId,
                                  { ...editingGeom, branches: nextBranches },
                                  true
                                );
                                // Immediately start dragging the newly created vertex in one fluid motion
                                setDraggingVertex({ branchIndex: bIdx, pointIndex: pIdx + 1 });
                              }}
                            >
                              <circle
                                cx={midX}
                                cy={midY}
                                r={vertexRadius * 1.85}
                                fill="transparent"
                              />
                              <circle
                                data-editor-midpoint={`${bIdx}:${pIdx}`}
                                cx={midX}
                                cy={midY}
                                r={
                                  isMidHovered
                                    ? vertexRadius * 0.85
                                    : vertexRadius * 0.65
                                }
                                fill={
                                  isMidHovered
                                    ? 'rgba(255, 237, 213, 0.92)'
                                    : 'rgba(255, 247, 237, 0.42)'
                                }
                                stroke="#EA580C"
                                strokeWidth={Number(
                                  ((isMidHovered ? 1.3 : 1.0) / editorZoomScale).toFixed(2)
                                )}
                                strokeDasharray="2 2"
                                className="cursor-default"
                              >
                                <title>Basılı tutup çekerek yeni kıvrım noktası ekleyin</title>
                              </circle>
                            </g>
                          );
                        })}

                        {/* Draggable vertex handles (Shift+Click or Right-Click deletes point) */}
                        {branch.map((pt, pIdx) => {
                          const vtxKey = `vtx-${bIdx}-${pIdx}`;
                          const isVtxHovered = hoveredHandleKey === vtxKey;
                          return (
                            <g
                              key={`vtx-${bIdx}-${pIdx}`}
                              className="cursor-default"
                              onMouseEnter={() => setHoveredHandleKey(vtxKey)}
                              onMouseLeave={() =>
                                setHoveredHandleKey((prev) => (prev === vtxKey ? null : prev))
                              }
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                if (e.shiftKey || e.button === 2) {
                                  const nextBranches = removeVertexAt(
                                    editingGeom.branches,
                                    bIdx,
                                    pIdx
                                  );
                                  onUpdateGeometry(
                                    editorRiverId,
                                    { ...editingGeom, branches: nextBranches },
                                    true
                                  );
                                  return;
                                }
                                // Record snapshot in history at drag start
                                vertexStartGeomRef.current = editingGeom;
                                onUpdateGeometry(editorRiverId, editingGeom, true);
                                setDraggingVertex({ branchIndex: bIdx, pointIndex: pIdx });
                              }}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const nextBranches = removeVertexAt(
                                  editingGeom.branches,
                                  bIdx,
                                  pIdx
                                );
                                onUpdateGeometry(
                                  editorRiverId,
                                  { ...editingGeom, branches: nextBranches },
                                  true
                                );
                              }}
                            >
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={vertexRadius * 2.2}
                                fill="transparent"
                              />
                              <circle
                                data-editor-vertex={`${bIdx}:${pIdx}`}
                                cx={pt.x}
                                cy={pt.y}
                                r={isVtxHovered ? vertexRadius * 1.25 : vertexRadius}
                                fill={
                                  isVtxHovered
                                    ? 'rgba(254, 215, 170, 0.92)'
                                    : 'rgba(255, 255, 255, 0.45)'
                                }
                                stroke={isVtxHovered ? '#EA580C' : '#C2410C'}
                                strokeWidth={Number(
                                  ((isVtxHovered ? 1.5 : 1.2) / editorZoomScale).toFixed(2)
                                )}
                                className="cursor-default"
                              >
                                <title>Sürükle: Taşı · Sağ tık / Shift+Tık: Noktayı sil</title>
                              </circle>
                            </g>
                          );
                        })}
                      </g>
                    ))}
                  </g>
                )}
            </g>
          </svg>

          {/* Accessible Numbered Pin Overlay (ZERO river name labels on the map!) */}
          <div className="pointer-events-none absolute inset-0">
            {riverRenderData.map(({ river, leftPct, topPct }) => {
              const isActive = editorMode || activeRiverIdSet.has(river.id);
              if (!isActive) return null;

              const isEditingThis = editorMode && editorRiverId === river.id;
              const isMatched = !editorMode && matchedRiverIds.has(river.id);
              const isSelected = !editorMode && selectedPinRiverId === river.id;
              const isWrong = !editorMode && wrongPinRiverId === river.id;
              const isDragTarget =
                !editorMode &&
                (dragOverRiverId === river.id || dragHoveredTargetId === river.id);
              const matchedHex = matchedColorById?.[river.id];

              const disablePinPointer =
                editorMode &&
                (editorTool === 'draw' ||
                  editorTool === 'branch' ||
                  editorTool === 'pan');

              return (
                <div
                  key={river.id}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform:
                      pinCounterScale < 1
                        ? `translate(-50%, -50%) scale(${pinCounterScale})`
                        : 'translate(-50%, -50%)',
                  }}
                  className={`absolute ${
                    disablePinPointer ? 'pointer-events-none' : 'pointer-events-auto'
                  }`}
                >
                  <button
                    type="button"
                    data-callout-target={river.id}
                    onPointerDown={(e) => {
                      if (!editorMode || !onUpdateGeometry) return;
                      if (editorTool !== 'edit-points' && editorTool !== 'move-pin') return;
                      e.stopPropagation();
                      const startPt = clientToMapPoint(e.clientX, e.clientY);
                      if (!startPt) return;
                      if (editorRiverId !== river.id) {
                        onPinClick(river.id);
                      }
                      const targetGeom = getRiverGeometry(river.id, customGeometry);
                      onUpdateGeometry(river.id, targetGeom, true);
                      if (editorTool === 'edit-points' && linkPinToRiver) {
                        setDraggingWholeRiver({
                          riverId: river.id,
                          startPt,
                          baseGeom: targetGeom,
                          movePin: true,
                        });
                      } else {
                        setDraggingPinId(river.id);
                      }
                    }}
                    onClick={(e) => {
                      if (editorMode && (editorTool === 'move-pin' || editorTool === 'edit-points')) {
                        e.stopPropagation();
                      }
                      onPinClick(river.id);
                    }}
                    onMouseEnter={() => onPinHover?.(river.id)}
                    onMouseLeave={() => onPinHover?.(null)}
                    onDragOver={(e) => {
                      if (!onPinDrop || editorMode) return;
                      e.preventDefault();
                      setDragOverRiverId(river.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverRiverId === river.id) setDragOverRiverId(null);
                    }}
                    onDrop={(e) => {
                      if (!onPinDrop || editorMode) return;
                      e.preventDefault();
                      setDragOverRiverId(null);
                      const draggedId = e.dataTransfer.getData('text/plain');
                      if (draggedId) {
                        onPinDrop(river.id, draggedId);
                      }
                    }}
                    style={
                      isMatched && matchedHex
                        ? { backgroundColor: matchedHex }
                        : undefined
                    }
                    aria-label={
                      editorMode
                        ? `${river.pinNumber} numaralı akarsu: ${river.name}`
                        : isMatched
                          ? `${river.pinNumber} numaralı akarsu noktası (doğru eşleşti)`
                          : `${river.pinNumber} numaralı akarsu noktası`
                    }
                    aria-pressed={isSelected || isEditingThis}
                    className={`flex items-center justify-center rounded-full font-mono font-bold tabular-nums transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer ${
                      compact
                        ? 'h-3.5 w-3.5 text-[8px]'
                        : 'h-4 w-4 sm:h-[18px] sm:w-[18px] text-[8.5px] sm:text-[9px]'
                    } ${
                      isEditingThis
                        ? 'scale-115 border-2 border-white bg-orange-600 text-white shadow-md ring-4 ring-orange-300/80 dark:border-slate-900'
                        : isWrong
                          ? 'animate-gentle-shake border-2 border-white bg-rose-600 text-white shadow-md ring-2 ring-rose-300 dark:border-slate-900'
                          : isMatched
                            ? `border border-white/90 bg-emerald-600 text-white shadow-xs dark:border-slate-900 ${
                                hoveredRiverId === river.id
                                  ? 'opacity-95 scale-110'
                                  : 'opacity-40 hover:opacity-95'
                              }`
                            : isSelected || isDragTarget
                              ? 'scale-115 border-[1.5px] border-white bg-sky-700 text-white shadow-md ring-3 ring-sky-300/80 dark:border-slate-900 dark:bg-sky-500'
                              : editorMode
                                ? 'border border-slate-400 bg-white/85 text-slate-700 hover:bg-orange-50 dark:border-slate-500 dark:bg-slate-900/85 dark:text-slate-200'
                                : 'border-[1.5px] border-sky-800 bg-white/95 text-slate-900 shadow-xs hover:scale-110 hover:bg-sky-50 dark:border-sky-400 dark:bg-slate-900/95 dark:text-slate-100'
                    }`}
                  >
                    {isMatched ? (
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    ) : (
                      <span>{river.pinNumber}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating compact zoom cluster in top-right reserved corner during mobile landscape */}
        {hideHeaderForMobileLandscape && (
          <div className="pointer-events-auto absolute right-1.5 top-1.5 z-30 flex items-center gap-0.5 rounded-md border border-slate-300/90 bg-white/92 p-0.5 shadow-sm backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/92">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Haritayı uzaklaştır"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-700 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[34px] text-center font-mono text-[10px] font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= maxZoom}
              aria-label="Haritayı yakınlaştır"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-700 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Clean Footer Legend (Hidden on small portrait phones & mobile landscape to maximize map + tray visibility) */}
      {!hideHeaderForMobileLandscape && (
        <div className="hidden sm:flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          {editorMode ? (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-5 rounded-full bg-orange-600" />
                  <span>Düzenlenen Akarsu Çizgisi</span>
                </span>
                {editorTool === 'edit-points' && (
                  <span className="text-slate-500 dark:text-slate-400">
                    Noktayı sürükleyip taşıyın · Kesikli daireye tıklayıp nokta ekleyin · Sağ tıkla silin
                  </span>
                )}
              </div>
              <span className="text-slate-500 dark:text-slate-400">
                İnce düzeltme için sağ üstten haritayı %800’e kadar yakınlaştırabilirsiniz (veya Ctrl + tekerlek).
              </span>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-sky-800 bg-white font-mono text-[9px] font-bold text-slate-800 dark:border-sky-400 dark:bg-slate-900 dark:text-slate-100">
                    1
                  </span>
                  <span>Bulunacak Akarsu</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-5 rounded-full bg-sky-600" />
                  <span>Seçili Çizgi</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-5 rounded-full bg-emerald-600" />
                  <span>Doğru Eşleşti</span>
                </span>
              </div>
              <span className="text-slate-500 dark:text-slate-400">
                Doğrudan akarsu çizgisine veya numaralı noktaya tıklayabilirsiniz.
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
