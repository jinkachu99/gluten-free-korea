import { createServer, defineConfig } from 'vite';

export default defineConfig({
  plugins: [{
    name: 'prerender-guide',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const server = await createServer({ configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
        try {
          const { renderGuide } = await server.ssrLoadModule('/src/prerender.tsx');
          return html.replace('<div id="root"></div>', () => '<div id="root">' + renderGuide() + '</div>');
        } finally {
          await server.close();
        }
      },
    },
  }],
});
