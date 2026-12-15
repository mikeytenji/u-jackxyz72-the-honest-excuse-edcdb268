import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "Sorry, I kept answering the easy emails first so I could feel productive while the real work sat open, quietly judging me.";

function resolveBotDir(): string {
  const fromEnv = process.env.MAKEFUN_BOT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }
  return dirname(fileURLToPath(import.meta.url));
}

function resolveOutputDir(botDir: string): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  const outputDir = fromEnv && fromEnv.length > 0 ? fromEnv : "output";
  return isAbsolute(outputDir) ? outputDir : join(botDir, outputDir);
}

function validateEntry(line: string): void {
  if (line.length < 1 || line.length > 280) {
    throw new Error("entry line must be between 1 and 280 characters");
  }
  if (line.trim() !== line) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  for (const ch of line) {
    const code = ch.codePointAt(0) as number;
    if (code < 32 || code === 127) {
      throw new Error("entry line must be a single line without control bytes");
    }
  }
}

function main(): void {
  validateEntry(ENTRY_LINE);
  const botDir = resolveBotDir();
  const targetDir = resolveOutputDir(botDir);
  mkdirSync(targetDir, { recursive: true });
  const newline = String.fromCharCode(10);
  writeFileSync(join(targetDir, "entry.txt"), ENTRY_LINE + newline, "utf8");
}

main();
