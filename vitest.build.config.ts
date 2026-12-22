import { defineConfig } from 'vitest/config';

// Production-mode build checks. Slower (they run real builds), so kept out of `npm test`.
export default defineConfig({
  test: { include: ['tests/build/**/*.test.ts'], testTimeout: 180_000 },
});
