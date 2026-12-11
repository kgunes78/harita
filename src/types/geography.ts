export type BasinId =
  | 'karadeniz'
  | 'ege'
  | 'akdeniz'
  | 'marmara'
  | 'basra'
  | 'hazar';

export type BasinFilter = 'tumu' | BasinId;

export type PlatformTab =
  | 'anasayfa'
  | 'turkiye'
  | 'dunya'
  | 'ogrenme'
  | 'oyun'
  | 'rehber'
  | 'sinav'
  | 'ilerleme'
  | 'atlas'
  | 'admin';

export type BuiltInAtlasModuleId =
  | 'turkiye-akarsulari'
  | 'turkiye-golleri'
  | 'turkiye-daglari'
  | 'turkiye-volkanik-daglari'
  | 'turkiye-ovalari'
  | 'turkiye-platolari'
  | 'turkiye-korfez-yarimada'
  | 'dunya-akarsulari'
  | 'dunya-golleri'
  | 'dunya-daglari'
  | 'dunya-deniz-korfez'
  | 'dunya-kanal-bogaz'
  | 'dunya-ulkeleri'
  | 'dunya-onemli-bolgeleri'
  | 'dunya-colleri';

export type AtlasModuleId = BuiltInAtlasModuleId | (string & {});

export interface AtlasEntry {
  id: string;
  name: string;
  category: string;
  region: string;
  metric: string;
  summary: string;
  examTip: string;
}

export interface AtlasModuleData {
  id: AtlasModuleId;
  scope: 'turkiye' | 'dunya';
  title: string;
  shortSubtitle: string;
  gradeTag: string;
  itemCountLabel: string;
  coverImage: string;
  intro: string;
  categories: string[];
  entries: AtlasEntry[];
  quiz: UnitCheckQuestion[];
  isCustom?: boolean;
}

export type GameMode = 'eslestirme' | 'haritada-bul' | 'kesif' | 'duzenle';

export type EditorTool = 'draw' | 'branch' | 'edit-points' | 'move-pin' | 'pan';

export type RegimeType = 'Düzenli' | 'Düzensiz' | 'Karma';

export interface MapPoint {
  x: number;
  y: number;
}

export interface RiverGeometry {
  pinX: number;
  pinY: number;
  branches: MapPoint[][];
}

export interface River {
  id: string;
  pinNumber: number;
  name: string;
  basin: BasinId;
  basinLabel: string;
  lengthKm: number;
  source: string;
  mouth: string;
  regime: RegimeType;
  delta?: string;
  dams: string[];
  isTransboundary: boolean;
  isNavigable?: boolean;
  regionSummary: string;
  examNote: string;
}

export interface UnitCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  examSource?: string;
}

export interface LearningUnit {
  id: string;
  order: string;
  title: string;
  subtitle: string;
  durationMin: number;
  targetBasin: BasinFilter;
  highlightRiverIds: string[];
  coverImage?: string;
  summary: string;
  keyPoints: {
    heading: string;
    detail: string;
  }[];
  examSpotlight: string;
  conceptChecks: UnitCheckQuestion[];
}

export interface QuizQuestion {
  id: string;
  packId: string;
  topic: string;
  difficulty: 'Temel' | 'Orta' | 'İleri';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedRiverIds: string[];
  examSource?: string;
  relatedModuleId?: AtlasModuleId;
}

export interface ExamPack {
  id: string;
  title: string;
  subtitle: string;
  examAlignment: string;
  durationMin: number;
  questionCount: number;
  category?: 'osym' | 'konu';
}

export interface GameSessionResult {
  id: string;
  dateIso: string;
  mode: GameMode;
  basin: BasinFilter;
  score: number;
  correctCount: number;
  totalCount: number;
  accuracyPct: number;
  durationSec: number;
  bestStreak: number;
}

export interface QuizAttemptResult {
  id: string;
  dateIso: string;
  packId: string;
  packTitle: string;
  correctCount: number;
  totalCount: number;
  scorePct: number;
}

export interface UserProgress {
  completedUnitIds: string[];
  masteredRiverIds: string[];
  missedRiverCounts: Record<string, number>;
  gameHistory: GameSessionResult[];
  quizHistory: QuizAttemptResult[];
}

export type AtlasFeatureShape = 'point' | 'line' | 'zone' | 'country' | 'volcano';

export interface AtlasMapZone {
  center: [number, number];
  rx: number;
  ry: number;
  rotation?: number;
}

export interface AtlasMapFeature {
  entryId: string;
  pinNumber: number;
  shape: AtlasFeatureShape;
  /** For 'turkiye': [x, y] in 2005x1062 MEB map space. For 'dunya': [lon, lat] WGS84 degrees. */
  coords: [number, number];
  /** Optional vector polylines (rivers, mountain chains, tectonic belts). Same coord space as coords. */
  lines?: [number, number][][];
  /** Optional shaded geographic areas (lakes, gulfs, peninsulas, climate/economic regions). */
  zones?: AtlasMapZone[];
  /** Optional secondary volcanic peak/point markers in the same coord space. */
  extraPoints?: [number, number][];
  /** ISO-3166 numeric string ID in world-atlas/countries-110m.json (for 'dunya-ulkeleri'). */
  countryIsoId?: string;
  accentColor: string;
}

export interface AtlasFeatureOverride {
  coords?: [number, number];
  zones?: AtlasMapZone[];
  lines?: [number, number][][];
}

export interface AtlasMapLegendItem {
  color: string;
  label: string;
  symbol: 'circle' | 'line' | 'zone' | 'triangle' | 'country';
}

export interface AtlasModuleMapConfig {
  moduleId: Exclude<AtlasModuleId, 'turkiye-akarsulari'>;
  kind: 'turkiye' | 'dunya';
  mapTitle: string;
  mebSourceText: string;
  customImageSrc?: string;
  customImageWidth?: number;
  customImageHeight?: number;
  legendItems: AtlasMapLegendItem[];
  features: AtlasMapFeature[];
}

