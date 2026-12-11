import { defineConfig } from 'tsup';

export default defineConfig((options) => ({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  // Never in watch mode: a cleaned dist/ gets its JavaScript before its types, and editors that
  // look at it in between report "@nexus/shared has no declaration file" until restarted.
  // Every build overwrites the same files, so no stale output is left behind.
  clean: !options.watch,
  sourcemap: true,
  target: 'es2022',
}));
