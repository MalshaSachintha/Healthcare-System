import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8", // uses @vitest/coverage-v8
      reporter: ["text", "lcov", "html"],
      reportsDirectory: "./coverage",
      all: true,
      include: [
        "controllers/**/*.js",
        "services/**/*.js",
        "middleware/**/*.js",
      ],
      exclude: [
        "node_modules/**",
        "tests/**",
        "**/healthCardService.js", // optional heavy integration
      ],
      thresholds: {
        80: true, // fail if below 80% for any metric
      },
    },
  },
});
