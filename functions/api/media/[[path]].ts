import { createCloudflareAdminHandler } from '../../../src/utils/cloudflareAdminAuth';
import {
  handleCloudflareMediaRequest,
  type CloudflareSiteStateEnv,
} from '../../../src/utils/siteStateSync';

const handleAdmin = createCloudflareAdminHandler();

interface PagesContext {
  request: Request;
  env: CloudflareSiteStateEnv;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  return handleCloudflareMediaRequest(
    context.request,
    context.env,
    handleAdmin.verifyRequest
  );
}
