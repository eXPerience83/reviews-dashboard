const assert = require("node:assert/strict");
const test = require("node:test");

const DashboardApp = require("../app/assets/dashboardApp.js");

test("summary KPI model mirrors the visible dashboard block", () => {
  const cards = DashboardApp.summaryMetricsForDisplay(
    {
      total: 29,
      average_stars: 5,
      period: { label: "Mes en curso" },
      store_goal: 200,
      store_goal_percentage: 14.5,
      low_star_count: 0,
      excluded_count: 1,
      possible_disappeared_count: 0,
      needs_review_count: 0,
      classified_reviews: [
        { classification: "identified", computable: true },
        { classification: "identified", computable: true },
        { classification: "multiple", computable: true },
        { classification: "unidentified", computable: true },
        { classification: "excluded", computable: false, is_edited: true },
      ],
    },
    { reviewsCount: 2688, totalScore: 4.6 },
  );

  assert.deepEqual(
    cards.map((card) => card.label),
    [
      "Total reseñas Google",
      "Puntuación Google",
      "Reseñas del periodo",
      "Nota del periodo",
      "Objetivo tienda",
      "Identificadas",
      "Sin identificar",
      "Excluidas",
      "Alertas ≤3★",
      "A revisar",
    ],
  );
  assert.equal(cards[0].value, "2688");
  assert.equal(cards[1].value, "4,60★");
  assert.equal(cards[2].value, "29");
  assert.equal(cards[3].value, "5,00★");
  assert.equal(cards[4].value, "29/200");
  assert.equal(cards[7].value, "2");
  assert.deepEqual(
    cards.filter((card) => card.filter).map((card) => card.filter),
    [
      "computable",
      "identified",
      "unidentified",
      "excluded_all",
      "low",
      "audit",
    ],
  );
});

test("exclusion filters distinguish ranking-only and non-computable reviews", () => {
  const rows = [
    { classification: "identified", computable: true, stars: 2 },
    { classification: "unidentified", computable: true },
    { classification: "multiple", computable: true },
    { classification: "outside_ranking", computable: true },
    { classification: "excluded", computable: false, is_edited: true },
    { classification: "excluded", computable: false },
    { classification: "needs_review", computable: false },
    {
      classification: "identified",
      computable: true,
      absence_review_capture_id: "synthetic",
    },
  ];
  const matching = (filter) =>
    rows.flatMap((row, index) =>
      DashboardApp.reviewMatchesFilter(row, filter) ? [index] : [],
    );
  assert.deepEqual(matching("computable"), [0, 1, 2, 3, 7]);
  assert.deepEqual(matching("excluded_all"), [2, 3, 4, 5, 6]);
  assert.deepEqual(matching("excluded_edited"), [4]);
  assert.deepEqual(matching("multiple"), [2]);
  assert.deepEqual(matching("outside_ranking"), [3]);
  assert.deepEqual(matching("excluded_other"), [5, 6]);
  assert.deepEqual(matching("low"), [0]);
  assert.deepEqual(matching("audit"), [6, 7]);
});

test("global KPI slots stay first when listing metrics are unavailable", () => {
  const analysis = {
    total: 0,
    average_stars: null,
    period: { id: "all" },
    store_goal: null,
    store_goal_percentage: null,
    low_star_count: 0,
    excluded_count: 0,
    possible_disappeared_count: 0,
    needs_review_count: 0,
    classified_reviews: [],
  };
  const cards = DashboardApp.summaryMetricsForDisplay(analysis, {});
  assert.equal(cards.length, 10);
  assert.deepEqual(
    cards.slice(0, 2).map((card) => card.value),
    ["—", "—"],
  );
  assert.equal(cards[2].value, "0");
});

test("ranking image layout reserves space for KPIs, table, legend and footer", () => {
  const compact = DashboardApp.rankingImageLayout(1, 10);
  const full = DashboardApp.rankingImageLayout(10, 10);

  assert.equal(full.canvasWidth, 1536);
  assert.deepEqual(full.kpiRowSizes, [5, 5]);
  assert.ok(full.summaryTitleY < full.kpiY);
  assert.ok(full.rankingTitleY > full.kpiY);
  assert.ok(full.legendY > full.tableBottom);
  assert.equal(full.footerY - full.legendY, 126);
  assert.ok(full.canvasHeight > full.footerY);
  assert.ok(full.canvasHeight > compact.canvasHeight);
});

test("ranking export legend matches the HTML traffic-light scale", () => {
  assert.deepEqual(DashboardApp.rankingLegendItems(), [
    { band: "danger", label: "Crítico", range: "<50%" },
    { band: "warn", label: "Riesgo", range: "50–79%" },
    { band: "near", label: "Cerca", range: "80–99%" },
    { band: "good", label: "Cumplido", range: "100–119%" },
    { band: "excellent", label: "Excelente", range: "≥120%" },
  ]);
});

test("invalid publication-date warning is explicit and non-blocking", () => {
  assert.equal(DashboardApp.invalidPublicationDateWarning(0), "");
  assert.equal(DashboardApp.invalidPublicationDateWarning(undefined), "");

  const singular = DashboardApp.invalidPublicationDateWarning(1);
  assert.match(
    singular,
    /1 reseña tiene una fecha de publicación ausente o inválida/,
  );
  assert.match(singular, /Se conserva en «Todo el rango importado»/);
  assert.match(singular, /no se incluye en periodos acotados por fecha/);
  assert.match(singular, /no bloquea el informe/);

  const plural = DashboardApp.invalidPublicationDateWarning(3);
  assert.match(
    plural,
    /3 reseñas tienen una fecha de publicación ausente o inválida/,
  );
  assert.match(plural, /Se conservan en «Todo el rango importado»/);
  assert.match(plural, /no se incluyen en periodos acotados por fecha/);
});

test("HTML and ranking use one decorative palette with safe fallback", () => {
  const codec = require("../app/assets/configCodec.js");
  const accents = new Set();
  for (const id of codec.THEME_IDS) {
    const properties = {};
    const root = {
      style: {
        setProperty: (key, value) => {
          properties[key] = value;
        },
      },
    };
    const palette = DashboardApp.applyTheme(root, id);
    assert.equal(palette, DashboardApp.themePalette(id));
    assert.equal(properties["--theme-accent"], palette.accent);
    assert.equal(properties["--theme-gradient"], palette.gradient);
    assert.equal(properties["--theme-ink"], palette.ink);
    assert.equal(properties["--theme-stars"], palette.stars);
    assert.ok(
      Object.values(palette).every((value) => /^#[a-f0-9]{6}$/.test(value)),
    );
    assert.equal(palette.danger, undefined);
    accents.add(palette.accent);
  }
  assert.equal(accents.size, 5);
  assert.equal(
    DashboardApp.themePalette("__proto__"),
    DashboardApp.themePalette("blue"),
  );
});

test("new decorative palettes keep text contrast at least 4.5 to 1", () => {
  function luminance(hex) {
    const channels = [1, 3, 5].map((index) => {
      const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }
  for (const id of ["warm-orange", "violet"]) {
    const p = DashboardApp.themePalette(id);
    for (const [foreground, background] of [
      ["#111111", p.accent],
      [p.ink, p.accent],
      [p.ink, p.gradient],
      [p.text, p.soft],
      [p.periodText, p.period],
      [p.text, p.highlight],
      [p.stars, "#ffffff"],
    ]) {
      const a = luminance(foreground);
      const b = luminance(background);
      assert.ok(
        (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
        id + ": " + foreground + " on " + background,
      );
    }
  }
});

test("ranking image reserves a bounded slot for all four capture labels", () => {
  const layout = DashboardApp.rankingImageLayout(10, 11);
  assert.equal(layout.chips.length, 4);
  for (const chip of layout.chips) {
    assert.ok(chip.x >= layout.margin);
    assert.ok(chip.x + chip.width <= layout.canvasWidth - layout.margin);
    assert.ok(chip.y + chip.height <= layout.headerHeight);
  }
  assert.ok(layout.chips[0].x + layout.chips[0].width < layout.chips[1].x);
  assert.ok(layout.chips[0].y + layout.chips[0].height < layout.chips[2].y);
  assert.ok(layout.headerHeight < layout.periodY);
});

test("store target status is localized without changing the KPI band", () => {
  const analysis = {
    total: 10,
    average_stars: 4.5,
    period: { id: "current-month" },
    store_goal: 20,
    store_goal_percentage: 50,
    low_star_count: 0,
    excluded_count: 0,
    possible_disappeared_count: 0,
    needs_review_count: 0,
    classified_reviews: [],
  };
  const expected = {
    "es-ES": "50,0% · Riesgo · 20",
    en: "50.0% · At risk · 20",
    "fr-FR": "50,0% · À risque · 20",
    "de-DE": "50,0% · Gefährdet · 20",
  };
  for (const [locale, hint] of Object.entries(expected)) {
    const card = DashboardApp.summaryMetricsForDisplay(
      analysis,
      {},
      locale,
    ).find((item) => item.className === "warn");
    assert.equal(card.hint, hint);
    assert.equal(card.value, "10/20");
  }
});

test("review controls localize without modifying identifiers or eligibility", () => {
  const review = { reviewId: 'demo-"id', computable: true };
  const people = [{ id: "demo-person", name: "<Ana>", status: "active" }];
  const labels = [
    "Alias exacto",
    "Exact alias",
    "Alias exact",
    "Exakter Alias",
  ];
  const locales = ["es-ES", "en", "fr-FR", "de-DE"];
  for (const [index, locale] of locales.entries()) {
    const html = DashboardApp.reviewAssignmentMarkup(review, people, locale);
    assert.ok(html.includes(labels[index]));
    assert.match(html, /data-review-key="review-64-65-6d-6f-2d-22-69-64"/);
    assert.match(html, /&lt;Ana&gt;/);
    assert.match(html, /data-action="assign-alias"/);
    assert.match(html, /^<details class="review-correction"/);
    assert.match(html, /<summary id="review-[a-f0-9-]+-summary">/);
    const fields = [
      ...html.matchAll(/<(?:input|select) id="([^"]+)" name="([^"]+)"/g),
    ];
    assert.equal(fields.length, 3);
    for (const [, id, name] of fields) {
      assert.equal(id, name);
      assert.ok(html.includes(`<label for="${id}">`));
    }
    assert.equal(new Set(fields.map((field) => field[1])).size, 3);
    assert.equal(
      DashboardApp.reviewAssignmentMarkup(
        { ...review, computable: false },
        people,
        locale,
      ),
      "—",
    );
  }
});

test("review correction keys survive HTML parsing without identity collisions", () => {
  const keys = ["demo\ra", "demo\na", "demo\u0000a", "demo\ufffda"].map(
    (reviewId) => {
      const html = DashboardApp.reviewAssignmentMarkup(
        { reviewId, computable: true },
        [],
      );
      const key = html.match(
        /data-review-key="([a-f0-9-]+|review-[a-f0-9-]+)"/,
      )[1];
      assert.ok(html.includes(`id="${key}-summary"`));
      return key;
    },
  );
  assert.equal(new Set(keys).size, keys.length);
});

test("visible date formatting preserves canonical days and unknown evidence", () => {
  const day = "2026-03-29";
  assert.equal(DashboardApp.displayDate(day, "es-ES"), "29/03/2026");
  assert.equal(DashboardApp.displayDate(day, "en"), "29/03/2026");
  assert.equal(DashboardApp.displayDate(day, "fr-FR"), "29/03/2026");
  assert.equal(DashboardApp.displayDate(day, "de-DE"), "29.03.2026");
  assert.equal(DashboardApp.displayDate("2026-02-30", "en"), "2026-02-30");
  assert.equal(DashboardApp.displayDate("2 days ago", "de-DE"), "2 days ago");
  assert.equal(DashboardApp.displayDate(null, "en"), "No date");
});

test("comparison presentation localizes months and preserves unavailable states", () => {
  const analysis = {
    period: { id: "current-month", start: "2026-01-01" },
    previous: {
      available: true,
      label: "Diciembre de 2025",
      total: 1,
      total_delta: -1,
      average_stars: 4.5,
      average_stars_delta: null,
    },
  };
  const result = DashboardApp.comparisonForDisplay(analysis, "de-DE");
  assert.equal(result.title, "Vergleich mit Dezember 2025");
  assert.equal(
    result.detail,
    "1 Rezension (-1) und 4,50★ im Durchschnitt (—).",
  );
  const uncertain = { ...analysis, coverage: { unverified: true } };
  const comparison = DashboardApp.comparisonForDisplay(uncertain, "en");
  assert.equal(comparison.title, "Comparison with December 2025");
  assert.match(comparison.detail, /1 review \(-1\)/);
  assert.match(
    comparison.detail,
    /Comparison of available data; coverage unverified\.$/,
  );
  assert.equal(
    DashboardApp.comparisonNoticeForDisplay(uncertain, "en"),
    "Comparison of available data; coverage unverified.",
  );
  assert.equal(
    DashboardApp.comparisonNoticeForDisplay(
      { ...analysis, previous: null },
      "en",
    ),
    "No eligible previous data to compare; this does not establish zero reviews.",
  );
  assert.equal(
    DashboardApp.comparisonNoticeForDisplay(
      { ...analysis, period: { id: "all" }, previous: null },
      "en",
    ),
    "",
  );
  assert.equal(
    DashboardApp.comparisonForDisplay({ ...analysis, previous: null }, "en")
      .title,
    "Comparison unavailable",
  );
  assert.equal(
    DashboardApp.comparisonForDisplay(
      { ...analysis, period: { id: "last-30-days" } },
      "en",
    ).title,
    "Comparison with Previous 30 days",
  );
});

test("comparison notices and available deltas are localized in every interface language", () => {
  const I18n = require("../app/assets/dashboardI18n.js");
  const ConfigCodec = require("../app/assets/configCodec.js");
  const analysis = {
    period: { id: "current-month", start: "2026-12-01", partial: true },
    coverage: { unverified: true, covered: false },
    previous: {
      available: true,
      total: 2,
      total_delta: 0,
      average_stars: 5,
      average_stars_delta: 0,
    },
  };
  for (const locale of ConfigCodec.LOCALES) {
    const warning = I18n.t(locale, "comparison.unverified");
    assert.notEqual(warning, "comparison.unverified");
    const display = DashboardApp.comparisonForDisplay(analysis, locale);
    assert.ok(display.title);
    assert.ok(display.detail.includes(warning));
    assert.ok(
      display.detail.includes(I18n.t(locale, "comparison.partialMonth")),
    );
    assert.equal(
      DashboardApp.comparisonNoticeForDisplay(analysis, locale),
      warning,
    );
    assert.equal(
      DashboardApp.comparisonNoticeForDisplay(
        { ...analysis, coverage: { covered: false } },
        locale,
      ),
      warning,
    );
    assert.equal(
      DashboardApp.comparisonNoticeForDisplay(
        { ...analysis, previous: null },
        locale,
      ),
      I18n.t(locale, "comparison.noneDetail") +
        " " +
        I18n.t(locale, "jpg.unverified"),
    );
  }
});

test("coverage warnings remain independent of comparison availability in all locales", () => {
  const I18n = require("../app/assets/dashboardI18n.js");
  const ConfigCodec = require("../app/assets/configCodec.js");
  for (const locale of ConfigCodec.LOCALES) {
    for (const [coverage, key] of [
      [{ covered: false, unverified: true }, "jpg.unverified"],
      [{ covered: false }, "coverage.partial"],
      [{ covered: true }, null],
    ]) {
      const warning = key ? I18n.t(locale, key) : "";
      const analysis = {
        period: { id: "current-month" },
        previous: null,
        coverage,
      };
      assert.equal(
        DashboardApp.comparisonNoticeForDisplay(analysis, locale),
        [I18n.t(locale, "comparison.noneDetail"), warning]
          .filter(Boolean)
          .join(" "),
      );
      assert.equal(
        DashboardApp.comparisonNoticeForDisplay(
          { ...analysis, period: { id: "all" } },
          locale,
        ),
        warning,
      );
    }
  }
});

test("partial current-month comparisons state that the previous month is complete", () => {
  const analysis = {
    period: { id: "current-month", start: "2026-12-01", partial: true },
    previous: {
      available: true,
      total: 3,
      total_delta: -2,
      average_stars: 5,
      average_stars_delta: 0,
    },
  };
  assert.match(
    DashboardApp.comparisonForDisplay(analysis, "en").detail,
    /Month to date compared with the full previous month\.$/,
  );
  assert.match(
    DashboardApp.comparisonForDisplay(analysis, "es-ES").detail,
    /Mes en curso hasta hoy frente al mes anterior completo\.$/,
  );
  assert.doesNotMatch(
    DashboardApp.comparisonForDisplay(
      { ...analysis, period: { ...analysis.period, partial: false } },
      "en",
    ).detail,
    /Month to date/,
  );
});

test("audit display translates only recognized diagnostics and leaves originals intact", () => {
  const value = "No observada en la nueva captura; cobertura no verificada.";
  assert.equal(DashboardApp.auditMessageForDisplay(value), value);
  assert.equal(
    DashboardApp.auditMessageForDisplay(value, "en"),
    "Not observed in the new snapshot; coverage unverified.",
  );
  const unknown = "<Ana> evidencia importada";
  assert.equal(DashboardApp.auditMessageForDisplay(unknown, "de-DE"), unknown);
  const counts =
    "1000 reseñas previas comparables; 2 posibles ausencias en esta actualización. Cobertura no verificada.";
  assert.equal(
    DashboardApp.auditMessageForDisplay(counts, "en"),
    "Comparable previous reviews: 1,000; potentially missing in this update: 2. Coverage unverified.",
  );
});

test("capture badges localize dates and counts without changing source evidence", () => {
  const payload = {
    capture: {
      consolidation_mode: "consolidated",
      capture_count: 1,
      capture_finished_at: "2026-11-20T10:15:00Z",
      coverage_unverified: true,
    },
    consolidation_summary: {
      current_review_count: 1234,
      needs_review_count: 2,
      possible_disappeared_count: 3,
    },
    reviews: [],
  };
  const before = JSON.stringify(payload);
  const result = DashboardApp.captureBadgesForDisplay(payload, "en");
  assert.equal(result.captureLabel, "1 consolidated snapshot");
  assert.equal(
    result.sourceLabel,
    "1,234 retained observations · 5 under audit",
  );
  assert.match(result.snapshotLabel, /^Snapshot: /);
  const german = DashboardApp.captureBadgesForDisplay(payload, "de-DE");
  assert.equal(german.captureLabel, "1 zusammengeführte Momentaufnahme");
  assert.match(german.snapshotLabel, /^Momentaufnahme: /);
  assert.match(german.sourceLabel, /^1\.234 /);
  assert.equal(JSON.stringify(payload), before);
});

test("capture badges keep filenames literal and do not infer unverified dates", () => {
  const payload = {
    capture: {
      source_file_name: "<demo>{count}.jsonl",
      sort_timestamp: "2026-11-20T10:15:00Z",
      coverage_unverified: true,
    },
    reviews: [{}],
  };
  const result = DashboardApp.captureBadgesForDisplay(payload, "en");
  assert.equal(result.captureLabel, "<demo>{count}.jsonl");
  assert.equal(result.sourceLabel, "1 imported review");
  assert.equal(
    result.snapshotLabel,
    DashboardApp.captureBadgesForDisplay({ reviews: [] }, "en").snapshotLabel,
  );
  const french = DashboardApp.captureBadgesForDisplay({ reviews: [] }, "fr-FR");
  assert.equal(french.captureLabel, "Capture locale");
  assert.equal(french.sourceLabel, "0 avis importés");
});

test("incremental preview localizes counts and preserves diagnostics and dates", () => {
  const staged = {
    previewKind: "incremental",
    previewDate: "2026-11-20T10:15:00Z",
    counts: { added: 1234, changed: 2, repeated: 3, retained: 4, flagged: 1 },
    payload: {
      capture: {
        absence_evaluation: "No evaluadas: ventana original desconocida",
      },
    },
  };
  const before = JSON.stringify(staged);
  const en = DashboardApp.updatePreviewForDisplay(staged, "en");
  assert.match(en, /1,234 new/);
  assert.match(en, /Not evaluated: original window unknown/);
  assert.match(en, /2026-11-20T10:15:00Z/);
  const de = DashboardApp.updatePreviewForDisplay(staged, "de-DE");
  assert.match(de, /1\.234 neu/);
  assert.match(de, /ursprünglicher Zeitraum unbekannt/);
  assert.equal(JSON.stringify(staged), before);
  staged.previewDate = null;
  staged.payload.capture.absence_evaluation = "<demo> {added}";
  const unknown = DashboardApp.updatePreviewForDisplay(staged, "en");
  assert.ok(unknown.includes("<demo> {added}"));
  assert.ok(unknown.includes("Snapshot date: unknown"));
});

test("historical preview preserves coverage warning across interface languages", () => {
  const staged = {
    previewKind: "history",
    counts: { files: 2, added: 3, updated: 4, repeated: 5 },
  };
  const en = DashboardApp.updatePreviewForDisplay(staged, "en");
  assert.match(en, /2 historical files · 3 reviews added/);
  assert.match(en, /The current snapshot is unchanged. Coverage unverified/);
  const fr = DashboardApp.updatePreviewForDisplay(staged, "fr-FR");
  assert.match(fr, /2 fichiers historiques · 3 avis ajoutés/);
  assert.match(fr, /Couverture non vérifiée/);
});
