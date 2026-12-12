export const TEXT_OVERRIDES_STORAGE_KEY = 'cografya-atlasi-custom-texts-v1';
export const HIDDEN_BLOCKS_STORAGE_KEY = 'cografya-atlasi-hidden-blocks-v1';
export const IMAGE_OVERRIDES_STORAGE_KEY = 'cografya-atlasi-custom-images-v1';

export type TextOverrideMap = Record<string, string>;
export type HiddenBlockMap = Record<string, string>;
export interface ImageOverrideEntry {
  src: string;
  label?: string;
}
export type ImageOverrideMap = Record<string, ImageOverrideEntry>;

const SAFE_RASTER_DATA_URI =
  /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const MAX_DATA_URI_LENGTH = 2_000_000;

export function isSafeImageSrc(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_DATA_URI_LENGTH) return false;
  if (trimmed.startsWith('/')) {
    // Allow app-relative paths (/assets/...), reject protocol-relative (//evil.com)
    return !trimmed.startsWith('//') && !/[\r\n]/.test(trimmed);
  }
  if (trimmed.startsWith('data:')) {
    return SAFE_RASTER_DATA_URI.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function stripLocalAssetCacheVersion(pathWithSearch: string): string {
  if (!pathWithSearch.startsWith('/assets/')) return pathWithSearch;
  return pathWithSearch.replace(/\?v=[^&#]+$/, '');
}

export function normalizeImageSourceForKey(src: string): string {
  const trimmed = src.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const u = new URL(trimmed);
      if (
        typeof window !== 'undefined' &&
        u.origin === window.location.origin
      ) {
        return stripLocalAssetCacheVersion(`${u.pathname}${u.search}`);
      }
      return u.href;
    } catch {
      return trimmed;
    }
  }
  return stripLocalAssetCacheVersion(trimmed);
}

export function buildImageOverrideKey(originalSrc: string): string {
  const normalized = normalizeImageSourceForKey(originalSrc);
  return `img::src::${hashText(normalized)}`;
}

export function normalizeTextKeySource(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function hashText(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function buildTextOverrideKey(
  scopeKey: string,
  tagName: string,
  originalText: string
): string {
  const normalized = normalizeTextKeySource(originalText);
  return `${scopeKey}::${tagName.toLowerCase()}::${hashText(normalized)}`;
}

export function buildSectionKey(
  scopeKey: string,
  tagName: string,
  signatureText: string
): string {
  const normalized = normalizeTextKeySource(signatureText).slice(0, 120);
  return `sec::${scopeKey}::${tagName.toLowerCase()}::${hashText(normalized)}`;
}

export function parseTextOverrides(raw: string | null): TextOverrideMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: TextOverrideMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof k === 'string' && k.trim().length > 0 && typeof v === 'string') {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function serializeTextOverrides(map: TextOverrideMap): string {
  return JSON.stringify(map);
}

export function parseHiddenBlocks(raw: string | null): HiddenBlockMap {
  return parseTextOverrides(raw);
}

export function serializeHiddenBlocks(map: HiddenBlockMap): string {
  return JSON.stringify(map);
}

export function parseImageOverrides(raw: string | null): ImageOverrideMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: ImageOverrideMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof k !== 'string' || k.trim().length === 0) continue;
      if (typeof v === 'string' && isSafeImageSrc(v)) {
        clean[k] = { src: v.trim() };
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        const entry = v as { src?: unknown; label?: unknown };
        if (isSafeImageSrc(entry.src)) {
          clean[k] = {
            src: entry.src.trim(),
            ...(typeof entry.label === 'string' && entry.label.trim().length > 0
              ? { label: entry.label.trim() }
              : {}),
          };
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function serializeImageOverrides(map: ImageOverrideMap): string {
  return JSON.stringify(map);
}

export function formatShortLabel(text: string, maxLen = 34): string {
  const clean = normalizeTextKeySource(text);
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function clampPopoverPosition(
  anchorRect: { left: number; bottom: number; top: number; width: number },
  popoverWidth: number,
  popoverHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  margin = 12
): { left: number; top: number } {
  const idealLeft = anchorRect.left;
  const maxLeft = Math.max(margin, viewportWidth - popoverWidth - margin);
  const left = Math.max(margin, Math.min(idealLeft, maxLeft));

  const belowTop = anchorRect.bottom + 8;
  const fitsBelow = belowTop + popoverHeight + margin <= viewportHeight;
  const aboveTop = anchorRect.top - popoverHeight - 8;

  let top = belowTop;
  if (!fitsBelow && aboveTop >= margin) {
    top = aboveTop;
  } else if (!fitsBelow) {
    top = Math.max(margin, viewportHeight - popoverHeight - margin);
  }

  return { left: Math.round(left), top: Math.round(top) };
}
