import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite build and local development server configuration
export default defineConfig({
  plugins: [react()],
  // Use relative asset paths so the app works when deployed under a subpath (e.g. GitHub Pages)
  base: './',
  server: {
    // Keep the local dev server on http://localhost:3000
    port: 3000,
  },
});
