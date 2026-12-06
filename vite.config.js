import { defineConfig } from 'vite';
import { resolve } from 'path';

// Relative base path keeps the built bundle drop-in ready for Electron (file://) packaging.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        lab: resolve(__dirname, 'lab.html'),
      },
      output: {
        // three.js ayrı dosyada: oyun kodu değişince tarayıcı önbelleğindeki kütüphane yeniden inmez
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
          return undefined;
        },
      },
    },
    // three.js tek başına ~510 kB (gzip ~130 kB); uyarı sınırı buna göre
    chunkSizeWarningLimit: 600,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
