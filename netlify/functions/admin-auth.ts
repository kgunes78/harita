import { createAdminAuthManager } from '../../src/utils/adminServerAuth.ts';
import { handleAdminRequest } from '../../src/utils/netlifyAdminHandler.ts';

const adminAuth = createAdminAuthManager({
  statelessSessions: true,
  deriveSecretFromEnvPin: true,
});

export default async function handler(req: Request): Promise<Response> {
  return handleAdminRequest(req, adminAuth);
}
