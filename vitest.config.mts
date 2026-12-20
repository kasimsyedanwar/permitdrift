import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",

    globals: false,

    include: ["apps/**/*.test.ts", "packages/**/*.test.ts"],

    clearMocks: true,
    restoreMocks: true,

    testTimeout: 5000,
    hookTimeout: 10000,
  },
});
