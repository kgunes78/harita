import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  GitBranch,
  GraduationCap,
  GripVertical,
  Lightbulb,
  MapPin,
  Maximize2,
  Minimize2,
  Pencil,
  PenTool,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AtlasEntry,
  AtlasFeatureOverride,
  AtlasModuleData,
  AtlasModuleId,
  AtlasModuleMapConfig,
  BuiltInAtlasModuleId,
  GameMode,
} from '../types/geography';
import { ATLAS_MODULES } from '../data/atlasModules';
import { ATLAS_MAP_CONFIGS } from '../data/atlasMapFeatures';
import { getOsymQuestionsForModule } from '../data/osymQuestions';
import { MAP_IMAGE_HEIGHT, MAP_IMAGE_WIDTH } from '../data/riverMapGeometry';
import {
  ATLAS_PINS_STORAGE_KEY,
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
  getEffectiveAtlasFeature,
  parseCustomAtlasEdits,
  removeAtlasLineBranch,
  scaleAtlasZoneByFactor,
  subdivideLongestAtlasLine,
  updateAtlasZoneAt,
} from '../utils/atlasMapEngine';
import {
  buildCalloutColorMap,
  buildStrokeColorMap,
  computeBalancedSideRailMetrics,
  computeMaxPerSideForMapHeight,
  distributeChoicesAroundMap,
  getCalloutColor,
} from '../utils/calloutPalette';
import {
  DEFAULT_MAP_TIMER_SECONDS,
  calculateAccuracy,
  calculateGameScore,
  formatTimer,
  getInitialTimerSeconds,
} from '../utils/gameEngine';
import { getAtlasEntryPhoto } from '../utils/landformMedia';
import {
  getPastelButtonClass,
  type PastelTone,
} from '../utils/pastelButtons';
import { playTone } from '../utils/sound';
import {
  isPerfectMatchingSuccess,
  isPerfectQuizSuccess,
} from '../utils/celebration';
import {
  EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE,
  buildEffectiveAtlasData,
  getDefaultShapeForModule,
  type AtlasEntryMetaPatch,
  type AtlasModuleCatalogOverride,
} from '../utils/mapCatalogOverrides';
import { CalloutArmStage, ColoredChoiceChip } from './CalloutArmStage';
import {
  InteractiveAtlasMap,
  type AtlasLinearEditorTool,
} from './InteractiveAtlasMap';
import { useMobileLandscapeContext } from '../hooks/useMobileLandscape';

interface AtlasModuleViewProps {
  module: AtlasModuleData;
  allModules?: AtlasModuleData[];
  customMapConfig?: AtlasModuleMapConfig;
  catalogOverride?: AtlasModuleCatalogOverride;
  onAddAtlasItem?: (
    moduleId: string,
    params: {
      name: string;
      category: string;
      region?: string;
      shape: 'zone' | 'line' | 'point';
    }
  ) => string | null;
  onUpdateAtlasItemMeta?: (
    moduleId: string,
    entryId: string,
    patch: AtlasEntryMetaPatch
  ) => void;
  onDeleteAtlasItem?: (moduleId: string, entryId: string) => void;
  onRestoreDeletedAtlasItems?: (moduleId: string) => void;
  isAdminAuthenticated?: boolean;
  initialMode?: GameMode;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onPerfectCelebration?: () => void;
  onBackHome: () => void;
  onSelectModule: (moduleId: AtlasModuleId) => void;
  onOpenExamCenter?: () => void;
  onOpenAdminPanel?: () => void;
  liveSyncRevision?: number;
  onAtlasEditsPersisted?: () => void;
}

const MODE_LABELS: { id: GameMode; label: string; icon: typeof Compass }[] = [
  { id: 'eslestirme', label: 'Eşleştirme', icon: Sparkles },
  { id: 'haritada-bul', label: 'Haritada Bul', icon: Target },
  { id: 'kesif', label: 'Keşif Modu', icon: Compass },
  { id: 'duzenle', label: 'Harita Düzenle', icon: Pencil },
];

export function AtlasModuleView({
  module,
  allModules = ATLAS_MODULES,
  customMapConfig,
  catalogOverride = EMPTY_ATLAS_MODULE_CATALOG_OVERRIDE,
  onAddAtlasItem,
  onUpdateAtlasItemMeta,
  onDeleteAtlasItem,
  onRestoreDeletedAtlasItems,
  isAdminAuthenticated = false,
  initialMode = 'eslestirme',
  soundEnabled = true,
  onToggleSound,
  onPerfectCelebration,
  onBackHome,
  onSelectModule,
  onOpenExamCenter,
  onOpenAdminPanel,
  liveSyncRevision = 0,
  onAtlasEditsPersisted,
}: AtlasModuleViewProps) {
  const { isMobileLandscape } = useMobileLandscapeContext();
  const baseMapConfig =
    customMapConfig ??
    (module.id !== 'turkiye-akarsulari'
      ? ATLAS_MAP_CONFIGS[module.id as Exclude<BuiltInAtlasModuleId, 'turkiye-akarsulari'>]
      : undefined);

  const effectiveAtlasData = useMemo(() => {
    if (!baseMapConfig) {
      return {
        entries: module.entries,
        categories: module.categories,
        mapConfig: undefined,
      };
    }
    return buildEffectiveAtlasData(module, baseMapConfig, catalogOverride);
  }, [module, baseMapConfig, catalogOverride]);

  const effectiveEntries = effectiveAtlasData.entries;
  const effectiveCategories = effectiveAtlasData.categories;
  const mapConfig = effectiveAtlasData.mapConfig;

  const [mode, setMode] = useState<GameMode>(() =>
    initialMode === 'duzenle' && !isAdminAuthenticated ? 'eslestirme' : initialMode
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [learnedIds, setLearnedIds] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (initialMode === 'duzenle' && isAdminAuthenticated) {
      setMode('duzenle');
    }
  }, [initialMode, isAdminAuthenticated]);

  useEffect(() => {
    if (!isAdminAuthenticated && mode === 'duzenle') {
      setMode('eslestirme');
    }
  }, [isAdminAuthenticated, mode]);

  // Interactive Map Game State
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set());
  const [selectedListEntryId, setSelectedListEntryId] = useState<string | null>(null);
  const [selectedPinEntryId, setSelectedPinEntryId] = useState<string | null>(null);
  const [wrongPinEntryId, setWrongPinEntryId] = useState<string | null>(null);
  const [hoveredEntryId, setHoveredEntryId] = useState<string | null>(null);
  const [exploreEntryId, setExploreEntryId] = useState<string>(
    () => effectiveEntries[0]?.id ?? ''
  );
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MAP_TIMER_SECONDS);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Target queue for "Haritada Bul" mode
  const [findTargetId, setFindTargetId] = useState<string | null>(
    () => effectiveEntries[0]?.id ?? null
  );

  // Fine-tuning map editor state (pins, areal zones, linear vertices) + explicit Save Changes button
  const [savedEdits, setSavedEdits] = useState<Record<string, AtlasFeatureOverride>>(() => {
    if (typeof window === 'undefined') return {};
    const store = parseCustomAtlasEdits(
      window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
    );
    return store[module.id] ?? {};
  });
  const [draftEdits, setDraftEdits] =
    useState<Record<string, AtlasFeatureOverride>>(savedEdits);
  const [editUndoStack, setEditUndoStack] = useState<
    Record<string, AtlasFeatureOverride>[]
  >([]);

  useEffect(() => {
    if (liveSyncRevision <= 0 || typeof window === 'undefined') return;
    const store = parseCustomAtlasEdits(
      window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
    );
    const nextSaved = store[module.id] ?? {};
    setSavedEdits(nextSaved);
    setDraftEdits(nextSaved);
  }, [liveSyncRevision, module.id]);
  const [editorSelectedEntryId, setEditorSelectedEntryId] = useState<string | null>(
    () => effectiveEntries[0]?.id ?? null
  );
  const [editorSelectedZoneIndex, setEditorSelectedZoneIndex] = useState(0);
  const [editorLinearTool, setEditorLinearTool] =
    useState<AtlasLinearEditorTool>('edit-points');
  const [linkPinDragToShape, setLinkPinDragToShape] = useState(true);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  useEffect(() => {
    setEditorLinearTool('edit-points');
  }, [mode]);

  // Add / Rename / Delete Feature state inside Editor mode
  const [showAddFeatureForm, setShowAddFeatureForm] = useState(false);
  const [newFeatureName, setNewFeatureName] = useState('');
  const [newFeatureCategory, setNewFeatureCategory] = useState(
    () => effectiveCategories[0] ?? 'Genel'
  );
  const [newFeatureRegion, setNewFeatureRegion] = useState('');
  const [newFeatureShape, setNewFeatureShape] = useState<'zone' | 'line' | 'point'>(() =>
    baseMapConfig ? getDefaultShapeForModule(baseMapConfig) : 'point'
  );
  const [isEditingFeatureMeta, setIsEditingFeatureMeta] = useState(false);
  const [editFeatureName, setEditFeatureName] = useState('');
  const [editFeatureCategory, setEditFeatureCategory] = useState('');
  const [editFeatureRegion, setEditFeatureRegion] = useState('');
  const [confirmDeleteFeatureId, setConfirmDeleteFeatureId] = useState<string | null>(null);

  const hasUnsavedPinChanges = useMemo(
    () => JSON.stringify(draftEdits) !== JSON.stringify(savedEdits),
    [draftEdits, savedEdits]
  );

  const entriesById = useMemo(() => {
    const rec: Record<string, AtlasEntry> = {};
    for (const e of effectiveEntries) rec[e.id] = e;
    return rec;
  }, [effectiveEntries]);

  useEffect(() => {
    if (effectiveEntries.length === 0) {
      setEditorSelectedEntryId(null);
      return;
    }
    if (!editorSelectedEntryId || !entriesById[editorSelectedEntryId]) {
      setEditorSelectedEntryId(effectiveEntries[0].id);
    }
  }, [effectiveEntries, editorSelectedEntryId, entriesById]);

  useEffect(() => {
    if (effectiveEntries.length > 0 && !entriesById[exploreEntryId]) {
      setExploreEntryId(effectiveEntries[0].id);
    }
  }, [effectiveEntries, exploreEntryId, entriesById]);

  useEffect(() => {
    setIsEditingFeatureMeta(false);
    setConfirmDeleteFeatureId(null);
    const current = editorSelectedEntryId ? entriesById[editorSelectedEntryId] : null;
    if (current) {
      setEditFeatureName(current.name);
      setEditFeatureCategory(current.category);
      setEditFeatureRegion(current.region);
    }
  }, [editorSelectedEntryId, entriesById]);

  const featurePinByEntryId = useMemo(() => {
    const rec: Record<string, number> = {};
    if (mapConfig) {
      for (const f of mapConfig.features) {
        rec[f.entryId] = f.pinNumber;
      }
    }
    return rec;
  }, [mapConfig]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return effectiveEntries.filter((entry) => {
      if (selectedCategory !== 'Tümü' && entry.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        entry.name.toLocaleLowerCase('tr-TR').includes(q) ||
        entry.region.toLocaleLowerCase('tr-TR').includes(q) ||
        entry.summary.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [effectiveEntries, selectedCategory, searchQuery]);

  const activeEntryIds = useMemo(
    () => new Set(filteredEntries.map((e) => e.id)),
    [filteredEntries]
  );

  const sortedMapEntries = useMemo(
    () =>
      [...filteredEntries].sort((a, b) =>
        a.name.localeCompare(b.name, 'tr-TR')
      ),
    [filteredEntries]
  );

  const mapMeasureRef = useRef<HTMLDivElement | null>(null);
  const [measuredMapHeight, setMeasuredMapHeight] = useState<number>(560);

  useEffect(() => {
    const el = mapMeasureRef.current;
    if (!el) return;
    const syncHeight = (rawHeight: number) => {
      if (rawHeight <= 120) return;
      const quantized = Math.round(rawHeight / 8) * 8;
      setMeasuredMapHeight((prev) => (prev === quantized ? prev : quantized));
    };
    syncHeight(el.getBoundingClientRect().height);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      syncHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [module.id, mode]);

  const maxPerSide = useMemo(
    () =>
      computeMaxPerSideForMapHeight(
        measuredMapHeight,
        sortedMapEntries,
        matchedIds,
        (e) => e.id,
        (e) => e.name
      ),
    [measuredMapHeight, sortedMapEntries, matchedIds]
  );

  const {
    left: leftEntries,
    right: rightEntries,
    top: topEntries,
    bottom: bottomEntries,
  } = useMemo(
    () =>
      distributeChoicesAroundMap(
        sortedMapEntries,
        matchedIds,
        (e) => e.id,
        maxPerSide
      ),
    [sortedMapEntries, matchedIds, maxPerSide]
  );

  const leftRailMetrics = useMemo(
    () => computeBalancedSideRailMetrics(leftEntries.length, measuredMapHeight),
    [leftEntries.length, measuredMapHeight]
  );
  const rightRailMetrics = useMemo(
    () => computeBalancedSideRailMetrics(rightEntries.length, measuredMapHeight),
    [rightEntries.length, measuredMapHeight]
  );

  const entryColorById = useMemo(
    () => buildCalloutColorMap(effectiveEntries.map((e) => e.id)),
    [effectiveEntries]
  );

  const entryStrokeById = useMemo(
    () => buildStrokeColorMap(entryColorById),
    [entryColorById]
  );

  const entryLabelById = useMemo(() => {
    const rec: Record<string, string> = {};
    for (const e of effectiveEntries) rec[e.id] = e.name;
    return rec;
  }, [effectiveEntries]);

  const mobileOverlayItems = useMemo(
    () =>
      sortedMapEntries.map((entry) => ({
        id: entry.id,
        label: entry.name,
        pinNumber: featurePinByEntryId[entry.id],
        isMatched: matchedIds.has(entry.id),
        isSelected: selectedListEntryId === entry.id,
      })),
    [sortedMapEntries, featurePinByEntryId, matchedIds, selectedListEntryId]
  );

  const [mapZoomVersion, setMapZoomVersion] = useState(1);

  // Pick next unmatched target in "Haritada Bul" mode
  const pickNextTarget = useCallback(
    (nextMatched: Set<string>) => {
      const remaining = filteredEntries.filter((e) => !nextMatched.has(e.id));
      if (remaining.length === 0) {
        setFindTargetId(null);
        return;
      }
      setFindTargetId(remaining[0].id);
    },
    [filteredEntries]
  );

  useEffect(() => {
    if (mode === 'haritada-bul') {
      if (!findTargetId || matchedIds.has(findTargetId) || !activeEntryIds.has(findTargetId)) {
        pickNextTarget(matchedIds);
      }
    }
  }, [mode, findTargetId, matchedIds, activeEntryIds, pickNextTarget]);

  // 3-minute countdown timer for timed map game modes
  useEffect(() => {
    if (mode === 'kesif' || mode === 'duzenle' || sessionFinished || filteredEntries.length === 0) return;
    if (secondsLeft <= 0) {
      setSessionFinished(true);
      playTone('timeup', soundEnabled);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, sessionFinished, secondsLeft, soundEnabled, filteredEntries.length]);

  const resetGameRound = (nextMode: GameMode = mode) => {
    setMatchedIds(new Set());
    setSelectedListEntryId(null);
    setSelectedPinEntryId(null);
    setWrongPinEntryId(null);
    setWrongAttempts(0);
    setStreak(0);
    setBestStreak(0);
    setHintsUsed(0);
    setSessionFinished(false);
    setSecondsLeft(getInitialTimerSeconds(filteredEntries.length, nextMode));
    setFeedback(null);
    if (nextMode === 'haritada-bul') {
      setFindTargetId(filteredEntries[0]?.id ?? null);
    }
  };

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    setSelectedListEntryId(null);
    setSelectedPinEntryId(null);
    setWrongPinEntryId(null);
    setFeedback(null);
    if (nextMode === 'eslestirme' || nextMode === 'haritada-bul') {
      if (sessionFinished || secondsLeft <= 0) {
        resetGameRound(nextMode);
        return;
      }
      if (nextMode === 'haritada-bul') {
        pickNextTarget(matchedIds);
      }
    }
    if (nextMode === 'kesif' && !exploreEntryId && effectiveEntries[0]) {
      setExploreEntryId(effectiveEntries[0].id);
    }
  };

  const recordMatch = (entryId: string) => {
    if (sessionFinished) return;
    const entry = entriesById[entryId];
    if (!entry) return;
    const nextMatched = new Set(matchedIds);
    nextMatched.add(entryId);
    setMatchedIds(nextMatched);
    setLearnedIds((prev) => ({ ...prev, [entryId]: true }));
    setSelectedListEntryId(null);
    setSelectedPinEntryId(null);
    setWrongPinEntryId(null);
    const nextStreak = streak + 1;
    const nextBestStreak = Math.max(bestStreak, nextStreak);
    setStreak(nextStreak);
    setBestStreak(nextBestStreak);
    setExploreEntryId(entryId);
    setFeedback({
      tone: 'success',
      text: `Doğru eşleşme: ${entry.name} (#${featurePinByEntryId[entryId] ?? ''}) — ${entry.region}`,
    });
    if (mode === 'haritada-bul') {
      pickNextTarget(nextMatched);
    }
    const matchedActiveCount = filteredEntries.filter((e) =>
      nextMatched.has(e.id)
    ).length;
    if (filteredEntries.length > 0 && matchedActiveCount >= filteredEntries.length) {
      setSessionFinished(true);
      const finalAccuracy = calculateAccuracy(matchedActiveCount, wrongAttempts);
      const finalScore = calculateGameScore({
        correctCount: matchedActiveCount,
        totalCount: filteredEntries.length,
        wrongAttempts,
        hintsUsed,
        bestStreak: nextBestStreak,
      });
      if (
        isPerfectMatchingSuccess(
          matchedActiveCount,
          filteredEntries.length,
          finalAccuracy,
          finalScore
        )
      ) {
        playTone('perfect', soundEnabled);
        onPerfectCelebration?.();
      } else {
        playTone('complete', soundEnabled);
      }
    } else {
      playTone('correct', soundEnabled, nextStreak);
    }
  };

  const recordWrong = (pinEntryId: string, expectedName?: string) => {
    if (sessionFinished) return;
    setWrongPinEntryId(pinEntryId);
    setWrongAttempts((w) => w + 1);
    setStreak(0);
    playTone('wrong', soundEnabled);
    setFeedback({
      tone: 'error',
      text: expectedName
        ? `Yanlış konum — "${expectedName}" için farklı bir numaralı noktayı deneyin.`
        : 'Yanlış eşleşme! Haritadaki konumu tekrar kontrol edin.',
    });
    window.setTimeout(() => {
      setWrongPinEntryId((curr) => (curr === pinEntryId ? null : curr));
    }, 650);
  };

  const handleFeatureClick = (clickedEntryId: string) => {
    if (mode === 'duzenle') {
      if (editorSelectedEntryId !== clickedEntryId) {
        setEditorSelectedEntryId(clickedEntryId);
        setEditorSelectedZoneIndex(0);
      }
      setExploreEntryId(clickedEntryId);
      return;
    }

    if (mode === 'kesif') {
      setExploreEntryId(clickedEntryId);
      setSelectedPinEntryId(clickedEntryId);
      return;
    }

    if (sessionFinished) return;

    if (mode === 'haritada-bul') {
      if (!findTargetId) return;
      if (clickedEntryId === findTargetId) {
        recordMatch(clickedEntryId);
      } else {
        recordWrong(clickedEntryId, entriesById[findTargetId]?.name);
      }
      return;
    }

    // Eşleştirme modu
    if (matchedIds.has(clickedEntryId)) {
      setExploreEntryId(clickedEntryId);
      return;
    }

    if (selectedListEntryId) {
      if (selectedListEntryId === clickedEntryId) {
        recordMatch(clickedEntryId);
      } else {
        recordWrong(clickedEntryId, entriesById[selectedListEntryId]?.name);
      }
    } else {
      setSelectedPinEntryId((prev) =>
        prev === clickedEntryId ? null : clickedEntryId
      );
    }
  };

  const handleListEntryClick = (entryId: string) => {
    if (mode === 'duzenle') {
      setEditorSelectedEntryId(entryId);
      return;
    }
    if (mode === 'kesif') {
      setExploreEntryId(entryId);
      setSelectedPinEntryId(entryId);
      return;
    }
    if (sessionFinished || matchedIds.has(entryId)) return;

    if (selectedPinEntryId) {
      if (selectedPinEntryId === entryId) {
        recordMatch(entryId);
      } else {
        recordWrong(selectedPinEntryId, entriesById[entryId]?.name);
      }
    } else {
      setSelectedListEntryId((prev) => (prev === entryId ? null : entryId));
    }
  };

  const handleFeatureDrop = (targetPinEntryId: string, draggedEntryId: string) => {
    if (sessionFinished || mode !== 'eslestirme' || matchedIds.has(targetPinEntryId)) return;
    if (targetPinEntryId === draggedEntryId) {
      recordMatch(targetPinEntryId);
    } else {
      recordWrong(targetPinEntryId, entriesById[draggedEntryId]?.name);
    }
  };

  const handleHint = () => {
    if (sessionFinished) return;
    const candidateId =
      mode === 'haritada-bul'
        ? findTargetId
        : selectedListEntryId ??
          filteredEntries.find((e) => !matchedIds.has(e.id))?.id ??
          null;
    if (!candidateId) return;
    const entry = entriesById[candidateId];
    const pinNum = featurePinByEntryId[candidateId];
    if (!entry) return;
    setHintsUsed((h) => h + 1);
    setSelectedListEntryId(candidateId);
    setSelectedPinEntryId(candidateId);
    setFeedback({
      tone: 'info',
      text: `İpucu: ${entry.name} haritada #${pinNum} numaralı noktada (${entry.region}).`,
    });
  };

  // Map Editor handlers (pins, areal zones, linear vertices)
  const handleUpdateFeatureEdit = (
    entryId: string,
    nextOverride: AtlasFeatureOverride,
    recordHistory = false
  ) => {
    setSaveToast(null);
    setDraftEdits((prev) => {
      if (recordHistory) {
        setEditUndoStack((stack) => [...stack.slice(-24), prev]);
      }
      const hasAny =
        Boolean(nextOverride.coords) ||
        Boolean(nextOverride.zones?.length) ||
        Boolean(nextOverride.lines?.length);
      if (!hasAny) {
        const copy = { ...prev };
        delete copy[entryId];
        return copy;
      }
      return { ...prev, [entryId]: nextOverride };
    });
  };

  const handleResetSingleFeature = (entryId: string) => {
    setSaveToast(null);
    setDraftEdits((prev) => {
      if (!prev[entryId]) return prev;
      setEditUndoStack((stack) => [...stack.slice(-24), prev]);
      const copy = { ...prev };
      delete copy[entryId];
      return copy;
    });
  };

  const handleSavePinEdits = () => {
    try {
      const store = parseCustomAtlasEdits(
        window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
      );
      if (Object.keys(draftEdits).length === 0) {
        delete store[module.id];
      } else {
        store[module.id] = draftEdits;
      }
      window.localStorage.setItem(ATLAS_PINS_STORAGE_KEY, JSON.stringify(store));
      setSavedEdits(draftEdits);
      onAtlasEditsPersisted?.();
      setSaveToast('Harita düzenlemesi kaydedildi! Tüm oyun modlarında ve sayfa yenilendiğinde korunacaktır.');
    } catch {
      setSaveToast('Kaydetme sırasında tarayıcı depolama hatası oluştu.');
    }
  };

  const handleUndoPinEdit = () => {
    setEditUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setDraftEdits(previous);
      return stack.slice(0, -1);
    });
  };

  const handleResetModulePins = () => {
    setEditUndoStack((stack) => [...stack.slice(-24), draftEdits]);
    setDraftEdits({});
    setSaveToast(null);
  };

  const learnedCount = effectiveEntries.filter((e) => learnedIds[e.id]).length;
  const combinedQuiz = useMemo(() => {
    const osymForModule = getOsymQuestionsForModule(module.id).map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      examSource: q.examSource,
    }));
    return [...osymForModule, ...module.quiz];
  }, [module.id, module.quiz]);

  const quizCorrectCount = combinedQuiz.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;
  const activeMatchedCount = useMemo(
    () => filteredEntries.filter((e) => matchedIds.has(e.id)).length,
    [filteredEntries, matchedIds]
  );
  const currentScore = useMemo(
    () =>
      calculateGameScore({
        correctCount: activeMatchedCount,
        totalCount: filteredEntries.length,
        wrongAttempts,
        hintsUsed,
        bestStreak,
      }),
    [activeMatchedCount, filteredEntries.length, wrongAttempts, hintsUsed, bestStreak]
  );
  const accuracyPct = useMemo(
    () => calculateAccuracy(activeMatchedCount, wrongAttempts),
    [activeMatchedCount, wrongAttempts]
  );
  const inspectedEntry = entriesById[exploreEntryId] ?? effectiveEntries[0] ?? null;

  const toggleLearned = (entryId: string) => {
    setLearnedIds((prev) => ({ ...prev, [entryId]: !prev[entryId] }));
  };

  const useMapOverlayChips = isMobileLandscape && mode === 'eslestirme';

  return (
    <div
      className={`mx-auto max-w-[1680px] ${
        isMobileLandscape
          ? 'px-2 py-1.5 space-y-1.5'
          : 'px-2.5 py-3.5 sm:px-4 lg:px-5 space-y-4'
      }`}
    >
      {/* Top Breadcrumb + Compact Module Header (Hidden in mobile landscape so map starts immediately at top) */}
      {!isMobileLandscape && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                'periwinkle'
              )}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {module.scope === 'turkiye' ? 'Türkiye Sayfasına Dön' : 'Dünya Sayfasına Dön'}
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{module.scope === 'turkiye' ? 'Türkiye Coğrafyası' : 'Dünya Coğrafyası'}</span>
              <span aria-hidden="true">·</span>
              <span>{module.gradeTag}</span>
              <span aria-hidden="true">·</span>
              <span>
                Öğrenilen:{' '}
                <strong className="font-mono text-slate-900 dark:text-slate-100">
                  {learnedCount}/{effectiveEntries.length}
                </strong>
              </span>
            </div>
          </div>

          <section
            data-section-key={`atlas:${module.id}:header`}
            data-section-label="Konu Başlık Kartı"
            className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-3xl space-y-1">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {module.scope === 'turkiye' ? 'Türkiye Atlası' : 'Dünya Atlası'} · {module.gradeTag}
                </p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {module.title}
                </h1>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {module.intro}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-right dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Etkileşimli Harita Kapsamı
                </p>
                <p className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                  {module.itemCountLabel}
                </p>
              </div>
            </div>
          </section>
        </>
      )}

      {/* INTERACTIVE MEB MAP WORKSPACE */}
      {mapConfig && (
        <section
          aria-label={`${module.title} etkileşimli haritası`}
          className={isMobileLandscape ? 'space-y-1.5' : 'space-y-4'}
        >
          {/* Map Controls & HUD Strip */}
          <div
            className={`flex items-center justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
              isMobileLandscape
                ? 'flex-nowrap overflow-x-auto gap-2 px-2 py-1'
                : 'flex-wrap gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3'
            }`}
          >
            {/* Mode Tabs (+ compact Back & Title in mobile landscape) */}
            <div
              className={`flex items-center ${
                isMobileLandscape ? 'shrink-0 flex-nowrap gap-1' : 'min-w-0 flex-wrap gap-1.5'
              }`}
            >
              {isMobileLandscape && (
                <>
                  <button
                    type="button"
                    onClick={onBackHome}
                    aria-label="Modüllere dön"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-all cursor-pointer ${getPastelButtonClass(
                      'periwinkle'
                    )}`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <h1 className="text-[11px] font-bold text-slate-900 dark:text-slate-50 whitespace-nowrap pr-1">
                    {module.title}
                  </h1>
                </>
              )}
              <div
                role="tablist"
                aria-label="Harita çalışma modları"
                className={`flex items-center gap-1 ${
                  isMobileLandscape ? 'flex-nowrap' : 'flex-wrap'
                }`}
              >
                {MODE_LABELS.filter(
                  (tab) => tab.id !== 'duzenle' || isAdminAuthenticated
                ).map((tab, idx) => {
                  const Icon = tab.icon;
                  const active = mode === tab.id;
                  const modeTones: PastelTone[] = ['sky', 'lavender', 'mint', 'peach'];
                  const tone = modeTones[idx % modeTones.length];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleModeChange(tab.id)}
                      className={`inline-flex items-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isMobileLandscape
                          ? 'px-1.5 py-0.5 text-[10px]'
                          : 'gap-1.5 px-3 py-1.5 text-xs'
                      } ${getPastelButtonClass(tone, active)}`}
                    >
                      <Icon className="h-3 w-3" />
                      {tab.label}
                    </button>
                  );
                })}
                {isAdminAuthenticated && mode === 'duzenle' && onOpenAdminPanel && (
                  <button
                    type="button"
                    onClick={onOpenAdminPanel}
                    className={`inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200 cursor-pointer ${
                      isMobileLandscape
                        ? 'px-1.5 py-0.5 text-[10px]'
                        : 'px-2.5 py-1.5 text-xs'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin Paneli'ne Dön</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live HUD Metrics / Editor Save Controls */}
            {mode !== 'duzenle' ? (
              <div
                className={`flex items-center text-slate-600 dark:text-slate-300 ${
                  isMobileLandscape
                    ? 'shrink-0 flex-nowrap gap-1.5 text-[10px]'
                    : 'min-w-0 flex-wrap gap-x-2 gap-y-1.5 text-xs sm:gap-x-2.5 sm:text-sm'
                }`}
              >
                {(mode === 'eslestirme' || mode === 'haritada-bul') && (
                  <>
                    <span className="whitespace-nowrap">
                      {isMobileLandscape ? 'P:' : 'Puan: '}
                      <strong className="font-mono font-bold text-sky-700 tabular-nums dark:text-sky-400">
                        {currentScore}/100
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  </>
                )}
                <span className="whitespace-nowrap">
                  {isMobileLandscape ? '' : 'Eşleşme: '}
                  <strong className="font-mono font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {activeMatchedCount}/{filteredEntries.length}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="whitespace-nowrap">
                  <strong className="font-mono font-bold text-amber-600 tabular-nums dark:text-amber-400">
                    {streak}x
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="whitespace-nowrap">
                  <strong className="font-mono font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                    %{accuracyPct}
                  </strong>
                </span>

                {(mode === 'eslestirme' || mode === 'haritada-bul') && (
                  <>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums whitespace-nowrap ${
                        secondsLeft <= 20
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-indigo-700 dark:text-indigo-400'
                      }`}
                    >
                      <Clock className={isMobileLandscape ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
                      <span>
                        {isMobileLandscape
                          ? formatTimer(secondsLeft)
                          : `Kalan: ${formatTimer(secondsLeft)}`}
                      </span>
                    </span>

                    <div className="flex items-center gap-1 pl-0.5">
                      <button
                        type="button"
                        onClick={handleHint}
                        disabled={sessionFinished}
                        className={`inline-flex items-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap disabled:opacity-45 cursor-pointer ${
                          isMobileLandscape
                            ? 'px-1.5 py-0.5 text-[10px]'
                            : 'px-2.5 py-1.5 text-xs'
                        } ${getPastelButtonClass('butter')}`}
                      >
                        <Lightbulb className="h-3 w-3" />
                        İpucu
                      </button>
                      <button
                        type="button"
                        onClick={() => resetGameRound(mode)}
                        className={`inline-flex items-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap cursor-pointer ${
                          isMobileLandscape
                            ? 'px-1.5 py-0.5 text-[10px]'
                            : 'px-2.5 py-1.5 text-xs'
                        } ${getPastelButtonClass('rose')}`}
                      >
                        <RotateCcw className="h-3 w-3" />
                        Sıfırla
                      </button>
                      {onToggleSound && (
                        <button
                          type="button"
                          onClick={onToggleSound}
                          aria-label={soundEnabled ? 'Sesleri kapat' : 'Sesleri aç'}
                          title={soundEnabled ? 'Ses açık' : 'Ses kapalı'}
                          className={`inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                            isMobileLandscape ? 'h-6 w-6' : 'h-7 w-7'
                          } ${getPastelButtonClass('butter', soundEnabled)}`}
                        >
                          {soundEnabled ? (
                            <Volume2 className="h-3.5 w-3.5" />
                          ) : (
                            <VolumeX className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {hasUnsavedPinChanges && (
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Kaydedilmemiş değişiklik var
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleUndoPinEdit}
                  disabled={editUndoStack.length === 0}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-40 cursor-pointer ${getPastelButtonClass(
                    'lavender'
                  )}`}
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  Geri Al
                </button>
                <button
                  type="button"
                  onClick={handleResetModulePins}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'peach'
                  )}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Varsayılana Dön
                </button>
                <button
                  type="button"
                  onClick={handleSavePinEdits}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'mint',
                    true
                  )}`}
                >
                  <Save className="h-3.5 w-3.5" />
                  Düzenlemeyi Kaydet
                </button>
                {saveToast && (
                  <button
                    type="button"
                    data-testid="atlas-toolbar-finish-editing-btn"
                    onClick={() => {
                      setSaveToast(null);
                      handleModeChange('eslestirme');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                      'sky',
                      true
                    )}`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Düzenlemeyi Bitir
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Save Toast / Feedback Banner */}
          {saveToast && mode === 'duzenle' && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {saveToast}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  data-testid="atlas-banner-finish-editing-btn"
                  onClick={() => {
                    setSaveToast(null);
                    handleModeChange('eslestirme');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'sky',
                    true
                  )}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Düzenlemeyi Bitir
                </button>
                <button
                  type="button"
                  onClick={() => setSaveToast(null)}
                  className="underline opacity-70 hover:opacity-100 cursor-pointer"
                >
                  Kapat
                </button>
              </div>
            </div>
          )}

          {mode === 'haritada-bul' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 dark:border-sky-900/60 dark:bg-sky-950/40">
              {findTargetId && entriesById[findTargetId] ? (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    Haritada Bulunacak Yer ({matchedIds.size + 1}/{filteredEntries.length})
                  </p>
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-50">
                    {entriesById[findTargetId].name}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <p className="text-sm font-bold">
                    Tebrikler! Bu modüldeki tüm harita noktalarını doğru buldunuz.
                  </p>
                </div>
              )}
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Haritadaki numaralı noktaya, çizgiye veya alana tıklayın.
              </span>
            </div>
          )}

          {feedback && mode !== 'duzenle' && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                feedback.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : feedback.tone === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
                    : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="underline opacity-70 hover:opacity-100 cursor-pointer"
              >
                Kapat
              </button>
            </div>
          )}

          {/* Map + Side Panels wrapped in Wordwall-style CalloutArmStage */}
          <CalloutArmStage
            enabled={mode === 'eslestirme'}
            matchedIds={matchedIds}
            colorById={entryColorById}
            labelById={entryLabelById}
            pinNumberById={featurePinByEntryId}
            hoveredItemId={hoveredEntryId}
            selectedItemId={selectedListEntryId}
            layoutVersion={`${module.id}-${selectedCategory}-${searchQuery}-${matchedIds.size}-${mapZoomVersion}-${isMobileLandscape}-${maxPerSide}`}
            mobileOverlayItems={useMapOverlayChips ? mobileOverlayItems : undefined}
            onArmDrop={(itemId, targetId) => handleFeatureDrop(targetId, itemId)}
            onChipClick={handleListEntryClick}
            onMatchedLabelHover={setHoveredEntryId}
          >
            {({ startArmDrag, draggingItemId, dragHoveredTargetId }) => (
              <div className="space-y-2.5">
                {/* Top Overflow Pin Strip (Desktop only — mobile uses unified tray right below the map) */}
                {mode === 'eslestirme' && !useMapOverlayChips && topEntries.length > 0 && (
                  <div
                    aria-label="Üst harita seçenekleri"
                    data-testid="top-overflow-chips"
                    className="hidden lg:block rounded-xl border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {topEntries.map((entry, idx) => (
                        <ColoredChoiceChip
                          key={entry.id}
                          id={entry.id}
                          label={entry.name}
                          side="top"
                          color={entryColorById[entry.id] ?? getCalloutColor(idx)}
                          isMatched={matchedIds.has(entry.id)}
                          isSelected={selectedListEntryId === entry.id}
                          isDragging={draggingItemId === entry.id}
                          pinNumber={featurePinByEntryId[entry.id]}
                          disabled={sessionFinished}
                          onPointerStart={startArmDrag}
                          onKeyboardActivate={handleListEntryClick}
                          onHoverChange={(id) =>
                            setHoveredEntryId(id && matchedIds.has(id) ? id : null)
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div
                  className={`grid grid-cols-1 gap-2.5 ${
                    mode === 'eslestirme' && !useMapOverlayChips
                      ? 'items-stretch lg:grid-cols-[156px_minmax(0,1fr)_156px] xl:grid-cols-[168px_minmax(0,1fr)_168px]'
                      : mode === 'haritada-bul' || useMapOverlayChips
                        ? 'items-start lg:grid-cols-1'
                        : 'items-start lg:grid-cols-[minmax(0,1fr)_310px]'
                  }`}
                >
                  {/* Left Colorful Choices Column (Desktop only — mobile uses unified tray below map) */}
                  {mode === 'eslestirme' && !useMapOverlayChips && (
                    <aside
                      data-testid="left-choice-rail"
                      className="hidden lg:flex lg:flex-col h-full rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="mb-1.5 flex shrink-0 items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
                        <h2 className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
                          Seçenekler (Sol)
                        </h2>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                          {leftEntries.filter((e) => matchedIds.has(e.id)).length}/{leftEntries.length}
                        </span>
                      </div>
                      <div
                        style={{ gap: `${leftRailMetrics.gapPx}px` }}
                        className="flex flex-1 flex-col justify-evenly min-h-0"
                      >
                        {leftEntries.map((entry, idx) => (
                          <ColoredChoiceChip
                            key={entry.id}
                            id={entry.id}
                            label={entry.name}
                            side="left"
                            color={entryColorById[entry.id] ?? getCalloutColor(idx)}
                            isMatched={matchedIds.has(entry.id)}
                            isSelected={selectedListEntryId === entry.id}
                            isDragging={draggingItemId === entry.id}
                            pinNumber={featurePinByEntryId[entry.id]}
                            disabled={sessionFinished}
                            fillHeight
                            maxHeightPx={leftRailMetrics.maxChipHeightPx}
                            dense={leftRailMetrics.dense}
                            onPointerStart={startArmDrag}
                            onKeyboardActivate={handleListEntryClick}
                            onHoverChange={(id) =>
                              setHoveredEntryId(id && matchedIds.has(id) ? id : null)
                            }
                          />
                        ))}
                      </div>
                    </aside>
                  )}

                  {/* Center Interactive Map */}
                  <div
                    className={
                      mode === 'eslestirme' && !useMapOverlayChips
                        ? 'min-w-0 space-y-3'
                        : 'min-w-0 space-y-3 lg:self-center'
                    }
                  >
                    <div ref={mapMeasureRef} data-testid="map-measure-box">
                      <InteractiveAtlasMap
                        config={mapConfig}
                        activeEntryIds={activeEntryIds}
                        matchedEntryIds={matchedIds}
                        matchedColorById={mode === 'eslestirme' ? entryStrokeById : undefined}
                        dragHoveredTargetId={dragHoveredTargetId}
                        selectedPinEntryId={
                          mode === 'kesif' ? exploreEntryId : selectedPinEntryId
                        }
                        wrongPinEntryId={wrongPinEntryId}
                        hoveredEntryId={hoveredEntryId}
                        editorMode={mode === 'duzenle'}
                        editorSelectedEntryId={editorSelectedEntryId}
                        editorSelectedZoneIndex={editorSelectedZoneIndex}
                        editorLinearTool={editorLinearTool}
                        linkPinDragToShape={linkPinDragToShape}
                        customEdits={draftEdits}
                        instructionText={
                          mode === 'duzenle'
                            ? editorLinearTool === 'branch'
                              ? 'Harita üzerinde basılı tutup sürükleyerek seçili akarsuya yeni yan kol çizin.'
                              : editorLinearTool === 'draw'
                                ? 'Harita üzerinde basılı tutup sürükleyerek akarsu ana kolunu baştan çizin.'
                                : editorLinearTool === 'move-pin'
                                  ? 'Haritada pini yerleştirmek istediğiniz konuma tıklayın veya sürükleyin (çizgi sabit kalır).'
                                  : 'Numaralı pinleri sürükleyip taşıyın; alanları kenar/köşe tutamaçlarından büyütüp döndürün, çizgileri köşe ve ara noktalardan şekillendirin.'
                            : mode === 'eslestirme'
                              ? selectedListEntryId
                                ? `Seçili: ${entriesById[selectedListEntryId]?.name} — Haritada ilgili numaraya veya alana tıklayın`
                                : selectedPinEntryId
                                  ? `Seçili nokta: #${featurePinByEntryId[selectedPinEntryId]} — Renkli seçeneklerden doğru adı seçin`
                                  : 'Renkli kutulardan kol çıkararak haritadaki doğru noktaya sürükleyin veya tıklayarak eşleştirin'
                              : mode === 'haritada-bul'
                                ? 'Yukarıda belirtilen yerin haritadaki konumuna tıklayın'
                                : 'İncelemek istediğiniz numaralı noktaya, çizgiye veya ülkeye tıklayın'
                        }
                        onFeatureClick={handleFeatureClick}
                        onSelectEditorZone={setEditorSelectedZoneIndex}
                        onEditorLinearToolChange={setEditorLinearTool}
                        onFeatureDrop={mode === 'eslestirme' ? handleFeatureDrop : undefined}
                        onFeatureHover={setHoveredEntryId}
                        onUpdateFeatureEdit={handleUpdateFeatureEdit}
                        onZoomChange={(z) => setMapZoomVersion(z)}
                      />
                    </div>

                    {/* Mobile Portrait Tap-to-Match Option Tray (directly below map for simultaneous view) */}
                    {mode === 'eslestirme' && !useMapOverlayChips && (
                      <div
                        data-testid="mobile-atlas-option-tray"
                        className="lg:hidden rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {selectedListEntryId
                              ? `Seçili: ${entriesById[selectedListEntryId]?.name} → Haritadaki numaraya dokun`
                              : selectedPinEntryId
                                ? `Seçili Nokta: #${featurePinByEntryId[selectedPinEntryId]} → Aşağıdan adını seç`
                                : 'Bir seçenek seçip haritadaki numaraya dokunun'}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                            {activeMatchedCount}/{filteredEntries.length}
                          </span>
                        </div>
                        <div className="grid max-h-[215px] grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain pr-0.5">
                          {[...filteredEntries]
                            .sort((a, b) => {
                              const am = matchedIds.has(a.id) ? 1 : 0;
                              const bm = matchedIds.has(b.id) ? 1 : 0;
                              if (am !== bm) return am - bm;
                              return a.name.localeCompare(b.name, 'tr');
                            })
                            .map((entry, idx) => {
                              const isMatched = matchedIds.has(entry.id);
                              const isSelected = selectedListEntryId === entry.id;
                              const color = entryColorById[entry.id] ?? getCalloutColor(idx);
                              return (
                                <button
                                  key={entry.id}
                                  type="button"
                                  disabled={sessionFinished}
                                  onClick={() => handleListEntryClick(entry.id)}
                                  className={`flex min-h-[38px] items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition-all cursor-pointer ${
                                    isMatched
                                      ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 opacity-65 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                      : isSelected
                                        ? 'border-sky-600 bg-sky-100 text-sky-950 ring-2 ring-sky-400/70 dark:border-sky-400 dark:bg-sky-950 dark:text-sky-100'
                                        : 'border-slate-200 bg-slate-50/90 text-slate-800 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100'
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-1.5">
                                    <span
                                      aria-hidden="true"
                                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                                      style={{ backgroundColor: isMatched ? '#10b981' : color.stroke }}
                                    />
                                    <span className="truncate">{entry.name}</span>
                                  </span>
                                  {isMatched && featurePinByEntryId[entry.id] && (
                                    <span className="shrink-0 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                      #{featurePinByEntryId[entry.id]}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {/* Round Completion / Time-Up Result Card */}
                    {sessionFinished && (mode === 'eslestirme' || mode === 'haritada-bul') && (
                      <div
                        role="dialog"
                        aria-label="Harita oyun sonucu"
                        className="rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-900/70 dark:bg-slate-900"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                              <Trophy className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                                  {activeMatchedCount >= filteredEntries.length
                                    ? `Tebrikler! ${module.title} haritasını tamamladınız!`
                                    : `Süre doldu — ${module.title} tur özeti`}
                                </h2>
                                {isPerfectMatchingSuccess(
                                  activeMatchedCount,
                                  filteredEntries.length,
                                  accuracyPct,
                                  currentScore
                                ) && (
                                  <span className="inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    %100 Kusursuz Başarı!
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300">
                                Kalan süre: {formatTimer(secondsLeft)} · Hatalı deneme: {wrongAttempts}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => resetGameRound(mode)}
                            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                              'sky',
                              true
                            )}`}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Tekrar Oyna
                          </button>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3.5 sm:grid-cols-4 dark:border-slate-800">
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Toplam Puan</p>
                            <p className="mt-1 font-mono text-lg font-bold text-sky-700 tabular-nums dark:text-sky-400">
                              {currentScore} / 100
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Doğru Eşleşme</p>
                            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                              {activeMatchedCount} / {filteredEntries.length}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Doğruluk</p>
                            <p className="mt-1 font-mono text-lg font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                              %{accuracyPct}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">En İyi Seri</p>
                            <p className="mt-1 font-mono text-lg font-bold text-amber-600 tabular-nums dark:text-amber-400">
                              {bestStreak}x
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Colorful Choices Column (Desktop only — mobile uses unified tray below map) */}
                  {mode === 'eslestirme' && !useMapOverlayChips && (
                    <aside
                      data-testid="right-choice-rail"
                      className="hidden lg:flex lg:flex-col h-full rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="mb-1.5 flex shrink-0 items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
                        <h2 className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
                          Seçenekler (Sağ)
                        </h2>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                          {rightEntries.filter((e) => matchedIds.has(e.id)).length}/{rightEntries.length}
                        </span>
                      </div>
                      <div
                        style={{ gap: `${rightRailMetrics.gapPx}px` }}
                        className="flex flex-1 flex-col justify-evenly min-h-0"
                      >
                        {rightEntries.map((entry, idx) => (
                          <ColoredChoiceChip
                            key={entry.id}
                            id={entry.id}
                            label={entry.name}
                            side="right"
                            color={
                              entryColorById[entry.id] ??
                              getCalloutColor(idx + leftEntries.length)
                            }
                            isMatched={matchedIds.has(entry.id)}
                            isSelected={selectedListEntryId === entry.id}
                            isDragging={draggingItemId === entry.id}
                            pinNumber={featurePinByEntryId[entry.id]}
                            disabled={sessionFinished}
                            fillHeight
                            maxHeightPx={rightRailMetrics.maxChipHeightPx}
                            dense={rightRailMetrics.dense}
                            onPointerStart={startArmDrag}
                            onKeyboardActivate={handleListEntryClick}
                            onHoverChange={(id) =>
                              setHoveredEntryId(id && matchedIds.has(id) ? id : null)
                            }
                          />
                        ))}
                      </div>
                    </aside>
                  )}

                {/* Right Interactive Panel (Explore & Editor Modes) */}
                {(mode === 'kesif' || mode === 'duzenle') && (
                  <aside className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    {mode === 'kesif' && inspectedEntry ? (
                      (() => {
                        const inspectedPhoto = getAtlasEntryPhoto(module.id, inspectedEntry);
                        return (
                          <div className="space-y-3">
                            <figure className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                              <img
                                src={
                                  inspectedPhoto.src.startsWith('/assets/landforms/')
                                    ? `${inspectedPhoto.src}?v=20261212`
                                    : inspectedPhoto.src
                                }
                                alt={inspectedPhoto.alt}
                                referrerPolicy="no-referrer"
                                className="aspect-[16/10] w-full object-cover"
                              />
                              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent px-3 pb-2 pt-5 text-[11px] font-medium text-white">
                                {inspectedPhoto.caption}
                              </figcaption>
                            </figure>
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono font-bold text-sky-700 dark:text-sky-400">
                                #{featurePinByEntryId[inspectedEntry.id]}
                              </span>
                              <span>{inspectedEntry.category}</span>
                            </div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                              {inspectedEntry.name}
                            </h2>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {inspectedEntry.region}
                            </p>
                            <p className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                              {inspectedEntry.metric}
                            </p>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {inspectedEntry.summary}
                            </p>
                            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                Sınav Notu:{' '}
                              </span>
                              {inspectedEntry.examTip}
                            </div>
                            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                              <p className="mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Hızlı Seçim
                              </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {effectiveEntries.map((entry, idx) => (
                                    <button
                                      key={entry.id}
                                      type="button"
                                      onClick={() => {
                                        setExploreEntryId(entry.id);
                                        setSelectedPinEntryId(entry.id);
                                      }}
                                      className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                                        idx,
                                        inspectedEntry.id === entry.id
                                      )}`}
                                    >
                                      #{featurePinByEntryId[entry.id]}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })()
                    ) : mode === 'kesif' ? (
                      <div className="space-y-3 text-center py-6">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                          Bu modülde henüz harita unsuru bulunmuyor.
                        </p>
                        {isAdminAuthenticated && (
                          <button
                            type="button"
                            onClick={() => handleModeChange('duzenle')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Harita Düzenle ile Unsur Ekle
                          </button>
                        )}
                      </div>
                    ) : (
                      (() => {
                        const selFeature = mapConfig.features.find(
                          (f) => f.entryId === editorSelectedEntryId
                        );
                        const selEntry = editorSelectedEntryId
                          ? entriesById[editorSelectedEntryId]
                          : null;
                        const selEff = selFeature
                          ? getEffectiveAtlasFeature(
                              selFeature,
                              draftEdits[selFeature.entryId]
                            )
                          : null;
                        const selZones = selEff?.zones ?? [];
                        const activeZoneIdx = Math.min(
                          editorSelectedZoneIndex,
                          Math.max(0, selZones.length - 1)
                        );
                        const activeZone = selZones[activeZoneIdx] ?? null;
                        const selLines = selEff?.lines ?? [];
                        const totalLineVertices = selLines.reduce(
                          (acc, line) => acc + line.length,
                          0
                        );
                        const usesCustomImageSpace =
                          mapConfig.kind === 'turkiye' || Boolean(mapConfig.customImageSrc);
                        const mapBounds = usesCustomImageSpace
                          ? {
                              width: mapConfig.customImageWidth ?? MAP_IMAGE_WIDTH,
                              height: mapConfig.customImageHeight ?? MAP_IMAGE_HEIGHT,
                              pixelSpace: true,
                            }
                          : { width: WORLD_MAP_WIDTH, height: WORLD_MAP_HEIGHT };
                        const maxRx = usesCustomImageSpace ? 340 : 220;
                        const maxRy = usesCustomImageSpace ? 240 : 160;
                        const minR = usesCustomImageSpace ? 12 : 8;

                        const deletedBuiltInsCount = catalogOverride.deletedIds.length;

                        const handleCreateAtlasFeature = (e: React.FormEvent) => {
                          e.preventDefault();
                          if (!onAddAtlasItem) return;
                          const trimmed = newFeatureName.trim();
                          if (!trimmed) return;
                          const createdId = onAddAtlasItem(module.id, {
                            name: trimmed,
                            category: newFeatureCategory.trim() || effectiveCategories[0] || 'Genel',
                            region: newFeatureRegion.trim() || undefined,
                            shape: newFeatureShape,
                          });
                          if (createdId) {
                            setEditorSelectedEntryId(createdId);
                            setEditorSelectedZoneIndex(0);
                            setNewFeatureName('');
                            setNewFeatureRegion('');
                            setShowAddFeatureForm(false);
                            setSaveToast(
                              `"${trimmed}" haritaya eklendi! Pin veya şekli harita üzerinde sürükleyip konumlandırabilirsiniz.`
                            );
                          }
                        };

                        const handleSaveFeatureMeta = (e: React.FormEvent) => {
                          e.preventDefault();
                          if (!selEntry || !onUpdateAtlasItemMeta) return;
                          const trimmed = editFeatureName.trim();
                          if (!trimmed) return;
                          onUpdateAtlasItemMeta(module.id, selEntry.id, {
                            name: trimmed,
                            category: editFeatureCategory.trim() || selEntry.category,
                            region: editFeatureRegion.trim() || selEntry.region,
                          });
                          setIsEditingFeatureMeta(false);
                          setSaveToast(`"${trimmed}" bilgileri güncellendi.`);
                        };

                        const handleDeleteSelectedFeature = () => {
                          if (!selEntry || !onDeleteAtlasItem) return;
                          const removedName = selEntry.name;
                          const fallback = effectiveEntries.find((item) => item.id !== selEntry.id);
                          onDeleteAtlasItem(module.id, selEntry.id);
                          setEditorSelectedEntryId(fallback?.id ?? null);
                          setConfirmDeleteFeatureId(null);
                          setSaveToast(`"${removedName}" haritadan silindi.`);
                        };

                        return (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                              <h2 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Harita Şekil &amp; Pin Düzenleyici
                              </h2>
                              <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400">
                                {effectiveEntries.length} unsur
                              </span>
                            </div>

                            {/* Add New Geographic Feature CTA & Inline Form */}
                            {onAddAtlasItem && (
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  data-testid="toggle-add-atlas-feature-btn"
                                  onClick={() => setShowAddFeatureForm((prev) => !prev)}
                                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50/80 px-3 py-2 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 cursor-pointer"
                                >
                                  {showAddFeatureForm ? (
                                    <X className="h-3.5 w-3.5" />
                                  ) : (
                                    <Plus className="h-3.5 w-3.5" />
                                  )}
                                  <span>
                                    {showAddFeatureForm
                                      ? 'Ekleme Formunu Kapat'
                                      : 'Yeni Coğrafi Unsur Ekle'}
                                  </span>
                                </button>

                                {showAddFeatureForm && (
                                  <form
                                    onSubmit={handleCreateAtlasFeature}
                                    data-testid="add-atlas-feature-form"
                                    className="rounded-lg border border-sky-200 bg-sky-50/60 p-3 space-y-2 dark:border-sky-900/70 dark:bg-sky-950/30"
                                  >
                                    <p className="text-xs font-bold text-sky-950 dark:text-sky-100">
                                      Haritaya Yeni Unsur Ekle
                                    </p>
                                    <div className="space-y-1">
                                      <label
                                        htmlFor="atlas-new-feature-name"
                                        className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                      >
                                        Unsur Adı
                                      </label>
                                      <input
                                        id="atlas-new-feature-name"
                                        type="text"
                                        value={newFeatureName}
                                        onChange={(e) => setNewFeatureName(e.target.value)}
                                        placeholder="Örn: Sultansazlığı, Atatürk Barajı..."
                                        required
                                        className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="space-y-1">
                                        <label
                                          htmlFor="atlas-new-feature-category"
                                          className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                          Kategori
                                        </label>
                                        <input
                                          id="atlas-new-feature-category"
                                          list={`atlas-cat-list-${module.id}`}
                                          type="text"
                                          value={newFeatureCategory}
                                          onChange={(e) => setNewFeatureCategory(e.target.value)}
                                          placeholder="Kategori..."
                                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                        <datalist id={`atlas-cat-list-${module.id}`}>
                                          {effectiveCategories.map((cat) => (
                                            <option key={cat} value={cat} />
                                          ))}
                                        </datalist>
                                      </div>
                                      <div className="space-y-1">
                                        <label
                                          htmlFor="atlas-new-feature-shape"
                                          className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                          Harita Şekli
                                        </label>
                                        <select
                                          id="atlas-new-feature-shape"
                                          value={newFeatureShape}
                                          onChange={(e) =>
                                            setNewFeatureShape(
                                              e.target.value as 'zone' | 'line' | 'point'
                                            )
                                          }
                                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                          <option value="point">Nokta / Pin</option>
                                          <option value="zone">Alan / Göl / Bölge</option>
                                          <option value="line">Çizgi / Akarsu / Dağ</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div className="space-y-1">
                                      <label
                                        htmlFor="atlas-new-feature-region"
                                        className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                      >
                                        Bölge / Konum (Opsiyonel)
                                      </label>
                                      <input
                                        id="atlas-new-feature-region"
                                        type="text"
                                        value={newFeatureRegion}
                                        onChange={(e) => setNewFeatureRegion(e.target.value)}
                                        placeholder="Örn: İç Anadolu, Güney Amerika..."
                                        className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                      />
                                    </div>
                                    <button
                                      type="submit"
                                      data-testid="submit-add-atlas-feature-btn"
                                      disabled={!newFeatureName.trim()}
                                      className="w-full rounded-md bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 disabled:opacity-45 cursor-pointer"
                                    >
                                      Haritaya Ekle
                                    </button>
                                  </form>
                                )}
                              </div>
                            )}

                            {/* Pin + Shape Linked Drag Toggle */}
                            <label className="flex items-center gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-2 text-[11px] font-medium text-amber-950 cursor-pointer dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
                              <input
                                type="checkbox"
                                checked={linkPinDragToShape}
                                onChange={(e) => setLinkPinDragToShape(e.target.checked)}
                                className="h-3.5 w-3.5 rounded accent-amber-600"
                              />
                              <span>Pinden çekince çizgi/alanı birlikte taşı</span>
                            </label>

                            {/* Selected Feature Shape & Name Controls */}
                            {selFeature && selEntry && (
                              <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                                    #{selFeature.pinNumber} {selEntry.name}
                                  </p>
                                  <div className="flex shrink-0 items-center gap-1">
                                    {onUpdateAtlasItemMeta && (
                                      <button
                                        type="button"
                                        data-testid="edit-atlas-feature-meta-btn"
                                        onClick={() => setIsEditingFeatureMeta((prev) => !prev)}
                                        aria-label="Unsur adını düzenle"
                                        title="Adı ve kategoriyi düzenle"
                                        className={`rounded border p-1 transition-colors cursor-pointer ${
                                          isEditingFeatureMeta
                                            ? 'border-sky-500 bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-200'
                                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                        }`}
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </button>
                                    )}
                                    {onDeleteAtlasItem && (
                                      <button
                                        type="button"
                                        data-testid="delete-atlas-feature-btn"
                                        onClick={() =>
                                          setConfirmDeleteFeatureId((prev) =>
                                            prev === selEntry.id ? null : selEntry.id
                                          )
                                        }
                                        aria-label="Unsuru haritadan sil"
                                        title="Unsuru haritadan sil"
                                        className="rounded border border-rose-200 bg-white p-1 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-400 cursor-pointer"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    )}
                                    {Boolean(draftEdits[selFeature.entryId]) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleResetSingleFeature(selFeature.entryId)
                                        }
                                        className="ml-1 shrink-0 text-[11px] font-semibold text-amber-700 hover:underline dark:text-amber-400 cursor-pointer"
                                      >
                                        Sıfırla
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {isEditingFeatureMeta && onUpdateAtlasItemMeta && (
                                  <form
                                    onSubmit={handleSaveFeatureMeta}
                                    data-testid="rename-atlas-feature-form"
                                    className="rounded-md border border-sky-200 bg-white p-2 space-y-1.5 dark:border-sky-900/70 dark:bg-slate-900"
                                  >
                                    <input
                                      type="text"
                                      aria-label="Unsur adı"
                                      value={editFeatureName}
                                      onChange={(e) => setEditFeatureName(e.target.value)}
                                      required
                                      className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                    />
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <input
                                        type="text"
                                        aria-label="Kategori"
                                        value={editFeatureCategory}
                                        onChange={(e) => setEditFeatureCategory(e.target.value)}
                                        placeholder="Kategori"
                                        className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                      />
                                      <input
                                        type="text"
                                        aria-label="Bölge"
                                        value={editFeatureRegion}
                                        onChange={(e) => setEditFeatureRegion(e.target.value)}
                                        placeholder="Bölge"
                                        className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                      />
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setIsEditingFeatureMeta(false)}
                                        className="rounded px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:text-slate-300 cursor-pointer"
                                      >
                                        İptal
                                      </button>
                                      <button
                                        type="submit"
                                        data-testid="save-atlas-feature-meta-btn"
                                        disabled={!editFeatureName.trim()}
                                        className="rounded bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-800 disabled:opacity-45 cursor-pointer"
                                      >
                                        Adı Kaydet
                                      </button>
                                    </div>
                                  </form>
                                )}

                                {confirmDeleteFeatureId === selEntry.id && onDeleteAtlasItem && (
                                  <div className="flex items-center justify-between gap-2 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] dark:border-rose-900 dark:bg-rose-950/40">
                                    <span className="text-rose-800 dark:text-rose-300">
                                      <strong>{selEntry.name}</strong> silinsin mi?
                                    </span>
                                    <div className="flex shrink-0 items-center gap-1.5">
                                      <button
                                        type="button"
                                        data-testid="confirm-delete-atlas-feature-btn"
                                        onClick={handleDeleteSelectedFeature}
                                        className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700 cursor-pointer"
                                      >
                                        Evet, Sil
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteFeatureId(null)}
                                        className="text-slate-600 hover:underline dark:text-slate-300 cursor-pointer"
                                      >
                                        Vazgeç
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Areal Zone Reshape Controls */}
                                {activeZone && (
                                  <div className="space-y-2.5 pt-1 border-t border-slate-200/80 dark:border-slate-800">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                        Alansal Düzeltme
                                      </span>
                                      {selZones.length > 1 && (
                                        <div className="flex items-center gap-1">
                                          {selZones.map((_, zIdx) => (
                                            <button
                                              key={zIdx}
                                              type="button"
                                              onClick={() => setEditorSelectedZoneIndex(zIdx)}
                                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                                                activeZoneIdx === zIdx
                                                  ? 'bg-amber-600 text-white'
                                                  : 'bg-white text-slate-600 border border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                                              }`}
                                            >
                                              Alan {zIdx + 1}
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const baseOv = draftEdits[selFeature.entryId] ?? {};
                                          const nextZones = scaleAtlasZoneByFactor(
                                            selZones,
                                            activeZoneIdx,
                                            0.85,
                                            mapConfig.kind
                                          );
                                          handleUpdateFeatureEdit(
                                            selFeature.entryId,
                                            { ...baseOv, zones: nextZones },
                                            true
                                          );
                                        }}
                                        className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                                      >
                                        <Minimize2 className="h-3 w-3" />
                                        Küçült (-15%)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const baseOv = draftEdits[selFeature.entryId] ?? {};
                                          const nextZones = scaleAtlasZoneByFactor(
                                            selZones,
                                            activeZoneIdx,
                                            1.15,
                                            mapConfig.kind
                                          );
                                          handleUpdateFeatureEdit(
                                            selFeature.entryId,
                                            { ...baseOv, zones: nextZones },
                                            true
                                          );
                                        }}
                                        className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                                      >
                                        <Maximize2 className="h-3 w-3" />
                                        Büyüt (+15%)
                                      </button>
                                    </div>

                                    <div className="space-y-1.5 text-[11px]">
                                      <label className="block">
                                        <span className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                          <span>Genişlik (rx)</span>
                                          <strong className="font-mono tabular-nums">
                                            {Math.round(activeZone.rx)}
                                          </strong>
                                        </span>
                                        <input
                                          type="range"
                                          min={minR}
                                          max={maxRx}
                                          value={Math.round(activeZone.rx)}
                                          aria-label="Alan genişliği"
                                          onChange={(e) => {
                                            const baseOv = draftEdits[selFeature.entryId] ?? {};
                                            const nextZones = updateAtlasZoneAt(
                                              selZones,
                                              activeZoneIdx,
                                              { rx: Number(e.target.value) },
                                              mapConfig.kind
                                            );
                                            handleUpdateFeatureEdit(
                                              selFeature.entryId,
                                              { ...baseOv, zones: nextZones },
                                              false
                                            );
                                          }}
                                          className="mt-1 w-full accent-amber-600"
                                        />
                                      </label>

                                      <label className="block">
                                        <span className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                          <span>Yükseklik (ry)</span>
                                          <strong className="font-mono tabular-nums">
                                            {Math.round(activeZone.ry)}
                                          </strong>
                                        </span>
                                        <input
                                          type="range"
                                          min={minR}
                                          max={maxRy}
                                          value={Math.round(activeZone.ry)}
                                          aria-label="Alan yüksekliği"
                                          onChange={(e) => {
                                            const baseOv = draftEdits[selFeature.entryId] ?? {};
                                            const nextZones = updateAtlasZoneAt(
                                              selZones,
                                              activeZoneIdx,
                                              { ry: Number(e.target.value) },
                                              mapConfig.kind
                                            );
                                            handleUpdateFeatureEdit(
                                              selFeature.entryId,
                                              { ...baseOv, zones: nextZones },
                                              false
                                            );
                                          }}
                                          className="mt-1 w-full accent-amber-600"
                                        />
                                      </label>

                                      <label className="block">
                                        <span className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                          <span>Döndürme Açısı</span>
                                          <strong className="font-mono tabular-nums">
                                            {Math.round(activeZone.rotation ?? 0)}°
                                          </strong>
                                        </span>
                                        <input
                                          type="range"
                                          min={-180}
                                          max={180}
                                          value={Math.round(activeZone.rotation ?? 0)}
                                          aria-label="Alan döndürme açısı"
                                          onChange={(e) => {
                                            const baseOv = draftEdits[selFeature.entryId] ?? {};
                                            const nextZones = updateAtlasZoneAt(
                                              selZones,
                                              activeZoneIdx,
                                              { rotation: Number(e.target.value) },
                                              mapConfig.kind
                                            );
                                            handleUpdateFeatureEdit(
                                              selFeature.entryId,
                                              { ...baseOv, zones: nextZones },
                                              false
                                            );
                                          }}
                                          className="mt-1 w-full accent-amber-600"
                                        />
                                      </label>
                                    </div>
                                    <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                      Harita üzerindeki kare kenar tutamaçlarından genişletip daraltabilir, turuncu elmastan orantılı büyütebilir, üst daireden döndürebilirsiniz.
                                    </p>
                                  </div>
                                )}

                                {/* Linear Vertex & Branch Reshape Controls */}
                                {selLines.length > 0 && (
                                  <div className="space-y-2 pt-1 border-t border-slate-200/80 dark:border-slate-800">
                                    <div className="flex items-center justify-between text-[11px]">
                                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                                        Çizgisel Düzeltme
                                      </span>
                                      <span
                                        data-testid="atlas-branch-summary"
                                        className="font-mono text-slate-500 tabular-nums"
                                      >
                                        {selLines.length} kol · {totalLineVertices} nokta
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <button
                                        type="button"
                                        data-testid="sidebar-atlas-edit-points-btn"
                                        aria-pressed={editorLinearTool === 'edit-points'}
                                        onClick={() => setEditorLinearTool('edit-points')}
                                        className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                          editorLinearTool === 'edit-points'
                                            ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                                        }`}
                                      >
                                        <SlidersHorizontal className="h-3.5 w-3.5" />
                                        Nokta Düzenle
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="sidebar-atlas-move-pin-btn"
                                        aria-pressed={editorLinearTool === 'move-pin'}
                                        onClick={() =>
                                          setEditorLinearTool((prev) =>
                                            prev === 'move-pin' ? 'edit-points' : 'move-pin'
                                          )
                                        }
                                        className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                          editorLinearTool === 'move-pin'
                                            ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                                            : 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
                                        }`}
                                      >
                                        <MapPin className="h-3.5 w-3.5" />
                                        Pin Taşı
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="sidebar-atlas-add-branch-btn"
                                        aria-pressed={editorLinearTool === 'branch'}
                                        onClick={() =>
                                          setEditorLinearTool((prev) =>
                                            prev === 'branch' ? 'edit-points' : 'branch'
                                          )
                                        }
                                        className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                          editorLinearTool === 'branch'
                                            ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                                            : 'border-orange-200 bg-orange-50/70 text-orange-800 hover:bg-orange-100 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-200'
                                        }`}
                                      >
                                        <GitBranch className="h-3.5 w-3.5" />
                                        Kol Ekle
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="sidebar-atlas-redraw-btn"
                                        aria-pressed={editorLinearTool === 'draw'}
                                        onClick={() =>
                                          setEditorLinearTool((prev) =>
                                            prev === 'draw' ? 'edit-points' : 'draw'
                                          )
                                        }
                                        className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                          editorLinearTool === 'draw'
                                            ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                                        }`}
                                      >
                                        <PenTool className="h-3.5 w-3.5" />
                                        Yeniden Çiz
                                      </button>
                                    </div>
                                    {editorLinearTool === 'move-pin' && (
                                      <p className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] font-medium text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                                        Pin Taşı aktif: Haritada pini yerleştirmek istediğiniz yere tıklayın veya sürükleyin (çizgi sabit kalır).
                                      </p>
                                    )}
                                    {editorLinearTool === 'branch' && (
                                      <p className="rounded-md border border-orange-200 bg-orange-50 px-2 py-1.5 text-[11px] font-medium text-orange-900 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-200">
                                        Kol Ekle aktif: Haritada basılı tutup sürükleyerek yeni yan kol çizin.
                                      </p>
                                    )}
                                    {editorLinearTool === 'draw' && (
                                      <p className="rounded-md border border-orange-200 bg-orange-50 px-2 py-1.5 text-[11px] font-medium text-orange-900 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-200">
                                        Yeniden Çiz aktif: Haritada sürükleyerek ana çizgiyi baştan çizin.
                                      </p>
                                    )}
                                    {selLines.length > 1 && (
                                      <button
                                        type="button"
                                        data-testid="sidebar-atlas-remove-branch-btn"
                                        onClick={() => {
                                          const baseOv = draftEdits[selFeature.entryId] ?? {};
                                          const nextLines = removeAtlasLineBranch(
                                            selLines,
                                            selLines.length - 1
                                          );
                                          handleUpdateFeatureEdit(
                                            selFeature.entryId,
                                            { ...baseOv, lines: nextLines },
                                            true
                                          );
                                        }}
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Son Kolu Sil ({selLines.length}. kol)
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const baseOv = draftEdits[selFeature.entryId] ?? {};
                                        const nextLines = subdivideLongestAtlasLine(
                                          selLines,
                                          mapConfig.kind,
                                          mapBounds
                                        );
                                        handleUpdateFeatureEdit(
                                          selFeature.entryId,
                                          { ...baseOv, lines: nextLines },
                                          true
                                        );
                                      }}
                                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                      Ara Kıvrım Noktası Ekle
                                    </button>
                                    <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                      Nokta Düzenle modunda turuncu noktaları ok imleciyle tutup şekli düzeltin, kesikli ara noktadan kıvrım ekleyin, sağ tıkla silin. Tüm çizgiyi taşımak için numaralı pinden sürükleyin.
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="max-h-[220px] space-y-1 overflow-y-auto pr-1">
                              {effectiveEntries.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                  Henüz harita unsuru yok. Yukarıdan{' '}
                                  <strong>Yeni Coğrafi Unsur Ekle</strong> ile başlayın.
                                </p>
                              ) : (
                                effectiveEntries.map((entry) => {
                                  const isSel = editorSelectedEntryId === entry.id;
                                  const isCustom = Boolean(draftEdits[entry.id]);
                                  return (
                                    <button
                                      key={entry.id}
                                      type="button"
                                      onClick={() => {
                                        setEditorSelectedEntryId(entry.id);
                                        setEditorSelectedZoneIndex(0);
                                      }}
                                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                                        isSel
                                          ? 'border-amber-500 bg-amber-50 text-amber-950 dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-100'
                                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                                      }`}
                                    >
                                      <span className="flex items-center gap-2 min-w-0">
                                        <span className="font-mono font-bold text-slate-500">
                                          #{featurePinByEntryId[entry.id]}
                                        </span>
                                        <span className="truncate font-medium">{entry.name}</span>
                                      </span>
                                      {isCustom && (
                                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                                      )}
                                    </button>
                                  );
                                })
                              )}
                            </div>

                            {deletedBuiltInsCount > 0 && onRestoreDeletedAtlasItems && (
                              <button
                                type="button"
                                onClick={() => {
                                  onRestoreDeletedAtlasItems(module.id);
                                  setSaveToast('Silinen varsayılan unsurlar geri yüklendi.');
                                }}
                                className="w-full rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 cursor-pointer"
                              >
                                Silinenleri Geri Yükle ({deletedBuiltInsCount})
                              </button>
                            )}
                            <div className="space-y-2">
                              <button
                                type="button"
                                onClick={handleSavePinEdits}
                                className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                                  'mint',
                                  true
                                )}`}
                              >
                                <Save className="h-4 w-4" />
                                Düzenlemeyi Kaydet
                              </button>
                              {saveToast && (
                                <button
                                  type="button"
                                  data-testid="atlas-sidebar-finish-editing-btn"
                                  onClick={() => {
                                    setSaveToast(null);
                                    handleModeChange('eslestirme');
                                  }}
                                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                                    'sky',
                                    true
                                  )}`}
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                  Düzenlemeyi Bitir
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </aside>
                )}
                </div>

                {/* Bottom Overflow Pin Strip (Desktop only — mobile uses unified tray right below map) */}
                {mode === 'eslestirme' && !useMapOverlayChips && bottomEntries.length > 0 && (
                  <div
                    aria-label="Alt harita seçenekleri"
                    data-testid="bottom-overflow-chips"
                    className="hidden lg:block rounded-xl border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {bottomEntries.map((entry, idx) => (
                        <ColoredChoiceChip
                          key={entry.id}
                          id={entry.id}
                          label={entry.name}
                          side="bottom"
                          color={
                            entryColorById[entry.id] ??
                            getCalloutColor(
                              idx + leftEntries.length + rightEntries.length + topEntries.length
                            )
                          }
                          isMatched={matchedIds.has(entry.id)}
                          isSelected={selectedListEntryId === entry.id}
                          isDragging={draggingItemId === entry.id}
                          pinNumber={featurePinByEntryId[entry.id]}
                          disabled={sessionFinished}
                          onPointerStart={startArmDrag}
                          onKeyboardActivate={handleListEntryClick}
                          onHoverChange={(id) =>
                            setHoveredEntryId(id && matchedIds.has(id) ? id : null)
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CalloutArmStage>
        </section>
      )}

      {/* Filter & Search Bar for MEB Konu Kartları */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            {['Tümü', ...effectiveCategories].map((cat, idx) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    idx,
                    active
                  )}`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${module.title} içinde ara...`}
              aria-label={`${module.title} içinde ara`}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        {/* MEB Konu Kartları Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const isLearned = Boolean(learnedIds[entry.id]);
            const pinNum = featurePinByEntryId[entry.id];
            const entryPhoto = getAtlasEntryPhoto(module.id, entry);
            return (
              <article
                key={entry.id}
                className={`overflow-hidden rounded-xl border bg-white transition-colors dark:bg-slate-900 ${
                  isLearned
                    ? 'border-emerald-300 dark:border-emerald-800'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                  <img
                    src={
                      entryPhoto.src.startsWith('/assets/landforms/')
                        ? `${entryPhoto.src}?v=20261212`
                        : entryPhoto.src
                    }
                    alt={entryPhoto.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent px-4 pb-2.5 pt-8 flex items-end justify-between gap-2">
                    <span className="text-[11px] font-medium text-white/95">
                      {entryPhoto.caption}
                    </span>
                    {pinNum && (
                      <span className="font-mono text-[11px] font-bold text-white/90">
                        Harita #{pinNum}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {entry.category} · {entry.region}
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-50">
                        {entry.name}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLearned(entry.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                        isLearned ? 'mint' : 'lilac',
                        isLearned
                      )}`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isLearned ? 'Öğrenildi' : 'Öğrendim'}
                    </button>
                  </div>

                  <p className="mt-2 font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {entry.metric}
                  </p>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {entry.summary}
                  </p>

                  <div className="mt-3.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Sınav Notu:{' '}
                    </span>
                    {entry.examTip}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Mini-Quiz + University Exam Questions */}
      {combinedQuiz.length > 0 && (
        <section
          data-section-key={`atlas:${module.id}:quiz`}
          data-section-label="Konu Testi ve Sorular"
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                Çıkmış Sorular &amp; Konu Testi · TYT / AYT / MSÜ
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-50">
                {module.title} — Üniversite Sınavı &amp; Konu Soruları
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Doğru:{' '}
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {quizCorrectCount}/{combinedQuiz.length}
                </strong>
              </div>
              {onOpenExamCenter && (
                <button
                  type="button"
                  onClick={onOpenExamCenter}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'lavender'
                  )}`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Tüm Sınav Soruları
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 space-y-6">
            {combinedQuiz.map((q, qIdx) => {
              const selected = quizAnswers[q.id];
              const isAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;
              return (
                <div key={q.id} className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {q.examSource && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 font-mono text-[11px] font-bold text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                        {q.examSource}
                      </span>
                    )}
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {qIdx + 1}. {q.question}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((option, optIdx) => {
                      const picked = selected === optIdx;
                      const showRight = isAnswered && optIdx === q.correctIndex;
                      const showWrong = isAnswered && picked && !isCorrect;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            if (isAnswered) return;
                            const nextAnswers = { ...quizAnswers, [q.id]: optIdx };
                            setQuizAnswers(nextAnswers);
                            const answeredCount = combinedQuiz.filter(
                              (item) => nextAnswers[item.id] !== undefined
                            ).length;
                            const nextCorrectCount = combinedQuiz.filter(
                              (item) => nextAnswers[item.id] === item.correctIndex
                            ).length;
                            const hit = optIdx === q.correctIndex;
                            if (answeredCount >= combinedQuiz.length) {
                              const pct = Math.round(
                                (nextCorrectCount / combinedQuiz.length) * 100
                              );
                              if (
                                isPerfectQuizSuccess(
                                  nextCorrectCount,
                                  combinedQuiz.length,
                                  pct
                                )
                              ) {
                                playTone('perfect', soundEnabled);
                                onPerfectCelebration?.();
                              } else {
                                playTone(hit ? 'complete' : 'wrong', soundEnabled);
                              }
                            } else {
                              playTone(hit ? 'correct' : 'wrong', soundEnabled);
                            }
                          }}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                            showRight
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                              : showWrong
                                ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-sky-700'
                          }`}
                        >
                          <span>
                            <strong className="mr-1.5 font-mono opacity-70">
                              {String.fromCharCode(65 + optIdx)})
                            </strong>
                            {option}
                          </span>
                          {showRight && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {showWrong && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-950/60 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-slate-100">
                        Çözüm Açıklaması:{' '}
                      </strong>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick Switcher to Other Atlas Pages */}
      <section className="rounded-xl border-2 border-slate-400/85 bg-white p-5 shadow-xs dark:border-slate-600 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Diğer Coğrafya Modüllerine Geç
          </h2>
          <button
            type="button"
            onClick={onBackHome}
            className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
          >
            Tümünü Anasayfada Gör
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {allModules.map((m) => {
            const isCurrent = m.id === module.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModule(m.id)}
                disabled={isCurrent}
                className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-2 text-xs font-semibold transition-colors ${
                  isCurrent
                    ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'border-slate-400/80 bg-white text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-sky-400 cursor-pointer'
                }`}
              >
                <span>{m.title}</span>
                {!isCurrent && <ArrowRight className="h-3 w-3 opacity-60" />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
