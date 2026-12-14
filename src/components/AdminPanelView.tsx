import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Map as MapIcon,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AtlasFeatureOverride,
  AtlasModuleData,
  AtlasModuleId,
  PlatformTab,
  RiverGeometry,
} from '../types/geography';
import type { AdminPinSource } from '../utils/adminServerAuth';
import { ATLAS_MODULES } from '../data/atlasModules';
import {
  CUSTOM_MODULE_BASE_MAPS,
  type CustomModuleBaseMapPresetId,
} from '../utils/mapCatalogOverrides';
import { ATLAS_PINS_STORAGE_KEY, parseCustomAtlasEdits } from '../utils/atlasStorage';
import {
  buildAdminBackupJson,
  countEditsForModule,
  formatOverrideScopeLabel,
  isValidPinInput,
  parseAdminBackupJson,
  sanitizePinInput,
} from '../utils/adminPanel';
import {
  formatShortLabel,
  isSafeImageSrc,
  type HiddenBlockMap,
  type ImageOverrideMap,
  type TextOverrideMap,
} from '../utils/textOverrides';
import { uploadAdminImage } from '../utils/imageUpload';
import type { LiveSyncPublishResult } from '../utils/siteStateSync';
import { getPastelButtonClass } from '../utils/pastelButtons';
import {
  DEFAULT_SITE_THEME,
  countCustomizedThemeSlots,
  type SiteThemeColors,
} from '../utils/siteTheme';
import { AdminThemeSection } from './AdminThemeSection';

type AdminSectionTab = 'sayfa' | 'tema' | 'gorseller' | 'harita' | 'yedek' | 'guvenlik';

interface ManagedCoverSlot {
  key: string;
  label: string;
  group: 'Anasayfa' | 'Türkiye' | 'Dünya';
  defaultSrc: string;
}

const HOME_COVER_SLOTS: ManagedCoverSlot[] = [
  {
    key: 'img::home:hero-cover',
    label: 'Anasayfa Kapak Görseli',
    group: 'Anasayfa',
    defaultSrc: '/assets/covers/home-hero-cover.jpg',
  },
  {
    key: 'img::home:turkey-cover',
    label: 'Türkiye Coğrafyası Kart Görseli',
    group: 'Anasayfa',
    defaultSrc: '/assets/covers/home-turkey-cover.jpg',
  },
  {
    key: 'img::home:world-cover',
    label: 'Dünya Coğrafyası Kart Görseli',
    group: 'Anasayfa',
    defaultSrc: '/src/assets/images/world_atlas_landforms_1795893175242.jpg',
  },
];

interface AdminPanelViewProps {
  modules?: AtlasModuleData[];
  adminToken: string;
  pinSource: AdminPinSource;
  textOverrides: TextOverrideMap;
  hiddenBlocks: HiddenBlockMap;
  imageOverrides: ImageOverrideMap;
  riverGeometry: Record<string, RiverGeometry>;
  siteTheme?: SiteThemeColors;
  onUpdateSiteTheme?: (next: SiteThemeColors) => void;
  onResetSiteTheme?: () => void;
  onStartPageEditOnTab: (tab: PlatformTab) => void;
  onStartPageEditOnModule: (moduleId: AtlasModuleId) => void;
  onOpenMapEditorForModule: (moduleId: AtlasModuleId) => void;
  onCreateCustomModule?: (params: {
    title: string;
    scope: 'turkiye' | 'dunya';
    shortSubtitle?: string;
    gradeTag?: string;
    categories?: string[];
    baseMapPresetId: CustomModuleBaseMapPresetId;
    customImageSrc?: string;
    customImageWidth?: number;
    customImageHeight?: number;
  }) => AtlasModuleId;
  onUpdateCustomModule?: (
    moduleId: AtlasModuleId,
    patch: { title?: string; shortSubtitle?: string; gradeTag?: string }
  ) => void;
  onDeleteCustomModule?: (moduleId: AtlasModuleId) => void;
  onSaveTextOverride: (key: string, nextValue: string) => void;
  onRemoveTextOverride: (key: string) => void;
  onSaveImageOverride: (
    key: string,
    src: string,
    label?: string
  ) => Promise<LiveSyncPublishResult> | void;
  onRemoveImageOverride: (key: string) => Promise<LiveSyncPublishResult> | void;
  onRestoreHiddenBlock: (key: string) => void;
  onResetAllPageEdits: () => void;
  onResetRiverGeometryAll: () => void;
  onRestoreBackup: (backup: {
    textOverrides: TextOverrideMap;
    hiddenBlocks: HiddenBlockMap;
    imageOverrides: ImageOverrideMap;
    riverGeometry: Record<string, RiverGeometry>;
    atlasEdits: Record<string, Record<string, AtlasFeatureOverride>>;
  }) => void;
  onAtlasEditsChanged?: () => void;
  liveSyncStatus?: {
    configured: boolean | null;
    syncing: boolean;
    lastSyncedAtIso: string | null;
    error: string | null;
  };
  onPublishLiveSiteState?: () => Promise<boolean>;
  onLogout: () => void;
}

const EDITABLE_PAGE_TARGETS: {
  id: PlatformTab;
  label: string;
  description: string;
}[] = [
  {
    id: 'anasayfa',
    label: 'Anasayfa',
    description: 'Ana başlık, giriş metni, kapak görseli ve bölüm kartları',
  },
  {
    id: 'turkiye',
    label: 'Türkiye Coğrafyası',
    description: 'Türkiye modül listesi, başlıklar ve alt açıklamalar',
  },
  {
    id: 'dunya',
    label: 'Dünya Coğrafyası',
    description: 'Dünya atlas modülleri genel görünüm sayfası',
  },
  {
    id: 'ogrenme',
    label: 'Öğrenme Yolu',
    description: 'Ünite başlıkları ve özet notlar',
  },
];

export function AdminPanelView({
  modules = ATLAS_MODULES,
  adminToken,
  pinSource,
  textOverrides,
  hiddenBlocks,
  imageOverrides,
  riverGeometry,
  siteTheme = DEFAULT_SITE_THEME,
  onUpdateSiteTheme,
  onResetSiteTheme,
  onStartPageEditOnTab,
  onStartPageEditOnModule,
  onOpenMapEditorForModule,
  onCreateCustomModule,
  onUpdateCustomModule,
  onDeleteCustomModule,
  onSaveTextOverride,
  onRemoveTextOverride,
  onSaveImageOverride,
  onRemoveImageOverride,
  onRestoreHiddenBlock,
  onResetAllPageEdits,
  onResetRiverGeometryAll,
  onRestoreBackup,
  onAtlasEditsChanged,
  liveSyncStatus,
  onPublishLiveSiteState,
  onLogout,
}: AdminPanelViewProps) {
  const [activeTab, setActiveTab] = useState<AdminSectionTab>('sayfa');
  const [mapScopeFilter, setMapScopeFilter] = useState<'tumu' | 'turkiye' | 'dunya'>('tumu');
  const [mapSearch, setMapSearch] = useState('');

  // New custom module creation & custom module management state
  const [showNewModuleForm, setShowNewModuleForm] = useState(false);
  const [newModTitle, setNewModTitle] = useState('');
  const [newModScope, setNewModScope] = useState<'turkiye' | 'dunya'>('turkiye');
  const [newModBaseMap, setNewModBaseMap] =
    useState<CustomModuleBaseMapPresetId>('turkiye-akarsu');
  const [newModSubtitle, setNewModSubtitle] = useState('');
  const [newModGradeTag, setNewModGradeTag] = useState('TYT • AYT • KPSS');
  const [newModCategoriesText, setNewModCategoriesText] = useState('');
  const [newModCustomImgSrc, setNewModCustomImgSrc] = useState('');
  const [newModCustomImgDims, setNewModCustomImgDims] = useState<{ w: number; h: number }>({
    w: 1600,
    h: 900,
  });
  const [moduleActionNotice, setModuleActionNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [editingCustomModuleId, setEditingCustomModuleId] = useState<AtlasModuleId | null>(null);
  const [editModTitle, setEditModTitle] = useState('');
  const [editModSubtitle, setEditModSubtitle] = useState('');
  const [confirmDeleteModuleId, setConfirmDeleteModuleId] = useState<AtlasModuleId | null>(null);
  const customMapFileInputRef = useRef<HTMLInputElement | null>(null);

  // Image editor state inside Admin Panel
  const [imageFilter, setImageFilter] = useState<'Tümü' | 'Anasayfa' | 'Türkiye' | 'Dünya'>('Tümü');
  const [editingImageKey, setEditingImageKey] = useState<string | null>(null);
  const [editingImageLabel, setEditingImageLabel] = useState<string>('');
  const [editingImageUrl, setEditingImageUrl] = useState('');
  const [imageNotice, setImageNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const uploadSlotTargetRef = useRef<{ key: string; label: string } | null>(null);
  const adminImageFileInputRef = useRef<HTMLInputElement | null>(null);

  // Track atlas map edits from localStorage so Admin Panel reflects live counts and allows per-map reset
  const [atlasEditsVersion, setAtlasEditsVersion] = useState(0);
  const atlasEditsStore = useMemo<
    Record<string, Record<string, AtlasFeatureOverride>>
  >(() => {
    void atlasEditsVersion;
    if (typeof window === 'undefined') return {};
    return parseCustomAtlasEdits(
      window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
    );
  }, [atlasEditsVersion]);

  // Inline text edit inside Admin Panel
  const [editingTextKey, setEditingTextKey] = useState<string | null>(null);
  const [editingTextDraft, setEditingTextDraft] = useState('');

  // Confirmations (never window.confirm)
  const [confirmResetPage, setConfirmResetPage] = useState(false);
  const [confirmResetMaps, setConfirmResetMaps] = useState(false);
  const [resetMapConfirmId, setResetMapConfirmId] = useState<AtlasModuleId | null>(null);

  // Backup/Import state
  const [importText, setImportText] = useState('');
  const [backupNotice, setBackupNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  // Change PIN form state
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinSubmitting, setPinSubmitting] = useState(false);
  const [pinNotice, setPinNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const textOverrideEntries = Object.entries(textOverrides);
  const hiddenEntries = Object.entries(hiddenBlocks);
  const imageOverrideEntries = Object.entries(imageOverrides);

  const managedCoverSlots = useMemo<ManagedCoverSlot[]>(() => {
    const moduleSlots: ManagedCoverSlot[] = modules.map((mod) => ({
      key: `img::module:${mod.id}:cover`,
      label: `${mod.title} Kapak Görseli`,
      group: mod.scope === 'turkiye' ? 'Türkiye' : 'Dünya',
      defaultSrc: mod.coverImage,
    }));
    return [...HOME_COVER_SLOTS, ...moduleSlots];
  }, [modules]);

  const filteredCoverSlots = useMemo(
    () =>
      imageFilter === 'Tümü'
        ? managedCoverSlots
        : managedCoverSlots.filter((s) => s.group === imageFilter),
    [managedCoverSlots, imageFilter]
  );

  const triggerAdminImageUpload = (key: string, label: string) => {
    uploadSlotTargetRef.current = { key, label };
    setImageNotice(null);
    adminImageFileInputRef.current?.click();
  };

  const handleAdminImageFileChange = async (file: File | null) => {
    const target = uploadSlotTargetRef.current;
    if (!file || !target) return;
    setImageNotice({
      tone: 'success',
      text: `"${target.label}" yükleniyor ve canlı siteye eşitleniyor...`,
    });
    const result = await uploadAdminImage(file, adminToken);
    if (!result.ok) {
      setImageNotice({ tone: 'error', text: result.error });
      return;
    }
    const syncRes = await onSaveImageOverride(target.key, result.src, target.label);
    if (syncRes && !syncRes.ok) {
      setImageNotice({ tone: 'error', text: syncRes.message });
      return;
    }
    setImageNotice({
      tone: 'success',
      text:
        syncRes?.destination === 'live'
          ? `"${target.label}" canlı siteye kaydedildi! Tüm ziyaretçilere yansıyacaktır.`
          : syncRes?.message ?? `"${target.label}" başarıyla güncellendi.`,
    });
  };

  const handleSaveAdminImageUrl = async () => {
    if (!editingImageKey) return;
    const trimmed = editingImageUrl.trim();
    if (!isSafeImageSrc(trimmed)) {
      setImageNotice({
        tone: 'error',
        text: 'Geçerli bir görsel bağlantısı (https://... veya /...) girin.',
      });
      return;
    }
    const key = editingImageKey;
    const label = editingImageLabel;
    setEditingImageKey(null);
    setEditingImageUrl('');
    const syncRes = await onSaveImageOverride(key, trimmed, label);
    if (syncRes && !syncRes.ok) {
      setImageNotice({ tone: 'error', text: syncRes.message });
      return;
    }
    setImageNotice({
      tone: 'success',
      text:
        syncRes?.destination === 'live'
          ? `"${label}" canlı siteye kaydedildi!`
          : syncRes?.message ?? `"${label}" görseli güncellendi.`,
    });
  };

  const totalMapEdits = useMemo(() => {
    let count = Object.keys(riverGeometry).length;
    for (const modEdits of Object.values(atlasEditsStore)) {
      count += Object.keys(modEdits).length;
    }
    return count;
  }, [riverGeometry, atlasEditsStore]);

  const turkeyModulesCount = useMemo(
    () => modules.filter((m) => m.scope === 'turkiye').length,
    [modules]
  );
  const worldModulesCount = useMemo(
    () => modules.filter((m) => m.scope === 'dunya').length,
    [modules]
  );

  const filteredModules = useMemo(() => {
    const q = mapSearch.trim().toLocaleLowerCase('tr-TR');
    return modules.filter((mod) => {
      if (mapScopeFilter !== 'tumu' && mod.scope !== mapScopeFilter) return false;
      if (!q) return true;
      return (
        mod.title.toLocaleLowerCase('tr-TR').includes(q) ||
        mod.shortSubtitle.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [modules, mapScopeFilter, mapSearch]);

  const handleUploadCustomMapImage = async (file: File | null) => {
    if (!file) return;
    const result = await uploadAdminImage(file, adminToken);
    if (!result.ok) {
      setModuleActionNotice({ tone: 'error', text: result.error });
      return;
    }
    setNewModCustomImgSrc(result.src);
    try {
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () =>
          resolve({
            w: img.naturalWidth || 1600,
            h: img.naturalHeight || 900,
          });
        img.onerror = () => resolve({ w: 1600, h: 900 });
        img.src = result.src;
      });
      setNewModCustomImgDims(dims);
    } catch {
      setNewModCustomImgDims({ w: 1600, h: 900 });
    }
    setModuleActionNotice({
      tone: 'success',
      text: result.storedOnServer
        ? 'Özel harita altlığı sunucuya yüklendi.'
        : 'Özel harita altlığı görseli yüklendi.',
    });
  };

  const handleSubmitNewModule = (openEditorImmediately: boolean) => {
    if (!onCreateCustomModule) return;
    const title = newModTitle.trim();
    if (!title) {
      setModuleActionNotice({ tone: 'error', text: 'Lütfen bir modül adı girin.' });
      return;
    }
    if (
      newModBaseMap === 'custom-image' &&
      (!newModCustomImgSrc.trim() || !isSafeImageSrc(newModCustomImgSrc.trim()))
    ) {
      setModuleActionNotice({
        tone: 'error',
        text: 'Özel harita altlığı için geçerli bir görsel yükleyin veya URL girin.',
      });
      return;
    }

    const categories = newModCategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const createdId = onCreateCustomModule({
      title,
      scope: newModScope,
      shortSubtitle: newModSubtitle.trim() || undefined,
      gradeTag: newModGradeTag.trim() || undefined,
      categories,
      baseMapPresetId: newModBaseMap,
      customImageSrc:
        newModBaseMap === 'custom-image' ? newModCustomImgSrc.trim() : undefined,
      customImageWidth:
        newModBaseMap === 'custom-image' ? newModCustomImgDims.w : undefined,
      customImageHeight:
        newModBaseMap === 'custom-image' ? newModCustomImgDims.h : undefined,
    });

    setNewModTitle('');
    setNewModSubtitle('');
    setNewModCategoriesText('');
    setNewModCustomImgSrc('');
    setShowNewModuleForm(false);
    setModuleActionNotice({
      tone: 'success',
      text: `"${title}" modülü oluşturuldu ve menülere eklendi.`,
    });

    if (openEditorImmediately) {
      onOpenMapEditorForModule(createdId);
    }
  };

  const handleResetSingleMap = (moduleId: AtlasModuleId) => {
    if (moduleId === 'turkiye-akarsulari') {
      onResetRiverGeometryAll();
    } else if (typeof window !== 'undefined') {
      const store = parseCustomAtlasEdits(
        window.localStorage.getItem(ATLAS_PINS_STORAGE_KEY)
      );
      delete store[moduleId];
      window.localStorage.setItem(ATLAS_PINS_STORAGE_KEY, JSON.stringify(store));
      setAtlasEditsVersion((v) => v + 1);
      onAtlasEditsChanged?.();
    }
    setResetMapConfirmId(null);
  };

  const handleResetAllMaps = () => {
    onResetRiverGeometryAll();
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(ATLAS_PINS_STORAGE_KEY);
      setAtlasEditsVersion((v) => v + 1);
      onAtlasEditsChanged?.();
    }
    setConfirmResetMaps(false);
    setBackupNotice({
      tone: 'success',
      text: 'Tüm harita konum ve çizgi düzenlemeleri varsayılana sıfırlandı.',
    });
  };

  const handleExportBackup = () => {
    const json = buildAdminBackupJson({
      textOverrides,
      hiddenBlocks,
      imageOverrides,
      riverGeometry,
      atlasEdits: atlasEditsStore,
    });
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cografya-atlasi-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupNotice({
      tone: 'success',
      text: 'Sayfa, görsel ve harita düzenleme yedeği JSON dosyası olarak indirildi.',
    });
  };

  const handleImportBackup = () => {
    const parsed = parseAdminBackupJson(importText);
    if (!parsed) {
      setBackupNotice({
        tone: 'error',
        text: 'Geçerli bir Coğrafya Atlası yedek JSON verisi bulunamadı.',
      });
      return;
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        ATLAS_PINS_STORAGE_KEY,
        JSON.stringify(parsed.atlasEdits)
      );
      setAtlasEditsVersion((v) => v + 1);
    }
    onRestoreBackup({
      textOverrides: parsed.textOverrides,
      hiddenBlocks: parsed.hiddenBlocks,
      imageOverrides: parsed.imageOverrides,
      riverGeometry: parsed.riverGeometry,
      atlasEdits: parsed.atlasEdits,
    });
    setImportText('');
    setBackupNotice({
      tone: 'success',
      text: 'Yedek başarıyla yüklendi. Sayfa, görsel ve harita düzenlemeleri güncellendi.',
    });
  };

  const handleChangePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinNotice(null);
    if (!currentPin.trim()) {
      setPinNotice({ tone: 'error', text: 'Mevcut PIN kodunuzu girin.' });
      return;
    }
    if (!isValidPinInput(newPin)) {
      setPinNotice({
        tone: 'error',
        text: 'Yeni PIN kodu 4 ile 8 rakam arasında olmalıdır.',
      });
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinNotice({ tone: 'error', text: 'Yeni PIN kodları eşleşmiyor.' });
      return;
    }

    setPinSubmitting(true);
    try {
      const res = await fetch('/api/admin/change-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPin, newPin }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setPinNotice({
          tone: 'error',
          text: data.message ?? 'PIN güncellenemedi.',
        });
        return;
      }
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
      setPinNotice({
        tone: 'success',
        text: data.message ?? 'Yönetici PIN kodu güncellendi.',
      });
    } catch {
      setPinNotice({ tone: 'error', text: 'Sunucuyla bağlantı kurulamadı.' });
    } finally {
      setPinSubmitting(false);
    }
  };

  const tabItems: {
    id: AdminSectionTab;
    label: string;
    icon: typeof FileText;
    badge?: number;
  }[] = [
    {
      id: 'sayfa',
      label: 'Sayfa & Metinler',
      icon: FileText,
      badge: textOverrideEntries.length + hiddenEntries.length,
    },
    {
      id: 'tema',
      label: 'Renk & Tema',
      icon: Palette,
      badge: countCustomizedThemeSlots(siteTheme),
    },
    {
      id: 'gorseller',
      label: 'Görseller',
      icon: ImageIcon,
      badge: imageOverrideEntries.length,
    },
    {
      id: 'harita',
      label: 'Harita Editörü',
      icon: MapIcon,
      badge: totalMapEdits,
    },
    {
      id: 'yedek',
      label: 'Yedekleme',
      icon: Download,
    },
    {
      id: 'guvenlik',
      label: 'PIN Ayarları',
      icon: KeyRound,
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Hidden shared file input for Admin Panel image uploads */}
      <input
        ref={adminImageFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          e.target.value = '';
          void handleAdminImageFileChange(file);
        }}
      />

      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
                  Admin Paneli
                </h1>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  PIN Doğrulandı
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Tüm sayfaların metinlerini, görsellerini, yeni modül ekleme işlemlerini ve {modules.length} etkileşimli haritanın konum/çizgi ayarlarını buradan yönetin.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Güvenli Çıkış Yap</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Düzenlenen Metin
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
              {textOverrideEntries.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Değiştirilen Görsel
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
              {imageOverrideEntries.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Silinen Bölüm / Yazı
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
              {hiddenEntries.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Özel Harita Ayarı
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
              {totalMapEdits}
            </p>
          </div>
        </div>

        {/* Live Cloud Sync Banner (Admin-Only) */}
        {liveSyncStatus && (() => {
          const host =
            typeof window !== 'undefined' ? window.location.hostname : '';
          const isPreviewHost =
            host === 'localhost' ||
            host === '127.0.0.1' ||
            host.endsWith('.run.app');
          return (
            <div
              data-testid="admin-live-sync-banner"
              className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                isPreviewHost
                  ? 'border-sky-200 bg-sky-50/85 text-sky-950 dark:border-sky-900/70 dark:bg-sky-950/35 dark:text-sky-100'
                  : liveSyncStatus.configured
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/35 dark:text-emerald-100'
                    : liveSyncStatus.configured === false
                      ? 'border-amber-200 bg-amber-50/85 text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/35 dark:text-amber-100'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isPreviewHost ? (
                  <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                ) : liveSyncStatus.configured ? (
                  <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div>
                  <p className="font-semibold">
                    {isPreviewHost
                      ? 'Önizleme Ortamı — Canlı Değişiklik İçin harita.men Üzerinden Düzenleyin'
                      : liveSyncStatus.configured
                        ? 'Canlı Veritabanı Aktif — Değişiklikler Anında Herkese Yansır'
                        : liveSyncStatus.configured === false
                          ? 'Canlı Veritabanı (Cloudflare KV) Henüz Bağlı Değil'
                          : 'Canlı veritabanı durumu kontrol ediliyor...'}
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-85">
                    {isPreviewHost
                      ? 'AI Studio önizlemesinde yapılan Admin düzenlemeleri GitHub’a veya harita.men’e gitmez. Gerçek sitede anında yayınlamak için doğrudan harita.men adresindeki Admin Panelini kullanın.'
                      : liveSyncStatus.error
                        ? liveSyncStatus.error
                        : liveSyncStatus.configured
                          ? liveSyncStatus.syncing
                            ? 'Değişiklikler canlı sunucuya kaydediliyor...'
                            : liveSyncStatus.lastSyncedAtIso
                              ? `Son canlı kayıt: ${new Date(liveSyncStatus.lastSyncedAtIso).toLocaleString('tr-TR')}`
                              : 'Yaptığınız tüm metin, görsel ve harita düzenlemeleri otomatik olarak canlıya kaydedilir.'
                          : 'Cloudflare Workers panelinden SITE_STATE adında bir KV Namespace bağladığınızda tüm düzenlemeler GitHub gerekmeden anında yayınlanır.'}
                  </p>
                </div>
              </div>

              {!isPreviewHost &&
                liveSyncStatus.configured &&
                onPublishLiveSiteState && (
                  <button
                    type="button"
                    data-testid="publish-live-state-btn"
                    disabled={liveSyncStatus.syncing}
                    onClick={() => void onPublishLiveSiteState()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${liveSyncStatus.syncing ? 'animate-spin' : ''}`}
                    />
                    <span>
                      {liveSyncStatus.syncing
                        ? 'Yayınlanıyor...'
                        : 'Şimdi Canlıya Eşitle'}
                    </span>
                  </button>
                )}
            </div>
          );
        })()}
      </section>

      {/* Admin Sub-Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin panel sekmeleri"
        className="flex flex-wrap items-center gap-2 border-b border-slate-400/60 pb-3 dark:border-slate-800"
      >
        {tabItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-xs dark:bg-sky-600 dark:text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SAYFA & METİNLER */}
      {activeTab === 'sayfa' && (
        <div className="space-y-6">
          {/* Quick-launch Live Page Editor */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Canlı Sayfa Düzenleme Başlat
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Düzenlemek istediğiniz sayfayı seçin; sayfa düzenleme modu açık olarak açılır ve tıkladığınız yazı veya bölümü düzenleyip silebilirsiniz.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EDITABLE_PAGE_TARGETS.map((page) => (
                <div
                  key={page.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {page.label}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {page.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartPageEditOnTab(page.id)}
                    className={`inline-flex w-fit items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                      'butter'
                    )}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{page.label} Düzenle</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Modül Sayfalarında Canlı Metin Düzenle
              </p>
              <div className="flex flex-wrap gap-1.5">
                {modules.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onStartPageEditOnModule(mod.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>{mod.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Edited Texts & Deleted Sections Management */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Customized Texts */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Düzenlenen Yazılar ({textOverrideEntries.length})
                </h2>
              </div>

              {textOverrideEntries.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Henüz özelleştirilmiş sayfa metni yok. Yukarıdan bir sayfa açarak herhangi bir metne tıklayıp düzenleyebilirsiniz.
                </p>
              ) : (
                <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                  {textOverrideEntries.map(([key, value]) => {
                    const isEditing = editingTextKey === key;
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="rounded bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                            {formatOverrideScopeLabel(key)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTextKey(key);
                                  setEditingTextDraft(value);
                                }}
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                              >
                                Düzenle
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onRemoveTextOverride(key);
                                if (editingTextKey === key) setEditingTextKey(null);
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300 cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Orijinale Dön</span>
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              value={editingTextDraft}
                              onChange={(e) => setEditingTextDraft(e.target.value)}
                              rows={3}
                              className="w-full rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none dark:border-sky-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingTextKey(null)}
                                className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                              >
                                İptal
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const trimmed = editingTextDraft.trim();
                                  if (trimmed) {
                                    onSaveTextOverride(key, trimmed);
                                  }
                                  setEditingTextKey(null);
                                }}
                                className="inline-flex items-center gap-1 rounded-md bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700 cursor-pointer"
                              >
                                <Check className="h-3 w-3" />
                                <span>Kaydet</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                            {value}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Deleted / Hidden Sections */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Silinen Bölüm ve Yazılar ({hiddenEntries.length})
                </h2>
                {(textOverrideEntries.length > 0 || hiddenEntries.length > 0) &&
                  !confirmResetPage && (
                    <button
                      type="button"
                      onClick={() => setConfirmResetPage(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Tüm Sayfaları Sıfırla</span>
                    </button>
                  )}
              </div>

              {confirmResetPage && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs dark:border-rose-800 dark:bg-rose-950/60">
                  <span className="font-medium text-rose-800 dark:text-rose-200">
                    Tüm metin değişiklikleri ve silinen bölümler geri alınsın mı?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetAllPageEdits();
                        setConfirmResetPage(false);
                      }}
                      className="rounded-md bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetPage(false)}
                      className="rounded-md bg-white px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}

              {hiddenEntries.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Silinmiş bölüm veya yazı bulunmuyor. Canlı düzenleme modunda sildiğiniz öğeler burada listelenir ve istediğiniz zaman geri getirilebilir.
                </p>
              ) : (
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {hiddenEntries.map(([key, label]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {formatOverrideScopeLabel(key)}
                        </span>
                        <p className="mt-1 truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                          {formatShortLabel(label, 52)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreHiddenBlock(key)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Geri Getir</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: GÖRSELLER */}
      {activeTab === 'gorseller' && (
        <div className="space-y-6">
          {imageNotice && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                imageNotice.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              {imageNotice.text}
            </div>
          )}

          {/* Active Custom Image Overrides List */}
          {imageOverrideEntries.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Değiştirilen Görseller ({imageOverrideEntries.length})
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {imageOverrideEntries.map(([key, entry]) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                  >
                    <img
                      src={entry.src}
                      alt={entry.label ?? 'Özel görsel'}
                      referrerPolicy="no-referrer"
                      className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                        {entry.label ?? 'Özel Görsel'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveImageOverride(key)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Orijinale Dön</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Cover Images Catalog */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Sayfa ve Modül Kapak Görselleri ({managedCoverSlots.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Kapak görsellerini doğrudan buradan bilgisayarınızdan yükleyerek veya URL yapıştırarak değiştirebilirsiniz. Akarsu, göl, dağ ve yer şekli fotoğrafları için de ilgili sayfada canlı düzenleme modunu açıp doğrudan resmin üzerine tıklayabilirsiniz.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                {(['Tümü', 'Anasayfa', 'Türkiye', 'Dünya'] as const).map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setImageFilter(grp)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      imageFilter === grp
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCoverSlots.map((slot) => {
                const override = imageOverrides[slot.key];
                const currentSrc = override?.src ?? slot.defaultSrc;
                const isEditingUrl = editingImageKey === slot.key;

                return (
                  <div
                    key={slot.key}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="relative h-36 w-full overflow-hidden border-b border-slate-200/80 bg-slate-200 dark:border-slate-800 dark:bg-slate-900">
                      <img
                        src={currentSrc}
                        alt={slot.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[10px] font-semibold shadow-xs ${
                          override
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900/75 text-white'
                        }`}
                      >
                        {override ? 'Özel Görsel' : slot.group}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                      <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {slot.label}
                      </h3>

                      {isEditingUrl ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingImageUrl}
                            onChange={(e) => setEditingImageUrl(e.target.value)}
                            placeholder="https://... veya /assets/..."
                            aria-label={`${slot.label} görsel bağlantısı`}
                            className="w-full rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none dark:border-sky-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingImageKey(null);
                                setEditingImageUrl('');
                              }}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                            >
                              İptal
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveAdminImageUrl}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <Check className="h-3 w-3" />
                              <span>Kaydet</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              triggerAdminImageUpload(slot.key, slot.label)
                            }
                            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                              'mint'
                            )}`}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>Resim Yükle</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingImageKey(slot.key);
                              setEditingImageLabel(slot.label);
                              setEditingImageUrl(
                                currentSrc.startsWith('data:') ? '' : currentSrc
                              );
                              setImageNotice(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>URL</span>
                          </button>
                          {override && (
                            <button
                              type="button"
                              onClick={() => onRemoveImageOverride(slot.key)}
                              aria-label={`${slot.label} orijinaline dön`}
                              className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: HARİTA EDİTÖRÜ & MODÜL YÖNETİMİ */}
      {activeTab === 'harita' && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <input
            ref={customMapFileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              e.target.value = '';
              void handleUploadCustomMapImage(file);
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {modules.length} Etkileşimli Harita &amp; Modül Editörü
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Yeni coğrafya modülleri ekleyin veya mevcut haritaları <strong>Harita Düzenle</strong> modunda açarak yeni unsurlar ekleyip isimlerini ve konumlarını düzenleyin.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onCreateCustomModule && (
                <button
                  type="button"
                  data-testid="toggle-new-module-form-btn"
                  onClick={() => {
                    setShowNewModuleForm((prev) => !prev);
                    setModuleActionNotice(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 cursor-pointer"
                >
                  {showNewModuleForm ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>{showNewModuleForm ? 'Formu Kapat' : 'Yeni Modül Ekle'}</span>
                </button>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={mapSearch}
                  onChange={(e) => setMapSearch(e.target.value)}
                  placeholder="Harita ara..."
                  aria-label="Harita ara"
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                {(
                  [
                    { id: 'tumu', label: `Tümü (${modules.length})` },
                    { id: 'turkiye', label: `Türkiye (${turkeyModulesCount})` },
                    { id: 'dunya', label: `Dünya (${worldModulesCount})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMapScopeFilter(f.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      mapScopeFilter === f.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {moduleActionNotice && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                moduleActionNotice.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              {moduleActionNotice.text}
            </div>
          )}

          {/* Create New Custom Module Builder */}
          {showNewModuleForm && onCreateCustomModule && (
            <div
              data-testid="new-module-builder-form"
              className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-4 dark:border-sky-900/70 dark:bg-sky-950/25"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-sky-950 dark:text-sky-100">
                    Yeni Coğrafya Modülü Oluştur
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Oluşturduğunuz modül Anasayfa, Türkiye/Dünya menüleri ve Harita Editörüne otomatik olarak eklenir.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1">
                  <label
                    htmlFor="new-mod-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Modül Adı *
                  </label>
                  <input
                    id="new-mod-title"
                    type="text"
                    value={newModTitle}
                    onChange={(e) => setNewModTitle(e.target.value)}
                    placeholder="Örn: Türkiye Barajları, Avrupa Başkentleri..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="new-mod-scope"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Bölüm / Kapsam
                  </label>
                  <select
                    id="new-mod-scope"
                    value={newModScope}
                    onChange={(e) => {
                      const nextScope = e.target.value as 'turkiye' | 'dunya';
                      setNewModScope(nextScope);
                      if (newModBaseMap !== 'custom-image') {
                        setNewModBaseMap(
                          nextScope === 'turkiye' ? 'turkiye-akarsu' : 'dunya-vektor'
                        );
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="turkiye">Türkiye Coğrafyası</option>
                    <option value="dunya">Dünya Coğrafyası</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="new-mod-basemap"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Harita Altlığı
                  </label>
                  <select
                    id="new-mod-basemap"
                    value={newModBaseMap}
                    onChange={(e) =>
                      setNewModBaseMap(e.target.value as CustomModuleBaseMapPresetId)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {CUSTOM_MODULE_BASE_MAPS.filter((p) => p.scope === newModScope).map(
                      (preset) => (
                        <option key={preset.id} value={preset.id}>
                          {preset.label}
                        </option>
                      )
                    )}
                    <option value="custom-image">Özel Harita Görseli Yükle / URL</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="new-mod-subtitle"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Kısa Açıklama (Opsiyonel)
                  </label>
                  <input
                    id="new-mod-subtitle"
                    type="text"
                    value={newModSubtitle}
                    onChange={(e) => setNewModSubtitle(e.target.value)}
                    placeholder="Örn: Başlıca hidroelektrik ve sulama barajları"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="new-mod-categories"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Kategoriler (Virgülle ayırın)
                  </label>
                  <input
                    id="new-mod-categories"
                    type="text"
                    value={newModCategoriesText}
                    onChange={(e) => setNewModCategoriesText(e.target.value)}
                    placeholder="Örn: Hidroelektrik, Sulama, İçme Suyu"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="new-mod-grade"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Sınıf / Sınav Etiketi
                  </label>
                  <input
                    id="new-mod-grade"
                    type="text"
                    value={newModGradeTag}
                    onChange={(e) => setNewModGradeTag(e.target.value)}
                    placeholder="TYT • AYT • KPSS"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {newModBaseMap === 'custom-image' && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => customMapFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Harita Görseli Yükle</span>
                  </button>
                  <input
                    type="text"
                    value={newModCustomImgSrc.startsWith('data:') ? '' : newModCustomImgSrc}
                    onChange={(e) => setNewModCustomImgSrc(e.target.value)}
                    placeholder="veya harita görsel bağlantısı (https://... / /assets/...)"
                    aria-label="Özel harita görseli URL"
                    className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  {newModCustomImgSrc && (
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      Görsel hazır ({newModCustomImgDims.w}×{newModCustomImgDims.h})
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  data-testid="create-module-only-btn"
                  onClick={() => handleSubmitNewModule(false)}
                  disabled={!newModTitle.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Sadece Oluştur</span>
                </button>
                <button
                  type="button"
                  data-testid="create-and-edit-module-btn"
                  onClick={() => handleSubmitNewModule(true)}
                  disabled={!newModTitle.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-45 cursor-pointer"
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>Modülü Oluştur ve Haritayı Düzenle</span>
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((mod) => {
              const editCount = countEditsForModule(
                mod.id,
                riverGeometry,
                atlasEditsStore
              );
              const isConfirmingReset = resetMapConfirmId === mod.id;
              const isEditingThisMod = editingCustomModuleId === mod.id;
              const isConfirmingDeleteMod = confirmDeleteModuleId === mod.id;

              return (
                <div
                  key={mod.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border-2 p-4 shadow-xs transition-colors ${
                    mod.isCustom
                      ? 'border-violet-400/90 bg-violet-50/35 hover:border-violet-500 dark:border-violet-600 dark:bg-violet-950/20 dark:hover:border-violet-500'
                      : 'border-slate-400/85 bg-slate-50/70 hover:border-slate-500 dark:border-slate-600 dark:bg-slate-950/60 dark:hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            mod.scope === 'turkiye'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {mod.scope === 'turkiye' ? 'Türkiye' : 'Dünya'}
                        </span>
                        {mod.isCustom && (
                          <span className="rounded bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                            Özel Modül
                          </span>
                        )}
                      </div>
                      {editCount > 0 ? (
                        <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                          {editCount} özel ayar
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {mod.isCustom ? 'Kullanıcı Modülü' : 'Varsayılan'}
                        </span>
                      )}
                    </div>

                    {isEditingThisMod && onUpdateCustomModule ? (
                      <div className="mt-2 space-y-2 rounded-lg border border-sky-200 bg-white p-2.5 dark:border-sky-800 dark:bg-slate-900">
                        <input
                          type="text"
                          value={editModTitle}
                          onChange={(e) => setEditModTitle(e.target.value)}
                          aria-label="Modül adı"
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />
                        <input
                          type="text"
                          value={editModSubtitle}
                          onChange={(e) => setEditModSubtitle(e.target.value)}
                          aria-label="Modül açıklaması"
                          className="w-full rounded border border-slate-300 px-2 py-1 text-[11px] text-slate-700 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingCustomModuleId(null)}
                            className="rounded px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:text-slate-300 cursor-pointer"
                          >
                            İptal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editModTitle.trim()) {
                                onUpdateCustomModule(mod.id, {
                                  title: editModTitle.trim(),
                                  shortSubtitle: editModSubtitle.trim(),
                                });
                              }
                              setEditingCustomModuleId(null);
                            }}
                            className="rounded bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-800 cursor-pointer"
                          >
                            Kaydet
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                          {mod.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                          {mod.itemCountLabel}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenMapEditorForModule(mod.id)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                        'peach'
                      )}`}
                    >
                      <MapIcon className="h-3.5 w-3.5" />
                      <span>Haritayı Düzenle</span>
                    </button>

                    {mod.isCustom && onUpdateCustomModule && !isEditingThisMod && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCustomModuleId(mod.id);
                          setEditModTitle(mod.title);
                          setEditModSubtitle(mod.shortSubtitle);
                        }}
                        aria-label={`${mod.title} adını düzenle`}
                        title="Modül adını düzenle"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {mod.isCustom && onDeleteCustomModule && !isConfirmingDeleteMod && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteModuleId(mod.id)}
                        aria-label={`${mod.title} modülünü sil`}
                        title="Modülü sil"
                        className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {editCount > 0 && !isConfirmingReset && !mod.isCustom && (
                      <button
                        type="button"
                        onClick={() => setResetMapConfirmId(mod.id)}
                        aria-label={`${mod.title} haritasını sıfırla`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Sıfırla</span>
                      </button>
                    )}

                    {isConfirmingDeleteMod && onDeleteCustomModule && (
                      <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-[11px] dark:border-rose-800 dark:bg-rose-950/60">
                        <span className="font-medium text-rose-800 dark:text-rose-200">
                          Modül silinsin mi?
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCustomModule(mod.id);
                              setConfirmDeleteModuleId(null);
                              setModuleActionNotice({
                                tone: 'success',
                                text: `"${mod.title}" modülü silindi.`,
                              });
                            }}
                            className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white cursor-pointer"
                          >
                            Evet, Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteModuleId(null)}
                            className="rounded bg-white px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      </div>
                    )}

                    {isConfirmingReset && (
                      <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-[11px] dark:border-rose-800 dark:bg-rose-950/60">
                        <span className="font-medium text-rose-800 dark:text-rose-200">
                          Harita sıfırlansın mı?
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleResetSingleMap(mod.id)}
                            className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white cursor-pointer"
                          >
                            Evet
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetMapConfirmId(null)}
                            className="rounded bg-white px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: YEDEKLEME */}
      {activeTab === 'yedek' && (
        <div className="space-y-5">
          {backupNotice && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                backupNotice.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              {backupNotice.text}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Düzenlemeleri Dışa Aktar
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Tüm özel sayfa metinleri, silinen bölümler ve harita düzenlemelerini tek bir JSON dosyasına kaydedin.
              </p>
              <button
                type="button"
                onClick={handleExportBackup}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Yedek Dosyasını İndir (JSON)</span>
              </button>

              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wide text-rose-700 dark:text-rose-400">
                  Toplu Sıfırlama
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!confirmResetMaps ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetMaps(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Tüm Harita Ayarlarını Sıfırla</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs dark:border-rose-800 dark:bg-rose-950/60">
                      <span className="font-medium text-rose-800 dark:text-rose-200">
                        15 haritadaki tüm özel konumlar silinsin mi?
                      </span>
                      <button
                        type="button"
                        onClick={handleResetAllMaps}
                        className="rounded bg-rose-600 px-2.5 py-1 font-semibold text-white cursor-pointer"
                      >
                        Evet, Sıfırla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetMaps(false)}
                        className="rounded bg-white px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Yedekten Geri Yükle
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Daha önce dışa aktardığınız JSON yedek içeriğini yapıştırarak tüm sayfa ve harita ayarlarını geri yükleyin.
              </p>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={6}
                placeholder='{"version": 1, "textOverrides": {}, ...}'
                aria-label="Yedek JSON içeriği"
                className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
              <button
                type="button"
                disabled={!importText.trim()}
                onClick={handleImportBackup}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Yedeği Uygula</span>
              </button>
            </section>
          </div>
        </div>
      )}

      {/* TAB 4: PIN AYARLARI */}
      {activeTab === 'guvenlik' && (
        <section className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Yönetici PIN Güvenliği
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {pinSource === 'env'
                  ? 'PIN kodu sunucu ortam değişkeni (ADMIN_PIN) ile korunuyor. Kalıcı değişiklik için ortam ayarlarından ADMIN_PIN değerini güncelleyin.'
                  : 'PIN kodunuz sunucu tarafında güvenli şekilde doğrulanır ve oturum tarayıcı belleğinde tutulur.'}
              </p>
            </div>
          </div>

          {pinNotice && (
            <div
              role="status"
              className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                pinNotice.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              {pinNotice.text}
            </div>
          )}

          {pinSource !== 'env' && (
            <form onSubmit={handleChangePinSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="change-current-pin"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mevcut PIN
                </label>
                <input
                  id="change-current-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={currentPin}
                  onChange={(e) => setCurrentPin(sanitizePinInput(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm tracking-[0.35em] text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="change-new-pin"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Yeni PIN (4–8 Rakam)
                </label>
                <input
                  id="change-new-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={newPin}
                  onChange={(e) => setNewPin(sanitizePinInput(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm tracking-[0.35em] text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="change-confirm-pin"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Yeni PIN Tekrar
                </label>
                <input
                  id="change-confirm-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={confirmNewPin}
                  onChange={(e) =>
                    setConfirmNewPin(sanitizePinInput(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm tracking-[0.35em] text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={pinSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>PIN Kodunu Güncelle</span>
              </button>
            </form>
          )}
        </section>
      )}
      {activeTab === 'tema' && onUpdateSiteTheme && onResetSiteTheme && (
        <AdminThemeSection
          siteTheme={siteTheme}
          onUpdateSiteTheme={onUpdateSiteTheme}
          onResetSiteTheme={onResetSiteTheme}
        />
      )}
    </div>
  );
}
