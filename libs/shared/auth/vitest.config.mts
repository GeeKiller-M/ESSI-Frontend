import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@essi/env': resolve(import.meta.dirname, '../env/src/index.ts'),
      '@essi/http': resolve(import.meta.dirname, '../http/src/index.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['tools/vitest/angular-testbed.setup.ts'],
    include: ['libs/shared/auth/src/**/*.spec.ts'],
  },
});
