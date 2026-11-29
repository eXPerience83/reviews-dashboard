const assert = require("node:assert/strict");
const test = require("node:test");

const DashboardConfig = require("../app/assets/dashboardConfig.js");
const ConfigCodec = require("../app/assets/configCodec.js");

function validConfig(store = { id: "store-demo" }) {
  return {
    schema_version: 1,
    config_type: "google_reviews_store_config",
    store,
    goals: {
      store_reviews_per_month: 200,
      salesperson_default_reviews_per_month: 20,
    },
    salespeople: [],
  };
}

test("store matching accepts id, placeId, and cid", () => {
  assert.equal(
    DashboardConfig.storeMatches(
      { id: "other", placeId: "place-demo" },
      { id: "store-demo", placeId: "place-demo" },
    ),
    true,
  );
  assert.equal(
    DashboardConfig.storeMatches(
      { id: "other", cid: "cid-demo" },
      { id: "store-demo", cid: "cid-demo" },
    ),
    true,
  );
  assert.equal(
    DashboardConfig.storeMatches(
      { id: "Tienda Démo Centro" },
      { id: "tienda-demo-centro" },
    ),
    true,
  );
});

test("id normalization is deterministic for spaces, accents, and uppercase", () => {
  assert.equal(
    DashboardConfig.normalizedId("  TIENDA Démo / CENTRO  "),
    "tienda-demo-centro",
  );
});

test("configuration from another store is rejected", () => {
  assert.throws(
    () =>
      DashboardConfig.parseForStore(validConfig({ id: "store-other" }), {
        id: "store-demo",
      }),
    /parece ser de otra tienda/,
  );
});

test("session starts with a normalized compatible configuration", () => {
  const session = DashboardConfig.createSession({
    config: validConfig(),
    store: { id: "store-demo", title: "Tienda Demo" },
  });
  assert.equal(session.config.goals.store_reviews_per_month, 200);
  assert.equal(session.store.title, "Tienda Demo");
});

test("export adds dashboard metadata and remains valid JSON", () => {
  const text = DashboardConfig.exportConfigText(
    validConfig(),
    "2026-06-21T10:00:00.000Z",
  );
  const exported = JSON.parse(text);
  assert.equal(exported.metadata.exported_at, "2026-06-21T10:00:00.000Z");
  assert.equal(exported.metadata.exported_from, "dashboard_tienda.html");
  assert.equal(exported.metadata.app_version, null);
  assert.equal(text.endsWith("\n"), true);
});

test("config filename is stable and safe", () => {
  assert.equal(
    DashboardConfig.configFileName("Tienda Démo / Centro"),
    "config_tienda_tienda-demo-centro.json",
  );
});

test("shared mutations export every configuration change in one valid JSON", () => {
  let current = ConfigCodec.parseConfig({
    ...validConfig(),
    salespeople: [
      {
        aliases: ["Dolores"],
        id: "dolores",
        name: "Dolores",
        show_in_ranking: true,
        status: "active",
      },
      {
        aliases: ["Hola"],
        id: "false-positive",
        name: "Hola",
        show_in_ranking: true,
        status: "active",
      },
      {
        aliases: ["Paco"],
        id: "source",
        name: "Francisco",
        show_in_ranking: true,
        status: "active",
      },
      {
        aliases: ["Fran"],
        id: "target",
        name: "Fran",
        show_in_ranking: true,
        status: "active",
      },
    ],
  });
  current = DashboardConfig.updateSalesperson(current, "dolores", {
    aliases: ["Dolores", "Lola"],
    goal_reviews_per_month: 33,
    name: "Lola",
    show_in_ranking: false,
  });
  current = DashboardConfig.ignoreSalesperson(current, "false-positive");
  current = DashboardConfig.mergeSalesperson(current, "source", "target");
  current = DashboardConfig.createSalespersonFromAlias(current, {
    aliases: ["Rober", "Roberto"],
    name: "Rober",
  });
  const exported = ConfigCodec.parseConfig(
    DashboardConfig.exportConfigText(current, "2026-06-21T10:00:00.000Z"),
  );
  const lola = exported.salespeople.find((person) => person.id === "dolores");
  assert.equal(lola.name, "Lola");
  assert.equal(lola.show_in_ranking, false);
  assert.equal(lola.goal_reviews_per_month, 33);
  assert.equal(
    exported.salespeople.find((person) => person.id === "false-positive")
      .status,
    "ignored",
  );
  assert.equal(
    exported.salespeople.find((person) => person.id === "source").merged_into,
    "target",
  );
  assert.deepEqual(
    exported.salespeople.find((person) => person.id === "rober").aliases,
    ["Rober", "Roberto"],
  );
  assert.equal(exported.metadata.exported_from, "dashboard_tienda.html");
});

test("mergeSalesperson transfers aliases and source name to destination with dedup", () => {
  const config = ConfigCodec.parseConfig({
    ...validConfig(),
    salespeople: [
      {
        aliases: ["Pepe", "José"],
        id: "source",
        name: "José María",
        show_in_ranking: true,
        status: "active",
      },
      {
        aliases: ["Jose"],
        id: "target",
        name: "Jose",
        show_in_ranking: true,
        status: "active",
      },
    ],
  });
  const merged = DashboardConfig.mergeSalesperson(config, "source", "target");
  const sourceAfter = merged.salespeople.find((p) => p.id === "source");
  const targetAfter = merged.salespeople.find((p) => p.id === "target");
  assert.equal(sourceAfter.status, "ignored");
  assert.equal(sourceAfter.merged_into, "target");
  assert.equal("show_in_ranking" in sourceAfter, false);
  assert.equal("goal_reviews_per_month" in sourceAfter, false);
  assert.equal("aliases" in sourceAfter, false);
  assert.equal(targetAfter.status, "active");
  assert.ok(targetAfter.aliases.includes("Pepe"));
  assert.ok(targetAfter.aliases.includes("José María"));
  assert.ok(targetAfter.aliases.includes("Jose"));
});

test("ignoreSalesperson can ignore an active ranking salesperson and removes incompatible fields", () => {
  const config = ConfigCodec.parseConfig({
    ...validConfig(),
    salespeople: [
      {
        goal_reviews_per_month: 30,
        id: "ana",
        name: "Ana",
        show_in_ranking: true,
        status: "active",
      },
    ],
  });
  const result = DashboardConfig.ignoreSalesperson(config, "ana");
  const person = result.salespeople.find((p) => p.id === "ana");
  assert.equal(person.status, "ignored");
  assert.equal("show_in_ranking" in person, false);
  assert.equal("goal_reviews_per_month" in person, false);
  assert.equal(person.name, "Ana");
});

test("shared alias helper updates active config and never reactivates ignored people", () => {
  const activeConfig = ConfigCodec.parseConfig({
    ...validConfig(),
    salespeople: [
      {
        aliases: ["Ana"],
        id: "ana",
        name: "Ana",
        show_in_ranking: true,
        status: "active",
      },
      {
        aliases: ["Ignorado"],
        id: "ignored",
        name: "Ignorado",
        status: "ignored",
      },
    ],
  });
  const updated = DashboardConfig.addAliasToSalesperson(
    activeConfig,
    "ana",
    "Anita",
  );
  assert.deepEqual(updated.salespeople[0].aliases, ["Ana", "Anita"]);
  assert.throws(
    () => DashboardConfig.addAliasToSalesperson(updated, "ignored", "Alias"),
    /sólo puede añadirse a un comercial activo/,
  );
  assert.equal(updated.salespeople[1].status, "ignored");
});

test("ignore and reactivate a merged group without breaking its identities", () => {
  const config = ConfigCodec.parseConfig({
    ...validConfig(),
    salespeople: [
      { id: "ana", name: "Ana", status: "active" },
      { id: "anita", name: "Anita", status: "active", aliases: ["Ani"] },
      { id: "bea", name: "Bea", status: "active" },
      { id: "lola", name: "Lola", status: "active" },
    ],
  });
  const merged = DashboardConfig.mergeSalesperson(
    DashboardConfig.mergeSalesperson(config, "anita", "ana"),
    "bea",
    "ana",
  );
  const ignored = DashboardConfig.ignoreSalesperson(merged, "ana");
  const restored = ConfigCodec.parseConfig(
    DashboardConfig.exportConfigText(ignored),
  );
  const byId = new Map(restored.salespeople.map((p) => [p.id, p]));
  assert.equal(byId.get("ana").status, "ignored");
  assert.deepEqual(byId.get("ana").aliases, ["Ani", "Anita", "Bea"]);
  assert.equal(byId.get("anita").merged_into, "ana");
  assert.equal(byId.get("bea").merged_into, "ana");
  assert.throws(
    () => DashboardConfig.mergeSalesperson(restored, "lola", "ana"),
    /destino debe estar activo/,
  );
  assert.throws(
    () => DashboardConfig.reactivateSalesperson(restored, "anita"),
    /no fusionado/,
  );
  const active = DashboardConfig.reactivateSalesperson(restored, "ana");
  assert.deepEqual(active.salespeople, merged.salespeople);
});
