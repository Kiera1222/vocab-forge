#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, ".cache/jabiko");
const REPO = "https://github.com/nurockplayer/Jabiko.git";

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    cwd: ROOT,
    ...options,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (!existsSync(CACHE)) {
  console.log(`Cloning Jabiko into ${CACHE}…`);
  run("git", ["clone", "--depth", "1", REPO, CACHE]);
} else {
  console.log(`Updating Jabiko cache at ${CACHE}…`);
  run("git", ["-C", CACHE, "pull", "--ff-only"], { stdio: "pipe" });
}

console.log("Building challenge banks from Jabiko pools…");
run("npx", ["--yes", "tsx", "scripts/jabiko-import/generate-pools.mts"]);
