import { ngNative } from '@ng-native/testing/vitest';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tsconfigPaths(), ngNative()],
});
