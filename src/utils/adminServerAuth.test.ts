import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAdminAuthManager,
  isValidAdminPin,
} from './adminServerAuth';

test('isValidAdminPin accepts 4-8 numeric digits and rejects invalid formats', () => {
  assert.equal(isValidAdminPin('1234'), true);
  assert.equal(isValidAdminPin('258099'), true);
  assert.equal(isValidAdminPin('12345678'), true);
  assert.equal(isValidAdminPin('123'), false);
  assert.equal(isValidAdminPin('123456789'), false);
  assert.equal(isValidAdminPin('12ab'), false);
  assert.equal(isValidAdminPin(''), false);
  assert.equal(isValidAdminPin(1234), false);
});

test('first-run setup claims PIN once, locks setup route, and issues valid Bearer session', () => {
  const auth = createAdminAuthManager({ getEnvPin: () => undefined });
  assert.equal(auth.getStatus().configured, false);
  assert.equal(auth.getStatus().source, 'unconfigured');

  const badSetup = auth.setupPin('12');
  assert.equal(badSetup.ok, false);
  assert.equal(badSetup.status, 400);

  const setup = auth.setupPin('2580');
  assert.equal(setup.ok, true);
  assert.equal(setup.status, 201);
  assert.equal(setup.source, 'claimed');
  assert.ok(setup.token);

  // Second setup attempt must be locked (409)
  const secondSetup = auth.setupPin('9999');
  assert.equal(secondSetup.ok, false);
  assert.equal(secondSetup.status, 409);
  assert.equal(secondSetup.errorCode, 'already_configured');

  // Verify token and logout revocation
  assert.equal(auth.verifyToken(setup.token).authenticated, true);
  assert.equal(auth.logout(setup.token), true);
  assert.equal(auth.verifyToken(setup.token).authenticated, false);
});

test('login enforces rate limiting and lockout, then recovers after lockout window', () => {
  let fakeNow = 1_000_000;
  const auth = createAdminAuthManager({
    getEnvPin: () => undefined,
    maxFailedAttempts: 3,
    lockoutMs: 30_000,
    now: () => fakeNow,
  });

  auth.setupPin('4821');

  const fail1 = auth.login('0000', '10.0.0.1');
  assert.equal(fail1.ok, false);
  assert.equal(fail1.status, 401);
  assert.equal(fail1.remainingAttempts, 2);

  const fail2 = auth.login('1111', '10.0.0.1');
  assert.equal(fail2.ok, false);
  assert.equal(fail2.remainingAttempts, 1);

  const fail3 = auth.login('2222', '10.0.0.1');
  assert.equal(fail3.ok, false);
  assert.equal(fail3.status, 429);
  assert.equal(fail3.errorCode, 'locked_out');
  assert.equal(fail3.lockedOutSeconds, 30);

  // Even the right PIN is blocked during lockout
  const blockedRightPin = auth.login('4821', '10.0.0.1');
  assert.equal(blockedRightPin.ok, false);
  assert.equal(blockedRightPin.status, 429);

  // Advance clock past lockout
  fakeNow += 31_000;
  const okLogin = auth.login('4821', '10.0.0.1');
  assert.equal(okLogin.ok, true);
  assert.ok(okLogin.token);
});

test('env ADMIN_PIN overrides claimed hash and disables in-app PIN change', () => {
  let envPin: string | undefined = undefined;
  const auth = createAdminAuthManager({ getEnvPin: () => envPin });

  const setup = auth.setupPin('1234');
  assert.equal(setup.ok, true);

  // Change PIN works while using claimed hash
  const changed = auth.changePin(setup.token, '1234', '5678');
  assert.equal(changed.ok, true);
  assert.equal(auth.login('1234').ok, false);
  assert.equal(auth.login('5678').ok, true);

  // Once env ADMIN_PIN is configured, it overrides claimed hash
  envPin = '9090';
  assert.equal(auth.getStatus().source, 'env');
  assert.equal(auth.login('5678').ok, false);
  const envLogin = auth.login('9090');
  assert.equal(envLogin.ok, true);
  assert.equal(envLogin.source, 'env');

  const blockedChange = auth.changePin(envLogin.token, '9090', '1111');
  assert.equal(blockedChange.ok, false);
  assert.equal(blockedChange.status, 409);
  assert.equal(blockedChange.errorCode, 'managed_by_env');
});
