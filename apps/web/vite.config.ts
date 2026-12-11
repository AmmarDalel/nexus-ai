/* -------------------------------------------------------------------------- */
/*                                    Vite                                    */
/* -------------------------------------------------------------------------- */

import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { createLogger, defineConfig } from 'vite';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

// `turbo dev` starts every app at once and the API boots last: until it listens, the proxy
// cannot reach it. One clear line instead of a stack trace (the client retries on its own).
const logger = createLogger();
const logError = logger.error.bind(logger);
logger.error = (message, options) => {
  const code = (options?.error as NodeJS.ErrnoException | undefined)?.code;
  if (message.includes('proxy error') && code === 'ECONNREFUSED') {
    logger.warn(`API unreachable at ${API_URL}: is it still starting?`, {
      timestamp: true
    });
    return;
  }
  logError(message, options);
};

export default defineConfig({
  customLogger: logger,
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
        // Libraries in separate chunks: cached across deployments.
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
    proxy: {
      '/api': { target: API_URL, changeOrigin: true },
      '/socket.io': { target: API_URL, ws: true }
    }
  }
});
