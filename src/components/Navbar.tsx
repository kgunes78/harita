import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Moon, Pencil, RotateCw, Shield, ShieldCheck, Smartphone, Sun, X } from 'lucide-react';
import type { AtlasModuleData, AtlasModuleId, PlatformTab } from '../types/geography';
import { ATLAS_MODULES } from '../data/atlasModules';
import { useMobileLandscapeContext } from '../hooks/useMobileLandscape';
import { getPastelButtonClass } from '../utils/pastelButtons';

interface NavbarProps {
  modules?: AtlasModuleData[];
  activeTab: PlatformTab;
  activeAtlasModuleId: AtlasModuleId;
  darkMode: boolean;
  isAdminAuthenticated: boolean;
  textEditMode: boolean;
  onToggleDarkMode: () => void;
  onToggleTextEditMode: () => void;
  onNavigate: (tab: PlatformTab) => void;
  onOpenAtlasModule: (moduleId: AtlasModuleId) => void;
}

const TURKEY_STUDY_TOOLS: { id: PlatformTab; label: string; subtitle: string }[] = [
  { id: 'ogrenme', label: 'Öğrenme Yolu', subtitle: '6 Ünitelik Akarsu Müfredatı' },
  { id: 'rehber', label: 'Akarsu Rehberi', subtitle: '40 Akarsu Bilgi Kartı' },
  { id: 'sinav', label: 'Sınav Merkezi', subtitle: 'TYT / AYT / MSÜ Çıkmış Sorular & Testler' },
  { id: 'ilerleme', label: 'İlerleme Raporu', subtitle: 'Puanlar ve Ustalaşma Takibi' },
];

type DropdownMenuId = 'turkiye' | 'dunya' | null;

export function Navbar({
  modules = ATLAS_MODULES,
  activeTab,
  activeAtlasModuleId,
  darkMode,
  isAdminAuthenticated,
  textEditMode,
  onToggleDarkMode,
  onToggleTextEditMode,
  onNavigate,
  onOpenAtlasModule,
}: NavbarProps) {
  const {
    isPortraitPhone,
    isAutoRotatedLandscape,
    isMobileLandscape,
    togglePortraitOverride,
  } = useMobileLandscapeContext();
  const [openMenu, setOpenMenu] = useState<DropdownMenuId>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<DropdownMenuId>('turkiye');
  const navRef = useRef<HTMLDivElement | null>(null);

  const turkeyModules = modules.filter((m) => m.scope === 'turkiye');
  const worldModules = modules.filter((m) => m.scope === 'dunya');

  const isHomeActive = activeTab === 'anasayfa';
  const isTurkeyActive =
    activeTab === 'turkiye' ||
    activeTab === 'oyun' ||
    activeTab === 'ogrenme' ||
    activeTab === 'rehber' ||
    activeTab === 'sinav' ||
    activeTab === 'ilerleme' ||
    (activeTab === 'atlas' &&
      turkeyModules.some((m) => m.id === activeAtlasModuleId));
  const isWorldActive =
    activeTab === 'dunya' ||
    (activeTab === 'atlas' &&
      worldModules.some((m) => m.id === activeAtlasModuleId));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectTab = (tab: PlatformTab) => {
    onNavigate(tab);
    setOpenMenu(null);
    setMobileMenuOpen(false);
  };

  const handleSelectModule = (moduleId: AtlasModuleId) => {
    onOpenAtlasModule(moduleId);
    setOpenMenu(null);
    setMobileMenuOpen(false);
  };

  const isModuleCurrent = (moduleId: AtlasModuleId) => {
    if (moduleId === 'turkiye-akarsulari') return activeTab === 'oyun';
    return activeTab === 'atlas' && activeAtlasModuleId === moduleId;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div
        ref={navRef}
        className={`mx-auto flex max-w-[1440px] items-center justify-between ${
          isMobileLandscape
            ? 'h-9 gap-2 px-2'
            : 'h-14 gap-2 px-3 sm:h-16 sm:gap-6 sm:px-6 lg:px-8'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectTab('anasayfa')}
          className={`text-left font-bold tracking-tight text-slate-900 transition-colors hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 dark:text-slate-50 dark:hover:text-sky-400 whitespace-nowrap shrink-0 cursor-pointer ${
            isMobileLandscape ? 'text-sm' : 'text-base sm:text-lg'
          }`}
        >
          Coğrafya Atlası
        </button>

        {/* Zone 2: Clean 3-Item Top Navigation — Anasayfa | Türkiye | Dünya */}
        <nav
          aria-label="Ana gezinme"
          className={
            isMobileLandscape
              ? 'flex items-center gap-1.5'
              : 'hidden md:flex items-center gap-3'
          }
        >
          {/* Anasayfa */}
          <button
            type="button"
            onClick={() => handleSelectTab('anasayfa')}
            aria-current={isHomeActive ? 'page' : undefined}
            className={`rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
              isMobileLandscape ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
            } ${getPastelButtonClass('lavender', isHomeActive)}`}
          >
            Anasayfa
          </button>

          {/* Türkiye Page Link + Quick Dropdown */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleSelectTab('turkiye')}
              aria-current={activeTab === 'turkiye' ? 'page' : undefined}
              className={`rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                isMobileLandscape ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
              } ${getPastelButtonClass(
                'sky',
                isTurkeyActive || openMenu === 'turkiye'
              )}`}
            >
              <span>Türkiye</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'turkiye' ? null : 'turkiye'))
              }
              aria-expanded={openMenu === 'turkiye'}
              aria-haspopup="menu"
              aria-label="Türkiye alt menüsünü aç"
              className={`inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                isMobileLandscape ? 'h-6 w-6' : 'h-8 w-7'
              } ${getPastelButtonClass('sky', openMenu === 'turkiye')}`}
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'turkiye' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'turkiye' && (
              <div
                role="menu"
                aria-label="Türkiye coğrafyası çalışmaları"
                className="absolute left-1/2 top-full mt-2 w-[540px] -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Türkiye Coğrafyası
                  </span>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectTab('turkiye')}
                    className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
                  >
                    Tüm Türkiye Sayfasını Aç →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {/* Left: Türkiye Harita Modülleri */}
                  <div>
                    <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                      Türkiye Harita Modülleri
                    </p>
                    <div className="space-y-1">
                      {turkeyModules.map((mod) => {
                        const active = isModuleCurrent(mod.id);
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelectModule(mod.id)}
                            className={`flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="text-sm font-semibold">{mod.title}</span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {mod.itemCountLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Türkiye Çalışma ve Sınav Araçları */}
                  <div className="border-l border-slate-100 pl-4 dark:border-slate-800">
                    <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Çalışma ve Sınav Araçları
                    </p>
                    <div className="space-y-1">
                      {TURKEY_STUDY_TOOLS.map((tool) => {
                        const active = activeTab === tool.id;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelectTab(tool.id)}
                            className={`flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="text-sm font-semibold">{tool.label}</span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {tool.subtitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dünya Page Link + Quick Dropdown */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleSelectTab('dunya')}
              aria-current={activeTab === 'dunya' ? 'page' : undefined}
              className={`rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                isMobileLandscape ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
              } ${getPastelButtonClass(
                'mint',
                isWorldActive || openMenu === 'dunya'
              )}`}
            >
              <span>Dünya</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'dunya' ? null : 'dunya'))
              }
              aria-expanded={openMenu === 'dunya'}
              aria-haspopup="menu"
              aria-label="Dünya alt menüsünü aç"
              className={`inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                isMobileLandscape ? 'h-6 w-6' : 'h-8 w-7'
              } ${getPastelButtonClass('mint', openMenu === 'dunya')}`}
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'dunya' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'dunya' && (
              <div
                role="menu"
                aria-label="Dünya coğrafyası çalışmaları"
                className="absolute left-1/2 top-full mt-2 w-[500px] -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Dünya Coğrafyası Modülleri
                  </span>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectTab('dunya')}
                    className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400 cursor-pointer"
                  >
                    Tüm Dünya Sayfasını Aç →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {worldModules.map((mod) => {
                    const active = isModuleCurrent(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectModule(mod.id)}
                        className={`flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="text-sm font-semibold">{mod.title}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {mod.itemCountLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Orientation toggle (portrait phones), Global Koyu / Açık Mod + mobile menu trigger */}
        <div
          className={`flex items-center justify-end gap-1.5 shrink-0 ${
            isMobileLandscape ? '' : 'md:min-w-[120px]'
          }`}
        >
          {isPortraitPhone && (
            <button
              type="button"
              onClick={togglePortraitOverride}
              aria-pressed={isAutoRotatedLandscape}
              aria-label={
                isAutoRotatedLandscape
                  ? 'Dikey görünüme geç'
                  : 'Yatay görünüme geç'
              }
              title={
                isAutoRotatedLandscape
                  ? 'Dikey görünüme geç'
                  : 'Yatay görünüme geç'
              }
              className={`inline-flex items-center justify-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isMobileLandscape
                  ? 'px-2 py-1 text-[11px]'
                  : 'h-9 px-2 text-xs sm:h-auto sm:px-2.5 sm:py-1.5'
              } ${getPastelButtonClass('teal', isAutoRotatedLandscape)}`}
            >
              {isAutoRotatedLandscape ? (
                <>
                  <Smartphone className="h-3.5 w-3.5 shrink-0" />
                  <span>Dikey</span>
                </>
              ) : (
                <>
                  <RotateCw className="h-3.5 w-3.5 shrink-0" />
                  <span>Yatay</span>
                </>
              )}
            </button>
          )}

          {isAdminAuthenticated && activeTab !== 'admin' && (
            <button
              type="button"
              data-text-editor-ui="true"
              onClick={onToggleTextEditMode}
              aria-pressed={textEditMode}
              aria-label={textEditMode ? 'Sayfa düzenlemeyi bitir' : 'Sayfayı düzenle veya bölüm sil'}
              title={textEditMode ? 'Sayfa düzenlemeyi bitir' : 'Sayfayı düzenle veya bölüm sil'}
              className={`inline-flex items-center justify-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                isMobileLandscape
                  ? 'px-2 py-1 text-[11px]'
                  : 'h-9 w-9 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5 text-xs sm:gap-1.5'
              } ${getPastelButtonClass('butter', textEditMode)}`}
            >
              <Pencil className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {textEditMode ? 'Düzenleme Açık' : 'Sayfayı Düzenle'}
              </span>
            </button>
          )}

          <button
            type="button"
            data-text-editor-ui="true"
            onClick={() => handleSelectTab('admin')}
            aria-current={activeTab === 'admin' ? 'page' : undefined}
            aria-label={isAdminAuthenticated ? 'Admin Paneli (Aktif)' : 'Admin Paneli Girişi'}
            title={isAdminAuthenticated ? 'Admin Paneli' : 'Admin Paneli Girişi'}
            className={`inline-flex items-center justify-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
              isMobileLandscape
                ? 'px-2 py-1 text-[11px]'
                : 'h-9 w-9 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5 text-xs sm:gap-1.5'
            } ${getPastelButtonClass(
              isAdminAuthenticated ? 'mint' : 'peach',
              activeTab === 'admin'
            )}`}
          >
            {isAdminAuthenticated ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Shield className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {isAdminAuthenticated ? 'Admin Paneli' : 'Admin'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            aria-label={darkMode ? 'Açık moda geç' : 'Koyu moda geç'}
            title={darkMode ? 'Açık moda geç' : 'Koyu moda geç'}
            className={`inline-flex items-center justify-center gap-1 rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
              isMobileLandscape
                ? 'px-2 py-1 text-[11px]'
                : 'h-9 w-9 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5 text-xs sm:gap-1.5'
            } ${
              darkMode
                ? getPastelButtonClass('butter')
                : getPastelButtonClass('periwinkle')
            }`}
          >
            {darkMode ? (
              <>
                <Sun className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Açık Mod</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Koyu Mod</span>
              </>
            )}
          </button>

          {!isMobileLandscape && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobil gezinme"
          className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 py-3 shadow-lg md:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectTab('anasayfa')}
              aria-current={isHomeActive ? 'page' : undefined}
              className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                isHomeActive
                  ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                  : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Anasayfa
            </button>

            {/* Mobile Türkiye Group */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex min-h-[44px] items-center justify-between px-3">
                <button
                  type="button"
                  onClick={() => handleSelectTab('turkiye')}
                  className="flex-1 py-2 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  Türkiye
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) => (s === 'turkiye' ? null : 'turkiye'))
                  }
                  aria-expanded={mobileSection === 'turkiye'}
                  aria-label="Türkiye alt başlıklarını aç"
                  className="p-1.5 text-slate-500 cursor-pointer"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileSection === 'turkiye' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              {mobileSection === 'turkiye' && (
                <div className="space-y-0.5 border-t border-slate-100 px-2 py-2 dark:border-slate-800">
                  {turkeyModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleSelectModule(mod.id)}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>{mod.title}</span>
                      <span className="text-[11px] text-slate-400">
                        {mod.itemCountLabel}
                      </span>
                    </button>
                  ))}
                  <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />
                  {TURKEY_STUDY_TOOLS.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleSelectTab(tool.id)}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>{tool.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Dünya Group */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex min-h-[44px] items-center justify-between px-3">
                <button
                  type="button"
                  onClick={() => handleSelectTab('dunya')}
                  className="flex-1 py-2 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  Dünya
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) => (s === 'dunya' ? null : 'dunya'))
                  }
                  aria-expanded={mobileSection === 'dunya'}
                  aria-label="Dünya alt başlıklarını aç"
                  className="p-1.5 text-slate-500 cursor-pointer"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileSection === 'dunya' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              {mobileSection === 'dunya' && (
                <div className="space-y-0.5 border-t border-slate-100 px-2 py-2 dark:border-slate-800">
                  {worldModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleSelectModule(mod.id)}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>{mod.title}</span>
                      <span className="text-[11px] text-slate-400">
                        {mod.itemCountLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('admin')}
              aria-current={activeTab === 'admin' ? 'page' : undefined}
              className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {isAdminAuthenticated ? (
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Shield className="h-4 w-4 text-slate-500" />
              )}
              <span>{isAdminAuthenticated ? 'Admin Paneli (Açık)' : 'Admin Paneli'}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
