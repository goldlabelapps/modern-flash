import { defineConfig } from 'vite';
import { resolve } from 'path';

// Standalone Flash Player runtime engine (<flash-player> Web Component)
export default defineConfig({
  publicDir: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/player/index.ts'),
      name: 'FlashPlayer',
      formats: ['es', 'iife'],
      fileName: (format) => (format === 'es' ? 'flash-player.js' : 'flash-player.min.js'),
    },
    rollupOptions: {
      output: {
        exports: 'named',
        extend: true,
      },
    },
  },
});
