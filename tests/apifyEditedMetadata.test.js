const assert = require("node:assert/strict");
const test = require("node:test");
const Importer = require("../app/assets/apifyReviewImporter.js");

const positive = [
  "Editado Hace 4 días",
  "Editado 2 semanas atrás",
  "Fecha de edición: Hace 2 meses",
  "Edited 2 weeks ago",
  "Edited a week ago",
  "Last edited yesterday",
  "Modifié il y a 4 jours",
  "Modifiée il y a une semaine",
  "Bearbeitet vor 4 Tagen",
  "Zuletzt bearbeitet vor einer Woche",
  "Editado há 4 dias",
  "Editada ontem",
  "Modificato 4 giorni fa",
  "Modificata una settimana fa",
  "Edited on 2026-11-25",
  "Editado",
  "Fecha de edición: 25/11/2026",
  "Edited\u00a02 days ago",
];
const negative = [
  "Not edited",
  "Unedited",
  "Edited: no",
  "Edited by owner",
  "not edited 2 days ago",
  "Non modifié il y a 4 jours",
  "Nicht bearbeitet",
  "Não editado",
  "Non modificato",
  "Editado por el propietario",
  "Editado: no",
  "EditadosXYZ",
  "hace 2 días",
  "2 weeks ago",
  "il y a 4 jours",
  "vor 4 Tagen",
  "há 4 dias",
  "4 giorni fa",
  "",
  null,
  "2026-11-25",
  "fecha de edición desconocida",
  "Editado hace algo",
  "Edited 4 days by owner",
  "Modifié il y a un commentaire",
];

function imported(publishAt, overrides = {}) {
  const row = {
    placeId: "demo-place-edit-metadata",
    reviewId: "review-demo-edit",
    stars: 5,
    text: "Modifié il y a 4 jours",
    textTranslated: "Edited 4 days ago",
    language: "fr",
    publishAt,
    publishedAtDate: "2026-11-20T12:00:00Z",
    scrapedAt: "2026-11-28T12:00:00Z",
    ...overrides,
  };
  return Importer.importReviewFile({
    id: "edit-metadata.jsonl",
    name: "edit-metadata.jsonl",
    lastModified: Date.UTC(2026, 10, 28),
    text: JSON.stringify(row),
  })[0].reviews[0];
}

test("affirmative synthetic edit metadata in six languages is excluded", () => {
  for (const publishAt of positive) {
    const row = imported(publishAt);
    assert.equal(row.is_edited, true, publishAt);
    assert.equal(row.excluded_from_kpis, true, publishAt);
    assert.equal(row.exclusion_reason, "editada", publishAt);
    assert.equal(row.publishAt, publishAt);
    assert.equal(row.publishedAtDate, "2026-11-20T12:00:00Z");
    assert.equal(row.language, "fr");
    assert.equal(row.reviewId, "review-demo-edit");
  }
});

test("negative or unknown metadata and review body do not infer edits", () => {
  for (const publishAt of negative) {
    const row = imported(publishAt);
    assert.equal(row.is_edited, undefined, String(publishAt));
    assert.equal(row.excluded_from_kpis, undefined, String(publishAt));
  }
});

test("structured edit evidence remains authoritative", () => {
  const row = imported("Not edited", { isEdited: true });
  assert.equal(row.is_edited, true);
  assert.equal(row.excluded_from_kpis, true);
  assert.equal(row.exclusion_reason, "editada");
});

test("relative metadata alone does not invent an absolute date", () => {
  const row = imported("Modifié il y a 4 jours", { publishedAtDate: null });
  assert.equal(row.is_edited, true);
  assert.equal(row.publishedAtDate, undefined);
});
