import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  optimizeDeps: {
    exclude: ['lucide-react'],
  },

  // ── Build output ──────────────────────────────────────────────────────────
  build: {
    outDir: 'dist',       // explicit build output directory
    sourcemap: false,     // disable source maps in production for smaller output
  },

  // ── Dev server proxy ──────────────────────────────────────────────────────
  // When VITE_API_BASE_URL is not set (local dev), requests to /api/* are
  // forwarded to the Flask backend running on localhost:5000.
  // In production (Netlify / Render / Vercel) VITE_API_BASE_URL is set to
  // the deployed backend URL and this proxy is never used.
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
