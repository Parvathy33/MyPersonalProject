import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function syncEnv(mode) {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (!process.env[key] && value) {
      process.env[key] = value;
    }
  }
}

function vercelApiDevPlugin() {
  return {
    name: 'vercel-api-dev',
    configureServer(server) {
      syncEnv(server.config.mode);

      server.middlewares.use('/api', async (req, res, next) => {
        if (!process.env.DATABASE_URL) {
          syncEnv(server.config.mode);
        }
        const url = new URL(req.url || '/', 'http://localhost');
        const route = url.pathname.replace(/^\/+|\/+$/g, '');

        if (!route || route.startsWith('_') || !/^[a-zA-Z0-9-]+$/.test(route)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ message: 'Not found' }));
          return;
        }

        const handlerFile = path.resolve(process.cwd(), 'api', `${route}.js`);
        if (!fs.existsSync(handlerFile)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ message: 'Not found' }));
          return;
        }

        try {
          req.query = Object.fromEntries(url.searchParams.entries());
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            req.body = await readJsonBody(req);
          }

          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (payload) => {
            if (!res.headersSent) {
              res.setHeader('Content-Type', 'application/json');
            }
            res.end(JSON.stringify(payload));
            return res;
          };

          const mod = await server.ssrLoadModule(handlerFile);
          await mod.default(req, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), vercelApiDevPlugin()],
});
