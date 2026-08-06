#!/usr/bin/env node
/**
 * Generates TOPIK Korean reading articles: ≥50 passages per level 1–6.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(ROOT, "scripts/generate-pt-it-ko.py");

const result = spawnSync("python3", [script, "ko"], { stdio: "inherit", cwd: ROOT });
process.exit(result.status ?? 1);
