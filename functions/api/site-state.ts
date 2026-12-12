import { createCloudflareAdminHandler } from '../../src/utils/cloudflareAdminAuth';
import {
  handleCloudflareSiteStateRequest,
  type CloudflareSiteStateEnv,
} from '../../src/utils/siteStateSync';

const handleAdmin = createCloudflareAdminHandler();

interface PagesContext {
  request: Request;
  env: CloudflareSiteStateEnv;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  return handleCloudflareSiteStateRequest(
    context.request,
    context.env,
    handleAdmin.verifyRequest
  );
}
