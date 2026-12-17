const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ConfigCodec = require("../app/assets/configCodec.js");
const DashboardAnalytics = require("../app/assets/dashboardAnalytics.js");
const I18n = require("../app/assets/dashboardI18n.js");
const Generator = require("../app/assets/storeGenerator.js");

test("offline catalogue covers every annotated static key in both templates", () => {
  for (const file of [
    "generator/generar_dashboard.template.html",
    "templates/storeDashboard.template.html",
  ]) {
    const html = fs.readFileSync(
      path.resolve(__dirname, "../app", file),
      "utf8",
    );
    for (const match of html.matchAll(
      /data-i18n(?:-aria-label|-placeholder)?="([^"]+)"/g,
    )) {
      assert.ok(I18n.keys.includes(match[1]), match[1]);
      for (const locale of ConfigCodec.LOCALES) {
        assert.notEqual(I18n.t(locale, match[1]), match[1]);
        assert.ok(I18n.t(locale, match[1]).trim());
      }
    }
  }
  assert.equal(I18n.t("en", "reviews"), "Reviews");
  assert.equal(I18n.t("de-DE", "reviews"), "Rezensionen");
  assert.equal(I18n.t("fr-FR", "reviews"), "Avis");
  assert.equal(I18n.t("unknown", "reviews"), "Reseñas");
  assert.equal(I18n.t("en", "kpi.missing", { count: 2 }), "2 possibly missing");
  assert.equal(I18n.t("en", "__proto__"), "__proto__");
});

test("INE credit preserves source date and selection across all locales", () => {
  for (const locale of ConfigCodec.LOCALES) {
    const credit = I18n.t(locale, "release.namesCredit");
    assert.match(credit, /INE/);
    assert.match(credit, /01\/01\/2025/);
    assert.match(credit, /23[/.]04[/.]2026/);
    assert.match(credit, /113/);
  }
  for (const file of [
    "generator/generar_dashboard.template.html",
    "templates/storeDashboard.template.html",
  ]) {
    const html = fs.readFileSync(
      path.resolve(__dirname, "../app", file),
      "utf8",
    );
    assert.ok(html.includes(I18n.t("es-ES", "release.namesCredit")));
    assert.match(html, /creativecommons\.org\/licenses\/by\/4\.0\//);
    assert.match(html, /creativecommons\.org\/licenses\/by\/3\.0\/de\//);
  }
});

test("locale preference is optional and survives config and full backup", () => {
  const store = { id: "demo-locale", placeId: "demo-place" };
  const config = Generator.createDefaultConfig(store);
  assert.equal(ConfigCodec.parseConfig(config).ui_locale, undefined);
  for (const ui_locale of ConfigCodec.LOCALES) {
    const normalized = ConfigCodec.parseConfig({ ...config, ui_locale });
    assert.equal(
      ConfigCodec.parseConfig(ConfigCodec.exportConfig(normalized)).ui_locale,
      ui_locale,
    );
    const payload = {
      store,
      config: normalized,
      capture: { capture_id: "demo-capture", consolidation_mode: "single" },
      reviews: [{ reviewId: "demo-review", stars: 5, text: "Texto original" }],
      source_files: [],
    };
    const restored = Generator.parseDashboardBackup(
      Generator.exportDashboardBackup(payload),
    );
    assert.equal(restored.config.ui_locale, ui_locale);
    assert.deepEqual(restored.reviews, payload.reviews);
  }
  assert.equal(
    ConfigCodec.parseConfig({ ...config, ui_locale: "__proto__" }).ui_locale,
    "es-ES",
  );
});

test("changing the interface locale does not change review analysis", () => {
  const store = { id: "demo-locale", placeId: "demo-place" };
  const base = Generator.createDefaultConfig(store);
  const reviews = [
    { reviewId: "demo-review-1", stars: 2, text: "Texto original" },
    { reviewId: "demo-review-2", stars: 5, text: "Otra reseña" },
  ];
  const expected = DashboardAnalytics.analyze({
    config: base,
    periodId: "all",
    reviews,
  });
  for (const ui_locale of ConfigCodec.LOCALES) {
    assert.deepEqual(
      DashboardAnalytics.analyze({
        config: { ...base, ui_locale },
        periodId: "all",
        reviews,
      }),
      expected,
      ui_locale,
    );
  }
});

test("all five themes preserve analysis and have localized labels", () => {
  const store = { id: "demo-theme", placeId: "demo-place" };
  const config = Generator.createDefaultConfig(store);
  const reviews = [{ reviewId: "demo-review", stars: 5, text: "Demo" }];
  const expected = DashboardAnalytics.analyze({
    config,
    periodId: "all",
    reviews,
  });
  assert.equal(ConfigCodec.THEME_IDS.length, 5);
  for (const theme_id of ConfigCodec.THEME_IDS) {
    assert.deepEqual(
      DashboardAnalytics.analyze({
        config: { ...config, theme_id },
        periodId: "all",
        reviews,
      }),
      expected,
    );
    for (const locale of ConfigCodec.LOCALES) {
      const key = "theme." + theme_id;
      assert.ok(I18n.keys.includes(key));
      assert.notEqual(I18n.t(locale, key), key);
    }
    const restored = Generator.parseDashboardBackup(
      Generator.exportDashboardBackup({
        store,
        config: { ...config, theme_id },
        capture: { capture_id: "demo-theme", consolidation_mode: "single" },
        reviews,
        source_files: [],
      }),
    );
    assert.equal(restored.config.theme_id, theme_id);
  }
});

test("period labels change only presentation and static translation uses text nodes", () => {
  assert.equal(I18n.periodLabel("en", { id: "last-30-days" }), "Last 30 days");
  assert.equal(
    I18n.periodLabel("de-DE", { id: "month:2026-11" }),
    "November 2026",
  );
  const element = { textContent: "", getAttribute: () => "reviews" };
  const doc = {
    documentElement: {},
    querySelectorAll: (selector) =>
      selector === "[data-i18n]" ? [element] : [],
  };
  I18n.applyStatic(doc, "fr-FR");
  assert.equal(doc.documentElement.lang, "fr-FR");
  assert.equal(element.textContent, "Avis");
});

test("ranking legend preserves bands and ranges in all interface languages", () => {
  const App = require("../app/assets/dashboardApp.js");
  const baseline = App.rankingLegendItems();
  assert.equal(baseline[0].label, "Crítico");
  for (const locale of ConfigCodec.LOCALES) {
    const items = App.rankingLegendItems(locale);
    assert.deepEqual(
      items.map(({ band, range }) => ({ band, range })),
      baseline.map(({ band, range }) => ({ band, range })),
    );
    for (const item of items) {
      assert.equal(item.label, I18n.t(locale, "rank.band." + item.band));
    }
  }
  assert.equal(App.rankingLegendItems("en")[0].label, "Critical");
  assert.equal(App.rankingLegendItems("de-DE")[4].label, "Ausgezeichnet");
  assert.equal(
    I18n.t("fr-FR", "rank.top", { shown: 3, total: 8 }),
    "Top 3 sur 8 conseillers",
  );
});

test("all translation keys have matching interpolation tokens in every locale", () => {
  const tokens = (message) =>
    [...message.matchAll(/\{[a-zA-Z_][a-zA-Z_0-9]*\}/g)]
      .map((match) => match[0])
      .sort();
  for (const key of I18n.keys) {
    const baseline = tokens(I18n.t("es-ES", key));
    for (const locale of ConfigCodec.LOCALES) {
      const message = I18n.t(locale, key);
      assert.notEqual(message, key);
      assert.deepEqual(tokens(message), baseline, key + " / " + locale);
    }
  }
});

test("configuration feedback preserves literal user values in all locales", () => {
  const name = '<Ana> {target} "demo"';
  const target = "demo-target";
  for (const locale of ConfigCodec.LOCALES) {
    const message = I18n.t(locale, "status.merged", { name, target });
    assert.ok(message.includes(name));
    assert.ok(message.includes(target));
    assert.notEqual(message, "status.merged");
  }
  assert.equal(I18n.t("en", "status.applied"), "Changes applied.");
});

test("API progress and result messages preserve counts, costs and coverage", () => {
  const file = {
    rowCount: 1234,
    cost: 0.12345,
    requestedWindowKnown: false,
    limitReached: true,
    duplicates: 2,
    invalidDates: 1,
    outsideWindow: 3,
  };
  const before = JSON.stringify(file);
  const en = I18n.apiUpdateResult("en", file);
  assert.match(en, /1,234 rows · cost: 0\.12345 USD/);
  assert.match(en, /Google coverage unverified/);
  assert.match(en, /Original window unverified/);
  assert.match(en, /Review limit reached/);
  assert.match(en, /Repeated IDs: 2/);
  assert.match(en, /Invalid dates: 1/);
  assert.match(en, /Outside the window: 3/);
  const de = I18n.apiUpdateResult("de-DE", file);
  assert.match(de, /1\.234 Zeilen · Kosten: 0,12345 USD/);
  assert.equal(JSON.stringify(file), before);
  assert.match(
    I18n.apiUpdateResult("en", { ...file, cost: null }),
    /not reported/,
  );
  assert.equal(
    I18n.apiProgressMessage("en", {
      phase: "download",
      loaded: 1000,
      total: 2000,
    }),
    "Downloading reviews: 1,000 of 2,000.",
  );
  assert.equal(
    I18n.apiProgressMessage("fr-FR", { phase: "validating" }),
    "Validation du lot téléchargé…",
  );
});

test("generator API preview and result localize without altering store data", () => {
  const store = { title: "<Store> {address}", address: "Synthetic address" };
  const file = {
    rowCount: 1234,
    cost: 0.125,
    requestedWindowKnown: false,
    limitReached: true,
    duplicates: 2,
    invalidDates: 1,
    outsideWindow: 3,
  };
  const before = JSON.stringify({ store, file });
  assert.equal(
    I18n.apiGeneratorPreview("en", store, file),
    "<Store> {address} · Synthetic address · 1,234 reviews · cost: 0.12500 USD",
  );
  assert.match(
    I18n.apiGeneratorPreview("de-DE", {}, { ...file, cost: null }),
    /Geschäft · Adresse nicht angegeben · 1\.234 Rezensionen · Kosten: nicht angegeben/,
  );
  const result = I18n.apiUpdateResult("en", file, "api.generatorResult");
  assert.match(result, /Confirm store and use reviews/);
  assert.match(result, /Google coverage is not guaranteed/);
  assert.match(result, /Original window unverified/);
  assert.match(result, /Review limit reached/);
  assert.match(result, /Repeated IDs: 2/);
  assert.match(result, /Invalid dates: 1/);
  assert.match(result, /Outside the window: 3/);
  assert.equal(JSON.stringify({ store, file }), before);
});

test("generator labels keep identifiers and source values literal", () => {
  const option = {
    store: { title: "<Demo> {count}", address: "Synthetic address" },
    store_id: "demo-store",
    row_count: 1234,
  };
  const capture = {
    source_file_name: "demo {count}.jsonl",
    row_count: 1234,
    capture_finished_at: "2026-11-28T10:00:00Z",
  };
  const before = JSON.stringify({ option, capture });
  assert.equal(
    I18n.generatorStoreLabel("en", option),
    "<Demo> {count} · Synthetic address · demo-store · 1,234 reviews",
  );
  assert.equal(
    I18n.generatorCaptureLabel("de-DE", capture),
    "demo {count}.jsonl · 1.234 Rezensionen · 2026-11-28T10:00:00Z",
  );
  assert.equal(JSON.stringify({ option, capture }), before);
  assert.equal(I18n.generatorReviewCount("en", 1), "1 review");
});

test("generator diagnostics translate only exact known messages", () => {
  const known = "La captura contiene duplicados con datos incompatibles.";
  assert.equal(
    I18n.generatorDiagnostic("en", known),
    "The snapshot contains duplicates with incompatible data.",
  );
  assert.equal(I18n.generatorDiagnostic("de-DE", known + " X"), known + " X");
  assert.equal(I18n.generatorDiagnostic("fr-FR", null), "");
  assert.equal(
    I18n.t("en", "gen.downloaded", { name: "demo {count}.html" }),
    "Downloaded: demo {count}.html",
  );
});

test("known diagnostics are localized without rewriting original errors", () => {
  const original = "La captura es anterior a la actual";
  assert.equal(
    I18n.diagnostic("en", original),
    "The snapshot is older than the current one",
  );
  assert.equal(I18n.diagnostic("es-ES", original), original);
  assert.equal(
    I18n.generatorDiagnostic("en", "Introduce tu token personal de Apify."),
    "Enter your personal Apify token.",
  );
  const pretranslated = I18n.t("en", "api.invalidRunId");
  assert.equal(
    I18n.diagnostic("de-DE", pretranslated),
    I18n.t("de-DE", "api.invalidRunId"),
  );
  for (const unknown of [
    "HTTP 403",
    "External <detail> {name}",
    original + ".",
  ]) {
    for (const locale of ConfigCodec.LOCALES) {
      assert.equal(I18n.diagnostic(locale, unknown), unknown);
    }
  }
});

test("config validation preserves original paths and arbitrary values", () => {
  const config = Generator.createDefaultConfig({ id: "demo-store" });
  config.salespeople = [{ id: "demo", name: "Demo", status: "<x> {value}" }];
  assert.throws(
    () => ConfigCodec.parseConfig(config),
    (error) => {
      const original = "salespeople[0].status: estado no válido: <x> {value}";
      assert.equal(error.message, original);
      assert.equal(I18n.diagnostic("es-ES", error), original);
      assert.equal(
        I18n.diagnostic("en", error),
        "salespeople[0].status: invalid status: <x> {value}",
      );
      assert.equal(
        I18n.diagnostic("de-DE", error),
        "salespeople[0].status: ungültiger Status: <x> {value}",
      );
      assert.equal(error.message, original);
      return error instanceof ConfigCodec.ConfigValidationError;
    },
  );
});

test("import errors preserve file names, parser details and row locators", () => {
  const Importer = require("../app/assets/apifyReviewImporter.js");
  const name = "demo: JSON no válido ({detail}).jsonl";
  assert.throws(
    () => Importer.importReviewFile({ name, text: "null" }),
    (error) => {
      assert.equal(error.message, name + ": línea 1 debe ser un objeto");
      assert.equal(
        I18n.generatorDiagnostic("en", error),
        name + ": line 1 must be an object",
      );
      assert.equal(
        I18n.diagnostic("fr-FR", error),
        name + ": ligne 1 doit être un objet",
      );
      return true;
    },
  );
  assert.throws(
    () => Importer.importReviewFile({ name, text: "!" }),
    (error) => {
      const detail = error.diagnosticContext.detail;
      assert.equal(
        I18n.diagnostic("en", error),
        name + ": Invalid JSONL on line 1 " + detail.slice(detail.indexOf("(")),
      );
      return true;
    },
  );
  const unknown = new Error("demo: external {detail}");
  assert.equal(I18n.diagnostic("en", unknown), unknown.message);
});

test("release metadata is localized without changing attribution or identity", () => {
  const { METADATA } = require("../app/assets/releaseMetadata.js");
  const before = JSON.stringify(METADATA);
  const fingerprint = "0123456789abcdef";
  const en = I18n.releaseInfo("en", METADATA, fingerprint);
  assert.equal(en.channel, "Stable version");
  assert.equal(en.fingerprint, fingerprint);
  assert.equal(
    en.footer,
    [
      METADATA.appName,
      "v" + METADATA.version,
      METADATA.revision,
      METADATA.authorLine,
      "Stable version",
    ].join(" · "),
  );
  for (const locale of ConfigCodec.LOCALES) {
    const info = I18n.releaseInfo(locale, METADATA, fingerprint);
    assert.equal(info.changes.length, METADATA.changes.length);
    assert.equal(info.fingerprint, fingerprint);
    assert.equal(
      info.channel,
      I18n.t(locale, "release.usage"),
    );
    assert.ok(info.footer.includes(METADATA.revision));
    assert.ok(info.footer.includes(METADATA.authorLine));
    for (const [index, change] of METADATA.changes.entries()) {
      const key = I18n.keys.find(
        (key) =>
          key.startsWith("release.change.") && I18n.t("es-ES", key) === change,
      );
      assert.ok(key, change);
      assert.equal(info.changes[index], I18n.t(locale, key));
    }
  }
  const candidate = {
    ...METADATA,
    channel: "Candidato v0.3.0",
    usageLabel: "Candidato v0.3.0",
  };
  const candidateInfo = I18n.releaseInfo("en", candidate, fingerprint);
  assert.equal(candidateInfo.channel, "Candidate v0.3.0");
  assert.ok(candidateInfo.footer.includes("Candidate v0.3.0"));
  const unknown = { ...METADATA, changes: ["Original unknown note"] };
  assert.deepEqual(
    I18n.releaseInfo("de-DE", unknown, fingerprint).changes,
    unknown.changes,
  );
  assert.equal(JSON.stringify(METADATA), before);
});

test("enabled locales have direct catalogue coverage without fallback", () => {
  for (const locale of ConfigCodec.LOCALES) {
    assert.deepEqual(I18n.catalogCoverage(locale), { missing: [], extra: [] });
  }
  assert.deepEqual(I18n.catalogCoverage("xx-XX"), {
    missing: [...I18n.keys],
    extra: [],
  });
  assert.equal(I18n.t("xx-XX", "reviews"), I18n.t("es-ES", "reviews"));
});

test("both locale selectors expose exactly the supported locales", () => {
  for (const [file, id] of [
    ["generator/generar_dashboard.template.html", "generator-locale"],
    ["templates/storeDashboard.template.html", "locale-select"],
  ]) {
    const html = fs.readFileSync(
      path.resolve(__dirname, "../app", file),
      "utf8",
    );
    const selector = html
      .split('<select id="' + id + '">')[1]
      .split("</select>")[0];
    const values = [...selector.matchAll(/<option value="([^"]+)"/g)].map(
      (match) => match[1],
    );
    assert.deepEqual(values, [...ConfigCodec.LOCALES], file);
  }
});

test("literal runtime translation keys are present in the catalogue", () => {
  for (const file of [
    "assets/dashboardApp.js",
    "generator/generar_dashboard.template.html",
  ]) {
    const source = fs.readFileSync(
      path.resolve(__dirname, "../app", file),
      "utf8",
    );
    for (const match of source.matchAll(/\b(?:tr|htmlTr)\(\s*"([\w.]+)"/g)) {
      assert.ok(I18n.keys.includes(match[1]), file + ": " + match[1]);
    }
  }
});

test("Portuguese and Italian use their own locale and translated diagnostics", () => {
  assert.equal(I18n.locale("pt-PT"), "pt-PT");
  assert.equal(I18n.locale("it-IT"), "it-IT");
  assert.equal(I18n.t("pt-PT", "reviews"), "Avaliações");
  assert.equal(I18n.t("it-IT", "reviews"), "Recensioni");
  assert.equal(
    I18n.diagnostic("pt-PT", "La captura es anterior a la actual"),
    "A captura é anterior à atual",
  );
  assert.equal(
    I18n.diagnostic("it-IT", "La captura es anterior a la actual"),
    "Lo snapshot è precedente a quello attuale",
  );
  assert.equal(
    I18n.generatorDiagnostic("pt-PT", "Introduce tu token personal de Apify."),
    "Introduz o teu token pessoal da Apify.",
  );
  assert.equal(
    I18n.generatorDiagnostic("it-IT", "Introduce tu token personal de Apify."),
    "Inserisci il tuo token personale Apify.",
  );
});

test("regional locale tags preserve UI language and use an explicit Intl fallback", () => {
  for (const tag of ["ca-ES-valencia", "ca-ES", "eu-ES", "gl-ES"]) {
    assert.equal(ConfigCodec.normalizeLocale(tag), tag);
    assert.deepEqual(Intl.getCanonicalLocales(tag), [tag]);
    assert.equal(I18n.locale(tag), tag);
    const supported =
      Intl.NumberFormat.supportedLocalesOf([tag]).length &&
      Intl.DateTimeFormat.supportedLocalesOf([tag]).length;
    assert.equal(I18n.formatLocale(tag), supported ? tag : "es-ES");
    assert.deepEqual(I18n.catalogCoverage(tag), { missing: [], extra: [] });
  }
  assert.equal(
    I18n.t("ca-ES-valencia", "gen.days"),
    "Dies naturals (hui inclòs)",
  );
  assert.equal(I18n.t("ca-ES", "gen.days"), "Dies naturals (avui inclòs)");
  assert.equal(I18n.t("eu-ES", "reviews"), "Iritziak");
  assert.equal(I18n.t("gl-ES", "reviews"), "Recensións");
  assert.equal(I18n.formatLocale("unknown"), "es-ES");
});
