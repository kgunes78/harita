import {
  createCloudflareAdminHandler,
  type CloudflareAdminEnv,
} from '../src/utils/cloudflareAdminAuth.ts';

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface CloudflareWorkerEnv extends CloudflareAdminEnv {
  ASSETS: AssetsFetcher;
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
    return env.ASSETS.fetch(request);
  },
};
