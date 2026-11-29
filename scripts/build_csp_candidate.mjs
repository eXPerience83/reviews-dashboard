import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  build,
  buildFingerprint,
  replaceExactlyOnce,
} from "./build_store_generator.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const require = createRequire(import.meta.url);
const StoreGenerator = require("../app/assets/storeGenerator.js");
const ORIGINAL = "script-src 'unsafe-inline';";
const CSP_META =
  /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/g;

function read(relativePath) {
  return fs
    .readFileSync(path.join(repoRoot, relativePath), "utf8")
    .replace(/\r\n/g, "\n");
}

function inlineJson(value) {
  return JSON.stringify(value).replace(/<\//g, "<\\/");
}

// Only the trusted, assembled templates are inputs to this build helper.
// Never compute a policy from a user-supplied dashboard or review file.
export function scriptHashes(html) {
  const hashes = [];
  for (const match of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    const attributes = match[1].trim();
    if (/^id="[^"]+" type="application\/json"$/.test(attributes)) {
      continue;
    }
    if (attributes && !/^id="[^"]+"$/.test(attributes)) {
      throw new Error("Atributos de script inesperados en el candidato CSP");
    }
    const source = match[2].replace(/\r\n?/g, "\n");
    hashes.push(
      "'sha256-" +
        createHash("sha256").update(source, "utf8").digest("base64") +
        "'",
    );
  }
  if (!hashes.length) throw new Error("No hay scripts estáticos para CSP");
  return [...new Set(hashes)];
}

function policy(html) {
  const matches = [...html.matchAll(CSP_META)];
  if (matches.length !== 1) {
    throw new Error("Se requiere exactamente una política CSP");
  }
  return matches[0][1];
}

function hashedDirective(html) {
  return (
    "script-src " + scriptHashes(html).join(" ") + "; script-src-attr 'none';"
  );
}

export function verifyHashedScripts(html) {
  const actual = policy(html);
  const expected = hashedDirective(html);
  const directives = actual.split(";").map((value) => value.trim());
  return (
    actual.includes(expected) &&
    directives.filter((value) => value.startsWith("script-src ")).length ===
      1 &&
    directives.filter((value) => value.startsWith("script-src-attr "))
      .length === 1 &&
    !directives.some((value) => value.startsWith("script-src-elem"))
  );
}

function hardenPolicy(template, assembled) {
  const current = policy(template);
  const updated = replaceExactlyOnce(
    current,
    ORIGINAL,
    hashedDirective(assembled),
  );
  return replaceExactlyOnce(
    template,
    `content="${current}"`,
    `content="${updated}"`,
  );
}

export function buildHashedCandidate() {
  const baseline = build();
  const fingerprints = [
    ...baseline.matchAll(/fingerprint:\s*(?:\\?")([a-f0-9]{16})(?:\\?")/g),
  ].map((match) => match[1]);
  if (fingerprints.length !== 2 || fingerprints[0] !== fingerprints[1]) {
    throw new Error("Huella base no verificable");
  }
  // Domain-separate the experiment from the ordinary distributable.
  const fingerprint = buildFingerprint(baseline + "\nscript-csp-sha256-v1");
  const generator = baseline.replaceAll(fingerprints[0], fingerprint);
  const dashboardTemplate = read("app/templates/storeDashboard.template.html");
  const runtimeSources = Object.fromEntries(
    [
      "commercialCore",
      "configCodec",
      "dashboardAnalytics",
      "dashboardApp",
      "dashboardConfig",
      "spanishNameCatalog",
      "dashboardI18n",
      "releaseMetadata",
      "storeGenerator",
      "apifyReviewImporter",
      "apifyProvider",
    ].map((name) => [
      name + "Source",
      read(`app/assets/${name}.js`).replaceAll(
        "__BUILD_FINGERPRINT__",
        fingerprint,
      ),
    ]),
  );
  runtimeSources.dashboardTemplate = dashboardTemplate;
  const store = { id: "store-csp-synthetic" };
  const sample = {
    store,
    config: StoreGenerator.createDefaultConfig(store),
    reviews: [{ reviewId: "synthetic-review", stars: 5 }],
  };
  const preview = StoreGenerator.buildDashboardHtml(sample, runtimeSources);
  runtimeSources.dashboardTemplate = hardenPolicy(dashboardTemplate, preview);
  const dashboard = StoreGenerator.buildDashboardHtml(sample, runtimeSources);
  const prepared = replaceExactlyOnce(
    generator,
    inlineJson(dashboardTemplate),
    inlineJson(runtimeSources.dashboardTemplate),
  );
  const html = hardenPolicy(prepared, prepared);
  if (!verifyHashedScripts(html) || !verifyHashedScripts(dashboard)) {
    throw new Error("Hashes CSP del candidato no verificables");
  }
  return { generator: html, dashboard, runtimeSources, fingerprint };
}

const isDirect = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
  : false;

if (isDirect) {
  const target = process.argv[2];
  if (!target) throw new Error("Indica un directorio nuevo para el candidato");
  fs.mkdirSync(target);
  const candidate = buildHashedCandidate();
  fs.writeFileSync(
    path.join(target, "generar_dashboard.html"),
    candidate.generator,
  );
  fs.writeFileSync(
    path.join(target, "dashboard_synthetic.html"),
    candidate.dashboard,
  );
  console.log(`Candidato CSP experimental: ${candidate.fingerprint}`);
}
