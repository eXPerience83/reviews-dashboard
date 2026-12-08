const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const Importer = require("../app/assets/apifyReviewImporter.js");
const Selector = require("../app/assets/storeCaptureSelector.js");
const I18n = require("../app/assets/dashboardI18n.js");
const Codec = require("../app/assets/configCodec.js");
const StoreGenerator = require("../app/assets/storeGenerator.js");

function read(relativePath) {
  return fs.readFileSync(path.resolve(__dirname, relativePath), "utf8");
}

const dashboardRuntimeSources = {
  commercialCoreSource: read("../app/assets/commercialCore.js"),
  configCodecSource: read("../app/assets/configCodec.js"),
  dashboardAnalyticsSource: read("../app/assets/dashboardAnalytics.js"),
  dashboardAppSource: read("../app/assets/dashboardApp.js"),
  dashboardConfigSource: read("../app/assets/dashboardConfig.js"),
  dashboardTemplate: read("../app/templates/storeDashboard.template.html"),
  spanishNameCatalogSource: read("../app/assets/spanishNameCatalog.js"),
  dashboardI18nSource: read("../app/assets/dashboardI18n.js"),
  releaseMetadataSource: read("../app/assets/releaseMetadata.js"),
  storeGeneratorSource: read("../app/assets/storeGenerator.js"),
  apifyReviewImporterSource: read("../app/assets/apifyReviewImporter.js"),
  apifyProviderSource: read("../app/assets/apifyProvider.js"),
};

const fixturesPath = path.join(__dirname, "fixtures");

function importFixtures(names) {
  return Importer.importReviewFiles(
    names.map((name, index) => ({
      id: `fixture-${index}-${name}`,
      lastModified: Date.UTC(2026, 5, index + 1),
      name,
      text: fs.readFileSync(path.join(fixturesPath, name), "utf8"),
    })),
  );
}

function readDashboardPayload(html) {
  const embedded = html.match(
    /<script id="dashboard-data" type="application\/json">([\s\S]*?)<\/script>/,
  );
  assert.ok(embedded, "dashboard payload not found");
  return JSON.parse(embedded[1]);
}

test("multiple stores block generation until one is explicitly selected", () => {
  const captures = importFixtures(["store_selector_two_stores.jsonl"]);
  const initial = Selector.createSelectionModel(captures);
  assert.equal(initial.store_options.length, 2);
  assert.equal(initial.selected_store_id, null);
  assert.equal(initial.can_generate, false);
  assert.equal(initial.blocking_message, Selector.MULTI_STORE_MESSAGE);

  const selected = Selector.createSelectionModel(
    captures,
    initial.store_options[0].store_id,
  );
  assert.equal(selected.can_generate, true);
  assert.ok(selected.selected_capture);
});

test("store labels remain distinguishable when titles match", () => {
  const captures = importFixtures(["store_selector_two_stores.jsonl"]);
  const options = Selector.summarizeStoreOptions(captures);
  assert.equal(options[0].store.title, options[1].store.title);
  assert.notEqual(options[0].store.id, options[1].store.id);
  for (const locale of Codec.LOCALES) {
    const labels = options.map((option) =>
      I18n.generatorStoreLabel(locale, option),
    );
    assert.notEqual(labels[0], labels[1]);
    assert.match(labels[0], /Calle Ficticia 1/);
    assert.match(labels[1], /Avenida Inventada 2/);
  }
  assert.ok(options.every((option) => !Object.hasOwn(option, "label")));
});

test("a single store is selected automatically", () => {
  const captures = importFixtures(["capture_selector_same_store_new.json"]);
  const model = Selector.createSelectionModel(captures);
  assert.equal(model.selected_store_id, "placeId:demo-place-capture");
  assert.equal(model.can_generate, true);
});

test("multiple captures default to consolidation anchored on the latest capture", () => {
  const captures = importFixtures([
    "capture_selector_same_store_old.json",
    "capture_selector_same_store_new.json",
  ]);
  const model = Selector.createSelectionModel(captures);
  assert.equal(model.capture_options.length, 2);
  assert.equal(model.multiple_captures, true);
  assert.equal(model.mode, "consolidate");
  assert.equal(model.notice, Selector.MULTI_CAPTURE_MESSAGE);
  assert.equal(
    model.selected_capture.source_file_name,
    "capture_selector_same_store_new.json",
  );
  assert.deepEqual(
    model.selected_capture.reviews.map((review) => review.reviewId),
    ["new-demo-1", "new-demo-2"],
  );
});

test("selecting a capture never mixes reviews from another capture", () => {
  const captures = importFixtures([
    "capture_selector_same_store_old.json",
    "capture_selector_same_store_new.json",
  ]);
  const storeId = Selector.selectDefaultStore(captures);
  const oldCapture = captures.find(
    (capture) =>
      capture.source_file_name === "capture_selector_same_store_old.json",
  );
  const payload = Selector.selectedPayloadForCapture(
    captures,
    storeId,
    oldCapture.capture_id,
    null,
    "single",
  );
  assert.deepEqual(
    payload.reviews.map((review) => review.reviewId),
    ["old-demo-1"],
  );
  assert.equal(payload.source_files.length, 1);
  assert.equal(payload.capture.capture_id, oldCapture.capture_id);
});

function syntheticCapture({
  id,
  reviews,
  rowCount = reviews.length,
  storeId = "store-a",
  time,
}) {
  return {
    capture_id: id,
    capture_finished_at: time,
    capture_started_at: time,
    input_row_count: rowCount,
    parse_complete: true,
    reviews,
    row_count: rowCount,
    sort_timestamp: time,
    source_file_last_modified: time,
    source_file_name: `${id}.jsonl`,
    store: { id: storeId },
    store_id: storeId,
  };
}

function syntheticReview(id, day, text = id, idSource) {
  return {
    publishedAtDate: `2026-05-${String(day).padStart(2, "0")}`,
    reviewId: id,
    reviewIdSource: idSource,
    stars: 5,
    text,
  };
}

test("consolidation keeps newest duplicates and audits stable missing ids", () => {
  const oldCapture = syntheticCapture({
    id: "old",
    reviews: [1, 2, 3, 4, 5].map((day) =>
      syntheticReview(`r${day}`, day, day === 2 ? "texto antiguo" : undefined),
    ),
    time: "2026-06-01T09:00:00.000Z",
  });
  const newCapture = syntheticCapture({
    id: "new",
    reviews: [
      syntheticReview("r1", 1),
      syntheticReview("r2", 2, "texto nuevo"),
      syntheticReview("r4", 4),
      syntheticReview("r5", 5),
    ],
    time: "2026-06-02T09:00:00.000Z",
  });
  const result = Selector.consolidateCaptures(
    [oldCapture, newCapture],
    "store-a",
  );
  assert.equal(
    result.reviews.find((item) => item.reviewId === "r2").text,
    "texto nuevo",
  );
  const missing = result.reviews.find((item) => item.reviewId === "r3");
  assert.equal(missing.audit_status, "possible_disappeared");
  assert.equal(missing.excluded_from_kpis, true);
  assert.equal(result.summary.possible_disappeared_count, 1);
});

test("incomplete or local-hash absences are only marked needs review", () => {
  const oldCapture = syntheticCapture({
    id: "old",
    reviews: [
      syntheticReview("r1", 1),
      syntheticReview("local-x", 2, "hash", "local_hash"),
      syntheticReview("r3", 3),
      syntheticReview("r4", 4),
      syntheticReview("r5", 5),
    ],
    time: "2026-06-01T09:00:00.000Z",
  });
  const partial = syntheticCapture({
    id: "partial",
    reviews: [
      syntheticReview("r1", 1),
      syntheticReview("r4", 4),
      syntheticReview("r5", 5),
    ],
    time: "2026-06-02T09:00:00.000Z",
  });
  const result = Selector.consolidateCaptures([oldCapture, partial], "store-a");
  assert.equal(result.summary.possible_disappeared_count, 0);
  assert.equal(result.summary.needs_review_count, 2);
  assert.ok(
    result.reviews
      .filter((item) => !["r1", "r4", "r5"].includes(item.reviewId))
      .every((item) => item.audit_status === "needs_review"),
  );
});

test("capture comparability requires every disappearance guardrail", () => {
  const oldCapture = syntheticCapture({
    id: "old",
    reviews: [1, 2, 3, 4, 5].map((day) => syntheticReview(`r${day}`, day)),
    time: "2026-06-01T09:00:00.000Z",
  });
  const latest = syntheticCapture({
    id: "latest",
    reviews: [1, 2, 4, 5].map((day) => syntheticReview(`r${day}`, day)),
    time: "2026-06-02T09:00:00.000Z",
  });
  assert.equal(Selector.compareCaptures(latest, oldCapture).comparable, true);

  const cases = [
    { ...latest, store: { id: "store-b" }, store_id: "store-b" },
    { ...latest, sort_timestamp: oldCapture.sort_timestamp },
    { ...latest, parse_complete: false },
    {
      ...latest,
      reviews: [2, 3, 4, 5].map((day) => syntheticReview(`r${day}`, day)),
    },
    { ...latest, row_count: 3 },
  ];
  for (const candidate of cases) {
    assert.equal(
      Selector.compareCaptures(candidate, oldCapture).comparable,
      false,
    );
  }
});

test("config matching accepts id, placeId, and cid and rejects mismatches", () => {
  const [capture] = importFixtures(["capture_selector_same_store_new.json"]);
  const store = capture.store;
  assert.equal(
    Selector.configMatchesStore({ store: { id: store.id } }, store),
    true,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { id: "different", placeId: store.placeId } },
      store,
    ),
    true,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { id: "different", cid: store.cid } },
      store,
    ),
    true,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { id: "different", placeId: "other", cid: "other" } },
      store,
    ),
    false,
  );
});

test("mismatched config blocks generation with the contract message", () => {
  const captures = importFixtures(["capture_selector_same_store_new.json"]);
  const mismatch = {
    store: { cid: "wrong-cid", id: "wrong-store", placeId: "wrong-place" },
  };
  const model = Selector.createSelectionModel(captures, null, null, mismatch);
  assert.equal(model.can_generate, false);
  assert.equal(model.blocking_message, Selector.CONFIG_MISMATCH_MESSAGE);
  assert.throws(
    () =>
      Selector.selectedPayloadForCapture(
        captures,
        model.selected_store_id,
        model.selected_capture_id,
        mismatch,
      ),
    new RegExp(
      Selector.CONFIG_MISMATCH_MESSAGE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    ),
  );
});

test("generated dashboard embeds only the selected store and capture", () => {
  const captures = importFixtures(["store_selector_two_stores.jsonl"]);
  const storeOptions = Selector.summarizeStoreOptions(captures);
  const selectedStoreId = storeOptions[0].store_id;
  const captureId = Selector.selectDefaultCapture(captures, selectedStoreId);
  const payload = Selector.selectedPayloadForCapture(
    captures,
    selectedStoreId,
    captureId,
  );
  payload.config = StoreGenerator.createDefaultConfig(payload.store);
  const generated = readDashboardPayload(
    StoreGenerator.buildDashboardHtml(payload, dashboardRuntimeSources),
  );

  assert.equal(generated.store.placeId, "demo-place-a");
  assert.deepEqual(
    generated.reviews.map((review) => review.reviewId),
    ["demo-a-1", "demo-a-2"],
  );
  assert.equal(generated.source_files.length, 1);
  assert.equal(generated.capture.store_id, selectedStoreId);
  assert.doesNotMatch(JSON.stringify(generated), /demo-b-1|demo-place-b/);
});

function syntheticReviewFull(id, overrides = {}) {
  return {
    language: "es",
    publishedAtDate: "2026-05-01",
    reviewId: id,
    stars: 5,
    text: id,
    ...overrides,
  };
}

function syntheticCaptureFull({
  id,
  reviews,
  rowCount = reviews.length,
  storeId = "store-a",
  time,
}) {
  return {
    capture_id: id,
    capture_finished_at: time,
    capture_started_at: time,
    input_row_count: rowCount,
    parse_complete: true,
    reviews,
    row_count: rowCount,
    sort_timestamp: time,
    source_file_last_modified: time,
    source_file_name: `${id}.jsonl`,
    store: { id: storeId },
    store_id: storeId,
  };
}

test("three-snapshot newest-wins regression: latest capture text wins for same reviewId", () => {
  const old = syntheticCaptureFull({
    id: "old",
    reviews: [syntheticReviewFull("r1", { text: "old" })],
    time: "2026-05-10T10:00:00.000Z",
  });
  const middle = syntheticCaptureFull({
    id: "middle",
    reviews: [syntheticReviewFull("r1", { text: "middle" })],
    time: "2026-05-20T10:00:00.000Z",
  });
  const latest = syntheticCaptureFull({
    id: "latest",
    reviews: [syntheticReviewFull("r1", { text: "latest" })],
    time: "2026-05-30T10:00:00.000Z",
  });
  const result = Selector.consolidateCaptures([old, middle, latest], "store-a");
  const duplicates = result.reviews.filter((r) => r.reviewId === "r1");
  assert.equal(duplicates.length, 1);
  assert.equal(duplicates[0].text, "latest");
});

test("older duplicate snapshots preserve edit evidence but not stale fields", () => {
  const old = syntheticCaptureFull({
    id: "old",
    reviews: [
      syntheticReviewFull("r1", {
        is_edited: true,
        language: "fr",
        publishedAtDate: "2026-04-01",
        stars: 1,
        text: "old text",
      }),
    ],
    time: "2026-05-01T10:00:00.000Z",
  });
  const latest = syntheticCaptureFull({
    id: "latest",
    reviews: [
      syntheticReviewFull("r1", {
        is_edited: false,
        language: "es",
        publishedAtDate: "2026-04-05",
        stars: 5,
        text: "latest text",
      }),
    ],
    time: "2026-05-10T10:00:00.000Z",
  });
  const result = Selector.consolidateCaptures([old, latest], "store-a");
  const row = result.reviews.find((r) => r.reviewId === "r1");
  assert.equal(row.text, "latest text");
  assert.equal(row.stars, 5);
  assert.equal(row.language, "es");
  assert.equal(row.publishedAtDate, "2026-04-05");
  assert.equal(row.is_edited, true);
  assert.equal(row.excluded_from_kpis, true);
  assert.equal(row.exclusion_reason, "editada");
});

test("source_capture_ids preserves traceability across all captures containing the reviewId", () => {
  const old = syntheticCaptureFull({
    id: "old",
    reviews: [syntheticReviewFull("r1")],
    time: "2026-05-01T10:00:00.000Z",
  });
  const middle = syntheticCaptureFull({
    id: "middle",
    reviews: [syntheticReviewFull("r1")],
    time: "2026-05-10T10:00:00.000Z",
  });
  const latest = syntheticCaptureFull({
    id: "latest",
    reviews: [syntheticReviewFull("r1")],
    time: "2026-05-20T10:00:00.000Z",
  });
  const result = Selector.consolidateCaptures([old, middle, latest], "store-a");
  const row = result.reviews.find((r) => r.reviewId === "r1");
  assert.equal(row.source_capture_ids.length, 3);
  assert.deepEqual(row.source_capture_ids, ["latest", "middle", "old"]);
  assert.equal(row.first_seen_capture_id, "old");
  assert.equal(row.last_seen_capture_id, "latest");
});

test("older-only comparable reviewIds become possible_disappeared with excluded_from_kpis", () => {
  const old = syntheticCaptureFull({
    id: "old",
    reviews: [1, 2, 3, 4, 5].map((d) =>
      syntheticReviewFull(`r${d}`, {
        publishedAtDate: `2026-05-${String(d).padStart(2, "0")}`,
      }),
    ),
    time: "2026-05-16T10:00:00.000Z",
  });
  const latest = syntheticCaptureFull({
    id: "latest",
    reviews: [1, 2, 4, 5].map((d) =>
      syntheticReviewFull(`r${d}`, {
        publishedAtDate: `2026-05-${String(d).padStart(2, "0")}`,
      }),
    ),
    time: "2026-05-20T10:00:00.000Z",
  });
  const result = Selector.consolidateCaptures([old, latest], "store-a");
  const missing = result.reviews.find((r) => r.reviewId === "r3");
  assert.equal(missing.audit_status, "possible_disappeared");
  assert.equal(missing.excluded_from_kpis, true);
  assert.equal(missing.exclusion_reason, "posible reseña ausente");
  assert.ok(missing.audit_message.includes("Revisa manualmente"));
});

test("older-only non-comparable reviewIds become needs_review with excluded_from_kpis", () => {
  const old = syntheticCaptureFull({
    id: "old",
    reviews: [syntheticReviewFull("rx", { reviewIdSource: "local_hash" })],
    time: "2026-05-01T10:00:00.000Z",
  });
  const latest = syntheticCaptureFull({
    id: "latest",
    reviews: [syntheticReviewFull("r1")],
    time: "2026-05-10T10:00:00.000Z",
  });
  const result = Selector.consolidateCaptures([old, latest], "store-a");
  const missing = result.reviews.find((r) => r.reviewId === "rx");
  assert.equal(missing.audit_status, "needs_review");
  assert.equal(missing.excluded_from_kpis, true);
  assert.ok(missing.audit_message.includes("no se puede confirmar"));
});

test("reviews with missing or empty reviewId are preserved individually and never collapse", () => {
  const oldCapture = syntheticCapture({
    id: "old",
    reviews: [
      { publishedAtDate: "2026-05-01", reviewId: "", stars: 5, text: "a" },
      { publishedAtDate: "2026-05-02", reviewId: null, stars: 4, text: "b" },
      { publishedAtDate: "2026-05-03", stars: 3, text: "c" },
    ],
    rowCount: 3,
    time: "2026-06-01T09:00:00.000Z",
  });
  const newCapture = syntheticCapture({
    id: "new",
    reviews: [
      { publishedAtDate: "2026-05-01", reviewId: "", stars: 5, text: "a" },
      {
        publishedAtDate: "2026-05-02",
        reviewId: undefined,
        stars: 4,
        text: "b2",
      },
      { publishedAtDate: "2026-05-03", stars: 3, text: "c2" },
      { publishedAtDate: "2026-05-04", reviewId: null, stars: 2, text: "d" },
      { publishedAtDate: "2026-05-05", reviewId: "   ", stars: 1, text: "e" },
    ],
    rowCount: 5,
    time: "2026-06-02T09:00:00.000Z",
  });
  const result = Selector.consolidateCaptures(
    [oldCapture, newCapture],
    "store-a",
  );
  assert.equal(result.reviews.length, 8);
  const noId = result.reviews.filter(
    (r) =>
      !r.reviewId || typeof r.reviewId !== "string" || r.reviewId.trim() === "",
  );
  assert.equal(noId.length, 8);
});

test("reviews with missing or empty reviewId are never marked possible_disappeared", () => {
  const oldCapture = syntheticCapture({
    id: "old",
    reviews: [
      {
        publishedAtDate: "2026-05-01",
        reviewId: "r1",
        stars: 5,
        text: "stable",
      },
      {
        publishedAtDate: "2026-05-02",
        reviewId: "",
        stars: 4,
        text: "old-empty",
      },
      { publishedAtDate: "2026-05-03", stars: 3, text: "old-missing" },
    ],
    rowCount: 3,
    time: "2026-06-01T09:00:00.000Z",
  });
  const newCapture = syntheticCapture({
    id: "new",
    reviews: [
      {
        publishedAtDate: "2026-05-01",
        reviewId: "r1",
        stars: 5,
        text: "stable",
      },
    ],
    time: "2026-06-02T09:00:00.000Z",
  });
  const result = Selector.consolidateCaptures(
    [oldCapture, newCapture],
    "store-a",
  );
  const auditItems = result.reviews.filter((r) => r.audit_status);
  assert.equal(auditItems.length, 2);
  for (const item of auditItems) {
    assert.equal(item.audit_status, "needs_review");
    assert.doesNotMatch(item.audit_message, /Revisa manualmente/);
  }
  assert.equal(result.summary.possible_disappeared_count, 0);
  assert.equal(result.summary.needs_review_count, 2);
});

test("numeric cid matches equivalent string cid in sameStoreIdentity", () => {
  assert.equal(
    Selector.configMatchesStore(
      { store: { cid: 123456, id: "other" } },
      { cid: "123456", id: "store-a", placeId: "place-a" },
    ),
    true,
  );
});

test("trimmed whitespace cid and placeId match after normalization", () => {
  assert.equal(
    Selector.configMatchesStore(
      { store: { placeId: " abc ", id: "other" } },
      { id: "store-a", placeId: "abc" },
    ),
    true,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { cid: "  def  ", id: "other" } },
      { cid: "def", id: "store-a", placeId: "place-a" },
    ),
    true,
  );
});

test("missing or empty placeId and cid never cause false store identity match", () => {
  assert.equal(
    Selector.configMatchesStore(
      { store: { cid: "", id: "other" } },
      { cid: "", id: "store-a", placeId: "place-a" },
    ),
    false,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { placeId: null, id: "other" } },
      { id: "store-a", placeId: null },
    ),
    false,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { id: "other" } },
      { cid: undefined, id: "store-a" },
    ),
    false,
  );
  assert.equal(
    Selector.configMatchesStore(
      { store: { placeId: "   ", id: "other" } },
      { id: "store-a", placeId: "   " },
    ),
    false,
  );
});

test("user scenario: older-only reviews from earlier snapshot are audit-only, not in KPIs", () => {
  const snapshotA = syntheticCaptureFull({
    id: "snap-a",
    reviews: [
      syntheticReviewFull("r0506", { publishedAtDate: "2026-05-06" }),
      syntheticReviewFull("r0507", { publishedAtDate: "2026-05-07" }),
      syntheticReviewFull("r0510", { publishedAtDate: "2026-05-10" }),
    ].concat(
      [1, 2, 4, 5].map((d) =>
        syntheticReviewFull(`r${d}`, {
          publishedAtDate: `2026-05-${String(d).padStart(2, "0")}`,
        }),
      ),
    ),
    time: "2026-05-16T10:00:00.000Z",
  });
  const snapshotB = syntheticCaptureFull({
    id: "snap-b",
    reviews: [11, 12, 13, 14, 15, 16, 17]
      .map((d) =>
        syntheticReviewFull(`r${d}`, {
          publishedAtDate: `2026-06-${String(d).padStart(2, "0")}`,
        }),
      )
      .concat(
        [1, 2, 4, 5].map((d) =>
          syntheticReviewFull(`r${d}`, {
            publishedAtDate: `2026-05-${String(d).padStart(2, "0")}`,
          }),
        ),
      ),
    rowCount: 11,
    time: "2026-06-16T10:00:00.000Z",
  });
  const result = Selector.consolidateCaptures(
    [snapshotA, snapshotB],
    "store-a",
  );
  const disappeared = result.reviews.filter(
    (r) => r.audit_status === "possible_disappeared",
  );
  assert.equal(disappeared.length, 3);
  for (const r of disappeared) {
    assert.ok(["r0506", "r0507", "r0510"].includes(r.reviewId));
    assert.equal(r.excluded_from_kpis, true);
    assert.equal(r.audit_status, "possible_disappeared");
    assert.ok(r.audit_message.includes("Revisa manualmente"));
    assert.doesNotMatch(
      r.audit_message,
      /borrada|eliminada|ocultada por Google|borrada por el cliente/,
    );
  }
  const currentReviews = result.reviews.filter((r) => !r.audit_status);
  assert.equal(currentReviews.length, 11);
});

test("invalid publication dates cannot make capture coverage sufficient", () => {
  const oldCapture = syntheticCapture({
    id: "old-invalid-date-guard",
    reviews: [1, 2, 3, 4].map((day) => syntheticReview(`r${day}`, day)),
    time: "2026-06-01T09:00:00.000Z",
  });
  const latest = syntheticCapture({
    id: "latest-invalid-date-guard",
    reviews: [
      syntheticReview("r1", 1),
      syntheticReview("r2", 2),
      syntheticReview("current-extra", 2),
      {
        ...syntheticReview("bad-date", 2),
        publishedAtDate: "2026-99-99",
      },
    ],
    time: "2026-06-02T09:00:00.000Z",
  });

  const comparison = Selector.compareCaptures(latest, oldCapture);
  assert.equal(comparison.same_store, true);
  assert.equal(comparison.latest_is_later, true);
  assert.equal(comparison.parsed_completely, true);
  assert.equal(comparison.row_ratio, 1);
  assert.equal(comparison.sufficient_coverage, false);
  assert.equal(comparison.comparable, false);

  const result = Selector.consolidateCaptures([oldCapture, latest], "store-a");
  for (const reviewId of ["r3", "r4"]) {
    const olderOnly = result.reviews.find((item) => item.reviewId === reviewId);
    assert.equal(olderOnly.audit_status, "needs_review", reviewId);
    assert.equal(olderOnly.excluded_from_kpis, true, reviewId);
  }
  assert.equal(result.summary.possible_disappeared_count, 0);
  assert.equal(result.summary.needs_review_count, 2);
});

test("missing publication dates cannot extend capture coverage", () => {
  const oldCapture = syntheticCapture({
    id: "old-missing-date-guard",
    reviews: [1, 2, 3, 4].map((day) => syntheticReview(`r${day}`, day)),
    time: "2026-06-01T09:00:00.000Z",
  });
  const latest = syntheticCapture({
    id: "latest-missing-date-guard",
    reviews: [
      syntheticReview("r1", 1),
      syntheticReview("r2", 2),
      syntheticReview("current-extra", 2),
      { reviewId: "missing-date", stars: 5, text: "sin fecha" },
    ],
    time: "2026-06-02T09:00:00.000Z",
  });

  const comparison = Selector.compareCaptures(latest, oldCapture);
  assert.equal(comparison.sufficient_coverage, false);
  assert.equal(comparison.comparable, false);
});
