const assert = require("node:assert/strict");
const test = require("node:test");

const Analytics = require("../app/assets/dashboardAnalytics.js");
const ConfigCodec = require("../app/assets/configCodec.js");
const DashboardConfig = require("../app/assets/dashboardConfig.js");
const SpanishNameCatalog = require("../app/assets/spanishNameCatalog.js");

function config(salespeople = []) {
  return ConfigCodec.parseConfig({
    config_type: "google_reviews_store_config",
    goals: {
      salesperson_default_reviews_per_month: 20,
      store_reviews_per_month: 200,
    },
    salespeople,
    schema_version: 1,
    store: { id: "store-demo" },
  });
}

function active(id, overrides = {}) {
  return {
    aliases: [id],
    id,
    name: id.charAt(0).toUpperCase() + id.slice(1),
    show_in_ranking: true,
    status: "active",
    ...overrides,
  };
}

function review(reviewId, publishedAtDate, text, stars = 5) {
  return { publishedAtDate, reviewId, stars, text };
}

test("catalog fallback activates one contextual mention", () => {
  const result = Analytics.enrichConfigWithFallback(
    [review("r1", "2026-06-10", "Lola nos atendió estupendamente")],
    config(),
  );
  assert.deepEqual(result.added_ids, ["dolores"]);
  assert.equal(result.config.salespeople[0].status, "active");
  assert.equal(result.config.salespeople[0].show_in_ranking, true);
  assert.deepEqual(result.config.salespeople[0].aliases, ["dolores", "lola"]);
});

test("catalog aliases are non-empty and ID normalization matches dashboard config", () => {
  for (const entry of SpanishNameCatalog.entries) {
    for (const alias of entry.aliases) {
      assert.notEqual(SpanishNameCatalog.normalize(alias), "");
    }
  }
  assert.equal(SpanishNameCatalog.idFromName(" Ana_María "), "ana_maria");
  for (const [value, expected] of [
    [null, ""],
    [undefined, ""],
    [42, "42"],
    [" Àna--María__ ", "ana-maria__"],
    ["漢字", ""],
    ["  José / Luis  ", "jose-luis"],
  ]) {
    assert.equal(ConfigCodec.normalizeIdentifier(value), expected);
    assert.equal(SpanishNameCatalog.idFromName(value), expected);
    assert.equal(DashboardConfig.normalizedId(value), expected);
  }
  assert.equal(
    SpanishNameCatalog.idFromName(" Ana_María "),
    DashboardConfig.normalizedId(" Ana_María "),
  );
});

test("catalog fallback requires two distinct reviews without context", () => {
  const one = Analytics.enrichConfigWithFallback(
    [review("r1", "2026-06-10", "Carlos estuvo allí")],
    config(),
  );
  assert.deepEqual(one.added_ids, []);

  const two = Analytics.enrichConfigWithFallback(
    [
      review("r1", "2026-06-10", "Carlos estuvo allí"),
      review("r2", "2026-06-11", "Volveremos por Carlos"),
    ],
    config(),
  );
  assert.deepEqual(two.added_ids, ["carlos"]);
});

test("unknown title-cased name is accepted only with strong context", () => {
  const contextual = Analytics.enrichConfigWithFallback(
    [review("r1", "2026-06-10", "Anxo nos atendió muy bien")],
    config(),
  );
  assert.deepEqual(contextual.added_ids, ["anxo"]);

  const repeated = Analytics.enrichConfigWithFallback(
    [
      review("r1", "2026-06-10", "Anxo estuvo allí"),
      review("r2", "2026-06-11", "Anxo fue genial"),
    ],
    config(),
  );
  assert.deepEqual(repeated.added_ids, []);
});

test("compound catalog names suppress covered simple names", () => {
  const result = Analytics.enrichConfigWithFallback(
    [review("r1", "2026-06-10", "José Luis nos atendió muy bien")],
    config(),
  );
  assert.deepEqual(result.added_ids, ["jose-luis"]);
});

test("ignored and configured aliases are never re-added by fallback", () => {
  const result = Analytics.enrichConfigWithFallback(
    [
      review("r1", "2026-06-10", "Paloma nos atendió muy bien"),
      review("r2", "2026-06-11", "Manu nos atendió muy bien"),
    ],
    config([
      { aliases: ["paloma"], id: "paloma", name: "Paloma", status: "ignored" },
      active("manuel", { aliases: ["manuel", "manu"] }),
    ]),
  );
  assert.deepEqual(result.added_ids, []);
  assert.equal(result.config.salespeople.length, 2);
});

test("periods default to last 30 days", () => {
  const today = new Date("2026-06-21T12:00:00Z");
  const periods = Analytics.availablePeriods(
    [review("r1", "2026-04-03", "Sin nombre")],
    today,
  );
  assert.equal(periods[0].id, "last-30-days");
  assert.ok(periods.some((period) => period.id === "month:2026-04"));
  const range = Analytics.periodRange("last-30-days", today);
  assert.equal(range.start, "2026-05-23");
});

test("current month uses Madrid for today and review dates at midnight", () => {
  const result = Analytics.analyze({
    config: config(),
    periodId: "current-month",
    today: new Date("2026-06-30T22:15:00Z"),
    reviews: [
      review("previous", "2026-06-30T21:59:59Z", "Compra"),
      review("current", "2026-06-30T22:00:00Z", "Compra"),
    ],
  });
  assert.equal(result.period.start, "2026-07-01");
  assert.equal(result.period.end, "2026-07-01");
  assert.equal(result.period.partial, true);
  assert.deepEqual(
    result.classified_reviews.map((row) => row.reviewId),
    ["current"],
  );
  assert.equal(result.previous.total, 1);
  assert.equal(result.previous.total_delta, 0);
  assert.equal(
    Analytics.periodRange("current-month", new Date("2026-07-31T12:00:00Z"))
      .partial,
    false,
  );
});

test("ranking keeps zero rows and multi mentions count only for the store", () => {
  const result = Analytics.analyze({
    config: config([active("ana"), active("bea")]),
    periodId: "month:2026-06",
    reviews: [
      review("r1", "2026-06-03", "Ana fue genial", 5),
      review("r2", "2026-06-04", "Ana y Bea fueron geniales", 4),
      review("r3", "2026-06-05", "Sin nombre", 2),
    ],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(result.total, 3);
  assert.equal(result.low_star_count, 1);
  assert.deepEqual(
    result.ranking.map((row) => [row.id, row.count]),
    [
      ["ana", 1],
      ["bea", 0],
    ],
  );
  assert.equal(
    result.classified_reviews.find((item) => item.reviewId === "r2")
      .classification,
    "multiple",
  );
});

test("outside-ranking mentions remain identified but never rank", () => {
  const result = Analytics.analyze({
    config: config([active("ana", { show_in_ranking: false })]),
    periodId: "month:2026-06",
    reviews: [review("r1", "2026-06-03", "Ana fue genial")],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(result.ranking.length, 0);
  assert.equal(result.classified_reviews[0].classification, "outside_ranking");
});

test("coverage warning requires current month plus two previous months", () => {
  const result = Analytics.analyze({
    config: config(),
    reviews: [
      review("r1", "2026-04-01", "Sin nombre"),
      review("r2", "2026-06-20", "Sin nombre"),
    ],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(result.coverage.covered, true);

  const partial = Analytics.analyze({
    config: config(),
    reviews: [review("r1", "2026-05-01", "Sin nombre")],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(partial.coverage.covered, false);
});

test("analytics excludes invalid stars instead of corrupting KPIs", () => {
  for (const badReview of [
    { reviewId: "bad-stars", stars: null, text: "Ana nos atendió" },
    { reviewId: "nan-stars", stars: "nope", text: "Ana nos atendió" },
    { reviewId: "missing-stars", text: "Ana nos atendió" },
    { reviewId: "fractional-stars", stars: 4.5, text: "Ana nos atendió" },
  ]) {
    const result = Analytics.analyze({
      config: config([active("ana")]),
      periodId: "all",
      reviews: [badReview],
      today: new Date("2026-06-21T12:00:00Z"),
    });
    assert.equal(result.total, 0, badReview.reviewId);
    assert.equal(result.low_star_count, 0, badReview.reviewId);
    assert.equal(result.average_stars, null, badReview.reviewId);
    assert.equal(result.excluded_count > 0, true, badReview.reviewId);
    assert.equal(
      result.classified_reviews.find((r) => r.reviewId === badReview.reviewId)
        .classification,
      "excluded",
      badReview.reviewId,
    );
    assert.equal(
      result.classified_reviews.find((r) => r.reviewId === badReview.reviewId)
        .computable,
      false,
      badReview.reviewId,
    );
  }
  const validResult = Analytics.analyze({
    config: config([active("ana")]),
    periodId: "all",
    reviews: [{ reviewId: "valid", stars: 5, text: "Ana genial" }],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(validResult.total, 1);
  assert.equal(validResult.average_stars, 5);
});

test("fallback blocklist rejects generic words and brands without overriding config", () => {
  for (const value of ["Hola", "Jazztel", "También", "Orange", "Gracias"]) {
    assert.equal(Analytics.isFallbackBlocked(value), true);
    const result = Analytics.enrichConfigWithFallback(
      [review(`r-${value}`, "2026-06-10", `${value} nos atendió muy bien`)],
      config(),
    );
    assert.deepEqual(result.added_ids, []);
  }
  const configured = Analytics.enrichConfigWithFallback(
    [review("r-config", "2026-06-10", "Jazztel nos atendió muy bien")],
    config([active("persona", { aliases: ["Jazztel"] })]),
  );
  assert.equal(configured.config.salespeople[0].aliases[0], "Jazztel");
  assert.deepEqual(configured.added_ids, []);
  const ignored = Analytics.enrichConfigWithFallback(
    [review("r-ignored", "2026-06-10", "Hola nos atendió muy bien")],
    config([
      { aliases: ["Hola"], id: "hola", name: "Hola", status: "ignored" },
    ]),
  );
  assert.equal(ignored.config.salespeople[0].status, "ignored");
  assert.deepEqual(ignored.added_ids, []);
  assert.equal(Analytics.isFallbackBlocked("Servicio"), true);
  const servicioResult = Analytics.enrichConfigWithFallback(
    [review("r-servicio", "2026-06-10", "Servicio nos atendió muy bien")],
    config(),
  );
  assert.deepEqual(servicioResult.added_ids, []);
});

test("unknown contextual fallback rejects generic uppercase words and adverbs", () => {
  const nonNames = [
    "Bien",
    "Realmente",
    "Ayer",
    "Hoy",
    "Ahora",
    "Después",
    "Así",
    "Muy",
    "Todo",
    "Perfecto",
    "Excelente",
    "Genial",
    "Estupendo",
    "Amablemente",
    "Normalmente",
    "Totalmente",
    "Servicio",
    "Orange",
  ];
  for (const word of nonNames) {
    for (const text of [
      `Ayer me atendió ${word}.`,
      `Me atendió ${word}.`,
      `Atendida por ${word}.`,
      `Gracias a ${word}.`,
      `Quedé atendida por ${word}.`,
      `Muchas gracias a ${word} por todo.`,
      `${word} nos atendió estupendamente.`,
    ]) {
      const result = Analytics.enrichConfigWithFallback(
        [review("ejemplo", "2026-06-10", text)],
        config(),
      );
      assert.deepEqual(result.added_ids, [], text);
    }
  }
  assert.equal(Analytics.isFallbackBlocked("Bien"), true);
  assert.equal(Analytics.isFallbackBlocked("Realmente"), true);
});

test("unknown contextual fallback keeps uncommon single given names", () => {
  const examples = [
    ["Ayer me atendió Anxo.", "anxo"],
    ["Quedé atendido por Xabi.", "xabi"],
    ["Jhony nos atendió estupendamente.", "jhony"],
    ["Me atendió Clemente.", "clemente"],
    ["Atendida por Anxo.", "anxo"],
    ["Gracias a Xabi.", "xabi"],
  ];
  for (const [text, expectedId] of examples) {
    const result = Analytics.enrichConfigWithFallback(
      [review("ejemplo", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, [expectedId], text);
  }
});

test("unknown detection preserves a name before emphatic uppercase qualifiers", () => {
  const examples = [
    ["Me atendió Xabi Muy Bien.", ["xabi"]],
    ["Gracias a Xabi Y Todo El Equipo.", ["xabi"]],
    ["Me ha atendido Xabi y fue genial.", ["xabi"]],
    ["Nos ha atendido Anxo.", ["anxo"]],
    ["Me atendio Jhony.", ["jhony"]],
    ["Xabi me ha atendido perfectamente.", ["xabi"]],
    ["Me atendió Bien y fue fantástico.", []],
  ];
  for (const [text, expected] of examples) {
    const result = Analytics.enrichConfigWithFallback(
      [review("r-test", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, expected, text);
  }
});

test("explicit compound names do not generate spurious simple identities", () => {
  for (const [text, expected] of [
    ["Me atendió Ana María.", ["ana-maria"]],
    ["Me atendió Xabi Zorvex.", []],
    ["Me atendió María José.", ["maria-jose"]],
  ]) {
    const result = Analytics.enrichConfigWithFallback(
      [review("r-test", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, expected, text);
  }
});

test("ambiguous catalog names require an explicit mention in a service context", () => {
  for (const [text, expected] of [
    ["Un mar de dudas, pero el trato fue excelente.", []],
    ["Compré un móvil de color rosa, trato impecable.", []],
    ["La victoria fue encontrar una buena oferta y atención.", []],
    ["Me atendió Mar con paciencia.", ["mar"]],
    ["Paloma nos atendió muy bien.", ["paloma"]],
    ["Gracias a Rosa por su atención.", ["rosa"]],
  ]) {
    const result = Analytics.enrichConfigWithFallback(
      [review("r-test", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, expected, text);
  }
  const repeated = Analytics.enrichConfigWithFallback(
    [
      review("r1", "2026-06-10", "El color rosa es bonito."),
      review("r2", "2026-06-11", "Queda bien el color rosa."),
    ],
    config(),
  );
  assert.deepEqual(repeated.added_ids, []);
});

test("catalog homographs need nominative context even across multiple reviews", () => {
  const ordinary = [
    "La atención fue clara y nos dieron cita en julio.",
    "Una respuesta clara. Volveré en julio.",
    "¡Jesús! Hay dolores de espalda al probar esos marcos.",
    "Los marcos me causan dolores de cabeza. ¡Jesús!",
  ].map((text, index) => review("r" + index, "2026-06-10", text));
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(ordinary, config()).added_ids,
    [],
  );

  const lola = ["Lola fue genial.", "Muy amable Lola."].map((text, index) =>
    review("lola-" + index, "2026-06-10", text),
  );
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(lola, config()).added_ids,
    ["dolores"],
  );

  const names = ["Clara", "Julio", "Jesús", "Dolores", "Marcos"];
  for (const name of names) {
    const rows = [review("r-name", "2026-06-10", `Me atendió ${name}.`)];
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(rows, config()).added_ids,
      [SpanishNameCatalog.normalize(name)],
    );
  }
});

test("department and brand qualifiers do not turn a single mention into multiple", () => {
  for (const text of [
    "Daniela de Apple nos atendió con paciencia.",
    "Daniela del Grupo Zorvex nos atendió con paciencia.",
    "Daniela del Grupo Carlos nos atendió con paciencia.",
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(reviews, config());
    assert.deepEqual(result.added_ids, ["daniela"], text);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(
      analysis.classified_reviews[0].classification,
      "identified",
      text,
    );
    assert.equal(analysis.ranking[0].count, 1, text);
  }
  for (const text of [
    "Gracias a Apple por la atención.",
    "El equipo de Zorvex nos atendió.",
    "Daniela de la Vega nos atendió.",
  ]) {
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(
        [review("r1", "2026-06-10", text)],
        config(),
      ).added_ids,
      [],
      text,
    );
  }
});

test("bounded lowercase nominative context does not admit adjectival homographs", () => {
  for (const [text, expected] of [
    ["Me atendió clara.", ["clara"]],
    ["Nos atendió julio.", ["julio"]],
    ["Me atendió clara y directamente.", []],
    ["Una respuesta clara. Me atendió Ana.", ["ana"]],
    ["Me atendió alguien.", []],
  ]) {
    const result = Analytics.enrichConfigWithFallback(
      [review("r1", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, expected, text);
  }
});

test("fallback recognizes explicit service attribution by a named person", () => {
  const reviews = [
    review(
      "r1",
      "2026-06-10",
      "La atención recibida por parte de Xiana fue excelente. Me atendió Ana.",
    ),
    review(
      "r2",
      "2026-06-11",
      "La atención recibida por parte de Xiana fue excelente.",
    ),
    review(
      "r3",
      "2026-06-12",
      "La atención recibida por parte de Todo el equipo fue excelente.",
    ),
  ];
  const result = Analytics.enrichConfigWithFallback(reviews, config());
  assert.deepEqual(result.added_ids, ["ana", "xiana"]);
  const analysis = Analytics.analyze({
    config: result.config,
    periodId: "all",
    reviews,
  });
  assert.equal(analysis.classified_reviews[0].classification, "multiple");
  assert.equal(analysis.ranking.find((row) => row.id === "xiana").count, 1);
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(
      [
        review(
          "r-compound",
          "2026-06-10",
          "La atención recibida por parte de Xiana de la Cruz fue excelente.",
        ),
      ],
      config(),
    ).added_ids,
    [],
  );
});

test("explicit resolution of doubts preserves multiple attribution and store credit", () => {
  for (const text of [
    "Ana me atendió. Me explicó las diferencias de varios modelos y pude elegir el adecuado. Marcos me ha hecho un gran trabajo resolviendo mis dudas sobre la garantía y el pago.",
    "Ana me atendió. Marcos me ha resuelto mis dudas.",
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(reviews, config());
    assert.deepEqual(result.added_ids, ["ana", "marcos"], text);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(analysis.classified_reviews[0].classification, "multiple");
    assert.equal(analysis.total, 1);
    assert.ok(analysis.ranking.every((person) => person.count === 0));
  }
});

test("coordinated explicit service names retain store-only credit", () => {
  for (const [text, expected] of [
    [
      "La atención recibida por parte de Xiana y Marcos fue excelente.",
      ["marcos", "xiana"],
    ],
    ["Me atendieron Ana y Marcos.", ["ana", "marcos"]],
    ["Atendida por Clara y Marcos.", ["clara", "marcos"]],
    ["Ana y Marcos nos han resuelto nuestras dudas.", ["ana", "marcos"]],
    [
      "María del Mar y Marcos nos han resuelto nuestras dudas.",
      ["marcos", "maria-del-mar"],
    ],
    ["Me atendieron José Luis y Clara.", ["clara", "jose-luis"]],
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(reviews, config());
    assert.deepEqual(result.added_ids, expected, text);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(analysis.classified_reviews[0].classification, "multiple");
    assert.equal(analysis.total, 1);
    assert.ok(analysis.ranking.every((person) => person.count === 0));
  }
});

test("known entity qualifiers preserve all coordinated service names", () => {
  for (const [text, saved, expected] of [
    ["Ana y Daniela de Apple nos atendieron.", [active("ana")], ["daniela"]],
    ["Me atendieron Daniela de Apple y Marcos.", [], ["daniela", "marcos"]],
    ["Ana y Daniela del Grupo Carlos nos atendieron.", [], ["ana", "daniela"]],
    [
      "La atención recibida por parte de Daniela de Apple y Marcos fue excelente.",
      [],
      ["daniela", "marcos"],
    ],
    [
      "Me atendieron Daniela del Grupo Carlos y Marcos.",
      [],
      ["daniela", "marcos"],
    ],
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const original = config(saved);
    const before = JSON.stringify(reviews);
    const result = Analytics.enrichConfigWithFallback(reviews, original);
    assert.deepEqual([...result.added_ids].sort(), expected, text);
    assert.equal(JSON.stringify(reviews), before);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(analysis.classified_reviews[0].classification, "multiple");
    assert.equal(analysis.total, 1);
    assert.ok(analysis.ranking.every((person) => person.count === 0));
  }
});

test("configured qualified aliases take precedence in automatic detection", () => {
  for (const alias of [
    "Daniela de Apple",
    "Daniela del Grupo Carlos",
    "Carlos de Apple",
    "Felix de Apple",
  ]) {
    const saved = config([active("manual", { aliases: [alias] })]);
    const merged = DashboardConfig.mergeSalesperson(
      config([active("manual", { aliases: [alias] }), active("destino")]),
      "manual",
      "destino",
    );
    for (const [current, detected] of [
      [saved, "manual"],
      [DashboardConfig.ignoreSalesperson(saved, "manual"), null],
      [merged, "destino"],
      [DashboardConfig.ignoreSalesperson(merged, "destino"), null],
    ]) {
      const reviews = [
        review("r1", "2026-06-10", `${alias} nos atendió.`),
        review("r2", "2026-06-11", `Ana y ${alias} nos atendieron.`),
      ];
      const before = JSON.stringify(current);
      const enriched = Analytics.enrichConfigWithFallback(reviews, current);
      assert.deepEqual(enriched.added_ids, ["ana"], alias);
      assert.equal(JSON.stringify(current), before);
      assert.deepEqual(
        enriched.config.salespeople.filter((person) => person.id !== "ana"),
        current.salespeople,
      );
      const analysis = Analytics.analyze({
        config: enriched.config,
        periodId: "all",
        reviews,
      });
      assert.equal(analysis.total, 2);
      assert.deepEqual(
        analysis.classified_reviews.map((item) =>
          item.detected_ids.slice().sort(),
        ),
        [
          detected ? [detected] : [],
          detected ? ["ana", detected].sort() : ["ana"],
        ],
      );
      assert.deepEqual(
        analysis.classified_reviews.map((item) => item.classification),
        detected ? ["identified", "multiple"] : ["unidentified", "identified"],
      );
      if (detected) {
        assert.equal(
          analysis.ranking.find((person) => person.id === detected).count,
          1,
        );
      }
      assert.equal(
        analysis.ranking.find((person) => person.id === "ana").count,
        detected ? 0 : 1,
      );
      assert.deepEqual(
        Analytics.enrichConfigWithFallback(reviews, enriched.config).added_ids,
        [],
      );
    }
  }
});

test("qualified alias suppression is local to the configured occurrence", () => {
  for (const [alias, text, expected] of [
    [
      "Daniela del Grupo Carlos",
      "Daniela del Grupo Carlos nos atendió. Carlos me atendió después.",
      "carlos",
    ],
    [
      "Carlos de Apple",
      "Carlos de Apple nos atendió. Me atendió Carlos.",
      "carlos",
    ],
    ["José Luis", "José Luis y José nos atendieron.", "jose"],
  ]) {
    const saved = config([active("manual", { aliases: [alias] })]);
    const reviews = [review("r1", "2026-06-10", text)];
    const enriched = Analytics.enrichConfigWithFallback(reviews, saved);
    assert.deepEqual(enriched.added_ids, [expected], text);
    const analysis = Analytics.analyze({
      config: enriched.config,
      periodId: "all",
      reviews,
    });
    assert.equal(analysis.classified_reviews[0].classification, "multiple");
    assert.equal(analysis.total, 1);
    assert.ok(analysis.ranking.every((person) => person.count === 0));
  }
});

test("ignored qualified aliases never credit an independently detected short name", () => {
  const saved = config([
    {
      aliases: ["Daniela de Apple"],
      id: "manual",
      name: "Manual",
      status: "ignored",
    },
  ]);
  const reviews = [
    review("r1", "2026-06-10", "Daniela de Apple nos atendió."),
    review("r2", "2026-06-11", "Me atendió Daniela."),
  ];
  const enriched = Analytics.enrichConfigWithFallback(reviews, saved);
  assert.deepEqual(enriched.added_ids, ["daniela"]);
  const analysis = Analytics.analyze({
    config: enriched.config,
    periodId: "all",
    reviews,
  });
  assert.equal(analysis.total, 2);
  assert.deepEqual(
    analysis.classified_reviews.map((item) => item.classification),
    ["unidentified", "identified"],
  );
  assert.equal(analysis.ranking[0].count, 1);
});

test("explicit lists preserve coordinated people, including catalog lowercase and pilot names", () => {
  for (const [text, expected] of [
    ["Me atendieron Ana, Clara y Marcos.", ["ana", "clara", "marcos"]],
    ["Ana, Clara y Marcos nos atendieron.", ["ana", "clara", "marcos"]],
    ["Me atendieron Ana y marcos.", ["ana", "marcos"]],
    ["Me atendieron ana, clara y marcos.", ["ana", "clara", "marcos"]],
    ["Me atendieron José Luis, Ana y Marcos.", ["ana", "jose-luis", "marcos"]],
    ["Ana y Felix nos han resuelto nuestras dudas.", ["ana", "felix"]],
    ["Óscar y Felix nos han resuelto nuestras dudas.", ["felix", "oscar"]],
    ["Me atendieron Ana y Felix.", ["ana", "felix"]],
    ["Ana María y Ana nos atendieron.", ["ana", "ana-maria"]],
    ["Me atendieron Ana María y Ana.", ["ana", "ana-maria"]],
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(reviews, config());
    assert.deepEqual([...result.added_ids].sort(), expected, text);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(
      analysis.classified_reviews[0].classification,
      "multiple",
      text,
    );
    assert.equal(analysis.total, 1);
    assert.ok(analysis.ranking.every((person) => person.count === 0));
  }
});

test("explicit service preserves accents, qualifiers and complete given names", () => {
  for (const [text, expected] of [
    ["Óscar nos ha resuelto nuestras dudas.", ["oscar"]],
    ["Oscar nos ha resuelto nuestras dudas.", ["oscar"]],
    ["Me atendió José Luis del Grupo Nube.", ["jose-luis"]],
    ["José Luis del Grupo Nube nos atendió.", ["jose-luis"]],
    ["Me atendió José Luis de Apple.", ["jose-luis"]],
    ["Ana María nos atendió.", ["ana-maria"]],
    ["Me atendió Ana, Compré dos móviles.", ["ana"]],
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(reviews, config());
    assert.deepEqual(result.added_ids, expected, text);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(analysis.classified_reviews[0].classification, "identified");
    assert.equal(analysis.ranking[0].count, 1);
  }
  for (const text of [
    "Ellos nos han resuelto nuestras dudas.",
    "Ellas nos han resuelto nuestras dudas.",
    "Nosotros nos han resuelto nuestras dudas.",
    "Me atendió clara y directamente.",
    "Gracias a Felix.",
    "Me atendió José Luis del Lago.",
    "Me atendió Felix de la Zorvex.",
    "1Óscar nos ha resuelto nuestras dudas.",
  ]) {
    const result = Analytics.enrichConfigWithFallback(
      [review("r1", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, [], text);
  }
});

test("configured long aliases block only their own spans", () => {
  for (const alias of [
    "Daniela del Grupo Zorvex Central",
    "Daniela del Grupo Zorvex Central Levante Norte Especial",
  ]) {
    const saved = config([active("manual", { aliases: [alias] })]);
    const merged = DashboardConfig.mergeSalesperson(
      config([active("manual", { aliases: [alias] }), active("destino")]),
      "manual",
      "destino",
    );
    for (const [current, detected] of [
      [saved, "manual"],
      [DashboardConfig.ignoreSalesperson(saved, "manual"), null],
      [merged, "destino"],
      [DashboardConfig.ignoreSalesperson(merged, "destino"), null],
    ]) {
      const reviews = [review("r1", "2026-06-10", `Me atendió ${alias}.`)];
      const result = Analytics.enrichConfigWithFallback(reviews, current);
      assert.deepEqual(result.added_ids, [], alias);
      assert.deepEqual(result.config, current);
      const analysis = Analytics.analyze({
        config: result.config,
        periodId: "all",
        reviews,
      });
      assert.deepEqual(
        analysis.classified_reviews[0].detected_ids,
        detected ? [detected] : [],
      );
      const separate = [
        ...reviews,
        review("r2", "2026-06-11", "Me atendió Daniela."),
      ];
      const next = Analytics.enrichConfigWithFallback(separate, current);
      assert.deepEqual(next.added_ids, ["daniela"]);
      const combined = Analytics.analyze({
        config: next.config,
        periodId: "all",
        reviews: separate,
      });
      assert.equal(combined.total, 2);
      assert.equal(
        combined.ranking.find((person) => person.id === "daniela").count,
        1,
      );
    }
    const reviews = [
      review(
        "r1",
        "2026-06-10",
        `Me atendió ${alias}. Daniela me atendió después.`,
      ),
    ];
    const result = Analytics.enrichConfigWithFallback(reviews, saved);
    assert.deepEqual(result.added_ids, ["daniela"]);
    assert.equal(
      Analytics.analyze({ config: result.config, periodId: "all", reviews })
        .classified_reviews[0].classification,
      "multiple",
    );
  }
});

test("explicit service preserves catalog compounds with original particles", () => {
  for (const text of [
    "María del Mar nos ha resuelto nuestras dudas.",
    "Me atendió María del Mar.",
    "La atención recibida por parte de María del Mar fue excelente.",
  ]) {
    const reviews = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(reviews, config());
    assert.deepEqual(result.added_ids, ["maria-del-mar"], text);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews,
    });
    assert.equal(analysis.classified_reviews[0].classification, "identified");
    assert.equal(analysis.ranking[0].count, 1);
  }
});

test("qualifier suppression does not hide a genuine separate service mention", () => {
  const reviews = [
    review(
      "r1",
      "2026-06-10",
      "Daniela del Grupo Carlos nos atendió. Carlos me atendió después.",
    ),
  ];
  const result = Analytics.enrichConfigWithFallback(reviews, config());
  assert.deepEqual(result.added_ids, ["carlos", "daniela"]);
  const analysis = Analytics.analyze({
    config: result.config,
    periodId: "all",
    reviews,
  });
  assert.equal(analysis.classified_reviews[0].classification, "multiple");
  assert.equal(analysis.total, 1);
  assert.ok(analysis.ranking.every((person) => person.count === 0));
});

test("capitalized expressions of thanks and praise do not create staff", () => {
  for (const text of [
    "Gracias a Dios que abrieron.",
    "Atención de Primera.",
    "Atención de Calidad.",
    "Atención de Diez.",
    "Atención de Lujo.",
    "Gracias a Mis amigos.",
  ]) {
    const result = Analytics.enrichConfigWithFallback(
      [review("r1", "2026-06-10", text)],
      config(),
    );
    assert.deepEqual(result.added_ids, [], text);
  }
});

test("fallback never changes configured or ignored non-name identities", () => {
  const saved = config([
    active("agente", { aliases: ["Bien", "agente"] }),
    {
      aliases: ["Realmente"],
      id: "realmente",
      name: "Realmente",
      status: "ignored",
    },
  ]);
  const reviews = [
    review("r1", "2026-06-10", "Bien nos atendió estupendamente."),
    review("r2", "2026-06-11", "Realmente nos atendió muy bien."),
  ];
  const result = Analytics.enrichConfigWithFallback(reviews, saved);
  assert.deepEqual(result.added_ids, []);
  assert.deepEqual(result.config.salespeople, saved.salespeople);
  const repeated = Analytics.enrichConfigWithFallback(reviews, result.config);
  assert.deepEqual(repeated.added_ids, []);
});

test("edited and excluded reviews stay visible but never compute", () => {
  const result = Analytics.analyze({
    config: config([active("ana"), active("bea")]),
    periodId: "month:2026-06",
    reviews: [
      review("normal", "2026-06-03", "Ana fue genial", 5),
      {
        ...review("edited", "2026-06-04", "Ana y Bea", 1),
        is_edited: true,
        excluded_from_kpis: true,
        exclusion_reason: "editada",
      },
      {
        ...review("excluded", "2026-06-05", "Sin nombre", 2),
        excluded_from_kpis: true,
        exclusion_reason: "excluida",
      },
    ],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(result.total, 1);
  assert.equal(result.average_stars, 5);
  assert.equal(result.low_star_count, 0);
  assert.equal(result.excluded_count, 2);
  assert.equal(result.edited_count, 1);
  assert.equal(result.ranking.find((row) => row.id === "ana").count, 1);
  assert.equal(
    result.classified_reviews.find((item) => item.reviewId === "edited")
      .classification,
    "excluded",
  );
});

test("previous-period comparison uses the same multi-commercial and exclusion rules", () => {
  const result = Analytics.analyze({
    config: config([active("ana"), active("bea")]),
    periodId: "month:2026-06",
    reviews: [
      review("previous-multi", "2026-05-03", "Ana y Bea", 4),
      { ...review("previous-edited", "2026-05-04", "Ana", 1), is_edited: true },
      review("current-ana", "2026-06-03", "Ana", 5),
    ],
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(result.previous.total, 1);
  assert.equal(result.previous.total_delta, 0);
  assert.equal(
    result.ranking.find((row) => row.id === "ana").previous_count,
    0,
  );
  assert.equal(result.ranking.find((row) => row.id === "ana").count_delta, 1);
});

test("audit-only disappeared reviews do not affect store or ranking metrics", () => {
  const result = Analytics.analyze({
    config: config([active("ana")]),
    periodId: "all",
    reviews: [
      review("current", "2026-06-03", "Ana", 5),
      {
        ...review("missing", "2026-05-03", "Ana", 1),
        audit_status: "possible_disappeared",
        excluded_from_kpis: true,
      },
    ],
  });
  assert.equal(result.total, 1);
  assert.equal(result.low_star_count, 0);
  assert.equal(result.possible_disappeared_count, 1);
  assert.equal(result.ranking[0].count, 1);
});

test("needs_review rows are excluded from store KPIs, ranking, and alerts", () => {
  const result = Analytics.analyze({
    config: config([active("ana")]),
    periodId: "all",
    reviews: [
      review("current", "2026-06-03", "Ana", 5),
      {
        ...review("needs-check", "2026-05-03", "Ana", 1),
        audit_status: "needs_review",
        excluded_from_kpis: true,
      },
    ],
  });
  assert.equal(result.total, 1);
  assert.equal(result.low_star_count, 0);
  assert.equal(result.needs_review_count, 1);
  assert.equal(result.possible_disappeared_count, 0);
  assert.equal(result.average_stars, 5);
  assert.equal(result.ranking[0].count, 1);
});

test("exclusion detail text never contains confirmed deletion wording", () => {
  const appeared = {
    ...review("r-dis", "2026-06-01", "Ana", 5),
    audit_message:
      "Posible reseña ausente: Aparecía en una captura anterior y no aparece en la captura más reciente comparable. Revisa manualmente.",
    audit_status: "possible_disappeared",
    excluded_from_kpis: true,
  };
  const needsReviewRow = {
    ...review("r-needs", "2026-06-01", "Ana", 5),
    audit_message:
      "A revisar: aparecía en una captura anterior, pero no se puede confirmar si ha desaparecido porque la captura nueva podría no ser comparable o completa.",
    audit_status: "needs_review",
    excluded_from_kpis: true,
  };
  const forbidden = [
    /borrada/,
    /eliminada/,
    /ocultada por Google/,
    /borrada por el cliente/,
    /la borró/,
    /lo eliminó/,
  ];
  const opt = {
    config: config([active("ana")]),
    periodId: "all",
    reviews: undefined,
  };
  for (const row of [appeared, needsReviewRow]) {
    const result = Analytics.analyze({ ...opt, reviews: [row] });
    const found = result.classified_reviews.find(
      (r) => r.audit_status === row.audit_status,
    );
    assert.ok(found);
    for (const pattern of forbidden) {
      assert.doesNotMatch(found.exclusion_reason || "", pattern);
    }
    assert.doesNotMatch(
      row.audit_message,
      /borrada|eliminada|ocultada por Google|borrada por el cliente/,
    );
  }
  const resultAppeared = Analytics.analyze({ ...opt, reviews: [appeared] });
  const foundAppeared = resultAppeared.classified_reviews.find(
    (r) => r.audit_status === "possible_disappeared",
  );
  assert.match(foundAppeared.exclusion_reason, /Revisa manualmente/);
  assert.match(foundAppeared.exclusion_reason, /Posible reseña ausente/);
  const resultNeeds = Analytics.analyze({ ...opt, reviews: [needsReviewRow] });
  const foundNeeds = resultNeeds.classified_reviews.find(
    (r) => r.audit_status === "needs_review",
  );
  assert.match(foundNeeds.exclusion_reason, /no se puede confirmar/);
});

test("goal traffic-light bands are stable at their boundaries", () => {
  assert.equal(Analytics.goalBand(20), "danger");
  assert.equal(Analytics.goalBand(45), "danger");
  assert.equal(Analytics.goalBand(75), "warn");
  assert.equal(Analytics.goalBand(95), "near");
  assert.equal(Analytics.goalBand(100), "good");
  assert.equal(Analytics.goalBand(120), "excellent");
});

test("goalStatusLabel returns correct Spanish labels at boundaries", () => {
  assert.equal(Analytics.goalStatusLabel(49.9), "Crítico");
  assert.equal(Analytics.goalStatusLabel(50), "Riesgo");
  assert.equal(Analytics.goalStatusLabel(79.9), "Riesgo");
  assert.equal(Analytics.goalStatusLabel(80), "Cerca");
  assert.equal(Analytics.goalStatusLabel(99.9), "Cerca");
  assert.equal(Analytics.goalStatusLabel(100), "Cumplido");
  assert.equal(Analytics.goalStatusLabel(119.9), "Cumplido");
  assert.equal(Analytics.goalStatusLabel(120), "Excelente");
});

test("invalid and missing publication dates stay in all but not bounded periods", () => {
  assert.equal(Analytics.reviewDate({ publishedAtDate: "2026-02-31" }), null);
  assert.equal(Analytics.reviewDate({ publishedAtDate: "2026-99-99" }), null);
  assert.equal(Analytics.reviewDate({}), null);
  assert.equal(
    Analytics.reviewDate({
      publishedAtDate: "2026-02-31",
      publishAt: "2026-06-02T12:00:00.000Z",
    }),
    "2026-06-02",
  );

  const reviews = [
    review("valid", "2026-06-03", "Sin nombre", 5),
    review("overflow-day", "2026-02-31", "Sin nombre", 4),
    review("overflow-month", "2026-99-99", "Sin nombre", 3),
    { reviewId: "missing-date", stars: 2, text: "Sin nombre" },
  ];
  const all = Analytics.analyze({
    config: config(),
    periodId: "all",
    reviews,
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(all.total, 4);
  assert.equal(all.invalid_date_count, 3);
  assert.deepEqual(all.classified_reviews.map((item) => item.reviewId).sort(), [
    "missing-date",
    "overflow-day",
    "overflow-month",
    "valid",
  ]);

  const bounded = Analytics.analyze({
    config: config(),
    periodId: "month:2026-06",
    reviews,
    today: new Date("2026-06-21T12:00:00Z"),
  });
  assert.equal(bounded.total, 1);
  assert.equal(bounded.invalid_date_count, 3);
  assert.deepEqual(
    bounded.classified_reviews.map((item) => item.reviewId),
    ["valid"],
  );
});

test("ignored merged group stays out of ranking and fallback until reactivated", () => {
  const initial = config([
    active("ana"),
    active("bea", { aliases: ["Beatriz"] }),
    active("lola"),
  ]);
  const merged = DashboardConfig.mergeSalesperson(initial, "bea", "ana");
  const ignored = DashboardConfig.ignoreSalesperson(merged, "ana");
  const reviews = [
    review("r1", "2026-06-10", "Ana nos atendió muy bien"),
    review("r2", "2026-06-11", "Bea nos atendió muy bien"),
    review("r3", "2026-06-12", "Beatriz nos atendió muy bien"),
    review("r4", "2026-06-13", "Lola nos atendió muy bien"),
  ];
  const enriched = Analytics.enrichConfigWithFallback(reviews, ignored);
  assert.deepEqual(enriched.added_ids, []);
  const analyze = (current) =>
    Analytics.analyze({
      config: current,
      periodId: "all",
      reviews,
      today: new Date("2026-06-21T12:00:00Z"),
    });
  const inactive = analyze(enriched.config);
  assert.equal(inactive.total, 4);
  assert.deepEqual(
    inactive.ranking.map((row) => [row.id, row.count]),
    [["lola", 1]],
  );
  const restored = analyze(
    DashboardConfig.reactivateSalesperson(enriched.config, "ana"),
  );
  assert.equal(restored.ranking.find((row) => row.id === "ana").count, 3);
  assert.equal(restored.ranking.find((row) => row.id === "lola").count, 1);
});

test("catalog preserves the 114 distinct given-name entries and aliases", () => {
  const entries = SpanishNameCatalog.entries;
  const ids = entries.map((entry) => entry.id);
  assert.equal(entries.length, 114);
  assert.equal(new Set(ids).size, entries.length);
  assert.ok(ids.includes("maria-del-mar"));
  assert.ok(ids.includes("jose-luis"));
  assert.deepEqual(entries.find((entry) => entry.id === "francisco").aliases, [
    "francisco",
    "fran",
    "paco",
  ]);
  assert.deepEqual(entries.find((entry) => entry.id === "manuel").aliases, [
    "manuel",
    "manu",
    "manolo",
  ]);
});

test("ambiguous multi-word mentions never create names, aliases or IDs", () => {
  const rows = [
    review("r1", "2026-06-10", "Me atendió Ana Zorvex."),
    review("r2", "2026-06-11", "Gracias a Ana Zorvex."),
    review("r3", "2026-06-12", "Xabi Zorvex nos atendió."),
    review("r4", "2026-06-13", "Atendida por Ana María Zorvex."),
    review("r5", "2026-06-14", "Gracias a Ana Zorvex. Carlos nos atendió."),
  ];
  const before = JSON.stringify(rows);
  const result = Analytics.enrichConfigWithFallback(rows, config());
  assert.deepEqual(result.added_ids, ["carlos"]);
  assert.doesNotMatch(JSON.stringify(result.config), /zorvex/i);
  assert.equal(JSON.stringify(rows), before);
});

test("explicit multi-word names and ignored identities remain unchanged", () => {
  const input = config([
    active("manual", { name: "Ana Zorvex", aliases: ["Ana Zorvex"] }),
    {
      id: "ignored",
      name: "Xabi Zorvex",
      aliases: ["Xabi Zorvex"],
      status: "ignored",
    },
  ]);
  const rows = [
    review("r1", "2026-06-10", "Me atendió Ana Zorvex."),
    review("r2", "2026-06-11", "Gracias a Xabi Zorvex."),
  ];
  const expected = ConfigCodec.parseConfig(input);
  const result = Analytics.enrichConfigWithFallback(rows, input);
  assert.deepEqual(result.added_ids, []);
  assert.deepEqual(result.config, expected);
  assert.deepEqual(
    Analytics.analyze({
      config: result.config,
      reviews: rows,
      periodId: "all",
    }),
    Analytics.analyze({ config: expected, reviews: rows, periodId: "all" }),
  );
});

test("explicit foreign service contexts activate existing catalog names", () => {
  const examples = [
    "Helped by Carlos.",
    "Merci à Carlos.",
    "Beraten von Carlos.",
    "Obrigado a Carlos.",
    "Grazie a Carlos.",
  ];
  for (const text of examples) {
    const rows = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(rows, config());
    assert.deepEqual(result.added_ids, ["carlos"], text);
  }
});

test("foreign contexts do not promote ambiguous spans or unknown names", () => {
  const rows = [
    review("r1", "2026-06-10", "Helped by Carlos Zorvex."),
    review("r2", "2026-06-11", "Merci à Carlos Zorvex."),
    review("r3", "2026-06-12", "Beraten von Carlos von Zorvex."),
    review("r4", "2026-06-13", "Obrigado a Zorvex."),
    review("r5", "2026-06-14", "Grazie a Orange."),
  ];
  const result = Analytics.enrichConfigWithFallback(rows, config());
  assert.deepEqual(result.added_ids, []);
});

test("original and translated texts do not fabricate a name or double evidence", () => {
  const rows = [
    {
      ...review("r1", "2026-06-10", "Helped by"),
      textTranslated: "Carlos estuvo allí",
    },
    {
      ...review("r2", "2026-06-11", "Ana estuvo allí"),
      textTranslated: "Ana was there",
    },
  ];
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(rows, config()).added_ids,
    [],
  );
});

test("configured compound aliases cannot match across translation boundaries", () => {
  const input = config([
    active("manual", { aliases: ["Ana María"], name: "Ana María" }),
  ]);
  const rows = [
    {
      ...review("r1", "2026-06-10", "Gracias a Ana"),
      textTranslated: "María",
    },
    {
      ...review("r2", "2026-06-11", "Ana María"),
      textTranslated: "Ana María helped me.",
    },
  ];
  const result = Analytics.analyze({
    config: input,
    periodId: "all",
    reviews: rows,
  });
  assert.equal(result.ranking.find((row) => row.id === "manual").count, 1);
  assert.equal(result.total, 2);
});

test("foreign context preserves configured and ignored identities across UI locales", () => {
  const input = config([
    { aliases: ["Carlos"], id: "carlos", name: "Carlos", status: "ignored" },
  ]);
  const rows = [review("r1", "2026-06-10", "Merci à Carlos.")];
  for (const ui_locale of ["es-ES", "en", "fr-FR", "de-DE", "pt-PT", "it-IT"]) {
    const current = ConfigCodec.parseConfig({ ...input, ui_locale });
    const result = Analytics.enrichConfigWithFallback(rows, current);
    assert.deepEqual(result.added_ids, []);
    assert.deepEqual(result.config, current);
  }
});

test("foreign service contexts preserve multi-particle ambiguous spans", () => {
  const examples = [
    "Helped by Carlos de la Zorvex.",
    "Merci à Carlos de la Zorvex.",
    "Beraten von Carlos von der Zorvex.",
    "Obrigado a Carlos dos Zorvex.",
    "Grazie a Carlos della Zorvex.",
  ];
  const rows = examples.map((text, index) =>
    review(`r${index}`, "2026-06-10", text),
  );
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(rows, config()).added_ids,
    [],
  );
});

test("additional explicit service contexts activate documented names", () => {
  const examples = [
    "Served by Carlos.",
    "Aidé par Carlos.",
    "Unterstützt von Carlos.",
    "Aconselhado por Carlos.",
    "Consigliato da Carlos.",
  ];
  for (const text of examples) {
    const rows = [review("r1", "2026-06-10", text)];
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(rows, config()).added_ids,
      ["carlos"],
      text,
    );
  }
});

test("ambiguous spans block automatic promotion across both text versions", () => {
  const examples = [
    ["Helped by Carlos de la Zorvex.", "Me atendió Carlos."],
    ["Me atendió Carlos.", "Helped by Carlos Zorvex."],
    ["Helped by Xabi Zorvex.", "Me atendió Xabi."],
    ["Me atendió Xabi.", "Merci à Xabi Zorvex."],
  ];
  for (const [text, textTranslated] of examples) {
    const rows = [{ ...review("r1", "2026-06-10", text), textTranslated }];
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(rows, config()).added_ids,
      [],
    );
  }
});

test("cross-version ambiguity does not block unrelated or configured identities", () => {
  const input = config([active("carlos")]);
  const rows = [
    {
      ...review("r1", "2026-06-10", "Helped by Carlos Zorvex."),
      textTranslated: "Me atendió Carlos. Ana nos atendió muy bien.",
    },
  ];
  const result = Analytics.enrichConfigWithFallback(rows, input);
  assert.deepEqual(result.added_ids, ["ana"]);
  const analysis = Analytics.analyze({
    config: input,
    periodId: "all",
    reviews: rows,
  });
  assert.equal(analysis.ranking.find((row) => row.id === "carlos").count, 1);
});

test("international pilot is separate from the historic Spanish catalog", () => {
  assert.equal(SpanishNameCatalog.entries.length, 114);
  assert.equal(SpanishNameCatalog.internationalNames.length, 60);
  assert.equal(SpanishNameCatalog.internationalEntries.length, 41);
  const aliases = new Set(
    SpanishNameCatalog.entries.flatMap((entry) => entry.aliases),
  );
  for (const entry of SpanishNameCatalog.internationalEntries) {
    assert.ok(!aliases.has(entry.id));
    assert.deepEqual(entry.aliases, [entry.id]);
  }
});

test("international candidates require direct service context in each language", () => {
  const examples = [
    "Me atendió Felix.",
    "Helped by Felix.",
    "Aidé par Felix.",
    "Beraten von Felix.",
    "Aconselhado por Felix.",
    "Consigliato da Felix.",
  ];
  for (const text of examples) {
    const rows = [review("r1", "2026-06-10", text)];
    const result = Analytics.enrichConfigWithFallback(rows, config());
    assert.deepEqual(result.added_ids, ["felix"], text);
  }
});

test("international candidates do not activate from gratitude or repetition", () => {
  const examples = [
    "Thanks to Felix.",
    "Merci à Felix.",
    "Vielen Dank an Felix.",
    "Obrigado a Felix.",
    "Grazie a Felix.",
    "Gracias a Felix.",
    "Felix.",
    "Felix.",
  ];
  const rows = examples.map((text, index) =>
    review(`r${index}`, "2026-06-10", text),
  );
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(rows, config()).added_ids,
    [],
  );
});

test("international homographs and ambiguous names are not auto-promoted", () => {
  const examples = [
    "Helped by Ella.",
    "Me atendió Mira.",
    "Aidé par Ali.",
    "Beraten von Felix von der Zorvex.",
    "Me atendió Felix de la Zorvex.",
  ];
  const rows = examples.map((text, index) =>
    review(`r${index}`, "2026-06-10", text),
  );
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(rows, config()).added_ids,
    [],
  );
});

test("international pilot keeps translation ambiguity and configured aliases", () => {
  const rows = [
    {
      ...review("r1", "2026-06-10", "Helped by Felix Zorvex."),
      textTranslated: "Me atendió Felix.",
    },
  ];
  assert.deepEqual(
    Analytics.enrichConfigWithFallback(rows, config()).added_ids,
    [],
  );
  const input = config([active("felix")]);
  const result = Analytics.enrichConfigWithFallback(rows, input);
  assert.deepEqual(result.added_ids, []);
  assert.deepEqual(result.config, input);
  const analysis = Analytics.analyze({
    config: result.config,
    periodId: "all",
    reviews: rows,
  });
  assert.equal(analysis.total, 1);
  assert.equal(analysis.ranking.find((row) => row.id === "felix").count, 1);
});

test("international pilot is independent of UI locale and does not double count", () => {
  const rows = [
    {
      ...review("r1", "2026-06-10", "Beraten von Felix."),
      textTranslated: "Me atendió Felix.",
    },
  ];
  for (const ui_locale of ["es-ES", "en", "fr-FR", "de-DE", "pt-PT", "it-IT"]) {
    const input = ConfigCodec.parseConfig({ ...config(), ui_locale });
    const result = Analytics.enrichConfigWithFallback(rows, input);
    assert.deepEqual(result.added_ids, ["felix"]);
    const analysis = Analytics.analyze({
      config: result.config,
      periodId: "all",
      reviews: rows,
    });
    assert.equal(analysis.total, 1);
    assert.equal(analysis.ranking.find((row) => row.id === "felix").count, 1);
  }
});

test("Spanish particle spans suppress historic and international automatic identities", () => {
  for (const text of [
    "Me atendió Carlos de la Zorvex.",
    "Me atendió Felix de la Zorvex.",
    "Gracias a Carlos de la Zorvex.",
    "Gracias a Felix de la Zorvex.",
  ]) {
    const rows = [review("r1", "2026-06-10", text)];
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(rows, config()).added_ids,
      [],
      text,
    );
  }
});

test("international context does not erase unsupported alphabet suffixes", () => {
  for (const text of ["Helped by FelixЖ.", "Me atendió FelixЖ."]) {
    const rows = [review("r1", "2026-06-10", text)];
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(rows, config()).added_ids,
      [],
      text,
    );
  }
});

test("commercial occurrences preserve clause boundaries, compounds and individual credit", () => {
  const ignored = (alias) => ({
    aliases: [alias],
    id: "ignored",
    name: "Ignorado",
    status: "ignored",
  });
  const fixtures = [
    {
      text: "Me atendieron Ana, Clara y Marcos.",
      salespeople: [
        active("ana"),
        active("clara"),
        active("marcos"),
        ignored("Ana Clara"),
      ],
      added: [],
      detected: ["ana", "clara", "marcos"],
      classification: "multiple",
    },
    {
      text: "Me atendió Ana Clara.",
      salespeople: [active("ana"), active("clara"), ignored("Ana Clara")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió Ana; Clara.",
      salespeople: [active("manual", { aliases: ["Ana; Clara"] })],
      added: [],
      detected: ["manual"],
      classification: "identified",
      credited: "manual",
    },
    {
      text: "Me atendió Xabi, y Zorvex es mi móvil.",
      added: ["xabi"],
      detected: ["xabi"],
      classification: "identified",
      credited: "xabi",
    },
    {
      text: "Me atendieron Xabi, y Zorvex.",
      added: ["xabi", "zorvex"],
      detected: ["xabi", "zorvex"],
      classification: "multiple",
    },
    {
      text: "Me atendieron Xabi y Zorvex.",
      added: ["xabi", "zorvex"],
      detected: ["xabi", "zorvex"],
      classification: "multiple",
    },
    {
      text: "Me atendió Ana y Rosa es el color que elegí.",
      added: ["ana"],
      detected: ["ana"],
      classification: "identified",
      credited: "ana",
    },
    {
      text: "Me atendieron Ana y Rosa.",
      added: ["ana", "rosa"],
      detected: ["ana", "rosa"],
      classification: "multiple",
    },
    {
      text: "Me atendieron Ana y marcos muy bien.",
      added: ["ana", "marcos"],
      detected: ["ana", "marcos"],
      classification: "multiple",
    },
    {
      text: "Xabi, Anxo me atendió.",
      added: ["anxo"],
      detected: ["anxo"],
      classification: "identified",
      credited: "anxo",
    },
    {
      text: "Xabi y Anxo nos atendieron.",
      added: ["anxo", "xabi"],
      detected: ["anxo", "xabi"],
      classification: "multiple",
    },
    {
      text: "Helped by José Zorvex. Me atendió José Luis.",
      translation: "Me atendió José.",
      salespeople: [ignored("José Zorvex")],
      added: ["jose-luis"],
      detected: ["jose-luis"],
      classification: "identified",
      credited: "jose-luis",
    },
    {
      text: "Helped by José Zorvex. Me atendió José Luis. Me atendió José.",
      translation: "Me atendió José.",
      salespeople: [ignored("José Zorvex")],
      added: ["jose", "jose-luis"],
      detected: ["jose", "jose-luis"],
      classification: "multiple",
    },
    {
      text: "Gracias a Carlos Zorvex.",
      salespeople: [ignored("Zorvex")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Gracias a Carlos Zorvex. Me atendió Carlos.",
      salespeople: [ignored("Zorvex")],
      added: ["carlos"],
      detected: ["carlos"],
      classification: "identified",
      credited: "carlos",
    },
    {
      text: "Helped by Carlos Zorvex.",
      translation: "Me atendió Carlos.",
      salespeople: [active("manual", { aliases: ["Zorvex"] })],
      added: [],
      detected: ["manual"],
      classification: "identified",
      credited: "manual",
    },
    {
      text: "Me atendió Ana. Clara me asesoró.",
      salespeople: [active("ana"), active("clara"), ignored("Ana Clara")],
      added: [],
      detected: ["ana", "clara"],
      classification: "multiple",
    },
    {
      text: "Me atendió Daniela del Grupo Zorvex Central.",
      salespeople: [ignored("Daniela del Grupo Zorvex")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió Ana, Rosa es el color que elegí.",
      added: ["ana"],
      detected: ["ana"],
      classification: "identified",
      credited: "ana",
    },
    {
      text: "Me atendieron José Luis y marcos.",
      added: ["jose-luis", "marcos"],
      detected: ["jose-luis", "marcos"],
      classification: "multiple",
    },
    {
      text: "Me atendió J. Luis.",
      salespeople: [active("manual", { aliases: ["J. Luis"] })],
      added: [],
      detected: ["manual"],
      classification: "identified",
      credited: "manual",
    },
    {
      text: "Me atendió J. Luis.",
      salespeople: [ignored("J. Luis"), active("luis")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió J. Luis.",
      salespeople: [
        active("destino"),
        {
          id: "origen",
          name: "J. Luis",
          status: "ignored",
          merged_into: "destino",
        },
      ],
      added: [],
      detected: ["destino"],
      classification: "identified",
      credited: "destino",
    },
    {
      text: "Me atendió J. Luis. Luis me atendió después.",
      salespeople: [active("manual", { aliases: ["J. Luis"] })],
      added: ["luis"],
      detected: ["luis", "manual"],
      classification: "multiple",
    },
    {
      text: "Me atendió X.",
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió X.",
      salespeople: [active("manual", { aliases: ["X"] })],
      added: [],
      detected: ["manual"],
      classification: "identified",
      credited: "manual",
    },
    {
      text: "Me atendieron josé luis y marcos.",
      added: ["jose-luis", "marcos"],
      detected: ["jose-luis", "marcos"],
      classification: "multiple",
    },
    {
      text: "Me atendió Ana, Rosa y Azul son los colores que elegí.",
      added: ["ana"],
      detected: ["ana"],
      classification: "identified",
      credited: "ana",
    },
    {
      text: "Me atendieron Ana, Rosa y Marcos.",
      added: ["ana", "marcos", "rosa"],
      detected: ["ana", "marcos", "rosa"],
      classification: "multiple",
    },
    {
      text: "Helped by Carlos Zorvex.",
      translation: "Me atendió Carlos Zorvex. Carlos me atendió después.",
      salespeople: [ignored("Carlos Zorvex")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió Carlos Zorvex. Carlos me atendió después.",
      translation: "Helped by Carlos Zorvex.",
      salespeople: [ignored("Carlos Zorvex")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió Carlos Zorvex. Carlos me atendió después.",
      salespeople: [ignored("Carlos Zorvex")],
      added: ["carlos"],
      detected: ["carlos"],
      classification: "identified",
      credited: "carlos",
    },
    {
      text: "Después de Clara, Marcos nos atendió.",
      added: ["marcos"],
      detected: ["marcos"],
      classification: "identified",
      credited: "marcos",
    },
    {
      text: "Helped by Carlos Zorvex.",
      translation: "Me atendió Carlos.",
      salespeople: [ignored("Carlos Zorvex")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Me atendió Carlos.",
      translation: "Helped by Carlos Zorvex.",
      salespeople: [ignored("Carlos Zorvex"), active("carlos")],
      added: [],
      detected: [],
      classification: "unidentified",
    },
    {
      text: "Helped by Carlos Zorvex. Carlos me atendió después.",
      translation: "Me atendió Ana.",
      salespeople: [ignored("Carlos Zorvex")],
      added: ["ana", "carlos"],
      detected: ["ana", "carlos"],
      classification: "multiple",
    },
  ];

  for (const fixture of fixtures) {
    const reviews = [
      {
        ...review("r1", "2026-06-10", fixture.text),
        textTranslated: fixture.translation,
      },
    ];
    const enriched = Analytics.enrichConfigWithFallback(
      reviews,
      config(fixture.salespeople),
    );
    assert.deepEqual(enriched.added_ids, fixture.added, fixture.text);
    const analysis = Analytics.analyze({
      config: enriched.config,
      periodId: "all",
      reviews,
    });
    const row = analysis.classified_reviews[0];
    assert.deepEqual(
      [...row.detected_ids].sort(),
      fixture.detected,
      fixture.text,
    );
    assert.equal(row.classification, fixture.classification, fixture.text);
    assert.equal(analysis.total, 1, fixture.text);
    assert.deepEqual(
      analysis.ranking
        .filter(({ count }) => count > 0)
        .map(({ id, count }) => [id, count]),
      fixture.credited ? [[fixture.credited, 1]] : [],
      fixture.text,
    );
    assert.deepEqual(
      Analytics.enrichConfigWithFallback(reviews, enriched.config).added_ids,
      [],
      fixture.text,
    );
  }
});

test("ignored compound veto is local to one review, not the next review", () => {
  const saved = config([
    {
      aliases: ["Carlos Zorvex"],
      id: "ignored",
      name: "Ignorado",
      status: "ignored",
    },
  ]);
  const reviews = [
    {
      ...review("r1", "2026-06-10", "Helped by Carlos Zorvex."),
      textTranslated: "Me atendió Carlos Zorvex. Carlos me atendió después.",
    },
    review("r2", "2026-06-11", "Me atendió Carlos."),
  ];
  const enriched = Analytics.enrichConfigWithFallback(reviews, saved);
  assert.deepEqual(enriched.added_ids, ["carlos"]);
  const analysis = Analytics.analyze({
    config: enriched.config,
    periodId: "all",
    reviews,
  });
  assert.equal(analysis.total, 2);
  assert.deepEqual(
    analysis.classified_reviews.map(({ classification }) => classification),
    ["unidentified", "identified"],
  );
  assert.equal(analysis.ranking.find(({ id }) => id === "carlos").count, 1);
});
