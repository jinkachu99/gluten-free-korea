import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build, createServer, defineConfig } from 'vite';
import { pages } from './src/routes.ts';
import { canonicalUrl, indexablePages, renderPageHead } from './src/seo.ts';
import { createLocalApiHandler } from './server.mjs';

const documents = new Map<string, string>();

export default defineConfig({
  plugins: [{
    name: 'local-submissions',
    apply: 'serve',
    configureServer(server) {
      const handle = createLocalApiHandler();
      server.middlewares.use((req, res, next) => { void handle(req, res, () => next()); });
    },
  }, {
    name: 'prerender-guide',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const server = await createServer({ configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
        try {
          const { renderGuide } = await server.ssrLoadModule('/src/prerender.tsx');
          for (const page of pages) {
            const document = html
              .replace('<div id="root"></div>', () => `<div id="root" data-page="${page}">${renderGuide(page)}</div>`)
              .replace('<title data-seo>Gluten-Free Korea</title>', () => renderPageHead(page));
            documents.set(page, document);
          }
          return documents.get('/')!;
        } finally {
          await server.close();
        }
      },
    },
    async writeBundle(options) {
      await Promise.all(pages.filter((page) => page !== '/').map((page) =>
        writeFile(resolve(options.dir!, page.slice(1) + '.html'), documents.get(page)!)));
      const urls = indexablePages.map((page) => `  <url><loc>${canonicalUrl(page)}</loc></url>`).join('\n');
      await writeFile(resolve(options.dir!, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
      await build({
        configFile: false,
        publicDir: false,
        build: {
          lib: { entry: 'src/worker.mjs', formats: ['es'], fileName: () => '_worker.js' },
          outDir: options.dir,
          emptyOutDir: false,
          minify: true,
        },
      });
    },
  }],
});
