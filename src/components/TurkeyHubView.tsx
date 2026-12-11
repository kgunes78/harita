import {
  ArrowRight,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Mountain,
  Trees,
  Waves,
} from 'lucide-react';
import type { AtlasModuleData, AtlasModuleId, PlatformTab, UserProgress } from '../types/geography';
import { ATLAS_MODULES } from '../data/atlasModules';
import {
  getPastelButtonClass,
  getPastelButtonToken,
} from '../utils/pastelButtons';

interface TurkeyHubViewProps {
  modules?: AtlasModuleData[];
  progress?: UserProgress;
  onOpenAtlasModule: (moduleId: AtlasModuleId) => void;
  onNavigateTab: (tab: PlatformTab) => void;
}

const TURKEY_MODULE_ICONS: Partial<Record<AtlasModuleId, typeof Waves>> = {
  'turkiye-akarsulari': Waves,
  'turkiye-golleri': Waves,
  'turkiye-daglari': Mountain,
  'turkiye-volkanik-daglari': Flame,
  'turkiye-ovalari': Trees,
  'turkiye-platolari': Layers,
  'turkiye-korfez-yarimada': Compass,
};

export function TurkeyHubView({
  modules = ATLAS_MODULES,
  onOpenAtlasModule,
  onNavigateTab,
}: TurkeyHubViewProps) {
  const turkeyModules = modules.filter((m) => m.scope === 'turkiye');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Top Action Bar for Türkiye Coğrafyası */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
              Türkiye Coğrafyası · 10–11. Sınıf · TYT / AYT
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Türkiye Coğrafyası Çalışma Merkezi
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Türkiye’nin akarsuları, gölleri, dağları, volkanik dağları, ova ve platoları ile
              körfez-yarımadalarını etkileşimli dilsiz haritalar üzerinde renkli kollarla eşleştirerek öğrenin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('sinav')}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'lavender'
              )}`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>TYT / AYT Sınav Merkezi</span>
            </button>
          </div>
        </div>
      </section>

      {/* Section 1: Türkiye Coğrafyası Modülleri */}
      <section aria-labelledby="turkey-atlas-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
              Bölüm 01 · Ulusal Coğrafya
            </p>
            <h2
              id="turkey-atlas-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Türkiye Coğrafyası Modülleri
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {turkeyModules.length} etkileşimli Türkiye harita modülü · 10–11. Sınıf kazanımları
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {turkeyModules.map((mod, idx) => {
            const Icon = TURKEY_MODULE_ICONS[mod.id] ?? Compass;
            const pastel = getPastelButtonToken(idx);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onOpenAtlasModule(mod.id)}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border-2 border-slate-400/85 bg-white text-left shadow-sm transition-all duration-150 hover:border-sky-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-sky-400 cursor-pointer"
              >
                <div className="w-full">
                  <div className="relative h-36 w-full overflow-hidden border-b border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-800">
                    <img
                      src={mod.coverImage}
                      alt={mod.title}
                      data-image-key={`module:${mod.id}:cover`}
                      data-image-label={`${mod.title} Kapak Görseli`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{mod.gradeTag}</span>
                      <Icon className={`h-4 w-4 shrink-0 ${pastel.icon}`} />
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.shortSubtitle}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <div
                    className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all ${pastel.idle}`}
                  >
                    <span>{mod.itemCountLabel}</span>
                    <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5">
                      <span>Sayfaya Git</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
