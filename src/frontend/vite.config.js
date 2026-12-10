import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Forge Custom UI serves the app from a sub-path, so absolute /assets
  // URLs 404 and the iframe renders blank. Relative paths fix that.
  base: './',
  server: {
    proxy: { '/api': 'http://127.0.0.1:3001' }
  },
  build: {
    outDir: 'build',
    emptyOutDir: true
  }
});
