import { useMemo, useState } from 'react';
import { ArrowUpDown, Compass, Scale, Search, X } from 'lucide-react';
import type { BasinFilter, River } from '../types/geography';
import { BASIN_META, RIVERS } from '../data/rivers';
import { filterRivers } from '../utils/gameEngine';
import { getRiverLandformPhoto } from '../utils/landformMedia';
import { getPastelButtonClass } from '../utils/pastelButtons';

interface RiverGuideViewProps {
  rivers?: River[];
  masteredRiverIds: string[];
  onExploreOnMap: (riverId: string) => void;
  embedded?: boolean;
}

type TraitFilter = 'tumu' | 'delta' | 'sinir-asan' | 'duzenli';
type SortOption = 'pin' | 'name' | 'length';

export function RiverGuideView({
  rivers = RIVERS,
  masteredRiverIds,
  onExploreOnMap,
  embedded = false,
}: RiverGuideViewProps) {
  const [basin, setBasin] = useState<BasinFilter>('tumu');
  const [trait, setTrait] = useState<TraitFilter>('tumu');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('pin');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const masteredSet = useMemo(() => new Set(masteredRiverIds), [masteredRiverIds]);

  const filteredRivers = useMemo(() => {
    let list = filterRivers(rivers, basin, search);

    if (trait === 'delta') {
      list = list.filter((r) => Boolean(r.delta));
    } else if (trait === 'sinir-asan') {
      list = list.filter((r) => r.isTransboundary);
    } else if (trait === 'duzenli') {
      list = list.filter((r) => r.regime === 'Düzenli' || r.regime === 'Karma');
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'length') return b.lengthKm - a.lengthKm;
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'tr-TR');
      return a.pinNumber - b.pinNumber;
    });
  }, [rivers, basin, search, trait, sortBy]);

  const comparedRivers: River[] = useMemo(
    () =>
      compareIds
        .map((id) => rivers.find((r) => r.id === id))
        .filter((r): r is River => Boolean(r)),
    [rivers, compareIds]
  );

  const maxCompareLength = useMemo(
    () => Math.max(1, ...comparedRivers.map((r) => r.lengthKm)),
    [comparedRivers]
  );

  const toggleCompare = (riverId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(riverId)) return prev.filter((id) => id !== riverId);
      if (prev.length >= 3) return [...prev.slice(1), riverId];
      return [...prev, riverId];
    });
  };

  return (
    <section
      data-section-key={embedded ? 'oyun:akarsu-rehberi' : 'rehber:main'}
      data-section-label="Türkiye Akarsu Rehberi"
      className={
        embedded
          ? 'mx-auto max-w-[1440px] border-t border-slate-400/60 px-4 pt-8 pb-8 sm:px-6 lg:px-8 space-y-6 dark:border-slate-800'
          : 'mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6'
      }
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-400/60 pb-5 dark:border-slate-800">
        <div>
          {embedded ? (
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Türkiye Akarsu Rehberi ve Karşılaştırma Laboratuvarı
            </h2>
          ) : (
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Türkiye Akarsu Rehberi ve Karşılaştırma Laboratuvarı
            </h1>
          )}
          <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-400">
            {rivers.length} akarsuyu havza, uzunluk, delta, baraj ve rejim özelliklerine göre filtreleyin;
            en fazla 3 akarsuyu yan yana karşılaştırın.
          </p>
        </div>
        <p className="font-mono text-xs text-slate-700 tabular-nums dark:text-slate-400">
          {filteredRivers.length} / {rivers.length} akarsu listeleniyor
        </p>
      </div>

      {/* Filter & Sort Controls */}
      <div
        data-theme-card="true"
        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Rehberde akarsu ara"
              placeholder="Akarsu, kaynak veya delta ara..."
              className="w-60 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Havza filtresi">
            {(
              [
                { id: 'tumu', label: 'Tüm Havzalar' },
                { id: 'karadeniz', label: 'Karadeniz' },
                { id: 'ege', label: 'Ege' },
                { id: 'akdeniz', label: 'Akdeniz' },
                { id: 'marmara', label: 'Marmara' },
                { id: 'basra', label: 'Basra' },
                { id: 'hazar', label: 'Hazar' },
              ] as { id: BasinFilter; label: string }[]
            ).map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBasin(b.id)}
                aria-pressed={basin === b.id}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                  idx,
                  basin === b.id
                )}`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'tumu', label: 'Tümü' },
                { id: 'delta', label: 'Delta Oluşturan' },
                { id: 'sinir-asan', label: 'Sınır Aşan' },
                { id: 'duzenli', label: 'Düzenli / Karma' },
              ] as { id: TraitFilter; label: string }[]
            ).map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrait(t.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                  idx + 3,
                  trait === t.id
                )}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <span className="sr-only">Sıralama</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sıralama ölçütü"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="pin">Harita Numarası (1-40)</option>
              <option value="name">Alfabetik (A-Z)</option>
              <option value="length">Uzunluk (Azalan)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Side-by-Side Comparison Panel (visible when >= 1 river selected) */}
      {comparedRivers.length > 0 && (
        <section
          aria-label="Akarsu karşılaştırma paneli"
          className="rounded-xl border border-sky-200 bg-white p-5 dark:border-sky-900 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Akarsu Karşılaştırması ({comparedRivers.length}/3)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                'rose'
              )}`}
            >
              Karşılaştırmayı Temizle
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {comparedRivers.map((river) => {
              const barWidth = Math.max(
                10,
                Math.round((river.lengthKm / maxCompareLength) * 100)
              );
              const photo = getRiverLandformPhoto(river);
              return (
                <div
                  key={river.id}
                  className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="relative h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <img
                      src={
                        photo.src.startsWith('/assets/landforms/')
                          ? `${photo.src}?v=20261214`
                          : photo.src
                      }
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent px-3 pb-1.5 pt-4 text-[10px] font-medium text-white">
                      {photo.caption}
                    </span>
                  </div>
                  <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        #{river.pinNumber} · {BASIN_META[river.basin].shortLabel}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                        {river.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(river.id)}
                      aria-label={`${river.name} akarsuyunu karşılaştırmadan çıkar`}
                      className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Proportional Length Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Toplam Uzunluk</span>
                      <span className="font-mono font-bold text-sky-700 tabular-nums dark:text-sky-400">
                        {river.lengthKm} km
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-600 dark:bg-sky-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>

                  <dl className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500 dark:text-slate-400">Rejim</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100">
                        {river.regime}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500 dark:text-slate-400">Delta</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100">
                        {river.delta ?? 'Yok'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500 dark:text-slate-400">Sınır Aşan</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100">
                        {river.isTransboundary ? 'Evet' : 'Hayır'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500 dark:text-slate-400">Barajlar</dt>
                      <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
                        {river.dams.slice(0, 3).join(', ')}
                      </dd>
                    </div>
                  </dl>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* River Encyclopedia Grid */}
      {filteredRivers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Aramanızla eşleşen akarsu bulunamadı.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Farklı bir havza veya arama terimi deneyin.
          </p>
          <button
            type="button"
            onClick={() => {
              setBasin('tumu');
              setTrait('tumu');
              setSearch('');
            }}
            className={`mt-4 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
              'peach'
            )}`}
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRivers.map((river) => {
            const isCompared = compareIds.includes(river.id);
            const isMastered = masteredSet.has(river.id);
            const riverPhoto = getRiverLandformPhoto(river);

            return (
              <article
                key={river.id}
                data-theme-card="true"
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700"
              >
                <div>
                  <div className="relative h-36 w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img
                      src={
                        riverPhoto.src.startsWith('/assets/landforms/')
                          ? `${riverPhoto.src}?v=20261214`
                          : riverPhoto.src
                      }
                      alt={riverPhoto.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent px-4 pb-2 pt-6 flex items-end justify-between gap-2">
                      <span className="text-[11px] font-medium text-white/95">
                        {riverPhoto.caption}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-white/90">
                        #{river.pinNumber}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span>{river.basinLabel} Havzası</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{river.lengthKm} km</span>
                      </div>
                      {isMastered && (
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Ustalaşıldı
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-slate-50">
                      {river.name}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {river.regionSummary}
                    </p>

                    <dl className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500 dark:text-slate-400">Kaynak</dt>
                        <dd className="text-right font-medium text-slate-800 dark:text-slate-200">
                          {river.source}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500 dark:text-slate-400">Döküldüğü Yer</dt>
                        <dd className="text-right font-medium text-slate-800 dark:text-slate-200">
                          {river.mouth}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500 dark:text-slate-400">Rejim / Delta</dt>
                        <dd className="text-right font-medium text-slate-800 dark:text-slate-200">
                          {river.regime}
                          {river.delta ? ` · ${river.delta}` : ''}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-xs leading-relaxed text-sky-800 dark:text-sky-300">
                      <span className="font-semibold">Sınav Notu: </span>
                      {river.examNote}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleCompare(river.id)}
                    aria-pressed={isCompared}
                    aria-label={`${river.name} akarsuyunu ${isCompared ? 'karşılaştırmadan çıkar' : 'karşılaştır'}`}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                      'lavender',
                      isCompared
                    )}`}
                  >
                    <Scale className="h-3.5 w-3.5" />
                    {isCompared ? 'Karşılaştırmada' : 'Karşılaştır'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onExploreOnMap(river.id)}
                    aria-label={`${river.name} akarsuyunu haritada gör`}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                      'teal'
                    )}`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Haritada Gör
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
