import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIRECTORIES = ["app/assets", "scripts", "tests"];
const JAVASCRIPT_EXTENSION = /\.(?:c|m)?js$/u;

function collectJavaScriptFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return collectJavaScriptFiles(path);
    }
    return entry.isFile() && JAVASCRIPT_EXTENSION.test(entry.name)
      ? [path]
      : [];
  });
}

const root = resolve(process.argv[2] ?? DEFAULT_ROOT);
const files = SOURCE_DIRECTORIES.flatMap((directory) => {
  const fullPath = join(root, directory);
  if (!existsSync(fullPath)) {
    console.error("Falta un directorio de código obligatorio:", directory);
    process.exitCode = 1;
    return [];
  }
  return collectJavaScriptFiles(fullPath);
}).sort();

if (files.length === 0) {
  console.error("No se han encontrado archivos JavaScript para comprobar.");
  process.exitCode = 1;
} else {
  let failures = 0;
  for (const file of files) {
    const result = spawnSync(process.execPath, ["--check", file], {
      cwd: root,
      encoding: "utf8",
    });
    if (result.error || result.status !== 0) {
      failures += 1;
      console.error(
        "Sintaxis inválida:",
        relative(root, file),
        result.stderr || result.error?.message || "Error desconocido",
      );
    }
  }
  console.log(
    "Sintaxis JavaScript: " +
      files.length +
      " archivos comprobados; " +
      failures +
      " con errores.",
  );
  if (failures > 0) {
    process.exitCode = 1;
  }
}
