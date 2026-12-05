import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const LINE =
  "For six years you've measured my water with one finger, like a scientist. Tonight I speak: your finger has been lying.";

type Target =
  | { mode: "dir"; dir: string }
  | { mode: "file"; file: string };

function targetFromEnv(): Target | null {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (outDir) {
    return { mode: "dir", dir: resolve(outDir) };
  }
  const outPath = process.env.OUTPUT_PATH;
  if (outPath) {
    return { mode: "file", file: resolve(outPath) };
  }
  return null;
}

function targetFromArg(): Target | null {
  const arg = process.argv[2];
  if (!arg) {
    return null;
  }
  const resolved = resolve(arg);
  const isExistingDir =
    existsSync(resolved) && statSync(resolved).isDirectory();
  return isExistingDir
    ? { mode: "dir", dir: resolved }
    : { mode: "file", file: resolved };
}

function pickTarget(): Target {
  return (
    targetFromEnv() ??
    targetFromArg() ?? { mode: "file", file: resolve("/output/entry.txt") }
  );
}

const picked = pickTarget();
const dest =
  picked.mode === "dir" ? join(picked.dir, "entry.txt") : picked.file;

mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, LINE + "\n", "utf8");
