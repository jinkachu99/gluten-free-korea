import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build, createServer, defineConfig } from 'vite';
import { pages, titles } from './src/routes.ts';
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
              .replace(/<title>.*?<\/title>/, () => '<title>' + titles[page].replaceAll('&', '&amp;') + ' | Gluten-Free Korea</title>')
              .replace('rel="canonical" href="https://glutenfreeinkorea.com/"', `rel="canonical" href="https://glutenfreeinkorea.com${page}"`)
              .replace('property="og:url" content="https://glutenfreeinkorea.com/"', `property="og:url" content="https://glutenfreeinkorea.com${page}"`);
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
