import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe2, Home, Mail, Map as MapIcon } from 'lucide-react';
import type {
  AtlasModuleData,
  AtlasModuleId,
  AtlasModuleMapConfig,
  BasinFilter,
  BasinId,
  BuiltInAtlasModuleId,
  GameMode,
  GameSessionResult,
  PlatformTab,
  RiverGeometry,
  UserProgress,
} from './types/geography';
import {
  CUSTOM_MAP_STORAGE_KEY,
  DEFAULT_USER_PROGRESS,
  STORAGE_KEY,
  parseCustomGeometry,
  parseStoredProgress,
} from './utils/gameEngine';
import { ATLAS_MODULES, ATLAS_MODULES_BY_ID } from './data/atlasModules';
import { ATLAS_MAP_CONFIGS } from './data/atlasMapFeatures';
import { RIVERS } from './data/rivers';
import {
  ATLAS_CATALOG_STORAGE_KEY,
  CUSTOM_MODULES_STORAGE_KEY,
  EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE,
  EMPTY_RIVER_CATALOG_OVERRIDES,
  RIVER_CATALOG_STORAGE_KEY,
  addAtlasItemToOverrides,
  buildEffectiveAtlasData,
  buildEffectiveRivers,
  createCustomAtlasItemDraft,
  createCustomModuleRecord,
  createCustomRiverDraft,
  deleteAtlasEntryInOverrides,
  deleteCustomModuleRecord,
  deleteRiverInOverrides,
  mergeAllModules,
  parseAtlasCatalogOverrides,
  parseCustomModules,
  parseRiverCatalogOverrides,
  restoreDeletedAtlasEntriesInOverrides,
  restoreDeletedRivers,
  updateAtlasEntryInOverrides,
  updateCustomModuleRecord,
  updateRiverInOverrides,
  type AtlasCatalogOverridesMap,
  type AtlasEntryMetaPatch,
  type CustomModuleBaseMapPresetId,
  type CustomModuleRecord,
  type RiverCatalogOverrides,
} from './utils/mapCatalogOverrides';
import {
  MobileLandscapeContext,
  useMobileLandscape,
} from './hooks/useMobileLandscape';
import { Navbar } from './components/Navbar';
import { HomePageView } from './components/HomePageView';
import { PageTextEditorController } from './components/PageTextEditorController';
import type { AdminPinSource } from './utils/adminServerAuth';

const TurkeyHubView = lazy(() =>
  import('./components/TurkeyHubView').then((m) => ({ default: m.TurkeyHubView }))
);
const WorldHubView = lazy(() =>
  import('./components/WorldHubView').then((m) => ({ default: m.WorldHubView }))
);
const AtlasModuleView = lazy(() =>
  import('./components/AtlasModuleView').then((m) => ({ default: m.AtlasModuleView }))
);
const LearningPathView = lazy(() =>
  import('./components/LearningPathView').then((m) => ({ default: m.LearningPathView }))
);
const GameArenaView = lazy(() =>
  import('./components/GameArenaView').then((m) => ({ default: m.GameArenaView }))
);
const RiverGuideView = lazy(() =>
  import('./components/RiverGuideView').then((m) => ({ default: m.RiverGuideView }))
);
const ProgressView = lazy(() =>
  import('./components/ProgressView').then((m) => ({ default: m.ProgressView }))
);
const AdminPinGate = lazy(() =>
  import('./components/AdminPinGate').then((m) => ({ default: m.AdminPinGate }))
);
const AdminPanelView = lazy(() =>
  import('./components/AdminPanelView').then((m) => ({ default: m.AdminPanelView }))
);
const ConfettiBurst = lazy(() =>
  import('./components/ConfettiBurst').then((m) => ({ default: m.ConfettiBurst }))
);
import { SOUND_STORAGE_KEY, parseStoredSoundEnabled } from './utils/sound';
import {
  HIDDEN_BLOCKS_STORAGE_KEY,
  IMAGE_OVERRIDES_STORAGE_KEY,
  TEXT_OVERRIDES_STORAGE_KEY,
  parseHiddenBlocks,
  parseImageOverrides,
  parseTextOverrides,
  serializeHiddenBlocks,
  serializeImageOverrides,
  serializeTextOverrides,
  type HiddenBlockMap,
  type ImageOverrideMap,
  type TextOverrideMap,
} from './utils/textOverrides';
import {
  PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES,
  PUBLISHED_DEFAULT_HIDDEN_BLOCKS,
  PUBLISHED_DEFAULT_TEXT_OVERRIDES,
  PUBLISHED_DEFAULTS_VERSION,
} from './data/publishedDefaults';
import {
  ATLAS_PINS_STORAGE_KEY,
  parseCustomAtlasEdits,
} from './utils/atlasStorage';
import {
  LIVE_SYNC_CONFIRMED_AT_STORAGE_KEY,
  isPreviewHostname,
  shouldAdoptPublishedDefaults,
  shouldApplyRemoteSiteState,
  type LiveSiteState,
  type LiveSiteStateApiResponse,
  type LiveSyncPublishResult,
} from './utils/siteStateSync';

import {
  DEFAULT_SITE_THEME,
  SITE_THEME_STORAGE_KEY,
  parseSiteTheme,
  sanitizeSiteTheme,
  serializeSiteTheme,
  type SiteThemeColors,
} from './utils/siteTheme';

const PUBLISHED_DEFAULTS_VERSION_STORAGE_KEY = 'co-published-defaults-version';

function isValidAtlasModuleId(value: string | null): value is AtlasModuleId {
  return Boolean(value && value in ATLAS_MODULES_BY_ID);
}

function resolveInitialModuleId(): AtlasModuleId {
  if (typeof window === 'undefined') return 'turkiye-golleri';
  const params = new URLSearchParams(window.location.search);
  const mod = params.get('module');
  if (isValidAtlasModuleId(mod) && mod !== 'turkiye-akarsulari') {
    return mod;
  }
  return 'turkiye-golleri';
}

function resolveInitialTab(): PlatformTab {
  if (typeof window === 'undefined') return 'anasayfa';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'oyun';
  const mod = params.get('module');
  if (isValidAtlasModuleId(mod)) {
    return mod === 'turkiye-akarsulari' ? 'oyun' : 'atlas';
  }
  const tab = params.get('tab');
  if (
    tab === 'anasayfa' ||
    tab === 'turkiye' ||
    tab === 'dunya' ||
    tab === 'ogrenme' ||
    tab === 'oyun' ||
    tab === 'rehber' ||
    tab === 'ilerleme' ||
    tab === 'atlas' ||
    tab === 'admin'
  ) {
    return tab;
  }
  return 'anasayfa';
}

export default function App() {
  const mobileLandscape = useMobileLandscape();
  const shellRef = useRef<HTMLDivElement | null>(null);

  const [activeTab, setActiveTab] = useState<PlatformTab>(resolveInitialTab);
  const [activeAtlasModuleId, setActiveAtlasModuleId] = useState<AtlasModuleId>(
    resolveInitialModuleId
  );
  const [gameBasin, setGameBasin] = useState<BasinFilter>('tumu');
  const [gameMode, setGameMode] = useState<GameMode>('eslestirme');
  const [atlasInitialMode, setAtlasInitialMode] = useState<GameMode>('eslestirme');
  const [exploreRiverId, setExploreRiverId] = useState<string | null>(null);
  const [practiceRiverIds, setPracticeRiverIds] = useState<string[] | null>(null);
  const [gameResetSignal, setGameResetSignal] = useState(0);

  // Admin session token is held strictly in React memory (never persisted to web storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminPinSource, setAdminPinSource] = useState<AdminPinSource>('unconfigured');
  const isAdminAuthenticated = adminToken !== null;

  // Live Cloudflare KV / server persistence state
  const [liveSyncStatus, setLiveSyncStatus] = useState<{
    configured: boolean | null;
    syncing: boolean;
    lastSyncedAtIso: string | null;
    error: string | null;
  }>({
    configured: null,
    syncing: false,
    lastSyncedAtIso: null,
    error: null,
  });
  const [liveAtlasSyncVersion, setLiveAtlasSyncVersion] = useState(0);
  const [atlasEditsDirtyTick, setAtlasEditsDirtyTick] = useState(0);
  const hasHydratedRemoteRef = useRef(false);
  const skipAutoSyncSnapshotRef = useRef<string | null>(null);
  const syncInFlightRef = useRef(false);
  const queuedSyncPayloadRef = useRef<Record<string, unknown> | null>(null);
  const queuedSyncResolversRef = useRef<Array<(res: LiveSyncPublishResult) => void>>([]);
  const imageOverridesRef = useRef<ImageOverrideMap>({});

  const scrollAppToTop = useCallback(() => {
    if (mobileLandscape.isAutoRotatedLandscape && shellRef.current) {
      shellRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [mobileLandscape.isAutoRotatedLandscape]);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('turkiye-akarsu-theme') === 'dark';
  });

  const [textEditMode, setTextEditMode] = useState<boolean>(false);
  const [textOverrides, setTextOverrides] = useState<TextOverrideMap>(() => {
    if (typeof window === 'undefined') {
      return { ...PUBLISHED_DEFAULT_TEXT_OVERRIDES };
    }
    const raw = window.localStorage.getItem(TEXT_OVERRIDES_STORAGE_KEY);
    if (raw === null) return { ...PUBLISHED_DEFAULT_TEXT_OVERRIDES };
    const parsed = parseTextOverrides(raw);
    const storedVersion = window.localStorage.getItem(
      PUBLISHED_DEFAULTS_VERSION_STORAGE_KEY
    );
    if (
      Object.keys(parsed).length === 0 &&
      storedVersion !== PUBLISHED_DEFAULTS_VERSION
    ) {
      return { ...PUBLISHED_DEFAULT_TEXT_OVERRIDES };
    }
    return parsed;
  });
  const [hiddenBlocks, setHiddenBlocks] = useState<HiddenBlockMap>(() => {
    if (typeof window === 'undefined') {
      return { ...PUBLISHED_DEFAULT_HIDDEN_BLOCKS };
    }
    const raw = window.localStorage.getItem(HIDDEN_BLOCKS_STORAGE_KEY);
    if (raw === null) return { ...PUBLISHED_DEFAULT_HIDDEN_BLOCKS };
    const parsed = parseHiddenBlocks(raw);
    const storedVersion = window.localStorage.getItem(
      PUBLISHED_DEFAULTS_VERSION_STORAGE_KEY
    );
    if (
      Object.keys(parsed).length === 0 &&
      storedVersion !== PUBLISHED_DEFAULTS_VERSION
    ) {
      return { ...PUBLISHED_DEFAULT_HIDDEN_BLOCKS };
    }
    return parsed;
  });
  const [imageOverrides, setImageOverrides] = useState<ImageOverrideMap>(() => {
    if (typeof window === 'undefined') return {};
    return parseImageOverrides(
      window.localStorage.getItem(IMAGE_OVERRIDES_STORAGE_KEY)
    );
  });

  const [siteTheme, setSiteTheme] = useState<SiteThemeColors>(() => {
    if (typeof window === 'undefined') return { ...DEFAULT_SITE_THEME };
    return parseSiteTheme(window.localStorage.getItem(SITE_THEME_STORAGE_KEY));
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return parseStoredSoundEnabled(window.localStorage.getItem(SOUND_STORAGE_KEY));
  });
  const [confettiBurstKey, setConfettiBurstKey] = useState<number>(0);

  const triggerPerfectCelebration = useCallback(() => {
    setConfettiBurstKey((k) => k + 1);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [soundEnabled]);

  const [progress, setProgress] = useState<UserProgress>(() => {
    if (typeof window === 'undefined') return DEFAULT_USER_PROGRESS;
    return parseStoredProgress(window.localStorage.getItem(STORAGE_KEY));
  });

  // Persistent custom map geometry + explicit Save Changes ("Düzenlemeyi Kaydet") + undo stack
  const [savedGeometry, setSavedGeometry] = useState<
    Record<string, RiverGeometry>
  >(() => {
    if (typeof window === 'undefined') return {};
    return parseCustomGeometry(
      window.localStorage.getItem(CUSTOM_MAP_STORAGE_KEY)
    );
  });
  const [customGeometry, setCustomGeometry] = useState<
    Record<string, RiverGeometry>
  >(savedGeometry);
  const [geometryUndoStack, setGeometryUndoStack] = useState<
    Record<string, RiverGeometry>[]
  >([]);

  const hasUnsavedGeometry =
    JSON.stringify(customGeometry) !== JSON.stringify(savedGeometry);

  // Persistent custom rivers, custom atlas features, and custom user-created modules
  const [riverCatalogOverrides, setRiverCatalogOverrides] =
    useState<RiverCatalogOverrides>(() => {
      if (typeof window === 'undefined') return EMPTY_RIVER_CATALOG_OVERRIDES;
      return parseRiverCatalogOverrides(
        window.localStorage.getItem(RIVER_CATALOG_STORAGE_KEY)
      );
    });

  const [atlasCatalogOverrides, setAtlasCatalogOverrides] =
    useState<AtlasCatalogOverridesMap>(() => {
      if (typeof window === 'undefined') {
        return { ...PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES };
      }
      const storedVersion = window.localStorage.getItem(
        PUBLISHED_DEFAULTS_VERSION_STORAGE_KEY
      );
      const localConfirmedSyncIso = window.localStorage.getItem(
        LIVE_SYNC_CONFIRMED_AT_STORAGE_KEY
      );
      if (
        shouldAdoptPublishedDefaults(
          storedVersion,
          PUBLISHED_DEFAULTS_VERSION,
          localConfirmedSyncIso
        )
      ) {
        try {
          // Clear stale cached pin overrides from older builds so newly baked
          // built-in map geometries take effect immediately on upgrade.
          window.localStorage.removeItem(ATLAS_PINS_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        return { ...PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES };
      }
      const raw = window.localStorage.getItem(ATLAS_CATALOG_STORAGE_KEY);
      if (raw === null) {
        return { ...PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES };
      }
      return parseAtlasCatalogOverrides(raw);
    });

  const [customModules, setCustomModules] = useState<CustomModuleRecord[]>(() => {
    if (typeof window === 'undefined') return [];
    return parseCustomModules(
      window.localStorage.getItem(CUSTOM_MODULES_STORAGE_KEY)
    );
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RIVER_CATALOG_STORAGE_KEY,
        JSON.stringify(riverCatalogOverrides)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [riverCatalogOverrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ATLAS_CATALOG_STORAGE_KEY,
        JSON.stringify(atlasCatalogOverrides)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [atlasCatalogOverrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOM_MODULES_STORAGE_KEY,
        JSON.stringify(customModules)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customModules]);

  const effectiveRivers = useMemo(
    () => buildEffectiveRivers(RIVERS, riverCatalogOverrides),
    [riverCatalogOverrides]
  );

  const allModules = useMemo(
    () =>
      mergeAllModules(
        ATLAS_MODULES,
        customModules,
        atlasCatalogOverrides,
        effectiveRivers.length
      ),
    [customModules, atlasCatalogOverrides, effectiveRivers.length]
  );

  const allModulesById = useMemo(() => {
    const map: Record<string, AtlasModuleData> = {};
    for (const mod of allModules) {
      map[mod.id] = mod;
    }
    return map;
  }, [allModules]);

  const customMapConfigsById = useMemo(() => {
    const map: Record<string, AtlasModuleMapConfig> = {};
    for (const rec of customModules) {
      map[rec.module.id] = rec.mapConfig;
    }
    return map;
  }, [customModules]);

  // River CRUD handlers
  const handleAddRiver = useCallback(
    (params: { name: string; basin: BasinId; regionSummary?: string }): string | null => {
      const trimmed = params.name.trim();
      if (!trimmed) return null;
      const existingIds = [
        ...RIVERS.map((r) => r.id),
        ...riverCatalogOverrides.added.map((r) => r.id),
      ];
      const { river, geometry } = createCustomRiverDraft({
        name: trimmed,
        basin: params.basin,
        regionSummary: params.regionSummary,
        existingIds,
        existingCount: effectiveRivers.length,
      });
      setRiverCatalogOverrides((prev) => ({
        ...prev,
        added: [...prev.added, river],
      }));
      setCustomGeometry((prev) => {
        const next = { ...prev, [river.id]: geometry };
        try {
          window.localStorage.setItem(CUSTOM_MAP_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
      setSavedGeometry((prev) => ({ ...prev, [river.id]: geometry }));
      return river.id;
    },
    [riverCatalogOverrides.added, effectiveRivers.length]
  );

  const handleUpdateRiverMeta = useCallback(
    (
      riverId: string,
      patch: { name?: string; basin?: BasinId; regionSummary?: string }
    ) => {
      setRiverCatalogOverrides((prev) => updateRiverInOverrides(prev, riverId, patch));
    },
    []
  );

  const handleDeleteRiver = useCallback((riverId: string) => {
    setRiverCatalogOverrides((prev) => deleteRiverInOverrides(prev, riverId));
    if (riverId.startsWith('custom-')) {
      setCustomGeometry((prev) => {
        if (!(riverId in prev)) return prev;
        const next = { ...prev };
        delete next[riverId];
        try {
          if (Object.keys(next).length === 0) {
            window.localStorage.removeItem(CUSTOM_MAP_STORAGE_KEY);
          } else {
            window.localStorage.setItem(CUSTOM_MAP_STORAGE_KEY, JSON.stringify(next));
          }
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
      setSavedGeometry((prev) => {
        if (!(riverId in prev)) return prev;
        const next = { ...prev };
        delete next[riverId];
        return next;
      });
    }
  }, []);

  const handleRestoreDeletedRivers = useCallback(() => {
    setRiverCatalogOverrides((prev) => restoreDeletedRivers(prev));
  }, []);

  // Atlas feature CRUD handlers (built-in + custom modules)
  const handleAddAtlasItem = useCallback(
    (
      moduleId: string,
      params: {
        name: string;
        category: string;
        region?: string;
        shape: 'zone' | 'line' | 'point';
      }
    ): string | null => {
      const mod = allModulesById[moduleId];
      const baseConfig =
        customMapConfigsById[moduleId] ??
        (moduleId !== 'turkiye-akarsulari'
          ? ATLAS_MAP_CONFIGS[moduleId as Exclude<BuiltInAtlasModuleId, 'turkiye-akarsulari'>]
          : undefined);
      if (!mod || !baseConfig) return null;

      const currentOverride =
        atlasCatalogOverrides[moduleId] ?? EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE;
      const effective = buildEffectiveAtlasData(mod, baseConfig, currentOverride);
      const existingIds = [
        ...mod.entries.map((e) => e.id),
        ...currentOverride.added.map((a) => a.entry.id),
      ];
      const draft = createCustomAtlasItemDraft({
        name: params.name,
        category: params.category,
        region: params.region,
        shape: params.shape,
        mapConfig: baseConfig,
        existingIds,
        existingCount: effective.entries.length,
      });
      setAtlasCatalogOverrides((prev) => addAtlasItemToOverrides(prev, moduleId, draft));
      return draft.entry.id;
    },
    [allModulesById, customMapConfigsById, atlasCatalogOverrides]
  );

  const handleUpdateAtlasItemMeta = useCallback(
    (moduleId: string, entryId: string, patch: AtlasEntryMetaPatch) => {
      setAtlasCatalogOverrides((prev) =>
        updateAtlasEntryInOverrides(prev, moduleId, entryId, patch)
      );
    },
    []
  );

  const handleDeleteAtlasItem = useCallback((moduleId: string, entryId: string) => {
    setAtlasCatalogOverrides((prev) =>
      deleteAtlasEntryInOverrides(prev, moduleId, entryId)
    );
  }, []);

  const handleRestoreDeletedAtlasItems = useCallback((moduleId: string) => {
    setAtlasCatalogOverrides((prev) =>
      restoreDeletedAtlasEntriesInOverrides(prev, moduleId)
    );
  }, []);

  // Custom module CRUD handlers
  const handleCreateCustomModule = useCallback(
    (params: {
      title: string;
      scope: 'turkiye' | 'dunya';
      shortSubtitle?: string;
      gradeTag?: string;
      categories?: string[];
      baseMapPresetId: CustomModuleBaseMapPresetId;
      customImageSrc?: string;
      customImageWidth?: number;
      customImageHeight?: number;
    }): AtlasModuleId => {
      const record = createCustomModuleRecord({
        ...params,
        existingModuleIds: allModules.map((m) => m.id),
      });
      setCustomModules((prev) => [...prev, record]);
      return record.module.id;
    },
    [allModules]
  );

  const handleUpdateCustomModule = useCallback(
    (
      moduleId: AtlasModuleId,
      patch: { title?: string; shortSubtitle?: string; gradeTag?: string }
    ) => {
      setCustomModules((prev) => updateCustomModuleRecord(prev, moduleId, patch));
    },
    []
  );

  const handleDeleteCustomModule = useCallback(
    (moduleId: AtlasModuleId) => {
      setCustomModules((prev) => deleteCustomModuleRecord(prev, moduleId));
      setAtlasCatalogOverrides((prev) => {
        if (!(moduleId in prev)) return prev;
        const copy = { ...prev };
        delete copy[moduleId];
        return copy;
      });
      if (activeAtlasModuleId === moduleId) {
        setActiveAtlasModuleId('turkiye-golleri');
        if (activeTab === 'atlas') {
          setActiveTab('turkiye');
        }
      }
    },
    [activeAtlasModuleId, activeTab]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('turkiye-akarsu-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('turkiye-akarsu-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const clean = sanitizeSiteTheme(siteTheme);
    const root = document.documentElement;
    root.style.setProperty('--site-bg', clean.background);
    root.style.setProperty('--site-card-bg', clean.card);
    root.style.setProperty('--site-heading-color', clean.heading);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', darkMode ? '#020617' : clean.background);
    }
    try {
      window.localStorage.setItem(
        SITE_THEME_STORAGE_KEY,
        serializeSiteTheme(clean)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [siteTheme, darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PUBLISHED_DEFAULTS_VERSION_STORAGE_KEY,
        PUBLISHED_DEFAULTS_VERSION
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        TEXT_OVERRIDES_STORAGE_KEY,
        serializeTextOverrides(textOverrides)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [textOverrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HIDDEN_BLOCKS_STORAGE_KEY,
        serializeHiddenBlocks(hiddenBlocks)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hiddenBlocks]);

  useEffect(() => {
    imageOverridesRef.current = imageOverrides;
    try {
      window.localStorage.setItem(
        IMAGE_OVERRIDES_STORAGE_KEY,
        serializeImageOverrides(imageOverrides)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [imageOverrides]);

  const buildCurrentLivePayload = useCallback(() => {
    const atlasEdits =
      typeof window !== 'undefined'
        ? parseCustomAtlasEdits(
            window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
          )
        : {};
    return {
      version: 1 as const,
      textOverrides,
      hiddenBlocks,
      imageOverrides,
      riverGeometry: savedGeometry,
      atlasEdits,
      riverCatalogOverrides,
      atlasCatalogOverrides,
      customModules,
      siteTheme,
    };
  }, [
    textOverrides,
    hiddenBlocks,
    imageOverrides,
    savedGeometry,
    riverCatalogOverrides,
    atlasCatalogOverrides,
    customModules,
    siteTheme,
    atlasEditsDirtyTick,
  ]);

  const executeLiveSiteStatePut = useCallback(
    async (
      payload: ReturnType<typeof buildCurrentLivePayload>
    ): Promise<LiveSyncPublishResult> => {
      const isPreviewHost =
        typeof window !== 'undefined' &&
        isPreviewHostname(window.location.hostname);
      if (!adminToken) {
        return {
          ok: false,
          destination: 'local-only',
          message:
            'Tarayıcıya kaydedildi. Canlı siteye yazmak için Yönetici Panelinden giriş yapın.',
        };
      }
      const snapshotJson = JSON.stringify(payload);
      setLiveSyncStatus((prev) => ({ ...prev, syncing: true, error: null }));
      try {
        const res = await fetch('/api/site-state', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: snapshotJson,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          configured?: boolean;
          updatedAtIso?: string;
          state?: LiveSiteState;
          errorCode?: string;
          message?: string;
        };
        if (!res.ok) {
          skipAutoSyncSnapshotRef.current = null;
          const errMessage =
            data.message ?? 'Canlı veritabanına kaydedilirken bir hata oluştu.';
          setLiveSyncStatus((prev) => ({
            ...prev,
            configured:
              data.errorCode === 'kv_not_configured' ? false : prev.configured,
            syncing: false,
            error: errMessage,
          }));
          return {
            ok: false,
            destination: 'local-only',
            message: `Tarayıcıya kaydedildi ancak canlı sunucuya gönderilemedi: ${errMessage}`,
          };
        }

        const syncedAtIso = data.updatedAtIso ?? new Date().toISOString();
        try {
          window.localStorage.setItem(LIVE_SYNC_CONFIRMED_AT_STORAGE_KEY, syncedAtIso);
        } catch {
          // Ignore storage quota errors
        }

        // If backend externalized inline data:image/... URIs into compact /api/media/<id> URLs,
        // adopt the compact URLs locally so localStorage never bloats or hits quota limits.
        if (data.state) {
          const canonicalSnapshot = JSON.stringify({
            version: 1,
            textOverrides: data.state.textOverrides,
            hiddenBlocks: data.state.hiddenBlocks,
            imageOverrides: data.state.imageOverrides,
            riverGeometry: data.state.riverGeometry,
            atlasEdits: data.state.atlasEdits,
            riverCatalogOverrides: data.state.riverCatalogOverrides,
            atlasCatalogOverrides: data.state.atlasCatalogOverrides,
            customModules: data.state.customModules,
            ...(data.state.siteTheme ? { siteTheme: data.state.siteTheme } : {}),
          });
          skipAutoSyncSnapshotRef.current = canonicalSnapshot;
          if (
            JSON.stringify(data.state.imageOverrides) !==
            JSON.stringify(payload.imageOverrides)
          ) {
            imageOverridesRef.current = data.state.imageOverrides;
            setImageOverrides(data.state.imageOverrides);
          }
          if (
            JSON.stringify(data.state.customModules) !==
            JSON.stringify(payload.customModules)
          ) {
            setCustomModules(data.state.customModules);
          }
        } else {
          skipAutoSyncSnapshotRef.current = snapshotJson;
        }

        setLiveSyncStatus({
          configured: true,
          syncing: false,
          lastSyncedAtIso: syncedAtIso,
          error: null,
        });
        if (isPreviewHost) {
          return {
            ok: true,
            destination: 'preview',
            updatedAtIso: syncedAtIso,
            message:
              'Önizleme ortamına kaydedildi. Canlı harita.men sitesine yansıması için düzenlemeyi doğrudan harita.men Admin Panelinden yapın.',
          };
        }
        return {
          ok: true,
          destination: 'live',
          updatedAtIso: syncedAtIso,
          message:
            'Canlı siteye kaydedildi! Tüm ziyaretçilere anında yansıyacaktır.',
        };
      } catch {
        skipAutoSyncSnapshotRef.current = null;
        setLiveSyncStatus((prev) => ({
          ...prev,
          syncing: false,
          error: 'Canlı sunucuya bağlanılamadı.',
        }));
        return {
          ok: false,
          destination: 'local-only',
          message:
            'Tarayıcıya kaydedildi ancak canlı sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
        };
      }
    },
    [adminToken]
  );

  const publishLiveSiteState = useCallback(
    async (
      overridePayload?: ReturnType<typeof buildCurrentLivePayload>
    ): Promise<LiveSyncPublishResult> => {
      const payload = overridePayload ?? buildCurrentLivePayload();
      if (syncInFlightRef.current) {
        queuedSyncPayloadRef.current = payload;
        return new Promise<LiveSyncPublishResult>((resolve) => {
          queuedSyncResolversRef.current.push(resolve);
        });
      }

      syncInFlightRef.current = true;
      let latestResult = await executeLiveSiteStatePut(payload);

      while (queuedSyncPayloadRef.current) {
        const nextPayload = queuedSyncPayloadRef.current as ReturnType<
          typeof buildCurrentLivePayload
        >;
        const resolvers = queuedSyncResolversRef.current;
        queuedSyncPayloadRef.current = null;
        queuedSyncResolversRef.current = [];
        latestResult = await executeLiveSiteStatePut(nextPayload);
        for (const resolve of resolvers) {
          resolve(latestResult);
        }
      }

      syncInFlightRef.current = false;
      return latestResult;
    },
    [buildCurrentLivePayload, executeLiveSiteStatePut]
  );

  // Hydrate published live state from Cloudflare KV / backend on startup
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    (async () => {
      try {
        const res = await fetch('/api/site-state', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as LiveSiteStateApiResponse;
        if (cancelled) return;

        setLiveSyncStatus((prev) => ({
          ...prev,
          configured: Boolean(data.configured),
          lastSyncedAtIso: data.updatedAtIso ?? null,
          error: null,
        }));

        const localConfirmedSyncIso =
          typeof window !== 'undefined'
            ? window.localStorage.getItem(LIVE_SYNC_CONFIRMED_AT_STORAGE_KEY)
            : null;

        if (
          data.state &&
          shouldApplyRemoteSiteState(
            data.state.updatedAtIso,
            PUBLISHED_DEFAULTS_VERSION,
            { localConfirmedSyncIso }
          )
        ) {
          const remote = data.state;
          skipAutoSyncSnapshotRef.current = JSON.stringify({
            version: 1,
            textOverrides: remote.textOverrides,
            hiddenBlocks: remote.hiddenBlocks,
            imageOverrides: remote.imageOverrides,
            riverGeometry: remote.riverGeometry,
            atlasEdits: remote.atlasEdits,
            riverCatalogOverrides: remote.riverCatalogOverrides,
            atlasCatalogOverrides: remote.atlasCatalogOverrides,
            customModules: remote.customModules,
            ...(remote.siteTheme ? { siteTheme: remote.siteTheme } : {}),
          });
          imageOverridesRef.current = remote.imageOverrides;
          setTextOverrides(remote.textOverrides);
          setHiddenBlocks(remote.hiddenBlocks);
          setImageOverrides(remote.imageOverrides);
          setSavedGeometry(remote.riverGeometry);
          setCustomGeometry(remote.riverGeometry);
          setRiverCatalogOverrides(remote.riverCatalogOverrides);
          setAtlasCatalogOverrides(remote.atlasCatalogOverrides);
          setCustomModules(remote.customModules);
          if (remote.siteTheme) {
            setSiteTheme(sanitizeSiteTheme(remote.siteTheme));
          }
          try {
            window.localStorage.setItem(
              CUSTOM_MAP_STORAGE_KEY,
              JSON.stringify(remote.riverGeometry)
            );
            window.localStorage.setItem(
              ATLAS_PINS_STORAGE_KEY,
              JSON.stringify(remote.atlasEdits)
            );
            window.localStorage.setItem(
              LIVE_SYNC_CONFIRMED_AT_STORAGE_KEY,
              remote.updatedAtIso
            );
          } catch {
            // Ignore storage quota errors
          }
          setLiveAtlasSyncVersion((v) => v + 1);
        }
      } catch {
        // Fallback silently to built-in defaults + localStorage
      } finally {
        window.clearTimeout(timeoutId);
        hasHydratedRemoteRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  // Auto-publish changes to live Cloudflare KV whenever an authenticated admin edits content
  useEffect(() => {
    if (!isAdminAuthenticated || !adminToken) return;
    if (liveSyncStatus.configured !== true) return;
    if (!hasHydratedRemoteRef.current) return;

    const currentPayload = buildCurrentLivePayload();
    const currentSnapshot = JSON.stringify(currentPayload);
    if (skipAutoSyncSnapshotRef.current === currentSnapshot) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (skipAutoSyncSnapshotRef.current === currentSnapshot) {
        return;
      }
      skipAutoSyncSnapshotRef.current = currentSnapshot;
      void publishLiveSiteState(currentPayload).then((res) => {
        if (!res.ok) {
          skipAutoSyncSnapshotRef.current = null;
        }
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    isAdminAuthenticated,
    adminToken,
    liveSyncStatus.configured,
    buildCurrentLivePayload,
    publishLiveSiteState,
  ]);

  const handleSaveTextOverride = useCallback((key: string, nextValue: string) => {
    setTextOverrides((prev) => ({ ...prev, [key]: nextValue }));
  }, []);

  const handleRemoveTextOverride = useCallback((key: string) => {
    setTextOverrides((prev) => {
      if (!(key in prev)) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }, []);

  const handleSaveImageOverride = useCallback(
    async (
      key: string,
      src: string,
      label?: string
    ): Promise<LiveSyncPublishResult> => {
      const nextImages: ImageOverrideMap = {
        ...imageOverridesRef.current,
        [key]: label ? { src, label } : { src },
      };
      imageOverridesRef.current = nextImages;
      setImageOverrides(nextImages);
      const freshPayload = {
        ...buildCurrentLivePayload(),
        imageOverrides: nextImages,
      };
      skipAutoSyncSnapshotRef.current = JSON.stringify(freshPayload);
      return publishLiveSiteState(freshPayload);
    },
    [buildCurrentLivePayload, publishLiveSiteState]
  );

  const handleRemoveImageOverride = useCallback(
    async (key: string): Promise<LiveSyncPublishResult> => {
      const current = imageOverridesRef.current;
      if (!(key in current)) {
        return {
          ok: true,
          destination: 'local-only',
          message: 'Değişiklik bulunamadı.',
        };
      }
      const nextImages: ImageOverrideMap = { ...current };
      delete nextImages[key];
      imageOverridesRef.current = nextImages;
      setImageOverrides(nextImages);
      const freshPayload = {
        ...buildCurrentLivePayload(),
        imageOverrides: nextImages,
      };
      skipAutoSyncSnapshotRef.current = JSON.stringify(freshPayload);
      return publishLiveSiteState(freshPayload);
    },
    [buildCurrentLivePayload, publishLiveSiteState]
  );

  const handleHideBlock = useCallback((key: string, label: string) => {
    setHiddenBlocks((prev) => ({ ...prev, [key]: label }));
  }, []);

  const handleRestoreBlock = useCallback((key: string) => {
    setHiddenBlocks((prev) => {
      if (!(key in prev)) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }, []);

  const handleResetAllTextOverrides = useCallback(() => {
    setTextOverrides({});
    setHiddenBlocks({});
    setImageOverrides({});
    try {
      window.localStorage.removeItem(TEXT_OVERRIDES_STORAGE_KEY);
      window.localStorage.removeItem(HIDDEN_BLOCKS_STORAGE_KEY);
      window.localStorage.removeItem(IMAGE_OVERRIDES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSaveGeometry = useCallback(async (): Promise<LiveSyncPublishResult> => {
    try {
      window.localStorage.setItem(
        CUSTOM_MAP_STORAGE_KEY,
        JSON.stringify(customGeometry)
      );
      setSavedGeometry(customGeometry);
    } catch {
      // Ignore storage quota errors
    }
    const freshPayload = {
      ...buildCurrentLivePayload(),
      riverGeometry: customGeometry,
    };
    return publishLiveSiteState(freshPayload);
  }, [customGeometry, buildCurrentLivePayload, publishLiveSiteState]);

  const handleAtlasEditsPersisted = useCallback(async (): Promise<LiveSyncPublishResult> => {
    setAtlasEditsDirtyTick((v) => v + 1);
    const freshAtlasEdits =
      typeof window !== 'undefined'
        ? parseCustomAtlasEdits(
            window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
          )
        : {};
    const freshPayload = {
      ...buildCurrentLivePayload(),
      atlasEdits: freshAtlasEdits,
    };
    return publishLiveSiteState(freshPayload);
  }, [buildCurrentLivePayload, publishLiveSiteState]);

  const handleUpdateGeometry = useCallback(
    (riverId: string, next: RiverGeometry, recordHistory = true) => {
      setCustomGeometry((prev) => {
        if (recordHistory) {
          setGeometryUndoStack((stack) => [...stack.slice(-24), prev]);
        }
        return { ...prev, [riverId]: next };
      });
    },
    []
  );

  const handleUndoGeometry = useCallback(() => {
    setGeometryUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setCustomGeometry(previous);
      return stack.slice(0, -1);
    });
  }, []);

  const handleResetRiverGeometry = useCallback((riverId: string) => {
    setCustomGeometry((prev) => {
      setGeometryUndoStack((stack) => [...stack.slice(-24), prev]);
      const copy = { ...prev };
      delete copy[riverId];
      return copy;
    });
  }, []);

  const handleResetAllGeometry = useCallback(() => {
    setCustomGeometry((prev) => {
      setGeometryUndoStack((stack) => [...stack.slice(-24), prev]);
      return {};
    });
  }, []);

  const handleImportGeometryJson = useCallback((jsonText: string): boolean => {
    const parsed = parseCustomGeometry(jsonText);
    if (Object.keys(parsed).length === 0) return false;
    setCustomGeometry((prev) => {
      setGeometryUndoStack((stack) => [...stack.slice(-24), prev]);
      return { ...prev, ...parsed };
    });
    return true;
  }, []);

  const handleOpenAtlasModule = useCallback((moduleId: AtlasModuleId) => {
    if (moduleId === 'turkiye-akarsulari') {
      setPracticeRiverIds(null);
      setGameBasin('tumu');
      setGameMode('eslestirme');
      setActiveTab('oyun');
    } else {
      setAtlasInitialMode('eslestirme');
      setActiveAtlasModuleId(moduleId);
      setActiveTab('atlas');
    }
    scrollAppToTop();
  }, [scrollAppToTop]);

  const handleAdminAuthenticated = useCallback(
    (token: string, source: AdminPinSource) => {
      setAdminToken(token);
      setAdminPinSource(source);
    },
    []
  );

  const handleAdminLogout = useCallback(async () => {
    const token = adminToken;
    setAdminToken(null);
    setTextEditMode(false);
    setGameMode((prev) => (prev === 'duzenle' ? 'eslestirme' : prev));
    setAtlasInitialMode('eslestirme');
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
  }, [adminToken]);

  const handleStartPageEditOnTab = useCallback(
    (tab: PlatformTab) => {
      if (!isAdminAuthenticated) return;
      setActiveTab(tab);
      setTextEditMode(true);
      scrollAppToTop();
    },
    [isAdminAuthenticated, scrollAppToTop]
  );

  const handleStartPageEditOnModule = useCallback(
    (moduleId: AtlasModuleId) => {
      if (!isAdminAuthenticated) return;
      handleOpenAtlasModule(moduleId);
      setTextEditMode(true);
    },
    [isAdminAuthenticated, handleOpenAtlasModule]
  );

  const handleOpenMapEditorForModule = useCallback(
    (moduleId: AtlasModuleId) => {
      if (!isAdminAuthenticated) return;
      setTextEditMode(false);
      if (moduleId === 'turkiye-akarsulari') {
        setPracticeRiverIds(null);
        setGameBasin('tumu');
        setGameMode('duzenle');
        setActiveTab('oyun');
      } else {
        setAtlasInitialMode('duzenle');
        setActiveAtlasModuleId(moduleId);
        setActiveTab('atlas');
      }
      scrollAppToTop();
    },
    [isAdminAuthenticated, scrollAppToTop]
  );

  const handleRestoreAdminBackup = useCallback(
    (backup: {
      textOverrides: TextOverrideMap;
      hiddenBlocks: HiddenBlockMap;
      imageOverrides: ImageOverrideMap;
      riverGeometry: Record<string, RiverGeometry>;
    }) => {
      setTextOverrides(backup.textOverrides);
      setHiddenBlocks(backup.hiddenBlocks);
      setImageOverrides(backup.imageOverrides);
      setCustomGeometry(backup.riverGeometry);
      setSavedGeometry(backup.riverGeometry);
      try {
        window.localStorage.setItem(
          CUSTOM_MAP_STORAGE_KEY,
          JSON.stringify(backup.riverGeometry)
        );
      } catch {
        // Ignore storage errors
      }
      setLiveAtlasSyncVersion((v) => v + 1);
      setAtlasEditsDirtyTick((v) => v + 1);
    },
    []
  );

  const handleStartGame = useCallback((basin: BasinFilter = 'tumu') => {
    setPracticeRiverIds(null);
    setGameBasin(basin);
    setGameMode('eslestirme');
    setGameResetSignal((n) => n + 1);
    setActiveTab('oyun');
  }, []);

  const handleExploreRiver = useCallback((riverId: string) => {
    setPracticeRiverIds(null);
    setGameBasin('tumu');
    setExploreRiverId(riverId);
    setGameMode('kesif');
    setActiveTab('oyun');
  }, []);

  const handleCompleteUnit = useCallback((unitId: string, riverIds: string[]) => {
    setProgress((prev) => {
      const units = prev.completedUnitIds.includes(unitId)
        ? prev.completedUnitIds
        : [...prev.completedUnitIds, unitId];
      const masteredSet = new Set([...prev.masteredRiverIds, ...riverIds]);
      return {
        ...prev,
        completedUnitIds: units,
        masteredRiverIds: Array.from(masteredSet),
      };
    });
  }, []);

  const handleRecordMastery = useCallback((riverId: string) => {
    setProgress((prev) => {
      if (prev.masteredRiverIds.includes(riverId)) return prev;
      return {
        ...prev,
        masteredRiverIds: [...prev.masteredRiverIds, riverId],
      };
    });
  }, []);

  const handleRecordMiss = useCallback((riverId: string) => {
    setProgress((prev) => ({
      ...prev,
      missedRiverCounts: {
        ...prev.missedRiverCounts,
        [riverId]: (prev.missedRiverCounts[riverId] ?? 0) + 1,
      },
    }));
  }, []);

  const handleGameSessionComplete = useCallback(
    (result: GameSessionResult, matchedIds: string[]) => {
      setProgress((prev) => {
        const mastered = new Set([...prev.masteredRiverIds, ...matchedIds]);
        return {
          ...prev,
          masteredRiverIds: Array.from(mastered),
          gameHistory: [result, ...prev.gameHistory].slice(0, 30),
        };
      });
    },
    []
  );

  const handlePracticeWeakRivers = useCallback((riverIds: string[]) => {
    setPracticeRiverIds(riverIds);
    setGameBasin('tumu');
    setGameMode('eslestirme');
    setGameResetSignal((n) => n + 1);
    setActiveTab('oyun');
  }, []);

  const handleStartBasinGame = useCallback(
    (basin: BasinId) => {
      handleStartGame(basin);
    },
    [handleStartGame]
  );

  const handleResetProgress = useCallback(() => {
    setProgress(DEFAULT_USER_PROGRESS);
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  const rotatedShellStyle = mobileLandscape.isAutoRotatedLandscape
    ? {
        position: 'fixed' as const,
        top: 0,
        left: 0,
        width: `${mobileLandscape.stageWidth}px`,
        height: `${mobileLandscape.stageHeight}px`,
        transformOrigin: 'top left',
        transform: 'rotate(90deg) translateY(-100%)',
        overflowY: 'auto' as const,
        overflowX: 'hidden' as const,
      }
    : undefined;

  return (
    <MobileLandscapeContext.Provider value={mobileLandscape}>
      {confettiBurstKey > 0 && (
        <Suspense fallback={null}>
          <ConfettiBurst burstKey={confettiBurstKey} />
        </Suspense>
      )}
      <div
        ref={shellRef}
        data-site-ground="true"
        data-mobile-landscape={mobileLandscape.isMobileLandscape ? 'true' : 'false'}
        data-auto-rotated={mobileLandscape.isAutoRotatedLandscape ? 'true' : 'false'}
        style={rotatedShellStyle}
        className={`flex flex-col bg-[#e0e2e5] text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
          mobileLandscape.isAutoRotatedLandscape ? '' : 'min-h-screen'
        }`}
      >
        <Navbar
          modules={allModules}
          activeTab={activeTab}
          activeAtlasModuleId={activeAtlasModuleId}
          darkMode={darkMode}
          isAdminAuthenticated={isAdminAuthenticated}
          textEditMode={isAdminAuthenticated && textEditMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onToggleTextEditMode={() => {
            if (!isAdminAuthenticated) {
              setActiveTab('admin');
              scrollAppToTop();
              return;
            }
            setTextEditMode((v) => !v);
          }}
          onNavigate={(tab) => {
            if (tab === 'admin') {
              setTextEditMode(false);
            }
            setActiveTab(tab);
            scrollAppToTop();
          }}
          onOpenAtlasModule={handleOpenAtlasModule}
        />

        <PageTextEditorController
          isEditMode={isAdminAuthenticated && textEditMode && activeTab !== 'admin'}
          adminToken={adminToken}
          scopeKey={
            activeTab === 'atlas' ? `atlas:${activeAtlasModuleId}` : activeTab
          }
          overrides={textOverrides}
          hiddenBlocks={hiddenBlocks}
          imageOverrides={imageOverrides}
          onExitEditMode={() => setTextEditMode(false)}
          onOpenAdminPanel={() => {
            setTextEditMode(false);
            setActiveTab('admin');
            scrollAppToTop();
          }}
          onSaveOverride={handleSaveTextOverride}
          onRemoveOverride={handleRemoveTextOverride}
          onSaveImageOverride={handleSaveImageOverride}
          onRemoveImageOverride={handleRemoveImageOverride}
          onHideBlock={handleHideBlock}
          onRestoreBlock={handleRestoreBlock}
          onResetAll={handleResetAllTextOverrides}
        />

        <main className="flex-1">
          {activeTab === 'anasayfa' && (
            <HomePageView
              modules={allModules}
              imageOverrides={imageOverrides}
              onOpenAtlasModule={handleOpenAtlasModule}
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                scrollAppToTop();
              }}
            />
          )}

          <Suspense
            fallback={
              <div className="mx-auto flex min-h-[45vh] max-w-[1440px] items-center justify-center px-4 py-12">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
                  <span>Modül yükleniyor...</span>
                </div>
              </div>
            }
          >
          {activeTab === 'turkiye' && (
            <TurkeyHubView
              modules={allModules}
              imageOverrides={imageOverrides}
              progress={progress}
              onOpenAtlasModule={handleOpenAtlasModule}
            />
          )}

          {activeTab === 'dunya' && (
            <WorldHubView
              modules={allModules}
              imageOverrides={imageOverrides}
              onOpenAtlasModule={handleOpenAtlasModule}
            />
          )}

          {activeTab === 'atlas' && (() => {
            const activeModule =
              allModulesById[activeAtlasModuleId] ??
              ATLAS_MODULES_BY_ID['turkiye-golleri'];
            return (
              <AtlasModuleView
                key={activeModule.id}
                module={activeModule}
                allModules={allModules}
                customMapConfig={customMapConfigsById[activeModule.id]}
                catalogOverride={
                  atlasCatalogOverrides[activeModule.id] ??
                  EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE
                }
                onAddAtlasItem={handleAddAtlasItem}
                onUpdateAtlasItemMeta={handleUpdateAtlasItemMeta}
                onDeleteAtlasItem={handleDeleteAtlasItem}
                onRestoreDeletedAtlasItems={handleRestoreDeletedAtlasItems}
                isAdminAuthenticated={isAdminAuthenticated}
                initialMode={atlasInitialMode}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onPerfectCelebration={triggerPerfectCelebration}
                onBackHome={() => {
                  setActiveTab(activeModule.scope === 'turkiye' ? 'turkiye' : 'dunya');
                  scrollAppToTop();
                }}
                onSelectModule={handleOpenAtlasModule}
                onOpenAdminPanel={() => {
                  setActiveTab('admin');
                  scrollAppToTop();
                }}
                liveSyncRevision={liveAtlasSyncVersion}
                onAtlasEditsPersisted={handleAtlasEditsPersisted}
              />
            );
          })()}

          {activeTab === 'ogrenme' && (
            <LearningPathView
              progress={progress}
              customGeometry={customGeometry}
              onStartGame={handleStartGame}
              onCompleteUnit={handleCompleteUnit}
              onInspectRiverInExplore={handleExploreRiver}
            />
          )}

          {activeTab === 'oyun' && (
            <>
              <GameArenaView
                rivers={effectiveRivers}
                deletedRiversCount={riverCatalogOverrides.deletedIds.length}
                onAddRiver={handleAddRiver}
                onUpdateRiverMeta={handleUpdateRiverMeta}
                onDeleteRiver={handleDeleteRiver}
                onRestoreDeletedRivers={handleRestoreDeletedRivers}
                initialBasin={gameBasin}
                initialMode={gameMode}
                initialExploreRiverId={exploreRiverId}
                practiceRiverIds={practiceRiverIds}
                resetSignal={gameResetSignal}
                darkMode={darkMode}
                soundEnabled={soundEnabled}
                customGeometry={customGeometry}
                canUndoGeometry={geometryUndoStack.length > 0}
                hasUnsavedGeometry={hasUnsavedGeometry}
                isAdminAuthenticated={isAdminAuthenticated}
                onOpenAdminPanel={() => {
                  setActiveTab('admin');
                  scrollAppToTop();
                }}
                onUpdateGeometry={handleUpdateGeometry}
                onSaveGeometry={handleSaveGeometry}
                onUndoGeometry={handleUndoGeometry}
                onResetRiverGeometry={handleResetRiverGeometry}
                onResetAllGeometry={handleResetAllGeometry}
                onImportGeometryJson={handleImportGeometryJson}
                onToggleDarkMode={() => setDarkMode((d) => !d)}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onPerfectCelebration={triggerPerfectCelebration}
                onClearPracticeList={() => setPracticeRiverIds(null)}
                onSessionComplete={handleGameSessionComplete}
                onRecordMiss={handleRecordMiss}
                onRecordMastery={handleRecordMastery}
              />
              {!mobileLandscape.isMobileLandscape && (
                <RiverGuideView
                  rivers={effectiveRivers}
                  embedded
                  masteredRiverIds={progress.masteredRiverIds}
                  onExploreOnMap={(riverId) => {
                    handleExploreRiver(riverId);
                    scrollAppToTop();
                  }}
                />
              )}
            </>
          )}

          {activeTab === 'rehber' && (
            <RiverGuideView
              rivers={effectiveRivers}
              masteredRiverIds={progress.masteredRiverIds}
              onExploreOnMap={handleExploreRiver}
            />
          )}

          {activeTab === 'ilerleme' && (
            <ProgressView
              progress={progress}
              onPracticeWeakRivers={handlePracticeWeakRivers}
              onStartBasinGame={handleStartBasinGame}
              onResetProgress={handleResetProgress}
            />
          )}

          {activeTab === 'admin' &&
            (!isAdminAuthenticated ? (
              <AdminPinGate
                onAuthenticated={handleAdminAuthenticated}
                onCancel={() => {
                  setActiveTab('anasayfa');
                  scrollAppToTop();
                }}
              />
            ) : (
              <AdminPanelView
                modules={allModules}
                adminToken={adminToken}
                pinSource={adminPinSource}
                textOverrides={textOverrides}
                hiddenBlocks={hiddenBlocks}
                imageOverrides={imageOverrides}
                riverGeometry={savedGeometry}
                siteTheme={siteTheme}
                onUpdateSiteTheme={(next) => setSiteTheme(sanitizeSiteTheme(next))}
                onResetSiteTheme={() => setSiteTheme({ ...DEFAULT_SITE_THEME })}
                onStartPageEditOnTab={handleStartPageEditOnTab}
                onStartPageEditOnModule={handleStartPageEditOnModule}
                onOpenMapEditorForModule={handleOpenMapEditorForModule}
                onCreateCustomModule={handleCreateCustomModule}
                onUpdateCustomModule={handleUpdateCustomModule}
                onDeleteCustomModule={handleDeleteCustomModule}
                onSaveTextOverride={handleSaveTextOverride}
                onRemoveTextOverride={handleRemoveTextOverride}
                onSaveImageOverride={handleSaveImageOverride}
                onRemoveImageOverride={handleRemoveImageOverride}
                onRestoreHiddenBlock={handleRestoreBlock}
                onResetAllPageEdits={handleResetAllTextOverrides}
                onResetRiverGeometryAll={() => {
                  setCustomGeometry({});
                  setSavedGeometry({});
                  try {
                    window.localStorage.removeItem(CUSTOM_MAP_STORAGE_KEY);
                  } catch {
                    // Ignore storage errors
                  }
                }}
                onRestoreBackup={handleRestoreAdminBackup}
                onAtlasEditsChanged={() => {
                  setLiveAtlasSyncVersion((v) => v + 1);
                  setAtlasEditsDirtyTick((v) => v + 1);
                }}
                liveSyncStatus={liveSyncStatus}
                onPublishLiveSiteState={async () => {
                  const res = await publishLiveSiteState();
                  return res.ok;
                }}
                onLogout={handleAdminLogout}
              />
            ))}
          </Suspense>
        </main>

        <footer
          data-section-key="global:footer"
          data-section-label="Alt Bilgi (Footer)"
          className={`${
            mobileLandscape.isMobileLandscape ? 'mt-4' : 'mt-12 pb-16 md:pb-0'
          } border-t border-slate-300/90 bg-white dark:border-slate-800 dark:bg-slate-950`}
        >
          <div
            className={`mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 ${
              mobileLandscape.isMobileLandscape
                ? 'px-3 py-2.5'
                : 'px-4 py-5 sm:px-6 lg:px-8'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <p>
                Coğrafya Atlası · Lise Coğrafya Eğitim Platformu (40 Akarsu, Türkiye ve Dünya Coğrafyası Modülleri · TYT / AYT)
              </p>
              <a
                href="mailto:kamurangunes@gmail.com"
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>kamurangunes@gmail.com</span>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('anasayfa');
                  scrollAppToTop();
                }}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Anasayfa
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('turkiye');
                  scrollAppToTop();
                }}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Türkiye
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('dunya');
                  scrollAppToTop();
                }}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Dünya
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('ilerleme');
                  scrollAppToTop();
                }}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                İlerleme
              </button>
              <button
                type="button"
                onClick={() => {
                  setTextEditMode(false);
                  setActiveTab('admin');
                  scrollAppToTop();
                }}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>
        </footer>

        {/* Mobile Portrait Bottom Quick-Navigation Bar */}
        {!mobileLandscape.isMobileLandscape && !(isAdminAuthenticated && textEditMode) && (
          <nav
            aria-label="Alt mobil gezinme"
            data-testid="mobile-bottom-nav"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95"
          >
            <div className="grid grid-cols-3">
              {(
                [
                  {
                    id: 'anasayfa' as PlatformTab,
                    label: 'Anasayfa',
                    icon: Home,
                    active: activeTab === 'anasayfa',
                  },
                  {
                    id: 'turkiye' as PlatformTab,
                    label: 'Türkiye',
                    icon: MapIcon,
                    active:
                      activeTab === 'turkiye' ||
                      activeTab === 'oyun' ||
                      (activeTab === 'atlas' &&
                        allModulesById[activeAtlasModuleId]?.scope === 'turkiye'),
                  },
                  {
                    id: 'dunya' as PlatformTab,
                    label: 'Dünya',
                    icon: Globe2,
                    active:
                      activeTab === 'dunya' ||
                      (activeTab === 'atlas' &&
                        allModulesById[activeAtlasModuleId]?.scope === 'dunya'),
                  },
                ]
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      scrollAppToTop();
                    }}
                    aria-current={item.active ? 'page' : undefined}
                    className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      item.active
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${item.active ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </MobileLandscapeContext.Provider>
  );
}
