import { useEffect, useState } from 'react';
import {
  Check,
  Palette,
  RotateCcw,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  BACKGROUND_COLOR_SCALE,
  CARD_COLOR_SCALE,
  DEFAULT_SITE_THEME,
  HEADING_COLOR_SCALE,
  NAVBAR_COLOR_SCALE,
  SITE_THEME_PRESETS,
  findSwatchName,
  getContrastFeedback,
  isDefaultSiteTheme,
  normalizeHexColor,
  type SiteThemeColors,
  type SiteThemeSlot,
  type ThemeColorSwatch,
} from '../utils/siteTheme';

interface AdminThemeSectionProps {
  siteTheme: SiteThemeColors;
  onUpdateSiteTheme: (next: SiteThemeColors) => void;
  onResetSiteTheme: () => void;
}

interface ColorScaleEditorRowProps {
  slot: SiteThemeSlot;
  title: string;
  description: string;
  value: string;
  defaultValue: string;
  scale: ThemeColorSwatch[];
  onChange: (hex: string) => void;
}

function ColorScaleEditorRow({
  slot,
  title,
  description,
  value,
  defaultValue,
  scale,
  onChange,
}: ColorScaleEditorRowProps) {
  const [hexDraft, setHexDraft] = useState(value.toUpperCase());
  const [hexError, setHexError] = useState(false);

  useEffect(() => {
    setHexDraft(value.toUpperCase());
    setHexError(false);
  }, [value]);

  const activeName = findSwatchName(scale, value) ?? 'Özel Renk';
  const isModified = value.toLowerCase() !== defaultValue.toLowerCase();

  const handleHexInputChange = (raw: string) => {
    const cleaned = raw.startsWith('#') ? raw : `#${raw}`;
    setHexDraft(cleaned.toUpperCase());
    const normalized = normalizeHexColor(cleaned);
    if (normalized) {
      setHexError(false);
      onChange(normalized);
    } else {
      setHexError(true);
    }
  };

  return (
    <div
      data-testid={`theme-scale-${slot}`}
      className="rounded-xl border border-slate-200 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-slate-950/60"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 h-10 w-10 shrink-0 rounded-xl border-2 border-slate-300 shadow-xs dark:border-slate-600"
            style={{ backgroundColor: value }}
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3
                data-keep-heading-color="true"
                className="text-sm font-bold text-slate-900 dark:text-slate-100"
              >
                {title}
              </h3>
              <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {activeName}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer">
            <input
              type="color"
              aria-label={`${title} özel renk seçici`}
              value={value}
              onChange={(e) => {
                const normalized = normalizeHexColor(e.target.value);
                if (normalized) onChange(normalized);
              }}
              className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
            />
            <span>Özel Ton</span>
          </label>

          <input
            type="text"
            aria-label={`${title} HEX renk kodu`}
            value={hexDraft}
            maxLength={7}
            onChange={(e) => handleHexInputChange(e.target.value)}
            onBlur={() => {
              if (hexError) {
                setHexDraft(value.toUpperCase());
                setHexError(false);
              }
            }}
            className={`w-24 rounded-lg border bg-white px-2.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide focus:outline-none dark:bg-slate-900 ${
              hexError
                ? 'border-rose-400 text-rose-700 focus:border-rose-500 dark:border-rose-700 dark:text-rose-300'
                : 'border-slate-300 text-slate-800 focus:border-sky-500 dark:border-slate-700 dark:text-slate-100'
            }`}
          />

          {isModified && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              aria-label={`${title} rengini varsayılana döndür`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Sıfırla</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive 12-Step Swatch Color Scale */}
      <div
        role="radiogroup"
        aria-label={`${title} renk skalası`}
        className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6"
      >
        {scale.map((swatch) => {
          const selected = swatch.hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={swatch.hex}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${title}: ${swatch.name} (${swatch.hex})`}
              onClick={() => onChange(swatch.hex)}
              className={`group flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-all cursor-pointer ${
                selected
                  ? 'border-sky-600 bg-white ring-2 ring-sky-500/35 shadow-xs dark:border-sky-400 dark:bg-slate-900'
                  : 'border-slate-200/90 bg-white/90 hover:border-slate-400 hover:bg-white dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-600'
              }`}
            >
              <span
                aria-hidden="true"
                className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-900/20 shadow-2xs"
                style={{ backgroundColor: swatch.hex }}
              >
                {selected && (
                  <Check
                    className={`h-3.5 w-3.5 stroke-[3] ${
                      slot === 'heading' ? 'text-white' : 'text-slate-900'
                    }`}
                  />
                )}
              </span>
              <span className="min-w-0 truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {swatch.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AdminThemeSection({
  siteTheme,
  onUpdateSiteTheme,
  onResetSiteTheme,
}: AdminThemeSectionProps) {
  const isDefault = isDefaultSiteTheme(siteTheme);
  const cardHeadingContrast = getContrastFeedback(
    siteTheme.heading,
    siteTheme.card
  );
  const navbarHeadingContrast = getContrastFeedback(
    siteTheme.heading,
    siteTheme.navbar
  );
  const groundHeadingContrast = getContrastFeedback(
    siteTheme.heading,
    siteTheme.background
  );

  const handleSlotChange = (slot: SiteThemeSlot, hex: string) => {
    onUpdateSiteTheme({
      ...siteTheme,
      [slot]: hex,
    });
  };

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2
              data-keep-heading-color="true"
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Tema &amp; Renk Skalası
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Sitenin üst menü çubuğu, zemin, modül kartı ve başlık renklerini anlık olarak değiştirin. Seçimleriniz canlı siteye otomatik kaydedilir.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isDefault}
          onClick={onResetSiteTheme}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Varsayılan Renklere Sıfırla</span>
        </button>
      </div>

      {/* Live Preview + Quick Presets */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Live Mini Preview */}
        <div
          data-testid="admin-theme-preview"
          className="lg:col-span-7 overflow-hidden rounded-xl border border-slate-300/90 transition-colors"
          style={{ backgroundColor: siteTheme.background }}
        >
          {/* Mini Navbar Preview */}
          <div
            data-testid="admin-theme-preview-navbar"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300/80 px-4 py-2.5 transition-colors"
            style={{ backgroundColor: siteTheme.navbar }}
          >
            <span
              className="text-sm font-bold tracking-tight transition-colors"
              style={{ color: siteTheme.heading }}
            >
              Coğrafya Atlası
            </span>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold">
              <span className="rounded-md border border-violet-300 bg-violet-100 px-2 py-0.5 text-violet-900">
                Anasayfa
              </span>
              <span className="rounded-md border border-sky-300 bg-sky-100 px-2 py-0.5 text-sky-900">
                Türkiye
              </span>
              <span className="rounded-md border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-emerald-900">
                Dünya
              </span>
            </div>
          </div>

          <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div>
              <p className="text-[11px] font-semibold text-sky-800">
                Canlı Önizleme · Üst Menü, Zemin &amp; Kart
              </p>
              <h3
                data-keep-heading-color="true"
                className="mt-0.5 text-lg font-bold tracking-tight transition-colors"
                style={{ color: siteTheme.heading }}
              >
                Türkiye Coğrafyası Modülleri
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  navbarHeadingContrast.level === 'dusuk'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-sky-100 text-sky-900'
                }`}
              >
                Üst Menü: {navbarHeadingContrast.label} ({navbarHeadingContrast.ratio}:1)
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  cardHeadingContrast.level === 'dusuk'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                Kart: {cardHeadingContrast.label} ({cardHeadingContrast.ratio}:1)
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  groundHeadingContrast.level === 'dusuk'
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-white/90 text-slate-800'
                }`}
              >
                Zemin: {groundHeadingContrast.label} ({groundHeadingContrast.ratio}:1)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="rounded-xl border-2 border-slate-400/80 p-4 shadow-xs transition-colors"
              style={{ backgroundColor: siteTheme.card }}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                <Waves className="h-4 w-4" />
                <span>Örnek Modül Kartı</span>
              </div>
              <h4
                data-keep-heading-color="true"
                className="mt-2 text-base font-bold transition-colors"
                style={{ color: siteTheme.heading }}
              >
                Türkiye Akarsuları
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                40 akarsu, 6 su havzası ve etkileşimli dilsiz harita oyunu.
              </p>
            </div>

            <div
              className="rounded-xl border-2 border-slate-400/80 p-4 shadow-xs transition-colors"
              style={{ backgroundColor: siteTheme.card }}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <Waves className="h-4 w-4" />
                <span>Örnek Modül Kartı</span>
              </div>
              <h4
                data-keep-heading-color="true"
                className="mt-2 text-base font-bold transition-colors"
                style={{ color: siteTheme.heading }}
              >
                Türkiye Gölleri
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Tektonik, karstik, volkanik ve set göllerinin harita çalışması.
              </p>
            </div>
          </div>
          </div>
        </div>

        {/* Curated 1-Click Presets */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
              <span>Hazır Tema Kombinasyonları</span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Tek tıkla dengeli zemin, kart ve başlık uyumu uygulayın.
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {SITE_THEME_PRESETS.map((preset) => {
              const active =
                preset.colors.background === siteTheme.background &&
                preset.colors.card === siteTheme.card &&
                preset.colors.heading === siteTheme.heading &&
                preset.colors.navbar === siteTheme.navbar;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateSiteTheme({ ...preset.colors })}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-white ring-2 ring-sky-500/30 dark:border-sky-400 dark:bg-slate-900'
                      : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {preset.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {preset.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
                    <span
                      className="h-5 w-5 rounded border border-slate-900/20"
                      style={{ backgroundColor: preset.colors.navbar }}
                      title={`Üst Menü: ${preset.colors.navbar}`}
                    />
                    <span
                      className="h-5 w-5 rounded border border-slate-900/20"
                      style={{ backgroundColor: preset.colors.background }}
                      title={`Zemin: ${preset.colors.background}`}
                    />
                    <span
                      className="h-5 w-5 rounded border border-slate-900/20"
                      style={{ backgroundColor: preset.colors.card }}
                      title={`Kart: ${preset.colors.card}`}
                    />
                    <span
                      className="h-5 w-5 rounded border border-slate-900/20"
                      style={{ backgroundColor: preset.colors.heading }}
                      title={`Başlık: ${preset.colors.heading}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Four Individual Color Scale Editors */}
      <div className="space-y-4">
        <ColorScaleEditorRow
          slot="navbar"
          title="Üst Menü (Header) Rengi"
          description="Sayfanın en üstündeki menü çubuğu (Coğrafya Atlası, Anasayfa, Türkiye, Dünya) arka plan rengini belirler."
          value={siteTheme.navbar}
          defaultValue={DEFAULT_SITE_THEME.navbar}
          scale={NAVBAR_COLOR_SCALE}
          onChange={(hex) => handleSlotChange('navbar', hex)}
        />

        <ColorScaleEditorRow
          slot="background"
          title="Zemin Rengi"
          description="Tüm sayfaların arka plan zemin tonunu belirler."
          value={siteTheme.background}
          defaultValue={DEFAULT_SITE_THEME.background}
          scale={BACKGROUND_COLOR_SCALE}
          onChange={(hex) => handleSlotChange('background', hex)}
        />

        <ColorScaleEditorRow
          slot="card"
          title="Modül Kartı Rengi"
          description="Anasayfa, Türkiye, Dünya, harita ve konu modül kartlarının dolgu rengini belirler."
          value={siteTheme.card}
          defaultValue={DEFAULT_SITE_THEME.card}
          scale={CARD_COLOR_SCALE}
          onChange={(hex) => handleSlotChange('card', hex)}
        />

        <ColorScaleEditorRow
          slot="heading"
          title="Başlık Rengi"
          description="Site logosu, sayfa başlıkları ve modül kart başlıklarının yazı rengini belirler."
          value={siteTheme.heading}
          defaultValue={DEFAULT_SITE_THEME.heading}
          scale={HEADING_COLOR_SCALE}
          onChange={(hex) => handleSlotChange('heading', hex)}
        />
      </div>
    </section>
  );
}
