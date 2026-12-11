import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminAuthManager } from './adminServerAuth';
import { extractAdminAction, handleAdminRequest } from './netlifyAdminHandler';

test('extractAdminAction resolves both /api/admin/* and /.netlify/functions/admin-auth/* paths', () => {
  assert.equal(extractAdminAction('/api/admin/status'), 'status');
  assert.equal(extractAdminAction('/api/admin/login/'), 'login');
  assert.equal(
    extractAdminAction('/.netlify/functions/admin-auth/verify'),
    'verify'
  );
  assert.equal(
    extractAdminAction('/.netlify/functions/admin-auth/change-pin'),
    'change-pin'
  );
});

test('Netlify stateless handler verifies tokens across cold starts and invalidates them when ADMIN_PIN changes', async () => {
  const siteScope = 'site-netlify-test-123';
  const containerA = createAdminAuthManager({
    getEnvPin: () => '4829',
    statelessSessions: true,
    deriveSecretFromEnvPin: true,
    siteScope,
  });

  // Status check
  const statusRes = await handleAdminRequest(
    new Request('https://example.netlify.app/.netlify/functions/admin-auth/status'),
    containerA
  );
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.headers.get('cache-control'), 'no-store');
  const statusJson = (await statusRes.json()) as {
    configured: boolean;
    source: string;
  };
  assert.equal(statusJson.configured, true);
  assert.equal(statusJson.source, 'env');

  // Login on Container A
  const loginRes = await handleAdminRequest(
    new Request('https://example.netlify.app/.netlify/functions/admin-auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-nf-client-connection-ip': '203.0.113.10',
      },
      body: JSON.stringify({ pin: '4829' }),
    }),
    containerA
  );
  assert.equal(loginRes.status, 200);
  const loginJson = (await loginRes.json()) as { token?: string };
  assert.ok(loginJson.token);

  // Verify on a brand-new cold-started Container B with the same ADMIN_PIN
  const containerB = createAdminAuthManager({
    getEnvPin: () => '4829',
    statelessSessions: true,
    deriveSecretFromEnvPin: true,
    siteScope,
  });
  const verifyRes = await handleAdminRequest(
    new Request('https://example.netlify.app/.netlify/functions/admin-auth/verify', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${loginJson.token}`,
      },
    }),
    containerB
  );
  assert.equal(verifyRes.status, 200);
  const verifyJson = (await verifyRes.json()) as { authenticated: boolean };
  assert.equal(verifyJson.authenticated, true);

  // Rotating ADMIN_PIN on Container C automatically invalidates old tokens
  const containerC = createAdminAuthManager({
    getEnvPin: () => '7777',
    statelessSessions: true,
    deriveSecretFromEnvPin: true,
    siteScope,
  });
  const rotatedVerifyRes = await handleAdminRequest(
    new Request('https://example.netlify.app/.netlify/functions/admin-auth/verify', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${loginJson.token}`,
      },
    }),
    containerC
  );
  assert.equal(rotatedVerifyRes.status, 401);

  // Warm-instance logout revokes token immediately on Container B
  const logoutRes = await handleAdminRequest(
    new Request('https://example.netlify.app/.netlify/functions/admin-auth/logout', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${loginJson.token}`,
      },
    }),
    containerB
  );
  assert.equal(logoutRes.status, 200);
  const afterLogoutRes = await handleAdminRequest(
    new Request('https://example.netlify.app/.netlify/functions/admin-auth/verify', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${loginJson.token}`,
      },
    }),
    containerB
  );
  assert.equal(afterLogoutRes.status, 401);
});

test('Netlify handler rejects malformed JSON, oversized bodies, and unknown endpoints safely', async () => {
  const auth = createAdminAuthManager({
    getEnvPin: () => '4829',
    statelessSessions: true,
    deriveSecretFromEnvPin: true,
  });

  const badJsonRes = await handleAdminRequest(
    new Request('https://example.netlify.app/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    }),
    auth
  );
  assert.equal(badJsonRes.status, 400);

  const hugeRes = await handleAdminRequest(
    new Request('https://example.netlify.app/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'a'.repeat(70 * 1024) }),
    }),
    auth
  );
  assert.equal(hugeRes.status, 413);

  const unknownRes = await handleAdminRequest(
    new Request('https://example.netlify.app/api/admin/does-not-exist'),
    auth
  );
  assert.equal(unknownRes.status, 404);
});
