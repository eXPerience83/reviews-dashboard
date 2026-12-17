const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const ReleaseMetadata = require("../app/assets/releaseMetadata.js");
const DashboardI18n = require("../app/assets/dashboardI18n.js");
const StoreGenerator = require("../app/assets/storeGenerator.js");
const pkg = require("../package.json");

const EXPECTED_FOOTER =
  "Dashboard Reseñas Google · v0.3.0 · 2026.12.17-r62 · Roberto Ribes, 2026 · Versión estable";

test("metadata version matches package.json", () => {
  assert.equal(ReleaseMetadata.METADATA.version, pkg.version);
  assert.equal(pkg.license, "PolyForm-Noncommercial-1.0.0");
  assert.equal(pkg.private, true);
});

test("build metadata exposes a reproducible fingerprint and release changes", async () => {
  const { build, buildFingerprint } = await import(
    "../scripts/build_store_generator.mjs"
  );
  assert.equal(buildFingerprint("demo"), buildFingerprint("demo"));
  assert.notEqual(buildFingerprint("demo"), buildFingerprint("demo2"));
  assert.match(ReleaseMetadata.formatBuildLabel(), /v0\.3\.0/);
  assert.equal(
    ReleaseMetadata.formatFingerprint(),
    "Sin ensamblar (desarrollo)",
  );
  assert.ok(ReleaseMetadata.METADATA.changes.length > 0);
  const html = build();
  const fingerprints = [
    ...html.matchAll(/fingerprint:\s*(?:\\?")([a-f0-9]{16})(?:\\?")/g),
  ].map((match) => match[1]);
  assert.equal(fingerprints.length, 2);
  assert.equal(fingerprints[0], fingerprints[1]);
  assert.doesNotMatch(html, /__BUILD_FINGERPRINT__/);
  assert.equal(html, build());
});

test("generator and dashboard footers retain attribution without expiry", () => {
  const metadata = ReleaseMetadata.METADATA;
  assert.equal(DashboardI18n.releaseFooter("es-ES", metadata), EXPECTED_FOOTER);
  assert.equal(
    DashboardI18n.releaseInfo("es-ES", metadata, "demo").footer,
    EXPECTED_FOOTER,
  );
  assert.doesNotMatch(EXPECTED_FOOTER, /válido hasta|caduca/i);
});

test("release metadata no longer exposes time limits or operational blocks", () => {
  for (const field of [
    "validUntil",
    "warningDaysBeforeExpiry",
    "graceDaysAfterExpiry",
  ]) {
    assert.equal(Object.hasOwn(ReleaseMetadata.METADATA, field), false);
  }
  for (const method of [
    "getReleaseStatus",
    "formatExpiryWarning",
    "isOperationalUseBlocked",
  ]) {
    assert.equal(Object.hasOwn(ReleaseMetadata, method), false);
  }
});

test("generated dashboard retains footer and has no expiry controls", () => {
  const assets = [
    ["commercialCoreSource", "commercialCore.js"],
    ["configCodecSource", "configCodec.js"],
    ["dashboardAnalyticsSource", "dashboardAnalytics.js"],
    ["dashboardAppSource", "dashboardApp.js"],
    ["dashboardConfigSource", "dashboardConfig.js"],
    ["spanishNameCatalogSource", "spanishNameCatalog.js"],
    ["dashboardI18nSource", "dashboardI18n.js"],
    ["releaseMetadataSource", "releaseMetadata.js"],
    ["storeGeneratorSource", "storeGenerator.js"],
    ["apifyReviewImporterSource", "apifyReviewImporter.js"],
    ["apifyProviderSource", "apifyProvider.js"],
  ];
  const runtime = Object.fromEntries(
    assets.map(([key, name]) => [
      key,
      fs.readFileSync(path.resolve(__dirname, "../app/assets", name), "utf8"),
    ]),
  );
  runtime.dashboardTemplate = fs.readFileSync(
    path.resolve(__dirname, "../app/templates/storeDashboard.template.html"),
    "utf8",
  );
  const html = StoreGenerator.buildDashboardHtml(
    {
      store: { id: "store-footer", title: "Tienda Footer" },
      reviews: [],
      config: StoreGenerator.createDefaultConfig({
        id: "store-footer",
        title: "Tienda Footer",
      }),
      source_files: [],
    },
    runtime,
  );

  assert.match(html, /release-footer/);
  assert.ok(html.includes("CC BY 4.0"));
  assert.ok(html.includes("https://creativecommons.org/licenses/by/4.0/"));
  assert.ok(html.includes("https://creativecommons.org/licenses/by/3.0/de/"));
  assert.ok(html.includes("Software · PolyForm Noncommercial License 1.0.0"));
  assert.ok(
    html.includes("https://polyformproject.org/licenses/noncommercial/1.0.0"),
  );
  assert.match(html, /DashboardI18n\.releaseInfo\(/);
  assert.match(html, /DashboardI18n\.releaseFooter\(/);
  assert.match(html, /data-tab="info"/);
  assert.match(html, /data-panel="info"/);
  assert.match(html, /info-fingerprint/);
  assert.match(html, /info-changes/);
  assert.doesNotMatch(
    html,
    /release-expiry|getReleaseStatus|isOperationalUseBlocked|Válido hasta/,
  );
});

test("assembled generator has footer and no expiry controls", () => {
  const html = fs.readFileSync(
    path.resolve(__dirname, "../generar_dashboard.html"),
    "utf8",
  );
  assert.match(html, /release-footer/);
  assert.ok(html.includes("CC BY 4.0"));
  assert.ok(html.includes("https://creativecommons.org/licenses/by/4.0/"));
  assert.ok(html.includes("https://creativecommons.org/licenses/by/3.0/de/"));
  assert.ok(html.includes("Software · PolyForm Noncommercial License 1.0.0"));
  assert.ok(
    html.includes("https://polyformproject.org/licenses/noncommercial/1.0.0"),
  );
  assert.match(
    html,
    /DashboardI18n\.releaseInfo\(uiLocale, ReleaseMetadata\.METADATA/,
  );
  assert.doesNotMatch(
    html,
    /release-expiry|getReleaseStatus|isOperationalUseBlocked|Válido hasta/,
  );
});

test("compact footer retains required notice and About preserves data credits", () => {
  for (const file of [
    "app/generator/generar_dashboard.template.html",
    "app/templates/storeDashboard.template.html",
  ]) {
    const source = fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");
    const footer = source.slice(
      source.indexOf("<footer"),
      source.indexOf("</footer>"),
    );
    const generator = file.includes("/generator/");
    const visible = generator ? footer.split("<details")[0] : footer;
    const about = generator
      ? footer.slice(footer.indexOf("<details"))
      : source.slice(
          source.indexOf('data-panel="info"'),
          source.indexOf("</main>"),
        );
    assert.match(visible, /class="release-footer"/);
    assert.ok(
      visible.includes(
        fs.readFileSync(path.resolve(__dirname, "../NOTICE"), "utf8").trim(),
      ),
    );
    assert.ok(visible.includes("PolyForm Noncommercial License 1.0.0"));
    assert.ok(
      visible.includes(
        "https://polyformproject.org/licenses/noncommercial/1.0.0",
      ),
    );
    assert.doesNotMatch(visible, /CC BY 4\.0|CC BY 3\.0 DE/);
    assert.match(about, /data-i18n="release.softwareHeading"/);
    assert.match(about, /data-i18n="release.dataHeading"/);
    for (const link of [
      "https://docs.apify.com/legal/general-terms-and-conditions",
      "https://docs.apify.com/legal/actor-terms-and-conditions",
      "https://docs.apify.com/legal/acceptable-use-policy",
      "https://apify.com/compass/google-maps-reviews-scraper",
      "https://www.google.com/intl/es/help/terms_maps/",
      "https://github.com/eXPerience83/reviews-dashboard/blob/main/CHANGELOG.md",
    ]) {
      assert.ok(about.includes('href="' + link + '"'), file + ": " + link);
    }
    assert.match(about, /data-i18n="release.privacyNotice"/);
    assert.doesNotMatch(about, /info-change-history/);
    for (const notice of ["CC BY 4.0", "CC BY 3.0 DE", "BerlinOnline GmbH"]) {
      assert.ok(about.includes(notice), file + ": " + notice);
    }
    assert.match(
      footer,
      generator ? /id="generator-about"/ : /id="footer-about"/,
    );
  }
});

test("both About sections retain the same content", () => {
  const sources = [
    "app/generator/generar_dashboard.template.html",
    "app/templates/storeDashboard.template.html",
  ].map((file) => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8"));
  const contents = sources.map((source) => {
    const start = source.indexOf(
      '<p><a href="https://github.com/eXPerience83/reviews-dashboard"',
    );
    const end = source.indexOf("</div>", start);
    assert.ok(start >= 0 && end > start);
    return source.slice(start, end).replace(/\n\s*/g, "\n");
  });
  assert.equal(contents[0], contents[1]);
});
