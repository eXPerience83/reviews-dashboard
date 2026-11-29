const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { dirname, join } = require("node:path");
const test = require("node:test");

test("el control de sintaxis detecta archivos nuevos y errores sin listas manuales", (t) => {
  const root = mkdtempSync(join(tmpdir(), "google-reviews-tooling-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  for (const [file, content] of [
    ["app/assets/nuevo.js", "const nuevo = 1;\n"],
    ["scripts/nuevo.mjs", "export const nuevo = 2;\n"],
    ["tests/nuevo.test.js", "const ok = true;\n"],
  ]) {
    const target = join(root, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }

  const script = join(__dirname, "..", "scripts", "check_js_syntax.mjs");
  const valid = spawnSync(process.execPath, [script, root], {
    encoding: "utf8",
  });
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /3 archivos comprobados; 0 con errores/u);

  writeFileSync(join(root, "scripts", "roto.cjs"), "function () {\n");
  const invalid = spawnSync(process.execPath, [script, root], {
    encoding: "utf8",
  });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /roto\.cjs/u);
  assert.match(invalid.stdout, /4 archivos comprobados; 1 con errores/u);
});
