import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloudflareAdminHandler } from './cloudflareAdminAuth';
import {
  MAX_SITE_STATE_BYTES,
  SITE_STATE_KV_KEY,
  handleCloudflareSiteStateRequest,
  sanitizeLiveSiteState,
  shouldApplyRemoteSiteState,
  type SiteStateKvNamespace,
} from './siteStateSync';

function createMemoryKv(): SiteStateKvNamespace & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    async get(key: string) {
      return map.get(key) ?? null;
    },
    async put(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('sanitizeLiveSiteState validates fields and strips dangerous image URLs', () => {
  assert.equal(sanitizeLiveSiteState(null), null);
  assert.equal(sanitizeLiveSiteState({}), null);

  const result = sanitizeLiveSiteState(
    {
      textOverrides: { 'anasayfa::span::1': 'Yeni Başlık' },
      hiddenBlocks: { 'anasayfa::p::2': 'Gizlenen blok' },
      imageOverrides: {
        'img::safe': { src: 'https://example.com/map.jpg', label: 'Güvenli' },
        'img::xss': { src: 'javascript:alert(1)', label: 'Kötü' },
        'img::svg': { src: 'data:image/svg+xml;base64,PHN2Zz4=', label: 'SVG' },
      },
      riverGeometry: {},
      atlasEdits: {},
    },
    '2026-12-12T10:00:00.000Z'
  );

  assert.ok(result);
  assert.equal(result.textOverrides['anasayfa::span::1'], 'Yeni Başlık');
  assert.equal(result.hiddenBlocks['anasayfa::p::2'], 'Gizlenen blok');
  assert.equal(
    result.imageOverrides['img::safe']?.src,
    'https://example.com/map.jpg'
  );
  assert.equal(result.imageOverrides['img::xss'], undefined);
  assert.equal(result.imageOverrides['img::svg'], undefined);
  assert.equal(result.updatedAtIso, '2026-12-12T10:00:00.000Z');
});

test('Cloudflare KV /api/site-state returns unconfigured cleanly when SITE_STATE is absent', async () => {
  const admin = createCloudflareAdminHandler();
  const res = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', { method: 'GET' }),
    { ADMIN_PIN: '1453' },
    admin.verifyRequest
  );
  assert.equal(res.status, 200);
  const data = (await res.json()) as { configured: boolean; state: unknown };
  assert.equal(data.configured, false);
  assert.equal(data.state, null);
});

test('Cloudflare KV /api/site-state blocks unauthenticated PUT and persists verified Admin updates immediately', async () => {
  const admin = createCloudflareAdminHandler();
  const kv = createMemoryKv();
  const env = { ADMIN_PIN: '2468', SITE_STATE: kv };

  // 1. Unauthenticated PUT must fail closed with 401
  const unauthRes = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ textOverrides: { 'a::b::1': 'hack' } }),
    }),
    env,
    admin.verifyRequest
  );
  assert.equal(unauthRes.status, 401);
  assert.equal(kv.map.size, 0);

  // 2. Login via Cloudflare admin handler to obtain a real Bearer token
  const loginRes = await admin(
    new Request('https://harita.men/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '2468' }),
    }),
    env
  );
  assert.equal(loginRes.status, 200);
  const { token } = (await loginRes.json()) as { token: string };
  assert.ok(token);

  // 3. Authenticated PUT succeeds and writes sanitized payload to KV
  const putRes = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        textOverrides: { 'anasayfa::span::192t9vl': 'Canlı Güncel Başlık' },
        imageOverrides: {
          'img::home:hero': {
            src: 'https://example.com/yeni-kapak.jpg',
            label: 'Kapak',
          },
          'img::bad': { src: 'javascript:evil()' },
        },
        hiddenBlocks: {},
        riverGeometry: {},
        atlasEdits: {},
      }),
    }),
    env,
    admin.verifyRequest,
    () => '2026-12-12T14:20:00.000Z'
  );
  assert.equal(putRes.status, 200);
  assert.ok(kv.map.has(SITE_STATE_KV_KEY));

  // 4. Fresh visitor GET immediately receives the published live state
  const getRes = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', { method: 'GET' }),
    env,
    admin.verifyRequest
  );
  assert.equal(getRes.status, 200);
  const getData = (await getRes.json()) as {
    configured: boolean;
    updatedAtIso: string;
    state: {
      textOverrides: Record<string, string>;
      imageOverrides: Record<string, { src: string }>;
    };
  };
  assert.equal(getData.configured, true);
  assert.equal(getData.updatedAtIso, '2026-12-12T14:20:00.000Z');
  assert.equal(
    getData.state.textOverrides['anasayfa::span::192t9vl'],
    'Canlı Güncel Başlık'
  );
  assert.equal(
    getData.state.imageOverrides['img::home:hero']?.src,
    'https://example.com/yeni-kapak.jpg'
  );
  assert.equal(getData.state.imageOverrides['img::bad'], undefined);
});

test('Cloudflare KV /api/site-state rejects oversized payloads with 413', async () => {
  const admin = createCloudflareAdminHandler();
  const kv = createMemoryKv();
  const env = { ADMIN_PIN: '2468', SITE_STATE: kv };

  const loginRes = await admin(
    new Request('https://harita.men/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '2468' }),
    }),
    env
  );
  const { token } = (await loginRes.json()) as { token: string };

  const oversized = JSON.stringify({
    textOverrides: { huge: 'x'.repeat(MAX_SITE_STATE_BYTES + 128) },
  });
  const putRes = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: oversized,
    }),
    env,
    admin.verifyRequest
  );
  assert.equal(putRes.status, 413);
});

test('shouldApplyRemoteSiteState ignores older KV snapshots and applies newer live Admin updates', () => {
  const bakedVersion = '2026-12-13T07:20:00.000Z';
  assert.equal(shouldApplyRemoteSiteState(null, bakedVersion), false);
  assert.equal(shouldApplyRemoteSiteState('invalid-date', bakedVersion), false);
  assert.equal(
    shouldApplyRemoteSiteState('2026-12-12T14:57:28.229Z', bakedVersion),
    false
  );
  assert.equal(shouldApplyRemoteSiteState(bakedVersion, bakedVersion), false);
  assert.equal(
    shouldApplyRemoteSiteState('2026-12-13T07:25:00.000Z', bakedVersion),
    true
  );
});

