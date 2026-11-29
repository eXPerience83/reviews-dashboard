const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { pathToFileURL } = require("node:url");

const checkerPath = path.resolve(
  __dirname,
  "../scripts/check_no_real_data.mjs",
);
const checkerUrl = pathToFileURL(checkerPath).href;

test("image privacy policy rejects screenshot formats and supports exact allowlist", async () => {
  const { isForbiddenPath } = await import(checkerUrl);
  for (const file of [
    "captura-real.png",
    "captura-real.webp",
    "captura-real.jpg",
    "captura-real.jpeg",
  ]) {
    assert.match(
      isForbiddenPath(file),
      /Imagen binaria no permitida sin allowlist explícita/,
    );
  }

  const allowed = new Set(["docs/assets/product-demo.png"]);
  assert.equal(isForbiddenPath("docs/assets/product-demo.png", allowed), null);
  assert.match(
    isForbiddenPath("docs/assets/otra-captura.png", allowed),
    /Imagen binaria no permitida sin allowlist explícita/,
  );
});

test("gitignore covers common real screenshot formats", () => {
  const gitignore = readFileSync(
    path.resolve(__dirname, "../.gitignore"),
    "utf8",
  );
  for (const pattern of ["*.jpg", "*.jpeg", "*.png", "*.webp"]) {
    assert.match(
      gitignore,
      new RegExp(`^${pattern.replace("*", "\\*")}$`, "m"),
    );
  }
});

test("CLI rejects force-added tracked PNG and WebP screenshots", () => {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), "reviews-no-real-data-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: tempDir });
    writeFileSync(
      path.join(tempDir, "captura-real.png"),
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
    writeFileSync(
      path.join(tempDir, "captura-real.webp"),
      Buffer.from("RIFF0000WEBP", "ascii"),
    );
    execFileSync(
      "git",
      ["add", "-f", "captura-real.png", "captura-real.webp"],
      { cwd: tempDir },
    );

    const result = spawnSync(process.execPath, [checkerPath, "--tracked"], {
      cwd: tempDir,
      encoding: "utf8",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /captura-real\.png/);
    assert.match(result.stderr, /captura-real\.webp/);
    assert.match(
      result.stderr,
      /Imagen binaria no permitida sin allowlist explícita/,
    );
  } finally {
    rmSync(tempDir, { force: true, recursive: true });
  }
});

test("binary archives and documents are rejected by extension (including uppercase)", async () => {
  const { isForbiddenPath } = await import(checkerUrl);
  for (const name of [
    "captura.zip",
    "captura.ZIP",
    "reporte.pdf",
    "exportacion.xlsx",
    "captura.gif",
    "exportacion.7z",
    "data.tar.gz",
    "backup.sqlite3",
    "anexo.docx",
    "audio.mp3",
  ]) {
    assert.match(
      isForbiddenPath(name),
      /Archivo con extensión prohibida|Imagen binaria/,
    );
  }
});

test("CLI rejects binary payloads disguised as allowed text", () => {
  const tempDir = mkdtempSync(
    path.join(os.tmpdir(), "reviews-binary-privacy-"),
  );
  try {
    execFileSync("git", ["init", "-q"], { cwd: tempDir });
    const samples = {
      "falso_zip.txt": Buffer.from([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]),
      "falso_pdf.md": Buffer.from("%PDF-1.7\\nexample", "utf8"),
      "utf8_invalido.txt": Buffer.from([0xc3, 0x28]),
    };
    for (const [name, bytes] of Object.entries(samples)) {
      writeFileSync(path.join(tempDir, name), bytes);
    }
    execFileSync("git", ["add", "-f", ...Object.keys(samples)], {
      cwd: tempDir,
    });
    const result = spawnSync(process.execPath, [checkerPath, "--tracked"], {
      cwd: tempDir,
      encoding: "utf8",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /falso_zip\.txt/);
    assert.match(result.stderr, /falso_pdf\.md/);
    assert.match(result.stderr, /utf8_invalido\.txt/);
  } finally {
    rmSync(tempDir, { force: true, recursive: true });
  }
});
