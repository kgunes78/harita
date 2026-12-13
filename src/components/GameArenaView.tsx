import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  GripVertical,
  HelpCircle,
  Moon,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BasinFilter,
  BasinId,
  EditorTool,
  GameMode,
  GameSessionResult,
  River,
  RiverGeometry,
} from '../types/geography';
import { BASIN_META, RIVERS } from '../data/rivers';
import {
  DEFAULT_MAP_TIMER_SECONDS,
  calculateAccuracy,
  calculateGameScore,
  filterRivers,
  formatTimer,
  getInitialTimerSeconds,
} from '../utils/gameEngine';
import { playTone } from '../utils/sound';
import { isPerfectMatchingSuccess } from '../utils/celebration';
import {
  buildCalloutColorMap,
  buildStrokeColorMap,
  computeBalancedSideRailMetrics,
  computeMaxPerSideForMapHeight,
  distributeChoicesAroundMap,
  getCalloutColor,
} from '../utils/calloutPalette';
import { getRiverLandformPhoto } from '../utils/landformMedia';
import {
  getPastelButtonClass,
  type PastelTone,
} from '../utils/pastelButtons';
import { CalloutArmStage, ColoredChoiceChip } from './CalloutArmStage';
import { TurkeyRiverMap } from './TurkeyRiverMap';
import { MapEditorPanel } from './MapEditorPanel';
import { useMobileLandscapeContext } from '../hooks/useMobileLandscape';

interface GameArenaViewProps {
  initialBasin: BasinFilter;
  initialMode: GameMode;
  initialExploreRiverId: string | null;
  practiceRiverIds: string[] | null;
  resetSignal: number;
  darkMode: boolean;
  soundEnabled: boolean;
  customGeometry: Record<string, RiverGeometry>;
  canUndoGeometry: boolean;
  hasUnsavedGeometry: boolean;
  onUpdateGeometry: (
    riverId: string,
    next: RiverGeometry,
    recordHistory?: boolean
  ) => void;
  onSaveGeometry: () => void;
  onUndoGeometry: () => void;
  onResetRiverGeometry: (riverId: string) => void;
  onResetAllGeometry: () => void;
  onImportGeometryJson: (jsonText: string) => boolean;
  onToggleDarkMode: () => void;
  onToggleSound: () => void;
  onPerfectCelebration?: () => void;
  onClearPracticeList: () => void;
  onSessionComplete: (result: GameSessionResult, matchedIds: string[]) => void;
  onRecordMiss: (riverId: string) => void;
  onRecordMastery: (riverId: string) => void;
  rivers?: River[];
  deletedRiversCount?: number;
  onAddRiver?: (params: {
    name: string;
    basin: BasinId;
    regionSummary?: string;
  }) => string | null;
  onUpdateRiverMeta?: (
    riverId: string,
    patch: { name?: string; basin?: BasinId; regionSummary?: string }
  ) => void;
  onDeleteRiver?: (riverId: string) => void;
  onRestoreDeletedRivers?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenAdminPanel?: () => void;
}

const BASIN_FILTERS: { id: BasinFilter; label: string }[] = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'ege', label: 'Ege' },
  { id: 'akdeniz', label: 'Akdeniz' },
  { id: 'karadeniz', label: 'Karadeniz' },
  { id: 'marmara', label: 'Marmara' },
  { id: 'basra', label: 'Basra' },
  { id: 'hazar', label: 'Hazar' },
];

export function GameArenaView({
  initialBasin,
  initialMode,
  initialExploreRiverId,
  practiceRiverIds,
  resetSignal,
  darkMode,
  soundEnabled,
  customGeometry,
  canUndoGeometry,
  hasUnsavedGeometry,
  onUpdateGeometry,
  onSaveGeometry,
  onUndoGeometry,
  onResetRiverGeometry,
  onResetAllGeometry,
  onImportGeometryJson,
  onToggleDarkMode,
  onToggleSound,
  onPerfectCelebration,
  onClearPracticeList,
  onSessionComplete,
  onRecordMiss,
  onRecordMastery,
  rivers = RIVERS,
  deletedRiversCount = 0,
  onAddRiver,
  onUpdateRiverMeta,
  onDeleteRiver,
  onRestoreDeletedRivers,
  isAdminAuthenticated = false,
  onOpenAdminPanel,
}: GameArenaViewProps) {
  const { isMobileLandscape } = useMobileLandscapeContext();
  const [mode, setMode] = useState<GameMode>(() =>
    initialMode === 'duzenle' && !isAdminAuthenticated ? 'eslestirme' : initialMode
  );
  const [basin, setBasin] = useState<BasinFilter>(initialBasin);
  const [searchQuery, setSearchQuery] = useState('');

  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [selectedRiverId, setSelectedRiverId] = useState<string | null>(null);
  const [hoveredRiverId, setHoveredRiverId] = useState<string | null>(null);
  const [wrongPinId, setWrongPinId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    kind: 'info' | 'correct' | 'wrong';
    text: string;
  } | null>(null);

  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHintText, setShowHintText] = useState(false);

  const [findQueue, setFindQueue] = useState<string[]>([]);
  const [exploreRiverId, setExploreRiverId] = useState<string>(
    initialExploreRiverId ?? 'kizilirmak'
  );
  const [editorRiverId, setEditorRiverId] = useState<string>('kizilirmak');
  const [editorTool, setEditorTool] = useState<EditorTool>('edit-points');
  const [linkPinToRiver, setLinkPinToRiver] = useState(true);
  const [editorSavedNotice, setEditorSavedNotice] = useState(false);

  const handleSaveEditorChanges = useCallback(() => {
    onSaveGeometry();
    setEditorSavedNotice(true);
  }, [onSaveGeometry]);

  const handleFinishEditing = useCallback(() => {
    setEditorSavedNotice(false);
    setMode('eslestirme');
  }, []);

  useEffect(() => {
    if (hasUnsavedGeometry) {
      setEditorSavedNotice(false);
    }
  }, [hasUnsavedGeometry]);

  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MAP_TIMER_SECONDS);
  const [sessionFinished, setSessionFinished] = useState(false);
  const sessionSavedRef = useRef(false);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    setBasin(initialBasin);
  }, [initialBasin]);

  useEffect(() => {
    if (initialMode === 'duzenle' && !isAdminAuthenticated) {
      setMode('eslestirme');
    } else {
      setMode(initialMode);
    }
  }, [initialMode, isAdminAuthenticated]);

  useEffect(() => {
    if (!isAdminAuthenticated && mode === 'duzenle') {
      setMode('eslestirme');
    }
  }, [isAdminAuthenticated, mode]);

  useEffect(() => {
    if (initialExploreRiverId) {
      setExploreRiverId(initialExploreRiverId);
    }
  }, [initialExploreRiverId]);

  const riversById = useMemo(() => {
    const rec: Record<string, River> = {};
    for (const r of rivers) rec[r.id] = r;
    return rec;
  }, [rivers]);

  useEffect(() => {
    if (rivers.length > 0 && !riversById[editorRiverId]) {
      setEditorRiverId(rivers[0].id);
    }
  }, [rivers, riversById, editorRiverId]);

  useEffect(() => {
    if (rivers.length > 0 && !riversById[exploreRiverId]) {
      setExploreRiverId(rivers[0].id);
    }
  }, [rivers, riversById, exploreRiverId]);

  const roundRivers = useMemo(() => {
    if (practiceRiverIds && practiceRiverIds.length > 0) {
      const set = new Set(practiceRiverIds);
      return rivers.filter((r) => set.has(r.id));
    }
    return filterRivers(rivers, basin, '');
  }, [rivers, basin, practiceRiverIds]);

  const visibleSidebarRivers = useMemo(() => {
    return filterRivers(roundRivers, 'tumu', searchQuery);
  }, [roundRivers, searchQuery]);

  const alphabeticalSidebarRivers = useMemo(
    () =>
      [...visibleSidebarRivers].sort((a, b) =>
        a.name.localeCompare(b.name, 'tr-TR')
      ),
    [visibleSidebarRivers]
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
  }, [mode]);

  const maxPerSide = useMemo(
    () =>
      computeMaxPerSideForMapHeight(
        measuredMapHeight,
        alphabeticalSidebarRivers,
        matchedIds,
        (r) => r.id,
        (r) => r.name
      ),
    [measuredMapHeight, alphabeticalSidebarRivers, matchedIds]
  );

  const {
    left: leftRivers,
    right: rightRivers,
    top: topRivers,
    bottom: bottomRivers,
  } = useMemo(
    () =>
      distributeChoicesAroundMap(
        alphabeticalSidebarRivers,
        matchedIds,
        (r) => r.id,
        maxPerSide
      ),
    [alphabeticalSidebarRivers, matchedIds, maxPerSide]
  );

  const leftRailMetrics = useMemo(
    () => computeBalancedSideRailMetrics(leftRivers.length, measuredMapHeight),
    [leftRivers.length, measuredMapHeight]
  );
  const rightRailMetrics = useMemo(
    () => computeBalancedSideRailMetrics(rightRivers.length, measuredMapHeight),
    [rightRivers.length, measuredMapHeight]
  );

  const riverColorById = useMemo(
    () => buildCalloutColorMap(roundRivers.map((r) => r.id)),
    [roundRivers]
  );

  const riverStrokeById = useMemo(
    () => buildStrokeColorMap(riverColorById),
    [riverColorById]
  );

  const riverLabelById = useMemo(() => {
    const rec: Record<string, string> = {};
    for (const r of rivers) rec[r.id] = r.name;
    return rec;
  }, [rivers]);

  const riverPinById = useMemo(() => {
    const rec: Record<string, number> = {};
    for (const r of rivers) rec[r.id] = r.pinNumber;
    return rec;
  }, [rivers]);

  const mobileOverlayItems = useMemo(
    () =>
      visibleSidebarRivers.map((river) => ({
        id: river.id,
        label: river.name,
        pinNumber: river.pinNumber,
        isMatched: matchedIds.has(river.id),
        isSelected: selectedRiverId === river.id,
      })),
    [visibleSidebarRivers, matchedIds, selectedRiverId]
  );

  const [mapLayoutTick, setMapLayoutTick] = useState(0);

  const resetRound = useCallback(
    (nextMode: GameMode, targetRivers: River[]) => {
      setMatchedIds(new Set());
      setSelectedPinId(null);
      setSelectedRiverId(null);
      setWrongPinId(null);
      setFeedbackBanner(null);
      setStreak(0);
      setBestStreak(0);
      setWrongAttempts(0);
      setHintsUsed(0);
      setShowHintText(false);
      setSessionFinished(false);
      sessionSavedRef.current = false;
      startedAtRef.current = Date.now();
      setSecondsLeft(getInitialTimerSeconds(targetRivers.length, nextMode));

      if (nextMode === 'haritada-bul') {
        const shuffled = [...targetRivers]
          .map((r) => r.id)
          .sort((a, b) => {
            const hashA = a.charCodeAt(0) * 31 + a.length * 17;
            const hashB = b.charCodeAt(0) * 31 + b.length * 17;
            return hashA - hashB;
          });
        setFindQueue(shuffled);
      } else {
        setFindQueue([]);
      }
    },
    []
  );

  useEffect(() => {
    resetRound(mode, roundRivers);
  }, [mode, roundRivers, resetSignal, resetRound]);

  // Countdown timer for timed game modes
  useEffect(() => {
    if (mode === 'kesif' || mode === 'duzenle' || sessionFinished) return;
    if (secondsLeft <= 0) {
      setSessionFinished(true);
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
  }, [mode, sessionFinished, secondsLeft]);

  const currentScore = useMemo(
    () =>
      calculateGameScore({
        correctCount: matchedIds.size,
        totalCount: roundRivers.length,
        wrongAttempts,
        hintsUsed,
        bestStreak,
      }),
    [matchedIds.size, roundRivers.length, wrongAttempts, hintsUsed, bestStreak]
  );

  const accuracyPct = useMemo(
    () => calculateAccuracy(matchedIds.size, wrongAttempts),
    [matchedIds.size, wrongAttempts]
  );

  useEffect(() => {
    if (
      !sessionFinished ||
      mode === 'kesif' ||
      mode === 'duzenle' ||
      sessionSavedRef.current
    ) {
      return;
    }
    sessionSavedRef.current = true;
    const elapsedSec = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 1000)
    );
    const result: GameSessionResult = {
      id: `game-${Date.now()}`,
      dateIso: new Date().toISOString(),
      mode,
      basin,
      score: currentScore,
      correctCount: matchedIds.size,
      totalCount: roundRivers.length,
      accuracyPct,
      durationSec: elapsedSec,
      bestStreak,
    };
    onSessionComplete(result, Array.from(matchedIds));
    const isPerfect = isPerfectMatchingSuccess(
      matchedIds.size,
      roundRivers.length,
      accuracyPct,
      currentScore
    );
    if (matchedIds.size < roundRivers.length) {
      playTone('timeup', soundEnabled);
    } else if (isPerfect) {
      playTone('perfect', soundEnabled);
      onPerfectCelebration?.();
    } else {
      playTone('complete', soundEnabled);
    }
  }, [
    sessionFinished,
    mode,
    basin,
    currentScore,
    matchedIds,
    roundRivers.length,
    accuracyPct,
    bestStreak,
    onSessionComplete,
    onPerfectCelebration,
    soundEnabled,
  ]);

  const currentTargetRiver: River | null = useMemo(() => {
    if (mode !== 'haritada-bul' || findQueue.length === 0) return null;
    return riversById[findQueue[0]] ?? null;
  }, [mode, findQueue, riversById]);

  const attemptMatch = (pinRiverId: string, chosenRiverId: string) => {
    if (sessionFinished || matchedIds.has(pinRiverId)) return;

    if (pinRiverId === chosenRiverId) {
      const river = riversById[pinRiverId];
      if (!river) return;
      const nextMatched = new Set(matchedIds);
      nextMatched.add(pinRiverId);
      setMatchedIds(nextMatched);
      setSelectedPinId(null);
      setSelectedRiverId(null);
      setWrongPinId(null);
      setShowHintText(false);

      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      onRecordMastery(pinRiverId);
      playTone('correct', soundEnabled, nextStreak);

      setFeedbackBanner({
        kind: 'correct',
        text: `Doğru: ${river.name} (#${river.pinNumber} · ${river.basinLabel} · ${river.lengthKm} km)`,
      });

      if (mode === 'haritada-bul') {
        setFindQueue((q) => q.filter((id) => id !== pinRiverId));
      }

      if (nextMatched.size >= roundRivers.length) {
        setSessionFinished(true);
      }
    } else {
      const expected =
        riversById[mode === 'haritada-bul' ? chosenRiverId : pinRiverId];
      if (!expected) return;
      setWrongAttempts((w) => w + 1);
      setStreak(0);
      setWrongPinId(pinRiverId);
      onRecordMiss(expected.id);
      playTone('wrong', soundEnabled);

      setFeedbackBanner({
        kind: 'wrong',
        text:
          mode === 'haritada-bul'
            ? `Yanlış çizgi. İpucu: ${expected.name}, ${expected.basinLabel} bölgesindedir.`
            : `Eşleşmedi. Seçtiğiniz akarsu çizgisi ${expected.basinLabel} içinde yer alır.`,
      });

      window.setTimeout(() => {
        setWrongPinId((curr) => (curr === pinRiverId ? null : curr));
      }, 650);
    }
  };

  const handlePinClick = (pinRiverId: string) => {
    if (mode === 'duzenle') {
      setEditorRiverId(pinRiverId);
      return;
    }

    if (mode === 'kesif') {
      setExploreRiverId(pinRiverId);
      return;
    }

    if (mode === 'haritada-bul') {
      if (!currentTargetRiver) return;
      attemptMatch(pinRiverId, currentTargetRiver.id);
      return;
    }

    if (matchedIds.has(pinRiverId)) return;
    if (selectedRiverId) {
      attemptMatch(pinRiverId, selectedRiverId);
    } else {
      setSelectedPinId((prev) => (prev === pinRiverId ? null : pinRiverId));
    }
  };

  const handleSidebarRiverClick = (riverId: string) => {
    if (mode === 'kesif') {
      setExploreRiverId(riverId);
      return;
    }
    if (mode !== 'eslestirme' || matchedIds.has(riverId)) return;

    if (selectedPinId) {
      attemptMatch(selectedPinId, riverId);
    } else {
      setSelectedRiverId((prev) => (prev === riverId ? null : riverId));
    }
  };

  const handlePinDrop = (pinRiverId: string, draggedRiverId: string) => {
    if (mode !== 'eslestirme') return;
    attemptMatch(pinRiverId, draggedRiverId);
  };

  const handleShowHint = () => {
    if (!showHintText) {
      setShowHintText(true);
      setHintsUsed((h) => h + 1);
    }
  };

  const handleSkipTarget = () => {
    if (findQueue.length <= 1) return;
    setFindQueue((q) => [...q.slice(1), q[0]]);
    setShowHintText(false);
  };

  const inspectedRiver = riversById[exploreRiverId] ?? roundRivers[0] ?? rivers[0] ?? RIVERS[0];
  const remainingCount = Math.max(0, roundRivers.length - matchedIds.size);

  const renderRiverButton = (river: River) => {
    const isMatched = matchedIds.has(river.id);
    const isSelected =
      mode === 'kesif'
        ? exploreRiverId === river.id
        : selectedRiverId === river.id;

    return (
      <button
        key={river.id}
        type="button"
        draggable={mode === 'eslestirme' && !isMatched}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', river.id);
          setSelectedRiverId(river.id);
        }}
        onClick={() => handleSidebarRiverClick(river.id)}
        onMouseEnter={() => {
          if (mode !== 'eslestirme' || isMatched) {
            setHoveredRiverId(river.id);
          }
        }}
        onMouseLeave={() => setHoveredRiverId(null)}
        disabled={mode === 'eslestirme' && isMatched}
        aria-pressed={isSelected}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${
          isMatched && mode === 'eslestirme'
            ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
            : isSelected
              ? 'border-sky-600 bg-sky-50 text-sky-900 font-semibold dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
              : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:bg-slate-800'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {mode === 'eslestirme' && !isMatched && (
            <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
          {isMatched && mode === 'eslestirme' && (
            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          )}
          <span className="truncate">{river.name}</span>
        </span>
        {(mode === 'kesif' || (mode === 'eslestirme' && isMatched)) && (
          <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
            #{river.pinNumber}
          </span>
        )}
      </button>
    );
  };

  const useMapOverlayChips = isMobileLandscape && mode === 'eslestirme';

  return (
    <div
      className={`mx-auto max-w-[1680px] ${
        isMobileLandscape
          ? 'px-2 py-1.5 space-y-1.5'
          : 'px-2.5 py-4 sm:px-4 lg:px-5 space-y-3'
      }`}
    >
      {/* Workspace Mode & Metrics Control Bar */}
      <section
        aria-label="Oyun kontrol çubuğu"
        className={`flex items-center justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
          isMobileLandscape
            ? 'flex-nowrap overflow-x-auto gap-2 px-2 py-1'
            : 'flex-wrap gap-2.5 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3'
        }`}
      >
        <div
          role="tablist"
          aria-label="Oyun modları"
          className={`flex items-center gap-1 ${
            isMobileLandscape ? 'shrink-0 flex-nowrap' : 'min-w-0 flex-wrap'
          }`}
        >
          {(
            [
              { id: 'eslestirme', label: 'Eşleştirme', tone: 'sky' },
              { id: 'haritada-bul', label: 'Haritada Bul', tone: 'lavender' },
              { id: 'kesif', label: 'Keşif Modu', tone: 'mint' },
              { id: 'duzenle', label: 'Harita Düzenle', tone: 'peach' },
            ] as { id: GameMode; label: string; tone: PastelTone }[]
          )
            .filter((m) => m.id !== 'duzenle' || isAdminAuthenticated)
            .map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isMobileLandscape
                    ? 'px-1.5 py-0.5 text-[10px]'
                    : 'px-3 py-1.5 text-xs sm:text-sm'
                } ${getPastelButtonClass(m.tone, mode === m.id)}`}
              >
                {m.label}
              </button>
            ))}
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

        {/* Live Metrics / Mode Context */}
        {mode === 'eslestirme' || mode === 'haritada-bul' ? (
          <div
            className={`flex items-center text-slate-600 dark:text-slate-300 ${
              isMobileLandscape
                ? 'shrink-0 flex-nowrap gap-1.5 text-[10px]'
                : 'min-w-0 flex-wrap gap-x-2 gap-y-1 text-[11px] sm:gap-x-3 sm:text-sm'
            }`}
          >
            <span className="whitespace-nowrap">
              {isMobileLandscape ? 'P:' : 'Puan: '}
              <strong className="font-mono font-bold text-sky-700 tabular-nums dark:text-sky-400">
                {currentScore}/100
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="whitespace-nowrap">
              <strong className="font-mono font-bold text-amber-600 tabular-nums dark:text-amber-400">
                {streak}x
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="whitespace-nowrap">
              <strong className="font-mono font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {matchedIds.size}/{roundRivers.length}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="whitespace-nowrap">
              <strong className="font-mono font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                %{accuracyPct}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums whitespace-nowrap ${
                secondsLeft <= 20
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-indigo-700 dark:text-indigo-400'
              }`}
            >
              <Clock className={isMobileLandscape ? 'h-3 w-3' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'} />
              <span>
                {isMobileLandscape ? (
                  formatTimer(secondsLeft)
                ) : (
                  <>
                    <span className="hidden sm:inline">Kalan: </span>
                    {formatTimer(secondsLeft)}
                  </>
                )}
              </span>
            </span>
          </div>
        ) : mode === 'kesif' ? (
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Serbest Çalışma Atlası · İncelemek için haritada bir çizgiye veya numaraya tıklayın
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {editorSavedNotice ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Düzenleme kaydedildi!
                </span>
              ) : hasUnsavedGeometry ? (
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  Kaydedilmemiş harita düzenlemesi var
                </span>
              ) : (
                'Ayrıntılı Harita Düzenleme · Çizgileri ve pin konumlarını düzenleyip kaydedin'
              )}
            </p>
            <button
              type="button"
              onClick={handleSaveEditorChanges}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                'mint',
                true
              )}`}
            >
              <Save className="h-3.5 w-3.5" />
              Düzenlemeyi Kaydet
            </button>
            {editorSavedNotice && (
              <button
                type="button"
                data-testid="toolbar-finish-editing-btn"
                onClick={handleFinishEditing}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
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

        {/* Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Sesleri kapat' : 'Sesleri aç'}
            className={`inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
              isMobileLandscape ? 'h-6 w-6' : 'h-9 w-9'
            } ${getPastelButtonClass('butter', soundEnabled)}`}
          >
            {soundEnabled ? (
              <Volume2 className={isMobileLandscape ? 'h-3 w-3' : 'h-4 w-4'} />
            ) : (
              <VolumeX className={`${isMobileLandscape ? 'h-3 w-3' : 'h-4 w-4'} opacity-60`} />
            )}
          </button>
          {!isMobileLandscape && (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Açık moda geç' : 'Koyu moda geç'}
              className={`hidden sm:inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'periwinkle',
                darkMode
              )}`}
            >
              {darkMode ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Açık Mod</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Koyu Mod</span>
                </>
              )}
            </button>
          )}
        </div>
      </section>

      {/* Search & Basin Filter Toolbar (Hidden in Harita Düzenle; compact single line in mobile landscape) */}
      {mode !== 'duzenle' && !useMapOverlayChips && (
        <section
          aria-label="Arama ve havza filtreleri"
          className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:px-4 sm:py-2.5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="relative w-full sm:w-auto">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Akarsu adı ara"
                placeholder="Akarsu adı ara..."
                className="w-full sm:w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-500"
              />
            </div>

            {practiceRiverIds && practiceRiverIds.length > 0 ? (
              <div className="flex items-center gap-2 text-xs font-medium text-amber-800 dark:text-amber-300">
                <span>Zayıf Nokta Pratiği ({practiceRiverIds.length} akarsu)</span>
                <button
                  type="button"
                  onClick={onClearPracticeList}
                  className="underline hover:text-amber-950 dark:hover:text-amber-100 cursor-pointer"
                >
                  Tümüne Dön
                </button>
              </div>
            ) : (
              <div
                className="flex w-full sm:w-auto flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:overflow-visible sm:pb-0"
                role="group"
                aria-label="Havza filtreleri"
              >
                {BASIN_FILTERS.map((f, idx) => {
                  const active = basin === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setBasin(f.id)}
                      aria-pressed={active}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${getPastelButtonClass(
                        idx,
                        active
                      )}`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="hidden xl:inline">
              {mode === 'eslestirme'
                ? 'Renkli seçeneklerden kol çıkararak haritadaki akarsuya sürükleyin veya tıklayarak eşleştirin'
                : mode === 'haritada-bul'
                  ? 'Gösterilen akarsuyun haritadaki çizgisine veya numarasına tıklayın'
                  : 'Bilgi kartını görmek için herhangi bir akarsu çizgisine tıklayın'}
            </span>
            <span className="font-mono font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              {mode === 'kesif'
                ? `${roundRivers.length} Akarsu`
                : `Kalan ${remainingCount}/${roundRivers.length}`}
            </span>
          </div>
        </section>
      )}

      {/* Active Target Bar for 'Haritada Bul' Mode */}
      {mode === 'haritada-bul' && currentTargetRiver && !sessionFinished && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-200 bg-sky-50/80 px-5 py-3.5 dark:border-sky-900 dark:bg-sky-950/40">
          <div>
            <p className="text-xs font-medium text-sky-800 dark:text-sky-300">
              Haritada Bulunacak Akarsu ({matchedIds.size + 1}/{roundRivers.length})
            </p>
            <p className="mt-0.5 text-xl font-bold text-slate-900 dark:text-slate-50">
              {currentTargetRiver.name}
            </p>
            {showHintText && (
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                İpucu: {BASIN_META[currentTargetRiver.basin].label} · Uzunluk:{' '}
                {currentTargetRiver.lengthKm} km · {currentTargetRiver.source}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShowHint}
              disabled={showHintText}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer ${getPastelButtonClass(
                'butter'
              )}`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              İpucu Göster
            </button>
            <button
              type="button"
              onClick={handleSkipTarget}
              disabled={findQueue.length <= 1}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer ${getPastelButtonClass(
                'peach'
              )}`}
            >
              Sonrakiye Geç
            </button>
          </div>
        </div>
      )}

      {/* Live Inline Feedback Line */}
      {feedbackBanner && mode !== 'duzenle' && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2 text-xs sm:text-sm font-medium ${
            feedbackBanner.kind === 'correct'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
              : feedbackBanner.kind === 'wrong'
                ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs underline opacity-70 hover:opacity-100 cursor-pointer"
          >
            Kapat
          </button>
        </div>
      )}

      {/* Main Stage wrapped in Wordwall-style CalloutArmStage */}
      <CalloutArmStage
        enabled={mode === 'eslestirme'}
        matchedIds={matchedIds}
        colorById={riverColorById}
        labelById={riverLabelById}
        pinNumberById={riverPinById}
        hoveredItemId={hoveredRiverId}
        selectedItemId={selectedRiverId}
        layoutVersion={`${basin}-${searchQuery}-${matchedIds.size}-${mapLayoutTick}-${isMobileLandscape}-${maxPerSide}`}
        mobileOverlayItems={useMapOverlayChips ? mobileOverlayItems : undefined}
        onArmDrop={(itemId, targetId) => handlePinDrop(targetId, itemId)}
        onChipClick={handleSidebarRiverClick}
        onMatchedLabelHover={setHoveredRiverId}
      >
        {({ startArmDrag, draggingItemId, dragHoveredTargetId }) => (
          <div className="space-y-2.5">
            {/* Top Overflow River Pin Strip (Desktop only — mobile uses unified tray below map) */}
            {mode === 'eslestirme' && !useMapOverlayChips && topRivers.length > 0 && (
              <div
                aria-label="Üst akarsu seçenekleri"
                data-testid="top-overflow-chips"
                className="hidden lg:block rounded-xl border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {topRivers.map((river, idx) => (
                    <ColoredChoiceChip
                      key={river.id}
                      id={river.id}
                      label={river.name}
                      side="top"
                      color={riverColorById[river.id] ?? getCalloutColor(idx)}
                      isMatched={matchedIds.has(river.id)}
                      isSelected={selectedRiverId === river.id}
                      isDragging={draggingItemId === river.id}
                      pinNumber={river.pinNumber}
                      onPointerStart={startArmDrag}
                      onKeyboardActivate={handleSidebarRiverClick}
                      onHoverChange={(id) =>
                        setHoveredRiverId(id && matchedIds.has(id) ? id : null)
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
                  : mode === 'kesif' || mode === 'duzenle'
                    ? 'items-start lg:grid-cols-[minmax(0,1fr)_340px]'
                    : 'items-start lg:grid-cols-1'
              }`}
            >
              {/* Left River Column (Desktop only — mobile uses unified tray below map) */}
              {mode === 'eslestirme' && !useMapOverlayChips && (
                <aside
                  data-testid="left-choice-rail"
                  className="hidden lg:flex lg:flex-col h-full rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-1.5 flex shrink-0 items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
                    <h2 className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
                      Akarsular (Sol)
                    </h2>
                    <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                      {leftRivers.filter((r) => matchedIds.has(r.id)).length}/{leftRivers.length}
                    </span>
                  </div>
                  <div
                    style={{ gap: `${leftRailMetrics.gapPx}px` }}
                    className="flex flex-1 flex-col justify-evenly min-h-0"
                  >
                    {leftRivers.map((river, idx) => (
                      <ColoredChoiceChip
                        key={river.id}
                        id={river.id}
                        label={river.name}
                        side="left"
                        color={riverColorById[river.id] ?? getCalloutColor(idx)}
                        isMatched={matchedIds.has(river.id)}
                        isSelected={selectedRiverId === river.id}
                        isDragging={draggingItemId === river.id}
                        pinNumber={river.pinNumber}
                        fillHeight
                        maxHeightPx={leftRailMetrics.maxChipHeightPx}
                        dense={leftRailMetrics.dense}
                        onPointerStart={startArmDrag}
                        onKeyboardActivate={handleSidebarRiverClick}
                        onHoverChange={(id) =>
                          setHoveredRiverId(id && matchedIds.has(id) ? id : null)
                        }
                      />
                    ))}
                  </div>
                </aside>
              )}

              {/* Center Interactive Map Stage */}
              <div
                className={
                  mode === 'eslestirme' && !useMapOverlayChips
                    ? 'min-w-0 space-y-3'
                    : 'min-w-0 space-y-3 lg:self-center'
                }
              >
                <div ref={mapMeasureRef} data-testid="map-measure-box">
                  <TurkeyRiverMap
                    allRivers={rivers}
                    activeRivers={mode === 'duzenle' ? rivers : roundRivers}
                    customGeometry={customGeometry}
                    matchedRiverIds={matchedIds}
                    matchedColorById={mode === 'eslestirme' ? riverStrokeById : undefined}
                    dragHoveredTargetId={dragHoveredTargetId}
                    selectedPinRiverId={
                      mode === 'kesif' ? exploreRiverId : selectedPinId
                    }
                    wrongPinRiverId={wrongPinId}
                    hoveredRiverId={hoveredRiverId}
                    showFlowAnimation={mode === 'kesif'}
                    editorMode={mode === 'duzenle'}
                    editorRiverId={editorRiverId}
                    editorTool={editorTool}
                    linkPinToRiver={linkPinToRiver}
                    onEditorToolChange={setEditorTool}
                    onUpdateGeometry={onUpdateGeometry}
                    onLayoutChange={() => setMapLayoutTick((t) => t + 1)}
                    instructionText={
                      mode === 'eslestirme'
                        ? selectedRiverId
                          ? `Seçili akarsu: ${riversById[selectedRiverId]?.name ?? ''} — Haritada ilgili numaraya veya çizgiye tıklayın`
                          : selectedPinId
                            ? `Seçili nokta: #${riversById[selectedPinId]?.pinNumber ?? ''} — Renkli kutulardan doğru akarsu adını seçin`
                            : 'Renkli kutuyu tutup kol çıkararak haritadaki akarsuya sürükleyin veya tıklayarak eşleştirin'
                        : mode === 'haritada-bul'
                          ? 'Yukarıda belirtilen akarsuyun haritadaki çizgisine veya numarasına tıklayın'
                          : 'İncelemek istediğiniz akarsu çizgisine veya numaraya tıklayarak bilgilerini sağ panelde görün'
                    }
                    onPinClick={handlePinClick}
                    onPinDrop={mode === 'eslestirme' ? handlePinDrop : undefined}
                    onPinHover={setHoveredRiverId}
                  />
                </div>

                {/* Mobile Portrait Tap-to-Match River Tray (directly below map for simultaneous view) */}
                {mode === 'eslestirme' && !useMapOverlayChips && (
                  <div
                    data-testid="mobile-river-option-tray"
                    className="lg:hidden rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {selectedRiverId
                          ? `Seçili: ${riversById[selectedRiverId]?.name ?? ''} → Haritadaki numaraya dokun`
                          : selectedPinId
                            ? `Seçili Nokta: #${riversById[selectedPinId]?.pinNumber ?? ''} → Aşağıdan akarsuyu seç`
                            : 'Bir akarsu seçip haritadaki numaraya dokunun'}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                        {matchedIds.size}/{roundRivers.length}
                      </span>
                    </div>
                    <div className="grid max-h-[215px] grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain pr-0.5">
                      {[...alphabeticalSidebarRivers]
                        .sort((a, b) => {
                          const am = matchedIds.has(a.id) ? 1 : 0;
                          const bm = matchedIds.has(b.id) ? 1 : 0;
                          if (am !== bm) return am - bm;
                          return a.name.localeCompare(b.name, 'tr-TR');
                        })
                        .map((river, idx) => {
                          const isMatched = matchedIds.has(river.id);
                          const isSelected = selectedRiverId === river.id;
                          const color = riverColorById[river.id] ?? getCalloutColor(idx);
                          return (
                            <button
                              key={river.id}
                              type="button"
                              onClick={() => handleSidebarRiverClick(river.id)}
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
                                <span className="truncate">{river.name}</span>
                              </span>
                              {isMatched && (
                                <span className="shrink-0 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                  #{river.pinNumber}
                                </span>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Round Completion Panel */}
                {sessionFinished && (mode === 'eslestirme' || mode === 'haritada-bul') && (
                  <div
                    role="dialog"
                    aria-label="Oyun sonucu"
                    className="rounded-xl border border-emerald-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                          <Trophy className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                              {matchedIds.size === roundRivers.length
                                ? 'Tebrikler, tüm akarsuları tamamladınız!'
                                : 'Süre doldu — Tur özeti kaydedildi'}
                            </h2>
                            {isPerfectMatchingSuccess(
                              matchedIds.size,
                              roundRivers.length,
                              accuracyPct,
                              currentScore
                            ) && (
                              <span className="inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                %100 Kusursuz Başarı!
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            Skorunuz İlerleme sekmesindeki Puan Tablosuna eklendi.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => resetRound(mode, roundRivers)}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                          'sky',
                          true
                        )}`}
                      >
                        <RotateCcw className="h-4 w-4" />
                        Tekrar Oyna
                      </button>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Toplam Puan</p>
                        <p className="mt-1 font-mono text-xl font-bold text-sky-700 tabular-nums dark:text-sky-400">
                          {currentScore} / 100
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Doğru Eşleşme</p>
                        <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                          {matchedIds.size} / {roundRivers.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Doğruluk</p>
                        <p className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                          %{accuracyPct}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">En İyi Seri</p>
                        <p className="mt-1 font-mono text-xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
                          {bestStreak}x
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right River Column (Desktop only — mobile uses unified tray below map) */}
              {mode === 'eslestirme' && !useMapOverlayChips && (
                <aside
                  data-testid="right-choice-rail"
                  className="hidden lg:flex lg:flex-col h-full rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-1.5 flex shrink-0 items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
                    <h2 className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
                      Akarsular (Sağ)
                    </h2>
                    <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                      {rightRivers.filter((r) => matchedIds.has(r.id)).length}/{rightRivers.length}
                    </span>
                  </div>
                  <div
                    style={{ gap: `${rightRailMetrics.gapPx}px` }}
                    className="flex flex-1 flex-col justify-evenly min-h-0"
                  >
                    {rightRivers.map((river, idx) => (
                      <ColoredChoiceChip
                        key={river.id}
                        id={river.id}
                        label={river.name}
                        side="right"
                        color={riverColorById[river.id] ?? getCalloutColor(idx + leftRivers.length)}
                        isMatched={matchedIds.has(river.id)}
                        isSelected={selectedRiverId === river.id}
                        isDragging={draggingItemId === river.id}
                        pinNumber={river.pinNumber}
                        fillHeight
                        maxHeightPx={rightRailMetrics.maxChipHeightPx}
                        dense={rightRailMetrics.dense}
                        onPointerStart={startArmDrag}
                        onKeyboardActivate={handleSidebarRiverClick}
                        onHoverChange={(id) =>
                          setHoveredRiverId(id && matchedIds.has(id) ? id : null)
                        }
                      />
                    ))}
                  </div>
                </aside>
              )}

            {/* Right Hydrography Inspector Card (Explore Mode) */}
            {mode === 'kesif' && inspectedRiver && (
              (() => {
                const riverPhoto = getRiverLandformPhoto(inspectedRiver);
                return (
                  <aside className="space-y-4">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                      <figure className="relative h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                        <img
                          src={riverPhoto.src}
                          alt={riverPhoto.alt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent px-4 pb-2 pt-6 text-[11px] font-medium text-white">
                          {riverPhoto.caption}
                        </figcaption>
                      </figure>

                      <div className="p-5">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-bold text-sky-700 dark:text-sky-400">
                            #{inspectedRiver.pinNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{BASIN_META[inspectedRiver.basin].label}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{inspectedRiver.lengthKm} km</span>
                        </div>

                        <h2 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-slate-50">
                          {inspectedRiver.name}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {inspectedRiver.regionSummary}
                        </p>

                        <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                          <div className="flex justify-between gap-4">
                            <dt className="text-slate-500 dark:text-slate-400">Doğduğu Yer</dt>
                            <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.source}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-slate-500 dark:text-slate-400">Döküldüğü Yer</dt>
                            <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.mouth}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-slate-500 dark:text-slate-400">Rejim Tipi</dt>
                            <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.regime}
                            </dd>
                          </div>
                          {inspectedRiver.delta && (
                            <div className="flex justify-between gap-4">
                              <dt className="text-slate-500 dark:text-slate-400">Oluşturduğu Delta</dt>
                              <dd className="text-right font-medium text-emerald-700 dark:text-emerald-400">
                                {inspectedRiver.delta}
                              </dd>
                            </div>
                          )}
                          <div className="flex justify-between gap-4">
                            <dt className="text-slate-500 dark:text-slate-400">Önemli Barajlar</dt>
                            <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.dams.join(', ')}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-4 rounded-lg border border-sky-200 bg-sky-50/70 p-3.5 dark:border-sky-900/70 dark:bg-sky-950/40">
                          <p className="text-[11px] font-semibold text-sky-800 dark:text-sky-300">
                            Sınav Notu
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                            {inspectedRiver.examNote}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <p className="mb-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                        Hızlı Akarsu Seçimi ({visibleSidebarRivers.length})
                      </p>
                      <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                        {visibleSidebarRivers.map(renderRiverButton)}
                      </div>
                    </div>
                  </aside>
                );
              })()
            )}

            {/* Right Precision Map Editor Panel */}
            {mode === 'duzenle' && (
              <MapEditorPanel
                rivers={rivers}
                deletedRiversCount={deletedRiversCount}
                selectedRiverId={editorRiverId}
                editorTool={editorTool}
                linkPinToRiver={linkPinToRiver}
                onToggleLinkPinToRiver={setLinkPinToRiver}
                customGeometry={customGeometry}
                canUndo={canUndoGeometry}
                hasUnsavedGeometry={hasUnsavedGeometry}
                onSelectRiver={setEditorRiverId}
                onSaveGeometry={handleSaveEditorChanges}
                justSaved={editorSavedNotice}
                onFinishEditing={handleFinishEditing}
                onUndo={onUndoGeometry}
                onResetRiver={onResetRiverGeometry}
                onResetAll={onResetAllGeometry}
                onUpdateGeometry={onUpdateGeometry}
                onImportJson={onImportGeometryJson}
                onAddRiver={onAddRiver}
                onUpdateRiverMeta={onUpdateRiverMeta}
                onDeleteRiver={onDeleteRiver}
                onRestoreDeletedRivers={onRestoreDeletedRivers}
              />
            )}
            </div>

            {/* Bottom Overflow River Pin Strip (Desktop only — mobile uses unified tray below map) */}
            {mode === 'eslestirme' && !useMapOverlayChips && bottomRivers.length > 0 && (
              <div
                aria-label="Alt akarsu seçenekleri"
                data-testid="bottom-overflow-chips"
                className="hidden lg:block rounded-xl border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {bottomRivers.map((river, idx) => (
                    <ColoredChoiceChip
                      key={river.id}
                      id={river.id}
                      label={river.name}
                      side="bottom"
                      color={
                        riverColorById[river.id] ??
                        getCalloutColor(idx + leftRivers.length + rightRivers.length + topRivers.length)
                      }
                      isMatched={matchedIds.has(river.id)}
                      isSelected={selectedRiverId === river.id}
                      isDragging={draggingItemId === river.id}
                      pinNumber={river.pinNumber}
                      onPointerStart={startArmDrag}
                      onKeyboardActivate={handleSidebarRiverClick}
                      onHoverChange={(id) =>
                        setHoveredRiverId(id && matchedIds.has(id) ? id : null)
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CalloutArmStage>
    </div>
  );
}
