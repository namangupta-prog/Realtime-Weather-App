import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { proxyGeoapifyRequest } from './api/_geoapify.js';

function geoapifyDevProxyPlugin(mode) {
  return {
    name: 'geoapify-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/geocode', async (req, res, next) => {
        if (req.method && req.method !== 'GET') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const parsedUrl = new URL(req.url || '/', 'http://localhost');
        const endpoint = parsedUrl.pathname.replace(/^\/+/, '').split('/')[0] || '';
        if (!endpoint) {
          next();
          return;
        }

        // Load only server-side GEOAPIFY_API_KEY from env / .env on each request; never expose to VITE_ client bundle
        const env = loadEnv(mode, process.cwd(), '');
        const apiKey = process.env.GEOAPIFY_API_KEY || env.GEOAPIFY_API_KEY || '';

        const result = await proxyGeoapifyRequest({
          endpoint,
          searchParams: parsedUrl.searchParams,
          apiKey,
        });

        res.statusCode = result.status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', result.status === 200 ? 'public, max-age=300' : 'no-store');
        res.end(JSON.stringify(result.body));
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), geoapifyDevProxyPlugin(mode)],
}));
