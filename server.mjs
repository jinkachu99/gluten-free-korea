import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { createMemoryStore, handleApi } from './src/api.mjs';
import { isPage, normalizePath } from './src/routes.ts';

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const dist = fileURLToPath(new URL('./dist/', import.meta.url));

export function createLocalApiHandler({ adminEmail = process.env.ADMIN_EMAIL, adminToken = process.env.ADMIN_TOKEN || 'dev-admin-token' } = {}) {
  const store = createMemoryStore();
  const env = { ADMIN_EMAIL: adminEmail, ADMIN_TOKEN: adminToken };
  return async (req, res, next) => {
    let url;
    try {
      url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      try {
        const canHaveBody = req.method !== 'GET' && req.method !== 'HEAD';
        const request = new Request(url, {
          method: req.method, headers: req.headers,
          ...(canHaveBody && (req.headers['content-length'] > 0 || req.headers['transfer-encoding'])
            ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
        });
        const response = await handleApi(request, store, env, { local: true });
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(response.body ? Buffer.from(await response.arrayBuffer()) : undefined);
      } catch {
        if (!res.headersSent) res.writeHead(500).end();
        else res.destroy();
      }
      return;
    }
    next(url);
  };
}

export function createStaticServer(directory = dist, options) {
  const root = resolve(directory);
  const api = createLocalApiHandler(options);
  return createServer((req, res) => api(req, res, async (url) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    let path;
    try {
      path = resolve(root, '.' + decodeURIComponent(url.pathname));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (path !== root && !path.startsWith(root + sep)) {
      res.writeHead(404).end();
      return;
    }

    try {
      let status = 200;
      const page = normalizePath(url.pathname);
      if (isPage(page)) {
        const pageFile = resolve(root, '.' + page + '.html');
        path = page !== '/' && (await stat(pageFile).catch(() => null))?.isFile() ? pageFile : resolve(root, 'index.html');
      } else if (path === resolve(root, '_worker.js')) {
        res.writeHead(404).end();
        return;
      }
      let info = await stat(path).catch(() => null);
      if (!info?.isFile()) {
        status = 404;
        path = resolve(root, '404.html');
        info = await stat(path).catch(() => null);
      }
      if (!info?.isFile()) {
        res.writeHead(404).end();
        return;
      }

      if (res.destroyed) return;
      const headers = {
        'Content-Type': types[extname(path)] || 'application/octet-stream',
        'Content-Length': info.size,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': path.startsWith(resolve(root, 'assets') + sep)
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      };
      if (req.method === 'HEAD') {
        res.writeHead(status, headers).end();
        return;
      }

      const stream = createReadStream(path);
      res.once('close', () => {
        if (!res.writableEnded) stream.destroy();
      });
      stream.once('error', () => {
        if (res.destroyed) return;
        if (res.headersSent) res.destroy();
        else res.writeHead(500).end();
      });
      stream.once('open', () => {
        if (res.destroyed) return;
        res.writeHead(status, headers);
        stream.pipe(res);
      });
    } catch {
      if (!res.headersSent) res.writeHead(500).end();
      else res.destroy();
    }
  }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  createStaticServer().listen(port, '127.0.0.1', () => console.log(`Gluten-Free Korea listening on port ${port}`));
}
