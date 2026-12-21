import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end suite (T2.3b; PRD §10, 21 Dec, K9; Tech §9).
 *
 * The config builds nothing. It serves the existing static export in `out/`
 * with the pinned `serve` (the same server as `pnpm preview`), so run
 * `pnpm build` first: `pnpm build && pnpm e2e`. A missing or stale `out/`
 * stops the run with a message instead of testing the wrong HTML.
 *
 * - Port: `E2E_PORT`, default 4391 (never 3000 or 4317). An existing server
 *   on that port is not reused: if the port is taken the run fails, so the
 *   suite never tests someone else's build.
 * - Browser: Chromium only. `@playwright/test` is pinned to 1.65.1, whose
 *   headless shell (revision 1255) is the one already cached for the
 *   builders' browser checks (handoff §2).
 * - Viewports are set per test (375 × 667, 1440 × 900, 320 and others), not
 *   per project, because most specs compare widths.
 * - Vitest never collects these files (`vitest.config.mts` includes only
 *   `lib/**` and `tests/**`), and this config only collects `e2e/**.spec.ts`.
 */

const ROOT = __dirname;
const OUT = join(ROOT, "out", "index.html");
const PORT = Number(process.env.E2E_PORT ?? 4391);

/** Newest mtime of the sources and config the static export is built from. */
function newestSource(): number {
  let newest = 0;
  const visit = (path: string) => {
    if (!existsSync(path)) return;
    const stat = statSync(path);
    if (stat.isDirectory()) {
      for (const name of readdirSync(path)) visit(join(path, name));
    } else {
      newest = Math.max(newest, stat.mtimeMs);
    }
  };
  for (const dir of ["app", "components", "content", "lib", "public"]) {
    visit(join(ROOT, dir));
  }
  // Config and dependencies change the build too. postcss.config.mjs does
  // not exist today (Tailwind runs through Turbopack); it is watched in
  // case one is added.
  for (const file of [
    "next.config.ts",
    "package.json",
    "pnpm-lock.yaml",
    "postcss.config.mjs",
    "tsconfig.json",
  ]) {
    visit(join(ROOT, file));
  }
  return newest;
}

if (!existsSync(OUT)) {
  throw new Error("e2e: out/index.html is missing. Run `pnpm build` first.");
}
if (
  process.env.E2E_ALLOW_STALE !== "1" &&
  statSync(OUT).mtimeMs < newestSource()
) {
  throw new Error(
    "e2e: out/ is older than the sources. Run `pnpm build` again " +
      "(or set E2E_ALLOW_STALE=1 to test the old build on purpose).",
  );
}

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  timeout: 60_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `node_modules/.bin/serve out --listen tcp://127.0.0.1:${PORT} --no-port-switching --no-clipboard --no-request-logging`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 30_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
