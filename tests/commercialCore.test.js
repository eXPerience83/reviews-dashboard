const assert = require("node:assert/strict");
const test = require("node:test");

const CommercialCore = require("../app/assets/commercialCore.js");
const { ConfigValidationError } = require("../app/assets/configCodec.js");

function active(id, overrides = {}) {
  return { id, name: id.toUpperCase(), status: "active", ...overrides };
}

function ignored(id, overrides = {}) {
  return { id, name: id.toUpperCase(), status: "ignored", ...overrides };
}

function assertInvalid(salespeople, pattern) {
  assert.throws(
    () => CommercialCore.validateSalespeople(salespeople),
    (error) =>
      error instanceof ConfigValidationError && pattern.test(error.message),
  );
}

test("active without show_in_ranking is ranking eligible", () => {
  const [person] = CommercialCore.getRankingEligibleSalespeople([
    active("ana"),
  ]);
  assert.equal(person.id, "ana");
  assert.equal(person.show_in_ranking, true);
});

test("active with show_in_ranking true is ranking eligible", () => {
  assert.deepEqual(
    CommercialCore.getRankingEligibleSalespeople([
      active("ana", { show_in_ranking: true }),
    ]).map((person) => person.id),
    ["ana"],
  );
});

test("active with show_in_ranking false is excluded", () => {
  assert.deepEqual(
    CommercialCore.getRankingEligibleSalespeople([
      active("ana", { show_in_ranking: false }),
    ]),
    [],
  );
});

test("ignored is excluded from ranking", () => {
  assert.deepEqual(
    CommercialCore.getRankingEligibleSalespeople([ignored("ana")]),
    [],
  );
});

test("ignored with show_in_ranking is rejected", () => {
  assertInvalid(
    [ignored("ana", { show_in_ranking: false })],
    /show_in_ranking.*no se permite/,
  );
});

test("forbidden statuses are rejected", () => {
  for (const status of [
    "candidate",
    "deleted",
    "hidden",
    "visible",
    "hide",
    "unhide",
  ]) {
    assertInvalid([{ id: "ana", name: "Ana", status }], /estado no válido/);
  }
});

test("merged source is excluded from ranking", () => {
  const eligible = CommercialCore.getRankingEligibleSalespeople([
    active("ana"),
    ignored("anita", { merged_into: "ana" }),
  ]);
  assert.deepEqual(
    eligible.map((person) => person.id),
    ["ana"],
  );
});

test("merge target must exist", () => {
  assertInvalid(
    [ignored("anita", { merged_into: "ana" })],
    /destino no existe/,
  );
});

test("an ignored group has no ranking or commercial detection", () => {
  const people = [
    ignored("ana", { aliases: ["Ani"] }),
    ignored("anita", { merged_into: "ana" }),
  ];
  assert.deepEqual(CommercialCore.getRankingEligibleSalespeople(people), []);
  assert.deepEqual(
    CommercialCore.detectCommercials("Ana Anita Ani", people),
    [],
  );
  assert.equal(CommercialCore.resolveCommercialIdentity("anita", people), null);
});

test("self merge is rejected", () => {
  assertInvalid([ignored("ana", { merged_into: "ana" })], /propio comercial/);
});

test("merge cycles are rejected", () => {
  assertInvalid(
    [
      ignored("ana", { merged_into: "bea" }),
      ignored("bea", { merged_into: "ana" }),
    ],
    /ciclo/,
  );
});

test("merged source with show_in_ranking is rejected", () => {
  assertInvalid(
    [
      active("ana"),
      ignored("anita", { merged_into: "ana", show_in_ranking: false }),
    ],
    /show_in_ranking.*no se permite/,
  );
});

test("merged source cannot retain an individual goal", () => {
  assertInvalid(
    [
      active("ana"),
      ignored("anita", {
        goal_reviews_per_month: 12,
        merged_into: "ana",
      }),
    ],
    /goal_reviews_per_month.*no se permite/,
  );
});

test("active salesperson cannot use merged_into", () => {
  assertInvalid(
    [active("ana"), active("anita", { merged_into: "ana" })],
    /merged_into.*solo se permite/,
  );
});

test("aliases are deduped by normalized value", () => {
  const [person] = CommercialCore.validateSalespeople([
    active("ana", { aliases: ["Ana María", " ana maria ", "ANITA"] }),
  ]);
  assert.deepEqual(person.aliases, ["Ana María", "ANITA"]);
});

test("aliases and name from merged source resolve to destination", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("ana", { aliases: ["Ana"] }),
    ignored("anita", {
      aliases: ["Ani", "Anita comercial"],
      merged_into: "ana",
    }),
  ]);
  assert.equal(CommercialCore.resolveCommercialIdentity("ani", index), "ana");
  assert.equal(
    CommercialCore.resolveCommercialIdentity("Anita comercial", index),
    "ana",
  );
  assert.equal(CommercialCore.resolveCommercialIdentity("ANITA", index), "ana");
});

test("ambiguous alias does not resolve to either salesperson", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("ana", { aliases: ["comercial"] }),
    active("bea", { aliases: ["comercial"] }),
  ]);
  assert.equal(
    CommercialCore.resolveCommercialIdentity("comercial", index),
    null,
  );
  assert.deepEqual(
    CommercialCore.detectCommercials("Me atendió Comercial", index),
    [],
  );
});

test("individual goal applies to active ranking-eligible salesperson", () => {
  assert.equal(
    CommercialCore.resolveSalespersonGoal(
      active("ana", { goal_reviews_per_month: 35 }),
      { salesperson_default_reviews_per_month: 20 },
    ),
    35,
  );
});

test("active outside ranking does not compute an individual goal", () => {
  assert.equal(
    CommercialCore.resolveSalespersonGoal(
      active("ana", {
        goal_reviews_per_month: 35,
        show_in_ranking: false,
      }),
      { salesperson_default_reviews_per_month: 20 },
    ),
    null,
  );
});

test("ignored and merged sources do not compute goals", () => {
  assert.equal(CommercialCore.resolveSalespersonGoal(ignored("ana")), null);
  assert.equal(
    CommercialCore.resolveSalespersonGoal(
      ignored("anita", { merged_into: "ana" }),
    ),
    null,
  );
});

test("default salesperson and store goal fallbacks work", () => {
  assert.equal(CommercialCore.resolveSalespersonGoal(active("ana")), 20);
  assert.equal(CommercialCore.resolveStoreGoal(), 200);
  assert.equal(
    CommercialCore.resolveSalespersonGoal(active("ana"), {
      salesperson_default_reviews_per_month: 27,
    }),
    27,
  );
  assert.equal(CommercialCore.resolveStoreGoal(null), 200);
  assert.equal(CommercialCore.resolveSalespersonGoal(active("ana"), null), 20);
});

test("compound aliases suppress a loose single-word alias from another person", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("jose", { aliases: ["jose"] }),
    active("jose-luis", { aliases: ["jose luis"] }),
  ]);
  assert.deepEqual(
    CommercialCore.detectCommercials("Me atendió José Luis", index),
    ["jose-luis"],
  );
  assert.deepEqual(CommercialCore.detectCommercials("Me atendió José", index), [
    "jose",
  ]);
});

test("compound aliases suppress a loose single-word alias even if the compound alias is ambiguous", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("jose", { aliases: ["jose"] }),
    active("jose-luis-a", { aliases: ["jose luis"] }),
    active("jose-luis-b", { aliases: ["jose luis"] }),
  ]);

  assert.deepEqual(
    CommercialCore.detectCommercials("Me atendió José Luis", index),
    [],
  );
});

test("simple alias outside a compound alias range is still detected", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("jose", { aliases: ["jose"] }),
    active("jose-luis", { aliases: ["jose luis"] }),
  ]);

  assert.deepEqual(
    CommercialCore.detectCommercials(
      "Me atendió José Luis y también José",
      index,
    ),
    ["jose-luis", "jose"],
  );
});

test("ignored compound blocks only contained shorter aliases", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("jose", { aliases: ["José"] }),
    active("jose-luis", { aliases: ["José Luis"] }),
    ignored("manual", { aliases: ["José Luis de Apple"] }),
  ]);
  assert.equal(
    CommercialCore.resolveCommercialIdentity("José Luis de Apple", index),
    null,
  );
  assert.deepEqual(
    CommercialCore.detectCommercials("Me atendió José Luis de Apple.", index),
    [],
  );
  assert.deepEqual(
    CommercialCore.detectCommercials(
      "Me atendió José Luis de Apple. Luego José Luis.",
      index,
    ),
    ["jose-luis"],
  );
  assert.deepEqual(
    CommercialCore.detectCommercials("Me atendió José.", index),
    ["jose"],
  );
});

test("ignored merged compounds block short aliases until the destination is active", () => {
  const people = [
    active("jose", { aliases: ["José"] }),
    ignored("manual", { aliases: ["José Luis"], merged_into: "destino" }),
  ];
  for (const destination of [active("destino"), ignored("destino")]) {
    const index = CommercialCore.buildCommercialIndex([...people, destination]);
    assert.deepEqual(
      CommercialCore.detectCommercials("José Luis nos atendió.", index),
      destination.status === "active" ? ["destino"] : [],
    );
    assert.deepEqual(
      CommercialCore.detectCommercials("José nos atendió.", index),
      ["jose"],
    );
  }
});

test("detection returns several distinct active salespeople", () => {
  const index = CommercialCore.buildCommercialIndex([
    active("ana"),
    active("bea"),
  ]);
  assert.deepEqual(
    CommercialCore.detectCommercials("Ana y Bea fueron excelentes", index),
    ["ana", "bea"],
  );
});

test("ignored unmerged salesperson does not participate in detection", () => {
  assert.deepEqual(
    CommercialCore.detectCommercials("Ana fue excelente", [ignored("ana")]),
    [],
  );
});

test("normalization does not mutate caller input", () => {
  const input = [
    active("ana", { aliases: ["Ana"] }),
    ignored("anita", { aliases: ["Ani"], merged_into: "ana" }),
  ];
  const snapshot = structuredClone(input);
  const normalized = CommercialCore.applyCommercialMerges(input);
  assert.deepEqual(input, snapshot);
  assert.notEqual(normalized, input);
  assert.deepEqual(normalized[0].aliases, ["Ana", "Ani", "ANITA"]);
});

test("salesperson id normalization is deterministic", () => {
  assert.equal(
    CommercialCore.normalizeSalespersonId("  José Luís / Centro  "),
    "jose-luis-centro",
  );
});

test("configured internal dots do not join unrelated sentences", () => {
  const people = [
    active("manual", { aliases: ["J. Luis"] }),
    active("luis"),
    active("ana"),
    active("clara"),
    ignored("compound", { aliases: ["Ana Clara"] }),
  ];
  const index = CommercialCore.buildCommercialIndex(people);
  assert.deepEqual(CommercialCore.detectCommercials("J. Luis.", index), [
    "manual",
  ]);
  assert.deepEqual(CommercialCore.detectCommercials("J! Luis.", index), [
    "luis",
  ]);
  assert.deepEqual(CommercialCore.detectCommercials("Ana. Clara.", index), [
    "ana",
    "clara",
  ]);
  assert.deepEqual(CommercialCore.detectCommercials("Ana Clara.", index), []);
});

test("configured aliases respect their internal punctuation and ranking settings", () => {
  for (const separator of [",", ";", "!", "?", "…"]) {
    const alias = `Ana${separator} Clara`;
    const people = [
      active("manual", { aliases: [alias], show_in_ranking: false }),
    ];
    const index = CommercialCore.buildCommercialIndex(people);
    assert.deepEqual(CommercialCore.detectCommercials(alias, index), [
      "manual",
    ]);
    assert.deepEqual(CommercialCore.detectCommercials("Ana Clara", index), []);
    assert.deepEqual(CommercialCore.getRankingEligibleSalespeople(people), []);
  }
});
