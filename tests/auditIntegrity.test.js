const assert = require("node:assert/strict");
const test = require("node:test");

const Importer = require("../app/assets/apifyReviewImporter.js");
const ConfigCodec = require("../app/assets/configCodec.js");
const DashboardConfig = require("../app/assets/dashboardConfig.js");
const DashboardApp = require("../app/assets/dashboardApp.js");
const Selector = require("../app/assets/storeCaptureSelector.js");
const Generator = require("../app/assets/storeGenerator.js");

const row = {
  cid: "111",
  placeId: "demo-place-a",
  publishedAtDate: "2026-11-20",
  reviewId: "demo-review",
  scrapedAt: "2026-11-25T10:00:00Z",
  stars: 5,
  title: "Tienda Demo",
};

function capture(name, rows) {
  return Importer.importReviewFile({
    name,
    text: JSON.stringify(rows),
  })[0];
}

test("all identity checks reject conflicting stable identifiers", () => {
  const current = capture("new.json", [row]);
  for (const store of [
    { ...current.store, placeId: "demo-place-b" },
    { ...current.store, cid: "222" },
  ]) {
    const config = Generator.createDefaultConfig(store);
    assert.equal(ConfigCodec.sameStoreIdentity(store, current.store), false);
    assert.equal(Generator.sameStoreIdentity(store, current.store), false);
    assert.equal(Selector.configMatchesStore(config, current.store), false);
    assert.throws(
      () => DashboardConfig.parseForStore(config, current.store),
      /otra tienda/,
    );
    assert.throws(
      () =>
        Generator.stageReviewUpdate(
          { store, reviews: current.reviews },
          current,
        ),
      /otra tienda/,
    );
  }
  assert.equal(
    ConfigCodec.sameStoreIdentity({ id: current.store.id }, current.store),
    true,
  );
});

test("consolidation rejects incompatible stores but allows individual selection", () => {
  const latest = capture("new.json", [row]);
  const older = capture("old.json", [
    { ...row, cid: "222", scrapedAt: "2026-11-24T10:00:00Z" },
  ]);
  const captures = [latest, older];
  assert.equal(Selector.compareCaptures(latest, older).comparable, false);
  assert.equal(Selector.createSelectionModel(captures).can_generate, false);
  assert.throws(
    () => Selector.consolidateCaptures(captures, latest.store_id),
    /identificadores de tienda incompatibles/,
  );
  const payload = Selector.selectedPayloadForCapture(
    captures,
    latest.store_id,
    latest.capture_id,
    null,
    "single",
  );
  assert.equal(payload.store.cid, "111");
  assert.equal(payload.reviews.length, 1);
});

test("generator blocks conflicting duplicates but accepts identical ones", () => {
  const bad = capture("bad.json", [row, { ...row, stars: 1 }]);
  const good = capture("good.json", [row, row]);
  assert.equal(bad.conflicting_duplicate_count, 1);
  assert.equal(Selector.createSelectionModel([bad]).can_generate, false);
  assert.throws(() => Selector.selectedPayloadForCapture([bad]), /duplicados/);
  assert.equal(Selector.createSelectionModel([good]).can_generate, true);
  assert.equal(Selector.selectedPayloadForCapture([good]).reviews.length, 1);
  assert.throws(
    () => Selector.consolidateCaptures([good, bad], good.store_id),
    /duplicados/,
  );
});

test("fractional review stars remain excluded and cannot replace a snapshot alone", () => {
  const good = capture("good.json", [row]);
  const bad = capture("bad.json", [{ ...row, stars: 4.5 }]);
  assert.equal(bad.reviews[0].excluded_from_kpis, true);
  assert.equal(bad.reviews[0].exclusion_reason, "estrellas inválidas");
  assert.throws(
    () =>
      Generator.stageReviewUpdate(
        { store: good.store, reviews: good.reviews },
        bad,
      ),
    /estrellas válidas/,
  );
});

test("consolidation and update agree on canonical edit evidence", () => {
  const latest = capture("new.json", [row]);
  const older = capture("old.json", [
    {
      ...row,
      isEdited: true,
      scrapedAt: "2026-11-24T10:00:00Z",
      stars: 1,
    },
  ]);
  const merged = Selector.consolidateCaptures([latest, older], latest.store_id)
    .reviews[0];
  const updated = Generator.stageReviewUpdate(
    { store: older.store, reviews: older.reviews },
    latest,
  ).payload.reviews[0];
  for (const review of [merged, updated]) {
    assert.equal(review.is_edited, true);
    assert.equal(review.excluded_from_kpis, true);
    assert.equal(review.exclusion_reason, "editada");
    assert.equal(review.stars, 5);
  }
});

test("relative dates cannot inflate incremental KPIs without original review IDs", () => {
  const old = capture("old.json", [{ ...row, publishAt: "Hace 5 días" }]);
  const next = capture("next.json", [
    {
      ...row,
      publishAt: "Hace una semana",
      scrapedAt: "2026-11-27T10:00:00Z",
    },
  ]);
  // Explicit legacy observations, not newly admitted raw input.
  for (const legacy of [old, next]) {
    legacy.reviews[0].reviewId = "local-0123456789abcdef";
    legacy.reviews[0].reviewIdSource = "local_hash";
  }
  const payload = Selector.selectedPayloadForCapture(
    [old],
    old.store_id,
    old.capture_id,
    Generator.createDefaultConfig(old.store),
  );
  const restored = Generator.parseDashboardBackup(
    Generator.exportDashboardBackup(payload),
  );
  assert.equal(restored.reviews[0].reviewId, old.reviews[0].reviewId);
  assert.equal(restored.reviews[0].reviewIdSource, "local_hash");
  assert.equal(
    restored.reviews[0].excluded_from_kpis,
    payload.reviews[0].excluded_from_kpis,
  );
  const before = JSON.stringify(payload);
  for (const incoming of [
    next,
    { ...next, reviews: [{ ...next.reviews[0], text: "Changed", stars: 4 }] },
    {
      ...next,
      reviews: [
        {
          ...next.reviews[0],
          reviewId: "new-original-id",
          reviewIdSource: undefined,
        },
      ],
    },
  ]) {
    assert.throws(
      () => Generator.stageIncrementalReviewUpdate(payload, incoming),
      /faltan IDs originales/,
    );
    assert.equal(JSON.stringify(payload), before);
  }
  const replay = Generator.stageIncrementalReviewUpdate(payload, old);
  assert.equal(replay.payload.reviews.length, 1);
  assert.equal(replay.counts.added, 0);
  assert.equal(replay.replay, true);
  assert.equal(JSON.stringify(replay.payload), before);
  assert.equal(Selector.createSelectionModel([old, next]).can_generate, false);
  const stable = capture("stable.json", [row]);
  const stablePayload = Selector.selectedPayloadForCapture([stable]);
  assert.throws(
    () => Generator.stageIncrementalReviewUpdate(stablePayload, next),
    /faltan IDs originales/,
  );
  assert.throws(
    () => Generator.stageHistoricalReviewImport(stablePayload, [old]),
    /faltan IDs originales/,
  );
  assert.throws(
    () => Selector.consolidateCaptures([old, next], old.store_id),
    /faltan IDs originales/,
  );
  const ambiguous = capture("ambiguous.json", [
    { ...row, reviewId: undefined },
    { ...row, reviewId: undefined },
  ]);
  assert.equal(ambiguous.missing_review_id_count, 2);
  assert.equal(ambiguous.reviews.length, 0);
  assert.equal(Selector.createSelectionModel([ambiguous]).can_generate, false);
});

test("missing original ids never inflate new observations or establish coverage", () => {
  const old = capture("old.json", [row]);
  const payload = Selector.selectedPayloadForCapture([old]);
  const before = JSON.stringify(payload);
  const next = capture("next.json", [
    { ...row, scrapedAt: "2026-11-27T10:00:00Z" },
    { ...row, reviewId: undefined, publishAt: "Hace una semana" },
    { ...row, reviewId: " ", stars: 4, text: "Changed" },
  ]);
  assert.equal(next.input_row_count, 3);
  assert.equal(next.missing_review_id_count, 2);
  assert.equal(next.coverage_unverified, true);
  assert.equal(next.reviews.length, 1);
  const staged = Generator.stageIncrementalReviewUpdate(payload, next);
  assert.equal(staged.payload.reviews.length, 1);
  assert.equal(staged.counts.added, 0);
  assert.equal(staged.counts.flagged, 0);
  assert.equal(staged.payload.capture.missing_review_id_count, 2);
  assert.equal(JSON.stringify(payload), before);
  const invalid = capture("invalid.json", [{ ...row, reviewId: undefined }]);
  assert.equal(Selector.createSelectionModel([invalid]).can_generate, false);
  assert.throws(
    () => Generator.stageIncrementalReviewUpdate(payload, invalid),
    /identificador original/,
  );
  assert.throws(
    () => Generator.stageHistoricalReviewImport(payload, [invalid]),
    /identificador original/,
  );
  assert.notEqual(
    Generator.sourceFingerprint(next),
    Generator.sourceFingerprint({ ...next, missing_review_id_count: 1 }),
  );
  assert.equal(JSON.stringify(payload), before);
});

test("historical omissions remain visible after apply, restore and replay", () => {
  const latest = capture("latest.json", [row]);
  const older = capture("older.json", [
    { ...row, reviewId: "historic", scrapedAt: "2026-11-21T10:00:00Z" },
    { ...row, reviewId: undefined, scrapedAt: "2026-11-21T10:00:00Z" },
  ]);
  const initial = {
    ...Selector.selectedPayloadForCapture([latest]),
    config: Generator.createDefaultConfig(latest.store),
  };
  const staged = Generator.stageHistoricalReviewImport(initial, [older]);
  assert.equal(staged.missingIdCount, 1);
  assert.match(
    DashboardApp.updatePreviewForDisplay(
      { ...staged, previewKind: "history" },
      "en",
    ),
    /1 rows without/,
  );
  assert.equal(DashboardApp.omittedReviewIdCount(staged.payload), 1);
  assert.equal(staged.payload.reviews.length, 2);
  assert.equal(staged.payload.capture.coverage_unverified, true);
  const restored = Generator.parseDashboardBackup(
    Generator.exportDashboardBackup(staged.payload),
  );
  assert.equal(DashboardApp.omittedReviewIdCount(restored), 1);
  const replay = Generator.stageHistoricalReviewImport(restored, [older]);
  assert.equal(replay.missingIdCount, 0);
  assert.equal(DashboardApp.omittedReviewIdCount(replay.payload), 1);
  assert.deepEqual(replay.payload.reviews, restored.reviews);
  const next = capture("next.json", [
    { ...row, scrapedAt: "2026-11-27T10:00:00Z" },
  ]);
  const updated = Generator.stageIncrementalReviewUpdate(restored, next);
  assert.equal(DashboardApp.omittedReviewIdCount(updated.payload), 1);
});

test("source replay cannot inject historical exclusions after a newer observation", () => {
  const latest = capture("latest.json", [
    { ...row, scrapedAt: "2026-11-27T10:00:00Z" },
  ]);
  const older = capture("old.json", [
    {
      ...row,
      reviewId: "historic",
      stars: 3,
      scrapedAt: "2026-11-21T10:00:00Z",
    },
  ]);
  const newer = capture("later.json", [
    {
      ...row,
      reviewId: "historic",
      stars: 4,
      scrapedAt: "2026-11-22T10:00:00Z",
    },
  ]);
  const initial = {
    ...Selector.selectedPayloadForCapture([latest]),
    config: Generator.createDefaultConfig(latest.store),
  };
  const payload = Generator.stageHistoricalReviewImport(initial, [
    older,
    newer,
  ]).payload;
  const restored = Generator.parseDashboardBackup(
    Generator.exportDashboardBackup(payload),
  );
  const before = JSON.stringify(restored);
  const conflicting = capture("old.json", [
    {
      ...row,
      reviewId: "historic",
      stars: 1,
      isEdited: true,
      scrapedAt: "2026-11-21T10:00:00Z",
    },
  ]);
  assert.throws(
    () => Generator.stageHistoricalReviewImport(restored, [conflicting]),
    /contenido incompatible/,
  );
  assert.equal(JSON.stringify(restored), before);
  const same = Generator.stageHistoricalReviewImport(restored, [older]).payload;
  assert.deepEqual(same.reviews, restored.reviews);
  const legacy = {
    ...restored,
    source_files: restored.source_files.map(
      ({ observation_fingerprint, ...file }) => ({
        ...file,
        observation_fingerprint: undefined,
      }),
    ),
  };
  assert.throws(
    () => Generator.stageHistoricalReviewImport(legacy, [older]),
    /sin huella verificable/,
  );
});

test("portable backup preserves selected theme without changing reviews", () => {
  const source = capture("theme.json", [row]);
  const payload = Selector.selectedPayloadForCapture([source]);
  const config = {
    ...Generator.createDefaultConfig(source.store),
    theme_id: "blue",
  };
  const restored = Generator.parseDashboardBackup(
    Generator.exportDashboardBackup({ ...payload, config }),
  );
  assert.equal(restored.config.theme_id, "blue");
  assert.deepEqual(restored.reviews, payload.reviews);
});
