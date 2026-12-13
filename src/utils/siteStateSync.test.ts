import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_AUTH_PIN_KV_KEY,
  ADMIN_AUTH_SECRET_KV_KEY,
  createCloudflareAdminHandler,
} from './cloudflareAdminAuth';
import {
  MAX_SITE_STATE_BYTES,
  SITE_STATE_KV_KEY,
  handleCloudflareSiteStateRequest,
  isPreviewHostname,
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

test('Cloudflare KV persists claimed Admin PIN and session secret across cold Worker isolates without ADMIN_PIN env', async () => {
  const kv = createMemoryKv();
  // Production harita.men scenario: SITE_STATE KV is bound, ADMIN_PIN env var is NOT set
  const env = { SITE_STATE: kv };

  const isolate1 = createCloudflareAdminHandler();
  const isolate2 = createCloudflareAdminHandler();
  const isolate3 = createCloudflareAdminHandler();

  // 1. Fresh status on isolate 1 is unconfigured
  const initialStatus = await isolate1(
    new Request('https://harita.men/api/admin/status', { method: 'GET' }),
    env
  );
  assert.equal(initialStatus.status, 200);
  const initialData = (await initialStatus.json()) as {
    configured: boolean;
    source: string;
  };
  assert.equal(initialData.configured, false);
  assert.equal(initialData.source, 'unconfigured');

  // 2. Claim PIN on isolate 1 -> persists PBKDF2 hash + HMAC secret in SITE_STATE KV
  const setupRes = await isolate1(
    new Request('https://harita.men/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '4826' }),
    }),
    env
  );
  assert.equal(setupRes.status, 201);
  const { token: tokenFromIsolate1 } = (await setupRes.json()) as {
    token: string;
  };
  assert.ok(tokenFromIsolate1);
  assert.ok(kv.map.has(ADMIN_AUTH_PIN_KV_KEY));
  assert.ok(kv.map.has(ADMIN_AUTH_SECRET_KV_KEY));

  // 3. Brand-new isolate 2 sees claimed status, blocks duplicate setup with 409, and verifies isolate 1 token!
  const isolate2Status = await isolate2(
    new Request('https://harita.men/api/admin/status', { method: 'GET' }),
    env
  );
  const isolate2StatusData = (await isolate2Status.json()) as {
    configured: boolean;
    source: string;
  };
  assert.equal(isolate2StatusData.configured, true);
  assert.equal(isolate2StatusData.source, 'claimed');

  const duplicateSetup = await isolate2(
    new Request('https://harita.men/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '9999' }),
    }),
    env
  );
  assert.equal(duplicateSetup.status, 409);

  // 4. PUT /api/site-state handled by isolate 2 using token issued by isolate 1 succeeds (200 OK!)
  const putRes = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenFromIsolate1}`,
      },
      body: JSON.stringify({
        textOverrides: { 'anasayfa::p::test': 'Kalıcı Canlı Düzenleme' },
        hiddenBlocks: {},
        imageOverrides: {
          'img::home:turkey-cover': {
            src: 'https://harita.men/assets/yeni-kapak.jpg',
            label: 'Kapak',
          },
        },
        riverGeometry: {},
        atlasEdits: {},
      }),
    }),
    env,
    isolate2.verifyRequest,
    () => '2026-12-13T10:30:00.000Z'
  );
  assert.equal(putRes.status, 200);

  // 5. GET /api/site-state returns the persisted edits and NEVER exposes auth KV keys
  const getRes = await handleCloudflareSiteStateRequest(
    new Request('https://harita.men/api/site-state', { method: 'GET' }),
    env,
    isolate3.verifyRequest
  );
  assert.equal(getRes.status, 200);
  const rawBody = await getRes.text();
  assert.equal(rawBody.includes(ADMIN_AUTH_PIN_KV_KEY), false);
  assert.equal(rawBody.includes(ADMIN_AUTH_SECRET_KV_KEY), false);
  assert.equal(rawBody.includes('derivedHex'), false);
  const parsed = JSON.parse(rawBody) as {
    updatedAtIso: string;
    state: { textOverrides: Record<string, string> };
  };
  assert.equal(parsed.updatedAtIso, '2026-12-13T10:30:00.000Z');
  assert.equal(
    parsed.state.textOverrides['anasayfa::p::test'],
    'Kalıcı Canlı Düzenleme'
  );

  // 6. Isolate 3 can login with the PIN claimed on isolate 1, and change-pin persists across isolates
  const loginRes = await isolate3(
    new Request('https://harita.men/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '4826' }),
    }),
    env
  );
  assert.equal(loginRes.status, 200);
  const { token: tokenFromIsolate3 } = (await loginRes.json()) as {
    token: string;
  };

  const changeRes = await isolate3(
    new Request('https://harita.men/api/admin/change-pin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenFromIsolate3}`,
      },
      body: JSON.stringify({ currentPin: '4826', newPin: '7531' }),
    }),
    env
  );
  assert.equal(changeRes.status, 200);

  // Brand-new isolate 4 accepts new PIN and rejects old PIN
  const isolate4 = createCloudflareAdminHandler();
  const oldPinRes = await isolate4(
    new Request('https://harita.men/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '4826' }),
    }),
    env
  );
  assert.equal(oldPinRes.status, 401);

  const newPinRes = await isolate4(
    new Request('https://harita.men/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '7531' }),
    }),
    env
  );
  assert.equal(newPinRes.status, 200);
});

test('isPreviewHostname distinguishes local/AI Studio preview hosts from production domain', () => {
  assert.equal(isPreviewHostname('localhost'), true);
  assert.equal(isPreviewHostname('127.0.0.1'), true);
  assert.equal(
    isPreviewHostname('ais-dev-abc123.us-west2.run.app'),
    true
  );
  assert.equal(isPreviewHostname('harita.men'), false);
  assert.equal(isPreviewHostname('www.harita.men'), false);
});


