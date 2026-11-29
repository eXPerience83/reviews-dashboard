#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const require = createRequire(import.meta.url);

const pkg = JSON.parse(
  readFileSync(path.join(repoRoot, "package.json"), "utf8"),
);
const ReleaseMetadata = require(
  path.join(repoRoot, "app", "assets", "releaseMetadata.js"),
);

if (ReleaseMetadata.METADATA.version !== pkg.version) {
  console.error(
    `ERROR: releaseMetadata.js version (${ReleaseMetadata.METADATA.version}) no coincide con package.json (${pkg.version}).`,
  );
  process.exit(1);
}

console.log(
  `OK: versión de release v${ReleaseMetadata.METADATA.version} sincronizada con package.json.`,
);
