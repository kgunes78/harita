import type { createAdminAuthManager } from './adminServerAuth.ts';

type AdminAuthManager = ReturnType<typeof createAdminAuthManager>;

const MAX_BODY_BYTES = 64 * 1024;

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
  const netlifyIp = req.headers.get('x-nf-client-connection-ip');
  if (netlifyIp && netlifyIp.trim().length > 0) {
    return netlifyIp.trim();
  }
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return 'unknown';
}

export function extractAdminAction(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  const apiPrefix = '/api/admin/';
  const fnPrefix = '/.netlify/functions/admin-auth/';
  if (cleaned.startsWith(apiPrefix)) {
    return cleaned.slice(apiPrefix.length);
  }
  if (cleaned.startsWith(fnPrefix)) {
    return cleaned.slice(fnPrefix.length);
  }
  const lastSlash = cleaned.lastIndexOf('/');
  return lastSlash >= 0 ? cleaned.slice(lastSlash + 1) : cleaned;
}

async function readJsonBody(
  req: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; message: string }> {
  const text = await req.text();
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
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

export async function handleAdminRequest(
  req: Request,
  adminAuth: AdminAuthManager
): Promise<Response> {
  const url = new URL(req.url);
  const action = extractAdminAction(url.pathname);
  const method = req.method.toUpperCase();

  if (action === 'status' && method === 'GET') {
    const status = adminAuth.getStatus(getClientKey(req));
    return jsonResponse(status, 200);
  }

  if (action === 'setup' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.ok) {
      return jsonResponse({ message: body.message }, body.status);
    }
    const result = adminAuth.setupPin(body.data.pin);
    if (!result.ok) {
      return jsonResponse(
        {
          errorCode: result.errorCode,
          message: result.message,
        },
        result.status
      );
    }
    return jsonResponse(
      {
        token: result.token,
        expiresAt: result.expiresAt,
        source: result.source,
      },
      result.status
    );
  }

  if (action === 'login' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.ok) {
      return jsonResponse({ message: body.message }, body.status);
    }
    const result = adminAuth.login(body.data.pin, getClientKey(req));
    if (!result.ok) {
      return jsonResponse(
        {
          errorCode: result.errorCode,
          message: result.message,
          lockedOutSeconds: result.lockedOutSeconds,
          remainingAttempts: result.remainingAttempts,
        },
        result.status
      );
    }
    return jsonResponse(
      {
        token: result.token,
        expiresAt: result.expiresAt,
        source: result.source,
      },
      200
    );
  }

  if (action === 'verify' && method === 'GET') {
    const token = extractBearerToken(req);
    const verification = adminAuth.verifyToken(token);
    if (!verification.authenticated) {
      return jsonResponse(
        {
          authenticated: false,
          source: verification.source,
        },
        401
      );
    }
    return jsonResponse(verification, 200);
  }

  if (action === 'change-pin' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.ok) {
      return jsonResponse({ message: body.message }, body.status);
    }
    const token = extractBearerToken(req);
    const result = adminAuth.changePin(
      token,
      body.data.currentPin,
      body.data.newPin
    );
    if (!result.ok) {
      return jsonResponse(
        {
          errorCode: result.errorCode,
          message: result.message,
        },
        result.status
      );
    }
    return jsonResponse({ ok: true, message: result.message }, 200);
  }

  if (action === 'logout' && method === 'POST') {
    const token = extractBearerToken(req);
    adminAuth.logout(token);
    return jsonResponse({ ok: true }, 200);
  }

  return jsonResponse({ message: 'Not found' }, 404);
}
