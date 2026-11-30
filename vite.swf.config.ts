import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

const entryTarget = process.env.MOVIE_ENTRY
  ? resolve(__dirname, process.env.MOVIE_ENTRY)
  : resolve(__dirname, 'src/player/movies/ident.swf.ts');

const targetName = process.env.MOVIE_NAME || 'ModernFlashIdentMovie';
const baseName = process.env.MOVIE_BASENAME || 'ident';

// Standalone compiled Flash Movie (.swf.js) asset builder
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'dist/movies',
    emptyOutDir: false,
    lib: {
      entry: entryTarget,
      name: targetName,
      formats: ['es', 'iife'],
      fileName: (format) => (format === 'es' ? `${baseName}.swf.js` : `${baseName}.swf.iife.js`),
    },
    rollupOptions: {
      output: {
        exports: 'named',
        extend: true,
      },
    },
  },
});
