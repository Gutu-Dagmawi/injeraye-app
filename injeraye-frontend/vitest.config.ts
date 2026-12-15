import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Tests here are pure: boundaries, conventions and logic with a right and a wrong answer. No DOM. A component is
 * drawn to static markup with react-dom/server when a test needs to see it.
 */
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**"],
  },
  resolve: {
    // The one alias tsconfig.json declares.
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
});
