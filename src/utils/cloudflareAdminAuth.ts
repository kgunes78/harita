export type CloudflareAdminPinSource = 'env' | 'claimed' | 'unconfigured';

export interface CloudflareAdminKvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface CloudflareAdminEnv {
  ADMIN_PIN?: string;
  ADMIN_SESSION_SECRET?: string;
  CF_PAGES_URL?: string;
  CF_PAGES_BRANCH?: string;
  SITE_STATE?: CloudflareAdminKvNamespace;
}

interface StoredPbkdf2Hash {
  saltHex: string;
  derivedHex: string;
}

interface RateLimitEntry {
  failedAttempts: number;
  lockedUntilMs: number;
}

export interface CloudflareAdminHandlerOptions {
  now?: () => number;
  sessionTtlMs?: number;
  maxFailedAttempts?: number;
  lockoutMs?: number;
  siteScope?: string;
}

export const ADMIN_AUTH_PIN_KV_KEY = '__admin_auth_pin_v1';
export const ADMIN_AUTH_SECRET_KV_KEY = '__admin_auth_secret_v1';

const PIN_PATTERN = /^\d{4,8}$/;
const MAX_BODY_BYTES = 64 * 1024;
const DEFAULT_SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const DEFAULT_MAX_FAILED_ATTEMPTS = 5;
const DEFAULT_LOCKOUT_MS = 60 * 1000; // 60 seconds
const PBKDF2_ITERATIONS = 100_000;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  try {
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(value));
  return new Uint8Array(digest);
}

async function timingSafeStringEqual(a: string, b: string): Promise<boolean> {
  const [digestA, digestB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  return timingSafeEqualBytes(digestA, digestB);
}

async function hmacSha256Bytes(
  secretBytes: Uint8Array,
  message: string
): Promise<Uint8Array> {
  const keyBuffer = secretBytes.buffer.slice(
    secretBytes.byteOffset,
    secretBytes.byteOffset + secretBytes.byteLength
  ) as ArrayBuffer;
  const key = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, textEncoder.encode(message));
  return new Uint8Array(sig);
}

async function hashPinWithPbkdf2(pin: string): Promise<StoredPbkdf2Hash> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const baseKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations: PBKDF2_ITERATIONS,
    },
    baseKey,
    256
  );
  return {
    saltHex: bytesToHex(salt),
    derivedHex: bytesToHex(new Uint8Array(bits)),
  };
}

async function verifyPbkdf2Pin(
  pin: string,
  stored: StoredPbkdf2Hash
): Promise<boolean> {
  const salt = hexToBytes(stored.saltHex);
  const expected = hexToBytes(stored.derivedHex);
  if (!salt || !expected) return false;
  const saltBuffer = salt.buffer.slice(
    salt.byteOffset,
    salt.byteOffset + salt.byteLength
  ) as ArrayBuffer;
  const baseKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
    },
    baseKey,
    256
  );
  return timingSafeEqualBytes(new Uint8Array(bits), expected);
}

function isValidAdminPin(pin: unknown): pin is string {
  return typeof pin === 'string' && PIN_PATTERN.test(pin);
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function getClientKey(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp && cfIp.trim().length > 0) return cfIp.trim();
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return 'unknown';
}

export function extractCloudflareAdminAction(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  const apiPrefix = '/api/admin/';
  if (cleaned.startsWith(apiPrefix)) {
    return cleaned.slice(apiPrefix.length);
  }
  const lastSlash = cleaned.lastIndexOf('/');
  return lastSlash >= 0 ? cleaned.slice(lastSlash + 1) : cleaned;
}

async function readJsonBody(
  req: Request
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: number; message: string }
> {
  const text = await req.text();
  if (textEncoder.encode(text).byteLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413, message: 'İstek boyutu sınırı aşıldı.' };
  }
  if (!text.trim()) {
    return { ok: true, data: {} };
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, message: 'Geçersiz JSON gövdesi.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, message: 'Geçersiz JSON formatı.' };
  }
}

export function createCloudflareAdminHandler(
  options: CloudflareAdminHandlerOptions = {}
) {
  const now = options.now ?? (() => Date.now());
  const sessionTtlMs = options.sessionTtlMs ?? DEFAULT_SESSION_TTL_MS;
  const maxFailedAttempts =
    options.maxFailedAttempts ?? DEFAULT_MAX_FAILED_ATTEMPTS;
  const lockoutMs = options.lockoutMs ?? DEFAULT_LOCKOUT_MS;

  let ephemeralSecret: Uint8Array | null = null;
  let claimedHash: StoredPbkdf2Hash | null = null;
  const rateLimits = new Map<string, RateLimitEntry>();
  const revokedSessions = new Map<string, number>();

  const parseStoredHash = (raw: string | null): StoredPbkdf2Hash | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as {
        saltHex?: unknown;
        derivedHex?: unknown;
      };
      if (
        typeof parsed.saltHex !== 'string' ||
        typeof parsed.derivedHex !== 'string'
      ) {
        return null;
      }
      const salt = hexToBytes(parsed.saltHex);
      const derived = hexToBytes(parsed.derivedHex);
      if (!salt || salt.length !== 16 || !derived || derived.length !== 32) {
        return null;
      }
      return { saltHex: parsed.saltHex, derivedHex: parsed.derivedHex };
    } catch {
      return null;
    }
  };

  const readClaimedHash = async (
    env: CloudflareAdminEnv
  ): Promise<StoredPbkdf2Hash | null> => {
    if (env.SITE_STATE) {
      try {
        const stored = parseStoredHash(
          await env.SITE_STATE.get(ADMIN_AUTH_PIN_KV_KEY)
        );
        if (stored) {
          claimedHash = stored;
          return stored;
        }
      } catch {
        // Fall back to in-memory hash if KV read temporarily fails
      }
    }
    return claimedHash;
  };

  const writeClaimedHash = async (
    env: CloudflareAdminEnv,
    hash: StoredPbkdf2Hash
  ): Promise<void> => {
    claimedHash = hash;
    if (env.SITE_STATE) {
      await env.SITE_STATE.put(ADMIN_AUTH_PIN_KV_KEY, JSON.stringify(hash));
    }
  };

  const getEphemeralSecret = (): Uint8Array => {
    if (!ephemeralSecret) {
      const fresh = new Uint8Array(32);
      crypto.getRandomValues(fresh);
      ephemeralSecret = fresh;
    }
    return ephemeralSecret;
  };

  const getPersistentSecret = async (
    env: CloudflareAdminEnv
  ): Promise<Uint8Array> => {
    if (env.SITE_STATE) {
      try {
        const storedHex = await env.SITE_STATE.get(ADMIN_AUTH_SECRET_KV_KEY);
        if (storedHex) {
          const decoded = hexToBytes(storedHex.trim());
          if (decoded && decoded.length === 32) {
            ephemeralSecret = decoded;
            return decoded;
          }
        }
        const fresh = new Uint8Array(32);
        crypto.getRandomValues(fresh);
        await env.SITE_STATE.put(ADMIN_AUTH_SECRET_KV_KEY, bytesToHex(fresh));
        ephemeralSecret = fresh;
        return fresh;
      } catch {
        // Fall back to in-memory secret if KV temporarily fails
      }
    }
    return getEphemeralSecret();
  };

  const pruneRevoked = () => {
    const currentMs = now();
    for (const [id, exp] of revokedSessions.entries()) {
      if (exp <= currentMs) {
        revokedSessions.delete(id);
      }
    }
  };

  const getEnvPin = (env: CloudflareAdminEnv): string | undefined => {
    const raw = env.ADMIN_PIN?.trim();
    return raw && raw.length > 0 ? raw : undefined;
  };

  const getActiveSource = async (
    env: CloudflareAdminEnv
  ): Promise<CloudflareAdminPinSource> => {
    if (getEnvPin(env)) return 'env';
    if (await readClaimedHash(env)) return 'claimed';
    return 'unconfigured';
  };

  const getSigningSecret = async (
    env: CloudflareAdminEnv
  ): Promise<Uint8Array> => {
    const explicit = env.ADMIN_SESSION_SECRET?.trim();
    if (explicit && explicit.length > 0) {
      return textEncoder.encode(explicit);
    }
    const envPin = getEnvPin(env);
    if (envPin) {
      const scope =
        options.siteScope ??
        env.CF_PAGES_URL ??
        'cografya-atlasi-cloudflare-admin';
      return hmacSha256Bytes(
        textEncoder.encode('cografya-atlasi-admin-session-v1'),
        `${scope}:${envPin}`
      );
    }
    return getPersistentSecret(env);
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

  const issueSessionToken = async (
    env: CloudflareAdminEnv
  ): Promise<{ token: string; expiresAt: number }> => {
    pruneRevoked();
    const idBytes = new Uint8Array(24);
    crypto.getRandomValues(idBytes);
    const sid = base64UrlEncode(idBytes);
    const expiresAt = now() + sessionTtlMs;
    const payload = base64UrlEncode(
      textEncoder.encode(JSON.stringify({ sid, exp: expiresAt }))
    );
    const secret = await getSigningSecret(env);
    const sigBytes = await hmacSha256Bytes(secret, payload);
    const sig = base64UrlEncode(sigBytes);
    return { token: `${payload}.${sig}`, expiresAt };
  };

  const verifySessionToken = async (
    token: string | null,
    env: CloudflareAdminEnv
  ): Promise<{ sid: string; expiresAt: number } | null> => {
    if (!token || !token.includes('.')) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    if (!payload || !sig) return null;

    const secret = await getSigningSecret(env);
    const expectedSig = base64UrlEncode(await hmacSha256Bytes(secret, payload));
    const validSig = await timingSafeStringEqual(sig, expectedSig);
    if (!validSig) return null;

    const decodedBytes = base64UrlDecode(payload);
    if (!decodedBytes) return null;

    try {
      const decoded = JSON.parse(textDecoder.decode(decodedBytes)) as {
        sid?: unknown;
        exp?: unknown;
      };
      if (
        typeof decoded.sid !== 'string' ||
        typeof decoded.exp !== 'number'
      ) {
        return null;
      }
      if (decoded.exp <= now()) return null;
      if (revokedSessions.has(decoded.sid)) return null;
      return { sid: decoded.sid, expiresAt: decoded.exp };
    } catch {
      return null;
    }
  };

  async function handleCloudflareAdminRequest(
    req: Request,
    env: CloudflareAdminEnv = {}
  ): Promise<Response> {
    const url = new URL(req.url);
    const action = extractCloudflareAdminAction(url.pathname);
    const method = req.method.toUpperCase();
    const clientKey = getClientKey(req);

    if (action === 'status' && method === 'GET') {
      const source = await getActiveSource(env);
      return jsonResponse({
        configured: source !== 'unconfigured',
        source,
        lockedOutSeconds: getLockedOutSeconds(clientKey),
      });
    }

    if (action === 'setup' && method === 'POST') {
      const source = await getActiveSource(env);
      if (source !== 'unconfigured') {
        return jsonResponse(
          {
            errorCode: 'already_configured',
            message: 'Yönetici PIN kodu zaten tanımlı.',
          },
          409
        );
      }
      const body = await readJsonBody(req);
      if (!body.ok) {
        return jsonResponse({ message: body.message }, body.status);
      }
      const pin = body.data.pin;
      if (!isValidAdminPin(pin)) {
        return jsonResponse(
          {
            errorCode: 'invalid_format',
            message: 'PIN kodu 4 ile 8 rakam arasında olmalıdır.',
          },
          400
        );
      }
      const nextHash = await hashPinWithPbkdf2(pin);
      try {
        await writeClaimedHash(env, nextHash);
      } catch {
        return jsonResponse(
          {
            errorCode: 'storage_failed',
            message: 'Yönetici PIN kodu sunucuya kaydedilemedi. Lütfen tekrar deneyin.',
          },
          500
        );
      }
      const { token, expiresAt } = await issueSessionToken(env);
      return jsonResponse(
        {
          token,
          expiresAt,
          source: 'claimed',
        },
        201
      );
    }

    if (action === 'login' && method === 'POST') {
      const source = await getActiveSource(env);
      if (source === 'unconfigured') {
        return jsonResponse(
          {
            errorCode: 'setup_required',
            message: 'Önce ilk yönetici PIN kodunu oluşturun.',
          },
          403
        );
      }

      const lockedOutSeconds = getLockedOutSeconds(clientKey);
      if (lockedOutSeconds > 0) {
        return jsonResponse(
          {
            errorCode: 'locked_out',
            lockedOutSeconds,
            message: `Çok fazla hatalı deneme. Lütfen ${lockedOutSeconds} saniye sonra tekrar deneyin.`,
          },
          429
        );
      }

      const body = await readJsonBody(req);
      if (!body.ok) {
        return jsonResponse({ message: body.message }, body.status);
      }
      const pin = body.data.pin;
      if (typeof pin !== 'string' || pin.trim().length === 0) {
        return jsonResponse(
          {
            errorCode: 'invalid_format',
            message: 'Lütfen geçerli bir PIN girin.',
          },
          400
        );
      }

      const envPin = getEnvPin(env);
      const activeClaimedHash = envPin ? null : await readClaimedHash(env);
      const matches = envPin
        ? await timingSafeStringEqual(pin.trim(), envPin)
        : activeClaimedHash
          ? await verifyPbkdf2Pin(pin.trim(), activeClaimedHash)
          : false;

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
          return jsonResponse(
            {
              errorCode: 'locked_out',
              lockedOutSeconds: sec,
              remainingAttempts: 0,
              message: `Çok fazla hatalı deneme. ${sec} saniye kilitlendi.`,
            },
            429
          );
        }
        rateLimits.set(clientKey, {
          failedAttempts: nextFailed,
          lockedUntilMs: 0,
        });
        const remaining = maxFailedAttempts - nextFailed;
        return jsonResponse(
          {
            errorCode: 'invalid_pin',
            remainingAttempts: remaining,
            message: `PIN kodu hatalı. Kalan deneme hakkı: ${remaining}`,
          },
          401
        );
      }

      rateLimits.delete(clientKey);
      const { token, expiresAt } = await issueSessionToken(env);
      return jsonResponse({
        token,
        expiresAt,
        source,
      });
    }

    if (action === 'verify' && method === 'GET') {
      const source = await getActiveSource(env);
      const session = await verifySessionToken(extractBearerToken(req), env);
      if (!session || source === 'unconfigured') {
        return jsonResponse({ authenticated: false, source }, 401);
      }
      return jsonResponse({
        authenticated: true,
        source,
        expiresAt: session.expiresAt,
      });
    }

    if (action === 'change-pin' && method === 'POST') {
      const session = await verifySessionToken(extractBearerToken(req), env);
      if (!session) {
        return jsonResponse(
          {
            errorCode: 'unauthorized',
            message: 'Oturum geçersiz veya süresi dolmuş.',
          },
          401
        );
      }
      if ((await getActiveSource(env)) === 'env') {
        return jsonResponse(
          {
            errorCode: 'managed_by_env',
            message:
              'PIN kodu sunucu ortam değişkeni (ADMIN_PIN) üzerinden yönetiliyor. Değiştirmek için Cloudflare ortam değişkenlerini güncelleyin.',
          },
          409
        );
      }
      const body = await readJsonBody(req);
      if (!body.ok) {
        return jsonResponse({ message: body.message }, body.status);
      }
      const { currentPin, newPin } = body.data;
      if (!isValidAdminPin(newPin)) {
        return jsonResponse(
          {
            errorCode: 'invalid_format',
            message: 'Yeni PIN kodu 4 ile 8 rakam arasında olmalıdır.',
          },
          400
        );
      }
      const activeClaimedHash = await readClaimedHash(env);
      if (
        typeof currentPin !== 'string' ||
        !activeClaimedHash ||
        !(await verifyPbkdf2Pin(currentPin.trim(), activeClaimedHash))
      ) {
        return jsonResponse(
          {
            errorCode: 'invalid_current_pin',
            message: 'Mevcut PIN kodu doğrulanamadı.',
          },
          401
        );
      }
      const nextHash = await hashPinWithPbkdf2(newPin);
      try {
        await writeClaimedHash(env, nextHash);
      } catch {
        return jsonResponse(
          {
            errorCode: 'storage_failed',
            message: 'Yeni PIN kodu kaydedilemedi. Lütfen tekrar deneyin.',
          },
          500
        );
      }
      return jsonResponse({
        ok: true,
        message: 'Yönetici PIN kodu başarıyla güncellendi.',
      });
    }

    if (action === 'logout' && method === 'POST') {
      const session = await verifySessionToken(extractBearerToken(req), env);
      if (session) {
        revokedSessions.set(session.sid, session.expiresAt);
      }
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ message: 'Not found' }, 404);
  }

  handleCloudflareAdminRequest.verifyRequest = async (
    req: Request,
    env: CloudflareAdminEnv = {}
  ): Promise<boolean> => {
    const source = await getActiveSource(env);
    if (source === 'unconfigured') return false;
    const session = await verifySessionToken(extractBearerToken(req), env);
    return session !== null;
  };

  return handleCloudflareAdminRequest;
}
