import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendUrl = process.env.BACKEND_URL || 'http://backend';

export default defineConfig({
  base: '/recipes/',
  plugins: [
    react(),
    {
      name: 'redirect-root-to-recipes',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/' || req.url === '') {
            res.writeHead(302, { Location: '/recipes/' });
            res.end();
            return;
          }
          // Printed QR codes point to /recipe
          const qr = req.url?.match(/^\/recipe(?:\/([^?]*))?(\?.*)?$/);
          if (qr) {
            res.writeHead(302, { Location: `/recipes/${qr[1] ?? ''}${qr[2] ?? ''}` });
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

