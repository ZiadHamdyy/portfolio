import { defineConfig } from "vitest/config";

// The shell logic in lib/ is plain TypeScript with no DOM, so the tests run in Node.
export default defineConfig({
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
});
