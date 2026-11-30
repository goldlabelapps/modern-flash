#!/usr/bin/env node
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const moviesDir = resolve(__dirname, '../src/player/movies');
const movieFiles = readdirSync(moviesDir).filter((file) => file.endsWith('.swf.ts'));

console.log(`[build-movies] Discovered ${movieFiles.length} compiled movie(s): ${movieFiles.join(', ')}`);

for (const file of movieFiles) {
  const movieId = file.replace('.swf.ts', '');
  const movieName = `ModernFlash${movieId.charAt(0).toUpperCase() + movieId.slice(1)}Movie`;
  console.log(`[build-movies] Compiling ${movieId} (${file}) -> dist/movies/${movieId}.swf.js...`);

  await build({
    configFile: false,
    plugins: [react()],
    publicDir: false,
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    build: {
      outDir: 'dist/movies',
      emptyOutDir: false,
      lib: {
        entry: resolve(moviesDir, file),
        name: movieName,
        formats: ['es', 'iife'],
        fileName: (format) => (format === 'es' ? `${movieId}.swf.js` : `${movieId}.swf.iife.js`),
      },
      rollupOptions: {
        output: {
          exports: 'named',
          extend: true,
        },
      },
    },
  });
}

console.log('[build-movies] All compiled movie targets built successfully.');
