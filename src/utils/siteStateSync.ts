import type { AtlasFeatureOverride, RiverGeometry } from '../types/geography';
import { parseCustomGeometry } from './gameEngine';
import { parseCustomAtlasEdits } from './atlasMapEngine';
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
export const MAX_SITE_STATE_BYTES = 8 * 1024 * 1024; // 8 MiB (Cloudflare KV supports up to 25 MiB)

const textEncoder = new TextEncoder();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Decides whether a remote Cloudflare KV snapshot should override the baked
 * code defaults (`PUBLISHED_DEFAULTS_VERSION`).
 * Prevents an older KV snapshot from clobbering newer GitHub deployments while
 * ensuring live Admin Panel saves made after deployment take immediate effect.
 */
export function shouldApplyRemoteSiteState(
  remoteUpdatedAtIso: string | null | undefined,
  publishedDefaultsVersion: string
): boolean {
  if (!remoteUpdatedAtIso) return false;
  const remoteMs = Date.parse(remoteUpdatedAtIso);
  if (Number.isNaN(remoteMs)) return false;
  const defaultsMs = Date.parse(publishedDefaultsVersion);
  if (Number.isNaN(defaultsMs)) return true;
  return remoteMs > defaultsMs;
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
    'customModules' in obj;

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
  };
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
      await env.SITE_STATE.put(SITE_STATE_KV_KEY, JSON.stringify(sanitized));
      return jsonResponse({
        ok: true,
        configured: true,
        updatedAtIso: sanitized.updatedAtIso,
        state: sanitized,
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
