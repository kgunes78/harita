import crypto from 'node:crypto';

export type AdminPinSource = 'env' | 'claimed' | 'unconfigured';

export interface AdminAuthStatus {
  configured: boolean;
  source: AdminPinSource;
  lockedOutSeconds: number;
}

export interface AdminLoginResult {
  ok: boolean;
  status: number;
  errorCode?:
    | 'invalid_format'
    | 'setup_required'
    | 'invalid_pin'
    | 'locked_out';
  message?: string;
  token?: string;
  expiresAt?: number;
  source?: AdminPinSource;
  lockedOutSeconds?: number;
  remainingAttempts?: number;
}

export interface AdminSetupResult {
  ok: boolean;
  status: number;
  errorCode?: 'invalid_format' | 'already_configured';
  message?: string;
  token?: string;
  expiresAt?: number;
  source?: AdminPinSource;
}

export interface AdminChangePinResult {
  ok: boolean;
  status: number;
  errorCode?:
    | 'unauthorized'
    | 'managed_by_env'
    | 'invalid_format'
    | 'invalid_current_pin';
  message?: string;
}

interface StoredPinHash {
  salt: string;
  derivedHex: string;
}

interface RateLimitEntry {
  failedAttempts: number;
  lockedUntilMs: number;
}

interface ActiveSession {
  id: string;
  expiresAt: number;
}

export interface AdminAuthManagerOptions {
  getEnvPin?: () => string | undefined;
  sessionSecret?: Buffer;
  sessionTtlMs?: number;
  maxFailedAttempts?: number;
  lockoutMs?: number;
  now?: () => number;
  /**
   * When true, valid HMAC-signed tokens remain verifiable across serverless
   * cold starts as long as the signing key matches and exp > now.
   */
  statelessSessions?: boolean;
  /**
   * When true and ADMIN_SESSION_SECRET is unset, derives a deterministic
   * server-only HMAC signing key from ADMIN_PIN + site scope so stateless
   * serverless invocations share the same signing key (and rotate automatically
   * whenever ADMIN_PIN changes).
   */
  deriveSecretFromEnvPin?: boolean;
  siteScope?: string;
}

const PIN_PATTERN = /^\d{4,8}$/;
const DEFAULT_SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const DEFAULT_MAX_FAILED_ATTEMPTS = 5;
const DEFAULT_LOCKOUT_MS = 60 * 1000; // 60 seconds

export function isValidAdminPin(pin: unknown): pin is string {
  return typeof pin === 'string' && PIN_PATTERN.test(pin);
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = sha256Digest(a);
  const digestB = sha256Digest(b);
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashPinWithScrypt(pin: string): StoredPinHash {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedHex = crypto.scryptSync(pin, salt, 64).toString('hex');
  return { salt, derivedHex };
}

function verifyScryptPin(pin: string, stored: StoredPinHash): boolean {
  const candidate = crypto.scryptSync(pin, stored.salt, 64);
  const expected = Buffer.from(stored.derivedHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function createAdminAuthManager(options: AdminAuthManagerOptions = {}) {
  const getEnvPin =
    options.getEnvPin ?? (() => process.env.ADMIN_PIN?.trim() || undefined);
  const explicitSecret =
    options.sessionSecret ??
    (process.env.ADMIN_SESSION_SECRET
      ? Buffer.from(process.env.ADMIN_SESSION_SECRET, 'utf8')
      : null);
  const ephemeralSecret = crypto.randomBytes(32);
  const statelessSessions = options.statelessSessions ?? false;
  const deriveSecretFromEnvPin = options.deriveSecretFromEnvPin ?? false;
  const siteScope =
    options.siteScope ??
    process.env.SITE_ID ??
    process.env.URL ??
    'cografya-atlasi-admin';
  const sessionTtlMs = options.sessionTtlMs ?? DEFAULT_SESSION_TTL_MS;
  const maxFailedAttempts =
    options.maxFailedAttempts ?? DEFAULT_MAX_FAILED_ATTEMPTS;
  const lockoutMs = options.lockoutMs ?? DEFAULT_LOCKOUT_MS;
  const now = options.now ?? (() => Date.now());

  let claimedHash: StoredPinHash | null = null;
  const rateLimits = new Map<string, RateLimitEntry>();
  const activeSessions = new Map<string, ActiveSession>();
  const revokedSessions = new Map<string, number>();

  const getSigningSecret = (): Buffer => {
    if (explicitSecret) return explicitSecret;
    if (deriveSecretFromEnvPin) {
      const envPin = getEnvPin();
      if (envPin && envPin.length > 0) {
        return crypto
          .createHmac('sha256', 'cografya-atlasi-admin-session-v1')
          .update(`${siteScope}:${envPin}`, 'utf8')
          .digest();
      }
    }
    return ephemeralSecret;
  };

  const getActiveSource = (): AdminPinSource => {
    const envPin = getEnvPin();
    if (envPin && envPin.length > 0) return 'env';
    if (claimedHash) return 'claimed';
    return 'unconfigured';
  };

  const getLockedOutSeconds = (clientKey: string): number => {
    const entry = rateLimits.get(clientKey);
    if (!entry) return 0;
    const remainingMs = entry.lockedUntilMs - now();
    if (remainingMs <= 0) {
      if (entry.lockedUntilMs > 0) {
        rateLimits.delete(clientKey);
      }
      return 0;
    }
    return Math.ceil(remainingMs / 1000);
  };

  const pruneExpiredSessions = () => {
    const currentMs = now();
    for (const [id, session] of activeSessions.entries()) {
      if (session.expiresAt <= currentMs) {
        activeSessions.delete(id);
      }
    }
    for (const [id, exp] of revokedSessions.entries()) {
      if (exp <= currentMs) {
        revokedSessions.delete(id);
      }
    }
  };

  const issueSessionToken = (): { token: string; expiresAt: number } => {
    pruneExpiredSessions();
    const id = crypto.randomBytes(24).toString('base64url');
    const expiresAt = now() + sessionTtlMs;
    const payload = Buffer.from(
      JSON.stringify({ sid: id, exp: expiresAt }),
      'utf8'
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payload)
      .digest('base64url');
    activeSessions.set(id, { id, expiresAt });
    return { token: `${payload}.${sig}`, expiresAt };
  };

  const verifySessionToken = (token: unknown): ActiveSession | null => {
    if (typeof token !== 'string' || !token.includes('.')) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    if (!payload || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payload)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    try {
      const decoded = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf8')
      ) as { sid?: unknown; exp?: unknown };
      if (
        typeof decoded.sid !== 'string' ||
        typeof decoded.exp !== 'number'
      ) {
        return null;
      }
      if (decoded.exp <= now()) {
        activeSessions.delete(decoded.sid);
        return null;
      }
      if (revokedSessions.has(decoded.sid)) {
        return null;
      }
      if (statelessSessions) {
        return { id: decoded.sid, expiresAt: decoded.exp };
      }
      const session = activeSessions.get(decoded.sid);
      if (!session) return null;
      if (session.expiresAt <= now()) {
        activeSessions.delete(decoded.sid);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  };

  const verifyPinAgainstConfigured = (pin: string): boolean => {
    const envPin = getEnvPin();
    if (envPin && envPin.length > 0) {
      return timingSafeStringEqual(pin, envPin);
    }
    if (claimedHash) {
      return verifyScryptPin(pin, claimedHash);
    }
    return false;
  };

  return {
    getStatus(clientKey = 'default'): AdminAuthStatus {
      const source = getActiveSource();
      return {
        configured: source !== 'unconfigured',
        source,
        lockedOutSeconds: getLockedOutSeconds(clientKey),
      };
    },

    setupPin(pin: unknown): AdminSetupResult {
      const source = getActiveSource();
      if (source !== 'unconfigured') {
        return {
          ok: false,
          status: 409,
          errorCode: 'already_configured',
          message: 'Yönetici PIN kodu zaten tanımlı.',
        };
      }
      if (!isValidAdminPin(pin)) {
        return {
          ok: false,
          status: 400,
          errorCode: 'invalid_format',
          message: 'PIN kodu 4 ile 8 rakam arasında olmalıdır.',
        };
      }
      claimedHash = hashPinWithScrypt(pin);
      const { token, expiresAt } = issueSessionToken();
      return {
        ok: true,
        status: 201,
        token,
        expiresAt,
        source: 'claimed',
      };
    },

    login(pin: unknown, clientKey = 'default'): AdminLoginResult {
      const source = getActiveSource();
      if (source === 'unconfigured') {
        return {
          ok: false,
          status: 403,
          errorCode: 'setup_required',
          message: 'Önce ilk yönetici PIN kodunu oluşturun.',
        };
      }

      const lockedOutSeconds = getLockedOutSeconds(clientKey);
      if (lockedOutSeconds > 0) {
        return {
          ok: false,
          status: 429,
          errorCode: 'locked_out',
          lockedOutSeconds,
          message: `Çok fazla hatalı deneme. Lütfen ${lockedOutSeconds} saniye sonra tekrar deneyin.`,
        };
      }

      if (typeof pin !== 'string' || pin.trim().length === 0) {
        return {
          ok: false,
          status: 400,
          errorCode: 'invalid_format',
          message: 'Lütfen geçerli bir PIN girin.',
        };
      }

      const matches = verifyPinAgainstConfigured(pin.trim());
      if (!matches) {
        const current = rateLimits.get(clientKey) ?? {
          failedAttempts: 0,
          lockedUntilMs: 0,
        };
        const nextFailed = current.failedAttempts + 1;
        if (nextFailed >= maxFailedAttempts) {
          rateLimits.set(clientKey, {
            failedAttempts: nextFailed,
            lockedUntilMs: now() + lockoutMs,
          });
          const sec = Math.ceil(lockoutMs / 1000);
          return {
            ok: false,
            status: 429,
            errorCode: 'locked_out',
            lockedOutSeconds: sec,
            remainingAttempts: 0,
            message: `Çok fazla hatalı deneme. ${sec} saniye kilitlendi.`,
          };
        }
        rateLimits.set(clientKey, {
          failedAttempts: nextFailed,
          lockedUntilMs: 0,
        });
        const remaining = maxFailedAttempts - nextFailed;
        return {
          ok: false,
          status: 401,
          errorCode: 'invalid_pin',
          remainingAttempts: remaining,
          message: `PIN kodu hatalı. Kalan deneme hakkı: ${remaining}`,
        };
      }

      rateLimits.delete(clientKey);
      const { token, expiresAt } = issueSessionToken();
      return {
        ok: true,
        status: 200,
        token,
        expiresAt,
        source,
      };
    },

    verifyToken(token: unknown): { authenticated: boolean; source: AdminPinSource; expiresAt?: number } {
      const session = verifySessionToken(token);
      const source = getActiveSource();
      if (!session || source === 'unconfigured') {
        return { authenticated: false, source };
      }
      return {
        authenticated: true,
        source,
        expiresAt: session.expiresAt,
      };
    },

    changePin(
      token: unknown,
      currentPin: unknown,
      newPin: unknown
    ): AdminChangePinResult {
      const session = verifySessionToken(token);
      if (!session) {
        return {
          ok: false,
          status: 401,
          errorCode: 'unauthorized',
          message: 'Oturum geçersiz veya süresi dolmuş.',
        };
      }
      if (getActiveSource() === 'env') {
        return {
          ok: false,
          status: 409,
          errorCode: 'managed_by_env',
          message:
            'PIN kodu sunucu ortam değişkeni (ADMIN_PIN) üzerinden yönetiliyor. Değiştirmek için gizli ayarları güncelleyin.',
        };
      }
      if (!isValidAdminPin(newPin)) {
        return {
          ok: false,
          status: 400,
          errorCode: 'invalid_format',
          message: 'Yeni PIN kodu 4 ile 8 rakam arasında olmalıdır.',
        };
      }
      if (
        typeof currentPin !== 'string' ||
        !claimedHash ||
        !verifyScryptPin(currentPin.trim(), claimedHash)
      ) {
        return {
          ok: false,
          status: 401,
          errorCode: 'invalid_current_pin',
          message: 'Mevcut PIN kodu doğrulanamadı.',
        };
      }

      claimedHash = hashPinWithScrypt(newPin);
      return {
        ok: true,
        status: 200,
        message: 'Yönetici PIN kodu başarıyla güncellendi.',
      };
    },

    logout(token: unknown): boolean {
      const session = verifySessionToken(token);
      if (!session) return false;
      activeSessions.delete(session.id);
      revokedSessions.set(session.id, session.expiresAt);
      return true;
    },
  };
}
