const assert = require("node:assert/strict");
const test = require("node:test");
const StoreGenerator = require("../app/assets/storeGenerator.js");

function documentFromDashboard(html) {
  const scripts = new Map();
  for (const match of html.matchAll(
    /<script id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    scripts.set(match[1], {
      tagName: "SCRIPT",
      textContent: match[2],
      hasAttribute: () => false,
    });
  }
  return { getElementById: (id) => scripts.get(id) };
}

function policy(html) {
  return html.match(
    /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/,
  )[1];
}

test("experimental CSP hashes cover all executable scripts, reproducibly", async () => {
  const { buildHashedCandidate, scriptHashes, verifyHashedScripts } =
    await import("../scripts/build_csp_candidate.mjs");
  const { build } = await import("../scripts/build_store_generator.mjs");
  const original = build();
  const candidate = buildHashedCandidate();
  const again = buildHashedCandidate();
  assert.equal(candidate.generator, again.generator);
  assert.equal(candidate.fingerprint, again.fingerprint);
  assert.notEqual(candidate.generator, original);
  assert.match(policy(original), /script-src 'unsafe-inline'/);
  for (const html of [candidate.generator, candidate.dashboard]) {
    assert.equal(verifyHashedScripts(html), true);
    assert.doesNotMatch(policy(html), /script-src 'unsafe-inline'/);
    assert.match(policy(html), /script-src-attr 'none'/);
    assert.match(policy(html), /connect-src https:\/\/api\.apify\.com;/);
    assert.match(policy(html), /style-src 'unsafe-inline'/);
    assert.match(policy(html), /default-src 'none'/);
    assert.ok(html.includes(candidate.fingerprint));
    assert.equal(
      verifyHashedScripts(html.replace("</body>", "<script>0</script></body>")),
      false,
    );
    assert.equal(
      verifyHashedScripts(html.replace("script-src ", "script-src * ")),
      false,
    );
  }
  assert.equal(scriptHashes(candidate.generator).length, 4);
  assert.equal(scriptHashes(candidate.dashboard).length, 12);
});

test("hashed dashboard saves repeatedly without trusting JSON data as scripts", async () => {
  const { buildHashedCandidate, scriptHashes, verifyHashedScripts } =
    await import("../scripts/build_csp_candidate.mjs");
  const candidate = buildHashedCandidate();
  const store = { id: "synthetic-updated" };
  const payload = {
    store,
    config: StoreGenerator.createDefaultConfig(store),
    reviews: [
      {
        reviewId: "synthetic",
        stars: 5,
        text: "</script><script>globalThis.synthetic = true</script>",
      },
    ],
  };
  const html = StoreGenerator.buildDashboardHtml(
    payload,
    candidate.runtimeSources,
  );
  assert.equal(verifyHashedScripts(html), true);
  assert.equal(policy(html), policy(candidate.dashboard));
  assert.deepEqual(scriptHashes(html), scriptHashes(candidate.dashboard));
  const doc = documentFromDashboard(html);
  const restoredPayload = JSON.parse(
    doc.getElementById("dashboard-data").textContent,
  );
  assert.equal(restoredPayload.reviews[0].text, payload.reviews[0].text);
  restoredPayload.reviews[0].text = "Synthetic second observation";
  const saved = StoreGenerator.buildDashboardHtml(
    restoredPayload,
    StoreGenerator.runtimeSourcesFromDocument(doc),
  );
  assert.equal(verifyHashedScripts(saved), true);
  assert.equal(policy(saved), policy(html));
  assert.deepEqual(scriptHashes(saved), scriptHashes(html));
  const changed = saved.replace(
    "DashboardApp.start(JSON.parse",
    "DashboardApp.start( JSON.parse",
  );
  assert.notEqual(changed, saved);
  assert.equal(verifyHashedScripts(changed), false);
});
