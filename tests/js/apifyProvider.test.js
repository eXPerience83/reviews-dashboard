const assert = require("node:assert/strict");
const { test } = require("node:test");
const Provider = require("../../app/assets/apifyProvider.js");
const Importer = require("../../app/assets/apifyReviewImporter.js");

const actor = "Xb8osYTtOjlsgI6k9";
const accountId = "DemoAccount123";
const pricingInfo = {
  pricingModel: "PAY_PER_EVENT",
  startedAt: "2025-01-01T00:00:00Z",
  pricingPerEvent: { actorChargeEvents: { review: { eventPriceUsd: 0.001 } } },
};
const meta = { id: actor, pricingInfos: [pricingInfo] };

function createClient(token, settings) {
  return Provider.createClient(token, {
    ...settings,
    transport: (url, init) =>
      url.endsWith("/users/me")
        ? Promise.resolve(response({ data: { id: accountId } }))
        : settings.transport(url, init),
  });
}
const id = "DemoRun123";
const datasetId = "DemoDataset123";
const options = {
  target: "https://maps.app.goo.gl/demoLink",
  days: 90,
  maxReviews: 600,
  budget: 0.75,
  consent: true,
};

function response(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function run(status, budget = 0.75) {
  return {
    id,
    actId: actor,
    userId: accountId,
    pricingInfo,
    status,
    options: { maxTotalChargeUsd: budget },
    usageTotalUsd: 0.1,
    defaultDatasetId: datasetId,
    finishedAt: "2026-11-25T08:00:00Z",
  };
}

test("supports share links and rejects unexpected hosts and searches", () => {
  for (const target of [
    options.target,
    "https://goo.gl/maps/demoLink",
    "https://www.google.com/maps/place/Demo",
    "https://www.google.es/maps?cid=123",
  ]) {
    assert.equal(Provider.targetInput(target).startUrls.length, 1);
  }
  for (const target of [
    "https://maps.app.goo.gl.evil.example/demoLink",
    "https://www.google.com/maps/search/Demo",
    "http://maps.app.goo.gl/demoLink",
    "https://user@maps.app.goo.gl/demoLink",
    "https://maps.app.goo.gl:123/demoLink",
  ]) {
    assert.throws(() => Provider.targetInput(target));
  }
});

test("input uses local day boundary, minimal data and validated limits", () => {
  const now = new Date("2026-11-25T15:00:00Z");
  const input = Provider.createInput(options, now);
  assert.equal(input.reviewsStartDate, "2026-08-27T22:00:00.000Z");
  assert.equal(input.personalData, false);
  assert.equal(input.reviewsSort, "newest");
  assert.equal(input.maxReviews, 600);
  assert.throws(() => Provider.createInput({ ...options, budget: 0 }));
  assert.throws(() => Provider.createInput({ ...options, maxReviews: 5001 }));
});

test("starts only explicitly, retrieves dataset, preserves response text, imports", async () => {
  let calls = 0;
  let posts = 0;
  const transport = async (url, init) => {
    calls += 1;
    assert.equal(new URL(url).origin, "https://api.apify.com");
    assert.equal(init.headers.Authorization, "Bearer demo-token");
    assert.equal(init.redirect, "error");
    if (init.method === "POST") {
      posts += 1;
      assert.equal(new URL(url).searchParams.get("maxTotalChargeUsd"), "0.75");
      assert.equal(
        new URL(url).searchParams.get("forcePermissionLevel"),
        "LIMITED_PERMISSIONS",
      );
      assert.equal(JSON.parse(init.body).personalData, false);
      return response({ data: run("RUNNING") }, 201);
    }
    if (url.endsWith("/datasets/" + datasetId)) {
      return response({ data: { id: datasetId, itemCount: 1 } });
    }
    if (url.includes("/items?")) {
      return response([
        {
          reviewId: "demo-review",
          placeId: "demo-place",
          title: "Demo",
          stars: 5,
          publishedAtDate: "2026-11-25T00:00:00Z",
          responseFromOwnerText: "Gracias",
          responseFromOwnerDate: null,
          privateField: "not exported",
        },
      ]);
    }
    if (url.includes("/actor-runs/")) {
      return response({ data: run("SUCCEEDED") });
    }
    return response({ data: meta });
  };
  const client = createClient("demo-token", {
    transport,
    sleep: async () => {},
  });
  assert.equal(calls, 0);
  await assert.rejects(client.start({ ...options, consent: false }));
  assert.equal(calls, 0);
  const started = await client.start(options);
  const file = await client.collect(started.id, {
    input: started.input,
    budget: started.budget,
  });
  assert.equal(posts, 1);
  assert.equal(file.rowCount, 1);
  assert.equal(file.cost, 0.1);
  assert.equal(file.text.includes("privateField"), false);
  assert.equal(file.text.includes("demo-token"), false);
  assert.equal(JSON.stringify(file).includes(id), false);
  const captures = Importer.importReviewFiles([file]);
  assert.equal(captures[0].reviews[0].responseFromOwnerText, "Gracias");
  assert.equal(captures[0].capture_finished_at, "2026-11-25T08:00:00.000Z");
  assert.equal(captures[0].acquisition.costUsd, 0.1);
  assert.equal(captures[0].acquisition.maxReviews, 600);
  await assert.rejects(client.start(options));
  assert.equal(posts, 1);
});

test("ambiguous start is not retried", async () => {
  let posts = 0;
  const client = createClient("demo-token", {
    transport: async (_url, init) => {
      if (init.method === "POST") {
        posts += 1;
        throw new TypeError("network");
      }
      return response({ data: meta });
    },
  });
  await assert.rejects(client.start(options));
  await assert.rejects(client.start(options));
  assert.equal(posts, 1);
});

test("unconfirmed budget requests cancellation", async () => {
  let aborted = false;
  const client = createClient("demo-token", {
    transport: async (url, init) => {
      if (url.endsWith("/abort")) {
        aborted = true;
        return response({ data: run("ABORTING", 1) });
      }
      if (init.method === "POST" || url.includes("/actor-runs/")) {
        return response({ data: run("RUNNING", 1) });
      }
      return response({ data: meta });
    },
  });
  await assert.rejects(client.start(options), /Tope/);
  assert.equal(aborted, true);
});

test("recovery rejects a dataset containing several stores", async () => {
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url) => {
      if (url.includes("/items?")) {
        return response([{ placeId: "demo-one" }, { placeId: "demo-two" }]);
      }
      if (url.endsWith("/datasets/" + datasetId)) {
        return response({ data: { id: datasetId, itemCount: 2 } });
      }
      return response({ data: run("SUCCEEDED") });
    },
  });
  await assert.rejects(client.collect(id), /Identidad de tienda no válida/);
});

test("paginates against verified dataset count", async () => {
  const offsets = [];
  const progress = [];
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url) => {
      if (url.includes("/items?")) {
        const query = new URL(url).searchParams;
        const offset = Number(query.get("offset"));
        const limit = Number(query.get("limit"));
        offsets.push(offset);
        return response(
          Array.from({ length: limit }, (_, index) => ({
            placeId: "demo-place",
            reviewId: "demo-" + (offset + index),
          })),
        );
      }
      if (url.endsWith("/datasets/" + datasetId)) {
        return response({ data: { id: datasetId, itemCount: 201 } });
      }
      return response({ data: run("SUCCEEDED") });
    },
  });
  const file = await client.collect(id, {
    onProgress: (event) => progress.push(event),
  });
  assert.deepEqual(progress, [
    { phase: "settling" },
    { phase: "counting" },
    { phase: "download", loaded: 0, total: 201 },
    { phase: "download", loaded: 200, total: 201 },
    { phase: "download", loaded: 201, total: 201 },
    { phase: "validating" },
  ]);
  assert.deepEqual(offsets, [0, 200]);
  assert.equal(file.rowCount, 201);
  assert.equal(file.duplicates, 0);
});

test("rejects truncated page rather than importing a partial dataset", async () => {
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url) => {
      if (url.includes("/items?")) {
        return response([{ placeId: "demo-place" }]);
      }
      if (url.endsWith("/datasets/" + datasetId)) {
        return response({ data: { id: datasetId, itemCount: 2 } });
      }
      return response({ data: run("SUCCEEDED") });
    },
  });
  await assert.rejects(client.collect(id), /Página incompleta/);
});

test("failed preflight can be retried without a duplicate POST", async () => {
  let calls = 0;
  let attempts = 0;
  const client = createClient("demo-token", {
    transport: async (_url, init) => {
      calls += 1;
      if (calls === 1) return response({}, 401);
      if (init.method === "POST") {
        return response({ data: run("RUNNING") }, 201);
      }
      return response({ data: meta });
    },
  });
  const onAttempt = () => {
    attempts += 1;
  };
  await assert.rejects(client.start(options, undefined, onAttempt), /401/);
  assert.equal(attempts, 0);
  await client.start(options, undefined, onAttempt);
  assert.equal(attempts, 1);
  assert.equal(calls, 3);
});

test("failed recovery blocks new extraction and switching run identity", async () => {
  let posts = 0;
  const client = createClient("demo-token", {
    transport: async (_url, init) => {
      if (init.method === "POST") posts += 1;
      return response({}, 503);
    },
  });
  await assert.rejects(client.collect(id), /503/);
  assert.equal(client.hasUnresolvedRun(), true);
  await assert.rejects(client.start(options), /ejecución/);
  await assert.rejects(client.collect("OtherRun123"), /pendiente/);
  assert.equal(posts, 0);
});

test("same-client recovery retains original budget and requested window", async () => {
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url, init) => {
      if (init.method === "POST") {
        return response({ data: run("RUNNING") }, 201);
      }
      if (url.includes("/actor-runs/")) {
        return response({ data: run("SUCCEEDED", 1) });
      }
      return response({ data: meta });
    },
  });
  await client.start(options);
  await assert.rejects(client.collect(id), /Tope/);
  assert.equal(client.hasUnresolvedRun(), true);
});

test("recovery of a successful earlier run does not invent its window", async () => {
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url) => {
      if (url.includes("/items?")) {
        return response([{ placeId: "demo-place", reviewId: "demo-review" }]);
      }
      if (url.endsWith("/datasets/" + datasetId)) {
        return response({ data: { id: datasetId, itemCount: 1 } });
      }
      return response({ data: run("SUCCEEDED") });
    },
  });
  const file = await client.collect(id);
  assert.equal(file.requestedWindowKnown, false);
  assert.equal(client.hasUnresolvedRun(), false);
});

test("missing or unsupported current pricing blocks paid POST", async () => {
  for (const pricingInfos of [[], [{ ...pricingInfo, pricingModel: "FREE" }]]) {
    let posts = 0;
    const client = createClient("demo-token", {
      transport: async (_url, init) => {
        if (init.method === "POST") posts += 1;
        return response({ data: { id: actor, pricingInfos } });
      },
    });
    await assert.rejects(client.start(options), /precios/);
    assert.equal(posts, 0);
  }
});

test("recovery checks account ownership before reading the dataset", async () => {
  let datasetRequests = 0;
  const client = createClient("demo-token", {
    transport: async (url) => {
      if (url.includes("/datasets/")) datasetRequests += 1;
      return response({
        data: { ...run("SUCCEEDED"), userId: "OtherAccount" },
      });
    },
  });
  await assert.rejects(client.collect(id), /cuenta del token/);
  assert.equal(datasetRequests, 0);
});

test("recovered runs cannot be aborted without a locally initiated run", async () => {
  let posts = 0;
  const client = createClient("demo-token", {
    sleep: async () => {
      assert.equal(client.canCancel(), false);
      await assert.rejects(client.cancel(), /recuperadas/);
      throw new Error("stop mock");
    },
    transport: async (_url, init) => {
      if (init.method === "POST") posts += 1;
      return response({ data: run("RUNNING") });
    },
  });
  await assert.rejects(client.collect(id), /stop mock/);
  assert.equal(posts, 0);
});

test("recovered old run retains its verified date even without scrapedAt", async () => {
  const StoreGenerator = require("../../app/assets/storeGenerator.js");
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url) => {
      if (url.includes("/items?")) {
        return response([{ placeId: "demo-place", reviewId: "old", stars: 5 }]);
      }
      if (url.endsWith("/datasets/" + datasetId)) {
        return response({ data: { id: datasetId, itemCount: 1 } });
      }
      return response({ data: run("SUCCEEDED") });
    },
  });
  const file = await client.collect(id);
  const [capture] = Importer.importReviewFiles([file]);
  assert.throws(
    () =>
      StoreGenerator.stageReviewUpdate(
        {
          store: capture.store,
          reviews: [],
          capture: { capture_finished_at: "2026-11-26T10:00:00Z" },
        },
        capture,
      ),
    /anterior/,
  );
});

test("Madrid acquisition window is independent of browser zone and respects DST", () => {
  const winter = Provider.createInput(
    { ...options, days: 1 },
    new Date("2026-03-28T23:30:00Z"),
  );
  const summer = Provider.createInput(
    { ...options, days: 1 },
    new Date("2026-03-29T22:30:00Z"),
  );
  assert.equal(winter.reviewsStartDate, "2026-03-28T23:00:00.000Z");
  assert.equal(summer.reviewsStartDate, "2026-03-29T22:00:00.000Z");
});

test("verified minimum budget blocks POST", async () => {
  let posts = 0;
  const client = createClient("demo-token", {
    transport: async (_url, init) => {
      if (init.method === "POST") posts += 1;
      return response({
        data: {
          id: actor,
          pricingInfos: [{ ...pricingInfo, minimalMaxTotalChargeUsd: 1 }],
        },
      });
    },
  });
  await assert.rejects(client.start(options), /mínimo/);
  assert.equal(posts, 0);
});

test("ambiguous POST recovery candidates do not bind or inherit original input", () => {
  const context = {
    id: null,
    input: { maxReviews: 600 },
    budget: 0.75,
    preferences: { days: 90 },
    accountId,
  };
  const before = JSON.stringify(context);
  for (const candidate of ["WrongRun123", "CorrectRun123"]) {
    const result = Provider.prepareRecovery(
      context,
      candidate,
      true,
      true,
      () => true,
    );
    assert.equal(result.id, candidate);
    assert.equal(result.accountId, accountId);
    assert.equal(result.input, null);
    assert.equal(result.budget, null);
    assert.equal(result.preferences, null);
    assert.equal(result.verified, false);
    assert.equal(JSON.stringify(context), before);
  }
  assert.equal(
    Provider.prepareRecovery(context, id, true, true, () => false),
    null,
  );
  assert.throws(
    () =>
      Provider.prepareRecovery(
        { ...context, id, verified: true },
        "OtherRun123",
        true,
        true,
        () => true,
      ),
    /pendiente/,
  );
});

test("ambiguous recovery cannot read runs using a different account", async () => {
  let runReads = 0;
  const client = createClient("demo-token", {
    transport: async () => {
      runReads += 1;
      return response({ data: run("SUCCEEDED") });
    },
  });
  await assert.rejects(
    client.collect(id, { expectedAccountId: "OtherAccount123" }),
    /cuenta original/,
  );
  assert.equal(runReads, 0);
});

test("oversized Apify response cancels the body without starting another run", async () => {
  for (const declared of [null, "1", "999999999"]) {
    let cancelled = false;
    let posts = 0;
    let oversized = true;
    let delivered = 0;
    const client = createClient("demo-token", {
      sleep: async () => {},
      transport: async (url, init) => {
        if (init.method === "POST") {
          posts += 1;
          return response({ data: run("RUNNING") }, 201);
        }
        if (url.endsWith("/datasets/" + datasetId)) {
          return response({ data: { id: datasetId, itemCount: 1 } });
        }
        if (url.includes("/items?")) {
          if (!oversized) {
            return response([{ placeId: "demo-place", reviewId: "demo" }]);
          }
          const stream = new ReadableStream({
            pull(controller) {
              delivered += 1;
              controller.enqueue(new Uint8Array(1024 * 1024));
            },
            cancel() {
              cancelled = true;
            },
          });
          return new Response(stream, {
            headers: declared === null ? {} : { "Content-Length": declared },
          });
        }
        if (url.includes("/actor-runs/")) {
          return response({ data: run("SUCCEEDED") });
        }
        return response({ data: meta });
      },
    });
    const started = await client.start(options);
    await assert.rejects(client.collect(started.id), /supera 8 MiB/);
    assert.equal(cancelled, true);
    assert.ok(delivered <= 10);
    assert.equal(client.hasUnresolvedRun(), true);
    await assert.rejects(client.start(options), /ejecución/);
    assert.equal(posts, 1);
    oversized = false;
    const file = await client.collect(started.id);
    assert.equal(file.rowCount, 1);
    assert.equal(posts, 1);
    assert.equal(client.hasUnresolvedRun(), false);
  }
});

test("Apify dataset byte limit includes all pages and unprojected fields", async () => {
  let pages = 0;
  let posts = 0;
  const client = createClient("demo-token", {
    sleep: async () => {},
    transport: async (url, init) => {
      if (init.method === "POST") posts += 1;
      if (url.endsWith("/datasets/" + datasetId)) {
        return response({ data: { id: datasetId, itemCount: 800 } });
      }
      if (url.includes("/items?")) {
        pages += 1;
        const rows = Array.from({ length: 200 }, (_, index) => ({
          placeId: "demo-place",
          reviewId: "demo-" + pages + "-" + index,
        }));
        rows[0].privateField = "x".repeat(7 * 1024 * 1024);
        return response(rows);
      }
      return response({ data: run("SUCCEEDED") });
    },
  });
  await assert.rejects(client.collect(id), /supera 24 MiB/);
  assert.equal(pages, 4);
  assert.equal(posts, 0);
  assert.equal(client.hasUnresolvedRun(), true);
});
