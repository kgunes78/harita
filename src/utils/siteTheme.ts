export interface SiteThemeColors {
  background: string;
  card: string;
  heading: string;
  navbar: string;
}

export type SiteThemeSlot = keyof SiteThemeColors;

export interface ThemeColorSwatch {
  hex: string;
  name: string;
}

export interface SiteThemePreset {
  id: string;
  name: string;
  description: string;
  colors: SiteThemeColors;
}

export const SITE_THEME_STORAGE_KEY = 'cografya-site-theme-v1';

export const DEFAULT_SITE_THEME: SiteThemeColors = {
  background: '#e0e2e5',
  card: '#ffffff',
  heading: '#0f172a',
  navbar: '#ffffff',
};

export const BACKGROUND_COLOR_SCALE: ThemeColorSwatch[] = [
  { hex: '#e0e2e5', name: 'Platin Gri' },
  { hex: '#c9cfd5', name: 'Açık Antrasit' },
  { hex: '#edf1f5', name: 'Buz Grisi' },
  { hex: '#f8fafc', name: 'Bulut Beyazı' },
  { hex: '#d6dadf', name: 'Gümüş Taş' },
  { hex: '#ebe7e0', name: 'Sıcak Kum' },
  { hex: '#f5f1ea', name: 'Açık Krem' },
  { hex: '#dfe7e3', name: 'Adaçayı Sisi' },
  { hex: '#dfe8f2', name: 'Gökyüzü Sisi' },
  { hex: '#e8e5f2', name: 'Lavanta Sisi' },
  { hex: '#b6bec8', name: 'Orta Antrasit' },
  { hex: '#9ea7b2', name: 'Füme Gri' },
];

export const CARD_COLOR_SCALE: ThemeColorSwatch[] = [
  { hex: '#ffffff', name: 'Saf Beyaz' },
  { hex: '#f8fafc', name: 'İnci Beyazı' },
  { hex: '#fdfbf7', name: 'Fildişi' },
  { hex: '#f7f4ee', name: 'Keten Krem' },
  { hex: '#f1f3f5', name: 'Açık Platin' },
  { hex: '#f0f7ff', name: 'Buz Mavisi' },
  { hex: '#f0faf6', name: 'Nane Beyazı' },
  { hex: '#f5f3ff', name: 'Lavanta Beyazı' },
  { hex: '#fff7f2', name: 'Şeftali Beyazı' },
  { hex: '#e8ecef', name: 'Gümüş Kart' },
  { hex: '#eceae4', name: 'Açık Taş' },
  { hex: '#e6f1fc', name: 'Pastel Gök' },
];

export const HEADING_COLOR_SCALE: ThemeColorSwatch[] = [
  { hex: '#0f172a', name: 'Gece Laciverti' },
  { hex: '#1f2937', name: 'Koyu Antrasit' },
  { hex: '#111827', name: 'Kömür Siyahı' },
  { hex: '#334155', name: 'Çelik Grisi' },
  { hex: '#0c4a6e', name: 'Derin Okyanus' },
  { hex: '#1d4ed8', name: 'Kobalt Mavisi' },
  { hex: '#115e59', name: 'Koyu Petrol' },
  { hex: '#065f46', name: 'Zümrüt Yeşili' },
  { hex: '#312e81', name: 'Koyu İndigo' },
  { hex: '#4c1d95', name: 'Kraliyet Moru' },
  { hex: '#881337', name: 'Şarap Bordosu' },
  { hex: '#78350f', name: 'Toprak Kahvesi' },
];

export const NAVBAR_COLOR_SCALE: ThemeColorSwatch[] = [
  { hex: '#ffffff', name: 'Saf Beyaz' },
  { hex: '#f8fafc', name: 'İnci Beyazı' },
  { hex: '#eef1f4', name: 'Platin Sis' },
  { hex: '#dfe3e8', name: 'Açık Antrasit' },
  { hex: '#fdfbf7', name: 'Fildişi' },
  { hex: '#f3efe7', name: 'Sıcak Kum' },
  { hex: '#edf6ff', name: 'Buz Mavisi' },
  { hex: '#edf9f4', name: 'Nane Beyazı' },
  { hex: '#f3f1ff', name: 'Lavanta Sisi' },
  { hex: '#fff6f0', name: 'Şeftali Beyazı' },
  { hex: '#d6dbe2', name: 'Gümüş Gri' },
  { hex: '#e4f0fb', name: 'Pastel Gök' },
];

export const SITE_THEME_PRESETS: SiteThemePreset[] = [
  {
    id: 'platin-klasik',
    name: 'Platin Klasik',
    description: 'Platin gri zemin, saf beyaz üst menü ve kart, gece laciverti başlık',
    colors: { background: '#e0e2e5', card: '#ffffff', heading: '#0f172a', navbar: '#ffffff' },
  },
  {
    id: 'acik-antrasit',
    name: 'Açık Antrasit',
    description: 'Açık antrasit zemin, platin sis menü, beyaz kart, koyu antrasit başlık',
    colors: { background: '#c9cfd5', card: '#ffffff', heading: '#1f2937', navbar: '#eef1f4' },
  },
  {
    id: 'atlas-krem',
    name: 'Atlas Krem',
    description: 'Sıcak kum zemin, sıcak kum menü, fildişi kart, toprak kahvesi başlık',
    colors: { background: '#ebe7e0', card: '#fdfbf7', heading: '#78350f', navbar: '#f3efe7' },
  },
  {
    id: 'okyanus-sisi',
    name: 'Okyanus Sisi',
    description: 'Gökyüzü sisi zemin, buz mavisi menü, inci kart, derin okyanus başlık',
    colors: { background: '#dfe8f2', card: '#f8fafc', heading: '#0c4a6e', navbar: '#edf6ff' },
  },
];

const SHORT_HEX_RE = /^#([0-9a-f]{3})$/i;
const FULL_HEX_RE = /^#([0-9a-f]{6})$/i;

/**
 * Strictly validates and normalizes a CSS hex color (#rgb or #rrggbb) into lowercase #rrggbb.
 * Returns null for any invalid or non-hex string so CSS custom properties can never be injected.
 */
export function normalizeHexColor(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const fullMatch = FULL_HEX_RE.exec(trimmed);
  if (fullMatch) {
    return `#${fullMatch[1].toLowerCase()}`;
  }
  const shortMatch = SHORT_HEX_RE.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].toLowerCase().split('');
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return null;
}

export function sanitizeSiteTheme(raw: unknown): SiteThemeColors {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_SITE_THEME };
  }
  const obj = raw as Record<string, unknown>;
  return {
    background: normalizeHexColor(obj.background) ?? DEFAULT_SITE_THEME.background,
    card: normalizeHexColor(obj.card) ?? DEFAULT_SITE_THEME.card,
    heading: normalizeHexColor(obj.heading) ?? DEFAULT_SITE_THEME.heading,
    navbar: normalizeHexColor(obj.navbar) ?? DEFAULT_SITE_THEME.navbar,
  };
}

export function parseSiteTheme(rawJson: string | null): SiteThemeColors {
  if (!rawJson) return { ...DEFAULT_SITE_THEME };
  try {
    return sanitizeSiteTheme(JSON.parse(rawJson));
  } catch {
    return { ...DEFAULT_SITE_THEME };
  }
}

export function serializeSiteTheme(theme: SiteThemeColors): string {
  return JSON.stringify(sanitizeSiteTheme(theme));
}

export function isDefaultSiteTheme(theme: SiteThemeColors): boolean {
  const clean = sanitizeSiteTheme(theme);
  return (
    clean.background === DEFAULT_SITE_THEME.background &&
    clean.card === DEFAULT_SITE_THEME.card &&
    clean.heading === DEFAULT_SITE_THEME.heading &&
    clean.navbar === DEFAULT_SITE_THEME.navbar
  );
}

export function countCustomizedThemeSlots(theme: SiteThemeColors): number {
  const clean = sanitizeSiteTheme(theme);
  let count = 0;
  if (clean.background !== DEFAULT_SITE_THEME.background) count += 1;
  if (clean.card !== DEFAULT_SITE_THEME.card) count += 1;
  if (clean.heading !== DEFAULT_SITE_THEME.heading) count += 1;
  if (clean.navbar !== DEFAULT_SITE_THEME.navbar) count += 1;
  return count;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  return [r, g, b];
}

function channelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb;
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

export function computeContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export interface ContrastFeedback {
  ratio: number;
  level: 'yuksek' | 'orta' | 'dusuk';
  label: string;
}

export function getContrastFeedback(
  foregroundHex: string,
  backgroundHex: string
): ContrastFeedback {
  const ratio = computeContrastRatio(foregroundHex, backgroundHex);
  if (ratio >= 7) {
    return { ratio, level: 'yuksek', label: 'Yüksek' };
  }
  if (ratio >= 4.5) {
    return { ratio, level: 'orta', label: 'İyi' };
  }
  return { ratio, level: 'dusuk', label: 'Düşük' };
}

export function findSwatchName(
  scale: ThemeColorSwatch[],
  hex: string
): string | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  const match = scale.find((item) => item.hex.toLowerCase() === normalized);
  return match ? match.name : null;
}
