import { useMemo, useRef, useState } from 'react';
import type { DragEvent, PointerEvent as ReactPointerEvent } from 'react';
import { Move, ZoomIn, ZoomOut } from 'lucide-react';
import type {
  AtlasFeatureOverride,
  AtlasMapFeature,
  AtlasMapZone,
  AtlasModuleMapConfig,
} from '../types/geography';
import { MAP_IMAGE_HEIGHT, MAP_IMAGE_WIDTH } from '../data/riverMapGeometry';
import {
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
  getEffectiveAtlasFeature,
  getWorldBaseMapData,
  insertAtlasLineVertex,
  moveAtlasLineVertex,
  projectFeaturePoint,
  projectLineToSvgPath,
  removeAtlasLineVertex,
  scaleAtlasZoneFromHandle,
  translateAtlasFeatureSvgDelta,
  unprojectFeaturePoint,
  type ZoneHandleKind,
} from '../utils/atlasMapEngine';
import { useMobileLandscapeContext } from '../hooks/useMobileLandscape';

const TURKEY_MEB_MAP_SRC = '/src/assets/images/turkiye-dilsiz-akarsular-haritasi.png';

interface InteractiveAtlasMapProps {
  config: AtlasModuleMapConfig;
  activeEntryIds: Set<string>;
  matchedEntryIds: Set<string>;
  matchedColorById?: Record<string, string>;
  dragHoveredTargetId?: string | null;
  selectedPinEntryId: string | null;
  wrongPinEntryId: string | null;
  hoveredEntryId: string | null;
  editorMode: boolean;
  editorSelectedEntryId: string | null;
  editorSelectedZoneIndex?: number;
  linkPinDragToShape?: boolean;
  customEdits: Record<string, AtlasFeatureOverride>;
  instructionText: string;
  onFeatureClick: (entryId: string) => void;
  onSelectEditorZone?: (zoneIndex: number) => void;
  onFeatureDrop?: (entryId: string, draggedEntryId: string) => void;
  onFeatureHover?: (entryId: string | null) => void;
  onUpdateFeatureEdit?: (
    entryId: string,
    nextOverride: AtlasFeatureOverride,
    recordHistory?: boolean
  ) => void;
  onZoomChange?: (zoom: number) => void;
}

type ActiveEditorDrag =
  | {
      kind: 'pin';
      entryId: string;
      startSvg: [number, number];
      baseOverride: AtlasFeatureOverride;
      baseEffective: {
        coords: [number, number];
        zones?: AtlasMapZone[];
        lines?: [number, number][][];
      };
    }
  | {
      kind: 'zone-move';
      entryId: string;
      zoneIndex: number;
      startSvg: [number, number];
      baseOverride: AtlasFeatureOverride;
      baseEffective: {
        coords: [number, number];
        zones?: AtlasMapZone[];
        lines?: [number, number][][];
      };
    }
  | {
      kind: 'zone-handle';
      entryId: string;
      zoneIndex: number;
      handle: ZoneHandleKind;
      baseOverride: AtlasFeatureOverride;
      baseZones: AtlasMapZone[];
    }
  | {
      kind: 'line-vertex';
      entryId: string;
      lineIndex: number;
      pointIndex: number;
      baseOverride: AtlasFeatureOverride;
      baseLines: [number, number][][];
    }
  | {
      kind: 'line-move';
      entryId: string;
      startSvg: [number, number];
      baseOverride: AtlasFeatureOverride;
      baseEffective: {
        coords: [number, number];
        zones?: AtlasMapZone[];
        lines?: [number, number][][];
      };
    };

export function InteractiveAtlasMap({
  config,
  activeEntryIds,
  matchedEntryIds,
  matchedColorById,
  dragHoveredTargetId = null,
  selectedPinEntryId,
  wrongPinEntryId,
  hoveredEntryId,
  editorMode,
  editorSelectedEntryId,
  editorSelectedZoneIndex = 0,
  linkPinDragToShape = true,
  customEdits,
  instructionText,
  onFeatureClick,
  onSelectEditorZone,
  onFeatureDrop,
  onFeatureHover,
  onUpdateFeatureEdit,
  onZoomChange,
}: InteractiveAtlasMapProps) {
  const { isMobileLandscape, stageHeight } = useMobileLandscapeContext();
  const [zoom, setZoom] = useState(1);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveEditorDrag | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const isTurkey = config.kind === 'turkiye';
  const hasCustomImage = Boolean(config.customImageSrc);
  const useImageBase = isTurkey || hasCustomImage;
  const mapImageSrc = config.customImageSrc ?? TURKEY_MEB_MAP_SRC;
  const viewWidth = useImageBase
    ? (config.customImageWidth ?? MAP_IMAGE_WIDTH)
    : WORLD_MAP_WIDTH;
  const viewHeight = useImageBase
    ? (config.customImageHeight ?? MAP_IMAGE_HEIGHT)
    : WORLD_MAP_HEIGHT;
  const bounds = useMemo(
    () => ({ width: viewWidth, height: viewHeight, pixelSpace: useImageBase }),
    [viewWidth, viewHeight, useImageBase]
  );

  const worldBase = useMemo(
    () => (useImageBase ? null : getWorldBaseMapData()),
    [useImageBase]
  );

  const visibleFeatures = useMemo(
    () =>
      editorMode
        ? config.features
        : config.features.filter((f) => activeEntryIds.has(f.entryId)),
    [config.features, activeEntryIds, editorMode]
  );

  const featureByIsoId = useMemo(() => {
    const map = new Map<string, AtlasMapFeature>();
    for (const f of visibleFeatures) {
      if (f.countryIsoId) {
        map.set(f.countryIsoId, f);
      }
    }
    return map;
  }, [visibleFeatures]);

  const getEffective = (feature: AtlasMapFeature) =>
    getEffectiveAtlasFeature(feature, customEdits[feature.entryId]);

  const clientToSvgPoint = (clientX: number, clientY: number): [number, number] | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (ctm) {
      try {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const local = pt.matrixTransform(ctm.inverse());
        return [
          Math.max(18, Math.min(viewWidth - 18, local.x)),
          Math.max(18, Math.min(viewHeight - 18, local.y)),
        ];
      } catch {
        // Fall back to bounding rect math
      }
    }
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = ((clientX - rect.left) / rect.width) * viewWidth;
    const y = ((clientY - rect.top) / rect.height) * viewHeight;
    return [
      Math.max(18, Math.min(viewWidth - 18, x)),
      Math.max(18, Math.min(viewHeight - 18, y)),
    ];
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!editorMode || !activeDrag || !onUpdateFeatureEdit) return;
    const svgPt = clientToSvgPoint(e.clientX, e.clientY);
    if (!svgPt) return;

    if (activeDrag.kind === 'pin') {
      const dx = svgPt[0] - activeDrag.startSvg[0];
      const dy = svgPt[1] - activeDrag.startSvg[1];
      const moved = translateAtlasFeatureSvgDelta(
        activeDrag.baseEffective,
        dx,
        dy,
        config.kind,
        bounds,
        {
          movePin: true,
          moveZones: linkPinDragToShape && Boolean(activeDrag.baseEffective.zones?.length),
          moveLines: linkPinDragToShape && Boolean(activeDrag.baseEffective.lines?.length),
        }
      );
      onUpdateFeatureEdit(
        activeDrag.entryId,
        { ...activeDrag.baseOverride, ...moved },
        false
      );
      return;
    }

    if (activeDrag.kind === 'zone-move') {
      const dx = svgPt[0] - activeDrag.startSvg[0];
      const dy = svgPt[1] - activeDrag.startSvg[1];
      const baseZones = activeDrag.baseEffective.zones ?? [];
      const shiftedZones = baseZones.map((z, idx) => {
        if (idx !== activeDrag.zoneIndex) return z;
        const [cx, cy] = projectFeaturePoint(config.kind, z.center, bounds);
        return {
          ...z,
          center: unprojectFeaturePoint(config.kind, [cx + dx, cy + dy], bounds),
        };
      });
      let nextCoords = activeDrag.baseOverride.coords;
      if (linkPinDragToShape && baseZones.length === 1) {
        const [px, py] = projectFeaturePoint(config.kind, activeDrag.baseEffective.coords, bounds);
        nextCoords = unprojectFeaturePoint(config.kind, [px + dx, py + dy], bounds);
      }
      onUpdateFeatureEdit(
        activeDrag.entryId,
        {
          ...activeDrag.baseOverride,
          ...(nextCoords ? { coords: nextCoords } : {}),
          zones: shiftedZones,
        },
        false
      );
      return;
    }

    if (activeDrag.kind === 'zone-handle') {
      const targetZone = activeDrag.baseZones[activeDrag.zoneIndex];
      if (!targetZone) return;
      const updated = scaleAtlasZoneFromHandle(
        targetZone,
        activeDrag.handle,
        svgPt,
        config.kind,
        bounds
      );
      const nextZones = activeDrag.baseZones.map((z, idx) =>
        idx === activeDrag.zoneIndex ? updated : z
      );
      onUpdateFeatureEdit(
        activeDrag.entryId,
        { ...activeDrag.baseOverride, zones: nextZones },
        false
      );
      return;
    }

    if (activeDrag.kind === 'line-vertex') {
      const nextCoords = unprojectFeaturePoint(config.kind, svgPt, bounds);
      const nextLines = moveAtlasLineVertex(
        activeDrag.baseLines,
        activeDrag.lineIndex,
        activeDrag.pointIndex,
        nextCoords
      );
      onUpdateFeatureEdit(
        activeDrag.entryId,
        { ...activeDrag.baseOverride, lines: nextLines },
        false
      );
      return;
    }

    if (activeDrag.kind === 'line-move') {
      const dx = svgPt[0] - activeDrag.startSvg[0];
      const dy = svgPt[1] - activeDrag.startSvg[1];
      const moved = translateAtlasFeatureSvgDelta(
        activeDrag.baseEffective,
        dx,
        dy,
        config.kind,
        bounds,
        {
          movePin: linkPinDragToShape,
          moveLines: true,
        }
      );
      onUpdateFeatureEdit(
        activeDrag.entryId,
        { ...activeDrag.baseOverride, ...moved },
        false
      );
    }
  };

  const handleSvgPointerUp = () => {
    if (activeDrag) {
      setActiveDrag(null);
    }
  };

  const handleDragOver = (e: DragEvent, entryId: string) => {
    if (!onFeatureDrop || editorMode) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverId !== entryId) setDragOverId(entryId);
  };

  const handleDrop = (e: DragEvent, entryId: string) => {
    if (!onFeatureDrop || editorMode) return;
    e.preventDefault();
    setDragOverId(null);
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId) {
      onFeatureDrop(entryId, draggedId);
    }
  };

  const getVisualState = (feature: AtlasMapFeature) => {
    const isMatched = matchedEntryIds.has(feature.entryId);
    const isSelected = editorMode
      ? editorSelectedEntryId === feature.entryId
      : selectedPinEntryId === feature.entryId;
    const isWrong = wrongPinEntryId === feature.entryId;
    const isHovered =
      hoveredEntryId === feature.entryId ||
      dragOverId === feature.entryId ||
      dragHoveredTargetId === feature.entryId;
    return { isMatched, isSelected, isWrong, isHovered };
  };

  const getStrokeOrFillColor = (
    feature: AtlasMapFeature,
    state: { isMatched: boolean; isSelected: boolean; isWrong: boolean; isHovered: boolean }
  ) => {
    if (state.isWrong) return '#DC2626';
    if (state.isSelected) return '#0284C7';
    if (state.isMatched) return matchedColorById?.[feature.entryId] ?? '#059669';
    if (state.isHovered) return '#0369A1';
    return feature.accentColor;
  };

  // Scale pin radii proportionally to viewBox width; keep numbered circles compact across all Turkey & World maps
  const widthScale = viewWidth / 1200;
  const denseWorld = !isTurkey && config.features.length >= 18;
  const isLakesModule =
    config.moduleId === 'turkiye-golleri' || config.moduleId === 'dunya-golleri';
  const basePinRadius =
    (denseWorld ? (hasCustomImage ? 7.4 : 8.2) : 10.2) * widthScale;
  const basePinFontSize =
    (denseWorld ? (hasCustomImage ? 7.2 : 7.8) : 9.2) * widthScale;
  const pinRadius = Number(
    (isLakesModule ? basePinRadius * 0.78 : basePinRadius).toFixed(1)
  );
  const pinFontSize = Number(
    (isLakesModule ? basePinFontSize * 0.82 : basePinFontSize).toFixed(1)
  );
  const lineWidthBase = useImageBase
    ? Number(((isTurkey ? 4.6 : 3.2) * widthScale).toFixed(1))
    : 3.8;
  const hitLineWidth = useImageBase ? Number((18 * widthScale).toFixed(1)) : 16;

  const updateZoom = (delta: number) => {
    setZoom((z) => {
      const next = Math.max(1, Math.min(2.25, Number((z + delta).toFixed(2))));
      onZoomChange?.(next);
      return next;
    });
  };

  const hideChromeForMobileLandscape = isMobileLandscape && !editorMode;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
      {/* Top Map Header Bar (Hidden in non-editor mobile landscape so map fills full screen) */}
      {!hideChromeForMobileLandscape && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            {editorMode && <Move className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
            <p className="font-medium">{instructionText}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateZoom(-0.25)}
              disabled={zoom <= 1}
              aria-label="Haritayı uzaklaştır"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => updateZoom(0.25)}
              disabled={zoom >= 2.25}
              aria-label="Haritayı yakınlaştır"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Map Canvas */}
      <div
        data-callout-map-bounds="true"
        className={`relative overflow-auto ${
          hideChromeForMobileLandscape && zoom === 1
            ? 'flex items-center justify-center overflow-hidden'
            : ''
        } ${
          hasCustomImage ? 'bg-white dark:bg-slate-900' : 'bg-[#D7ECF8] dark:bg-slate-950'
        }`}
        style={
          hideChromeForMobileLandscape
            ? { height: `${Math.max(220, stageHeight - 84)}px` }
            : undefined
        }
      >
        <div
          className="relative mx-auto transition-[width] duration-200"
          style={
            hideChromeForMobileLandscape && zoom === 1
              ? {
                  height: '100%',
                  aspectRatio: `${viewWidth} / ${viewHeight}`,
                  maxWidth: '100%',
                }
              : { width: `${zoom * 100}%`, minWidth: '100%' }
          }
        >
          {/* Base Map Layer */}
          {useImageBase && (
            <img
              src={mapImageSrc}
              alt={config.mapTitle}
              data-skip-inline-image-edit="true"
              referrerPolicy="no-referrer"
              draggable={false}
              className="block w-full h-full select-none pointer-events-none"
            />
          )}

          {/* Interactive SVG Layer */}
          <svg
            ref={svgRef}
            viewBox={`0 0 ${viewWidth} ${viewHeight}`}
            role="img"
            aria-label={config.mapTitle}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerLeave={handleSvgPointerUp}
            className={`${
              useImageBase ? 'absolute inset-0 h-full w-full' : 'block w-full h-auto'
            } select-none touch-none ${activeDrag ? 'cursor-grabbing' : ''}`}
          >
            {/* WORLD BASE MAP (Natural Earth MEB School Atlas Styling) */}
            {!useImageBase && worldBase && (
              <g>
                {/* Ocean Sphere */}
                <path
                  d={worldBase.spherePath}
                  fill="#CFE8F7"
                  stroke="#7FB3D5"
                  strokeWidth={1.6}
                />

                {/* Standard 30° Graticule */}
                <path
                  d={worldBase.graticulePath}
                  fill="none"
                  stroke="#9AC6E1"
                  strokeWidth={0.65}
                  strokeOpacity={0.7}
                />

                {/* Key MEB Textbook Reference Parallels & Prime Meridian */}
                <path
                  d={worldBase.equatorPath}
                  fill="none"
                  stroke="#0369A1"
                  strokeWidth={1.15}
                  strokeDasharray="6 4"
                  strokeOpacity={0.65}
                />
                <path
                  d={worldBase.tropicNorthPath}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth={0.9}
                  strokeDasharray="4 4"
                  strokeOpacity={0.5}
                />
                <path
                  d={worldBase.tropicSouthPath}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth={0.9}
                  strokeDasharray="4 4"
                  strokeOpacity={0.5}
                />
                <path
                  d={worldBase.primeMeridianPath}
                  fill="none"
                  stroke="#475569"
                  strokeWidth={0.9}
                  strokeDasharray="4 4"
                  strokeOpacity={0.45}
                />

                {/* Real Natural Earth Countries */}
                <g>
                  {worldBase.countries.map((country) => {
                    const linkedFeature = featureByIsoId.get(country.id);
                    if (!linkedFeature) {
                      return (
                        <path
                          key={country.id}
                          d={country.pathD}
                          fill="#F3EDE0"
                          stroke="#B7AA92"
                          strokeWidth={0.65}
                        />
                      );
                    }

                    const state = getVisualState(linkedFeature);
                    const activeColor = getStrokeOrFillColor(linkedFeature, state);
                    const fillOpacity = state.isSelected
                      ? 0.82
                      : state.isMatched
                        ? state.isHovered
                          ? 0.72
                          : 0.34
                        : state.isHovered
                          ? 0.65
                          : 0.36;

                    return (
                      <path
                        key={country.id}
                        d={country.pathD}
                        data-callout-line-target={linkedFeature.entryId}
                        fill={activeColor}
                        fillOpacity={fillOpacity}
                        stroke={state.isSelected || state.isHovered ? '#0F172A' : activeColor}
                        strokeOpacity={state.isMatched && !state.isHovered && !state.isSelected ? 0.5 : 1}
                        strokeWidth={state.isSelected || state.isHovered ? 1.8 : 1.1}
                        className="cursor-pointer transition-all duration-150"
                        onClick={() => onFeatureClick(linkedFeature.entryId)}
                        onMouseEnter={() => onFeatureHover?.(linkedFeature.entryId)}
                        onMouseLeave={() => onFeatureHover?.(null)}
                        onDragOver={(e) => handleDragOver(e, linkedFeature.entryId)}
                        onDragLeave={() => setDragOverId(null)}
                        onDrop={(e) => handleDrop(e, linkedFeature.entryId)}
                      />
                    );
                  })}
                </g>

                {/* Subtle Coordinate Reference Captions (non-place-name geographic grid labels) */}
                <text
                  x={22}
                  y={projectFeaturePoint('dunya', [-170, 0])[1] - 4}
                  fontSize={9.5}
                  fontWeight={600}
                  fill="#0369A1"
                  opacity={0.75}
                >
                  0° Ekvator
                </text>
                <text
                  x={28}
                  y={projectFeaturePoint('dunya', [-165, 23.45])[1] - 4}
                  fontSize={8.5}
                  fill="#92400E"
                  opacity={0.7}
                >
                  23°27&apos; K
                </text>
                <text
                  x={28}
                  y={projectFeaturePoint('dunya', [-165, -23.45])[1] - 4}
                  fontSize={8.5}
                  fill="#92400E"
                  opacity={0.7}
                >
                  23°27&apos; G
                </text>
              </g>
            )}

            {/* FEATURE ZONES (Lakes, Gulfs, Peninsulas, Plains/Plateaus, Deserts, Regions) */}
            <g>
              {visibleFeatures.map((feature) => {
                const eff = getEffective(feature);
                if (!eff.zones || eff.zones.length === 0) return null;
                const state = getVisualState(feature);
                const color = getStrokeOrFillColor(feature, state);
                const fillOpacity = state.isSelected
                  ? 0.48
                  : state.isMatched
                    ? state.isHovered
                      ? 0.44
                      : 0.2
                    : state.isHovered
                      ? 0.4
                      : 0.26;

                return (
                  <g
                    key={`zones-${feature.entryId}`}
                    data-callout-line-target={feature.entryId}
                    className={editorMode ? 'cursor-move' : 'cursor-pointer'}
                    onClick={() => onFeatureClick(feature.entryId)}
                    onMouseEnter={() => onFeatureHover?.(feature.entryId)}
                    onMouseLeave={() => onFeatureHover?.(null)}
                    onDragOver={(e) => handleDragOver(e, feature.entryId)}
                    onDragLeave={() => setDragOverId(null)}
                    onDrop={(e) => handleDrop(e, feature.entryId)}
                  >
                    {eff.zones.map((zone, idx) => {
                      const [cx, cy] = projectFeaturePoint(config.kind, zone.center, bounds);
                      const transform = zone.rotation
                        ? `rotate(${zone.rotation} ${cx} ${cy})`
                        : undefined;
                      const isActiveEditZone =
                        editorMode &&
                        editorSelectedEntryId === feature.entryId &&
                        editorSelectedZoneIndex === idx;
                      return (
                        <ellipse
                          key={idx}
                          data-editor-zone={`${feature.entryId}:${idx}`}
                          cx={cx}
                          cy={cy}
                          rx={zone.rx}
                          ry={zone.ry}
                          transform={transform}
                          fill={color}
                          fillOpacity={isActiveEditZone ? 0.44 : fillOpacity}
                          stroke={isActiveEditZone ? '#D97706' : color}
                          strokeOpacity={
                            !isActiveEditZone && state.isMatched && !state.isHovered && !state.isSelected
                              ? 0.42
                              : 1
                          }
                          strokeWidth={
                            isActiveEditZone
                              ? isTurkey
                                ? 4.5
                                : 2.6
                              : state.isSelected || state.isHovered
                                ? isTurkey
                                  ? 5
                                  : 2.6
                                : isTurkey
                                  ? 2.5
                                  : 1.4
                          }
                          strokeDasharray={
                            feature.shape === 'zone' && !state.isSelected && !state.isMatched
                              ? isTurkey
                                ? '10 6'
                                : '5 3'
                              : undefined
                          }
                          onPointerDown={(e) => {
                            if (!editorMode || !onUpdateFeatureEdit) return;
                            e.stopPropagation();
                            const startSvg = clientToSvgPoint(e.clientX, e.clientY);
                            if (!startSvg) return;
                            onFeatureClick(feature.entryId);
                            onSelectEditorZone?.(idx);
                            const baseOverride = customEdits[feature.entryId] ?? {};
                            onUpdateFeatureEdit(feature.entryId, baseOverride, true);
                            setActiveDrag({
                              kind: 'zone-move',
                              entryId: feature.entryId,
                              zoneIndex: idx,
                              startSvg,
                              baseOverride,
                              baseEffective: eff,
                            });
                          }}
                          className="transition-colors duration-150"
                        />
                      );
                    })}
                  </g>
                );
              })}
            </g>

            {/* FEATURE VECTOR LINES (World Rivers, Turkey & World Mountain Chains, Earthquake Belts) */}
            <g>
              {visibleFeatures.map((feature) => {
                const eff = getEffective(feature);
                if (!eff.lines || eff.lines.length === 0) return null;
                const state = getVisualState(feature);
                const color = getStrokeOrFillColor(feature, state);
                const strokeW = editorMode
                  ? Number(
                      ((state.isSelected ? 2.2 : 1.7) * widthScale).toFixed(1)
                    )
                  : state.isSelected || state.isHovered
                    ? lineWidthBase * 1.45
                    : state.isMatched
                      ? lineWidthBase * 1.15
                      : lineWidthBase;

                const isHighlighted =
                  state.isSelected || state.isHovered || state.isMatched || state.isWrong;
                const lineOpacity =
                  state.isMatched && !state.isHovered && !state.isSelected
                    ? 0.42
                    : hasCustomImage
                      ? isHighlighted
                        ? 0.94
                        : config.moduleId === 'dunya-akarsulari'
                          ? 0.45
                          : 0.35
                      : 1;

                return (
                  <g
                    key={`lines-${feature.entryId}`}
                    data-callout-line-target={feature.entryId}
                    className={editorMode ? 'cursor-move' : 'cursor-pointer'}
                    onClick={() => onFeatureClick(feature.entryId)}
                    onMouseEnter={() => onFeatureHover?.(feature.entryId)}
                    onMouseLeave={() => onFeatureHover?.(null)}
                    onPointerDown={(e) => {
                      if (!editorMode || !onUpdateFeatureEdit) return;
                      e.stopPropagation();
                      const startSvg = clientToSvgPoint(e.clientX, e.clientY);
                      if (!startSvg) return;
                      onFeatureClick(feature.entryId);
                      const baseOverride = customEdits[feature.entryId] ?? {};
                      onUpdateFeatureEdit(feature.entryId, baseOverride, true);
                      setActiveDrag({
                        kind: 'line-move',
                        entryId: feature.entryId,
                        startSvg,
                        baseOverride,
                        baseEffective: eff,
                      });
                    }}
                    onDragOver={(e) => handleDragOver(e, feature.entryId)}
                    onDragLeave={() => setDragOverId(null)}
                    onDrop={(e) => handleDrop(e, feature.entryId)}
                  >
                    {eff.lines.map((pts, idx) => {
                      const d = projectLineToSvgPath(config.kind, pts, bounds);
                      if (!d) return null;
                      return (
                        <g key={idx}>
                          {/* Generous transparent hit target */}
                          <path
                            d={d}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={hitLineWidth}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {/* Crisp halo for legibility over base map (omitted in editorMode so underlying map stays visible) */}
                          {!editorMode && (!hasCustomImage || isHighlighted) && (
                            <path
                              d={d}
                              fill="none"
                              stroke="#FFFFFF"
                              strokeOpacity={
                                state.isMatched && !state.isHovered && !state.isSelected ? 0.32 : 0.75
                              }
                              strokeWidth={strokeW + (useImageBase ? 3.5 : 2.2)}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          )}
                          {/* Primary colored line */}
                          <path
                            d={d}
                            fill="none"
                            stroke={color}
                            strokeOpacity={lineOpacity}
                            strokeWidth={strokeW}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeDasharray={
                              config.moduleId === 'dunya-onemli-bolgeleri'
                                ? '9 5'
                                : undefined
                            }
                            className="transition-colors duration-150"
                          />
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </g>

            {/* VOLCANIC PEAK TRIANGLES (MEB Textbook Volkanik Dağlar Symbol) */}
            <g>
              {visibleFeatures.map((feature) => {
                if (!feature.extraPoints || feature.extraPoints.length === 0) return null;
                const state = getVisualState(feature);
                const color = getStrokeOrFillColor(feature, state);
                const triSize = isTurkey ? 17 : 8;

                return (
                  <g
                    key={`volc-${feature.entryId}`}
                    className="cursor-pointer"
                    onClick={() => onFeatureClick(feature.entryId)}
                    onMouseEnter={() => onFeatureHover?.(feature.entryId)}
                    onMouseLeave={() => onFeatureHover?.(null)}
                    onDragOver={(e) => handleDragOver(e, feature.entryId)}
                    onDragLeave={() => setDragOverId(null)}
                    onDrop={(e) => handleDrop(e, feature.entryId)}
                  >
                    {feature.extraPoints.map((pt, idx) => {
                      const [x, y] = projectFeaturePoint(config.kind, pt, bounds);
                      const points = `${x},${y - triSize} ${x - triSize * 0.9},${y + triSize * 0.75} ${x + triSize * 0.9},${y + triSize * 0.75}`;
                      return (
                        <polygon
                          key={idx}
                          points={points}
                          fill={color}
                          fillOpacity={
                            state.isMatched && !state.isHovered && !state.isSelected ? 0.4 : 0.9
                          }
                          stroke="#FFFFFF"
                          strokeOpacity={
                            state.isMatched && !state.isHovered && !state.isSelected ? 0.5 : 1
                          }
                          strokeWidth={isTurkey ? 2.6 : 1.3}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </g>

            {/* DIRECT-MANIPULATION EDITOR OVERLAY (Areal Resize/Rotate + Linear Vertex/Midpoint Handles) */}
            {editorMode &&
              editorSelectedEntryId &&
              onUpdateFeatureEdit &&
              (() => {
                const selectedFeature = visibleFeatures.find(
                  (f) => f.entryId === editorSelectedEntryId
                );
                if (!selectedFeature) return null;
                const eff = getEffective(selectedFeature);
                const handleSize = Number((5.2 * widthScale).toFixed(1));
                const rotateStem = Number((18 * widthScale).toFixed(1));
                const vtxR = Number((4.4 * widthScale).toFixed(1));
                const midR = Number((3.2 * widthScale).toFixed(1));
                const strokeScale = Number((1.15 * widthScale).toFixed(1));

                return (
                  <g data-editor-overlay="true">
                    {/* Areal Zone Resize & Rotate Handles */}
                    {eff.zones &&
                      eff.zones.map((zone, zIdx) => {
                        const [cx, cy] = projectFeaturePoint(config.kind, zone.center, bounds);
                        const rot = zone.rotation ?? 0;
                        const isActiveZone = zIdx === editorSelectedZoneIndex;
                        const cornerX = zone.rx * 0.7071;
                        const cornerY = zone.ry * 0.7071;

                        const startHandleDrag =
                          (handle: ZoneHandleKind) =>
                          (e: ReactPointerEvent<SVGElement>) => {
                            e.stopPropagation();
                            onSelectEditorZone?.(zIdx);
                            const baseOverride = customEdits[selectedFeature.entryId] ?? {};
                            onUpdateFeatureEdit(selectedFeature.entryId, baseOverride, true);
                            setActiveDrag({
                              kind: 'zone-handle',
                              entryId: selectedFeature.entryId,
                              zoneIndex: zIdx,
                              handle,
                              baseOverride,
                              baseZones: eff.zones ?? [],
                            });
                          };

                        return (
                          <g
                            key={`zone-handles-${zIdx}`}
                            transform={`translate(${cx}, ${cy}) rotate(${rot})`}
                            opacity={isActiveZone ? 1 : 0.65}
                          >
                            {/* Dashed selection bounding guide */}
                            <ellipse
                              cx={0}
                              cy={0}
                              rx={zone.rx}
                              ry={zone.ry}
                              fill="none"
                              stroke="#D97706"
                              strokeWidth={strokeScale}
                              strokeDasharray={`${6 * widthScale} ${4 * widthScale}`}
                              className="pointer-events-none"
                            />
                            {/* Rotation stem & handle */}
                            <line
                              x1={0}
                              y1={-zone.ry}
                              x2={0}
                              y2={-zone.ry - rotateStem}
                              stroke="#D97706"
                              strokeWidth={strokeScale}
                              className="pointer-events-none"
                            />
                            <circle
                              data-editor-zone-handle="rotate"
                              cx={0}
                              cy={-zone.ry - rotateStem}
                              r={handleSize * 0.95}
                              fill="#FEF3C7"
                              stroke="#B45309"
                              strokeWidth={strokeScale}
                              className="cursor-grab"
                              onPointerDown={startHandleDrag('rotate')}
                            >
                              <title>Sürükleyerek alanı döndürün</title>
                            </circle>

                            {/* Horizontal width handles (rx) */}
                            <rect
                              data-editor-zone-handle="rx-pos"
                              x={zone.rx - handleSize}
                              y={-handleSize}
                              width={handleSize * 2}
                              height={handleSize * 2}
                              rx={2 * widthScale}
                              fill="#FFFFFF"
                              stroke="#D97706"
                              strokeWidth={strokeScale}
                              className="cursor-ew-resize"
                              onPointerDown={startHandleDrag('rx-pos')}
                            >
                              <title>Genişliği (rx) büyütmek veya küçültmek için sürükleyin</title>
                            </rect>
                            <rect
                              data-editor-zone-handle="rx-neg"
                              x={-zone.rx - handleSize}
                              y={-handleSize}
                              width={handleSize * 2}
                              height={handleSize * 2}
                              rx={2 * widthScale}
                              fill="#FFFFFF"
                              stroke="#D97706"
                              strokeWidth={strokeScale}
                              className="cursor-ew-resize"
                              onPointerDown={startHandleDrag('rx-neg')}
                            >
                              <title>Genişliği (rx) büyütmek veya küçültmek için sürükleyin</title>
                            </rect>

                            {/* Vertical height handles (ry) */}
                            <rect
                              data-editor-zone-handle="ry-pos"
                              x={-handleSize}
                              y={zone.ry - handleSize}
                              width={handleSize * 2}
                              height={handleSize * 2}
                              rx={2 * widthScale}
                              fill="#FFFFFF"
                              stroke="#D97706"
                              strokeWidth={strokeScale}
                              className="cursor-ns-resize"
                              onPointerDown={startHandleDrag('ry-pos')}
                            >
                              <title>Yüksekliği (ry) büyütmek veya küçültmek için sürükleyin</title>
                            </rect>
                            <rect
                              data-editor-zone-handle="ry-neg"
                              x={-handleSize}
                              y={-zone.ry - handleSize}
                              width={handleSize * 2}
                              height={handleSize * 2}
                              rx={2 * widthScale}
                              fill="#FFFFFF"
                              stroke="#D97706"
                              strokeWidth={strokeScale}
                              className="cursor-ns-resize"
                              onPointerDown={startHandleDrag('ry-neg')}
                            >
                              <title>Yüksekliği (ry) büyütmek veya küçültmek için sürükleyin</title>
                            </rect>

                            {/* Proportional corner resize handle */}
                            <polygon
                              data-editor-zone-handle="corner"
                              points={`${cornerX},${cornerY - handleSize * 1.25} ${cornerX + handleSize * 1.25},${cornerY} ${cornerX},${cornerY + handleSize * 1.25} ${cornerX - handleSize * 1.25},${cornerY}`}
                              fill="#F59E0B"
                              stroke="#FFFFFF"
                              strokeWidth={strokeScale}
                              className="cursor-nwse-resize"
                              onPointerDown={startHandleDrag('corner')}
                            >
                              <title>Alanı orantılı büyütmek veya küçültmek için sürükleyin</title>
                            </polygon>
                          </g>
                        );
                      })}

                    {/* Linear Vertex & Midpoint Insert Handles */}
                    {eff.lines &&
                      eff.lines.map((line, lIdx) => (
                        <g key={`line-handles-${lIdx}`}>
                          {/* Midpoint insert-and-drag handles */}
                          {line.slice(0, -1).map((pt, pIdx) => {
                            const [ax, ay] = projectFeaturePoint(config.kind, pt, bounds);
                            const [bx, by] = projectFeaturePoint(
                              config.kind,
                              line[pIdx + 1],
                              bounds
                            );
                            if (Math.hypot(bx - ax, by - ay) < 20 * widthScale) return null;
                            const midX = (ax + bx) / 2;
                            const midY = (ay + by) / 2;
                            return (
                              <circle
                                key={`lmid-${lIdx}-${pIdx}`}
                                data-editor-line-midpoint={`${lIdx}:${pIdx}`}
                                cx={midX}
                                cy={midY}
                                r={midR}
                                fill="rgba(255, 247, 237, 0.72)"
                                stroke="#EA580C"
                                strokeWidth={strokeScale * 0.85}
                                strokeDasharray={`${2.5 * widthScale} ${2 * widthScale}`}
                                className="cursor-copy opacity-85 hover:opacity-100"
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  const newCoords = unprojectFeaturePoint(
                                    config.kind,
                                    [midX, midY],
                                    bounds
                                  );
                                  const baseOverride = customEdits[selectedFeature.entryId] ?? {};
                                  const nextLines = insertAtlasLineVertex(
                                    eff.lines ?? [],
                                    lIdx,
                                    pIdx,
                                    newCoords
                                  );
                                  onUpdateFeatureEdit(
                                    selectedFeature.entryId,
                                    { ...baseOverride, lines: nextLines },
                                    true
                                  );
                                  setActiveDrag({
                                    kind: 'line-vertex',
                                    entryId: selectedFeature.entryId,
                                    lineIndex: lIdx,
                                    pointIndex: pIdx + 1,
                                    baseOverride,
                                    baseLines: nextLines,
                                  });
                                }}
                              >
                                <title>Yeni kıvrım noktası ekleyip sürüklemek için basılı tutun</title>
                              </circle>
                            );
                          })}

                          {/* Draggable vertex handles */}
                          {line.map((pt, pIdx) => {
                            const [vx, vy] = projectFeaturePoint(config.kind, pt, bounds);
                            return (
                              <circle
                                key={`lvtx-${lIdx}-${pIdx}`}
                                data-editor-line-vertex={`${lIdx}:${pIdx}`}
                                cx={vx}
                                cy={vy}
                                r={vtxR}
                                fill="rgba(255, 255, 255, 0.7)"
                                stroke="#C2410C"
                                strokeWidth={strokeScale}
                                className="cursor-move"
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  const baseOverride = customEdits[selectedFeature.entryId] ?? {};
                                  if (e.shiftKey || e.button === 2) {
                                    const nextLines = removeAtlasLineVertex(
                                      eff.lines ?? [],
                                      lIdx,
                                      pIdx
                                    );
                                    onUpdateFeatureEdit(
                                      selectedFeature.entryId,
                                      { ...baseOverride, lines: nextLines },
                                      true
                                    );
                                    return;
                                  }
                                  onUpdateFeatureEdit(selectedFeature.entryId, baseOverride, true);
                                  setActiveDrag({
                                    kind: 'line-vertex',
                                    entryId: selectedFeature.entryId,
                                    lineIndex: lIdx,
                                    pointIndex: pIdx,
                                    baseOverride,
                                    baseLines: eff.lines ?? [],
                                  });
                                }}
                                onContextMenu={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const baseOverride = customEdits[selectedFeature.entryId] ?? {};
                                  const nextLines = removeAtlasLineVertex(
                                    eff.lines ?? [],
                                    lIdx,
                                    pIdx
                                  );
                                  onUpdateFeatureEdit(
                                    selectedFeature.entryId,
                                    { ...baseOverride, lines: nextLines },
                                    true
                                  );
                                }}
                              >
                                <title>Sürükle: Şekli düzelt · Sağ tık / Shift+Tık: Noktayı sil</title>
                              </circle>
                            );
                          })}
                        </g>
                      ))}
                  </g>
                );
              })()}

            {/* CARTOGRAPHIC LEADER LINES FOR OFFSET CLUSTER PINS */}
            <g className="pointer-events-none">
              {visibleFeatures.map((feature) => {
                const eff = getEffective(feature);
                if (!eff.zones || eff.zones.length !== 1) return null;
                const [px, py] = projectFeaturePoint(config.kind, eff.coords, bounds);
                const [zx, zy] = projectFeaturePoint(config.kind, eff.zones[0].center, bounds);
                const dist = Math.hypot(px - zx, py - zy);
                if (dist <= pinRadius * 1.15) return null;
                const state = getVisualState(feature);
                const stroke = getStrokeOrFillColor(feature, state);
                return (
                  <g key={`leader-${feature.entryId}`}>
                    <line
                      x1={px}
                      y1={py}
                      x2={zx}
                      y2={zy}
                      stroke={stroke}
                      strokeWidth={isTurkey ? 2 : 1.2}
                      strokeDasharray={isTurkey ? '4 3' : '2.5 2'}
                      strokeOpacity={
                        state.isSelected || state.isHovered
                          ? 0.95
                          : state.isMatched
                            ? 0.35
                            : 0.68
                      }
                    />
                    <circle
                      cx={zx}
                      cy={zy}
                      r={isTurkey ? 2.8 : 1.8}
                      fill={stroke}
                      fillOpacity={state.isMatched && !state.isHovered ? 0.42 : 0.88}
                    />
                  </g>
                );
              })}
            </g>

            {/* INTERACTIVE NUMBERED PINS (ZERO PLACE-NAME TEXT ON MAP) */}
            <g>
              {visibleFeatures.map((feature) => {
                const eff = getEffective(feature);
                const state = getVisualState(feature);
                const [px, py] = projectFeaturePoint(config.kind, eff.coords, bounds);
                const isCustomEdit = Boolean(customEdits[feature.entryId]);

                const matchedStroke = matchedColorById?.[feature.entryId] ?? '#059669';
                const circleFill = state.isWrong
                  ? '#DC2626'
                  : state.isSelected
                    ? '#0284C7'
                    : state.isMatched
                      ? matchedStroke
                      : isLakesModule
                        ? 'transparent'
                        : editorMode && isCustomEdit
                          ? '#FEF3C7'
                          : '#FFFFFF';

                const circleFillOpacity = isLakesModule
                  ? state.isWrong || state.isSelected
                    ? 0.82
                    : state.isMatched
                      ? 0.22
                      : 0
                  : 1;

                const circleStroke = state.isWrong
                  ? '#991B1B'
                  : state.isSelected
                    ? '#0369A1'
                    : state.isMatched
                      ? isLakesModule
                        ? matchedStroke
                        : '#FFFFFF'
                      : editorMode
                        ? '#D97706'
                        : feature.accentColor;

                const textFill =
                  state.isWrong ||
                  state.isSelected ||
                  (state.isMatched && !isLakesModule)
                    ? '#FFFFFF'
                    : '#0F172A';

                const needsLakeTextHalo =
                  isLakesModule && !state.isWrong && !state.isSelected;

                return (
                  <g
                    key={`pin-${feature.entryId}`}
                    data-callout-target={feature.entryId}
                    data-pin-matched={state.isMatched ? 'true' : 'false'}
                    data-lake-transparent={isLakesModule ? 'true' : 'false'}
                    transform={`translate(${px}, ${py})`}
                    opacity={
                      state.isMatched && !state.isSelected && !state.isHovered ? 0.4 : 1
                    }
                    role="button"
                    tabIndex={0}
                    aria-label={
                      state.isMatched
                        ? `${feature.pinNumber} numaralı harita noktası (doğru eşleşti)`
                        : `${feature.pinNumber} numaralı harita noktası`
                    }
                    onClick={() => onFeatureClick(feature.entryId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onFeatureClick(feature.entryId);
                      }
                    }}
                    onMouseEnter={() => onFeatureHover?.(feature.entryId)}
                    onMouseLeave={() => onFeatureHover?.(null)}
                    onPointerDown={(e) => {
                      if (!editorMode || !onUpdateFeatureEdit) return;
                      e.stopPropagation();
                      const startSvg = clientToSvgPoint(e.clientX, e.clientY);
                      if (!startSvg) return;
                      onFeatureClick(feature.entryId);
                      const baseOverride = customEdits[feature.entryId] ?? {};
                      onUpdateFeatureEdit(feature.entryId, baseOverride, true);
                      setActiveDrag({
                        kind: 'pin',
                        entryId: feature.entryId,
                        startSvg,
                        baseOverride,
                        baseEffective: eff,
                      });
                    }}
                    onDragOver={(e) => handleDragOver(e, feature.entryId)}
                    onDragLeave={() => setDragOverId(null)}
                    onDrop={(e) => handleDrop(e, feature.entryId)}
                    className={`transition-opacity duration-150 ${
                      editorMode
                        ? 'cursor-grab active:cursor-grabbing'
                        : 'cursor-pointer'
                    }`}
                  >
                    {(state.isSelected || state.isHovered) && (
                      <circle
                        r={pinRadius * 1.48}
                        fill={state.isMatched ? matchedStroke : circleStroke}
                        fillOpacity={0.26}
                      />
                    )}
                    <circle
                      r={pinRadius}
                      fill={circleFill}
                      fillOpacity={circleFillOpacity}
                      stroke={circleStroke}
                      strokeOpacity={isLakesModule && !state.isSelected && !state.isHovered ? 0.85 : 1}
                      strokeWidth={
                        isLakesModule
                          ? useImageBase
                            ? 1.45
                            : 1.05
                          : useImageBase
                            ? 2.1
                            : 1.5
                      }
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={pinFontSize}
                      fontWeight={700}
                      fill={textFill}
                      stroke={needsLakeTextHalo ? '#FFFFFF' : undefined}
                      strokeWidth={needsLakeTextHalo ? (useImageBase ? 2.4 : 1.7) : undefined}
                      strokeOpacity={needsLakeTextHalo ? 0.9 : undefined}
                      style={{
                        fontFamily: 'Tahoma, Geneva, sans-serif',
                        paintOrder: needsLakeTextHalo ? 'stroke fill' : undefined,
                      }}
                    >
                      {feature.pinNumber}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Floating compact zoom controls in top-right reserved corner during mobile landscape */}
        {hideChromeForMobileLandscape && (
          <div className="pointer-events-auto absolute right-1.5 top-1.5 z-30 flex items-center gap-0.5 rounded-md border border-slate-300/90 bg-white/92 p-0.5 shadow-sm backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/92">
            <button
              type="button"
              onClick={() => updateZoom(-0.25)}
              disabled={zoom <= 1}
              aria-label="Haritayı uzaklaştır"
              className="flex h-6 w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <span className="min-w-[34px] text-center font-mono text-[10px] font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => updateZoom(0.25)}
              disabled={zoom >= 2.25}
              aria-label="Haritayı yakınlaştır"
              className="flex h-6 w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Cartographic Legend Bar (Hidden on narrow portrait phones & mobile landscape to keep map + options visible together) */}
      {!hideChromeForMobileLandscape && (
        <div className="hidden sm:flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            {config.legendItems.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                {item.symbol === 'line' && (
                  <span
                    className="inline-block h-1 w-4 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                )}
                {item.symbol === 'zone' && (
                  <span
                    className="inline-block h-3 w-3 rounded-full border"
                    style={{
                      backgroundColor: `${item.color}33`,
                      borderColor: item.color,
                    }}
                  />
                )}
                {item.symbol === 'country' && (
                  <span
                    className="inline-block h-3 w-3.5 rounded-sm border"
                    style={{
                      backgroundColor: `${item.color}55`,
                      borderColor: item.color,
                    }}
                  />
                )}
                {item.symbol === 'triangle' && (
                  <span
                    className="inline-block h-0 w-0 border-x-[6px] border-b-[10px] border-x-transparent"
                    style={{ borderBottomColor: item.color }}
                  />
                )}
                {item.symbol === 'circle' && (
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                )}
                <span>{item.label}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Doğru Eşleşti
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-600" />
              Seçili
            </span>
          </div>
        </div>
      )}

      {config.mebSourceText.trim().length > 0 && (
        <div
          className={`border-t border-slate-100 bg-white px-4 text-center font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 ${
            hideChromeForMobileLandscape ? 'py-1 text-[10px]' : 'py-2 text-xs'
          }`}
        >
          {config.mebSourceText}
        </div>
      )}
    </div>
  );
}
