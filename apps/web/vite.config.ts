/* -------------------------------------------------------------------------- */
/*                                    Vite                                    */
/* -------------------------------------------------------------------------- */

import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

export default defineConfig({
  resolve: {
    alias: {
      '@app': path.resolve(__dirname, 'src/app'),
      '@lib': path.resolve(__dirname, 'src/lib'),
      '@styles': path.resolve(__dirname, 'src/styles'),
      '@configs': path.resolve(__dirname, 'src/configs'),
      '@assets': path.resolve(__dirname, 'src/assets'),
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@features': path.resolve(__dirname, 'src/features'),
      '@i18n': path.resolve(__dirname, 'src/i18n')
    }
  },
  plugins: [tanstackRouter({ target: 'react' }), viteReact(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Bibliothèques dans des fichiers séparés : mises en cache d'un déploiement à l'autre.
        manualChunks: {
          react: ['react', 'react-dom'],
          tanstack: ['@tanstack/react-router', '@tanstack/react-query'],
          sentry: ['@sentry/react'],
          i18n: ['i18next', 'react-i18next']
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: true,
    // Même origine que l'API : le cookie de refresh (httpOnly, SameSite) fonctionne sans configuration CORS.
    proxy: {
      '/api': { target: API_URL, changeOrigin: true },
      '/socket.io': { target: API_URL, ws: true }
    }
  }
});
