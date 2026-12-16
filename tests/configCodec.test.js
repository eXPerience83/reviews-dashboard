const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const {
  ConfigValidationError,
  exportConfig,
  parseConfig,
  normalizeIdentifier,
  logoRasterInfo,
  normalizeLogoFile,
  decodeLogoDataUrl,
  LOGO_UPLOAD_MAX_BYTES,
  reviewDateKey,
  validateAndNormalizeConfig,
} = require("../app/assets/configCodec.js");

const samplePath = path.resolve(
  __dirname,
  "../config/examples/config_tienda.sample.json",
);

function validConfig(overrides = {}) {
  return {
    schema_version: 1,
    config_type: "google_reviews_store_config",
    store: { id: "store-demo" },
    goals: {
      store_reviews_per_month: 200,
      salesperson_default_reviews_per_month: 20,
    },
    salespeople: [],
    ...overrides,
  };
}

function assertInvalid(config, pattern) {
  assert.throws(
    () => validateAndNormalizeConfig(config),
    (error) =>
      error instanceof ConfigValidationError && pattern.test(error.message),
  );
}

test("valid sample config passes from a JSON string", () => {
  const result = parseConfig(fs.readFileSync(samplePath, "utf8"));
  assert.equal(result.store.id, "store-demo-centro");
  assert.equal(result.salespeople.length, 3);
});

test("active defaults to ranking eligibility and default goal", () => {
  const result = parseConfig(
    validConfig({
      salespeople: [{ id: "ana", name: "Ana", status: "active" }],
    }),
  );
  assert.equal(result.salespeople[0].show_in_ranking, true);
  assert.equal(result.salespeople[0].goal_reviews_per_month, 20);
});

test("active with show_in_ranking false remains excluded", () => {
  const result = parseConfig(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "active", show_in_ranking: false },
      ],
    }),
  );
  assert.equal(result.salespeople[0].show_in_ranking, false);
});

test("ignored without merge passes without ranking or goal fields", () => {
  const result = parseConfig(
    validConfig({
      salespeople: [{ id: "ana", name: "Ana", status: "ignored" }],
    }),
  );
  assert.deepEqual(result.salespeople[0], {
    id: "ana",
    name: "Ana",
    status: "ignored",
  });
});

test("ignored may merge into an active salesperson", () => {
  const result = parseConfig(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "active" },
        { id: "anita", name: "Anita", status: "ignored", merged_into: "ana" },
      ],
    }),
  );
  assert.equal(result.salespeople[1].merged_into, "ana");
});

test("ignored with show_in_ranking rejects instead of normalizing", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "ignored", show_in_ranking: false },
      ],
    }),
    /show_in_ranking.*no se permite/,
  );
});

test("active with merged_into rejects", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "active", merged_into: "bea" },
        { id: "bea", name: "Bea", status: "active" },
      ],
    }),
    /merged_into.*solo se permite/,
  );
});

test("self merge rejects", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "ignored", merged_into: "ana" },
      ],
    }),
    /propio comercial/,
  );
});

test("merge cycle rejects", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "ignored", merged_into: "bea" },
        { id: "bea", name: "Bea", status: "ignored", merged_into: "ana" },
      ],
    }),
    /ciclo/,
  );
});

test("an ignored group roundtrips without losing merge links or aliases", () => {
  const result = parseConfig(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "ignored", merged_into: "bea" },
        { id: "bea", name: "Bea", status: "ignored" },
      ],
    }),
  );
  assert.equal(result.salespeople[0].merged_into, "bea");
  assert.deepEqual(result.salespeople[1].aliases, ["Ana"]);
  assert.deepEqual(parseConfig(exportConfig(result)), result);
});

test("merge chains remain invalid even when the group is ignored", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "ignored", merged_into: "bea" },
        { id: "bea", name: "Bea", status: "ignored", merged_into: "cora" },
        { id: "cora", name: "Cora", status: "ignored" },
      ],
    }),
    /destino no puede estar fusionado/,
  );
});

test("duplicate salesperson id rejects", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        { id: "ana", name: "Ana", status: "active" },
        { id: "ana", name: "Otra Ana", status: "active" },
      ],
    }),
    /id duplicado/,
  );
});

test("invalid and forbidden statuses reject", () => {
  for (const status of [
    "candidate",
    "deleted",
    "hidden",
    "visible",
    "hide",
    "unhide",
  ]) {
    assertInvalid(
      validConfig({ salespeople: [{ id: "ana", name: "Ana", status }] }),
      /estado no válido/,
    );
  }
});

test("missing store id rejects", () => {
  assertInvalid(validConfig({ store: {} }), /store\.id/);
});

test("goals default to 200 and 20", () => {
  const result = parseConfig(validConfig({ goals: undefined }));
  assert.deepEqual(result.goals, {
    store_reviews_per_month: 200,
    salesperson_default_reviews_per_month: 20,
  });
});

test("merged aliases and source name move to target and dedupe normalized values", () => {
  const result = parseConfig(
    validConfig({
      salespeople: [
        {
          id: "ana",
          name: "Ana",
          status: "active",
          aliases: ["Ana María"],
        },
        {
          id: "anita",
          name: "Aníta",
          status: "ignored",
          aliases: ["ana maria", "Anita comercial"],
          merged_into: "ana",
        },
      ],
    }),
  );
  assert.deepEqual(result.salespeople[0].aliases, [
    "Ana María",
    "Anita comercial",
    "Aníta",
  ]);
  assert.equal("aliases" in result.salespeople[1], false);
});

test("ignored salesperson cannot retain an individual goal", () => {
  assertInvalid(
    validConfig({
      salespeople: [
        {
          id: "ana",
          name: "Ana",
          status: "ignored",
          goal_reviews_per_month: 12,
        },
      ],
    }),
    /goal_reviews_per_month.*no se permite/,
  );
});

test("schema and config type are validated", () => {
  assertInvalid(validConfig({ schema_version: 2 }), /schema_version/);
  assertInvalid(validConfig({ config_type: "other" }), /config_type/);
});

test("export is normalized, stable, and ends with a newline", () => {
  const config = validConfig({
    salespeople: [
      { id: "ana", name: "Ana", status: "active" },
      { id: "anita", name: "Anita", status: "ignored", merged_into: "ana" },
    ],
    metadata: { exported_from: "dashboard_tienda.html", app_version: null },
  });
  const first = exportConfig(config);
  const second = exportConfig(JSON.parse(first));
  assert.equal(first, second);
  assert.equal(first.endsWith("\n"), true);
});

test("theme preference is optional, allowlisted and portable", () => {
  assert.equal(parseConfig(validConfig()).theme_id, undefined);
  for (const theme_id of ["blue", "yellow", "green", "warm-orange", "violet"]) {
    assert.equal(
      parseConfig(exportConfig(validConfig({ theme_id }))).theme_id,
      theme_id,
    );
  }
  for (const theme_id of [
    "retired-theme",
    "orange",
    "purple",
    "__proto__",
    "url(https://example.test)",
    3,
    {},
  ]) {
    assert.equal(parseConfig(validConfig({ theme_id })).theme_id, "blue");
  }
});

test("optional logo is bounded, portable and absent by default", () => {
  const logo =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0u0AAAAASUVORK5CYII=";
  assert.equal(parseConfig(validConfig()).logo_data_url, undefined);
  const config = parseConfig(validConfig({ logo_data_url: logo }));
  assert.equal(config.logo_data_url, logo);
  assert.deepEqual(parseConfig(exportConfig(config)), config);

  const oversized = Buffer.from(logo.split(",")[1], "base64");
  oversized.writeUInt32BE(513, 16);
  const invalidDimensions =
    "data:image/png;base64," + oversized.toString("base64");
  for (const logo_data_url of [
    null,
    {},
    "https://example.test/logo.png",
    "data:image/svg+xml;base64,PHN2Zy8+",
    "data:image/jpeg;base64,AAAA",
    "data:image/png;base64,AAAA",
    logo + " ",
    invalidDimensions,
    "data:image/png;base64," + "A".repeat(700000),
  ]) {
    assert.equal(
      parseConfig(validConfig({ logo_data_url })).logo_data_url,
      undefined,
    );
  }
});

test("raster preflight recognizes PNG and JPEG headers without decoding", () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0u0AAAAASUVORK5CYII=",
    "base64",
  );
  assert.deepEqual(logoRasterInfo(png), {
    type: "image/png",
    width: 1,
    height: 1,
  });
  // Synthetic SOF header, intentionally not a complete decodable JPEG.
  const jpeg = Buffer.from(
    "ffd8ffe000040000ffc00011080010002003011100021100031100ffd9",
    "hex",
  );
  assert.deepEqual(logoRasterInfo(jpeg), {
    type: "image/jpeg",
    width: 32,
    height: 16,
  });
  assert.equal(logoRasterInfo(jpeg.subarray(0, 23)), undefined);
  assert.equal(logoRasterInfo(Buffer.alloc(32)), undefined);
});

test("logo upload rejects oversized or disguised files before image decoding", async () => {
  let read = false;
  await assert.rejects(
    normalizeLogoFile({
      size: LOGO_UPLOAD_MAX_BYTES + 1,
      arrayBuffer() {
        read = true;
      },
    }),
    /demasiado grande/,
  );
  assert.equal(read, false);
  await assert.rejects(
    normalizeLogoFile(
      new Blob(["<svg>" + " ".repeat(30)], { type: "image/png" }),
    ),
    /PNG o JPEG/,
  );
  assert.equal(
    await decodeLogoDataUrl("https://example.test/logo.png"),
    null,
  );
});

test("shared identifier normalization preserves accent and separator behavior", () => {
  assert.equal(
    normalizeIdentifier("  TIENDA Démo / CENTRO  "),
    "tienda-demo-centro",
  );
  assert.equal(normalizeIdentifier(" Ana_María "), "ana_maria");
  assert.equal(normalizeIdentifier(null), "");
  assert.equal(normalizeIdentifier(42), "42");
  assert.equal(normalizeIdentifier(" --- "), "");
});

test("publication day uses Madrid for zoned timestamps and preserves civil dates", () => {
  for (const [timestamp, expected] of [
    ["2024-02-29T23:59:59-05:00", "2024-03-01"],
    ["2026-03-28T22:59:59Z", "2026-03-28"],
    ["2026-03-28T23:00:00Z", "2026-03-29"],
    ["2026-03-29T21:59:59Z", "2026-03-29"],
    ["2026-03-29T22:00:00Z", "2026-03-30"],
    ["2026-07-01T00:15:00+05:00", "2026-06-30"],
    ["2026-07-01", "2026-07-01"],
    ["2026-07-01T23:59:59", "2026-07-01"],
    ["2026-02-31T12:00:00Z", null],
    ["2026-07-01T22:00:00+99:00", null],
  ]) {
    assert.equal(
      reviewDateKey({ publishedAtDate: timestamp }),
      expected,
      timestamp,
    );
  }
  assert.equal(
    reviewDateKey({ publishAt: "2026-12-31T23:30:00Z" }),
    "2027-01-01",
  );
  assert.equal(
    reviewDateKey({ publishedAtDate: "2026-02-29", publishAt: "2026-02-28" }),
    "2026-02-28",
  );
  assert.equal(
    reviewDateKey({ publishedAtDate: "2026-04-31", publishAt: "hace 2 días" }),
    null,
  );
  assert.equal(reviewDateKey({ publishedAtDate: 123 }), null);
  assert.equal(reviewDateKey(null), null);
});
