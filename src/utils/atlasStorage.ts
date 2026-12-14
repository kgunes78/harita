import type { AtlasFeatureOverride, AtlasMapZone } from '../types/geography';

export const ATLAS_PINS_STORAGE_KEY = 'cografya-atlasi-custom-pins-v1';
export const EDITOR_MAX_ZOOM = 8;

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
