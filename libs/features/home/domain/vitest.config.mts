import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['tools/vitest/angular-testbed.setup.ts'],
    include: ['libs/features/home/domain/src/**/*.spec.ts'],
  },
});
