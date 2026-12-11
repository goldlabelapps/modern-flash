#!/usr/bin/env node
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const moviesDir = resolve(__dirname, '../src/player/movies');
const allMovieFiles = readdirSync(moviesDir)
  .filter((file) => file.endsWith('.swf.ts'))
  .sort();
const availableIds = allMovieFiles.map((file) => file.replace(/\.swf\.ts$/, ''));

const rawArgs = process.argv.slice(2).filter((arg) => arg !== '--');
const requestedTargets = [];

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];
  if (arg === '--movie' && rawArgs[i + 1]) {
    requestedTargets.push(rawArgs[i + 1]);
    i += 1;
  } else if (arg.startsWith('--movie=')) {
    requestedTargets.push(arg.slice('--movie='.length));
  } else if (!arg.startsWith('-')) {
    requestedTargets.push(arg);
  }
}

if (requestedTargets.length === 0 && process.env.MOVIE) {
  requestedTargets.push(...process.env.MOVIE.split(/[,\s]+/).filter(Boolean));
}

const normalisedTargets = requestedTargets.map((target) =>
  target.trim().toLowerCase().replace(/\.swf(\.ts)?$/, ''),
);

const shouldBuildAll =
  normalisedTargets.length === 0 || normalisedTargets.includes('all');

let selectedFiles = allMovieFiles;

if (!shouldBuildAll) {
  const unknownTargets = normalisedTargets.filter(
    (target) => !availableIds.includes(target),
  );
  if (unknownTargets.length > 0) {
    console.error(
      `[build-movies] Unknown movie target(s): ${unknownTargets.join(', ')}. Available compiled movies: ${availableIds.join(', ')}`,
    );
    process.exit(1);
  }

  selectedFiles = normalisedTargets.map((id) => `${id}.swf.ts`);
}

console.log(
  `[build-movies] Compiling ${selectedFiles.length} of ${allMovieFiles.length} movie(s): ${selectedFiles.join(', ')}`,
);

for (const file of selectedFiles) {
  const movieId = file.replace(/\.swf\.ts$/, '');
  const movieName = `ModernFlash${movieId.charAt(0).toUpperCase() + movieId.slice(1)}Movie`;
  console.log(
    `[build-movies] Compiling ${movieId} (${file}) -> dist/movies/${movieId}.swf.js...`,
  );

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
        fileName: (format) =>
          format === 'es' ? `${movieId}.swf.js` : `${movieId}.swf.iife.js`,
      },
      rollupOptions: {
        output: {
          exports: 'named',
          extend: true,
          inlineDynamicImports: true,
        },
      },
    },
  });
}

console.log('[build-movies] Movie compilation complete.');
