import {
  createCloudflareAdminHandler,
  type CloudflareAdminEnv,
} from '../src/utils/cloudflareAdminAuth.ts';
import {
  handleCloudflareMediaRequest,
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
    if (url.pathname === '/api/media' || url.pathname.startsWith('/api/media/')) {
      return handleCloudflareMediaRequest(
        request,
        env,
        handleAdmin.verifyRequest
      );
    }
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }
    return assetResponse;
  },
};
