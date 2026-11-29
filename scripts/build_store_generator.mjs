import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const templatePath = path.join(
  repoRoot,
  "app",
  "generator",
  "generar_dashboard.template.html",
);
const configCodecPath = path.join(repoRoot, "app", "assets", "configCodec.js");
const dashboardConfigPath = path.join(
  repoRoot,
  "app",
  "assets",
  "dashboardConfig.js",
);
const spanishNameCatalogPath = path.join(
  repoRoot,
  "app",
  "assets",
  "spanishNameCatalog.js",
);
const commercialCorePath = path.join(
  repoRoot,
  "app",
  "assets",
  "commercialCore.js",
);
const dashboardAnalyticsPath = path.join(
  repoRoot,
  "app",
  "assets",
  "dashboardAnalytics.js",
);
const dashboardAppPath = path.join(
  repoRoot,
  "app",
  "assets",
  "dashboardApp.js",
);
const dashboardTemplatePath = path.join(
  repoRoot,
  "app",
  "templates",
  "storeDashboard.template.html",
);
const apifyReviewImporterPath = path.join(
  repoRoot,
  "app",
  "assets",
  "apifyReviewImporter.js",
);
const storeCaptureSelectorPath = path.join(
  repoRoot,
  "app",
  "assets",
  "storeCaptureSelector.js",
);
const storeGeneratorPath = path.join(
  repoRoot,
  "app",
  "assets",
  "storeGenerator.js",
);
const releaseMetadataPath = path.join(
  repoRoot,
  "app",
  "assets",
  "releaseMetadata.js",
);
const outputPath = path.join(repoRoot, "generar_dashboard.html");

function readNormalized(filePath) {
  return fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
}

function inlineJson(value) {
  return JSON.stringify(value).replace(/<\//g, "<\\/");
}

export function replaceExactlyOnce(source, marker, value) {
  const count = source.split(marker).length - 1;
  if (count !== 1) {
    throw new Error(
      `Marcador de build ${marker} debe aparecer exactamente una vez; encontrado ${count}.`,
    );
  }
  return source.replace(marker, () => value);
}

// Deterministic, non-cryptographic FNV-1a over UTF-16 code units. This
// identifies the assembled code, not a Git SHA or a security checksum.
export function buildFingerprint(source) {
  let hash = 0xcbf29ce484222325n;
  for (let index = 0; index < source.length; index += 1) {
    hash = BigInt.asUintN(
      64,
      (hash ^ BigInt(source.charCodeAt(index))) * 0x100000001b3n,
    );
  }
  return hash.toString(16).padStart(16, "0");
}

export function build() {
  const configCodecSource = readNormalized(configCodecPath);
  const dashboardI18nSource = readNormalized(
    path.join(repoRoot, "app", "assets", "dashboardI18n.js"),
  );
  const dashboardConfigSource = readNormalized(dashboardConfigPath);
  const spanishNameCatalogSource = readNormalized(spanishNameCatalogPath);
  const commercialCoreSource = readNormalized(commercialCorePath);
  const dashboardAnalyticsSource = readNormalized(dashboardAnalyticsPath);
  const dashboardAppSource = readNormalized(dashboardAppPath);
  const dashboardTemplate = readNormalized(dashboardTemplatePath);
  const releaseMetadataSource = readNormalized(releaseMetadataPath);
  let output = readNormalized(templatePath);

  output = replaceExactlyOnce(
    output,
    '"__FINAL_CONFIG_CODEC_SOURCE_JSON__"',
    inlineJson(configCodecSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_DASHBOARD_CONFIG_SOURCE_JSON__"',
    inlineJson(dashboardConfigSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_SPANISH_NAME_CATALOG_SOURCE_JSON__"',
    inlineJson(spanishNameCatalogSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_COMMERCIAL_CORE_SOURCE_JSON__"',
    inlineJson(commercialCoreSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_DASHBOARD_ANALYTICS_SOURCE_JSON__"',
    inlineJson(dashboardAnalyticsSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_DASHBOARD_APP_SOURCE_JSON__"',
    inlineJson(dashboardAppSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_DASHBOARD_TEMPLATE_JSON__"',
    inlineJson(dashboardTemplate),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_RELEASE_METADATA_SOURCE_JSON__"',
    inlineJson(releaseMetadataSource),
  );
  output = replaceExactlyOnce(
    output,
    '"__FINAL_DASHBOARD_I18N_SOURCE_JSON__"',
    inlineJson(dashboardI18nSource),
  );
  output = replaceExactlyOnce(
    output,
    "/*__DASHBOARD_I18N_SOURCE__*/",
    dashboardI18nSource,
  );
  output = replaceExactlyOnce(
    output,
    "/*__CONFIG_CODEC_SOURCE__*/",
    configCodecSource,
  );
  output = replaceExactlyOnce(
    output,
    "/*__APIFY_PROVIDER_SOURCE__*/",
    readNormalized(path.join(repoRoot, "app", "assets", "apifyProvider.js")),
  );
  output = replaceExactlyOnce(
    output,
    "/*__APIFY_REVIEW_IMPORTER_SOURCE__*/",
    readNormalized(apifyReviewImporterPath),
  );
  output = replaceExactlyOnce(
    output,
    "/*__STORE_CAPTURE_SELECTOR_SOURCE__*/",
    readNormalized(storeCaptureSelectorPath),
  );
  output = replaceExactlyOnce(
    output,
    "/*__STORE_GENERATOR_SOURCE__*/",
    readNormalized(storeGeneratorPath),
  );
  output = replaceExactlyOnce(
    output,
    "/*__RELEASE_METADATA_SOURCE__*/",
    releaseMetadataSource,
  );

  const marker = "__BUILD_FINGERPRINT__";
  if (output.split(marker).length !== 3) {
    throw new Error("La huella debe aparecer en ambos módulos de versión");
  }
  return output.replaceAll(marker, buildFingerprint(output));
}

function run() {
  const expected = build();
  if (process.argv.includes("--check")) {
    const current = fs.existsSync(outputPath) ? readNormalized(outputPath) : "";
    if (current !== expected) {
      console.error(
        "generar_dashboard.html no está sincronizado. Ejecuta npm run generator:build.",
      );
      process.exit(1);
    }
    console.log("generar_dashboard.html está sincronizado.");
    return;
  }

  fs.writeFileSync(outputPath, expected, "utf8");
  console.log(`Generado ${path.relative(repoRoot, outputPath)}.`);
}

const isDirect = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
  : false;

if (isDirect) {
  run();
}
