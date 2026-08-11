#!/usr/bin/env node
/**
 * Generates AL-ARABIYYA-TEST Arabic (MSA) reading articles: ≥50 passages per CEFR level A1–C2.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(ROOT, "scripts/generate-arabic.py");

const result = spawnSync("python3", [script, "ar"], { stdio: "inherit", cwd: ROOT });
process.exit(result.status ?? 1);
