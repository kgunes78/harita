import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Flame,
  Globe2,
  Layers,
  Map as MapIcon,
  Mountain,
  Sun,
  Waves,
} from 'lucide-react';
import type { AtlasModuleData, AtlasModuleId, PlatformTab } from '../types/geography';
import { ATLAS_MODULES } from '../data/atlasModules';
import {
  getPastelButtonClass,
  getPastelButtonToken,
} from '../utils/pastelButtons';
import type { ImageOverrideMap } from '../utils/textOverrides';

interface HomePageViewProps {
  modules?: AtlasModuleData[];
  imageOverrides?: ImageOverrideMap;
  onOpenAtlasModule: (moduleId: AtlasModuleId) => void;
  onNavigateTab: (tab: PlatformTab) => void;
}

const HOME_MODULE_ICONS: Partial<Record<AtlasModuleId, typeof Waves>> = {
  'turkiye-akarsulari': Waves,
  'turkiye-golleri': Waves,
  'turkiye-daglari': Mountain,
  'turkiye-volkanik-daglari': Flame,
  'turkiye-ovalari': Layers,
  'turkiye-platolari': Layers,
  'turkiye-korfez-yarimada': Compass,
  'dunya-akarsulari': Waves,
  'dunya-golleri': Waves,
  'dunya-daglari': Mountain,
  'dunya-deniz-korfez': Waves,
  'dunya-ulkeleri': MapIcon,
  'dunya-onemli-bolgeleri': Globe2,
  'dunya-kanal-bogaz': Compass,
  'dunya-colleri': Sun,
};

export function HomePageView({
  modules = ATLAS_MODULES,
  imageOverrides = {},
  onOpenAtlasModule,
  onNavigateTab,
}: HomePageViewProps) {
  const defaultHeroSrc = '/assets/covers/home-hero-cover.jpg';
  const defaultTurkeySrc = '/assets/covers/home-turkey-cover.jpg';
  const defaultWorldSrc = '/src/assets/images/world_atlas_landforms_1795893175242.jpg';

  const heroSrc = imageOverrides['img::home:hero-cover']?.src ?? defaultHeroSrc;
  const turkeyCoverSrc = imageOverrides['img::home:turkey-cover']?.src ?? defaultTurkeySrc;
  const worldCoverSrc = imageOverrides['img::home:world-cover']?.src ?? defaultWorldSrc;

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  useEffect(() => {
    setHeroImgFailed(false);
  }, [heroSrc]);

  const turkeyModules = modules.filter((m) => m.scope === 'turkiye');
  const worldModules = modules.filter((m) => m.scope === 'dunya');

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8 space-y-6 sm:space-y-10">
      {/* High-School Focused Editorial Hero */}
      <section className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12 items-stretch">
        <div
          data-section-key="home:hero-copy"
          data-section-label="Giriş Metin Kartı"
          data-theme-card="true"
          className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-10 dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
              Lise Coğrafya Portalı · 9–12. Sınıf · TYT / AYT
            </p>
            <h1
              className="mt-2 sm:mt-3 text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              Türkiye ve Dünya haritalarını ezberlemeden, etkileşimli çalışarak öğren
            </h1>
            <p
              data-edit-key="home:hero-subtitle"
              className="mt-3 sm:mt-4 max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed"
            >
              Akarsulardan volkanik dağlara, ova ve platolardan çöllere, stratejik kanal ve
              boğazlara kadar 15 temel harita konusunu tek platformda keşfet, öğren.
            </p>
          </div>

          <div className="mt-5 sm:mt-8 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('turkiye')}
              className={`inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg px-5 py-2.5 sm:py-3 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'sky'
              )}`}
            >
              <span>Türkiye Coğrafyasına Git</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('dunya')}
              className={`inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg px-5 py-2.5 sm:py-3 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'mint'
              )}`}
            >
              <span>Dünya Coğrafyasına Git</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          data-section-key="home:hero-image"
          data-section-label="Kapak Görseli"
          className="lg:col-span-5 relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 min-h-[260px] lg:min-h-0"
        >
          {!heroImgFailed ? (
            <img
              src={heroSrc}
              alt="Türkiye ve Dünya fiziki coğrafyasını yansıtan dağlar, göller ve kıyı vadileri"
              data-image-key="home:hero-cover"
              data-image-orig={defaultHeroSrc}
              data-image-label="Anasayfa Kapak Görseli"
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-sky-900 text-sky-100">
              <Globe2 className="h-12 w-12 opacity-60" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <p
              data-edit-key="home:hero-card-eyebrow"
              className="text-xs font-medium text-sky-200"
            >
              {modules.length} Temel Atlas Modülü
            </p>
            <p
              data-edit-key="home:hero-card-title"
              className="mt-1.5 text-lg font-semibold leading-snug"
            >
              Eşleştir, öğren.
            </p>
          </div>
        </div>
      </section>

      {/* Two Focused Category Gateways: Türkiye Coğrafyası & Dünya Coğrafyası */}
      <section
        aria-label="Coğrafya bölümleri"
        className="grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        {/* Türkiye Coğrafyası Gateway Card */}
        <div
          data-section-key="home:turkey-card"
          data-section-label="Türkiye Coğrafyası Bölümü"
          data-theme-card="true"
          className="flex flex-col overflow-hidden rounded-xl border-2 border-slate-400/85 bg-white shadow-sm dark:border-slate-600 dark:bg-slate-900"
        >
          <button
            type="button"
            onClick={() => onNavigateTab('turkiye')}
            aria-label="Türkiye Coğrafyası sayfasını aç"
            className="group relative h-48 w-full overflow-hidden border-b border-slate-300 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-500 dark:border-slate-600"
          >
            <img
              src={turkeyCoverSrc}
              alt="Kapadokya peri bacaları, karlı Erciyes Dağı ve sıcak hava balonu — Türkiye Coğrafyası"
              data-image-key="home:turkey-cover"
              data-image-orig={defaultTurkeySrc}
              data-image-label="Türkiye Coğrafyası Kart Görseli"
              referrerPolicy="no-referrer"
              decoding="async"
              className="h-full w-full object-cover object-[50%_38%] transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xs font-semibold text-sky-200">
                Bölüm 01 · Ulusal Coğrafya
              </p>
              <h2
                data-keep-heading-color="true"
                className="mt-0.5 text-2xl font-bold tracking-tight text-white"
              >
                Türkiye Coğrafyası
              </h2>
            </div>
          </button>

          <div className="flex flex-1 flex-col p-6 space-y-5">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              40 akarsu, 25 göl, 32 kıvrım-kırık dağı, 12 volkanik dağ, 20 ova, 13 plato ve 25
              körfez-yarımadayla Türkiye’nin tüm fiziki coğrafyasını etkileşimli haritalar üzerinde çalışın.
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {turkeyModules.map((mod, idx) => {
                const Icon = HOME_MODULE_ICONS[mod.id] ?? Compass;
                const token = getPastelButtonToken(idx);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onOpenAtlasModule(mod.id)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left font-semibold shadow-2xs ring-1 ring-inset ring-slate-900/20 transition-all hover:ring-slate-900/35 dark:ring-white/25 dark:hover:ring-white/40 cursor-pointer ${getPastelButtonClass(
                      idx
                    )}`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${token.icon}`} />
                    <span className="truncate">{mod.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dünya Coğrafyası Gateway Card */}
        <div
          data-section-key="home:world-card"
          data-section-label="Dünya Coğrafyası Bölümü"
          data-theme-card="true"
          className="flex flex-col overflow-hidden rounded-xl border-2 border-slate-400/85 bg-white shadow-sm dark:border-slate-600 dark:bg-slate-900"
        >
          <button
            type="button"
            onClick={() => onNavigateTab('dunya')}
            aria-label="Dünya Coğrafyası sayfasını aç"
            className="group relative h-48 w-full overflow-hidden border-b border-slate-300 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500 dark:border-slate-600"
          >
            <img
              src={worldCoverSrc}
              alt="Dünya fiziki ve siyasi coğrafyası önizlemesi"
              data-image-key="home:world-cover"
              data-image-orig={defaultWorldSrc}
              data-image-label="Dünya Coğrafyası Kart Görseli"
              referrerPolicy="no-referrer"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xs font-semibold text-teal-200">
                Bölüm 02 · Küresel Coğrafya
              </p>
              <h2
                data-keep-heading-color="true"
                className="mt-0.5 text-2xl font-bold tracking-tight text-white"
              >
                Dünya Coğrafyası
              </h2>
            </div>
          </button>

          <div className="flex flex-1 flex-col p-6 space-y-5">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Kıtaların akarsuları, büyük gölleri, dağ kuşakları, stratejik deniz, kanal ve
              boğazları, kilit ülkeleri, önemli bölgeleri ve dünya çöllerini haritada keşfedin.
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {worldModules.map((mod, idx) => {
                const Icon = HOME_MODULE_ICONS[mod.id] ?? Globe2;
                const token = getPastelButtonToken(idx + 3);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onOpenAtlasModule(mod.id)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left font-semibold shadow-2xs ring-1 ring-inset ring-slate-900/20 transition-all hover:ring-slate-900/35 dark:ring-white/25 dark:hover:ring-white/40 cursor-pointer ${getPastelButtonClass(
                      idx + 3
                    )}`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${token.icon}`} />
                    <span className="truncate">{mod.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
