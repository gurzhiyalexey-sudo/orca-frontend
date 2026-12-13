import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendUrl = process.env.BACKEND_URL || 'http://backend';

export default defineConfig({
  // Сайт живёт на /recipe/ — на этот адрес ведут напечатанные QR-коды
  base: '/recipe/',
  plugins: [
    react(),
    {
      name: 'redirect-to-recipe',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url ?? '/';
          // /recipe (как на QR-коде) — отдаём сайт без смены адреса
          const qr = url.match(/^\/recipe(\?.*)?$/);
          if (qr) {
            req.url = `/recipe/${qr[1] ?? ''}`;
            next();
            return;
          }
          // / → /recipe
          const root = url.match(/^\/(\?.*)?$/);
          if (root) {
            res.writeHead(302, { Location: `/recipe${root[1] ?? ''}` });
            res.end();
            return;
          }
          // Старый адрес /recipes/... → /recipe/...
          const old = url.match(/^\/recipes(?:\/([^?]*))?(\?.*)?$/);
          if (old) {
            res.writeHead(302, { Location: old[1] ? `/recipe/${old[1]}${old[2] ?? ''}` : `/recipe${old[2] ?? ''}` });
            res.end();
            return;
          }
          next();
        });
      },
    },
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: backendUrl,
        changeOrigin: true,
      },
      '/storage': {
        target: backendUrl,
        changeOrigin: true,
      },
    },
  },
});

