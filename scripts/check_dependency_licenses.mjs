import { readFileSync } from "node:fs";

const allowed = new Set([
  "Apache-2.0",
  "BSD-3-Clause",
  "ISC",
  "MIT",
  "MIT OR Apache-2.0",
]);
const manifest = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
const lock = JSON.parse(
  readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"),
);
const problems = [];
const root = lock.packages?.[""];

if (!root || lock.lockfileVersion !== 3) {
  throw new Error("Expected npm lockfile v3 with a root package");
}

for (const [label, pkg] of [
  ["package.json", manifest],
  ["lockfile root", root],
]) {
  for (const field of [
    "dependencies",
    "optionalDependencies",
    "peerDependencies",
    "bundledDependencies",
    "bundleDependencies",
  ]) {
    if (Object.keys(pkg[field] ?? {}).length > 0) {
      problems.push(`${label}: unexpected runtime dependency field ${field}`);
    }
  }
}

let count = 0;
for (const [path, pkg] of Object.entries(lock.packages)) {
  if (path === "") continue;
  count += 1;
  if (pkg.dev !== true) {
    problems.push(`${path}: not marked development-only`);
  }
  if (!allowed.has(pkg.license)) {
    problems.push(`${path}: unreviewed license declaration`);
  }
}

if (count === 0) problems.push("Empty dependency inventory");
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exitCode = 1;
} else {
  console.log(
    `OK: ${count} development-only lockfile entries with reviewed license declarations.`,
  );
}
