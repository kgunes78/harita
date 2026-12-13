import { geoGraticule, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature as topoFeature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldCountriesTopo from 'world-atlas/countries-110m.json';
import { MAP_IMAGE_HEIGHT, MAP_IMAGE_WIDTH } from '../data/riverMapGeometry';
import type {
  AtlasFeatureOverride,
  AtlasMapFeature,
  AtlasMapZone,
} from '../types/geography';

export const WORLD_MAP_WIDTH = 1200;
export const WORLD_MAP_HEIGHT = 620;
export const ATLAS_PINS_STORAGE_KEY = 'cografya-atlasi-custom-pins-v1';

interface CountryProperties {
  name?: string;
}

export interface ProjectedCountry {
  id: string;
  name: string;
  pathD: string;
}

export interface WorldBaseMapData {
  spherePath: string;
  graticulePath: string;
  equatorPath: string;
  tropicNorthPath: string;
  tropicSouthPath: string;
  primeMeridianPath: string;
  countries: ProjectedCountry[];
}

const worldProjection = geoNaturalEarth1()
  .scale(216)
  .translate([WORLD_MAP_WIDTH / 2, WORLD_MAP_HEIGHT / 2 + 12]);

const worldPathGenerator = geoPath(worldProjection);

export function projectWorldPoint(lonLat: [number, number]): [number, number] {
  const projected = worldProjection(lonLat);
  if (!projected) return [WORLD_MAP_WIDTH / 2, WORLD_MAP_HEIGHT / 2];
  return [
    Math.round(projected[0] * 10) / 10,
    Math.round(projected[1] * 10) / 10,
  ];
}

export function unprojectWorldPoint(x: number, y: number): [number, number] {
  const inverted = worldProjection.invert?.([x, y]);
  if (!inverted) return [0, 0];
  return [
    Math.max(-179, Math.min(179, Math.round(inverted[0] * 10) / 10)),
    Math.max(-80, Math.min(82, Math.round(inverted[1] * 10) / 10)),
  ];
}

export interface MapBounds {
  width: number;
  height: number;
  pixelSpace?: boolean;
}

export type ZoneHandleKind =
  | 'rx-pos'
  | 'rx-neg'
  | 'ry-pos'
  | 'ry-neg'
  | 'corner'
  | 'rotate';

export function projectFeaturePoint(
  kind: 'turkiye' | 'dunya',
  coords: [number, number],
  bounds?: MapBounds
): [number, number] {
  if (kind === 'turkiye' || bounds?.pixelSpace) {
    const maxW = bounds?.width ?? MAP_IMAGE_WIDTH;
    const maxH = bounds?.height ?? MAP_IMAGE_HEIGHT;
    return [
      Math.max(18, Math.min(maxW - 18, coords[0])),
      Math.max(18, Math.min(maxH - 18, coords[1])),
    ];
  }
  return projectWorldPoint(coords);
}

export function unprojectFeaturePoint(
  kind: 'turkiye' | 'dunya',
  svgPt: [number, number],
  bounds?: MapBounds
): [number, number] {
  if (kind === 'turkiye' || bounds?.pixelSpace) {
    const maxW = bounds?.width ?? MAP_IMAGE_WIDTH;
    const maxH = bounds?.height ?? MAP_IMAGE_HEIGHT;
    return [
      Math.max(18, Math.min(maxW - 18, Math.round(svgPt[0]))),
      Math.max(18, Math.min(maxH - 18, Math.round(svgPt[1]))),
    ];
  }
  return unprojectWorldPoint(svgPt[0], svgPt[1]);
}

export function projectLineToSvgPath(
  kind: 'turkiye' | 'dunya',
  points: [number, number][],
  bounds?: MapBounds
): string {
  if (points.length < 2) return '';
  return points
    .map((pt, idx) => {
      const [x, y] = projectFeaturePoint(kind, pt, bounds);
      return `${idx === 0 ? 'M' : 'L'} ${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
    })
    .join(' ');
}

function buildLatitudeLinePath(lat: number): string {
  const pts: [number, number][] = [];
  for (let lon = -180; lon <= 180; lon += 6) {
    pts.push([lon, lat]);
  }
  return projectLineToSvgPath('dunya', pts);
}

function buildLongitudeLinePath(lon: number): string {
  const pts: [number, number][] = [];
  for (let lat = -80; lat <= 80; lat += 4) {
    pts.push([lon, lat]);
  }
  return projectLineToSvgPath('dunya', pts);
}

let cachedWorldBaseMap: WorldBaseMapData | null = null;

export function getWorldBaseMapData(): WorldBaseMapData {
  if (cachedWorldBaseMap) return cachedWorldBaseMap;

  const topology = worldCountriesTopo as unknown as Topology<{
    countries: GeometryCollection<CountryProperties>;
  }>;
  const fc = topoFeature(
    topology,
    topology.objects.countries
  ) as unknown as FeatureCollection<Geometry, CountryProperties>;

  const countries: ProjectedCountry[] = [];
  fc.features.forEach((feat, idx) => {
    const rawId = feat.id;
    const id =
      rawId !== undefined && rawId !== null && String(rawId).trim() !== ''
        ? String(rawId).padStart(3, '0')
        : `un-${idx}`;
    // Omit Antarctica (010) to keep school-atlas vertical space crisp for inhabited continents
    if (id === '010') return;
    const d = worldPathGenerator(feat);
    if (!d) return;
    countries.push({
      id,
      name: feat.properties?.name ?? id,
      pathD: d,
    });
  });

  const graticule = geoGraticule().step([30, 30])();

  cachedWorldBaseMap = {
    spherePath: worldPathGenerator({ type: 'Sphere' }) ?? '',
    graticulePath: worldPathGenerator(graticule) ?? '',
    equatorPath: buildLatitudeLinePath(0),
    tropicNorthPath: buildLatitudeLinePath(23.45),
    tropicSouthPath: buildLatitudeLinePath(-23.45),
    primeMeridianPath: buildLongitudeLinePath(0),
    countries,
  };

  return cachedWorldBaseMap;
}

export type CustomAtlasPinsStore = Record<string, Record<string, [number, number]>>;
export type CustomAtlasEditsStore = Record<string, Record<string, AtlasFeatureOverride>>;

function isCoordPair(val: unknown): val is [number, number] {
  return (
    Array.isArray(val) &&
    val.length === 2 &&
    typeof val[0] === 'number' &&
    typeof val[1] === 'number' &&
    Number.isFinite(val[0]) &&
    Number.isFinite(val[1])
  );
}

function sanitizeZone(raw: unknown): AtlasMapZone | null {
  if (!raw || typeof raw !== 'object') return null;
  const z = raw as Partial<AtlasMapZone>;
  if (
    !isCoordPair(z.center) ||
    typeof z.rx !== 'number' ||
    typeof z.ry !== 'number' ||
    !Number.isFinite(z.rx) ||
    !Number.isFinite(z.ry)
  ) {
    return null;
  }
  const clean: AtlasMapZone = {
    center: [z.center[0], z.center[1]],
    rx: Math.max(6, Math.min(360, Math.round(z.rx * 10) / 10)),
    ry: Math.max(6, Math.min(280, Math.round(z.ry * 10) / 10)),
  };
  if (typeof z.rotation === 'number' && Number.isFinite(z.rotation)) {
    clean.rotation = Math.max(-180, Math.min(180, Math.round(z.rotation)));
  }
  return clean;
}

function sanitizeLines(raw: unknown): [number, number][][] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned = raw
    .filter((line): line is unknown[] => Array.isArray(line))
    .map((line) => line.filter(isCoordPair).map(([a, b]): [number, number] => [a, b]))
    .filter((line) => line.length >= 2);
  return cleaned.length > 0 ? cleaned : null;
}

export function parseCustomAtlasEdits(raw: string | null): CustomAtlasEditsStore {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: CustomAtlasEditsStore = {};
    for (const [modId, entries] of Object.entries(parsed as Record<string, unknown>)) {
      if (!entries || typeof entries !== 'object') continue;
      const cleanEntries: Record<string, AtlasFeatureOverride> = {};
      for (const [entryId, value] of Object.entries(entries as Record<string, unknown>)) {
        // Backwards compatibility with legacy [x, y] pin tuple format
        if (isCoordPair(value)) {
          cleanEntries[entryId] = { coords: [value[0], value[1]] };
          continue;
        }
        if (!value || typeof value !== 'object') continue;
        const obj = value as Partial<AtlasFeatureOverride>;
        const override: AtlasFeatureOverride = {};
        if (isCoordPair(obj.coords)) {
          override.coords = [obj.coords[0], obj.coords[1]];
        }
        if (Array.isArray(obj.zones)) {
          const cleanZones = obj.zones
            .map(sanitizeZone)
            .filter((z): z is AtlasMapZone => z !== null);
          if (cleanZones.length > 0) {
            override.zones = cleanZones;
          }
        }
        const cleanLines = sanitizeLines(obj.lines);
        if (cleanLines) {
          override.lines = cleanLines;
        }
        if (override.coords || override.zones || override.lines) {
          cleanEntries[entryId] = override;
        }
      }
      if (Object.keys(cleanEntries).length > 0) {
        result[modId] = cleanEntries;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function parseCustomAtlasPins(raw: string | null): CustomAtlasPinsStore {
  const edits = parseCustomAtlasEdits(raw);
  const result: CustomAtlasPinsStore = {};
  for (const [modId, entries] of Object.entries(edits)) {
    const pins: Record<string, [number, number]> = {};
    for (const [entryId, ov] of Object.entries(entries)) {
      if (ov.coords) {
        pins[entryId] = ov.coords;
      }
    }
    if (Object.keys(pins).length > 0) {
      result[modId] = pins;
    }
  }
  return result;
}

export function getEffectiveAtlasFeature(
  feature: AtlasMapFeature,
  override?: AtlasFeatureOverride
): {
  coords: [number, number];
  zones?: AtlasMapZone[];
  lines?: [number, number][][];
} {
  return {
    coords: override?.coords ?? feature.coords,
    zones: override?.zones ?? feature.zones,
    lines: override?.lines ?? feature.lines,
  };
}

export function clampZoneRadius(
  kind: 'turkiye' | 'dunya',
  axis: 'rx' | 'ry',
  value: number
): number {
  const minVal = kind === 'turkiye' ? 12 : 8;
  const maxVal =
    kind === 'turkiye'
      ? axis === 'rx'
        ? 340
        : 240
      : axis === 'rx'
        ? 220
        : 160;
  return Math.max(minVal, Math.min(maxVal, Math.round(value)));
}

export function normalizeAngleDeg(deg: number): number {
  let n = Math.round(deg) % 360;
  if (n > 180) n -= 360;
  if (n < -180) n += 360;
  return n;
}

export function updateAtlasZoneAt(
  zones: AtlasMapZone[],
  zoneIndex: number,
  patch: Partial<AtlasMapZone>,
  kind: 'turkiye' | 'dunya'
): AtlasMapZone[] {
  return zones.map((zone, idx) => {
    if (idx !== zoneIndex) return zone;
    return {
      center: patch.center ?? zone.center,
      rx:
        patch.rx !== undefined
          ? clampZoneRadius(kind, 'rx', patch.rx)
          : zone.rx,
      ry:
        patch.ry !== undefined
          ? clampZoneRadius(kind, 'ry', patch.ry)
          : zone.ry,
      rotation:
        patch.rotation !== undefined
          ? normalizeAngleDeg(patch.rotation)
          : zone.rotation,
    };
  });
}

export function scaleAtlasZoneByFactor(
  zones: AtlasMapZone[],
  zoneIndex: number,
  factor: number,
  kind: 'turkiye' | 'dunya'
): AtlasMapZone[] {
  const current = zones[zoneIndex];
  if (!current) return zones;
  return updateAtlasZoneAt(
    zones,
    zoneIndex,
    {
      rx: current.rx * factor,
      ry: current.ry * factor,
    },
    kind
  );
}

export function scaleAtlasZoneFromHandle(
  zone: AtlasMapZone,
  handle: ZoneHandleKind,
  pointerSvgPt: [number, number],
  kind: 'turkiye' | 'dunya',
  bounds?: MapBounds
): AtlasMapZone {
  const [cx, cy] = projectFeaturePoint(kind, zone.center, bounds);
  const dx = pointerSvgPt[0] - cx;
  const dy = pointerSvgPt[1] - cy;

  if (handle === 'rotate') {
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    return {
      ...zone,
      rotation: normalizeAngleDeg(angleDeg),
    };
  }

  const rad = -((zone.rotation ?? 0) * Math.PI) / 180;
  const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
  const localY = dx * Math.sin(rad) + dy * Math.cos(rad);

  if (handle === 'rx-pos' || handle === 'rx-neg') {
    return {
      ...zone,
      rx: clampZoneRadius(kind, 'rx', Math.abs(localX)),
    };
  }
  if (handle === 'ry-pos' || handle === 'ry-neg') {
    return {
      ...zone,
      ry: clampZoneRadius(kind, 'ry', Math.abs(localY)),
    };
  }

  // Proportional corner resize
  const baseDiag = Math.max(1, Math.hypot(zone.rx * 0.7071, zone.ry * 0.7071));
  const currDiag = Math.hypot(localX, localY);
  const ratio = currDiag / baseDiag;
  return {
    ...zone,
    rx: clampZoneRadius(kind, 'rx', zone.rx * ratio),
    ry: clampZoneRadius(kind, 'ry', zone.ry * ratio),
  };
}

export function moveAtlasLineVertex(
  lines: [number, number][][],
  lineIndex: number,
  pointIndex: number,
  nextCoords: [number, number]
): [number, number][][] {
  return lines.map((line, lIdx) => {
    if (lIdx !== lineIndex) return line;
    return line.map((pt, pIdx) => (pIdx === pointIndex ? nextCoords : pt));
  });
}

export function insertAtlasLineVertex(
  lines: [number, number][][],
  lineIndex: number,
  afterPointIndex: number,
  newCoords: [number, number]
): [number, number][][] {
  return lines.map((line, lIdx) => {
    if (lIdx !== lineIndex) return line;
    const copy = [...line];
    copy.splice(afterPointIndex + 1, 0, newCoords);
    return copy;
  });
}

export function removeAtlasLineVertex(
  lines: [number, number][][],
  lineIndex: number,
  pointIndex: number
): [number, number][][] {
  return lines.map((line, lIdx) => {
    if (lIdx !== lineIndex || line.length <= 2) return line;
    return line.filter((_, pIdx) => pIdx !== pointIndex);
  });
}

export function simplifyAtlasSvgPoints(
  points: [number, number][],
  minDistance = 14
): [number, number][] {
  if (points.length <= 2) return points;
  const result: [number, number][] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = result[result.length - 1];
    const curr = points[i];
    if (Math.hypot(curr[0] - prev[0], curr[1] - prev[1]) >= minDistance) {
      result.push(curr);
    }
  }
  const last = points[points.length - 1];
  const prevLast = result[result.length - 1];
  if (Math.hypot(last[0] - prevLast[0], last[1] - prevLast[1]) >= 2) {
    result.push(last);
  }
  return result;
}

export function appendAtlasLineBranch(
  lines: [number, number][][],
  newBranch: [number, number][]
): [number, number][][] {
  if (newBranch.length < 2) return lines;
  return [...lines, newBranch];
}

export function removeAtlasLineBranch(
  lines: [number, number][][],
  lineIndex: number
): [number, number][][] {
  if (lines.length <= 1) return lines;
  if (lineIndex < 0 || lineIndex >= lines.length) return lines;
  return lines.filter((_, idx) => idx !== lineIndex);
}

export function replaceAtlasLineBranches(
  newMainBranch: [number, number][]
): [number, number][][] {
  if (newMainBranch.length < 2) return [];
  return [newMainBranch];
}

export function subdivideLongestAtlasLine(
  lines: [number, number][][],
  kind: 'turkiye' | 'dunya',
  bounds?: MapBounds
): [number, number][][] {
  let bestLineIdx = -1;
  let bestSegIdx = -1;
  let bestDist = -1;
  let bestMidSvg: [number, number] = [0, 0];

  lines.forEach((line, lIdx) => {
    for (let i = 0; i < line.length - 1; i++) {
      const a = projectFeaturePoint(kind, line[i], bounds);
      const b = projectFeaturePoint(kind, line[i + 1], bounds);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > bestDist) {
        bestDist = d;
        bestLineIdx = lIdx;
        bestSegIdx = i;
        bestMidSvg = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      }
    }
  });

  if (bestLineIdx < 0 || bestSegIdx < 0) return lines;
  const newCoords = unprojectFeaturePoint(kind, bestMidSvg, bounds);
  return insertAtlasLineVertex(lines, bestLineIdx, bestSegIdx, newCoords);
}

export function translateAtlasFeatureSvgDelta(
  base: {
    coords: [number, number];
    zones?: AtlasMapZone[];
    lines?: [number, number][][];
  },
  deltaSvgX: number,
  deltaSvgY: number,
  kind: 'turkiye' | 'dunya',
  bounds: MapBounds,
  options: { movePin?: boolean; moveZones?: boolean; moveLines?: boolean }
): AtlasFeatureOverride {
  const shiftCoord = (coord: [number, number]): [number, number] => {
    const [sx, sy] = projectFeaturePoint(kind, coord, bounds);
    return unprojectFeaturePoint(kind, [sx + deltaSvgX, sy + deltaSvgY], bounds);
  };

  const next: AtlasFeatureOverride = {};
  if (options.movePin) {
    next.coords = shiftCoord(base.coords);
  }
  if (options.moveZones && base.zones) {
    next.zones = base.zones.map((z) => ({
      ...z,
      center: shiftCoord(z.center),
    }));
  }
  if (options.moveLines && base.lines) {
    next.lines = base.lines.map((line) => line.map(shiftCoord));
  }
  return next;
}

export const EDITOR_MAX_ZOOM = 8;

export function stepMapZoom(
  currentZoom: number,
  direction: 'in' | 'out',
  options: { editorMode: boolean; maxZoom: number; standardStep?: number }
): number {
  const { editorMode, maxZoom, standardStep = 0.25 } = options;
  if (!editorMode) {
    const delta = direction === 'in' ? standardStep : -standardStep;
    return Math.max(1, Math.min(maxZoom, Number((currentZoom + delta).toFixed(2))));
  }

  // Progressive editor zoom stops: 1 -> 1.5 -> 2 -> 2.5 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8
  const step =
    direction === 'in'
      ? currentZoom >= 3
        ? 1
        : 0.5
      : currentZoom > 3
        ? 1
        : 0.5;
  const next = direction === 'in' ? currentZoom + step : currentZoom - step;
  return Math.max(1, Math.min(maxZoom, Number(next.toFixed(2))));
}

export interface AtlasEditorVisualMetrics {
  selectedLineStroke: number;
  unselectedLineStroke: number;
  draftStroke: number;
  draftDotRadius: number;
  vertexRadius: number;
  midpointRadius: number;
  handleStroke: number;
}

export function computeAtlasEditorVisualMetrics(
  widthScale: number,
  zoom: number
): AtlasEditorVisualMetrics {
  const safeScale = Math.max(0.5, widthScale);
  const zoomFactor = Math.pow(Math.max(1, zoom), 0.68);
  const round2 = (v: number) => Number(v.toFixed(2));
  return {
    selectedLineStroke: round2((1.15 * safeScale) / zoomFactor),
    unselectedLineStroke: round2((0.85 * safeScale) / zoomFactor),
    draftStroke: round2((1.35 * safeScale) / zoomFactor),
    draftDotRadius: round2((2.4 * safeScale) / zoomFactor),
    vertexRadius: round2((2.5 * safeScale) / zoomFactor),
    midpointRadius: round2((1.85 * safeScale) / zoomFactor),
    handleStroke: round2((0.85 * safeScale) / zoomFactor),
  };
}

export function moveAtlasPinOnly(
  baseOverride: AtlasFeatureOverride,
  nextCoords: [number, number]
): AtlasFeatureOverride {
  return {
    ...baseOverride,
    coords: nextCoords,
  };
}

