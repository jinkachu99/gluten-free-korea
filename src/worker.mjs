import { createD1Store, handleApi } from './api.mjs';
import { isPage, normalizePath } from './routes.ts';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return handleApi(request, env.DB ? createD1Store(env.DB) : null, env);
    }
    const path = normalizePath(url.pathname);
    if (!['GET', 'HEAD'].includes(request.method) || !isPage(path)) return env.ASSETS.fetch(request);
    const assets = await env.ASSETS.fetch(new Request(new URL(path, url), request));
    return assets.status === 404 && path !== '/' ? env.ASSETS.fetch(new Request(new URL('/', url), request)) : assets;
  },
};
