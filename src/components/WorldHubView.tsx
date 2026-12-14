import {
  ArrowRight,
  Compass,
  Globe2,
  Map as MapIcon,
  Mountain,
  Sun,
  Waves,
} from 'lucide-react';
import type { AtlasModuleData, AtlasModuleId } from '../types/geography';
import { ATLAS_MODULES } from '../data/atlasModules';
import { getPastelButtonToken } from '../utils/pastelButtons';
import type { ImageOverrideMap } from '../utils/textOverrides';

interface WorldHubViewProps {
  modules?: AtlasModuleData[];
  imageOverrides?: ImageOverrideMap;
  onOpenAtlasModule: (moduleId: AtlasModuleId) => void;
}

const WORLD_MODULE_ICONS: Partial<Record<AtlasModuleId, typeof Waves>> = {
  'dunya-akarsulari': Waves,
  'dunya-golleri': Waves,
  'dunya-daglari': Mountain,
  'dunya-deniz-korfez': Globe2,
  'dunya-kanal-bogaz': Compass,
  'dunya-ulkeleri': Globe2,
  'dunya-onemli-bolgeleri': MapIcon,
  'dunya-colleri': Sun,
};

export function WorldHubView({
  modules = ATLAS_MODULES,
  imageOverrides = {},
  onOpenAtlasModule,
}: WorldHubViewProps) {
  const worldModules = modules.filter((m) => m.scope === 'dunya');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Top Action Bar for Dünya Coğrafyası */}
      <section
        data-theme-card="true"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Dünya Coğrafya Haritaları Çalışma Merkezi
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Dünyanın önemli akarsuları, gölleri, dağları, deniz ve körfezleri, kanal ve boğazları,
              ülkeleri, önemli bölgeleri ile çöllerini etkileşimli dilsiz haritalar üzerinde eşleştirerek öğrenin.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="world-atlas-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-400/60 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-teal-800 dark:text-teal-400">
              Bölüm 02 · Küresel Coğrafya
            </p>
            <h2
              id="world-atlas-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Dünya Coğrafyası Modülleri
            </h2>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-400">
            {worldModules.length} etkileşimli Dünya harita modülü · Harita eşleştirme ve konu kartları
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {worldModules.map((mod, index) => {
            const Icon = WORLD_MODULE_ICONS[mod.id] ?? Globe2;
            const pastel = getPastelButtonToken(index + 1);
            return (
              <button
                key={mod.id}
                type="button"
                data-theme-card="true"
                onClick={() => onOpenAtlasModule(mod.id)}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border-2 border-slate-400/85 bg-white text-left shadow-sm transition-all duration-150 hover:border-teal-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-teal-400 cursor-pointer"
              >
                <div className="w-full">
                  <div className="relative h-36 w-full overflow-hidden border-b border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-800">
                    <img
                      src={imageOverrides[`img::module:${mod.id}:cover`]?.src ?? mod.coverImage}
                      alt={mod.title}
                      data-image-key={`module:${mod.id}:cover`}
                      data-image-orig={mod.coverImage}
                      data-image-label={`${mod.title} Kapak Görseli`}
                      referrerPolicy="no-referrer"
                      loading={index < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`font-mono font-semibold tabular-nums ${pastel.icon}`}>
                        0{index + 1} · {mod.gradeTag}
                      </span>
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
