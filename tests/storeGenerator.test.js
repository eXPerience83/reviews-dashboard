const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const ApifyReviewImporter = require("../app/assets/apifyReviewImporter.js");
const ConfigCodec = require("../app/assets/configCodec.js");
const DashboardAnalytics = require("../app/assets/dashboardAnalytics.js");
const DashboardApp = require("../app/assets/dashboardApp.js");
const DashboardConfig = require("../app/assets/dashboardConfig.js");
const DashboardI18n = require("../app/assets/dashboardI18n.js");
const ReleaseMetadata = require("../app/assets/releaseMetadata.js");
const StoreCaptureSelector = require("../app/assets/storeCaptureSelector.js");
const StoreGenerator = require("../app/assets/storeGenerator.js");

const repoRoot = path.resolve(__dirname, "..");
const generatorPath = path.join(repoRoot, "generar_dashboard.html");
const templatePath = path.join(
  repoRoot,
  "app",
  "generator",
  "generar_dashboard.template.html",
);
const dashboardRuntimeSources = {
  apifyProviderSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "apifyProvider.js"),
    "utf8",
  ),
  apifyReviewImporterSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "apifyReviewImporter.js"),
    "utf8",
  ),
  storeGeneratorSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "storeGenerator.js"),
    "utf8",
  ),
  commercialCoreSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "commercialCore.js"),
    "utf8",
  ),
  configCodecSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "configCodec.js"),
    "utf8",
  ),
  dashboardConfigSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "dashboardConfig.js"),
    "utf8",
  ),
  dashboardAnalyticsSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "dashboardAnalytics.js"),
    "utf8",
  ),
  dashboardAppSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "dashboardApp.js"),
    "utf8",
  ),
  dashboardTemplate: fs.readFileSync(
    path.join(repoRoot, "app", "templates", "storeDashboard.template.html"),
    "utf8",
  ),
  spanishNameCatalogSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "spanishNameCatalog.js"),
    "utf8",
  ),
  dashboardI18nSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "dashboardI18n.js"),
    "utf8",
  ),
  releaseMetadataSource: fs.readFileSync(
    path.join(repoRoot, "app", "assets", "releaseMetadata.js"),
    "utf8",
  ),
};

function buildDashboardHtml(payload) {
  return StoreGenerator.buildDashboardHtml(payload, dashboardRuntimeSources);
}

function readDashboardPayload(html) {
  const embedded = html.match(
    /<script id="dashboard-data" type="application\/json">([\s\S]*?)<\/script>/,
  );
  assert.ok(embedded, "dashboard payload not found");
  return JSON.parse(embedded[1]);
}

function demoPayload() {
  const store = { id: "store-demo-centro", title: "Tienda Demo Centro" };
  return {
    store,
    config: ConfigCodec.parseConfig(StoreGenerator.createDefaultConfig(store)),
    reviews: [
      { reviewId: "demo-review-1", stars: 5, text: "Atención estupenda" },
    ],
    source_files: [
      {
        name: "demo_reviews.json",
        size: 123,
        last_modified: "2026-06-20T10:00:00.000Z",
      },
    ],
    generated_at: "2026-06-20T12:00:00.000Z",
  };
}

function assertInlineScriptsCompile(html) {
  const scripts = html.matchAll(
    /<script(?![^>]*type="application\/json")[^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const script of scripts) {
    assert.doesNotThrow(() => new vm.Script(script[1]));
  }
}

test("minimal review is normalized without inventing fields", () => {
  assert.deepEqual(
    StoreGenerator.normalizeSkeletonReview({ reviewId: "demo-1" }),
    {
      reviewId: "demo-1",
    },
  );
});
test("review normalization keeps only allowlisted fields", () => {
  const result = StoreGenerator.normalizeSkeletonReview({
    reviewId: " review-1 ",
    stars: 5,
    text: " Muy bien ",
    publishedAtDate: "2026-06-01",
    reviewerName: "Private Person",
    profileUrl: "https://example.test/private",
    unknown: "remove me",
  });
  assert.deepEqual(result, {
    reviewId: "review-1",
    text: "Muy bien",
    publishedAtDate: "2026-06-01",
    stars: 5,
  });
});
test("reviews are deduplicated by non-empty reviewId and missing ids are kept", () => {
  const reviews = StoreGenerator.dedupeReviewsByReviewId([
    { reviewId: "same", text: "first" },
    { reviewId: "same", text: "duplicate" },
    { text: "without id one" },
    { reviewId: "", text: "without id two" },
  ]);
  assert.deepEqual(reviews, [
    { reviewId: "same", text: "first" },
    { text: "without id one" },
    { reviewId: "", text: "without id two" },
  ]);
});

test("store identity matches stable identifiers and normalized id fallback", () => {
  assert.equal(
    StoreGenerator.sameStoreIdentity({ id: "local-a" }, { id: "local-a" }),
    true,
  );
  assert.equal(
    StoreGenerator.sameStoreIdentity(
      { id: "local-a", placeId: "place-1" },
      { id: "local-b", placeId: "place-1" },
    ),
    true,
  );
  assert.equal(
    StoreGenerator.sameStoreIdentity(
      { id: "local-a", cid: "123" },
      { id: "local-b", cid: "123" },
    ),
    true,
  );
  assert.equal(
    StoreGenerator.sameStoreIdentity(
      { id: "Tienda Démo Centro" },
      { id: "tienda-demo-centro" },
    ),
    true,
  );
  assert.equal(
    StoreGenerator.sameStoreIdentity(
      { id: "local-a", placeId: "place-1", cid: "123" },
      { id: "local-b", placeId: "place-2", cid: "456" },
    ),
    false,
  );
});

test("dashboard filename uses a safe store id", () => {
  assert.equal(
    StoreGenerator.dashboardFileName("Tienda Démo / Centro"),
    "dashboard_tienda_tienda-demo-centro.html",
  );
});

test("generated dashboard is standalone and embeds its payload", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /^<!DOCTYPE html>/);
  assert.match(html, /id="dashboard-data" type="application\/json"/);
  assert.match(html, /store-demo-centro/);
  assert.match(html, /demo-review-1/);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+(?:stylesheet|preload)/i);
  assert.match(html, /connect-src https:\/\/api\.apify\.com;/);
  assert.match(html, /id="runtime-apify-provider"/);
});

test("generated dashboard imports and exports store configuration in session", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /id="config-import"/);
  assert.match(html, /id="config-export"/);
  assert.match(html, /DashboardConfig\.parseForStore/);
  assert.match(html, /DashboardConfig\.exportConfigText/);
  assert.match(html, /new Blob\(\[text\]/);
  assert.match(html, /link\.click\(\)/);
  assert.match(html, /function exposeConfigCodec/);
  assert.match(html, /function exposeDashboardConfig/);
  assert.match(html, /function exposeDashboardAnalytics/);
  assert.match(html, /function exposeDashboardApp/);
});

test("generated dashboard deduplicates reviews and excludes private fields", () => {
  const payload = demoPayload();
  payload.reviews = [
    {
      reviewId: "same-id",
      stars: 5,
      text: "First review",
      reviewerName: "Private Person",
      profileUrl: "https://example.test/private",
    },
    { reviewId: "same-id", stars: 1, text: "Duplicate review" },
    { stars: 4, text: "Missing id one" },
    { stars: 3, text: "Missing id two" },
  ];
  const html = buildDashboardHtml(payload);
  const embedded = html.match(
    /<script id="dashboard-data" type="application\/json">([\s\S]*?)<\/script>/,
  );
  assert.ok(embedded);
  const generatedPayload = JSON.parse(embedded[1]);
  assert.equal(generatedPayload.reviews.length, 3);
  assert.equal(generatedPayload.reviews[0].text, "First review");
  assert.equal(generatedPayload.reviews[0].stars, 5);
  assert.equal(generatedPayload.reviews[1].text, "Missing id one");
  assert.equal(generatedPayload.reviews[2].text, "Missing id two");
  assert.doesNotMatch(html, /reviewerName|profileUrl|Private Person/);
});

test("dashboard title escapes HTML text instead of stripping characters", () => {
  const payload = demoPayload();
  payload.store.title = `O'Connor & Cafe <Demo> "Q"`;
  const html = buildDashboardHtml(payload);
  assert.match(
    html,
    /<title>Dashboard · O&#039;Connor &amp; Cafe &lt;Demo&gt; &quot;Q&quot;<\/title>/,
  );
  assert.doesNotMatch(html, /Dashboard · OConnor Cafe Demo Q/);
});

test("embedded JSON cannot close its script element", () => {
  const payload = demoPayload();
  payload.reviews[0].text = "</script><p>escape</p>";
  const html = buildDashboardHtml(payload);
  assert.doesNotMatch(html, /<\/script><p>escape<\/p>/);
  assert.match(html, /\\u003c\/script>/);
});

test("generator is standalone and uses Blob plus anchor download", () => {
  const html = fs.readFileSync(generatorPath, "utf8");
  assert.match(html, /^<!DOCTYPE html>/);
  assert.match(html, /new Blob\(\[html\]/);
  assert.match(html, /<a id="download-link"[^>]+download/);
  assert.match(html, /downloadLink\.click\(\)/);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+(?:stylesheet|preload)/i);
  assert.match(html, /connect-src https:\/\/api\.apify\.com;/);
  // The exact copyright and static navigation destinations are allowed.
  // Remote resources and network calls remain restricted by the contract.
  const noticeUrl = "https://github.com/eXPerience83/reviews-dashboard";
  const notice = `Required Notice: Copyright (c) 2026 Roberto Ribes (${noticeUrl})`;
  assert.equal(
    fs.readFileSync(path.join(repoRoot, "NOTICE"), "utf8").trim(),
    notice,
  );
  assert.equal(html.split(notice).length - 1, 2);
  assert.ok(html.includes(`\n${notice}\n</p>`));
  assert.ok(buildDashboardHtml(demoPayload()).includes(`\n${notice}\n</p>`));
  // Stop at HTML markup and JSON escaping, not at arbitrary URL characters.
  const urls = html
    .replaceAll(notice, "")
    .match(/https?:\/\/[^\s"'\\<\x60]+/gi);
  assert.ok(
    urls.every((url) =>
      [
        "https://api.apify.com;",
        "https://api.apify.com/v2/",
        "https://polyformproject.org/licenses/noncommercial/1.0.0",
        "https://www.ine.es/daco/daco42/nombyapel/nombres_por_edad_media.xlsx",
        "https://creativecommons.org/licenses/by/4.0/",
        "https://github.com/berlin/haeufige-vornamen-berlin",
        "https://creativecommons.org/licenses/by/3.0/de/",
        "https://www.google.com/maps?cid=",
        "https://github.com/eXPerience83/reviews-dashboard",
        "https://github.com/eXPerience83/reviews-dashboard/releases",
        "https://github.com/eXPerience83/reviews-dashboard/blob/main/CHANGELOG.md",
        "https://docs.apify.com/legal/general-terms-and-conditions",
        "https://docs.apify.com/legal/actor-terms-and-conditions",
        "https://docs.apify.com/legal/acceptable-use-policy",
        "https://apify.com/compass/google-maps-reviews-scraper",
        "https://www.google.com/intl/es/help/terms_maps/",
        "https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1s",
      ].includes(url),
    ),
  );
  assert.match(html, /const FINAL_CONFIG_CODEC_SOURCE =/);
  assert.match(html, /const FINAL_DASHBOARD_CONFIG_SOURCE =/);
  assert.match(html, /const FINAL_DASHBOARD_TEMPLATE =/);
  assert.doesNotMatch(html, /__FINAL_[A-Z0-9_]+_JSON__/);
});

test("generator includes accessible store and capture selection controls", () => {
  const html = fs.readFileSync(generatorPath, "utf8");
  assert.match(
    html,
    /<label for="store-selector" data-i18n="store">Tienda<\/label>/,
  );
  assert.match(html, /<select id="store-selector">/);
  assert.match(
    html,
    /<label for="capture-selector" data-i18n="gen\.fullCapture">Captura completa<\/label>/,
  );
  assert.match(html, /<select id="capture-selector"><\/select>/);
  assert.match(
    html,
    /<label for="capture-mode" data-i18n="gen\.captureMode">Uso de capturas<\/label>/,
  );
  assert.match(html, /Consolidar capturas/);
  assert.match(html, /StoreCaptureSelector\.createSelectionModel/);
  assert.match(html, /StoreCaptureSelector\.selectedPayloadForCapture/);
});

test("generator recommends a useful import range", () => {
  const html = fs.readFileSync(generatorPath, "utf8");
  assert.match(html, /Rango recomendado:/);
  assert.match(html, /mes en curso y los 2 meses anteriores completos/);
});

test("development template explains that the assembled root file must be opened", () => {
  const template = fs.readFileSync(templatePath, "utf8");
  assert.match(template, /Este archivo es la plantilla de desarrollo/);
  assert.match(
    template,
    /Abre generar_dashboard\.html desde la raíz del repositorio/,
  );
  assert.match(template, /const isAssembledGenerator =/);
});

test("generator and dashboard inline scripts have valid syntax", () => {
  assertInlineScriptsCompile(fs.readFileSync(generatorPath, "utf8"));
  assertInlineScriptsCompile(buildDashboardHtml(demoPayload()));
});

test("generator and generated dashboard avoid browser persistence and folder APIs", () => {
  const generatorHtml = fs.readFileSync(generatorPath, "utf8");
  const dashboardHtml = buildDashboardHtml(demoPayload());
  for (const html of [generatorHtml, dashboardHtml]) {
    assert.doesNotMatch(html, /localStorage|sessionStorage|IndexedDB/);
    assert.doesNotMatch(
      html,
      /showDirectoryPicker|showOpenFilePicker|showSaveFilePicker/,
    );
  }
});

test("loaded normalized config is included in generated dashboard", () => {
  const payload = demoPayload();
  payload.config.salespeople.push({
    id: "ana",
    name: "Ana",
    status: "active",
    show_in_ranking: true,
    goal_reviews_per_month: 20,
  });
  const html = buildDashboardHtml(payload);
  assert.match(html, /"salespeople":\[\{"id":"ana"/);
});

test("generated dashboard preserves review audit fields and includes RC actions", () => {
  const input = demoPayload();
  input.reviews = [
    {
      audit_message: "A revisar",
      audit_status: "needs_review",
      excluded_from_kpis: true,
      exclusion_reason: "a revisar",
      publishedAtDate: "2026-05-01",
      reviewId: "audit-1",
      source_capture_ids: ["old"],
      stars: 4,
      text: "Reseña ficticia",
    },
  ];
  const html = buildDashboardHtml(input);
  const payload = readDashboardPayload(html);
  assert.equal(payload.reviews[0].audit_status, "needs_review");
  assert.equal(payload.reviews[0].excluded_from_kpis, true);
  assert.deepEqual(payload.reviews[0].source_capture_ids, ["old"]);
  assert.match(html, /Exportar ranking JPG/);
  assert.match(html, /canvas\.toBlob/);
  assert.match(html, /Editadas\/excluidas/);
  assert.match(html, /A revisar \/ posibles ausentes/);
  assert.match(html, /Incluir en ranking\/KPIs/);
});

test("ranking JPG filename is stable and contains no review data", () => {
  assert.equal(
    DashboardApp.rankingImageFileName("Tienda Démo / Centro", "month:2026-06"),
    "ranking_tienda_tienda-demo-centro_month-2026-06.jpg",
  );
});

test("generated dashboard contains global apply button and no per-row save", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /Aplicar todos los cambios/);
  assert.doesNotMatch(html, /data-action="save-person"/);
  assert.doesNotMatch(html, /id="save-goals"/);
});

test("config roundtrip applies name, aliases, goals and ranking changes", () => {
  const store = { id: "store-roundtrip" };
  const draft = ConfigCodec.parseConfig({
    config_type: "google_reviews_store_config",
    goals: {
      salesperson_default_reviews_per_month: 25,
      store_reviews_per_month: 300,
    },
    salespeople: [
      {
        aliases: ["ana", "anita"],
        goal_reviews_per_month: 30,
        id: "ana",
        name: "Ana García",
        show_in_ranking: true,
        status: "active",
      },
    ],
    schema_version: 1,
    store,
  });
  assert.equal(draft.goals.store_reviews_per_month, 300);
  assert.equal(draft.goals.salesperson_default_reviews_per_month, 25);
  assert.equal(draft.salespeople[0].name, "Ana García");
  assert.deepEqual(draft.salespeople[0].aliases, ["ana", "anita"]);
  assert.equal(draft.salespeople[0].goal_reviews_per_month, 30);
  assert.equal(draft.salespeople[0].show_in_ranking, true);

  const exportedText = DashboardConfig.exportConfigText(draft);
  assert.match(exportedText, /"store_reviews_per_month"\s*:\s*300/);
  assert.match(
    exportedText,
    /"salesperson_default_reviews_per_month"\s*:\s*25/,
  );
  assert.match(exportedText, /"id"\s*:\s*"ana"/);
  assert.match(exportedText, /"Ana García"/);
  assert.match(exportedText, /"anita"/);
});

test("show_in_ranking false is preserved on export without explicit apply", () => {
  const store = { id: "store-noranking" };
  const draft = ConfigCodec.parseConfig({
    config_type: "google_reviews_store_config",
    goals: {
      salesperson_default_reviews_per_month: 20,
      store_reviews_per_month: 200,
    },
    salespeople: [
      {
        aliases: ["bea"],
        goal_reviews_per_month: 20,
        id: "bea",
        name: "Bea",
        show_in_ranking: false,
        status: "active",
      },
    ],
    schema_version: 1,
    store,
  });
  assert.equal(draft.salespeople[0].show_in_ranking, false);
  const exportedText = DashboardConfig.exportConfigText(draft);
  assert.match(exportedText, /"show_in_ranking"\s*:\s*false/);
});

test("invalid config blocks apply and leaves previous config intact", () => {
  const store = { id: "store-invalid" };
  assert.throws(
    () =>
      ConfigCodec.parseConfig({
        config_type: "google_reviews_store_config",
        goals: {},
        salespeople: [
          {
            id: "ana",
            name: null,
            status: "active",
          },
        ],
        schema_version: 1,
        store,
      }),
    /texto/,
  );
});

test("safe store filenames preserve validation and identifier normalization", () => {
  assert.equal(StoreGenerator.safeStoreId("  José / Luis  "), "jose-luis");
  assert.equal(StoreGenerator.safeStoreId(" Àna--María__ "), "ana-maria__");
  assert.throws(() => StoreGenerator.safeStoreId(42), /texto no vacío/);
  assert.throws(() => StoreGenerator.safeStoreId("  "), /texto no vacío/);
  assert.throws(() => StoreGenerator.safeStoreId("漢字"), /caracteres válidos/);
});

test("createDefaultConfig defaults store goal to 200 and salesperson goal to 20", () => {
  const config = StoreGenerator.createDefaultConfig({ id: "store-demo" });
  assert.equal(config.goals.store_reviews_per_month, 200);
  assert.equal(config.goals.salesperson_default_reviews_per_month, 20);
});

test("generated dashboard without config embeds default salesperson goal of 20", () => {
  const payload = demoPayload();
  payload.config = undefined;
  const html = buildDashboardHtml(payload);
  const embedded = readDashboardPayload(html);
  assert.equal(embedded.config.goals.salesperson_default_reviews_per_month, 20);
  assert.equal(embedded.config.theme_id, "blue");
});

test("dashboard shows Google store metrics when reviewsCount and totalScore are present", () => {
  const payload = demoPayload();
  payload.store.reviewsCount = 2526;
  payload.store.totalScore = 4.6;
  const html = buildDashboardHtml(payload);
  const embedded = readDashboardPayload(html);
  assert.equal(embedded.store.reviewsCount, 2526);
  assert.equal(embedded.store.totalScore, 4.6);
  assert.match(html, /Total reseñas Google/);
  assert.match(html, /Puntuación Google/);
});

test("dashboard shows Google store metrics via legacy field names", () => {
  const payload = demoPayload();
  delete payload.store.reviewsCount;
  delete payload.store.totalScore;
  payload.store.totalReviewsGoogle = 1500;
  payload.store.totalScoreGoogle = 4.2;
  const html = buildDashboardHtml(payload);
  const embedded = readDashboardPayload(html);
  assert.equal(embedded.store.totalReviewsGoogle, 1500);
  assert.equal(embedded.store.totalScoreGoogle, 4.2);
  assert.match(html, /Total reseñas Google/);
  assert.match(html, /Puntuación Google/);
});

test("jpg and HTML ranking use offline translation keys and store metrics", () => {
  const payload = demoPayload();
  payload.store.reviewsCount = 100;
  payload.store.totalScore = 4.5;
  const html = buildDashboardHtml(payload);
  const jpg = dashboardRuntimeSources.dashboardAppSource
    .split("function drawRankingImage() {")[1]
    .split("function downloadRankingJpeg() {")[0];
  assert.match(jpg, /tr\("dash.brand"\)/);
  assert.match(jpg, /tr\("dash.ranking"\)/);
  assert.match(jpg, /tr\("jpg.snapshot"/);
  assert.match(jpg, /tr\("rank.legendTitle"\)/);
  assert.match(jpg, /rank\.band\.\$\{band\}/);
  assert.match(jpg, /summaryMetricsForDisplay\(/);
  assert.match(jpg, /DashboardI18n\.releaseFooter\(/);
  assert.match(html, /htmlTr\("rank.legend"\)/);
  assert.match(html, /Total reseñas Google/);
  assert.match(html, /Puntuación Google/);
  assert.match(html, /Google reviews dashboard/);
  assert.match(html, /Mitarbeiterrangliste/);
  assert.match(html, /Classement des commerciaux/);
  assert.match(html, /Dashboard Reseñas Google/);
});

test("jpg footer uses the same attribution as the dashboard", () => {
  const payload = demoPayload();
  const html = buildDashboardHtml(payload);
  assert.match(html, /DashboardI18n\.releaseInfo\(/);
  assert.match(html, /"release-footer"\)\.textContent = info\.footer/);
  const jpgSection = dashboardRuntimeSources.dashboardAppSource
    .split("function drawRankingImage() {")[1]
    .split("function downloadRankingJpeg() {")[0];
  assert.match(jpgSection, /DashboardI18n\.releaseFooter\(/);
  assert.doesNotMatch(jpgSection, /Válido hasta/);
  for (const locale of ConfigCodec.LOCALES) {
    const metadata = ReleaseMetadata.METADATA;
    assert.equal(
      DashboardI18n.releaseFooter(locale, metadata),
      DashboardI18n.releaseInfo(locale, metadata, "demo").footer,
    );
  }
});

test("googleStoreMetrics helper returns values from store, not from analysis", () => {
  assert.deepEqual(
    DashboardApp.googleStoreMetrics({
      reviewsCount: 2526,
      totalScore: 4.6,
    }),
    {
      total_reviews: 2526,
      total_score: 4.6,
    },
  );
  assert.deepEqual(
    DashboardApp.googleStoreMetrics({
      totalReviewsGoogle: 1500,
      totalScoreGoogle: 4.2,
    }),
    {
      total_reviews: 1500,
      total_score: 4.2,
    },
  );
  assert.deepEqual(DashboardApp.googleStoreMetrics({}), {
    total_reviews: null,
    total_score: null,
  });
  assert.deepEqual(
    DashboardApp.googleStoreMetrics({
      reviewsCount: 100,
      totalReviewsGoogle: 200,
    }),
    {
      total_reviews: 100,
      total_score: null,
    },
  );
});

test("sortedConfigPeopleForDisplay groups and sorts visually for config table", () => {
  const sort = DashboardApp.sortedConfigPeopleForDisplay;
  const people = [
    {
      id: "z-ignored-merged",
      name: "Zeta Ignorado",
      status: "ignored",
      merged_into: "ana",
    },
    {
      id: "a-active-out",
      name: "Ana Fuera",
      status: "active",
      show_in_ranking: false,
    },
    { id: "b-ignored", name: "Beta Ignorado", status: "ignored" },
    {
      id: "m-active-in",
      name: "Marta Activa",
      status: "active",
      show_in_ranking: true,
    },
    {
      id: "c-active-in",
      name: "Carlos Activo",
      status: "active",
      show_in_ranking: true,
    },
    {
      id: "n-active-out",
      name: "Nadia Fuera",
      status: "active",
      show_in_ranking: false,
    },
    {
      id: "d-ignored-merged",
      name: "Delta",
      status: "ignored",
      merged_into: "bea",
    },
    { id: "e-ignored", name: "Eva Absorta", status: "ignored" },
  ];
  const sorted = sort(people);
  const ids = sorted.map((p) => p.id);
  assert.deepEqual(ids, [
    "c-active-in",
    "m-active-in",
    "a-active-out",
    "n-active-out",
    "b-ignored",
    "e-ignored",
    "d-ignored-merged",
    "z-ignored-merged",
  ]);
});

test("sortedConfigPeopleForDisplay uses stable sort by name then id", () => {
  const sort = DashboardApp.sortedConfigPeopleForDisplay;
  const people = [
    { id: "c", name: "Ana", status: "active", show_in_ranking: true },
    { id: "b", name: "Ana", status: "active", show_in_ranking: true },
    { id: "a", name: "Ana", status: "active", show_in_ranking: true },
  ];
  const sorted = sort(people);
  assert.equal(sorted[0].id, "a");
  assert.equal(sorted[1].id, "b");
  assert.equal(sorted[2].id, "c");
});

test("generated dashboard config table uses data-person attributes not position", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /tr\[data-person\]/);
  assert.match(html, /data-field/);
});

test("parseConfig validates ignored with merged_into config correctly", () => {
  const config = ConfigCodec.parseConfig({
    config_type: "google_reviews_store_config",
    goals: {
      store_reviews_per_month: 200,
      salesperson_default_reviews_per_month: 20,
    },
    salespeople: [
      {
        id: "ana",
        name: "Ana",
        status: "active",
        aliases: ["ana"],
        show_in_ranking: true,
        goal_reviews_per_month: 20,
      },
      {
        id: "bea",
        name: "Bea",
        status: "ignored",
        aliases: ["bea"],
        merged_into: "ana",
      },
    ],
    schema_version: 1,
    store: { id: "store-demo" },
  });
  assert.equal(config.salespeople[0].status, "active");
  assert.equal(config.salespeople[1].status, "ignored");
  assert.equal(config.salespeople[1].merged_into, "ana");
});

test("generated dashboard contains goal status labels and legend", () => {
  const payload = demoPayload();
  const html = buildDashboardHtml(payload);
  for (const label of ["Crítico", "Riesgo", "Cerca", "Cumplido", "Excelente"]) {
    assert.match(html, new RegExp(label));
  }
  assert.match(html, /Semáforo/);
});

test("starsLabel helper returns safe values for valid and invalid inputs", () => {
  assert.equal(DashboardApp.starsLabel(5), "5★");
  assert.equal(DashboardApp.starsLabel(1), "1★");
  assert.equal(DashboardApp.starsLabel(4.5), "—");
  assert.equal(DashboardApp.starsLabel(undefined), "—");
  assert.equal(DashboardApp.starsLabel(null), "—");
  assert.equal(DashboardApp.starsLabel("nope"), "—");
  assert.equal(DashboardApp.starsLabel(NaN), "—");
});

test("generated dashboard does not contain direct review.stars render without guard", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.doesNotMatch(html, /review\.stars}★/);
  assert.match(html, /starsLabel/);
});

test("buildDashboardHtml inserts values with dollar-patterns literally", () => {
  const payload = demoPayload();
  const customSources = { ...dashboardRuntimeSources };
  customSources.configCodecSource = `// código con $& y $1 y $' y $$`;
  const html = StoreGenerator.buildDashboardHtml(payload, customSources);
  assert.match(html, /\$&/);
  assert.match(html, /\$1/);
  assert.match(html, /\$'/);
  assert.match(html, /\$\$/);
});

test("generated dashboard config actions show correct apply/export labels", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /Aplicar todos los cambios/);
  assert.match(
    html,
    /Exportar configuración también aplica antes los cambios pendientes/,
  );
});

test("generated dashboard contains Incluir en ranking checkbox label", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /Incluir en ranking\/KPIs/);
});

test("generated dashboard contains invalid publication-date warning behavior", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /invalidPublicationDateWarning/);
  assert.match(html, /Fechas de publicación a revisar/);
  assert.match(html, /Todo el rango importado/);
  assert.match(html, /no bloquea el informe/);
});

test("identified reviews allow new commercial and alias correction", () => {
  const people = [
    { id: "demo-active", name: "<Ana>", status: "active" },
    { id: "demo-ignored", name: "Ignorado", status: "ignored" },
  ];
  for (const classification of [
    "identified",
    "unidentified",
    "multiple",
    "outside_ranking",
  ]) {
    const html = DashboardApp.reviewAssignmentMarkup(
      { classification, computable: true, reviewId: 'demo-"review' },
      people,
    );
    assert.match(html, /data-action="create-from-review"/);
    assert.match(html, /data-action="assign-alias"/);
    assert.match(
      html,
      /data-review-key="review-64-65-6d-6f-2d-22-72-65-76-69-65-77"/,
    );
    assert.match(html, /&lt;Ana&gt;/);
    assert.doesNotMatch(html, /demo-ignored/);
  }
  for (const classification of [
    "excluded",
    "needs_review",
    "possible_disappeared",
  ]) {
    assert.equal(
      DashboardApp.reviewAssignmentMarkup(
        { classification, computable: false, reviewId: "demo-audit" },
        people,
      ),
      "—",
    );
  }
});

test("creating a second mentioned person preserves store count and removes individual credit", () => {
  const { config, store } = demoPayload();
  const first = DashboardConfig.createSalespersonFromAlias(config, {
    name: "Ana",
  });
  const review = {
    reviewId: "demo-multiple",
    publishedAtDate: "2026-06-20",
    stars: 5,
    text: "Ana y Pablo me atendieron.",
  };
  const analyze = (current) =>
    DashboardAnalytics.analyze({
      config: current,
      periodId: "all",
      reviews: [review],
      store,
    });
  const before = analyze(first);
  assert.equal(before.classified_reviews[0].classification, "identified");
  const second = DashboardConfig.createSalespersonFromAlias(first, {
    name: "Pablo",
  });
  const after = analyze(second);
  assert.equal(after.classified_reviews[0].classification, "multiple");
  assert.equal(after.classified_reviews[0].computable, true);
  assert.equal(
    after.ranking.reduce((sum, row) => sum + row.count, 0),
    0,
  );
});

test("review explorer contains its own accessible action feedback", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.match(html, /id="review-status"[^>]*role="status"/);
  assert.match(html, /"config-status", "review-status"/);
});

function documentFromDashboard(html) {
  const scripts = new Map();
  for (const match of html.matchAll(
    /<script id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    scripts.set(match[1], {
      tagName: "SCRIPT",
      textContent: match[2],
      hasAttribute: () => false,
    });
  }
  return { getElementById: (id) => scripts.get(id) };
}

test("portable dashboard rebuilds repeatedly without growing or capturing the live UI", () => {
  const payload = demoPayload();
  payload.reviews[0].text = "Texto </script> __DASHBOARD_TITLE__ con ñ";
  payload.config = DashboardConfig.createSalespersonFromAlias(payload.config, {
    name: "Ana",
  });
  const first = buildDashboardHtml(payload);
  const embedded = readDashboardPayload(first);
  const sources = StoreGenerator.runtimeSourcesFromDocument(
    documentFromDashboard(first),
  );
  const second = StoreGenerator.buildDashboardHtml(embedded, sources);
  const third = StoreGenerator.buildDashboardHtml(
    readDashboardPayload(second),
    StoreGenerator.runtimeSourcesFromDocument(documentFromDashboard(second)),
  );
  assert.equal(second, first);
  assert.equal(third, first);
  assert.deepEqual(readDashboardPayload(third), embedded);
  assertInlineScriptsCompile(third);
  assert.equal((third.match(/id="dashboard-shell"/g) || []).length, 1);
});

test("portable save preserves changed configuration and existing capture metadata", () => {
  const payload = demoPayload();
  payload.capture = { capture_id: "demo-capture" };
  const html = buildDashboardHtml(payload);
  const current = readDashboardPayload(html);
  current.config = DashboardConfig.createSalespersonFromAlias(current.config, {
    name: "Ana",
    aliases: ["Anita"],
  });
  const saved = StoreGenerator.buildDashboardHtml(
    current,
    StoreGenerator.runtimeSourcesFromDocument(documentFromDashboard(html)),
  );
  const reopened = readDashboardPayload(saved);
  assert.deepEqual(reopened.config, current.config);
  assert.deepEqual(reopened.capture, payload.capture);
  assert.deepEqual(reopened.reviews, current.reviews);
  assert.match(saved, /id="dashboard-save-confirm"/);
  assert.match(saved, /id="dashboard-save"/);
  assert.match(saved, /beforeunload/);
});

test("portable rebuild refuses missing runtime instead of saving incomplete HTML", () => {
  const doc = documentFromDashboard(buildDashboardHtml(demoPayload()));
  assert.throws(
    () =>
      StoreGenerator.runtimeSourcesFromDocument({
        getElementById: (id) =>
          id === "runtime-store-generator" ? null : doc.getElementById(id),
      }),
    /runtime-store-generator/,
  );
});

function localUpdateFixture() {
  const payload = demoPayload();
  payload.store.placeId = "demo-place";
  payload.capture = { capture_finished_at: "2026-06-20T10:00:00Z" };
  payload.reviews = [
    { reviewId: "same", stars: 5, text: "Bien" },
    { reviewId: "changed", stars: 3, text: "Antes" },
    { reviewId: "old", stars: 4, text: "Histórica" },
  ];
  const capture = {
    capture_finished_at: "2026-06-21T10:00:00Z",
    capture_id: "demo-new",
    store_id: "placeId:demo-place",
    source_file_name: "demo.jsonl",
    parse_complete: true,
    store: { id: "new-id", placeId: "demo-place" },
    reviews: [
      { reviewId: "same", stars: 5, text: "Bien" },
      { reviewId: "changed", stars: 4, text: "Después" },
      { reviewId: "new", stars: 5, text: "Nueva" },
    ],
  };
  return { payload, capture };
}

test("local snapshot stages without mutation and keeps missing rows in audit", () => {
  const { payload, capture } = localUpdateFixture();
  const before = JSON.stringify(payload);
  const staged = StoreGenerator.stageReviewUpdate(payload, capture);
  assert.equal(JSON.stringify(payload), before);
  assert.deepEqual(staged.counts, {
    added: 1,
    changed: 1,
    repeated: 1,
    unobserved: 1,
  });
  assert.equal(staged.payload.store.id, payload.store.id);
  assert.deepEqual(staged.payload.config, payload.config);
  assert.equal(staged.payload.capture.coverage_unverified, true);
  const missing = staged.payload.reviews.find((row) => row.reviewId === "old");
  assert.equal(missing.audit_status, "needs_review");
  assert.equal(missing.excluded_from_kpis, true);
  const reopened = readDashboardPayload(buildDashboardHtml(staged.payload));
  assert.equal(reopened.capture.coverage_unverified, true);
  assert.equal(reopened.reviews.length, 4);
});

test("local snapshot rejects conflicting identities, empty and older captures", () => {
  const { payload, capture } = localUpdateFixture();
  assert.throws(
    () =>
      StoreGenerator.stageReviewUpdate(payload, {
        ...capture,
        store: { id: payload.store.id, placeId: "other-demo" },
      }),
    /otra tienda/,
  );
  assert.throws(
    () =>
      StoreGenerator.stageReviewUpdate(payload, {
        ...capture,
        reviews: [],
      }),
    /vacía/,
  );
  assert.throws(
    () =>
      StoreGenerator.stageReviewUpdate(payload, {
        ...capture,
        capture_finished_at: "2026-06-19T10:00:00Z",
      }),
    /anterior/,
  );
});

test("JSONL export preserves provenance but new imports omit legacy identities", () => {
  const { payload, capture } = localUpdateFixture();
  capture.reviews[0].reviewIdSource = "local_hash";
  capture.reviews[0].excluded_from_kpis = true;
  capture.reviews[0].exclusion_reason = "excluida";
  capture.reviews[1].excluded_from_kpis = true;
  capture.reviews[1].exclusion_reason = "excluida";
  const next = StoreGenerator.stageReviewUpdate(payload, capture).payload;
  const text = StoreGenerator.exportCurrentReviews(next);
  assert.equal(JSON.parse(text.split("\n")[0]).reviewIdSource, "local_hash");
  const [reimported] = ApifyReviewImporter.importReviewFile({
    name: "demo.jsonl",
    text,
  });
  assert.equal(reimported.coverage_unverified, true);
  assert.equal(reimported.reviews.length, 2);
  assert.equal(reimported.missing_review_id_count, 1);
  assert.equal(reimported.reviews[0].reviewId, "changed");
  assert.equal(reimported.reviews[0].excluded_from_kpis, true);
  assert.equal(
    reimported.reviews.some((row) => row.reviewId === "old"),
    false,
  );
});

test("unverified coverage retains comparisons of eligible previous observations", () => {
  const { config } = demoPayload();
  const withAna = DashboardConfig.createSalespersonFromAlias(config, {
    name: "Ana",
  });
  const analysis = DashboardAnalytics.analyze({
    config: withAna,
    coverageUnverified: true,
    periodId: "month:2026-06",
    today: new Date("2026-06-25T12:00:00Z"),
    reviews: [
      { reviewId: "jun", publishedAtDate: "2026-06-10", stars: 5, text: "Ana" },
      { reviewId: "may", publishedAtDate: "2026-05-10", stars: 5, text: "Ana" },
    ],
  });
  assert.equal(analysis.previous.total, 1);
  assert.equal(analysis.previous.total_delta, 0);
  assert.equal(analysis.coverage.covered, false);
  assert.equal(analysis.coverage.unverified, true);
  assert.equal(analysis.ranking[0].previous_count, 1);
  assert.equal(analysis.ranking[0].count_delta, 0);
});

test("partial refresh preserves comparisons through importer, update, HTML and backup", () => {
  function capture(name, date, rows) {
    return ApifyReviewImporter.importReviewFile({
      name,
      text: rows
        .map(([reviewId, publishedAtDate]) =>
          JSON.stringify({
            placeId: "demo-comparison-place",
            title: "Tienda Demo",
            reviewId,
            publishedAtDate,
            scrapedAt: date,
            stars: 5,
            text: "Ana nos atendió",
          }),
        )
        .join("\n"),
    })[0];
  }
  const initial = capture("initial.jsonl", "2026-11-18T12:00:00Z", [
    ["demo-oct", "2026-10-19"],
    ["demo-nov1", "2026-11-01"],
    ["demo-nov17", "2026-11-17"],
  ]);
  const config = DashboardConfig.createSalespersonFromAlias(
    StoreGenerator.createDefaultConfig(initial.store),
    { name: "Ana" },
  );
  const payload = StoreCaptureSelector.selectedPayloadForCapture(
    [initial],
    initial.store_id,
    initial.capture_id,
    config,
  );
  const update = capture("partial.jsonl", "2026-11-28T12:00:00Z", [
    ["demo-nov17", "2026-11-17"],
    ["demo-nov17", "2026-11-17"],
    ["demo-nov27", "2026-11-27"],
  ]);
  const before = JSON.stringify(payload);
  const staged = StoreGenerator.stageIncrementalReviewUpdate(payload, update);
  assert.equal(JSON.stringify(payload), before);
  assert.equal(staged.payload.reviews.length, 4);
  assert.equal(staged.counts.repeated, 1);
  assert.equal(staged.counts.added, 1);
  const reopened = readDashboardPayload(buildDashboardHtml(staged.payload));
  const restored = StoreGenerator.parseDashboardBackup(
    StoreGenerator.exportDashboardBackup(reopened),
  );
  for (const candidate of [staged.payload, reopened, restored]) {
    assert.equal(candidate.capture.coverage_unverified, true);
    assert.equal(candidate.reviews.length, 4);
    for (const [periodId, total, previous, delta] of [
      ["last-30-days", 2, 2, 0],
      ["month:2026-11", 3, 1, 2],
      ["current-month", 0, 3, -3],
      ["all", 4, null, null],
    ]) {
      const result = DashboardAnalytics.analyze({
        config: candidate.config,
        reviews: candidate.reviews,
        periodId,
        today: new Date("2026-12-01T12:00:00Z"),
        coverageUnverified: candidate.capture.coverage_unverified,
      });
      assert.equal(result.total, total, periodId);
      assert.equal(result.previous?.total ?? null, previous, periodId);
      assert.equal(result.previous?.total_delta ?? null, delta, periodId);
      assert.equal(result.ranking[0].previous_count, previous, periodId);
      assert.equal(result.ranking[0].count_delta, delta, periodId);
      assert.equal(result.coverage.unverified, true);
    }
    assert.equal(
      candidate.reviews.find((row) => row.reviewId === "demo-oct").text,
      "Ana nos atendió",
    );
  }
  const replay = StoreGenerator.stageIncrementalReviewUpdate(
    staged.payload,
    update,
  );
  assert.equal(replay.replay, true);
  assert.deepEqual(replay.payload, staged.payload);
});

test("no eligible previous observations do not imply a verified zero", () => {
  const { config } = demoPayload();
  const withAna = DashboardConfig.createSalespersonFromAlias(config, {
    name: "Ana",
  });
  const current = {
    reviewId: "demo-current",
    publishedAtDate: "2026-06-10",
    stars: 5,
    text: "Ana",
  };
  const ineligible = [
    {
      ...current,
      reviewId: "demo-edited",
      publishedAtDate: "2026-05-10",
      is_edited: true,
    },
    {
      ...current,
      reviewId: "demo-excluded",
      publishedAtDate: "2026-05-11",
      excluded_from_kpis: true,
    },
    {
      ...current,
      reviewId: "demo-audit",
      publishedAtDate: "2026-05-12",
      audit_status: "needs_review",
    },
    {
      ...current,
      reviewId: "demo-invalid",
      publishedAtDate: "2026-05-13",
      stars: 0,
    },
  ];
  for (const coverageUnverified of [true, false]) {
    for (const reviews of [[current], [current, ...ineligible]]) {
      const analysis = DashboardAnalytics.analyze({
        config: withAna,
        coverageUnverified,
        periodId: "month:2026-06",
        today: new Date("2026-06-25T12:00:00Z"),
        reviews,
      });
      assert.equal(analysis.total, 1);
      assert.equal(analysis.previous, null);
      assert.equal(analysis.ranking[0].previous_count, null);
      assert.equal(analysis.ranking[0].count_delta, null);
    }
  }
});

test("excluded review stays excluded after absence, HTML roundtrip and reappearance", () => {
  const { payload, capture } = localUpdateFixture();
  payload.reviews[2].excluded_from_kpis = true;
  payload.reviews[2].exclusion_reason = "excluida manualmente";
  const missing = StoreGenerator.stageReviewUpdate(payload, capture).payload;
  const reopened = readDashboardPayload(buildDashboardHtml(missing));
  const next = StoreGenerator.stageReviewUpdate(reopened, {
    ...capture,
    capture_finished_at: "2026-06-22T10:00:00Z",
    reviews: [{ reviewId: "old", stars: 5, text: "Histórica" }],
  }).payload;
  const returned = next.reviews.find((row) => row.reviewId === "old");
  assert.equal(returned.audit_status, undefined);
  assert.equal(returned.excluded_from_kpis, true);
  assert.equal(returned.exclusion_reason, "excluida manualmente");
});

test("undated update cannot erase the last known capture date", () => {
  const { payload, capture } = localUpdateFixture();
  const undated = StoreGenerator.stageReviewUpdate(payload, {
    ...capture,
    capture_finished_at: null,
  }).payload;
  assert.equal(
    undated.capture.last_known_capture_finished_at,
    payload.capture.capture_finished_at,
  );
  assert.throws(
    () =>
      StoreGenerator.stageReviewUpdate(undated, {
        ...capture,
        capture_finished_at: "2026-06-19T10:00:00Z",
      }),
    /anterior/,
  );
});

test("local update rejects audit rows and conflicting duplicate observations", () => {
  const { payload } = localUpdateFixture();
  const row = { placeId: "demo-place", reviewId: "demo-1", stars: 5 };
  const [duplicates] = ApifyReviewImporter.importReviewFile({
    name: "demo.json",
    text: JSON.stringify([row, { ...row, stars: 1 }]),
  });
  assert.throws(
    () => StoreGenerator.stageReviewUpdate(payload, duplicates),
    /duplicados/,
  );
  const [audit] = ApifyReviewImporter.importReviewFile({
    name: "demo.json",
    text: JSON.stringify([{ ...row, audit_status: "needs_review" }]),
  });
  assert.throws(
    () => StoreGenerator.stageReviewUpdate(payload, audit),
    /auditoría/,
  );
  assert.throws(
    () =>
      ApifyReviewImporter.importReviewFile({
        name: "demo.json",
        text: JSON.stringify([{ ...row, store: { placeId: "other-demo" } }]),
      }),
    /identidad de tienda contradictoria/,
  );
});

test("local updates retain source history and reject files with no valid reviews", () => {
  const { payload, capture } = localUpdateFixture();
  payload.capture.capture_id = "old-capture";
  const first = StoreGenerator.stageReviewUpdate(payload, capture).payload;
  const same = first.reviews.find((row) => row.reviewId === "same");
  assert.deepEqual(same.source_capture_ids, [
    "old-capture",
    first.capture.capture_id,
  ]);
  assert.equal(first.source_files.length, 2);
  const second = StoreGenerator.stageReviewUpdate(first, capture).payload;
  assert.equal(second.source_files.length, 2);
  assert.throws(
    () =>
      StoreGenerator.stageReviewUpdate(first, {
        ...capture,
        reviews: [{ reviewId: "invalid" }],
      }),
    /estrellas válidas/,
  );
});

test("portable acquisition preferences allowlist numeric fields and never serialize token", () => {
  const payload = demoPayload();
  payload.config = ConfigCodec.parseConfig({
    ...payload.config,
    acquisition: {
      days: 60,
      maxReviews: 600,
      budget: 0.75,
      token: "synthetic-secret-not-for-export",
    },
  });
  assert.deepEqual(payload.config.acquisition, {
    days: 60,
    maxReviews: 600,
    budget: 0.75,
  });
  const html = buildDashboardHtml(payload);
  assert.doesNotMatch(html, /synthetic-secret-not-for-export/);
  const reopened = readDashboardPayload(html);
  assert.deepEqual(reopened.config.acquisition, payload.config.acquisition);
  assert.match(html, /id="api-token" type="password"/);
  assert.match(html, /id="api-target" readonly/);
  assert.throws(
    () =>
      ConfigCodec.parseConfig({
        ...payload.config,
        acquisition: { days: 0, maxReviews: 600, budget: 0.75 },
      }),
    /acquisition/,
  );
});

test("update confirmation is placed after preview and explains pending integration", () => {
  const html = buildDashboardHtml(demoPayload());
  assert.ok(
    html.indexOf('id="update-preview"') < html.indexOf('id="update-apply"'),
  );
  assert.match(html, /id="update-confirm-actions" hidden/);
  assert.match(html, /Identidad de tienda validada\. Actualización pendiente/);
  assert.match(html, /Resultados preparados, todavía no integrados/);
});

function incrementalFixture() {
  const { payload } = localUpdateFixture();
  payload.capture.capture_finished_at = "2026-11-26T18:00:00Z";
  payload.reviews = Array.from({ length: 30 }, (_, index) => ({
    reviewId: `old-${index}`,
    stars: 5,
    publishedAtDate: `2026-11-${String((index % 26) + 1).padStart(2, "0")}T12:00:00Z`,
    text: "Ana nos atendió",
  }));
  const acquisition = {
    origin: "apify",
    requestedStartAt: "2026-11-17T23:00:00Z",
    maxReviews: 600,
    budgetUsd: 0.75,
    costUsd: 0.1,
    limitReached: false,
    duplicates: 0,
    invalidDates: 0,
    outsideWindow: 0,
  };
  const capture = {
    capture_id: "demo-incremental",
    capture_finished_at: "2026-11-27T10:00:00Z",
    store: payload.store,
    store_id: "placeId:demo-place",
    source_file_name: "incremental.jsonl",
    parse_complete: true,
    acquisition,
    reviews: [
      ...payload.reviews.filter((row) => row.publishedAtDate >= "2026-11-18"),
      ...Array.from({ length: 6 }, (_, index) => ({
        reviewId: `new-${index}`,
        stars: 5,
        publishedAtDate: "2026-11-27T09:00:00Z",
        text: "Ana nos atendió",
      })),
    ],
  };
  return { payload, capture };
}

test("incremental short window preserves the monthly KPI and latest observation export", () => {
  const { payload, capture } = incrementalFixture();
  const before = JSON.stringify(payload);
  const staged = StoreGenerator.stageIncrementalReviewUpdate(payload, capture);
  assert.equal(JSON.stringify(payload), before);
  assert.deepEqual(staged.counts, {
    added: 6,
    changed: 0,
    repeated: 9,
    unobserved: 21,
    retained: 21,
    flagged: 0,
  });
  const reopened = readDashboardPayload(buildDashboardHtml(staged.payload));
  assert.equal(reopened.reviews.length, 36);
  assert.equal(reopened.capture.consolidation_mode, "incremental");
  const result = DashboardAnalytics.analyze({
    config: reopened.config,
    reviews: reopened.reviews,
    periodId: "all",
    today: new Date("2026-11-27T10:00:00Z"),
    coverageUnverified: true,
  });
  assert.equal(result.total, 36);
  assert.equal(result.previous, null);
  const exported = StoreGenerator.exportCurrentReviews(reopened);
  assert.equal(exported.split("\n").length, 15);
  const [reimported] = ApifyReviewImporter.importReviewFile({
    name: "incremental.jsonl",
    text: exported,
  });
  assert.equal(reimported.reviews.length, 15);
  assert.equal(reimported.coverage_unverified, true);
});

test("incremental update marks provisional absence without removing KPI and clears it on reappearance", () => {
  const { payload, capture } = incrementalFixture();
  const missing = {
    ...capture,
    reviews: capture.reviews.filter((row) => row.reviewId !== "old-20"),
  };
  const staged = StoreGenerator.stageIncrementalReviewUpdate(payload, missing);
  assert.equal(staged.counts.flagged, 1);
  const reopened = readDashboardPayload(buildDashboardHtml(staged.payload));
  const flagged = reopened.reviews.find((row) => row.reviewId === "old-20");
  assert.ok(flagged.absence_review_capture_id);
  assert.equal(flagged.excluded_from_kpis, undefined);
  assert.equal(flagged.audit_status, undefined);
  assert.equal(reopened.consolidation_summary.absence_review_count, 1);
  assert.equal(
    reopened.reviews.find((row) => row.reviewId === "old-0")
      .absence_review_capture_id,
    undefined,
  );
  const analysis = DashboardAnalytics.analyze({
    config: reopened.config,
    reviews: reopened.reviews,
    periodId: "all",
    coverageUnverified: true,
  });
  assert.equal(analysis.total, 36);
  const next = StoreGenerator.stageIncrementalReviewUpdate(reopened, {
    ...capture,
    capture_id: "demo-reappearance",
    capture_finished_at: "2026-11-28T10:00:00Z",
    reviews: capture.reviews.map((row) =>
      row.reviewId === "old-20"
        ? { ...row, stars: 4, responseFromOwnerText: "Gracias" }
        : row,
    ),
  });
  const returned = next.payload.reviews.find(
    (row) => row.reviewId === "old-20",
  );
  assert.equal(returned.stars, 4);
  assert.equal(returned.responseFromOwnerText, "Gracias");
  assert.equal(returned.absence_review_capture_id, undefined);
  assert.equal(next.counts.changed, 1);
  assert.equal(next.payload.reviews.length, 36);
});

test("incremental absence evidence is suppressed for limited or unknown captures", () => {
  const { payload, capture } = incrementalFixture();
  const missing = capture.reviews.filter((row) => row.reviewId !== "old-20");
  for (const acquisition of [
    undefined,
    { ...capture.acquisition, requestedStartAt: null },
    { ...capture.acquisition, limitReached: true },
    { ...capture.acquisition, invalidDates: 1 },
    { ...capture.acquisition, duplicates: 1 },
    { ...capture.acquisition, outsideWindow: 1 },
    { ...capture.acquisition, costUsd: 0.75 },
    { ...capture.acquisition, costUsd: null },
  ]) {
    const result = StoreGenerator.stageIncrementalReviewUpdate(payload, {
      ...capture,
      acquisition,
      reviews: missing,
    });
    assert.equal(result.counts.flagged, 0);
    assert.equal(result.payload.reviews.length, 36);
    assert.equal(
      result.payload.reviews.some((row) => row.absence_review_capture_id),
      false,
    );
  }
});

test("incremental update retains prior exclusions and does not revive legacy audit rows", () => {
  const { payload, capture } = incrementalFixture();
  payload.reviews[0].audit_status = "needs_review";
  payload.reviews[0].excluded_from_kpis = true;
  payload.reviews[1].is_edited = true;
  payload.reviews[1].excluded_from_kpis = true;
  payload.reviews[1].exclusion_reason = "editada";
  const result = StoreGenerator.stageIncrementalReviewUpdate(payload, capture);
  const retained = result.payload.reviews.find(
    (row) => row.reviewId === "old-0",
  );
  assert.equal(retained.audit_status, "needs_review");
  assert.equal(retained.excluded_from_kpis, true);
  const edited = result.payload.reviews.find((row) => row.reviewId === "old-1");
  assert.equal(edited.is_edited, true);
  assert.equal(edited.excluded_from_kpis, true);
  assert.equal(result.payload.consolidation_summary.needs_review_count, 1);
  assert.throws(
    () =>
      StoreGenerator.stageIncrementalReviewUpdate(result.payload, {
        ...capture,
        capture_finished_at: "2026-11-25T10:00:00Z",
      }),
    /anterior/,
  );
});

test("historical import is chronological, atomic and does not overwrite current observations", () => {
  const { payload, capture } = incrementalFixture();
  payload.capture.capture_id = "current";
  const base = StoreGenerator.stageIncrementalReviewUpdate(
    payload,
    capture,
  ).payload;
  const snapshot = JSON.stringify(base.capture);
  const older = {
    ...capture,
    capture_id: "old-file",
    capture_finished_at: "2026-10-10T10:00:00Z",
    reviews: [
      { reviewId: "old-20", stars: 1, text: "Old value" },
      { reviewId: "historic", stars: 3, text: "Older" },
    ],
  };
  const newer = {
    ...older,
    capture_id: "later-file",
    capture_finished_at: "2026-10-20T10:00:00Z",
    reviews: [{ reviewId: "historic", stars: 4, text: "Newer" }],
  };
  const result = StoreGenerator.stageHistoricalReviewImport(base, [
    older,
    newer,
  ]);
  assert.equal(JSON.stringify(base.capture), snapshot);
  assert.equal(result.payload.capture.capture_id, base.capture.capture_id);
  assert.equal(
    result.payload.capture.capture_finished_at,
    base.capture.capture_finished_at,
  );
  assert.equal(result.payload.reviews.length, 37);
  const historic = result.payload.reviews.find(
    (row) => row.reviewId === "historic",
  );
  assert.equal(historic.stars, 4);
  assert.equal(historic.historical_only, true);
  assert.equal(historic.first_observed_at, older.capture_finished_at);
  assert.equal(historic.last_observed_at, newer.capture_finished_at);
  assert.equal(
    result.payload.reviews.find((row) => row.reviewId === "old-20").stars,
    5,
  );
  const reopened = readDashboardPayload(buildDashboardHtml(result.payload));
  assert.equal(
    reopened.reviews.find((row) => row.reviewId === "historic").historical_only,
    true,
  );
  assert.equal(
    StoreGenerator.exportCurrentReviews(reopened).split("\n").length,
    15,
  );
  const again = StoreGenerator.stageHistoricalReviewImport(reopened, [
    newer,
    older,
  ]).payload;
  assert.equal(again.reviews.length, 37);
  assert.equal(again.source_files.length, reopened.source_files.length);
  assert.throws(
    () =>
      StoreGenerator.stageHistoricalReviewImport(reopened, [
        {
          ...newer,
          reviews: [{ ...newer.reviews[0], reviewId: "unexpected" }],
        },
      ]),
    /contenido incompatible/,
  );
  assert.throws(
    () =>
      StoreGenerator.stageHistoricalReviewImport(base, [
        older,
        { ...newer, store: { ...newer.store, placeId: "other" } },
      ]),
    /otra tienda/,
  );
  assert.throws(
    () =>
      StoreGenerator.stageHistoricalReviewImport(base, [
        { ...older, capture_finished_at: "2026-12-01T10:00:00Z" },
      ]),
    /anteriores/,
  );
});

test("later historical observation updates old-only row without replacing latest snapshot", () => {
  const { payload, capture } = incrementalFixture();
  payload.capture.capture_id = "current";
  const older = {
    ...capture,
    capture_id: "old-file",
    capture_finished_at: "2026-10-10T10:00:00Z",
    reviews: [{ reviewId: "historic", stars: 3, text: "Older" }],
  };
  const first = StoreGenerator.stageHistoricalReviewImport(payload, [
    older,
  ]).payload;
  const newer = {
    ...older,
    capture_id: "later-file",
    capture_finished_at: "2026-10-20T10:00:00Z",
    reviews: [{ reviewId: "historic", stars: 4, text: "Newer" }],
  };
  const second = StoreGenerator.stageHistoricalReviewImport(first, [newer]);
  assert.equal(second.counts.updated, 1);
  const review = second.payload.reviews.find(
    (row) => row.reviewId === "historic",
  );
  assert.equal(review.stars, 4);
  assert.equal(review.first_observed_at, older.capture_finished_at);
  assert.equal(review.last_observed_at, newer.capture_finished_at);
  assert.equal(review.source_capture_ids.length, 2);
  assert.equal(second.payload.capture.capture_id, payload.capture.capture_id);
  assert.throws(
    () =>
      StoreGenerator.stageHistoricalReviewImport(second.payload, [
        { ...newer, reviews: [{ ...newer.reviews[0], stars: 1 }] },
      ]),
    /contradictorias/,
  );
});

test("individual Google links include CID and embedded token for both supported ID families", () => {
  const store = { cid: "12345" };
  for (const token of [
    "CIHMDemoSyntheticToken123",
    "CAIQDemoSyntheticToken456789",
  ]) {
    const id = Buffer.concat([
      Buffer.from([10, token.length]),
      Buffer.from(token),
      Buffer.from([16, 1]),
    ]).toString("base64url");
    const expected =
      "https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1s" +
      id +
      "!2m1!1s0x0:0x3039!3m1!1s2@1:" +
      token +
      "%7C%7C";
    assert.equal(
      StoreGenerator.googleReviewUrl({ reviewId: id }, store),
      expected,
    );
    assert.equal(
      StoreGenerator.googleReviewUrl(
        { reviewId: id, reviewUrl: "https://example.test/evil" },
        store,
      ),
      expected,
    );
    const markup = DashboardApp.reviewGoogleLinkMarkup({ reviewId: id }, store);
    assert.ok(markup.includes(expected));
    assert.match(markup, /target="_blank" rel="noopener noreferrer"/);
    assert.equal(StoreGenerator.googleReviewUrl({ reviewId: id }), null);
    assert.equal(
      StoreGenerator.googleReviewUrl(
        { reviewId: id },
        { cid: (2n ** 64n).toString() },
      ),
      null,
    );
    for (const review of [
      { reviewId: id, reviewIdSource: "local_hash" },
      { reviewId: "ChIJ" + "DemoSyntheticPlaceId123456789" },
      { reviewId: id + "?redirect=evil" },
      { reviewId: id + '" onclick="alert(1)' },
      { reviewId: id + "/../" },
      { reviewId: "local-hash" },
      { reviewId: "javascript:alert(1)" },
      {},
    ]) {
      assert.equal(StoreGenerator.googleReviewUrl(review, store), null);
      assert.doesNotMatch(
        DashboardApp.reviewGoogleLinkMarkup(review, store),
        /<a\b/,
      );
    }
  }
});

test("absence evaluation distinguishes zero alerts from unavailable evidence", () => {
  const { payload, capture } = incrementalFixture();
  const evaluated = StoreGenerator.stageIncrementalReviewUpdate(
    payload,
    capture,
  );
  assert.match(
    evaluated.payload.capture.absence_evaluation,
    /reseñas previas comparables; 0 posibles ausencias/,
  );
  const limited = StoreGenerator.stageIncrementalReviewUpdate(payload, {
    ...capture,
    acquisition: { ...capture.acquisition, limitReached: true },
  });
  assert.match(
    limited.payload.capture.absence_evaluation,
    /No evaluadas: límite/,
  );
  assert.equal(limited.counts.flagged, 0);
  const unknown = StoreGenerator.stageIncrementalReviewUpdate(payload, {
    ...capture,
    acquisition: undefined,
  });
  assert.match(
    unknown.payload.capture.absence_evaluation,
    /No evaluadas: ventana/,
  );
});

test("portable backup restores incremental history, audit and configuration with current runtime", () => {
  const { payload, capture } = incrementalFixture();
  payload.capture.capture_id = "current";
  payload.capture.consolidation_mode = "single";
  payload.reviews[0].audit_status = "needs_review";
  payload.reviews[0].excluded_from_kpis = true;
  payload.config.metadata = { token: "private-demo-token" };
  const missing = {
    ...capture,
    reviews: capture.reviews.filter((row) => row.reviewId !== "old-20"),
  };
  const next = StoreGenerator.stageIncrementalReviewUpdate(
    payload,
    missing,
  ).payload;
  next.reviews[0].reviewerName = "Private demo";
  next.source_files.at(-1).token = "private-demo-token";
  next.capture.acquisition.token = "private-demo-token";
  const text = StoreGenerator.exportDashboardBackup(next);
  assert.doesNotMatch(text, /private-demo-token|reviewerName|Private demo/);
  const restored = StoreGenerator.parseDashboardBackup(text);
  assert.equal(restored.reviews.length, 36);
  assert.equal(restored.capture.capture_id, next.capture.capture_id);
  assert.deepEqual(restored.config.salespeople, next.config.salespeople);
  assert.equal(restored.consolidation_summary.needs_review_count, 1);
  assert.equal(restored.consolidation_summary.absence_review_count, 1);
  const reopened = readDashboardPayload(buildDashboardHtml(restored));
  assert.deepEqual(reopened.reviews, restored.reviews);
  assert.equal(
    StoreGenerator.exportCurrentReviews(reopened).split("\n").length,
    14,
  );
  assert.throws(
    () => ApifyReviewImporter.importReviewFile({ name: "backup.json", text }),
    /restaura esta copia/,
  );
  const parsed = JSON.parse(text);
  parsed.payload.reviews.push(parsed.payload.reviews[0]);
  assert.throws(
    () => StoreGenerator.parseDashboardBackup(JSON.stringify(parsed)),
    /duplicados/,
  );
  parsed.payload.reviews.pop();
  parsed.payload.config.store = { id: "other", placeId: "other" };
  assert.throws(
    () => StoreGenerator.parseDashboardBackup(JSON.stringify(parsed)),
    /otra tienda/,
  );
  parsed.schema_version = 2;
  assert.throws(
    () => StoreGenerator.parseDashboardBackup(JSON.stringify(parsed)),
    /versión/,
  );
});

test("incremental update rejects ambiguous conflicting observations atomically", () => {
  const { payload, capture } = incrementalFixture();
  const previous = StoreGenerator.stageIncrementalReviewUpdate(
    payload,
    capture,
  ).payload;
  const before = JSON.stringify(previous);
  const row = capture.reviews[0];
  for (const date of [null, capture.capture_finished_at]) {
    assert.throws(
      () =>
        StoreGenerator.stageIncrementalReviewUpdate(previous, {
          ...capture,
          capture_finished_at: date,
          reviews: [{ ...row, stars: row.stars === 1 ? 5 : 1 }],
        }),
      date === null ? /fecha posterior fiable/ : /contenido incompatible/,
    );
  }
  assert.equal(JSON.stringify(previous), before);
  const repeated = StoreGenerator.stageIncrementalReviewUpdate(previous, {
    ...capture,
    capture_finished_at: null,
    reviews: [row],
  });
  assert.equal(
    repeated.payload.reviews.find((review) => review.reviewId === row.reviewId)
      .last_observed_at,
    capture.capture_finished_at,
  );
});

test("new dashboards default to blue and existing configurations retain their theme", () => {
  const payload = demoPayload();
  assert.equal(payload.config.theme_id, "blue");
  for (const theme_id of ["blue", "yellow", "green", "warm-orange", "violet"]) {
    const config = { ...payload.config, theme_id };
    const html = buildDashboardHtml({ ...payload, config });
    assert.equal(readDashboardPayload(html).config.theme_id, theme_id);
  }
  const legacy = { ...payload.config };
  delete legacy.theme_id;
  assert.equal(
    readDashboardPayload(buildDashboardHtml({ ...payload, config: legacy }))
      .config.theme_id,
    undefined,
  );
});

test("documented fictional demo imports and renders with stable expected KPIs", () => {
  const demoDir = path.join(repoRoot, "docs", "demo");
  const text = fs.readFileSync(path.join(demoDir, "reviews.jsonl"), "utf8");
  const [capture, ...others] = ApifyReviewImporter.importReviewFile({
    id: "demo-fictional-capture",
    name: "reviews.jsonl",
    lastModified: Date.UTC(2026, 10, 28),
    text,
  });
  assert.equal(others.length, 0);
  assert.equal(capture.parse_complete, true);
  assert.equal(capture.row_count, 7);
  assert.equal(capture.conflicting_duplicate_count ?? 0, 0);
  const config = ConfigCodec.parseConfig(
    JSON.parse(fs.readFileSync(path.join(demoDir, "config.json"), "utf8")),
  );
  assert.equal(config.store.id, capture.store.id);
  const analysis = DashboardAnalytics.analyze({
    config,
    reviews: capture.reviews,
    periodId: "all",
    today: new Date(2026, 10, 28),
  });
  assert.equal(analysis.total, 5);
  assert.equal(analysis.average_stars, 3.8);
  assert.equal(analysis.low_star_count, 2);
  assert.equal(analysis.edited_count, 1);
  assert.equal(analysis.excluded_count, 2);
  assert.deepEqual(analysis.ranking.map((row) => [row.id, row.count]).sort(), [
    ["ana", 1],
    ["carlos", 1],
    ["pablo", 0],
  ]);
  assert.deepEqual(
    analysis.classified_reviews.map((row) => row.classification).sort(),
    [
      "excluded",
      "excluded",
      "identified",
      "identified",
      "multiple",
      "unidentified",
      "unidentified",
    ],
  );
  const html = buildDashboardHtml({
    store: capture.store,
    config,
    reviews: capture.reviews,
  });
  assertInlineScriptsCompile(html);
  const restored = readDashboardPayload(html);
  assert.equal(restored.reviews.length, 7);
  assert.equal(restored.config.store.id, config.store.id);
});

test("fictional acceptance demo preserves partial updates and history on restore", () => {
  const demoDir = path.join(repoRoot, "docs", "demo");
  const load = (name) =>
    ApifyReviewImporter.importReviewFile({
      id: name,
      name,
      text: fs.readFileSync(path.join(demoDir, name), "utf8"),
    })[0];
  const capture = load("reviews.jsonl");
  const config = ConfigCodec.parseConfig(
    JSON.parse(fs.readFileSync(path.join(demoDir, "config.json"), "utf8")),
  );
  const initial = StoreCaptureSelector.selectedPayloadForCapture(
    [capture],
    capture.store_id,
    capture.capture_id,
    config,
  );
  const updated = StoreGenerator.stageIncrementalReviewUpdate(
    initial,
    load("update.jsonl"),
  ).payload;
  const historic = StoreGenerator.stageHistoricalReviewImport(updated, [
    load("history.jsonl"),
  ]).payload;
  const restored = StoreGenerator.parseDashboardBackup(
    StoreGenerator.exportDashboardBackup(historic),
  );
  const check = (payload, rows, total, average, ana, pablo) => {
    const result = DashboardAnalytics.analyze({
      config: payload.config,
      periodId: "all",
      reviews: payload.reviews,
    });
    assert.equal(payload.reviews.length, rows);
    assert.equal(result.total, total);
    assert.equal(result.average_stars, average);
    assert.equal(result.excluded_count, 2);
    assert.equal(result.low_star_count, 2);
    assert.deepEqual(result.ranking.map((row) => [row.id, row.count]).sort(), [
      ["ana", ana],
      ["carlos", 1],
      ["pablo", pablo],
    ]);
  };
  check(initial, 7, 5, 3.8, 1, 0);
  check(updated, 8, 6, 3.83, 1, 1);
  check(historic, 9, 7, 4, 2, 1);
  check(restored, 9, 7, 4, 2, 1);
  assert.equal(restored.capture.capture_id, updated.capture.capture_id);
  assert.deepEqual(restored.config.salespeople, updated.config.salespeople);
  assert.equal(
    StoreGenerator.exportCurrentReviews(restored).trim().split("\n").length,
    2,
  );
  const html = buildDashboardHtml(restored);
  assertInlineScriptsCompile(html);
  check(readDashboardPayload(html), 9, 7, 4, 2, 1);
});
