const assert = require("node:assert/strict");
const test = require("node:test");

const Importer = require("../app/assets/apifyReviewImporter.js");
const Selector = require("../app/assets/storeCaptureSelector.js");

function jsonl(rows) {
  return rows.map((row) => JSON.stringify(row)).join("\n");
}

function file(name, rows, lastModified = Date.UTC(2026, 5, 1)) {
  return {
    id: name,
    lastModified,
    name,
    text: typeof rows === "string" ? rows : jsonl(rows),
  };
}

function review(overrides = {}) {
  return {
    address: "Calle Demo 1",
    placeId: "demo-place-a",
    reviewId: "review-1",
    scrapedAt: "2026-06-01T10:00:00.000Z",
    stars: 5,
    text: "Muy buena atención",
    title: "Tienda Demo A",
    ...overrides,
  };
}

test("JSONL rows with different scrapedAt values form one complete file/store capture", () => {
  const captures = Importer.importReviewFile(
    file("capture.jsonl", [
      review({ reviewId: "review-1", scrapedAt: "2026-06-01T08:00:00Z" }),
      review({ reviewId: "review-2", scrapedAt: "2026-06-01T12:00:00Z" }),
      review({ reviewId: "review-3", scrapedAt: "2026-06-01T10:00:00Z" }),
    ]),
  );

  assert.equal(captures.length, 1);
  assert.equal(captures[0].row_count, 3);
  assert.deepEqual(
    captures[0].reviews.map((item) => item.reviewId),
    ["review-1", "review-2", "review-3"],
  );
  assert.equal(captures[0].capture_started_at, "2026-06-01T08:00:00.000Z");
  assert.equal(captures[0].capture_finished_at, "2026-06-01T12:00:00.000Z");
  assert.equal(captures[0].sort_timestamp, "2026-06-01T12:00:00.000Z");
});

test("JSON arrays and provisional store/reviews JSON are supported", () => {
  const arrayCaptures = Importer.importReviewFile(
    file("reviews.json", JSON.stringify([review()])),
  );
  assert.equal(arrayCaptures[0].reviews[0].text, "Muy buena atención");

  const wrapperCaptures = Importer.importReviewFile(
    file(
      "wrapper.json",
      JSON.stringify({
        reviews: [{ reviewId: "wrapped-1", stars: 4, text: "Correcto" }],
        store: {
          address: "Calle Demo 2",
          id: "store-demo-wrapper",
          title: "Tienda Demo Wrapper",
        },
      }),
    ),
  );
  assert.equal(wrapperCaptures[0].store.id, "store-demo-wrapper");
  assert.equal(wrapperCaptures[0].reviews[0].reviewId, "wrapped-1");
});

test("review identity never comes from store metadata", () => {
  const store = {
    id: "demo",
    reviewId: "shared",
    reviewIdSource: "local_hash",
  };
  const rows = [
    { reviewId: "original-A", stars: 5 },
    { stars: 5 },
    { reviewId: "legacy", reviewIdSource: "local_hash", stars: 4 },
  ];
  for (const [name, text] of [
    ["wrapped.json", JSON.stringify({ store, reviews: rows })],
    ["nested.jsonl", jsonl(rows.map((row) => ({ ...row, store })))],
  ]) {
    const [capture] = Importer.importReviewFile(file(name, text));
    assert.deepEqual(
      capture.reviews.map((row) => row.reviewId),
      ["original-A"],
    );
    assert.equal(capture.input_row_count, 3);
    assert.equal(capture.missing_review_id_count, 2);
    assert.equal(capture.coverage_unverified, true);
  }
});

test("malformed JSONL reports its source line", () => {
  assert.throws(
    () =>
      Importer.importReviewFile(
        file("broken.jsonl", `${JSON.stringify(review())}\n{"reviewId":`),
      ),
    /broken\.jsonl: JSONL no válido en la línea 2/,
  );
});

test("non-object JSON rows fail before store detection with source context", () => {
  for (const invalidRow of [null, "not a review", 42, []]) {
    assert.throws(
      () =>
        Importer.importReviewFile(
          file("invalid-row.json", JSON.stringify([invalidRow])),
        ),
      /invalid-row\.json: elemento 1 debe ser un objeto/,
    );
  }
});

test("two files for one store remain two captures and latest selects a full capture", () => {
  const captures = Importer.importReviewFiles([
    file("older.jsonl", [
      review({ reviewId: "old-1", scrapedAt: "2026-05-01T08:00:00Z" }),
      review({ reviewId: "old-2", scrapedAt: "2026-05-01T09:00:00Z" }),
    ]),
    file("latest.jsonl", [
      review({ reviewId: "new-1", scrapedAt: "2026-06-02T08:00:00Z" }),
      review({ reviewId: "new-2", scrapedAt: "2026-06-02T09:00:00Z" }),
      review({ reviewId: "new-3", scrapedAt: "2026-06-02T10:00:00Z" }),
    ]),
  ]);
  assert.equal(captures.length, 2);

  const selection = Selector.createSelectionModel(
    captures,
    "placeId:demo-place-a",
    null,
    null,
    "latest",
  );
  assert.equal(selection.selected_capture.source_file_name, "latest.jsonl");
  assert.equal(selection.selected_capture.row_count, 3);
  assert.deepEqual(
    selection.selected_capture.reviews.map((item) => item.reviewId),
    ["new-1", "new-2", "new-3"],
  );
  assert.equal(selection.mode, "latest");
  assert.equal(selection.capture_options.length, 2);
  assert.equal(selection.can_generate, true);
  const payload = Selector.selectedPayloadForCapture(
    captures,
    "placeId:demo-place-a",
    selection.selected_capture_id,
    null,
    "latest",
  );
  assert.equal(payload.source_files.length, 1);
  assert.deepEqual(
    payload.reviews.map((item) => item.reviewId),
    ["new-1", "new-2", "new-3"],
  );
});

test("a mixed-store file creates one complete capture per store", () => {
  const captures = Importer.importReviewFile(
    file("mixed.jsonl", [
      review({ reviewId: "a-1" }),
      review({ reviewId: "a-2" }),
      review({
        address: "Avenida Demo 2",
        placeId: "demo-place-b",
        reviewId: "b-1",
        title: "Tienda Demo B",
      }),
      review({
        address: "Avenida Demo 2",
        placeId: "demo-place-b",
        reviewId: "b-2",
        title: "Tienda Demo B",
      }),
    ]),
  );

  assert.equal(captures.length, 2);
  assert.deepEqual(
    captures.map((capture) => [capture.store_id, capture.row_count]),
    [
      ["placeId:demo-place-a", 2],
      ["placeId:demo-place-b", 2],
    ],
  );
});

test("reviews dedupe by reviewId and omit rows without original ids", () => {
  const captures = Importer.importReviewFile(
    file("dedupe.jsonl", [
      review({ reviewId: "duplicate", text: "Primera" }),
      review({ reviewId: "duplicate", text: "Segunda" }),
      review({ reviewId: undefined, text: "Sin ID" }),
      review({ reviewId: undefined, text: "Otra sin ID" }),
      review({ reviewId: "local-0123456789abcdef" }),
      review({ reviewId: "legacy", reviewIdSource: "local_hash" }),
    ]),
  );
  const capture = captures[0];
  assert.equal(capture.reviews.length, 1);
  assert.equal(capture.reviews[0].text, "Primera");
  assert.equal(capture.input_row_count, 6);
  assert.equal(capture.missing_review_id_count, 4);
  assert.equal(capture.conflicting_duplicate_count, 1);
  assert.equal(capture.coverage_unverified, true);
});

test("sort timestamp falls back to file lastModified without valid scrapedAt", () => {
  const lastModified = Date.UTC(2026, 4, 3, 10, 30);
  const [capture] = Importer.importReviewFile(
    file("fallback.jsonl", [review({ scrapedAt: "invalid" })], lastModified),
  );
  assert.equal(capture.capture_started_at, null);
  assert.equal(capture.capture_finished_at, null);
  assert.equal(capture.sort_timestamp, new Date(lastModified).toISOString());
});

test("invalid stars, missing store identity, and empty files are actionable errors", () => {
  const captures = Importer.importReviewFile(
    file("stars.jsonl", [review({ stars: 6 })]),
  );
  assert.equal(captures[0].reviews.length, 1);
  assert.equal(captures[0].reviews[0].excluded_from_kpis, true);
  assert.equal(captures[0].reviews[0].exclusion_reason, "estrellas inválidas");
  assert.equal(captures[0].reviews[0].stars, undefined);
  assert.throws(
    () =>
      Importer.importReviewFile(
        file("store.jsonl", [{ reviewId: "review-1", stars: 5, text: "Bien" }]),
      ),
    /no contiene placeId, cid, store\.id ni title \+ address/,
  );
  assert.throws(
    () => Importer.importReviewFile(file("empty.jsonl", " \n ")),
    /el archivo está vacío/,
  );
  assert.throws(
    () => Importer.importReviewFile(file("empty.json", "[]")),
    /no contiene reseñas/,
  );
});

test("invalid star variants are excluded without breaking import", () => {
  for (const badStars of [null, "nope", undefined, 0]) {
    const captures = Importer.importReviewFile(
      file("bad-stars.jsonl", [
        review({ reviewId: "valid", stars: 5 }),
        review({ reviewId: `bad-${badStars}`, stars: badStars }),
      ]),
    );
    assert.equal(captures[0].reviews.length, 2);
    assert.equal(captures[0].reviews[0].excluded_from_kpis, undefined);
    assert.equal(captures[0].reviews[0].stars, 5);
    assert.equal(captures[0].reviews[1].excluded_from_kpis, true);
    assert.equal(
      captures[0].reviews[1].exclusion_reason,
      "estrellas inválidas",
    );
  }
});

test("edited and excluded flags are normalized and preserved for audit", () => {
  const captures = Importer.importReviewFile(
    file("audit.jsonl", [
      review({ isEdited: true, reviewId: "edited" }),
      review({ excludeFromKpis: "true", reviewId: "excluded" }),
    ]),
  );
  assert.deepEqual(
    captures[0].reviews.map((review) => ({
      excluded_from_kpis: review.excluded_from_kpis,
      exclusion_reason: review.exclusion_reason,
      is_edited: review.is_edited,
      reviewId: review.reviewId,
    })),
    [
      {
        excluded_from_kpis: true,
        exclusion_reason: "editada",
        is_edited: true,
        reviewId: "edited",
      },
      {
        excluded_from_kpis: true,
        exclusion_reason: "excluida",
        is_edited: false,
        reviewId: "excluded",
      },
    ],
  );
});

test("publishAt edit indicators are detected and excluded from KPIs", () => {
  const captures = Importer.importReviewFile(
    file("publishAt.jsonl", [
      review({ publishAt: "Editado Hace 4 días", reviewId: "edited-4d" }),
      review({
        publishAt: "Editado 2 semanas atrás",
        reviewId: "edited-2w",
      }),
      review({
        publishAt: "Fecha de edición: Hace 2 meses",
        reviewId: "edited-2m",
      }),
      review({ publishAt: "Edited 2 weeks ago", reviewId: "edited-en" }),
    ]),
  );
  assert.deepEqual(
    captures[0].reviews.map((r) => ({
      excluded_from_kpis: r.excluded_from_kpis,
      exclusion_reason: r.exclusion_reason,
      is_edited: r.is_edited,
      reviewId: r.reviewId,
    })),
    [
      {
        excluded_from_kpis: true,
        exclusion_reason: "editada",
        is_edited: true,
        reviewId: "edited-4d",
      },
      {
        excluded_from_kpis: true,
        exclusion_reason: "editada",
        is_edited: true,
        reviewId: "edited-2w",
      },
      {
        excluded_from_kpis: true,
        exclusion_reason: "editada",
        is_edited: true,
        reviewId: "edited-2m",
      },
      {
        excluded_from_kpis: true,
        exclusion_reason: "editada",
        is_edited: true,
        reviewId: "edited-en",
      },
    ],
  );
});

test("edit indicators in review text are not used for edit detection", () => {
  const captures = Importer.importReviewFile(
    file("no-text-edit.jsonl", [
      review({
        publishAt: "hace 2 días",
        reviewId: "normal-publishAt",
        text: "Editado el texto",
      }),
    ]),
  );
  assert.equal(captures[0].reviews[0].excluded_from_kpis, undefined);
  assert.equal(captures[0].reviews[0].is_edited, undefined);
});

test("edited review mentioning a commercial is excluded from store and ranking", () => {
  const captures = Importer.importReviewFile(
    file("edited-commercial.jsonl", [
      review({
        publishAt: "Editado Hace 4 días",
        reviewId: "edited-commercial",
        text: "Ana fue genial",
      }),
    ]),
  );
  assert.equal(captures[0].reviews[0].excluded_from_kpis, true);
  assert.equal(captures[0].reviews[0].is_edited, true);
  assert.equal(captures[0].reviews[0].exclusion_reason, "editada");
});

test("edited low-score review is excluded from KPI alerts", () => {
  const captures = Importer.importReviewFile(
    file("edited-low.jsonl", [
      review({
        publishAt: "Editado Hace 4 días",
        reviewId: "edited-low",
        stars: 1,
      }),
    ]),
  );
  assert.equal(captures[0].reviews[0].excluded_from_kpis, true);
  assert.equal(captures[0].reviews[0].is_edited, true);
  assert.equal(captures[0].reviews[0].exclusion_reason, "editada");
});
