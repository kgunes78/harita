import type {
  AtlasEntry,
  AtlasFeatureShape,
  AtlasMapFeature,
  AtlasMapLegendItem,
  AtlasModuleData,
  AtlasModuleMapConfig,
  BasinId,
  River,
  RiverGeometry,
} from '../types/geography';
import { MAP_IMAGE_HEIGHT, MAP_IMAGE_WIDTH } from '../data/riverMapGeometry';
import { isSafeImageSrc } from './textOverrides';

export const RIVER_CATALOG_STORAGE_KEY = 'turkiye-akarsu-custom-catalog-v1';
export const ATLAS_CATALOG_STORAGE_KEY = 'cografya-atlas-custom-catalog-v1';
export const CUSTOM_MODULES_STORAGE_KEY = 'cografya-custom-modules-v1';

const VALID_BASIN_IDS: BasinId[] = [
  'karadeniz',
  'ege',
  'akdeniz',
  'marmara',
  'basra',
  'hazar',
];

export const BASIN_LABEL_BY_ID: Record<BasinId, string> = {
  karadeniz: 'Karadeniz Havzası',
  ege: 'Ege Havzası',
  akdeniz: 'Akdeniz Havzası',
  marmara: 'Marmara Havzası',
  basra: 'Basra Körfezi (Açık)',
  hazar: 'Hazar Denizi (Kapalı)',
};

const VALID_FEATURE_SHAPES: AtlasFeatureShape[] = [
  'point',
  'line',
  'zone',
  'country',
  'volcano',
];

export interface RiverCatalogMetaPatch {
  name?: string;
  basin?: BasinId;
  regionSummary?: string;
}

export interface RiverCatalogOverrides {
  added: River[];
  renamed: Record<string, RiverCatalogMetaPatch>;
  deletedIds: string[];
}

export const EMPTY_RIVER_CATALOG_OVERRIDES: RiverCatalogOverrides = {
  added: [],
  renamed: {},
  deletedIds: [],
};

export interface AtlasEntryMetaPatch {
  name?: string;
  category?: string;
  region?: string;
}

export interface CustomAtlasItemRecord {
  entry: AtlasEntry;
  feature: AtlasMapFeature;
}

export interface AtlasModuleCatalogOverride {
  added: CustomAtlasItemRecord[];
  renamed: Record<string, AtlasEntryMetaPatch>;
  deletedIds: string[];
}

export type AtlasCatalogOverridesMap = Record<string, AtlasModuleCatalogOverride>;

export const EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE: AtlasModuleCatalogOverride = {
  added: [],
  renamed: {},
  deletedIds: [],
};

export type CustomModuleBaseMapPresetId =
  | 'turkiye-akarsu'
  | 'turkiye-yer-sekilleri'
  | 'turkiye-fiziki'
  | 'dunya-vektor'
  | 'dunya-akarsu'
  | 'custom-image';

export interface CustomModuleBaseMapPreset {
  id: CustomModuleBaseMapPresetId;
  label: string;
  scope: 'turkiye' | 'dunya';
  description: string;
  customImageSrc?: string;
  customImageWidth?: number;
  customImageHeight?: number;
  defaultCoverImage: string;
}

export const CUSTOM_MODULE_BASE_MAPS: CustomModuleBaseMapPreset[] = [
  {
    id: 'turkiye-akarsu',
    label: 'Türkiye Dilsiz Hidrografya Haritası',
    scope: 'turkiye',
    description: 'Akarsu, göl, baraj ve kıyı çalışmaları için dilsiz Türkiye haritası.',
    defaultCoverImage: '/assets/landforms/firat.jpg',
  },
  {
    id: 'turkiye-yer-sekilleri',
    label: 'Türkiye Dilsiz Yer Şekilleri Haritası',
    scope: 'turkiye',
    description: 'Dağ, ova, plato, geçit ve volkan çalışmaları için kabartma altlık.',
    customImageSrc: '/src/assets/images/turkiye-dilsiz-yer-sekilleri-haritasi.png',
    customImageWidth: 1796,
    customImageHeight: 955,
    defaultCoverImage: '/assets/landforms/kackar-daglari.jpg',
  },
  {
    id: 'turkiye-fiziki',
    label: 'Türkiye Fiziki Harita Altlığı',
    scope: 'turkiye',
    description: 'Geniş fiziki yükselti ve yer şekli temaları için renkli Türkiye haritası.',
    customImageSrc: '/assets/maps/turkiye-volkanik-fiziki-harita.jpg',
    customImageWidth: 1920,
    customImageHeight: 823,
    defaultCoverImage: '/assets/landforms/agri-dagi.jpg',
  },
  {
    id: 'dunya-vektor',
    label: 'Dünya Dilsiz Siyasi / Fiziki Vektör Haritası',
    scope: 'dunya',
    description: 'Kıta, ülke, deniz, boğaz, çöl ve bölge çalışmaları için vektör dünya haritası.',
    defaultCoverImage: '/assets/landforms/amazon.jpg',
  },
  {
    id: 'dunya-akarsu',
    label: 'Dünya Akarsular & Hidrografya Altlığı',
    scope: 'dunya',
    description: 'Dünya nehirleri, gölleri ve su yolları için hidrografya altlığı.',
    customImageSrc: '/assets/aistudio/d_nya_nehir_9da762e1.jpg',
    customImageWidth: 1949,
    customImageHeight: 1151,
    defaultCoverImage: '/assets/aistudio/d_nya_nehir_9da762e1.jpg',
  },
];

export interface CustomModuleRecord {
  module: AtlasModuleData;
  mapConfig: AtlasModuleMapConfig;
  baseMapPresetId: CustomModuleBaseMapPresetId;
  createdAtIso: string;
}

function slugifyTurkish(input: string): string {
  return input
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function createUniqueCustomId(
  prefix: string,
  name: string,
  existingIds: Iterable<string>
): string {
  const taken = new Set(existingIds);
  const slug = slugifyTurkish(name) || 'unsur';
  let candidate = `${prefix}-${slug}`;
  let idx = 2;
  while (taken.has(candidate)) {
    candidate = `${prefix}-${slug}-${idx}`;
    idx += 1;
  }
  return candidate;
}

const ACCENT_PALETTE = [
  '#0284C7',
  '#0D9488',
  '#D97706',
  '#4F46E5',
  '#DC2626',
  '#15803D',
  '#9333EA',
  '#0369A1',
];

export function pickAccentColor(index: number): string {
  return ACCENT_PALETTE[Math.abs(index) % ACCENT_PALETTE.length];
}

// ============================================================================
// 1. RIVER CATALOG CRUD
// ============================================================================

export function parseRiverCatalogOverrides(raw: string | null): RiverCatalogOverrides {
  if (!raw) return EMPTY_RIVER_CATALOG_OVERRIDES;
  try {
    const parsed = JSON.parse(raw) as Partial<RiverCatalogOverrides>;
    if (!parsed || typeof parsed !== 'object') {
      return EMPTY_RIVER_CATALOG_OVERRIDES;
    }

    const added: River[] = [];
    if (Array.isArray(parsed.added)) {
      for (const item of parsed.added) {
        if (!item || typeof item !== 'object') continue;
        const r = item as Partial<River>;
        if (
          typeof r.id !== 'string' ||
          !r.id.startsWith('custom-') ||
          typeof r.name !== 'string' ||
          !r.name.trim()
        ) {
          continue;
        }
        const basin: BasinId = VALID_BASIN_IDS.includes(r.basin as BasinId)
          ? (r.basin as BasinId)
          : 'karadeniz';
        added.push({
          id: r.id,
          pinNumber: typeof r.pinNumber === 'number' ? r.pinNumber : 0,
          name: r.name.trim(),
          basin,
          basinLabel:
            typeof r.basinLabel === 'string' && r.basinLabel.trim()
              ? r.basinLabel.trim()
              : BASIN_LABEL_BY_ID[basin],
          lengthKm: typeof r.lengthKm === 'number' && Number.isFinite(r.lengthKm) ? r.lengthKm : 120,
          source: typeof r.source === 'string' && r.source.trim() ? r.source.trim() : 'Kullanıcı tanımı',
          mouth: typeof r.mouth === 'string' && r.mouth.trim() ? r.mouth.trim() : BASIN_LABEL_BY_ID[basin],
          regime:
            r.regime === 'Düzenli' || r.regime === 'Düzensiz' || r.regime === 'Karma'
              ? r.regime
              : 'Düzensiz',
          delta: typeof r.delta === 'string' ? r.delta : undefined,
          dams: Array.isArray(r.dams) ? r.dams.filter((d): d is string => typeof d === 'string') : [],
          isTransboundary: Boolean(r.isTransboundary),
          isNavigable: Boolean(r.isNavigable),
          regionSummary:
            typeof r.regionSummary === 'string' && r.regionSummary.trim()
              ? r.regionSummary.trim()
              : 'Haritaya özel olarak eklenen akarsu unsuru.',
          examNote:
            typeof r.examNote === 'string' && r.examNote.trim()
              ? r.examNote.trim()
              : 'Öğretmen / kullanıcı tarafından haritaya eklenmiştir.',
        });
      }
    }

    const renamed: Record<string, RiverCatalogMetaPatch> = {};
    if (parsed.renamed && typeof parsed.renamed === 'object') {
      for (const [id, patch] of Object.entries(parsed.renamed)) {
        if (!patch || typeof patch !== 'object') continue;
        const p = patch as RiverCatalogMetaPatch;
        const clean: RiverCatalogMetaPatch = {};
        if (typeof p.name === 'string' && p.name.trim()) {
          clean.name = p.name.trim();
        }
        if (p.basin && VALID_BASIN_IDS.includes(p.basin)) {
          clean.basin = p.basin;
        }
        if (typeof p.regionSummary === 'string' && p.regionSummary.trim()) {
          clean.regionSummary = p.regionSummary.trim();
        }
        if (Object.keys(clean).length > 0) {
          renamed[id] = clean;
        }
      }
    }

    const deletedIds = Array.isArray(parsed.deletedIds)
      ? Array.from(
          new Set(
            parsed.deletedIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
          )
        )
      : [];

    return { added, renamed, deletedIds };
  } catch {
    return EMPTY_RIVER_CATALOG_OVERRIDES;
  }
}

export function buildEffectiveRivers(
  baseRivers: River[],
  overrides: RiverCatalogOverrides
): River[] {
  const deletedSet = new Set(overrides.deletedIds);
  const combined: River[] = [];
  const seenIds = new Set<string>();

  for (const river of baseRivers) {
    if (deletedSet.has(river.id)) continue;
    const patch = overrides.renamed[river.id];
    const nextBasin = patch?.basin ?? river.basin;
    combined.push({
      ...river,
      name: patch?.name ?? river.name,
      basin: nextBasin,
      basinLabel: patch?.basin ? BASIN_LABEL_BY_ID[nextBasin] : river.basinLabel,
      regionSummary: patch?.regionSummary ?? river.regionSummary,
    });
    seenIds.add(river.id);
  }

  for (const customRiver of overrides.added) {
    if (deletedSet.has(customRiver.id) || seenIds.has(customRiver.id)) continue;
    const patch = overrides.renamed[customRiver.id];
    const nextBasin = patch?.basin ?? customRiver.basin;
    combined.push({
      ...customRiver,
      name: patch?.name ?? customRiver.name,
      basin: nextBasin,
      basinLabel: BASIN_LABEL_BY_ID[nextBasin],
      regionSummary: patch?.regionSummary ?? customRiver.regionSummary,
    });
    seenIds.add(customRiver.id);
  }

  return combined.map((river, idx) => ({
    ...river,
    pinNumber: idx + 1,
  }));
}

export function createCustomRiverDraft(params: {
  name: string;
  basin: BasinId;
  regionSummary?: string;
  existingIds: Iterable<string>;
  existingCount: number;
}): { river: River; geometry: RiverGeometry } {
  const trimmedName = params.name.trim();
  const id = createUniqueCustomId('custom-river', trimmedName, params.existingIds);
  // Stagger spawn position slightly near central Anatolia so repeated additions don't overlap identically
  const offsetIndex = params.existingCount % 7;
  const cx = Math.min(MAP_IMAGE_WIDTH - 140, Math.max(140, 960 + (offsetIndex - 3) * 58));
  const cy = Math.min(MAP_IMAGE_HEIGHT - 120, Math.max(120, 500 + ((offsetIndex % 3) - 1) * 48));

  const river: River = {
    id,
    pinNumber: params.existingCount + 1,
    name: trimmedName,
    basin: params.basin,
    basinLabel: BASIN_LABEL_BY_ID[params.basin],
    lengthKm: 150,
    source: 'Harita düzenleyici ile eklendi',
    mouth: BASIN_LABEL_BY_ID[params.basin],
    regime: 'Düzensiz',
    dams: [],
    isTransboundary: false,
    regionSummary:
      params.regionSummary?.trim() || `${BASIN_LABEL_BY_ID[params.basin]} üzerinde eklenen akarsu.`,
    examNote: 'Harita düzenleyicide tanımlanan özel akarsu unsuru.',
  };

  const geometry: RiverGeometry = {
    pinX: cx,
    pinY: cy,
    branches: [
      [
        { x: Math.max(40, cx - 75), y: Math.max(40, cy - 22) },
        { x: cx, y: cy },
        { x: Math.min(MAP_IMAGE_WIDTH - 40, cx + 75), y: Math.min(MAP_IMAGE_HEIGHT - 40, cy + 20) },
      ],
    ],
  };

  return { river, geometry };
}

export function updateRiverInOverrides(
  overrides: RiverCatalogOverrides,
  riverId: string,
  patch: RiverCatalogMetaPatch
): RiverCatalogOverrides {
  const cleanName = patch.name?.trim();
  const cleanRegion = patch.regionSummary?.trim();
  const isCustom = overrides.added.some((r) => r.id === riverId);

  if (isCustom) {
    return {
      ...overrides,
      added: overrides.added.map((r) => {
        if (r.id !== riverId) return r;
        const nextBasin = patch.basin ?? r.basin;
        return {
          ...r,
          name: cleanName || r.name,
          basin: nextBasin,
          basinLabel: BASIN_LABEL_BY_ID[nextBasin],
          regionSummary: cleanRegion !== undefined ? cleanRegion || r.regionSummary : r.regionSummary,
        };
      }),
    };
  }

  const prevPatch = overrides.renamed[riverId] ?? {};
  const nextPatch: RiverCatalogMetaPatch = {
    ...prevPatch,
    ...(cleanName ? { name: cleanName } : {}),
    ...(patch.basin ? { basin: patch.basin } : {}),
    ...(cleanRegion ? { regionSummary: cleanRegion } : {}),
  };

  return {
    ...overrides,
    renamed: {
      ...overrides.renamed,
      [riverId]: nextPatch,
    },
  };
}

export function deleteRiverInOverrides(
  overrides: RiverCatalogOverrides,
  riverId: string
): RiverCatalogOverrides {
  const isCustom = overrides.added.some((r) => r.id === riverId);
  if (isCustom) {
    const nextRenamed = { ...overrides.renamed };
    delete nextRenamed[riverId];
    return {
      ...overrides,
      added: overrides.added.filter((r) => r.id !== riverId),
      renamed: nextRenamed,
    };
  }

  return {
    ...overrides,
    deletedIds: overrides.deletedIds.includes(riverId)
      ? overrides.deletedIds
      : [...overrides.deletedIds, riverId],
  };
}

export function restoreDeletedRivers(
  overrides: RiverCatalogOverrides
): RiverCatalogOverrides {
  return {
    ...overrides,
    deletedIds: [],
  };
}

// ============================================================================
// 2. ATLAS MODULE FEATURE CATALOG CRUD
// ============================================================================

export function parseAtlasCatalogOverrides(
  raw: string | null
): AtlasCatalogOverridesMap {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: AtlasCatalogOverridesMap = {};

    for (const [moduleId, value] of Object.entries(parsed)) {
      if (!value || typeof value !== 'object') continue;
      const v = value as Partial<AtlasModuleCatalogOverride>;

      const added: CustomAtlasItemRecord[] = [];
      if (Array.isArray(v.added)) {
        for (const item of v.added) {
          if (!item || typeof item !== 'object') continue;
          const rec = item as Partial<CustomAtlasItemRecord>;
          if (!rec.entry || !rec.feature) continue;
          if (
            typeof rec.entry.id !== 'string' ||
            !rec.entry.id.trim() ||
            typeof rec.entry.name !== 'string' ||
            !rec.entry.name.trim()
          ) {
            continue;
          }
          if (
            !Array.isArray(rec.feature.coords) ||
            rec.feature.coords.length !== 2 ||
            typeof rec.feature.coords[0] !== 'number' ||
            typeof rec.feature.coords[1] !== 'number'
          ) {
            continue;
          }
          const shape: AtlasFeatureShape = VALID_FEATURE_SHAPES.includes(
            rec.feature.shape
          )
            ? rec.feature.shape
            : 'point';

          added.push({
            entry: {
              id: rec.entry.id,
              name: rec.entry.name.trim(),
              category:
                typeof rec.entry.category === 'string' && rec.entry.category.trim()
                  ? rec.entry.category.trim()
                  : 'Genel',
              region:
                typeof rec.entry.region === 'string' && rec.entry.region.trim()
                  ? rec.entry.region.trim()
                  : 'Harita unsuru',
              metric:
                typeof rec.entry.metric === 'string' && rec.entry.metric.trim()
                  ? rec.entry.metric.trim()
                  : 'Özel unsur',
              summary:
                typeof rec.entry.summary === 'string' && rec.entry.summary.trim()
                  ? rec.entry.summary.trim()
                  : 'Harita düzenleyici ile eklenen coğrafi unsur.',
              examTip:
                typeof rec.entry.examTip === 'string' && rec.entry.examTip.trim()
                  ? rec.entry.examTip.trim()
                  : 'Harita üzerindeki konumunu komşu unsurlarla ilişkilendirerek çalışın.',
            },
            feature: {
              entryId: rec.entry.id,
              pinNumber:
                typeof rec.feature.pinNumber === 'number' ? rec.feature.pinNumber : 0,
              shape,
              coords: [rec.feature.coords[0], rec.feature.coords[1]],
              zones: Array.isArray(rec.feature.zones) ? rec.feature.zones : undefined,
              lines: Array.isArray(rec.feature.lines) ? rec.feature.lines : undefined,
              accentColor:
                typeof rec.feature.accentColor === 'string' && rec.feature.accentColor.trim()
                  ? rec.feature.accentColor
                  : '#0284C7',
            },
          });
        }
      }

      const renamed: Record<string, AtlasEntryMetaPatch> = {};
      if (v.renamed && typeof v.renamed === 'object') {
        for (const [entryId, patch] of Object.entries(v.renamed)) {
          if (!patch || typeof patch !== 'object') continue;
          const p = patch as AtlasEntryMetaPatch;
          const clean: AtlasEntryMetaPatch = {};
          if (typeof p.name === 'string' && p.name.trim()) clean.name = p.name.trim();
          if (typeof p.category === 'string' && p.category.trim()) clean.category = p.category.trim();
          if (typeof p.region === 'string' && p.region.trim()) clean.region = p.region.trim();
          if (Object.keys(clean).length > 0) {
            renamed[entryId] = clean;
          }
        }
      }

      const deletedIds = Array.isArray(v.deletedIds)
        ? Array.from(
            new Set(
              v.deletedIds.filter(
                (id): id is string => typeof id === 'string' && id.trim().length > 0
              )
            )
          )
        : [];

      if (added.length > 0 || Object.keys(renamed).length > 0 || deletedIds.length > 0) {
        result[moduleId] = { added, renamed, deletedIds };
      }
    }

    return result;
  } catch {
    return {};
  }
}

export function buildEffectiveAtlasData(
  module: AtlasModuleData,
  baseMapConfig: AtlasModuleMapConfig,
  override?: AtlasModuleCatalogOverride
): {
  entries: AtlasEntry[];
  categories: string[];
  mapConfig: AtlasModuleMapConfig;
} {
  const effOverride = override ?? EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE;
  const deletedSet = new Set(effOverride.deletedIds);
  const featureById = new Map<string, AtlasMapFeature>();
  baseMapConfig.features.forEach((f) => featureById.set(f.entryId, f));

  const entries: AtlasEntry[] = [];
  const features: AtlasMapFeature[] = [];
  const seenIds = new Set<string>();

  for (const entry of module.entries) {
    if (deletedSet.has(entry.id)) continue;
    const feat = featureById.get(entry.id);
    if (!feat) continue;
    const patch = effOverride.renamed[entry.id];
    entries.push({
      ...entry,
      name: patch?.name ?? entry.name,
      category: patch?.category ?? entry.category,
      region: patch?.region ?? entry.region,
    });
    features.push({ ...feat });
    seenIds.add(entry.id);
  }

  for (const custom of effOverride.added) {
    if (deletedSet.has(custom.entry.id) || seenIds.has(custom.entry.id)) continue;
    const patch = effOverride.renamed[custom.entry.id];
    entries.push({
      ...custom.entry,
      name: patch?.name ?? custom.entry.name,
      category: patch?.category ?? custom.entry.category,
      region: patch?.region ?? custom.entry.region,
    });
    features.push({ ...custom.feature });
    seenIds.add(custom.entry.id);
  }

  const renumberedFeatures = features.map((f, idx) => ({
    ...f,
    pinNumber: idx + 1,
  }));

  const categorySet = new Set<string>(module.categories);
  entries.forEach((e) => {
    if (e.category.trim()) categorySet.add(e.category.trim());
  });

  return {
    entries,
    categories: Array.from(categorySet),
    mapConfig: {
      ...baseMapConfig,
      features: renumberedFeatures,
    },
  };
}

export function getDefaultShapeForModule(
  mapConfig: AtlasModuleMapConfig
): 'zone' | 'line' | 'point' {
  const counts = { zone: 0, line: 0, point: 0 };
  for (const feat of mapConfig.features) {
    if (feat.shape === 'zone') counts.zone += 1;
    else if (feat.shape === 'line') counts.line += 1;
    else counts.point += 1;
  }
  if (counts.line > counts.zone && counts.line > counts.point) return 'line';
  if (counts.zone >= counts.point && counts.zone > 0) return 'zone';
  return 'point';
}

export function createCustomAtlasItemDraft(params: {
  name: string;
  category: string;
  region?: string;
  summary?: string;
  shape: 'zone' | 'line' | 'point';
  mapConfig: AtlasModuleMapConfig;
  existingIds: Iterable<string>;
  existingCount: number;
}): CustomAtlasItemRecord {
  const trimmedName = params.name.trim();
  const id = createUniqueCustomId('custom-item', trimmedName, params.existingIds);
  const accentColor = pickAccentColor(params.existingCount);
  const offsetIdx = params.existingCount % 7;
  const dxStep = offsetIdx - 3;
  const dyStep = (offsetIdx % 3) - 1;

  const isPixelSpace =
    params.mapConfig.kind === 'turkiye' || Boolean(params.mapConfig.customImageSrc);

  let coords: [number, number];
  let zones: AtlasMapFeature['zones'];
  let lines: AtlasMapFeature['lines'];

  if (isPixelSpace) {
    const w = params.mapConfig.customImageWidth ?? MAP_IMAGE_WIDTH;
    const h = params.mapConfig.customImageHeight ?? MAP_IMAGE_HEIGHT;
    const cx = Math.round(
      Math.max(80, Math.min(w - 80, w * 0.5 + dxStep * Math.round(w * 0.032)))
    );
    const cy = Math.round(
      Math.max(80, Math.min(h - 80, h * 0.5 + dyStep * Math.round(h * 0.05)))
    );
    coords = [cx, cy];

    if (params.shape === 'zone') {
      const rx = Math.max(18, Math.round(w * 0.024));
      const ry = Math.max(14, Math.round(h * 0.028));
      zones = [{ center: [cx, cy], rx, ry, rotation: 0 }];
    } else if (params.shape === 'line') {
      const span = Math.max(40, Math.round(w * 0.045));
      lines = [
        [
          [Math.max(30, cx - span), Math.max(30, cy - 16)],
          [cx, cy],
          [Math.min(w - 30, cx + span), Math.min(h - 30, cy + 16)],
        ],
      ];
    }
  } else {
    // WGS84 [lon, lat] world vector map space
    const lon = Math.max(-140, Math.min(140, Math.round((15 + dxStep * 14) * 10) / 10));
    const lat = Math.max(-45, Math.min(60, Math.round((28 + dyStep * 10) * 10) / 10));
    coords = [lon, lat];

    if (params.shape === 'zone') {
      zones = [{ center: [lon, lat], rx: 26, ry: 18, rotation: 0 }];
    } else if (params.shape === 'line') {
      lines = [
        [
          [Math.max(-165, lon - 10), Math.max(-60, lat - 4)],
          [lon, lat],
          [Math.min(165, lon + 10), Math.min(70, lat + 4)],
        ],
      ];
    }
  }

  const cleanCategory = params.category.trim() || 'Genel';
  const cleanRegion = params.region?.trim() || (params.mapConfig.kind === 'turkiye' ? 'Türkiye' : 'Dünya');

  return {
    entry: {
      id,
      name: trimmedName,
      category: cleanCategory,
      region: cleanRegion,
      metric: 'Özel unsur',
      summary:
        params.summary?.trim() ||
        `${cleanRegion} haritasında eklenen ${cleanCategory.toLocaleLowerCase('tr-TR')} unsuru.`,
      examTip: 'Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin.',
    },
    feature: {
      entryId: id,
      pinNumber: params.existingCount + 1,
      shape: params.shape,
      coords,
      ...(zones ? { zones } : {}),
      ...(lines ? { lines } : {}),
      accentColor,
    },
  };
}

export function addAtlasItemToOverrides(
  overridesMap: AtlasCatalogOverridesMap,
  moduleId: string,
  item: CustomAtlasItemRecord
): AtlasCatalogOverridesMap {
  const prev = overridesMap[moduleId] ?? EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE;
  return {
    ...overridesMap,
    [moduleId]: {
      ...prev,
      added: [...prev.added, item],
      deletedIds: prev.deletedIds.filter((id) => id !== item.entry.id),
    },
  };
}

export function updateAtlasEntryInOverrides(
  overridesMap: AtlasCatalogOverridesMap,
  moduleId: string,
  entryId: string,
  patch: AtlasEntryMetaPatch
): AtlasCatalogOverridesMap {
  const prev = overridesMap[moduleId] ?? EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE;
  const cleanName = patch.name?.trim();
  const cleanCategory = patch.category?.trim();
  const cleanRegion = patch.region?.trim();

  const isCustom = prev.added.some((item) => item.entry.id === entryId);
  if (isCustom) {
    return {
      ...overridesMap,
      [moduleId]: {
        ...prev,
        added: prev.added.map((item) =>
          item.entry.id !== entryId
            ? item
            : {
                ...item,
                entry: {
                  ...item.entry,
                  name: cleanName || item.entry.name,
                  category: cleanCategory || item.entry.category,
                  region: cleanRegion || item.entry.region,
                },
              }
        ),
      },
    };
  }

  const prevPatch = prev.renamed[entryId] ?? {};
  return {
    ...overridesMap,
    [moduleId]: {
      ...prev,
      renamed: {
        ...prev.renamed,
        [entryId]: {
          ...prevPatch,
          ...(cleanName ? { name: cleanName } : {}),
          ...(cleanCategory ? { category: cleanCategory } : {}),
          ...(cleanRegion ? { region: cleanRegion } : {}),
        },
      },
    },
  };
}

export function deleteAtlasEntryInOverrides(
  overridesMap: AtlasCatalogOverridesMap,
  moduleId: string,
  entryId: string
): AtlasCatalogOverridesMap {
  const prev = overridesMap[moduleId] ?? EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE;
  const isCustom = prev.added.some((item) => item.entry.id === entryId);

  if (isCustom) {
    const nextRenamed = { ...prev.renamed };
    delete nextRenamed[entryId];
    return {
      ...overridesMap,
      [moduleId]: {
        ...prev,
        added: prev.added.filter((item) => item.entry.id !== entryId),
        renamed: nextRenamed,
      },
    };
  }

  return {
    ...overridesMap,
    [moduleId]: {
      ...prev,
      deletedIds: prev.deletedIds.includes(entryId)
        ? prev.deletedIds
        : [...prev.deletedIds, entryId],
    },
  };
}

export function restoreDeletedAtlasEntriesInOverrides(
  overridesMap: AtlasCatalogOverridesMap,
  moduleId: string
): AtlasCatalogOverridesMap {
  const prev = overridesMap[moduleId];
  if (!prev) return overridesMap;
  return {
    ...overridesMap,
    [moduleId]: {
      ...prev,
      deletedIds: [],
    },
  };
}

// ============================================================================
// 3. CUSTOM MODULES CRUD
// ============================================================================

export function parseCustomModules(raw: string | null): CustomModuleRecord[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const valid: CustomModuleRecord[] = [];

    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Partial<CustomModuleRecord>;
      if (!rec.module || !rec.mapConfig) continue;
      if (
        typeof rec.module.id !== 'string' ||
        !rec.module.id.startsWith('custom-mod-') ||
        typeof rec.module.title !== 'string' ||
        !rec.module.title.trim()
      ) {
        continue;
      }
      const scope: 'turkiye' | 'dunya' =
        rec.module.scope === 'dunya' ? 'dunya' : 'turkiye';
      const safeCustomImage =
        typeof rec.mapConfig.customImageSrc === 'string' &&
        isSafeImageSrc(rec.mapConfig.customImageSrc)
          ? rec.mapConfig.customImageSrc
          : undefined;
      const safeCoverImage =
        typeof rec.module.coverImage === 'string' &&
        isSafeImageSrc(rec.module.coverImage)
          ? rec.module.coverImage
          : scope === 'turkiye'
            ? '/assets/landforms/firat.jpg'
            : '/assets/landforms/amazon.jpg';

      const categories = Array.isArray(rec.module.categories)
        ? rec.module.categories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        : ['Genel'];

      const legendItems: AtlasMapLegendItem[] = Array.isArray(rec.mapConfig.legendItems)
        ? rec.mapConfig.legendItems
        : [{ color: '#0284C7', label: categories[0] ?? 'Genel', symbol: 'circle' }];

      valid.push({
        module: {
          id: rec.module.id,
          scope,
          title: rec.module.title.trim(),
          shortSubtitle:
            typeof rec.module.shortSubtitle === 'string' && rec.module.shortSubtitle.trim()
              ? rec.module.shortSubtitle.trim()
              : `${scope === 'turkiye' ? 'Türkiye' : 'Dünya'} özel harita modülü`,
          gradeTag:
            typeof rec.module.gradeTag === 'string' && rec.module.gradeTag.trim()
              ? rec.module.gradeTag.trim()
              : 'TYT • AYT • KPSS',
          itemCountLabel:
            typeof rec.module.itemCountLabel === 'string' && rec.module.itemCountLabel.trim()
              ? rec.module.itemCountLabel.trim()
              : 'Özel harita',
          coverImage: safeCoverImage,
          intro:
            typeof rec.module.intro === 'string' && rec.module.intro.trim()
              ? rec.module.intro.trim()
              : 'Harita düzenleyici üzerinden kendi coğrafi unsurlarınızı ekleyip çalışabileceğiniz özel modül.',
          categories: categories.length > 0 ? categories : ['Genel'],
          entries: Array.isArray(rec.module.entries) ? rec.module.entries : [],
          quiz: Array.isArray(rec.module.quiz) ? rec.module.quiz : [],
          isCustom: true,
        },
        mapConfig: {
          moduleId: rec.module.id,
          kind: scope,
          mapTitle:
            typeof rec.mapConfig.mapTitle === 'string' && rec.mapConfig.mapTitle.trim()
              ? rec.mapConfig.mapTitle.trim()
              : `${rec.module.title.trim()} Dilsiz Haritası`,
          mebSourceText: '',
          ...(safeCustomImage ? { customImageSrc: safeCustomImage } : {}),
          ...(typeof rec.mapConfig.customImageWidth === 'number' && rec.mapConfig.customImageWidth > 0
            ? { customImageWidth: rec.mapConfig.customImageWidth }
            : {}),
          ...(typeof rec.mapConfig.customImageHeight === 'number' && rec.mapConfig.customImageHeight > 0
            ? { customImageHeight: rec.mapConfig.customImageHeight }
            : {}),
          legendItems,
          features: Array.isArray(rec.mapConfig.features) ? rec.mapConfig.features : [],
        },
        baseMapPresetId: rec.baseMapPresetId ?? (scope === 'turkiye' ? 'turkiye-akarsu' : 'dunya-vektor'),
        createdAtIso:
          typeof rec.createdAtIso === 'string' ? rec.createdAtIso : new Date().toISOString(),
      });
    }

    return valid;
  } catch {
    return [];
  }
}

export function createCustomModuleRecord(params: {
  title: string;
  scope: 'turkiye' | 'dunya';
  shortSubtitle?: string;
  gradeTag?: string;
  intro?: string;
  categories?: string[];
  baseMapPresetId: CustomModuleBaseMapPresetId;
  customImageSrc?: string;
  customImageWidth?: number;
  customImageHeight?: number;
  existingModuleIds: Iterable<string>;
}): CustomModuleRecord {
  const title = params.title.trim();
  const id = createUniqueCustomId('custom-mod', title, params.existingModuleIds);
  const preset = CUSTOM_MODULE_BASE_MAPS.find((p) => p.id === params.baseMapPresetId);

  const cleanCategories = (params.categories ?? [])
    .map((c) => c.trim())
    .filter(Boolean);
  const finalCategories = cleanCategories.length > 0 ? cleanCategories : ['Genel'];

  let customImageSrc: string | undefined;
  let customImageWidth: number | undefined;
  let customImageHeight: number | undefined;
  let coverImage =
    preset?.defaultCoverImage ??
    (params.scope === 'turkiye'
      ? '/assets/landforms/firat.jpg'
      : '/assets/landforms/amazon.jpg');

  if (params.baseMapPresetId === 'custom-image' && params.customImageSrc && isSafeImageSrc(params.customImageSrc)) {
    customImageSrc = params.customImageSrc;
    customImageWidth = params.customImageWidth && params.customImageWidth > 0 ? params.customImageWidth : 1600;
    customImageHeight = params.customImageHeight && params.customImageHeight > 0 ? params.customImageHeight : 900;
    coverImage = params.customImageSrc;
  } else if (preset?.customImageSrc) {
    customImageSrc = preset.customImageSrc;
    customImageWidth = preset.customImageWidth;
    customImageHeight = preset.customImageHeight;
  }

  const legendItems: AtlasMapLegendItem[] = finalCategories.slice(0, 4).map((cat, idx) => ({
    color: pickAccentColor(idx),
    label: cat,
    symbol: 'circle',
  }));

  const shortSubtitle =
    params.shortSubtitle?.trim() ||
    `${params.scope === 'turkiye' ? 'Türkiye' : 'Dünya'} özel harita çalışması`;
  const gradeTag = params.gradeTag?.trim() || 'TYT • AYT • KPSS';
  const intro =
    params.intro?.trim() ||
    `${title} modülü harita düzenleyici ile oluşturulmuştur. Harita Düzenle modundan yeni coğrafi unsurlar ekleyip eşleştirme ve sınav oyunlarında kullanabilirsiniz.`;

  return {
    module: {
      id,
      scope: params.scope,
      title,
      shortSubtitle,
      gradeTag,
      itemCountLabel: '0 unsur',
      coverImage,
      intro,
      categories: finalCategories,
      entries: [],
      quiz: [],
      isCustom: true,
    },
    mapConfig: {
      moduleId: id,
      kind: params.scope,
      mapTitle: `${title} Dilsiz Haritası`,
      mebSourceText: '',
      ...(customImageSrc ? { customImageSrc } : {}),
      ...(customImageWidth ? { customImageWidth } : {}),
      ...(customImageHeight ? { customImageHeight } : {}),
      legendItems,
      features: [],
    },
    baseMapPresetId: params.baseMapPresetId,
    createdAtIso: new Date().toISOString(),
  };
}

export function updateCustomModuleRecord(
  records: CustomModuleRecord[],
  moduleId: string,
  patch: {
    title?: string;
    shortSubtitle?: string;
    gradeTag?: string;
  }
): CustomModuleRecord[] {
  const nextTitle = patch.title?.trim();
  const nextSubtitle = patch.shortSubtitle?.trim();
  const nextGrade = patch.gradeTag?.trim();

  return records.map((rec) => {
    if (rec.module.id !== moduleId) return rec;
    const title = nextTitle || rec.module.title;
    return {
      ...rec,
      module: {
        ...rec.module,
        title,
        shortSubtitle: nextSubtitle || rec.module.shortSubtitle,
        gradeTag: nextGrade || rec.module.gradeTag,
      },
      mapConfig: {
        ...rec.mapConfig,
        mapTitle: `${title} Dilsiz Haritası`,
      },
    };
  });
}

export function deleteCustomModuleRecord(
  records: CustomModuleRecord[],
  moduleId: string
): CustomModuleRecord[] {
  return records.filter((rec) => rec.module.id !== moduleId);
}

export function mergeAllModules(
  builtInModules: AtlasModuleData[],
  customRecords: CustomModuleRecord[],
  atlasCatalogOverrides: AtlasCatalogOverridesMap,
  effectiveRiverCount?: number
): AtlasModuleData[] {
  const builtInWithCounts = builtInModules.map((mod) => {
    if (mod.id === 'turkiye-akarsulari' && typeof effectiveRiverCount === 'number') {
      return {
        ...mod,
        itemCountLabel: `${effectiveRiverCount} akarsu`,
      };
    }
    const ov = atlasCatalogOverrides[mod.id];
    if (!ov) return mod;
    const deletedSet = new Set(ov.deletedIds);
    const activeBuiltIns = mod.entries.filter((e) => !deletedSet.has(e.id)).length;
    const total = activeBuiltIns + ov.added.length;
    return {
      ...mod,
      itemCountLabel: `${total} unsur`,
    };
  });

  const customWithCounts = customRecords.map((rec) => {
    const ov = atlasCatalogOverrides[rec.module.id];
    const total =
      rec.module.entries.length + (ov?.added.length ?? 0) - (ov?.deletedIds.length ?? 0);
    const safeTotal = Math.max(0, total);
    return {
      ...rec.module,
      itemCountLabel: `${safeTotal} unsur`,
    };
  });

  return [...builtInWithCounts, ...customWithCounts];
}
