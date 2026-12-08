import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, extname } from 'path';
import { existsSync, mkdirSync, cpSync, readFileSync, statSync } from 'fs';

const CESIUM_BUILD_DIR = resolve(__dirname, 'node_modules/cesium/Build/Cesium');
const CESIUM_SUBDIRS = ['Workers', 'Assets', 'Widgets', 'ThirdParty'] as const;

const MIME_TYPES: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.glsl': 'text/plain; charset=utf-8',
};

function cesiumStaticPlugin(): Plugin {
  return {
    name: 'modern-flash-cesium-static',
    configureServer(server) {
      server.middlewares.use('/cesium', (req, res, next) => {
        const cleanUrl = (req.url || '/').split('?')[0].replace(/^\/+/, '');
        const filePath = resolve(CESIUM_BUILD_DIR, cleanUrl);
        if (!filePath.startsWith(CESIUM_BUILD_DIR) || !existsSync(filePath)) {
          next();
          return;
        }
        const stat = statSync(filePath);
        if (stat.isDirectory()) {
          next();
          return;
        }
        const ext = extname(filePath).toLowerCase();
        res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
        res.end(readFileSync(filePath));
      });
    },
    closeBundle() {
      if (!existsSync(CESIUM_BUILD_DIR)) return;
      const targetRoot = resolve(__dirname, 'dist-studio/cesium');
      mkdirSync(targetRoot, { recursive: true });
      for (const dir of CESIUM_SUBDIRS) {
        const src = resolve(CESIUM_BUILD_DIR, dir);
        const dest = resolve(targetRoot, dir);
        if (existsSync(src)) {
          cpSync(src, dest, { recursive: true });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), cesiumStaticPlugin()],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  server: {
    port: 3800,
    host: '0.0.0.0',
    proxy: {
      '/api/infodice': {
        target: process.env.VITE_API_TARGET || 'http://nextjs:3830',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist-studio',
    emptyOutDir: true,
  },
});
