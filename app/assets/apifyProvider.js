(function exposeApifyProvider(root, factory) {
  const provider = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = provider;
  }
  root.ApifyProvider = provider;
})(globalThis, function createApifyProvider() {
  const ACTOR = "Xb8osYTtOjlsgI6k9";
  const BASE = "https://api.apify.com/v2/";
  const RESPONSE_LIMITS = Object.freeze({
    responseBytes: 8 * 1024 * 1024,
    datasetBytes: 24 * 1024 * 1024,
    jsonlBytes: 32 * 1024 * 1024,
  });
  class ResponseLimitError extends Error {}

  async function readBoundedJson(response, budget) {
    const remaining = budget?.remaining ?? RESPONSE_LIMITS.responseBytes;
    const limit = Math.min(remaining, RESPONSE_LIMITS.responseBytes);
    const message =
      remaining < RESPONSE_LIMITS.responseBytes
        ? "El dataset de Apify supera 24 MiB."
        : "Una respuesta de Apify supera 8 MiB.";
    const reader = response.body.getReader();
    try {
      const declared = response.headers.get("Content-Length");
      if (declared !== null && Number(declared) > limit) {
        throw new ResponseLimitError(message);
      }
      const decoder = new TextDecoder();
      let text = "";
      let bytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > limit) throw new ResponseLimitError(message);
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
      const parsed = JSON.parse(text);
      if (budget) budget.remaining -= bytes;
      return parsed;
    } catch (error) {
      // Do not consume the remaining body after a limit or parsing failure.
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }
  }

  function buildBoundedJsonl(rows, captureFinishedAt, captureAcquisition) {
    const encoder = new TextEncoder();
    const lines = [];
    let bytes = 0;
    for (const row of rows) {
      const line =
        JSON.stringify({
          ...row,
          captureFinishedAt,
          captureAcquisition,
          coverageUnverified: true,
        }) + "\n";
      bytes += encoder.encode(line).byteLength;
      if (bytes > RESPONSE_LIMITS.jsonlBytes) {
        throw new ResponseLimitError("El JSONL de Apify supera 32 MiB.");
      }
      lines.push(line);
    }
    return lines.join("");
  }
  const FIELDS = [
    "reviewId",
    "placeId",
    "cid",
    "title",
    "address",
    "url",
    "totalScore",
    "reviewsCount",
    "scrapedAt",
    "publishAt",
    "publishedAtDate",
    "stars",
    "text",
    "textTranslated",
    "responseFromOwnerText",
    "responseFromOwnerDate",
    "language",
    "reviewOrigin",
    "isEdited",
    "is_edited",
    "edited",
    "wasEdited",
    "isExcluded",
    "excluded",
    "exclude_from_kpis",
    "excludeFromKpis",
  ];
  const TERMINAL = new Set(["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"]);
  const HOSTS = new Set([
    "google.com",
    "www.google.com",
    "maps.google.com",
    "google.es",
    "www.google.es",
    "maps.google.es",
  ]);

  function targetInput(value) {
    const target = value.trim();
    if (/^(?:ChIJ|GhIJ)[A-Za-z0-9_-]{10,240}$/.test(target)) {
      return { placeIds: [target] };
    }
    let url;
    try {
      url = new URL(target);
    } catch {
      throw new Error("Introduce una URL de Google Maps o Place ID válido.");
    }
    const short =
      url.hostname === "maps.app.goo.gl" &&
      /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    const legacy =
      url.hostname === "goo.gl" &&
      /^\/maps\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    const full =
      HOSTS.has(url.hostname) &&
      ((url.pathname.startsWith("/maps/place/") && url.pathname.length > 12) ||
        (url.pathname === "/maps" &&
          /^\d+$/.test(url.searchParams.get("cid") || "")));
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !(short || legacy || full)
    ) {
      throw new Error(
        "Usa un enlace de Compartir, una ficha Google Maps o un Place ID.",
      );
    }
    return { startUrls: [{ url: url.href }] };
  }

  // Midnight on the requested civil date in Madrid, independent of host TZ.
  function madridDayStart(now, days) {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Madrid",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    function parts(date) {
      return Object.fromEntries(
        format
          .formatToParts(date)
          .map(({ type, value }) => [type, Number(value)]),
      );
    }
    const today = parts(now);
    const nominal = Date.UTC(today.year, today.month - 1, today.day - days + 1);
    const clock = parts(new Date(nominal));
    const local = Date.UTC(
      clock.year,
      clock.month - 1,
      clock.day,
      clock.hour,
      clock.minute,
      clock.second,
    );
    return new Date(nominal - (local - nominal)).toISOString();
  }

  function createInput({ target, days, maxReviews, budget }, now = new Date()) {
    if (
      !Number.isInteger(days) ||
      days < 1 ||
      days > 365 ||
      !Number.isInteger(maxReviews) ||
      maxReviews < 1 ||
      maxReviews > 5000 ||
      !Number.isFinite(budget) ||
      budget < 0.01 ||
      budget > 10
    ) {
      throw new Error("Revisa periodo, máximo de reseñas y presupuesto USD.");
    }
    return {
      ...targetInput(target),
      maxReviews,
      reviewsStartDate: madridDayStart(now, days),
      reviewsSort: "newest",
      language: "es",
      reviewsOrigin: "google",
      personalData: false,
    };
  }

  function verifyPricing(meta, budget, now = Date.now()) {
    const prices = Array.isArray(meta?.pricingInfos) ? meta.pricingInfos : [];
    const current = prices
      .filter((price) => Date.parse(price?.startedAt) <= now)
      .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0];
    const events = Object.values(
      current?.pricingPerEvent?.actorChargeEvents || {},
    );
    const validPrice = (price) =>
      typeof price === "number" && Number.isFinite(price) && price >= 0;
    if (
      current?.pricingModel !== "PAY_PER_EVENT" ||
      !events.length ||
      !events.every((event) => {
        if (validPrice(event?.eventPriceUsd)) return true;
        const tiers = Object.values(event?.eventTieredPricingUsd || {});
        return (
          tiers.length > 0 &&
          tiers.every((tier) => validPrice(tier?.tieredEventPriceUsd))
        );
      })
    ) {
      throw new Error("Modelo de precios Apify no verificable; no se inicia.");
    }
    const minimum = current.minimalMaxTotalChargeUsd;
    if (minimum != null && (!validPrice(minimum) || budget < minimum)) {
      throw new Error("Presupuesto inferior al mínimo de Apify.");
    }
  }

  function checkedId(id) {
    if (typeof id !== "string" || !/^[A-Za-z0-9]{8,64}$/.test(id)) {
      throw new Error(
        "Identificador no válido. Consulta Apify antes de repetir.",
      );
    }
    return id;
  }

  function renderProgress(progress, status, event, formatMessage) {
    if (event.phase === "download") {
      progress.max = event.total;
      progress.value = event.loaded;
      status.textContent = formatMessage
        ? formatMessage(event)
        : `Descargando reseñas: ${event.loaded} de ${event.total}.`;
    } else {
      progress.removeAttribute("value");
      status.textContent = formatMessage
        ? formatMessage(event)
        : {
            settling:
              "Extracción finalizada. Esperando a que Apify consolide los resultados…",
            counting: "Comprobando el número de reseñas disponibles…",
            validating: "Validando el lote descargado…",
          }[event.phase] || "Consultando Apify…";
    }
  }

  // A candidate after an ambiguous POST is not proof of the original run.
  // Keep its account constraint, but never attribute the original input or cost.
  function prepareRecovery(context, id, unresolved, attempted, confirm) {
    checkedId(id);
    if (unresolved && context?.verified && context.id !== id) {
      throw new Error("Recupera primero la ejecución pendiente.");
    }
    if (context?.verified && context.id === id) {
      return context;
    }
    const ambiguous = Boolean(unresolved && attempted && context);
    if (ambiguous && !confirm()) return null;
    return {
      id,
      input: null,
      budget: null,
      preferences: null,
      accountId: ambiguous ? context.accountId : null,
      verified: false,
      ambiguous,
    };
  }

  function checkedRun(data, id) {
    if (!data || data.actId !== ACTOR || data.id !== id) {
      throw new Error("No se ha verificado la identidad de la ejecución.");
    }
    return data;
  }

  function projectRow(row) {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error("Fila no válida.");
    }
    const result = {};
    for (const key of FIELDS) {
      if (!Object.hasOwn(row, key)) continue;
      const value = row[key];
      if (
        value !== null &&
        typeof value !== "string" &&
        typeof value !== "boolean" &&
        !(typeof value === "number" && Number.isFinite(value))
      ) {
        throw new Error("Campo de reseña no válido.");
      }
      result[key] = value;
    }
    return result;
  }

  function createClient(
    token,
    {
      transport = globalThis.fetch,
      sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    } = {},
  ) {
    if (typeof token !== "string" || !token.trim()) {
      throw new Error("Introduce tu token personal de Apify.");
    }
    let attempted = false;
    let activeId = null;
    let starting = false;
    let tracking = false;
    let unresolvedRun = false;
    let startedRun = null;
    let pendingId = null;
    let accountId = null;

    async function request(path, method = "GET", body, budget = null) {
      const headers = {
        Authorization: "Bearer " + token.trim(),
        Accept: "application/json",
      };
      if (body !== undefined) {
        headers["Content-Type"] = "application/json";
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 35000);
      try {
        const response = await transport(BASE + path, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          credentials: "omit",
          redirect: "error",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return await readBoundedJson(response, budget);
      } catch (error) {
        if (
          error instanceof ResponseLimitError ||
          /^HTTP \d{3}$/.test(error.message)
        ) {
          throw error;
        }
        throw new Error(
          "Error de red o respuesta Apify. Consulta la consola antes de repetir.",
        );
      } finally {
        controller.abort();
        clearTimeout(timeout);
      }
    }

    async function getAccountId() {
      if (accountId === null) {
        const { data } = await request("users/me");
        accountId = checkedId(data?.id);
      }
      return accountId;
    }

    async function ownedRun(data, id) {
      const run = checkedRun(data, id);
      if (run.userId !== (await getAccountId())) {
        throw new Error("La ejecución no pertenece a la cuenta del token.");
      }
      return run;
    }

    async function getRun(id) {
      await getAccountId();
      return ownedRun((await request("actor-runs/" + checkedId(id))).data, id);
    }

    async function abort(id) {
      if (startedRun?.id !== id) {
        throw new Error("Cancela ejecuciones recuperadas desde Apify.");
      }
      const run = await getRun(id);
      if (TERMINAL.has(run.status)) return run;
      return ownedRun(
        (await request("actor-runs/" + id + "/abort", "POST")).data,
        id,
      );
    }

    async function verifyBudget(run, budget) {
      if (
        run.options?.maxTotalChargeUsd !== budget ||
        run.pricingInfo?.pricingModel !== "PAY_PER_EVENT" ||
        (Number.isFinite(run.usageTotalUsd) && run.usageTotalUsd > budget)
      ) {
        if (!TERMINAL.has(run.status) && startedRun?.id === run.id) {
          await abort(run.id);
        }
        throw new Error("Tope no confirmado. Revisa estado y coste en Apify.");
      }
    }

    async function start(options, onRun = () => {}, onAttempt = () => {}) {
      if (attempted || starting || tracking || unresolvedRun) {
        throw new Error(
          "Ya se ha intentado iniciar una ejecución. Recupera su Run ID.",
        );
      }
      if (options.consent !== true) {
        throw new Error("Confirma el gasto antes de iniciar.");
      }
      const input = createInput(options);
      starting = true;
      try {
        await getAccountId();
        const meta = (await request("actors/" + ACTOR)).data;
        if (meta?.id !== ACTOR) {
          throw new Error("Actor no verificado.");
        }
        verifyPricing(meta, options.budget);
        const query = new URLSearchParams({
          maxTotalChargeUsd: String(options.budget),
          timeout: "600",
          restartOnError: "false",
          forcePermissionLevel: "LIMITED_PERMISSIONS",
        });
        attempted = true;
        unresolvedRun = true;
        onAttempt({ input, budget: options.budget, accountId });
        const data = (
          await request("actors/" + ACTOR + "/runs?" + query, "POST", input)
        ).data;
        const id = checkedId(data?.id);
        await ownedRun(data, id);
        activeId = id;
        pendingId = id;
        startedRun = { id, input, budget: options.budget };
        onRun(id);
        await verifyBudget(data, options.budget);
        return { id, input, budget: options.budget };
      } finally {
        starting = false;
      }
    }

    async function datasetCount(id, max) {
      const { data } = await request("datasets/" + checkedId(id));
      if (
        data?.id !== id ||
        !Number.isInteger(data.itemCount) ||
        data.itemCount < 1 ||
        data.itemCount > max
      ) {
        throw new Error("Dataset vacío, no verificable o superior al máximo.");
      }
      return data.itemCount;
    }

    async function collect(
      id,
      {
        input = null,
        budget = null,
        expectedAccountId = null,
        onStatus = () => {},
        onProgress = () => {},
      } = {},
    ) {
      if (tracking || starting) {
        throw new Error("Ya hay una operación en curso.");
      }
      checkedId(id);
      if (unresolvedRun && pendingId && pendingId !== id) {
        throw new Error("Recupera primero la ejecución pendiente.");
      }
      tracking = true;
      unresolvedRun = true;
      pendingId = id;
      if (startedRun?.id === id) {
        input = startedRun.input;
        budget = startedRun.budget;
      }
      try {
        if (expectedAccountId && (await getAccountId()) !== expectedAccountId) {
          throw new Error("Usa la cuenta original de la ejecución pendiente.");
        }
        let run;
        const deadline = Date.now() + 660000;
        for (let index = 0; index < 150 && Date.now() < deadline; index += 1) {
          run = await getRun(id);
          activeId = id;
          if (budget !== null) await verifyBudget(run, budget);
          onStatus(run.status, TERMINAL.has(run.status));
          if (TERMINAL.has(run.status)) {
            unresolvedRun = false;
            pendingId = null;
            break;
          }
          await sleep(Math.min(4000 + index * 1000, 15000));
        }
        if (run?.status !== "SUCCEEDED") {
          throw new Error(
            "Ejecución no exitosa o seguimiento agotado. Conserva el Run ID.",
          );
        }
        activeId = null;
        onProgress({ phase: "settling" });
        await sleep(10000);
        run = await getRun(id);
        if (run.status !== "SUCCEEDED") {
          throw new Error("Ejecución no exitosa.");
        }
        if (budget !== null) await verifyBudget(run, budget);
        const max = input?.maxReviews ?? 5000;
        const datasetId = checkedId(run.defaultDatasetId);
        onProgress({ phase: "counting" });
        const expected = await datasetCount(datasetId, max);
        const rows = [];
        const responseBudget = { remaining: RESPONSE_LIMITS.datasetBytes };
        onProgress({ phase: "download", loaded: 0, total: expected });
        for (let offset = 0; offset < expected; offset += 200) {
          const limit = Math.min(200, expected - offset);
          const query = new URLSearchParams({
            format: "json",
            fields: FIELDS.join(","),
            offset: String(offset),
            limit: String(limit),
          });
          const page = await request(
            "datasets/" + datasetId + "/items?" + query,
            "GET",
            undefined,
            responseBudget,
          );
          if (!Array.isArray(page) || page.length !== limit) {
            throw new Error(
              "Página incompleta; no se importan datos parciales.",
            );
          }
          for (const row of page) {
            rows.push(projectRow(row));
          }
          onProgress({
            phase: "download",
            loaded: rows.length,
            total: expected,
          });
        }
        onProgress({ phase: "validating" });
        if ((await datasetCount(datasetId, max)) !== expected) {
          throw new Error("El dataset cambió durante la descarga.");
        }
        const places = new Set(rows.map((row) => row.placeId));
        if (
          places.size !== 1 ||
          typeof rows[0].placeId !== "string" ||
          !rows[0].placeId ||
          (input?.placeIds && input.placeIds[0] !== rows[0].placeId)
        ) {
          throw new Error("Identidad de tienda no válida.");
        }
        const ids = new Set();
        let duplicates = 0;
        let invalidDates = 0;
        let outsideWindow = 0;
        for (const row of rows) {
          if (typeof row.reviewId === "string" && row.reviewId.trim()) {
            if (ids.has(row.reviewId)) duplicates += 1;
            ids.add(row.reviewId);
          }
          const date = Date.parse(row.publishedAtDate);
          if (!Number.isFinite(date)) {
            invalidDates += 1;
          } else if (input && date < Date.parse(input.reviewsStartDate)) {
            outsideWindow += 1;
          }
        }
        const finishedAt = Date.parse(run.finishedAt);
        if (!Number.isFinite(finishedAt)) {
          throw new Error("Fecha de finalización Apify no verificable.");
        }
        const captureFinishedAt = new Date(finishedAt).toISOString();
        const cost =
          typeof run.usageTotalUsd === "number" &&
          Number.isFinite(run.usageTotalUsd) &&
          run.usageTotalUsd >= 0
            ? run.usageTotalUsd
            : null;
        const captureAcquisition = {
          origin: "apify",
          requestedStartAt: input?.reviewsStartDate ?? null,
          maxReviews: input?.maxReviews ?? null,
          budgetUsd: budget,
          costUsd: cost,
          limitReached: input === null ? null : rows.length >= max,
          duplicates,
          invalidDates,
          outsideWindow,
        };
        return {
          name:
            "resenas_apify_" +
            captureFinishedAt.replace(/[:.]/g, "-") +
            ".jsonl",
          text: buildBoundedJsonl(rows, captureFinishedAt, captureAcquisition),
          lastModified: finishedAt,
          rowCount: rows.length,
          duplicates,
          invalidDates,
          outsideWindow,
          limitReached: input !== null && rows.length >= max,
          requestedWindowKnown: input !== null,
          cost,
        };
      } catch (error) {
        if (error instanceof ResponseLimitError) {
          unresolvedRun = true;
          pendingId = id;
        }
        throw error;
      } finally {
        tracking = false;
        activeId = null;
      }
    }

    return Object.freeze({
      start,
      collect,
      hasUnresolvedRun: () => unresolvedRun,
      canCancel: () => Boolean(activeId && startedRun?.id === activeId),
      cancel: () =>
        activeId
          ? abort(activeId)
          : Promise.reject(new Error("No hay ejecución activa.")),
    });
  }

  return Object.freeze({
    RESPONSE_LIMITS,
    targetInput,
    createInput,
    createClient,
    prepareRecovery,
    renderProgress,
  });
});
