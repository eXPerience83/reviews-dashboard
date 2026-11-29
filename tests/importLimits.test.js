const assert = require("node:assert/strict");
const test = require("node:test");
const Codec = require("../app/assets/configCodec.js");
const Importer = require("../app/assets/apifyReviewImporter.js");
const Generator = require("../app/assets/storeGenerator.js");
const I18n = require("../app/assets/dashboardI18n.js");

const limits = Codec.IMPORT_LIMITS;

test("oversized browser files are rejected before any read", async () => {
  for (const kind of ["reviewFileBytes", "configBytes", "backupBytes"]) {
    let reads = 0;
    const file = {
      size: limits[kind] + 1,
      text: async () => {
        reads += 1;
        return "";
      },
    };
    await assert.rejects(Codec.readImportFile(file, kind), /supera/);
    assert.equal(reads, 0);
  }
});

test("review batch checks file count and cumulative byte size", () => {
  const file = { size: limits.reviewFileBytes };
  assert.doesNotThrow(() => Codec.assertReviewFileBatch([file, file]));
  assert.throws(
    () => Codec.assertReviewFileBatch([file, file, { size: 1 }]),
    /64 MiB/,
  );
  assert.throws(
    () => Codec.assertReviewFileBatch(Array(129).fill({ size: 0 })),
    /128 archivos/,
  );
});

test("byte limits count UTF-8 and reject actual oversized text", async () => {
  assert.equal(Codec.importTextBytes("aé漢😀", "configBytes"), 10);
  const text = "é".repeat(limits.configBytes / 2 + 1);
  assert.throws(() => Codec.parseConfig(text), /2 MiB/);
  await assert.rejects(
    Codec.readImportFile({ size: 1, text: async () => text }, "configBytes"),
    /2 MiB/,
  );
  assert.throws(
    () => Generator.parseDashboardBackup(" ".repeat(limits.backupBytes + 1)),
    /96 MiB/,
  );
});

test("JSON and JSONL enforce row budget before normalization", () => {
  const row = { placeId: "synthetic", reviewId: "r", stars: 5 };
  const line = JSON.stringify(row);
  for (const [format, text] of [
    ["json", JSON.stringify([row, row, row])],
    ["json", JSON.stringify({ reviews: [row, row, row] })],
    ["jsonl", line + "\n\n" + line + "\r\n" + line],
  ]) {
    assert.throws(
      () => Importer.parseReviewText(text, { format, remaining: 2 }),
      /50000 filas/,
    );
  }
  const parsed = Importer.parseReviewText("\n" + line + "\r\n\n" + line, {
    remaining: 2,
  });
  assert.deepEqual(
    parsed.map((entry) => entry.location),
    ["línea 2", "línea 4"],
  );
});

test("batch row limit counts duplicates before deduplication", () => {
  const line = JSON.stringify({
    placeId: "synthetic",
    reviewId: "r",
    stars: 5,
  });
  const first = {
    name: "first.jsonl",
    text: (line + "\n").repeat(limits.reviewRows),
  };
  const second = { name: "second.jsonl", text: line };
  const captures = Importer.importReviewFiles([first]);
  assert.equal(captures[0].row_count, 1);
  assert.equal(captures[0].input_row_count, limits.reviewRows);
  assert.throws(
    () => Importer.importReviewFiles([first, second]),
    /50000 filas/,
  );
});

test("limit diagnostics are translated without hiding native errors", () => {
  for (const locale of Codec.LOCALES) {
    assert.equal(
      I18n.diagnostic(locale, "La configuración supera 2 MiB."),
      I18n.t(locale, "error.limitConfig"),
    );
    assert.equal(I18n.diagnostic(locale, "HTTP 403"), "HTTP 403");
  }
});

function fixture() {
  const store = { id: "synthetic", placeId: "synthetic" };
  const config = Codec.parseConfig(Generator.createDefaultConfig(store));
  const capture = Importer.importReviewFile({
    name: "synthetic.jsonl",
    text: JSON.stringify({
      placeId: "synthetic",
      reviewId: "new-review",
      stars: 5,
      captureFinishedAt: "2026-11-28T10:00:00Z",
    }),
  })[0];
  const previous = {
    store,
    config,
    reviews: [{ reviewId: "old-review", stars: 5 }],
    capture: {
      capture_id: "old",
      capture_finished_at: "2026-11-27T10:00:00Z",
      consolidation_mode: "single",
    },
    source_files: [{ capture_id: "old", name: "old.jsonl" }],
  };
  return { config, capture, previous };
}

test("accumulated source limit rejects an update without mutating the payload", () => {
  const { previous, capture } = fixture();
  previous.source_files = Array.from(
    { length: limits.dashboardSources },
    (_, index) => ({ capture_id: "old-" + index }),
  );
  const before = JSON.stringify(previous);
  assert.throws(
    () => Generator.stageIncrementalReviewUpdate(previous, capture),
    /1024 fuentes/,
  );
  assert.equal(JSON.stringify(previous), before);
});

test("accumulated row and reference limits are checked independently", () => {
  const { previous } = fixture();
  const review = previous.reviews[0];
  assert.throws(
    () =>
      Generator.assertPayloadLimits({
        ...previous,
        reviews: Array(limits.reviewRows + 1).fill(review),
      }),
    /50000 filas/,
  );
  const references = Array(limits.dashboardReferences / 2 + 1).fill("old");
  assert.throws(
    () =>
      Generator.assertPayloadLimits({
        ...previous,
        reviews: [
          { ...review, source_capture_ids: references },
          { reviewId: "other", source_capture_ids: references },
        ],
      }),
    /250000 referencias/,
  );
});

test("historical import exceeding the source limit preserves the original", () => {
  const { previous, capture } = fixture();
  previous.source_files = Array.from(
    { length: limits.dashboardSources },
    (_, index) => ({ capture_id: "old-" + index }),
  );
  const before = JSON.stringify(previous);
  assert.throws(
    () =>
      Generator.stageHistoricalReviewImport(previous, [
        {
          ...capture,
          capture_finished_at: "2026-11-26T10:00:00Z",
        },
      ]),
    /1024 fuentes/,
  );
  assert.equal(JSON.stringify(previous), before);
});

test("accumulated payload bytes are limited before generating a dashboard", () => {
  const { previous } = fixture();
  const text = "x".repeat(limits.dashboardBytes / 4);
  const large = {
    ...previous,
    reviews: Array.from({ length: 4 }, (_, index) => ({
      reviewId: String(index),
      text,
    })),
  };
  assert.throws(() => Generator.buildDashboardHtml(large), /64 MiB/);
});

test("configuration limits bound raw people, aliases and metadata structure", () => {
  const { config } = fixture();
  const person = { id: "demo", name: "Demo", status: "active" };
  assert.throws(
    () =>
      Codec.parseConfig({
        ...config,
        salespeople: Array(limits.configPeople + 1).fill(person),
      }),
    /1000 comerciales/,
  );
  assert.throws(
    () =>
      Codec.parseConfig({
        ...config,
        salespeople: [
          { ...person, aliases: Array(limits.configAliases + 1).fill("Demo") },
        ],
      }),
    /10000 aliases/,
  );
  let metadata = {};
  for (let index = 0; index < limits.configDepth; index += 1) {
    metadata = { nested: metadata };
  }
  assert.throws(() => Codec.parseConfig({ ...config, metadata }), /32 niveles/);
  assert.throws(
    () =>
      Codec.parseConfig({
        ...config,
        metadata: { nodes: Array(limits.configNodes).fill(null) },
      }),
    /100000 elementos/,
  );
  assert.deepEqual(Codec.parseConfig(Codec.exportConfig(config)), config);
});
