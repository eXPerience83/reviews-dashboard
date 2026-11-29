#!/usr/bin/env node

import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const require = createRequire(import.meta.url);

const FORBIDDEN = [
  [/<script\b[^>]*\bsrc\s*=/i, "script externo"],
  [/<link\b[^>]*\brel\s*=\s*["']?(?:stylesheet|preload)/i, "recurso externo"],
  [
    /<[a-z][^>]*\b(?:src|srcset|poster)\s*=\s*["']?\s*(?:https?:)?\/\//i,
    "subrecurso remoto",
  ],
  [
    /<(?:link|base)\b[^>]*\bhref\s*=\s*["']?\s*(?:https?:)?\/\//i,
    "recurso href remoto",
  ],
  [
    /<(?:image|use)\b[^>]*\b(?:href|xlink:href)\s*=\s*["']?\s*(?:https?:)?\/\//i,
    "recurso SVG remoto",
  ],
  [/<object\b[^>]*\bdata\s*=\s*["']?\s*(?:https?:)?\/\//i, "subrecurso remoto"],
  [/@import\s+(?:url\(\s*)?["']?\s*(?:https?:)?\/\//i, "import CSS remoto"],
  [/url\(\s*["']?\s*(?:https?:)?\/\//i, "recurso CSS remoto"],
  [
    /\b(?:localStorage|sessionStorage|indexedDB|IndexedDB)\b/,
    "almacenamiento persistente del navegador",
  ],
  [
    /\b(?:showDirectoryPicker|showOpenFilePicker|showSaveFilePicker)\b/,
    "File System Access API",
  ],
  [
    /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*(?:\(|,|;|\}|$)/,
    "dependencia de red",
  ],
  [/\bnavigator\.sendBeacon\s*\(/, "dependencia de red"],
];

export function inspectText(name, text) {
  const violations = [];
  for (const [pattern, label] of FORBIDDEN) {
    if (pattern.test(text)) {
      violations.push(`${name}: contiene ${label}`);
    }
  }
  return violations;
}

function read(relativePath) {
  return fs
    .readFileSync(path.join(repoRoot, relativePath), "utf8")
    .replace(/\r\n/g, "\n");
}

function dashboardFixture() {
  const StoreGenerator = require(
    path.join(repoRoot, "app", "assets", "storeGenerator.js"),
  );
  const sources = {
    commercialCoreSource: read("app/assets/commercialCore.js"),
    configCodecSource: read("app/assets/configCodec.js"),
    dashboardAnalyticsSource: read("app/assets/dashboardAnalytics.js"),
    dashboardAppSource: read("app/assets/dashboardApp.js"),
    dashboardConfigSource: read("app/assets/dashboardConfig.js"),
    dashboardTemplate: read("app/templates/storeDashboard.template.html"),
    spanishNameCatalogSource: read("app/assets/spanishNameCatalog.js"),
    dashboardI18nSource: read("app/assets/dashboardI18n.js"),
    releaseMetadataSource: read("app/assets/releaseMetadata.js"),
    storeGeneratorSource: read("app/assets/storeGenerator.js"),
    apifyReviewImporterSource: read("app/assets/apifyReviewImporter.js"),
    apifyProviderSource: read("app/assets/apifyProvider.js"),
  };
  const store = { id: "store-demo-contract", title: "Tienda Demo Contract" };
  return StoreGenerator.buildDashboardHtml(
    {
      config: StoreGenerator.createDefaultConfig(store),
      reviews: [
        {
          publishedAtDate: "2026-06-01",
          reviewId: "demo-contract-review",
          stars: 5,
          text: "Ana nos atendió muy bien",
        },
      ],
      source_files: [{ name: "demo_contract.jsonl", row_count: 1 }],
      store,
    },
    sources,
  );
}

// The generator embeds the source verbatim; StoreGenerator.requireText trims
// runtime sources in the generated dashboard. Neither exception permits a
// modified provider, additional network calls or broader CSP.
export function inspectApifyHtml(name, html, provider, dashboard = false) {
  const id = dashboard ? "runtime-apify-provider" : "apify-provider";
  const source = dashboard ? provider.trim() : provider;
  const block = `<script id="${id}">${source}</script>`;
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; ${dashboard ? "img-src data: blob:; " : ""}connect-src https://api.apify.com; base-uri 'none'; form-action 'none'; object-src 'none'">`;
  const violations = inspectText(name, html.replace(block, ""));
  if (
    html.split(block).length !== 2 ||
    html.split(policy).length !== 2 ||
    (html.match(/http-equiv\s*=\s*["']Content-Security-Policy["']/gi) || [])
      .length !== 1
  ) {
    violations.push(`${name}: excepción de red Apify no verificable`);
  }
  return violations;
}

export function runContractCheck() {
  const generator = read("generar_dashboard.html");
  const dashboard = dashboardFixture();
  const provider = read("app/assets/apifyProvider.js");
  const providerWithoutTransport = provider.replace(
    "globalThis.fetch,",
    "approvedTransport,",
  );
  const violations = [
    ...inspectApifyHtml("generar_dashboard.html", generator, provider),
    ...inspectText("apifyProvider.js", providerWithoutTransport),
    ...inspectApifyHtml("dashboard_tienda generado", dashboard, provider, true),
  ];
  if (
    provider.split("globalThis.fetch,").length !== 2 ||
    !provider.includes('const BASE = "https://api.apify.com/v2/";') ||
    !provider.includes('redirect: "error"')
  ) {
    violations.push("apifyProvider.js: transporte autorizado no verificable");
  }

  if (/__FINAL_[A-Z0-9_]+_JSON__/.test(generator)) {
    violations.push(
      "generar_dashboard.html: contiene marcadores de build sin resolver",
    );
  }
  for (const marker of ["__FINAL_", "/*__", "__DASHBOARD_DATA_JSON__"]) {
    if (dashboard.includes(marker)) {
      violations.push(
        `dashboard_tienda generado: marcador sin resolver ${marker}`,
      );
    }
  }

  if (
    !/new Blob\(\[html\]/.test(generator) ||
    !/<a\b[^>]*\bdownload\b/i.test(generator)
  ) {
    violations.push(
      "generar_dashboard.html: falta descarga mediante Blob + enlace download",
    );
  }
  if (
    !/new Blob\(\[text\]/.test(dashboard) ||
    !/<a\b[^>]*\bdownload\b/i.test(dashboard)
  ) {
    violations.push(
      "dashboard_tienda generado: falta exportación de config mediante Blob + enlace download",
    );
  }
  if (!/DashboardApp\.start\(/.test(dashboard)) {
    violations.push(
      "dashboard_tienda generado: la aplicación autónoma no se inicia",
    );
  }

  return violations;
}

const isDirect = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
  : false;

if (isDirect) {
  const violations = runContractCheck();
  if (violations.length) {
    console.error("ERROR: incumplimientos del contrato browser-only/offline:");
    for (const violation of violations) {
      console.error(`  - ${violation}`);
    }
    process.exitCode = 1;
  } else {
    console.log(
      "OK: generator y dashboard cumplen el contrato browser-only/offline.",
    );
  }
}
