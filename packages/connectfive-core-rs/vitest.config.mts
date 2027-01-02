import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: import.meta.dirname,
    include: ["parity/**/*.test.ts"],
    testTimeout: 600_000,
  },
});
