import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// A far-off zone (UTC+14), so any code in lib/ that reads local time instead of
// Europe/Dublin gives wrong answers and its tests fail (Tech §9).
process.env.TZ = "Pacific/Kiritimati";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    globals: false,
    // Explicit, so agent worktrees under .claude/ are never collected.
    include: ["lib/**/*.test.ts", "tests/**/*.test.ts"],
  },
});
