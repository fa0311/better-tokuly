import { defineConfig } from "vitest/config";

// Unit tests run without the app's build plugins (SSR, routing, compiler).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    // By itself vitest takes a worker per core, on a machine others use too: some tests then pass their deadline.
    ...(process.env.CI ? {} : { maxWorkers: "40%" }),
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "sw/**/*.test.ts", "screens/*.test.ts"],
    setupFiles: ["src/test-setup.ts"],
  },
});
