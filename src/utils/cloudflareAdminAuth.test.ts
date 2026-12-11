import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCloudflareAdminHandler,
  extractCloudflareAdminAction,
} from './cloudflareAdminAuth.ts';

describe('Cloudflare Pages Admin Auth Handler (Web Crypto)', () => {
  it('does not invoke crypto.getRandomValues during top-level handler creation (Cloudflare Workers global scope rule)', () => {
    const originalGetRandomValues = crypto.getRandomValues.bind(crypto);
    let calledInGlobalScope = false;
    (crypto as unknown as { getRandomValues: typeof crypto.getRandomValues }).getRandomValues = ((arr: ArrayBufferView<ArrayBuffer>) => {
      calledInGlobalScope = true;
      return originalGetRandomValues(arr);
    }) as typeof crypto.getRandomValues;
    try {
      createCloudflareAdminHandler();
      assert.equal(calledInGlobalScope, false);
    } finally {
      (crypto as unknown as { getRandomValues: typeof crypto.getRandomValues }).getRandomValues = originalGetRandomValues;
    }
  });

  it('extracts action cleanly from /api/admin/* paths', () => {
    assert.equal(extractCloudflareAdminAction('/api/admin/status'), 'status');
    assert.equal(extractCloudflareAdminAction('/api/admin/login/'), 'login');
    assert.equal(
      extractCloudflareAdminAction('/api/admin/change-pin'),
      'change-pin'
    );
  });

  it('verifies stateless HMAC tokens across cold starts and invalidates when ADMIN_PIN rotates', async () => {
    const env = {
      ADMIN_PIN: '2468',
      CF_PAGES_URL: 'https://cografya-atlasi.pages.dev',
    };
    const isolateA = createCloudflareAdminHandler();
    const isolateB = createCloudflareAdminHandler();

    const statusRes = await isolateA(
      new Request('https://cografya-atlasi.pages.dev/api/admin/status'),
      env
    );
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.headers.get('cache-control'), 'no-store');
    assert.equal(statusRes.headers.get('access-control-allow-origin'), null);
    const statusBody = (await statusRes.json()) as {
      configured: boolean;
      source: string;
    };
    assert.equal(statusBody.configured, true);
    assert.equal(statusBody.source, 'env');

    const loginRes = await isolateA(
      new Request('https://cografya-atlasi.pages.dev/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.10',
        },
        body: JSON.stringify({ pin: '2468' }),
      }),
      env
    );
    assert.equal(loginRes.status, 200);
    const { token } = (await loginRes.json()) as { token: string };
    assert.ok(token.includes('.'));

    // Verify token on a brand-new isolate instance (cold start)
    const verifyRes = await isolateB(
      new Request('https://cografya-atlasi.pages.dev/api/admin/verify', {
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    assert.equal(verifyRes.status, 200);
    const verifyBody = (await verifyRes.json()) as { authenticated: boolean };
    assert.equal(verifyBody.authenticated, true);

    // Rotating ADMIN_PIN invalidates previously issued tokens automatically
    const rotatedRes = await isolateB(
      new Request('https://cografya-atlasi.pages.dev/api/admin/verify', {
        headers: { Authorization: `Bearer ${token}` },
      }),
      { ...env, ADMIN_PIN: '9753' }
    );
    assert.equal(rotatedRes.status, 401);
  });

  it('enforces per-IP rate limiting lockout after 5 wrong PIN attempts', async () => {
    let clock = 1_700_000_000_000;
    const handler = createCloudflareAdminHandler({
      now: () => clock,
      maxFailedAttempts: 5,
      lockoutMs: 60_000,
    });
    const env = { ADMIN_PIN: '1357' };

    for (let i = 1; i <= 4; i += 1) {
      const res = await handler(
        new Request('https://example.pages.dev/api/admin/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'CF-Connecting-IP': '203.0.113.42',
          },
          body: JSON.stringify({ pin: '0000' }),
        }),
        env
      );
      assert.equal(res.status, 401);
    }

    const fifthRes = await handler(
      new Request('https://example.pages.dev/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.42',
        },
        body: JSON.stringify({ pin: '0000' }),
      }),
      env
    );
    assert.equal(fifthRes.status, 429);

    // Even valid PIN is rejected during lockout
    const duringLockoutRes = await handler(
      new Request('https://example.pages.dev/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.42',
        },
        body: JSON.stringify({ pin: '1357' }),
      }),
      env
    );
    assert.equal(duringLockoutRes.status, 429);

    // After lockout expires, valid PIN succeeds
    clock += 61_000;
    const afterLockoutRes = await handler(
      new Request('https://example.pages.dev/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.42',
        },
        body: JSON.stringify({ pin: '1357' }),
      }),
      env
    );
    assert.equal(afterLockoutRes.status, 200);
  });

  it('rejects malformed JSON, oversized bodies, and unknown endpoints safely', async () => {
    const handler = createCloudflareAdminHandler();
    const env = { ADMIN_PIN: '4321' };

    const badJson = await handler(
      new Request('https://example.pages.dev/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{broken-json',
      }),
      env
    );
    assert.equal(badJson.status, 400);

    const oversized = await handler(
      new Request('https://example.pages.dev/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '1'.repeat(70_000) }),
      }),
      env
    );
    assert.equal(oversized.status, 413);

    const unknown = await handler(
      new Request('https://example.pages.dev/api/admin/unknown'),
      env
    );
    assert.equal(unknown.status, 404);
  });
});
