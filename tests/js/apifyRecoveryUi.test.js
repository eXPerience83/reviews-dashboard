const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");
const Provider = require("../../app/assets/apifyProvider.js");
const DashboardI18n = require("../../app/assets/dashboardI18n.js");

// Exercise the actual UI handlers without network or a browser dependency.
const variants = [
  {
    file: "app/assets/dashboardApp.js",
    handler: "acquireApi",
    next: "async function cancelApi(",
  },
  {
    file: "app/generator/generar_dashboard.template.html",
    handler: "acquireFromApi",
    next: "function applyApiResult(",
  },
];

function fixture(variant, status, bounded = false) {
  const source = fs.readFileSync(
    path.join(__dirname, "../..", variant.file),
    "utf8",
  );
  const start = source.indexOf(
    variant.handler === "acquireFromApi"
      ? "function missingIdWarning("
      : "function renderApiFeedback(",
  );
  const end = source.indexOf(variant.next, start);
  assert.ok(start >= 0 && end > start);
  let posts = 0;
  const calls = [];
  let unresolved = false;
  const provider = {
    ...Provider,
    createInput: () => ({}),
    createClient: () => ({
      hasUnresolvedRun: () => unresolved,
      start: async (_options, onRun, onAttempt) => {
        posts += 1;
        onAttempt({
          input: { maxReviews: 600 },
          budget: 0.75,
          accountId: "OriginalAccount123",
        });
        if (bounded) {
          onRun("CorrectRun123");
          return { id: "CorrectRun123" };
        }
        throw new Error("Simulated ambiguous POST");
      },
      collect: async (id, context) => {
        calls.push({
          id,
          input: context.input,
          budget: context.budget,
          account: context.expectedAccountId,
        });
        if (id === "WrongRun123") throw new Error("HTTP " + status);
        context.onStatus("SUCCEEDED", true);
        if (bounded && calls.length === 1) {
          unresolved = true;
          throw new Error("Una respuesta de Apify supera 8 MiB.");
        }
        unresolved = false;
        context.onProgress({ phase: "settling" });
        context.onProgress({ phase: "download", loaded: 1, total: 1 });
        context.onProgress({ phase: "validating" });
        return { rowCount: 1, cost: 0.1, requestedWindowKnown: false };
      },
    }),
  };
  const harness = vm.runInNewContext(
    `
    ${source.slice(start, end)}
    let apiBusy = false, apiCancelling = false, readingUpdate = false;
    let importingConfig = false, reviewLoading = false, configLoading = false;
    let logoLoading = false;
    let stagedUpdate = null, apiStaged = null, apiAttempted = false;
    let apiUnresolved = false, apiCancelRequested = false, apiClient = null;
    let apiContext = null, apiRunContext = null, apiFeedback = null;
    const fields = new Map([
      ["token", { value: "mock" }], ["run", { value: "" }],
      ["days", { value: "90" }], ["max", { value: "600" }],
      ["budget", { value: "0.75" }], ["consent", { checked: true }],
      ["status", { textContent: "" }], ["preview", { textContent: "" }],
      ["progress", { hidden: true, removeAttribute(name) { delete this[name]; } }],
    ]);
    const api = id => fields.get(id);
    const byId = id => fields.get(id.replace(/^api-/, ""));
    const apiTarget = () => "synthetic-store";
    let uiLocale = "en";
    const state = { config: { ui_locale: uiLocale } };
    const tr = (key, parameters) => DashboardI18n.t(uiLocale, key, parameters);
    const formatCount = value => new Intl.NumberFormat(uiLocale).format(value);
    const updateControls = () => {};
    const apiControls = () => {};
    const collectConfigDraft = () => ({});
    const apiOptions = () => ({
      target: apiTarget(), days: 90, maxReviews: 600,
      budget: 0.75, consent: true,
    });
    const stageFile = (file, preferences) => {
      stagedUpdate = { file, preferences };
    };
    ({
      acquire: ${variant.handler},
      setLogoLoading: (value) => {
        logoLoading = value;
        configLoading = value;
      },
      changeLocale: (value) => {
        uiLocale = value;
        state.config.ui_locale = value;
        renderApiFeedback();
      },
      fields,
      state: () => ({
        attempted: apiAttempted,
        unresolved: apiUnresolved,
        context: apiContext || apiRunContext,
        staged: stagedUpdate || apiStaged,
      }),
    });
    `,
    {
      ApifyProvider: provider,
      DashboardI18n,
      ConfigCodec: { parseConfig: () => ({}) },
      window: { confirm: () => true },
      ApifyReviewImporter: {
        importReviewFiles: () => [
          {
            store: { title: "Synthetic" },
            row_count: 1,
            missing_review_id_count: 2,
          },
        ],
      },
    },
  );
  return { ...harness, calls, posts: () => posts };
}

for (const variant of variants) {
  test(`${variant.handler} blocks acquisition while processing a logo`, async () => {
    const f = fixture(variant, 403);
    f.setLogoLoading(true);
    await f.acquire(false);
    await f.acquire(true);
    assert.equal(f.posts(), 0);
    assert.equal(f.calls.length, 0);
    assert.equal(f.state().attempted, false);
    f.setLogoLoading(false);
    await f.acquire(false);
    assert.equal(f.posts(), 1);
  });
}

for (const variant of variants) {
  test(`${variant.handler} permits correcting an ambiguous recovery ID without another POST`, async () => {
    for (const status of [401, 403, 404]) {
      const f = fixture(variant, status);
      await f.acquire(false);
      f.fields.get("run").value = "WrongRun123";
      await f.acquire(true);
      assert.equal(f.fields.get("progress").hidden, true);
      assert.equal(f.state().context.id, null);
      assert.equal(f.state().unresolved, true);
      assert.equal(f.state().attempted, true);
      await f.acquire(false);
      f.fields.get("run").value = "CorrectRun123";
      await f.acquire(true);
      assert.equal(f.fields.get("progress").hidden, true);
      assert.equal(f.fields.get("progress").value, undefined);
      assert.equal(f.state().context.id, "CorrectRun123");
      assert.equal(f.state().unresolved, false);
      assert.equal(f.state().attempted, true);
      assert.equal(f.state().staged.preferences, null);
      if (variant.handler === "acquireApi") {
        assert.match(f.fields.get("status").textContent, /cost: 0\.10000 USD/);
        assert.match(
          f.fields.get("status").textContent,
          /Original window unverified/,
        );
      } else {
        assert.match(f.fields.get("preview").textContent, /Synthetic/);
        assert.match(f.fields.get("preview").textContent, /cost: 0\.10000 USD/);
        assert.match(
          f.fields.get("status").textContent,
          /Original window unverified/,
        );
        assert.match(
          f.fields.get("status").textContent,
          /Google coverage is not guaranteed/,
        );
      }
      assert.equal(f.posts(), 1);
      assert.deepEqual(
        f.calls.map((call) => call.id),
        ["WrongRun123", "CorrectRun123"],
      );
      for (const call of f.calls) {
        assert.equal(call.input, null);
        assert.equal(call.budget, null);
        assert.equal(call.account, "OriginalAccount123");
      }
      await f.acquire(false);
      assert.equal(f.posts(), 1);
    }
  });
}

for (const variant of variants) {
  test(`${variant.handler} redraws API feedback without another request`, async () => {
    const f = fixture(variant, 403);
    await f.acquire(false);
    f.fields.get("run").value = "WrongRun123";
    await f.acquire(true);
    f.changeLocale("de-DE");
    assert.match(f.fields.get("status").textContent, /HTTP 403/);
    assert.match(
      f.fields.get("status").textContent,
      /Run ID vor einem erneuten Versuch/,
    );
    assert.equal(f.state().unresolved, true);
    f.fields.get("run").value = "CorrectRun123";
    await f.acquire(true);
    const staged = f.state().staged;
    const calls = f.calls.length;
    f.changeLocale("en");
    assert.match(
      f.fields.get("status").textContent,
      /Original window unverified/,
    );
    if (variant.handler === "acquireFromApi") {
      assert.match(f.fields.get("preview").textContent, /Synthetic/);
      assert.match(f.fields.get("preview").textContent, /0\.10000 USD/);
      assert.match(f.fields.get("preview").textContent, /2 rows without/);
    }
    f.changeLocale("de-DE");
    assert.match(
      f.fields.get("status").textContent,
      /Ursprünglicher Zeitraum nicht verifiziert/,
    );
    if (variant.handler === "acquireFromApi") {
      assert.match(f.fields.get("preview").textContent, /Synthetic/);
      assert.match(f.fields.get("preview").textContent, /0,10000 USD/);
      assert.match(f.fields.get("preview").textContent, /2 Zeilen ohne/);
    }
    assert.equal(f.state().staged, staged);
    assert.equal(f.state().unresolved, false);
    assert.equal(f.fields.get("progress").hidden, true);
    assert.equal(f.calls.length, calls);
    assert.equal(f.posts(), 1);
  });
}

for (const variant of variants) {
  test(`${variant.handler} keeps a verified run recoverable after a byte limit`, async () => {
    const f = fixture(variant, 403, true);
    await f.acquire(false);
    assert.equal(f.posts(), 1);
    assert.equal(f.state().unresolved, true);
    assert.equal(f.state().staged, null);
    assert.equal(f.state().context.id, "CorrectRun123");
    assert.match(f.fields.get("status").textContent, /8 MiB/);
    assert.equal(f.fields.get("progress").hidden, true);
    await f.acquire(false);
    assert.equal(f.posts(), 1);
    f.fields.get("run").value = "CorrectRun123";
    await f.acquire(true);
    assert.equal(f.state().unresolved, false);
    assert.ok(f.state().staged);
    assert.equal(f.posts(), 1);
    assert.deepEqual(
      f.calls.map((call) => call.id),
      ["CorrectRun123", "CorrectRun123"],
    );
    for (const call of f.calls) {
      assert.equal(call.input.maxReviews, 600);
      assert.equal(call.budget, 0.75);
      assert.equal(call.account, "OriginalAccount123");
    }
  });
}
