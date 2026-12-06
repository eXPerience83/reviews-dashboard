const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { pathToFileURL } = require("node:url");

const checkerUrl = pathToFileURL(
  path.resolve(__dirname, "../scripts/check_chrome_only_contract.mjs"),
).href;
const buildScriptUrl = pathToFileURL(
  path.resolve(__dirname, "../scripts/build_store_generator.mjs"),
).href;

test("checker rejects external scripts, browser persistence, and folder APIs", async () => {
  const { inspectText } = await import(checkerUrl);
  assert.equal(inspectText("safe", "new Blob([])").length, 0);
  assert.match(
    inspectText("bad", '<script src="https://example.test/x.js"></script>')[0],
    /script externo/,
  );
  assert.match(
    inspectText("bad", "localStorage.setItem('x', 'y')")[0],
    /almacenamiento/,
  );
  assert.match(
    inspectText("bad", "showDirectoryPicker()")[0],
    /File System Access/,
  );
  assert.match(inspectText("bad", "fetch('/api')")[0], /dependencia de red/);
  assert.match(
    inspectText("bad", '<button onclick="doSomething()">x</button>')[0],
    /manejador inline/,
  );
});

test("checker rejects mandatory remote subresources and CSS dependencies", async () => {
  const { inspectText } = await import(checkerUrl);
  for (const source of [
    '<img src="https://example.test/private.png">',
    '<iframe src="//example.test/frame.html"></iframe>',
    '<source srcset="https://example.test/a.webp 1x">',
    '<video poster="https://example.test/poster.png"></video>',
    '<object data="https://example.test/object.svg"></object>',
  ]) {
    assert.match(inspectText("bad", source).join("\n"), /subrecurso remoto/);
  }
  for (const source of [
    '<link rel="icon" href="https://example.test/favicon.png">',
    '<link rel="manifest" href="//example.test/app.webmanifest">',
    '<base href="https://example.test/assets/">',
  ]) {
    assert.match(inspectText("bad", source).join("\n"), /href remoto/);
  }
  for (const source of [
    '<svg><image href="https://example.test/logo.svg"></image></svg>',
    '<svg><use xlink:href="//example.test/icons.svg#star"></use></svg>',
  ]) {
    assert.match(inspectText("bad", source).join("\n"), /SVG remoto/);
  }
  assert.match(
    inspectText(
      "bad",
      '<style>@import url("https://example.test/theme.css");</style>',
    ).join("\n"),
    /CSS remoto/,
  );
  assert.match(
    inspectText(
      "bad",
      "<style>.hero{background-image:url(//example.test/hero.webp)}</style>",
    ).join("\n"),
    /recurso CSS remoto/,
  );
});

test("checker keeps embedded data/blob resources compatible", async () => {
  const { inspectText } = await import(checkerUrl);
  assert.deepEqual(
    inspectText(
      "safe",
      '<img src="data:image/png;base64,AAAA"><img src="blob:local-preview">',
    ),
    [],
  );
  assert.deepEqual(
    inspectText(
      "safe",
      '<style>.icon{background-image:url("data:image/svg+xml;base64,AAAA")}</style>',
    ),
    [],
  );
  assert.deepEqual(
    inspectText(
      "safe",
      '<link rel="icon" href="data:image/svg+xml;base64,AAAA"><svg><use href="#star"></use></svg>',
    ),
    [],
  );
});

test("generator assembler requires every build marker exactly once", async () => {
  const { replaceExactlyOnce } = await import(buildScriptUrl);
  assert.equal(
    replaceExactlyOnce("before __MARKER__ after", "__MARKER__", "value"),
    "before value after",
  );
  assert.throws(
    () => replaceExactlyOnce("no marker here", "__MARKER__", "value"),
    /exactamente una vez; encontrado 0/,
  );
  assert.throws(
    () =>
      replaceExactlyOnce("__MARKER__ and __MARKER__", "__MARKER__", "value"),
    /exactamente una vez; encontrado 2/,
  );
});

test("assembled generator and fictional dashboard satisfy the contract", async () => {
  const { runContractCheck } = await import(checkerUrl);
  assert.deepEqual(runContractCheck(), []);
});

test("Apify exception matches the exact assembled provider and restricted CSP", async () => {
  const { inspectApifyHtml } = await import(checkerUrl);
  const { scriptHashes } = await import(buildScriptUrl);
  const provider = "const transport = globalThis.fetch, other = 1;\n";
  const block = `<script id="runtime-apify-provider">${provider.trim()}</script>`;
  const hashes = scriptHashes(block).join(" ");
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hashes}; script-src-attr 'none'; style-src 'unsafe-inline'; img-src data: blob:; connect-src https://api.apify.com; base-uri 'none'; form-action 'none'; object-src 'none'">`;
  const html = policy + block;
  assert.deepEqual(inspectApifyHtml("safe", html, provider, true), []);
  for (const invalid of [
    html + block,
    html.replace("other = 1", "other = 2"),
    html.replace("connect-src https://api.apify.com;", "connect-src *;"),
    html.replace(`script-src ${hashes};`, "script-src 'unsafe-inline';"),
    html.replace("script-src-attr 'none'; ", ""),
    html + '<script>fetch("https://example.test")</script>',
    html + policy,
  ]) {
    assert.notEqual(inspectApifyHtml("bad", invalid, provider, true).length, 0);
  }
});
