import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createAdminAuthManager } from './src/utils/adminServerAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const adminAuth = createAdminAuthManager();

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
  app.use(express.json({ limit: '64kb' }));

  // Prevent caching of sensitive admin auth responses
  app.use('/api/admin', (_req: Request, res: Response, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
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
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ message: 'Not found' });
        return;
      }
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
