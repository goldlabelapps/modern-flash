import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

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
      entry: resolve(__dirname, 'src/player/movies/ident.swf.ts'),
      name: 'ModernFlashIdentMovie',
      formats: ['es', 'iife'],
      fileName: (format) => (format === 'es' ? 'ident.swf.js' : 'ident.swf.iife.js'),
    },
    rollupOptions: {
      output: {
        exports: 'named',
        extend: true,
      },
    },
  },
});
