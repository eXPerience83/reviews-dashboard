#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SENSITIVE_PATTERNS = [
  /ChIJ[A-Za-z0-9_-]{10,}/i,
  /["']?cid["']?\s*:\s*["']?\d{17,}["']?/i,
];

const FORBIDDEN_DIR_PREFIXES = [
  "input/",
  "output/",
  "exports/",
  "data/",
  "private_config/",
  "local_config/",
];

const FORBIDDEN_EXTENSIONS = [".sqlite", ".sqlite3", ".db"];
const FORBIDDEN_BINARY_EXTENSIONS = [
  ".zip",
  ".7z",
  ".rar",
  ".tar",
  ".gz",
  ".bz2",
  ".xz",
  ".jar",
  ".whl",
  ".apk",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".odt",
  ".ods",
  ".odp",
  ".gif",
  ".bmp",
  ".tif",
  ".tiff",
  ".ico",
  ".heic",
  ".avif",
  ".mp4",
  ".mov",
  ".webm",
  ".mp3",
  ".wav",
  ".ogg",
  ".exe",
  ".dll",
  ".bin",
];

const FORBIDDEN_BINARY_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

// Approved fictional demo documentation screenshots (exact paths only).
// Keep matching exact .gitignore exceptions in sync.
export const APPROVED_BINARY_IMAGE_PATHS = new Set([
  "docs/images/generator-files.webp",
  "docs/images/dashboard-summary.webp",
  "docs/images/dashboard-ranking.webp",
  "docs/images/ranking-export-jpg.webp",
  "docs/images/dashboard-config.webp",
  "docs/images/dashboard-update.webp",
  "docs/images/generator-restore.webp",
  "docs/images/dashboard-about.webp",
]);

function git(args, cwd = process.cwd()) {
  try {
    const out = execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return out
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  } catch (err) {
    console.error(`Error ejecutando git ${args.join(" ")}: ${err.message}`);
    process.exit(1);
  }
}

function normalizeRepoPath(value) {
  return String(value ?? "").replace(/\\/g, "/");
}

function isGitkeep(path) {
  return path.endsWith("/.gitkeep");
}

function isBinaryImagePath(path) {
  const lower = normalizeRepoPath(path).toLowerCase();
  return FORBIDDEN_BINARY_IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function isApprovedBinaryImage(
  path,
  approvedImagePaths = APPROVED_BINARY_IMAGE_PATHS,
) {
  const normalized = normalizeRepoPath(path);
  return isBinaryImagePath(normalized) && approvedImagePaths.has(normalized);
}

export function isForbiddenPath(
  path,
  approvedImagePaths = APPROVED_BINARY_IMAGE_PATHS,
) {
  const normalized = normalizeRepoPath(path);
  for (const prefix of FORBIDDEN_DIR_PREFIXES) {
    if (normalized.startsWith(prefix) && !isGitkeep(normalized)) {
      return `Archivo en ruta prohibida: ${normalized}`;
    }
  }
  for (const ext of [...FORBIDDEN_EXTENSIONS, ...FORBIDDEN_BINARY_EXTENSIONS]) {
    if (normalized.toLowerCase().endsWith(ext) && !isGitkeep(normalized)) {
      return `Archivo con extensión prohibida: ${normalized}`;
    }
  }
  if (
    isBinaryImagePath(normalized) &&
    !approvedImagePaths.has(normalized) &&
    !isGitkeep(normalized)
  ) {
    return `Imagen binaria no permitida sin allowlist explícita: ${normalized}`;
  }
  return null;
}

function main() {
  const repoRoot = git(["rev-parse", "--show-toplevel"])[0];
  const args = process.argv.slice(2);
  const checkStaged = args.includes("--staged");
  const label = checkStaged ? "staged" : "tracked";
  const tracked = checkStaged
    ? git(["diff", "--cached", "--name-only"], repoRoot)
    : git(["ls-files"], repoRoot);

  const errors = [];

  for (const file of tracked) {
    if (isGitkeep(file)) continue;

    const forbidden = isForbiddenPath(file);
    if (forbidden) {
      errors.push(forbidden);
      continue;
    }

    if (isApprovedBinaryImage(file)) {
      continue;
    }

    const fullPath = resolve(repoRoot, file);
    if (!existsSync(fullPath)) continue;

    let content;
    try {
      const bytes = readFileSync(fullPath);
      // A .txt/.md rename must not bypass the block on binary fixtures or archives.
      // Reject NUL-containing files and malformed UTF-8 before scanning for ids.
      if (bytes.includes(0)) {
        errors.push(`Archivo binario no permitido (NUL): ${file}`);
        continue;
      }
      content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (/^(?:%PDF-|PK\\x03\\x04|\\x1f\\x8b)/.test(content)) {
        errors.push(`Archivo binario/comprimido no permitido: ${file}`);
        continue;
      }
    } catch (error) {
      errors.push(`No se puede validar como UTF-8: ${file} (${error.message})`);
      continue;
    }

    for (const pattern of SENSITIVE_PATTERNS) {
      if (pattern.test(content)) {
        errors.push(`Patrón sensible en ${file}: ${pattern.source}`);
        break;
      }
    }
  }

  if (errors.length > 0) {
    console.error(
      `ERROR: Datos potencialmente reales detectados en archivos ${label}:\n`,
    );
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    console.error(
      "\nRevisa los archivos antes de commitear. Los datos reales y las capturas/imágenes de pruebas reales deben permanecer fuera de Git. Los assets binarios deliberadamente ficticios requieren una allowlist de ruta exacta.",
    );
    process.exitCode = 1;
    return;
  }

  console.log(
    `OK (${tracked.length} ${label}): No se detectaron datos reales.`,
  );
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  main();
}
