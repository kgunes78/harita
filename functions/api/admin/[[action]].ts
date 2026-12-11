import {
  createCloudflareAdminHandler,
  type CloudflareAdminEnv,
} from '../../../src/utils/cloudflareAdminAuth.ts';

interface CloudflarePagesContext {
  request: Request;
  env: CloudflareAdminEnv;
}

const handleAdmin = createCloudflareAdminHandler();

export async function onRequest(
  context: CloudflarePagesContext
): Promise<Response> {
  return handleAdmin(context.request, context.env);
}
