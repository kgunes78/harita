import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import type { BasinId, EditorTool, River, RiverGeometry } from '../types/geography';
import { BASIN_META, RIVERS } from '../data/rivers';
import {
  getRiverGeometry,
  isGeometryCustomized,
  removeBranchAt,
} from '../utils/gameEngine';

interface MapEditorPanelProps {
  rivers?: River[];
  deletedRiversCount?: number;
  selectedRiverId: string;
  editorTool: EditorTool;
  linkPinToRiver: boolean;
  onToggleLinkPinToRiver: (next: boolean) => void;
  customGeometry: Record<string, RiverGeometry>;
  canUndo: boolean;
  hasUnsavedGeometry: boolean;
  onSelectRiver: (riverId: string) => void;
  onSaveGeometry: () => Promise<{
    ok: boolean;
    destination: 'live' | 'preview' | 'local-only';
    message: string;
  } | void> | void;
  justSaved?: boolean;
  onFinishEditing?: () => void;
  onUndo: () => void;
  onResetRiver: (riverId: string) => void;
  onResetAll: () => void;
  onUpdateGeometry: (
    riverId: string,
    next: RiverGeometry,
    recordHistory?: boolean
  ) => void;
  onImportJson: (jsonText: string) => boolean;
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
}

const TOOL_HINTS: Record<EditorTool, string> = {
  draw: 'Haritada akarsuyun üzerinden basılı tutarak çizgiyi baştan çizin.',
  branch: 'Mevcut çizgiyi koruyarak akarsuya yeni bir kol çizin.',
  'edit-points':
    'Turuncu noktaları ok imleciyle tutup şekli düzeltin, kesikli ara noktadan çekip yeni kıvrım ekleyin. Tüm akarsuyu kaydırmak için numaralı pinden sürükleyin.',
  'move-pin': 'Numaralı pini yerleştirmek istediğiniz konuma tıklayın veya sürükleyin.',
  pan: 'Yakınlaştırılmış haritada gezinmek için sürükleyin.',
};

const BASIN_OPTIONS: { id: BasinId; label: string }[] = [
  { id: 'karadeniz', label: 'Karadeniz Havzası' },
  { id: 'ege', label: 'Ege Havzası' },
  { id: 'akdeniz', label: 'Akdeniz Havzası' },
  { id: 'marmara', label: 'Marmara Havzası' },
  { id: 'basra', label: 'Basra Körfezi (Fırat-Dicle)' },
  { id: 'hazar', label: 'Hazar Kapalı (Aras-Kura)' },
];

export function MapEditorPanel({
  rivers = RIVERS,
  deletedRiversCount = 0,
  selectedRiverId,
  editorTool,
  linkPinToRiver,
  onToggleLinkPinToRiver,
  customGeometry,
  canUndo,
  hasUnsavedGeometry,
  onSelectRiver,
  onSaveGeometry,
  justSaved = false,
  onFinishEditing,
  onUndo,
  onResetRiver,
  onResetAll,
  onUpdateGeometry,
  onImportJson,
  onAddRiver,
  onUpdateRiverMeta,
  onDeleteRiver,
  onRestoreDeletedRivers,
}: MapEditorPanelProps) {
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [confirmDeleteRiver, setConfirmDeleteRiver] = useState(false);

  // Add new river form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRiverName, setNewRiverName] = useState('');
  const [newRiverBasin, setNewRiverBasin] = useState<BasinId>('karadeniz');
  const [newRiverRegion, setNewRiverRegion] = useState('');

  // Inline rename/edit selected river form
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBasin, setEditBasin] = useState<BasinId>('karadeniz');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedRiver = useMemo(
    () => rivers.find((r) => r.id === selectedRiverId) ?? rivers[0] ?? null,
    [rivers, selectedRiverId]
  );

  useEffect(() => {
    setConfirmDeleteRiver(false);
    setIsEditingMeta(false);
    if (selectedRiver) {
      setEditName(selectedRiver.name);
      setEditBasin(selectedRiver.basin);
    }
  }, [selectedRiver]);

  const geom = selectedRiver
    ? getRiverGeometry(selectedRiver.id, customGeometry)
    : null;
  const isModified = selectedRiver
    ? isGeometryCustomized(selectedRiver.id, customGeometry)
    : false;
  const totalPoints = geom
    ? geom.branches.reduce((acc, b) => acc + b.length, 0)
    : 0;
  const customizedCount = useMemo(
    () => rivers.filter((r) => isGeometryCustomized(r.id, customGeometry)).length,
    [rivers, customGeometry]
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    const sorted = [...rivers].sort((a, b) => a.pinNumber - b.pinNumber);
    if (!q) return sorted;
    return sorted.filter(
      (r) =>
        r.name.toLocaleLowerCase('tr-TR').includes(q) ||
        String(r.pinNumber).includes(q) ||
        r.basinLabel.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [rivers, search]);

  const handleExportJson = () => {
    const fullExport: Record<string, RiverGeometry> = {};
    for (const r of rivers) {
      fullExport[r.id] = getRiverGeometry(r.id, customGeometry);
    }
    const blob = new Blob([JSON.stringify(fullExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'turkiye-akarsu-harita-duzenleme.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Harita verileri JSON olarak indirildi.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      setStatusMsg(
        ok
          ? 'JSON harita düzenlemeleri başarıyla yüklendi.'
          : 'Geçersiz JSON dosyası.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDeleteBranch = (branchIndex: number) => {
    if (!selectedRiver || !geom) return;
    const nextBranches = removeBranchAt(geom.branches, branchIndex);
    onUpdateGeometry(selectedRiver.id, { ...geom, branches: nextBranches }, true);
  };

  const handleCreateRiver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddRiver) return;
    const trimmed = newRiverName.trim();
    if (!trimmed) return;
    const createdId = onAddRiver({
      name: trimmed,
      basin: newRiverBasin,
      regionSummary: newRiverRegion.trim() || undefined,
    });
    if (createdId) {
      onSelectRiver(createdId);
      setNewRiverName('');
      setNewRiverRegion('');
      setShowAddForm(false);
      setStatusMsg(`"${trimmed}" haritaya eklendi. Çizgi ve pini sürükleyerek yerleştirebilirsiniz.`);
    }
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRiver || !onUpdateRiverMeta) return;
    const trimmed = editName.trim();
    if (!trimmed) return;
    onUpdateRiverMeta(selectedRiver.id, {
      name: trimmed,
      basin: editBasin,
    });
    setIsEditingMeta(false);
    setStatusMsg(`"${trimmed}" güncellendi.`);
  };

  const handleConfirmDeleteSelected = () => {
    if (!selectedRiver || !onDeleteRiver) return;
    const deletedName = selectedRiver.name;
    const fallback = rivers.find((r) => r.id !== selectedRiver.id);
    onDeleteRiver(selectedRiver.id);
    if (fallback) {
      onSelectRiver(fallback.id);
    }
    setConfirmDeleteRiver(false);
    setStatusMsg(`"${deletedName}" haritadan silindi.`);
  };

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Harita Düzenleyici
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {rivers.length} akarsu{customizedCount > 0 ? ` · ${customizedCount} ayar` : ''}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Yeni akarsu ekleyin, mevcut isimleri düzenleyin veya silin; değişiklikleri{' '}
          <strong>Düzenlemeyi Kaydet</strong> ile kalıcı yapın.
        </p>
      </div>

      {/* Primary Save Changes CTA + Finish Editing CTA after save */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={async () => {
            setStatusMsg('Kaydediliyor...');
            const result = await onSaveGeometry();
            if (result && typeof result === 'object' && 'message' in result) {
              setStatusMsg(result.message);
            } else {
              setStatusMsg('Harita düzenlemesi kaydedildi.');
            }
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
        >
          {hasUnsavedGeometry ? (
            <Save className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          <span>Düzenlemeyi Kaydet</span>
        </button>

        {justSaved && onFinishEditing && (
          <button
            type="button"
            data-testid="finish-editing-btn"
            onClick={onFinishEditing}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/70 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Düzenlemeyi Bitir</span>
          </button>
        )}

        {onAddRiver && (
          <button
            type="button"
            data-testid="toggle-add-river-btn"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50/80 px-3 py-2 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/60 cursor-pointer"
          >
            {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showAddForm ? 'Ekleme Formunu Kapat' : 'Yeni Akarsu Ekle'}</span>
          </button>
        )}
      </div>

      {/* Add New River Form */}
      {showAddForm && onAddRiver && (
        <form
          onSubmit={handleCreateRiver}
          data-testid="add-river-form"
          className="rounded-lg border border-sky-200 bg-sky-50/60 p-3 space-y-2.5 dark:border-sky-900/70 dark:bg-sky-950/30"
        >
          <p className="text-xs font-bold text-sky-950 dark:text-sky-100">
            Haritaya Yeni Akarsu Ekle
          </p>
          <div className="space-y-1">
            <label htmlFor="new-river-name" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              Akarsu Adı
            </label>
            <input
              id="new-river-name"
              type="text"
              value={newRiverName}
              onChange={(e) => setNewRiverName(e.target.value)}
              placeholder="Örn: Köprüçay, Zap Suyu..."
              required
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="new-river-basin" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              Havza
            </label>
            <select
              id="new-river-basin"
              value={newRiverBasin}
              onChange={(e) => setNewRiverBasin(e.target.value as BasinId)}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {BASIN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="new-river-region" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              Kısa Not (Opsiyonel)
            </label>
            <input
              id="new-river-region"
              type="text"
              value={newRiverRegion}
              onChange={(e) => setNewRiverRegion(e.target.value)}
              placeholder="Örn: Antalya doğusundan Akdeniz'e dökülür"
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={!newRiverName.trim()}
            data-testid="submit-add-river-btn"
            className="w-full rounded-md bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 disabled:opacity-45 cursor-pointer"
          >
            Haritaya Ekle
          </button>
        </form>
      )}

      {/* Selected River Details & Precision Actions */}
      {selectedRiver && geom && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-3 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate dark:text-slate-50">
                {selectedRiver.pinNumber}. {selectedRiver.name}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{BASIN_META[selectedRiver.basin].shortLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Pin: {geom.pinX}, {geom.pinY}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {geom.branches.length} kol · {totalPoints} nokta
                </span>
              </div>
            </div>
            {(onUpdateRiverMeta || onDeleteRiver) && (
              <div className="flex shrink-0 items-center gap-1">
                {onUpdateRiverMeta && (
                  <button
                    type="button"
                    data-testid="edit-river-meta-btn"
                    onClick={() => setIsEditingMeta((prev) => !prev)}
                    aria-label="Akarsu adını düzenle"
                    title="Adı ve havzayı düzenle"
                    className={`rounded-md border p-1.5 transition-colors cursor-pointer ${
                      isEditingMeta
                        ? 'border-sky-500 bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                {onDeleteRiver && (
                  <button
                    type="button"
                    data-testid="delete-river-btn"
                    onClick={() => setConfirmDeleteRiver((prev) => !prev)}
                    aria-label="Akarsuyu haritadan sil"
                    title="Akarsuyu haritadan sil"
                    className="rounded-md border border-rose-200 bg-white p-1.5 text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Inline Rename / Edit River Meta */}
          {isEditingMeta && onUpdateRiverMeta && (
            <form
              onSubmit={handleSaveMeta}
              data-testid="rename-river-form"
              className="rounded-md border border-sky-200 bg-white p-2.5 space-y-2 dark:border-sky-900/70 dark:bg-slate-900"
            >
              <input
                type="text"
                aria-label="Akarsu adı"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <select
                aria-label="Havza seçimi"
                value={editBasin}
                onChange={(e) => setEditBasin(e.target.value as BasinId)}
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {BASIN_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsEditingMeta(false)}
                  className="rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  data-testid="save-river-meta-btn"
                  disabled={!editName.trim()}
                  className="rounded-md bg-sky-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-sky-800 disabled:opacity-45 cursor-pointer"
                >
                  Adı Kaydet
                </button>
              </div>
            </form>
          )}

          {/* Inline Delete River Confirmation */}
          {confirmDeleteRiver && onDeleteRiver && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs dark:border-rose-900 dark:bg-rose-950/40">
              <span className="text-rose-800 dark:text-rose-300">
                <strong>{selectedRiver.name}</strong> silinsin mi?
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  data-testid="confirm-delete-river-btn"
                  onClick={handleConfirmDeleteSelected}
                  className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Evet, Sil
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteRiver(false)}
                  className="text-[11px] text-slate-600 hover:underline dark:text-slate-300 cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 rounded-md border border-orange-200/80 bg-orange-50/70 px-2.5 py-2 text-[11px] font-medium text-orange-950 cursor-pointer dark:border-orange-900/60 dark:bg-orange-950/30 dark:text-orange-100">
            <input
              type="checkbox"
              checked={linkPinToRiver}
              onChange={(e) => onToggleLinkPinToRiver(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-orange-600"
            />
            <span>Pinden çekince tüm akarsu çizgisini taşı</span>
          </label>

          <p className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {TOOL_HINTS[editorTool]}
          </p>

          {/* Multi-branch manager */}
          {geom.branches.length > 1 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Akarsu Kolları
              </p>
              <div className="flex flex-wrap gap-1.5">
                {geom.branches.map((branch, idx) => (
                  <div
                    key={`b-chip-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <span className="font-mono">
                      Kol {idx + 1} ({branch.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteBranch(idx)}
                      aria-label={`${idx + 1}. kolu sil`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Geri Al
            </button>
            <button
              type="button"
              onClick={() => onResetRiver(selectedRiver.id)}
              disabled={!isModified}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Akarsuyu Sıfırla
            </button>
          </div>
        </div>
      )}

      {/* Export / Import / Restore / Reset All */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            JSON İndir
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            JSON Yükle
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />
        </div>

        {deletedRiversCount > 0 && onRestoreDeletedRivers && (
          <button
            type="button"
            onClick={() => {
              onRestoreDeletedRivers();
              setStatusMsg('Silinen varsayılan akarsular geri yüklendi.');
            }}
            className="w-full rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 cursor-pointer"
          >
            Silinen Akarsuları Geri Yükle ({deletedRiversCount})
          </button>
        )}

        {customizedCount > 0 && (
          <div>
            {confirmResetAll ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs dark:border-rose-900 dark:bg-rose-950/40">
                <span className="text-rose-800 dark:text-rose-300">Tüm çizimler sıfırlansın mı?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmResetAll(false);
                      setStatusMsg('Tüm akarsu çizgileri varsayılana döndürüldü.');
                    }}
                    className="font-semibold text-rose-700 underline cursor-pointer"
                  >
                    Evet
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="text-slate-600 cursor-pointer"
                  >
                    İptal
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
              >
                Tüm Harita Düzenlemelerini Sıfırla
              </button>
            )}
          </div>
        )}

        {statusMsg && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {statusMsg}
          </p>
        )}
      </div>

      {/* Searchable River Selector */}
      <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Düzenlenecek akarsuyu ara"
            placeholder="Akarsu ara..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
          {filteredList.map((r) => {
            const active = selectedRiver?.id === r.id;
            const edited = isGeometryCustomized(r.id, customGeometry);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRiver(r.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? 'border-orange-500 bg-orange-50 font-semibold text-orange-950 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-200'
                    : 'border-transparent hover:bg-slate-50 text-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">
                  {r.pinNumber}. {r.name}
                </span>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {r.id.startsWith('custom-')
                    ? 'Özel'
                    : edited
                      ? 'Düzenlendi'
                      : r.basinLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
