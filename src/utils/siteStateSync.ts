import type { AtlasFeatureOverride, RiverGeometry } from '../types/geography';
import { parseCustomGeometry } from './gameEngine';
import { parseCustomAtlasEdits } from './atlasStorage';
import {
  EMPTY_RIVER_CATALOG_OVERRIDES,
  parseAtlasCatalogOverrides,
  parseCustomModules,
  parseRiverCatalogOverrides,
  type AtlasCatalogOverridesMap,
  type CustomModuleRecord,
  type RiverCatalogOverrides,
} from './mapCatalogOverrides';
import {
  parseHiddenBlocks,
  parseImageOverrides,
  parseTextOverrides,
  type HiddenBlockMap,
  type ImageOverrideMap,
  type TextOverrideMap,
} from './textOverrides';
import {
  sanitizeSiteTheme,
  type SiteThemeColors,
} from './siteTheme';
import type { CloudflareAdminEnv } from './cloudflareAdminAuth';

export interface LiveSiteState {
  version: 1;
  updatedAtIso: string;
  textOverrides: TextOverrideMap;
  hiddenBlocks: HiddenBlockMap;
  imageOverrides: ImageOverrideMap;
  riverGeometry: Record<string, RiverGeometry>;
  atlasEdits: Record<string, Record<string, AtlasFeatureOverride>>;
  riverCatalogOverrides: RiverCatalogOverrides;
  atlasCatalogOverrides: AtlasCatalogOverridesMap;
  customModules: CustomModuleRecord[];
  siteTheme?: SiteThemeColors;
}

export interface SiteStateKvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface CloudflareSiteStateEnv extends CloudflareAdminEnv {
  SITE_STATE?: SiteStateKvNamespace;
}

export interface LiveSiteStateApiResponse {
  configured: boolean;
  state: LiveSiteState | null;
  updatedAtIso: string | null;
}

export type LiveSyncDestination = 'live' | 'preview' | 'local-only';

export interface LiveSyncPublishResult {
  ok: boolean;
  destination: LiveSyncDestination;
  message: string;
  updatedAtIso?: string;
}

export type SupportedMediaMime =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'image/gif';

export interface StoredMediaRecord {
  mime: SupportedMediaMime;
  base64: string;
}

export function isPreviewHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized.endsWith('.run.app')
  );
}

export const SITE_STATE_KV_KEY = 'published_site_state_v1';
export const MEDIA_KV_PREFIX = 'media_v1::';
export const MEDIA_URL_PREFIX = '/api/media/';
export const MAX_SITE_STATE_BYTES = 8 * 1024 * 1024; // 8 MiB (Cloudflare KV supports up to 25 MiB)
export const MAX_MEDIA_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MiB per uploaded image binary
export const LIVE_SYNC_CONFIRMED_AT_STORAGE_KEY = 'cografya-live-sync-confirmed-at-v1';

const MEDIA_ID_PATTERN = /^[a-z0-9_-]{8,64}$/i;
const RASTER_DATA_URI_EXTRACT =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i;

const textEncoder = new TextEncoder();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    },
  });
}

export function isValidMediaId(id: string): boolean {
  return MEDIA_ID_PATTERN.test(id);
}

/**
 * Strictly inspects leading magic bytes of an image buffer to verify it is a
 * real raster image (JPEG, PNG, WebP, or GIF) and never SVG/HTML/script data.
 */
export function detectImageMimeFromBytes(
  bytes: Uint8Array
): SupportedMediaMime | null {
  if (bytes.byteLength < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return 'image/gif';
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    for (let j = 0; j < slice.length; j += 1) {
      binary += String.fromCharCode(slice[j]);
    }
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array | null {
  try {
    const clean = base64.replace(/\s+/g, '');
    if (!clean) return null;
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function decodeAndVerifyImageDataUri(
  dataUri: string
): { mime: SupportedMediaMime; bytes: Uint8Array; base64: string } | null {
  const match = RASTER_DATA_URI_EXTRACT.exec(dataUri.trim());
  if (!match) return null;
  const cleanBase64 = match[2].replace(/\s+/g, '');
  const bytes = base64ToBytes(cleanBase64);
  if (!bytes || bytes.byteLength === 0 || bytes.byteLength > MAX_MEDIA_IMAGE_BYTES) {
    return null;
  }
  const detectedMime = detectImageMimeFromBytes(bytes);
  if (!detectedMime) return null;
  return { mime: detectedMime, bytes, base64: cleanBase64 };
}

export async function computeMediaIdFromBytes(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const view = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 12; i += 1) {
    hex += view[i].toString(16).padStart(2, '0');
  }
  return `img_${hex}`;
}

export async function externalizeSiteStateMedia(
  state: LiveSiteState,
  persistMedia: (
    bytes: Uint8Array,
    mime: SupportedMediaMime,
    base64: string
  ) => Promise<string>
): Promise<LiveSiteState> {
  const nextImageOverrides: ImageOverrideMap = {};
  for (const [key, entry] of Object.entries(state.imageOverrides)) {
    if (entry.src.startsWith('data:')) {
      const decoded = decodeAndVerifyImageDataUri(entry.src);
      if (decoded) {
        const mediaUrl = await persistMedia(
          decoded.bytes,
          decoded.mime,
          decoded.base64
        );
        nextImageOverrides[key] = entry.label
          ? { src: mediaUrl, label: entry.label }
          : { src: mediaUrl };
        continue;
      }
    }
    nextImageOverrides[key] = entry;
  }

  const nextCustomModules: CustomModuleRecord[] = [];
  for (const record of state.customModules) {
    let coverImage = record.module.coverImage;
    if (coverImage.startsWith('data:')) {
      const decoded = decodeAndVerifyImageDataUri(coverImage);
      if (decoded) {
        coverImage = await persistMedia(
          decoded.bytes,
          decoded.mime,
          decoded.base64
        );
      }
    }

    let customImageSrc = record.mapConfig.customImageSrc;
    if (customImageSrc && customImageSrc.startsWith('data:')) {
      const decoded = decodeAndVerifyImageDataUri(customImageSrc);
      if (decoded) {
        customImageSrc = await persistMedia(
          decoded.bytes,
          decoded.mime,
          decoded.base64
        );
      }
    }

    nextCustomModules.push({
      ...record,
      module: {
        ...record.module,
        coverImage,
      },
      mapConfig: {
        ...record.mapConfig,
        ...(customImageSrc !== undefined ? { customImageSrc } : {}),
      },
    });
  }

  return {
    ...state,
    imageOverrides: nextImageOverrides,
    customModules: nextCustomModules,
  };
}

export interface RemoteStateApplyOptions {
  localConfirmedSyncIso?: string | null;
  nowMs?: number;
}

/**
 * Decides whether a remote Cloudflare KV snapshot should override the baked
 * code defaults (`PUBLISHED_DEFAULTS_VERSION`).
 *
 * Safeguards:
 * 1. Never lets a future-skewed build timestamp block real live KV saves.
 * 2. Protects a just-confirmed Admin save from being momentarily overwritten by
 *    an older Cloudflare KV edge read during the brief propagation window (<2m).
 */
export function shouldApplyRemoteSiteState(
  remoteUpdatedAtIso: string | null | undefined,
  publishedDefaultsVersion: string,
  options?: RemoteStateApplyOptions
): boolean {
  if (!remoteUpdatedAtIso) return false;
  const remoteMs = Date.parse(remoteUpdatedAtIso);
  if (Number.isNaN(remoteMs)) return false;

  const nowMs = options?.nowMs ?? Date.now();

  // Protect freshly confirmed admin saves against brief Cloudflare KV edge lag
  if (options?.localConfirmedSyncIso) {
    const confirmedMs = Date.parse(options.localConfirmedSyncIso);
    if (
      !Number.isNaN(confirmedMs) &&
      confirmedMs > remoteMs &&
      confirmedMs <= nowMs + 60_000 &&
      nowMs - confirmedMs < 120_000
    ) {
      return false;
    }
  }

  const defaultsMs = Date.parse(publishedDefaultsVersion);
  if (Number.isNaN(defaultsMs)) return true;

  // Clock-skew safeguard: if defaultsMs is in the future relative to real clock,
  // never reject a genuine live KV save.
  if (defaultsMs > nowMs + 60_000) {
    return true;
  }

  return remoteMs > defaultsMs;
}

/**
 * Decides whether a browser whose localStorage was seeded from an older build
 * (`storedDefaultsVersion !== publishedDefaultsVersion`) should adopt the newly
 * baked published defaults on startup. Never overwrites edits from a newer
 * confirmed live Admin sync (`localConfirmedSyncIso > publishedDefaultsVersion`).
 */
export function shouldAdoptPublishedDefaults(
  storedDefaultsVersion: string | null | undefined,
  publishedDefaultsVersion: string,
  localConfirmedSyncIso?: string | null
): boolean {
  if (storedDefaultsVersion === publishedDefaultsVersion) return false;
  if (localConfirmedSyncIso) {
    const confirmedMs = Date.parse(localConfirmedSyncIso);
    const defaultsMs = Date.parse(publishedDefaultsVersion);
    if (
      !Number.isNaN(confirmedMs) &&
      !Number.isNaN(defaultsMs) &&
      confirmedMs > defaultsMs
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Strictly validates and sanitizes an incoming site-state payload before
 * persisting to Cloudflare KV or serving to visitors.
 */
export function sanitizeLiveSiteState(
  raw: unknown,
  fallbackNowIso?: string
): LiveSiteState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;

  const hasRecognizedField =
    'textOverrides' in obj ||
    'hiddenBlocks' in obj ||
    'imageOverrides' in obj ||
    'riverGeometry' in obj ||
    'atlasEdits' in obj ||
    'riverCatalogOverrides' in obj ||
    'atlasCatalogOverrides' in obj ||
    'customModules' in obj ||
    'siteTheme' in obj;

  if (!hasRecognizedField) {
    return null;
  }

  const textOverrides =
    obj.textOverrides !== undefined
      ? parseTextOverrides(JSON.stringify(obj.textOverrides))
      : {};
  const hiddenBlocks =
    obj.hiddenBlocks !== undefined
      ? parseHiddenBlocks(JSON.stringify(obj.hiddenBlocks))
      : {};
  const imageOverrides =
    obj.imageOverrides !== undefined
      ? parseImageOverrides(JSON.stringify(obj.imageOverrides))
      : {};
  const riverGeometry =
    obj.riverGeometry !== undefined
      ? parseCustomGeometry(JSON.stringify(obj.riverGeometry))
      : {};
  const atlasEdits =
    obj.atlasEdits !== undefined
      ? parseCustomAtlasEdits(JSON.stringify(obj.atlasEdits))
      : {};
  const riverCatalogOverrides =
    obj.riverCatalogOverrides !== undefined
      ? parseRiverCatalogOverrides(JSON.stringify(obj.riverCatalogOverrides))
      : { ...EMPTY_RIVER_CATALOG_OVERRIDES };
  const atlasCatalogOverrides =
    obj.atlasCatalogOverrides !== undefined
      ? parseAtlasCatalogOverrides(JSON.stringify(obj.atlasCatalogOverrides))
      : {};
  const customModules =
    obj.customModules !== undefined
      ? parseCustomModules(JSON.stringify(obj.customModules))
      : [];

  const siteTheme =
    obj.siteTheme !== undefined ? sanitizeSiteTheme(obj.siteTheme) : undefined;

  const updatedAtIso =
    typeof obj.updatedAtIso === 'string' &&
    !Number.isNaN(Date.parse(obj.updatedAtIso))
      ? obj.updatedAtIso
      : fallbackNowIso ?? new Date().toISOString();

  return {
    version: 1,
    updatedAtIso,
    textOverrides,
    hiddenBlocks,
    imageOverrides,
    riverGeometry,
    atlasEdits,
    riverCatalogOverrides,
    atlasCatalogOverrides,
    customModules,
    ...(siteTheme ? { siteTheme } : {}),
  };
}

async function persistMediaToKv(
  kv: SiteStateKvNamespace,
  bytes: Uint8Array,
  mime: SupportedMediaMime,
  base64: string
): Promise<{ id: string; url: string }> {
  const id = await computeMediaIdFromBytes(bytes);
  const record: StoredMediaRecord = { mime, base64 };
  await kv.put(`${MEDIA_KV_PREFIX}${id}`, JSON.stringify(record));
  return { id, url: `${MEDIA_URL_PREFIX}${id}` };
}

export async function handleCloudflareMediaRequest(
  req: Request,
  env: CloudflareSiteStateEnv,
  verifyAdminRequest: (
    req: Request,
    env: CloudflareAdminEnv
  ) => Promise<boolean>
): Promise<Response> {
  const method = req.method.toUpperCase();
  const url = new URL(req.url);
  const pathSuffix = url.pathname.startsWith(MEDIA_URL_PREFIX)
    ? url.pathname.slice(MEDIA_URL_PREFIX.length).replace(/\/+$/, '')
    : '';

  if (method === 'GET') {
    if (!pathSuffix || !isValidMediaId(pathSuffix)) {
      return jsonResponse({ errorCode: 'invalid_media_id', message: 'Geçersiz görsel kimliği.' }, 400);
    }
    if (!env.SITE_STATE) {
      return jsonResponse({ errorCode: 'kv_not_configured', message: 'Medya deposu bağlı değil.' }, 503);
    }
    try {
      const stored = await env.SITE_STATE.get(`${MEDIA_KV_PREFIX}${pathSuffix}`);
      if (!stored) {
        return jsonResponse({ errorCode: 'not_found', message: 'Görsel bulunamadı.' }, 404);
      }
      const parsed = JSON.parse(stored) as Partial<StoredMediaRecord>;
      if (
        !parsed ||
        typeof parsed.base64 !== 'string' ||
        typeof parsed.mime !== 'string'
      ) {
        return jsonResponse({ errorCode: 'corrupt_media', message: 'Görsel kaydı okunamadı.' }, 500);
      }
      const bytes = base64ToBytes(parsed.base64);
      if (!bytes) {
        return jsonResponse({ errorCode: 'corrupt_media', message: 'Görsel verisi bozuk.' }, 500);
      }
      const detectedMime = detectImageMimeFromBytes(bytes);
      if (!detectedMime) {
        return jsonResponse({ errorCode: 'invalid_media', message: 'Geçersiz görsel formatı.' }, 415);
      }
      const bodyBuffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(bodyBuffer).set(bytes);
      return new Response(bodyBuffer, {
        status: 200,
        headers: {
          'Content-Type': detectedMime,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'",
        },
      });
    } catch {
      return jsonResponse({ errorCode: 'kv_read_failed', message: 'Görsel yüklenirken hata oluştu.' }, 500);
    }
  }

  if (method === 'POST') {
    const isAuthenticated = await verifyAdminRequest(req, env);
    if (!isAuthenticated) {
      return jsonResponse(
        {
          errorCode: 'unauthorized',
          message: 'Yönetici oturumu geçersiz veya süresi dolmuş.',
        },
        401
      );
    }
    if (!env.SITE_STATE) {
      return jsonResponse(
        {
          errorCode: 'kv_not_configured',
          message:
            'Cloudflare KV (SITE_STATE) bağlı değil. Görsellerin canlıda saklanması için SITE_STATE bağlayın.',
        },
        503
      );
    }

    const contentType = (req.headers.get('content-type') ?? '').toLowerCase();
    let decoded: { mime: SupportedMediaMime; bytes: Uint8Array; base64: string } | null = null;

    if (contentType.includes('application/json')) {
      const rawText = await req.text();
      if (textEncoder.encode(rawText).byteLength > MAX_MEDIA_IMAGE_BYTES * 2) {
        return jsonResponse(
          { errorCode: 'payload_too_large', message: 'Görsel boyutu sınırı (4 MB) aşıldı.' },
          413
        );
      }
      try {
        const body = JSON.parse(rawText) as { dataUrl?: unknown };
        if (typeof body?.dataUrl === 'string') {
          decoded = decodeAndVerifyImageDataUri(body.dataUrl);
        }
      } catch {
        return jsonResponse({ errorCode: 'invalid_json', message: 'Geçersiz JSON verisi.' }, 400);
      }
    } else {
      const buffer = await req.arrayBuffer();
      if (buffer.byteLength === 0) {
        return jsonResponse({ errorCode: 'empty_body', message: 'Görsel verisi boş.' }, 400);
      }
      if (buffer.byteLength > MAX_MEDIA_IMAGE_BYTES) {
        return jsonResponse(
          { errorCode: 'payload_too_large', message: 'Görsel boyutu sınırı (4 MB) aşıldı.' },
          413
        );
      }
      const bytes = new Uint8Array(buffer);
      const mime = detectImageMimeFromBytes(bytes);
      if (mime) {
        decoded = { mime, bytes, base64: bytesToBase64(bytes) };
      }
    }

    if (!decoded) {
      return jsonResponse(
        {
          errorCode: 'invalid_image',
          message: 'Yalnızca geçerli JPG, PNG, WebP veya GIF görseller yüklenebilir.',
        },
        400
      );
    }

    try {
      const saved = await persistMediaToKv(
        env.SITE_STATE,
        decoded.bytes,
        decoded.mime,
        decoded.base64
      );
      return jsonResponse(
        {
          ok: true,
          id: saved.id,
          url: saved.url,
          mime: decoded.mime,
          byteLength: decoded.bytes.byteLength,
        },
        201
      );
    } catch {
      return jsonResponse(
        { errorCode: 'kv_write_failed', message: 'Görsel sunucuya kaydedilirken hata oluştu.' },
        500
      );
    }
  }

  return jsonResponse({ message: 'Method not allowed' }, 405);
}

export async function handleCloudflareSiteStateRequest(
  req: Request,
  env: CloudflareSiteStateEnv,
  verifyAdminRequest: (
    req: Request,
    env: CloudflareAdminEnv
  ) => Promise<boolean>,
  nowIsoFactory: () => string = () => new Date().toISOString()
): Promise<Response> {
  const method = req.method.toUpperCase();

  if (method === 'GET') {
    if (!env.SITE_STATE) {
      return jsonResponse({
        configured: false,
        state: null,
        updatedAtIso: null,
      } satisfies LiveSiteStateApiResponse);
    }

    try {
      const storedRaw = await env.SITE_STATE.get(SITE_STATE_KV_KEY);
      if (!storedRaw) {
        return jsonResponse({
          configured: true,
          state: null,
          updatedAtIso: null,
        } satisfies LiveSiteStateApiResponse);
      }
      const parsedJson: unknown = JSON.parse(storedRaw);
      const sanitized = sanitizeLiveSiteState(parsedJson);
      return jsonResponse({
        configured: true,
        state: sanitized,
        updatedAtIso: sanitized?.updatedAtIso ?? null,
      } satisfies LiveSiteStateApiResponse);
    } catch {
      return jsonResponse(
        {
          configured: true,
          state: null,
          updatedAtIso: null,
          message: 'Canlı veritabanı okunurken geçici bir hata oluştu.',
        },
        500
      );
    }
  }

  if (method === 'PUT') {
    const isAuthenticated = await verifyAdminRequest(req, env);
    if (!isAuthenticated) {
      return jsonResponse(
        {
          errorCode: 'unauthorized',
          message: 'Yönetici oturumu geçersiz veya süresi dolmuş.',
        },
        401
      );
    }

    if (!env.SITE_STATE) {
      return jsonResponse(
        {
          errorCode: 'kv_not_configured',
          message:
            'Cloudflare KV (SITE_STATE) henüz bağlı değil. Cloudflare panelinden KV bağlayarak anlık canlı kaydı etkinleştirebilirsiniz.',
        },
        503
      );
    }

    const rawText = await req.text();
    if (textEncoder.encode(rawText).byteLength > MAX_SITE_STATE_BYTES) {
      return jsonResponse(
        {
          errorCode: 'payload_too_large',
          message: 'İçerik boyutu sınırı (8 MB) aşıldı.',
        },
        413
      );
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      return jsonResponse(
        {
          errorCode: 'invalid_json',
          message: 'Geçersiz JSON verisi.',
        },
        400
      );
    }

    const nowIso = nowIsoFactory();
    const sanitized = sanitizeLiveSiteState(
      { ...(parsedBody as Record<string, unknown>), updatedAtIso: nowIso },
      nowIso
    );
    if (!sanitized) {
      return jsonResponse(
        {
          errorCode: 'invalid_payload',
          message: 'Geçerli bir site durumu bulunamadı.',
        },
        400
      );
    }

    try {
      // Automatically externalize any inline base64 data URIs into dedicated KV media keys
      // so published_site_state_v1 stays tiny & fast regardless of image count.
      const compactState = await externalizeSiteStateMedia(
        sanitized,
        async (bytes, mime, base64) => {
          const saved = await persistMediaToKv(env.SITE_STATE!, bytes, mime, base64);
          return saved.url;
        }
      );
      await env.SITE_STATE.put(SITE_STATE_KV_KEY, JSON.stringify(compactState));
      return jsonResponse({
        ok: true,
        configured: true,
        updatedAtIso: compactState.updatedAtIso,
        state: compactState,
      });
    } catch {
      return jsonResponse(
        {
          errorCode: 'kv_write_failed',
          message: 'Cloudflare KV kaydı sırasında bir hata oluştu.',
        },
        500
      );
    }
  }

  return jsonResponse({ message: 'Method not allowed' }, 405);
}
