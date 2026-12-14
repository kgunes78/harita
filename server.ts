import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createAdminAuthManager } from './src/utils/adminServerAuth.ts';
import {
  base64ToBytes,
  bytesToBase64,
  computeMediaIdFromBytes,
  decodeAndVerifyImageDataUri,
  detectImageMimeFromBytes,
  externalizeSiteStateMedia,
  isValidMediaId,
  MAX_MEDIA_IMAGE_BYTES,
  MEDIA_URL_PREFIX,
  sanitizeLiveSiteState,
  type LiveSiteState,
  type StoredMediaRecord,
  type SupportedMediaMime,
} from './src/utils/siteStateSync.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const LOCAL_SITE_STATE_FILE = path.resolve(__dirname, '.local-site-state.json');
const LOCAL_MEDIA_DIR = path.resolve(__dirname, '.local-media');

const adminAuth = createAdminAuthManager();

function resolveConfinedMediaPath(id: string): string | null {
  if (!isValidMediaId(id)) return null;
  const resolved = path.resolve(LOCAL_MEDIA_DIR, `${id}.json`);
  if (!resolved.startsWith(LOCAL_MEDIA_DIR + path.sep)) return null;
  return resolved;
}

async function persistLocalMedia(
  bytes: Uint8Array,
  mime: SupportedMediaMime,
  base64: string
): Promise<{ id: string; url: string }> {
  const id = await computeMediaIdFromBytes(bytes);
  const filePath = resolveConfinedMediaPath(id);
  if (!filePath) {
    throw new Error('Invalid media identifier');
  }
  fs.mkdirSync(LOCAL_MEDIA_DIR, { recursive: true });
  const record: StoredMediaRecord = { mime, base64 };
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(record), 'utf8');
  fs.renameSync(tempPath, filePath);
  return { id, url: `${MEDIA_URL_PREFIX}${id}` };
}

function readLocalMedia(id: string): { mime: SupportedMediaMime; bytes: Uint8Array } | null {
  const filePath = resolveConfinedMediaPath(id);
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredMediaRecord>;
    if (!parsed || typeof parsed.base64 !== 'string') return null;
    const bytes = base64ToBytes(parsed.base64);
    if (!bytes) return null;
    const detectedMime = detectImageMimeFromBytes(bytes);
    if (!detectedMime) return null;
    return { mime: detectedMime, bytes };
  } catch {
    return null;
  }
}

function readLocalSiteState(): LiveSiteState | null {
  try {
    if (!fs.existsSync(LOCAL_SITE_STATE_FILE)) return null;
    const raw = fs.readFileSync(LOCAL_SITE_STATE_FILE, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    return sanitizeLiveSiteState(parsed);
  } catch {
    return null;
  }
}

function writeLocalSiteState(state: LiveSiteState): void {
  const tempPath = `${LOCAL_SITE_STATE_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(state), 'utf8');
  fs.renameSync(tempPath, LOCAL_SITE_STATE_FILE);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Scoped JSON parsers: strict 64kb cap for admin auth, 8mb cap for live site-state sync
  app.use('/api/admin', express.json({ limit: '64kb' }), (_req: Request, res: Response, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use('/api/site-state', express.json({ limit: '8mb' }), (_req: Request, res: Response, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  app.post(
    '/api/media',
    express.json({ limit: '6mb' }),
    express.raw({ type: 'image/*', limit: '4mb' }),
    async (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      const token = extractBearerToken(req);
      const verification = adminAuth.verifyToken(token);
      if (!verification.authenticated) {
        res.status(401).json({
          errorCode: 'unauthorized',
          message: 'Yönetici oturumu geçersiz veya süresi dolmuş.',
        });
        return;
      }

      let decoded: { mime: SupportedMediaMime; bytes: Uint8Array; base64: string } | null = null;
      if (Buffer.isBuffer(req.body)) {
        if (req.body.byteLength > MAX_MEDIA_IMAGE_BYTES) {
          res.status(413).json({
            errorCode: 'payload_too_large',
            message: 'Görsel boyutu sınırı (4 MB) aşıldı.',
          });
          return;
        }
        const bytes = new Uint8Array(req.body.buffer, req.body.byteOffset, req.body.byteLength);
        const mime = detectImageMimeFromBytes(bytes);
        if (mime) {
          decoded = { mime, bytes, base64: bytesToBase64(bytes) };
        }
      } else if (req.body && typeof req.body === 'object' && typeof (req.body as { dataUrl?: unknown }).dataUrl === 'string') {
        decoded = decodeAndVerifyImageDataUri((req.body as { dataUrl: string }).dataUrl);
      }

      if (!decoded) {
        res.status(400).json({
          errorCode: 'invalid_image',
          message: 'Yalnızca geçerli JPG, PNG, WebP veya GIF görseller yüklenebilir.',
        });
        return;
      }

      try {
        const saved = await persistLocalMedia(decoded.bytes, decoded.mime, decoded.base64);
        res.status(201).json({
          ok: true,
          id: saved.id,
          url: saved.url,
          mime: decoded.mime,
          byteLength: decoded.bytes.byteLength,
        });
      } catch {
        res.status(500).json({
          errorCode: 'write_failed',
          message: 'Görsel kaydedilirken sunucu hatası oluştu.',
        });
      }
    }
  );

  app.get('/api/media/:id', (req: Request, res: Response) => {
    const id = req.params.id ?? '';
    if (!isValidMediaId(id)) {
      res.status(400).json({ errorCode: 'invalid_media_id', message: 'Geçersiz görsel kimliği.' });
      return;
    }
    const media = readLocalMedia(id);
    if (!media) {
      res.status(404).json({ errorCode: 'not_found', message: 'Görsel bulunamadı.' });
      return;
    }
    res.setHeader('Content-Type', media.mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.status(200).send(Buffer.from(media.bytes));
  });

  app.get('/api/site-state', (_req: Request, res: Response) => {
    const state = readLocalSiteState();
    res.status(200).json({
      configured: true,
      state,
      updatedAtIso: state?.updatedAtIso ?? null,
    });
  });

  app.put('/api/site-state', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const verification = adminAuth.verifyToken(token);
    if (!verification.authenticated) {
      res.status(401).json({
        errorCode: 'unauthorized',
        message: 'Yönetici oturumu geçersiz veya süresi dolmuş.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const rawBody = req.body;
    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      res.status(400).json({
        errorCode: 'invalid_payload',
        message: 'Geçersiz site durumu verisi.',
      });
      return;
    }

    const sanitized = sanitizeLiveSiteState(
      { ...(rawBody as Record<string, unknown>), updatedAtIso: nowIso },
      nowIso
    );
    if (!sanitized) {
      res.status(400).json({
        errorCode: 'invalid_payload',
        message: 'Geçerli bir site durumu bulunamadı.',
      });
      return;
    }

    try {
      const compactState = await externalizeSiteStateMedia(
        sanitized,
        async (bytes, mime, base64) => {
          const saved = await persistLocalMedia(bytes, mime, base64);
          return saved.url;
        }
      );
      writeLocalSiteState(compactState);
      res.status(200).json({
        ok: true,
        configured: true,
        updatedAtIso: compactState.updatedAtIso,
        state: compactState,
      });
    } catch {
      res.status(500).json({
        errorCode: 'write_failed',
        message: 'Canlı durum kaydedilirken sunucu hatası oluştu.',
      });
    }
  });

  app.get('/api/admin/status', (req: Request, res: Response) => {
    const status = adminAuth.getStatus(getClientKey(req));
    res.json(status);
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const pin = (req.body as { pin?: unknown } | undefined)?.pin;
    const result = adminAuth.setupPin(pin);
    if (!result.ok) {
      res.status(result.status).json({
        errorCode: result.errorCode,
        message: result.message,
      });
      return;
    }
    res.status(result.status).json({
      token: result.token,
      expiresAt: result.expiresAt,
      source: result.source,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const pin = (req.body as { pin?: unknown } | undefined)?.pin;
    const result = adminAuth.login(pin, getClientKey(req));
    if (!result.ok) {
      res.status(result.status).json({
        errorCode: result.errorCode,
        message: result.message,
        lockedOutSeconds: result.lockedOutSeconds,
        remainingAttempts: result.remainingAttempts,
      });
      return;
    }
    res.status(200).json({
      token: result.token,
      expiresAt: result.expiresAt,
      source: result.source,
    });
  });

  app.get('/api/admin/verify', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const verification = adminAuth.verifyToken(token);
    if (!verification.authenticated) {
      res.status(401).json({
        authenticated: false,
        source: verification.source,
      });
      return;
    }
    res.status(200).json(verification);
  });

  app.post('/api/admin/change-pin', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const body = (req.body ?? {}) as {
      currentPin?: unknown;
      newPin?: unknown;
    };
    const result = adminAuth.changePin(token, body.currentPin, body.newPin);
    if (!result.ok) {
      res.status(result.status).json({
        errorCode: result.errorCode,
        message: result.message,
      });
      return;
    }
    res.status(200).json({ ok: true, message: result.message });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    adminAuth.logout(token);
    res.status(200).json({ ok: true });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (/[\\/]assets[\\/].+-[A-Za-z0-9_-]{6,}\.(js|css)$/.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(jpg|jpeg|png|webp|gif|svg|ico)$/i.test(filePath)) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=604800, stale-while-revalidate=2592000'
            );
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ message: 'Not found' });
        return;
      }
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
