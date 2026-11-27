import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Images, audio and PDFs are shared with the Angular app, so the React build serves the
// repository's public/ folder instead of keeping a second copy of the assets.
export default defineConfig({
  plugins: [react()],
  publicDir: '../public',
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200
  }
});
