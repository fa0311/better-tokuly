#!/usr/bin/env node
// `pnpm start`: Metro for the development client. On the shared Linux development box
// ($TOKULY_DEV_HOME/run exists) Metro runs once for everybody (dev.sh metro, :58085, 1.2 GB), and
// a second one is a second 1.2 GB: use that one, or take an emulator with a Metro of the worktree's:
// `tools/agent/android.sh use --metro <port> <command…>`. Elsewhere this is `expo start --dev-client`.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const devHome = process.env.TOKULY_DEV_HOME || path.join(os.homedir(), "tokuly-dev");
if (!process.env.CI && fs.existsSync(path.join(devHome, "run"))) {
  console.error(
    "This machine runs Metro once, for everybody: :58085 (dev.sh metro, kept up by process-compose),\n" +
      "serving the main checkout. To bundle this worktree's JavaScript, take an emulator with one of its own:\n" +
      "  tools/agent/android.sh use --metro <port> <command…>",
  );
  process.exit(1);
}
const result = spawnSync("expo", ["start", "--dev-client", ...process.argv.slice(2)], {
  stdio: "inherit",
});
process.exit(result.status ?? 1);
