#!/usr/bin/env node
/**
 * Simple secret scanner to reduce the risk of committing API keys.
 * Intended for demo repos (not a replacement for GitHub secret scanning).
 */

const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();

const IGNORE_DIRS = new Set([
  ".git",
  "node_modules",
  ".codex",
  "dist",
  "build",
  "out"
]);

const TEXT_EXTS = new Set([
  ".html",
  ".js",
  ".ts",
  ".json",
  ".md",
  ".txt",
  ".yml",
  ".yaml",
  ".env",
  ".gitignore"
]);

const PATTERNS = [
  { name: "DeepSeek/OpenAI-like key (sk-...)", re: /\bsk-[A-Za-z0-9]{16,}\b/g },
  { name: "Bearer sk-...", re: /\bBearer\s+sk-[A-Za-z0-9]{8,}\b/g },
  { name: "DEEPSEEK_API_KEY assignment", re: /\bDEEPSEEK_API_KEY\s*=\s*["']?sk-[^"'\s]+/g }
];

function isProbablyTextFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return TEXT_EXTS.has(ext);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walk(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function lineNumberAt(text, index) {
  // 1-based line number
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function main() {
  const files = walk(ROOT);
  const findings = [];

  for (const filePath of files) {
    const rel = path.relative(ROOT, filePath);
    if (!isProbablyTextFile(filePath)) continue;

    let text = "";
    try {
      text = fs.readFileSync(filePath, "utf8");
    } catch {
      continue;
    }

    for (const p of PATTERNS) {
      let m;
      while ((m = p.re.exec(text))) {
        const idx = m.index;
        const line = lineNumberAt(text, idx);
        findings.push({ file: rel, line, pattern: p.name, match: m[0] });
      }
      p.re.lastIndex = 0;
    }
  }

  if (!findings.length) {
    console.log("✅ secret-scan: no obvious API keys found");
    process.exit(0);
  }

  console.error("❌ secret-scan: potential secrets detected:");
  for (const f of findings.slice(0, 50)) {
    const snippet = f.match.length > 60 ? f.match.slice(0, 60) + "…" : f.match;
    console.error(`- ${f.file}:${f.line} [${f.pattern}] ${snippet}`);
  }
  if (findings.length > 50) console.error(`...and ${findings.length - 50} more`);
  process.exit(2);
}

main();

