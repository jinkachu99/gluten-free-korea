import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, resolve, sep } from 'node:path';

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

export function createStaticServer(directory = dist) {
  const root = resolve(directory);
  return createServer(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    let path;
    try {
      path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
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
      if (path === root) path = resolve(root, 'index.html');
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
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  createStaticServer().listen(port, '0.0.0.0', () => console.log(`Gluten-Free Korea listening on port ${port}`));
}
