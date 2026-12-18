import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    open: true,
    port: 3000,
  },
  test: {
    // test, expect and vi are available without imports, like in the React Component Testing session
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    // Node 25+ has its own localStorage global, which stays undefined without
    // --localstorage-file and hides jsdom's. Turn it off in the test workers.
    poolOptions: {
      forks: { execArgv: ["--no-experimental-webstorage"] },
    },
    // the starter has no tests yet
    passWithNoTests: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/setupTests.ts",
        "src/vite-env.d.ts",
        "src/index.tsx",
      ],
    },
  },
});
