import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const _require = createRequire(import.meta.url);
const ReleaseMetadata = _require(
  path.join(repoRoot, "app", "assets", "releaseMetadata.js"),
);
const VERSION = ReleaseMetadata.METADATA.version;
const ENTRY_NAME = "generar_dashboard.html";

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function singleFileZip(name, content) {
  const filename = Buffer.from(name, "utf8");
  const checksum = crc32(content);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(0, 8);
  local.writeUInt16LE(0, 10);
  local.writeUInt16LE(0x0021, 12);
  local.writeUInt32LE(checksum, 14);
  local.writeUInt32LE(content.length, 18);
  local.writeUInt32LE(content.length, 22);
  local.writeUInt16LE(filename.length, 26);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(0, 10);
  central.writeUInt16LE(0, 12);
  central.writeUInt16LE(0x0021, 14);
  central.writeUInt32LE(checksum, 16);
  central.writeUInt32LE(content.length, 20);
  central.writeUInt32LE(content.length, 24);
  central.writeUInt16LE(filename.length, 28);

  const centralOffset = local.length + filename.length + content.length;
  const centralSize = central.length + filename.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(centralOffset, 16);
  return Buffer.concat([local, filename, content, central, filename, end]);
}

export function buildReleaseZip() {
  const sourcePath = path.join(repoRoot, ENTRY_NAME);
  const outputDirectory = path.join(repoRoot, "dist");
  const zipPath = path.join(
    outputDirectory,
    `google-reviews-dashboard-v${VERSION}.zip`,
  );
  const content = fs.readFileSync(sourcePath);
  const archive = singleFileZip(ENTRY_NAME, content);
  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.writeFileSync(zipPath, archive);
  const digest = crypto.createHash("sha256").update(archive).digest("hex");
  fs.writeFileSync(
    `${zipPath}.sha256`,
    `${digest}  ${path.basename(zipPath)}\n`,
  );
  return { digest, entries: [ENTRY_NAME], zipPath };
}

if (path.resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) {
  const result = buildReleaseZip();
  console.log(`Generado ${path.relative(repoRoot, result.zipPath)}.`);
  console.log(`Contenido: ${result.entries.join(", ")}`);
  console.log(`SHA-256: ${result.digest}`);
}
