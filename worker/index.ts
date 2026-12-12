import {
  createCloudflareAdminHandler,
  type CloudflareAdminEnv,
} from '../src/utils/cloudflareAdminAuth.ts';
import {
  handleCloudflareSiteStateRequest,
  type SiteStateKvNamespace,
} from '../src/utils/siteStateSync.ts';

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface CloudflareWorkerEnv extends CloudflareAdminEnv {
  ASSETS: AssetsFetcher;
  SITE_STATE?: SiteStateKvNamespace;
}

const handleAdmin = createCloudflareAdminHandler();

export default {
  async fetch(
    request: Request,
    env: CloudflareWorkerEnv
  ): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/admin/')) {
      return handleAdmin(request, env);
    }
    if (url.pathname === '/api/site-state') {
      return handleCloudflareSiteStateRequest(
        request,
        env,
        handleAdmin.verifyRequest
      );
    }
    return env.ASSETS.fetch(request);
  },
};
