const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const _repoRoot = path.resolve(__dirname, "..");
const ReleaseMetadata = require("../app/assets/releaseMetadata.js");
const EXPECTED_ZIP_BASENAME = `google-reviews-dashboard-v${ReleaseMetadata.METADATA.version}.zip`;

test("release:zip rebuilds the standalone generator before packaging", () => {
  const packageJson = require("../package.json");
  assert.equal(
    packageJson.scripts["release:zip"],
    "npm run generator:build && node scripts/build_release_zip.mjs",
    "release:zip must deliberately rebuild generar_dashboard.html before creating the archive",
  );
});

test("build_release_zip.mjs derives ZIP version from release metadata, not a hardcoded constant", () => {
  const fs = require("node:fs");
  const source = fs.readFileSync(
    path.resolve(__dirname, "../scripts/build_release_zip.mjs"),
    "utf8",
  );
  assert.doesNotMatch(
    source,
    /\bVERSION\s*=\s*"/,
    "build_release_zip.mjs should derive version from releaseMetadata.js, not hardcode it",
  );
  assert.ok(
    source.includes("ReleaseMetadata.METADATA.version"),
    "build_release_zip.mjs must reference ReleaseMetadata.METADATA.version as the single version source",
  );
});

test("release ZIP basename matches current version", async () => {
  const { buildReleaseZip } = await import("../scripts/build_release_zip.mjs");
  const result = buildReleaseZip();
  assert.equal(path.basename(result.zipPath), EXPECTED_ZIP_BASENAME);
});

test("release ZIP contains only the standalone generator and has a matching SHA-256", async () => {
  const { buildReleaseZip } = await import("../scripts/build_release_zip.mjs");
  const result = buildReleaseZip();
  const archive = fs.readFileSync(result.zipPath);
  assert.deepEqual(result.entries, ["generar_dashboard.html"]);
  assert.equal(archive.readUInt32LE(0), 0x04034b50);
  const filenameLength = archive.readUInt16LE(26);
  assert.equal(
    archive.subarray(30, 30 + filenameLength).toString("utf8"),
    "generar_dashboard.html",
  );
  const endOffset = archive.length - 22;
  assert.equal(archive.readUInt32LE(endOffset), 0x06054b50);
  assert.equal(archive.readUInt16LE(endOffset + 10), 1);
  const digest = crypto.createHash("sha256").update(archive).digest("hex");
  assert.equal(digest, result.digest);
  assert.equal(
    fs.readFileSync(`${result.zipPath}.sha256`, "utf8"),
    `${digest}  ${path.basename(result.zipPath)}\n`,
  );
});
