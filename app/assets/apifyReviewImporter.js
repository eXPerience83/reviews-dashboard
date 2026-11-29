(function exposeApifyReviewImporter(root, factory) {
  const importer = factory(() => root.ConfigCodec);
  if (typeof module === "object" && module.exports) {
    module.exports = factory(() => require("./configCodec.js"));
  }
  if (root) {
    root.ApifyReviewImporter = importer;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createApifyReviewImporter(getCodec) {
    const REVIEW_STRING_FIELDS = [
      "text",
      "textTranslated",
      "publishAt",
      "publishedAtDate",
      "responseFromOwnerText",
      "responseFromOwnerDate",
      "language",
    ];

    function textOrEmpty(value) {
      return typeof value === "string" ? value.trim() : "";
    }

    function trueFlag(value) {
      if (value === true || value === 1) {
        return true;
      }
      if (typeof value !== "string") {
        return false;
      }
      return ["1", "true", "yes", "si", "sí"].includes(
        value.trim().toLocaleLowerCase("es"),
      );
    }

    function isPublishAtEdited(value) {
      const normalized = textOrEmpty(value)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/gu, " ");
      const marker = normalized.match(
        /^(?:editad[oa]|fecha de edicion|data de edicao|(?:last )?edited|modifiee?|date de modification|(?:zuletzt )?bearbeitet|modificat[oa]|ultima modifica)(?=$|[ :·–—-])/u,
      );
      if (!marker) {
        return false;
      }
      const suffix = normalized
        .slice(marker[0].length)
        .replace(/^[ :·–—-]+/u, "");
      if (!suffix) {
        return true;
      }
      // Only affirmative labels with a plausible temporal suffix.
      if (
        /^(?:today|yesterday|hoy|ayer|hoje|ontem|aujourd'hui|hier|heute|gestern|oggi|ieri)$/u.test(
          suffix,
        )
      ) {
        return true;
      }
      if (
        /^(?:(?:on|le|am|el|em|il)\s+)?\d{1,4}[-/.]\d{1,2}(?:[-/.]\d{1,4})?$/u.test(
          suffix,
        )
      ) {
        return true;
      }
      const quantity = suffix.match(
        /^(?:(?:hace|ha|il y a|vor)\s+)?(?:\d+|a|an|one|un|una|um|uma|une|ein|eine|einer|einem)\s+(\p{L}+)(?:\s+(?:ago|atras|fa))?$/u,
      );
      if (!quantity) {
        return false;
      }
      return [
        /^(?:segundos?|minutos?|horas?|dias?|semanas?|mes(?:es)?|anos?)$/u,
        /^(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?)$/u,
        /^(?:secondes?|minutes?|heures?|jours?|semaines?|mois|ans?)$/u,
        /^(?:sekunden?|minuten?|stunden?|tage?n?|wochen?|monate?n?|jahre?n?)$/u,
        /^(?:secondi?|minuti?|ore?|giorni?|settiman[ae]|mes[ei]|ann[oi])$/u,
      ].some((unitPattern) => unitPattern.test(quantity[1]));
    }

    function normalizedId(value) {
      return textOrEmpty(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
    }

    function isoDate(value) {
      if (value === undefined || value === null || value === "") {
        return null;
      }
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date.toISOString();
    }

    function sourceError(sourceName, detail) {
      const error = new Error(`${sourceName}: ${detail}`);
      error.diagnosticContext = { kind: "import", path: sourceName, detail };
      return error;
    }

    function assertRows(count, remaining) {
      getCodec().assertImportLimit(
        "reviewRows",
        count + getCodec().IMPORT_LIMITS.reviewRows - remaining,
      );
    }

    function parseJson(text, sourceName, remaining) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (error) {
        throw sourceError(sourceName, `JSON no válido (${error.message})`);
      }

      if (Array.isArray(parsed)) {
        assertRows(parsed.length, remaining);
        return parsed.map((row, index) => ({
          documentStore: null,
          location: `elemento ${index + 1}`,
          row,
        }));
      }
      if (!parsed || typeof parsed !== "object") {
        throw sourceError(sourceName, "se esperaba un objeto o una lista JSON");
      }
      if (parsed.backup_type === "google_reviews_dashboard_backup") {
        throw sourceError(
          sourceName,
          "restaura esta copia desde el generador, no como una captura",
        );
      }
      if (Array.isArray(parsed.reviews)) {
        assertRows(parsed.reviews.length, remaining);
        return parsed.reviews.map((row, index) => ({
          documentStore: parsed.store ?? null,
          location: `reseña ${index + 1}`,
          row,
        }));
      }
      assertRows(1, remaining);
      return [{ documentStore: null, location: "objeto 1", row: parsed }];
    }

    function parseJsonl(text, sourceName, remaining) {
      const entries = [];
      let offset = 0;
      let index = 0;
      while (offset < text.length) {
        const end = text.indexOf("\n", offset);
        const line = text.slice(offset, end === -1 ? text.length : end).trim();
        offset = end === -1 ? text.length : end + 1;
        index += 1;
        if (!line) {
          continue;
        }
        assertRows(entries.length + 1, remaining);
        let row;
        try {
          row = JSON.parse(line);
        } catch (error) {
          throw sourceError(
            sourceName,
            `JSONL no válido en la línea ${index} (${error.message})`,
          );
        }
        entries.push({
          documentStore: null,
          location: `línea ${index}`,
          row,
        });
      }
      return entries;
    }

    function parseReviewText(text, options = {}) {
      const sourceName = options.sourceName || "archivo de reseñas";
      getCodec().importTextBytes(text, "reviewFileBytes");
      const remaining = Math.min(
        options.remaining ?? getCodec().IMPORT_LIMITS.reviewRows,
        getCodec().IMPORT_LIMITS.reviewRows,
      );
      if (typeof text !== "string" || text.trim() === "") {
        throw sourceError(sourceName, "el archivo está vacío");
      }
      const format = options.format || "jsonl";
      if (format !== "json" && format !== "jsonl") {
        throw sourceError(sourceName, `formato no compatible (${format})`);
      }
      const entries =
        format === "json"
          ? parseJson(text, sourceName, remaining)
          : parseJsonl(text, sourceName, remaining);
      if (entries.length === 0) {
        throw sourceError(sourceName, "el archivo no contiene reseñas");
      }
      return entries;
    }

    function valueFrom(entry, key) {
      const row = entry.row;
      return row[key] ?? row.store?.[key] ?? entry.documentStore?.[key];
    }

    function requireReviewObject(entry, sourceName) {
      if (
        !entry.row ||
        typeof entry.row !== "object" ||
        Array.isArray(entry.row)
      ) {
        throw sourceError(sourceName, `${entry.location} debe ser un objeto`);
      }
    }

    function detectStore(entry, sourceName) {
      for (const key of ["placeId", "cid"]) {
        const values = new Set(
          [entry.row[key], entry.row.store?.[key], entry.documentStore?.[key]]
            .map(textOrEmpty)
            .filter(Boolean),
        );
        if (values.size > 1) {
          throw sourceError(sourceName, "identidad de tienda contradictoria");
        }
      }
      const placeId = textOrEmpty(valueFrom(entry, "placeId"));
      const cid = textOrEmpty(valueFrom(entry, "cid"));
      const explicitId = textOrEmpty(
        entry.row.storeId || entry.row.store?.id || entry.documentStore?.id,
      );
      const title = textOrEmpty(valueFrom(entry, "title"));
      const address = textOrEmpty(valueFrom(entry, "address"));

      let storeId;
      let identityKey;
      if (placeId) {
        identityKey = `placeId:${placeId}`;
        storeId =
          explicitId ||
          `${normalizedId(title) || "store"}-${hashText(placeId).slice(0, 8)}`;
      } else if (cid) {
        identityKey = `cid:${cid}`;
        storeId =
          explicitId ||
          `${normalizedId(title) || "store"}-${hashText(cid).slice(0, 8)}`;
      } else if (explicitId && normalizedId(explicitId)) {
        storeId = normalizedId(explicitId);
        identityKey = `id:${storeId}`;
      } else {
        const titleAddressId = normalizedId(`${title}-${address}`);
        if (!title || !address || !titleAddressId) {
          throw sourceError(
            sourceName,
            `${entry.location} no contiene placeId, cid, store.id ni title + address para identificar la tienda`,
          );
        }
        storeId = titleAddressId;
        identityKey = `titleAddress:${titleAddressId}`;
      }

      const store = { id: storeId };
      for (const [key, value] of [
        ["placeId", placeId],
        ["cid", cid],
        ["title", title],
        ["address", address],
        ["url", textOrEmpty(valueFrom(entry, "url"))],
      ]) {
        if (value) {
          store[key] = value;
        }
      }
      const totalScore = valueFrom(entry, "totalScore");
      if (typeof totalScore === "number" && Number.isFinite(totalScore)) {
        store.totalScore = totalScore;
      }
      const reviewsCount = valueFrom(entry, "reviewsCount");
      if (typeof reviewsCount === "number" && Number.isFinite(reviewsCount)) {
        store.reviewsCount = reviewsCount;
      }
      return { identityKey, store };
    }

    function hashText(value) {
      let first = 2166136261;
      let second = 2246822519;
      for (let index = 0; index < value.length; index += 1) {
        const code = value.charCodeAt(index);
        first = Math.imul(first ^ code, 16777619);
        second = Math.imul(second ^ code, 3266489917);
      }
      return `${(first >>> 0).toString(16).padStart(8, "0")}${(second >>> 0)
        .toString(16)
        .padStart(8, "0")}`;
    }

    function normalizeReview(entry, storeIdentity, _sourceName) {
      const rawStars = valueFrom(entry, "stars");
      const validStars =
        Number.isInteger(rawStars) && rawStars >= 1 && rawStars <= 5;

      const review = {};
      if (validStars) {
        review.stars = rawStars;
      } else {
        review.excluded_from_kpis = true;
        review.exclusion_reason = "estrellas inválidas";
      }
      for (const key of REVIEW_STRING_FIELDS) {
        const value = textOrEmpty(valueFrom(entry, key));
        if (value) {
          review[key] = value;
        }
      }
      const sourceReviewId = textOrEmpty(valueFrom(entry, "reviewId"));
      if (sourceReviewId) {
        review.reviewId = sourceReviewId;
        if (valueFrom(entry, "reviewIdSource") === "local_hash") {
          review.reviewIdSource = "local_hash";
        }
      } else {
        const fingerprint = JSON.stringify({
          language: review.language || "",
          publishAt: review.publishedAtDate || review.publishAt || "",
          stars: rawStars,
          storeIdentity,
          text: review.text || review.textTranslated || "",
        });
        review.reviewId = `local-${hashText(fingerprint)}`;
        review.reviewIdSource = "local_hash";
      }
      const isEdited =
        ["isEdited", "is_edited", "edited", "wasEdited"].some((key) =>
          trueFlag(valueFrom(entry, key)),
        ) || isPublishAtEdited(review.publishAt);
      const isExcluded = [
        "isExcluded",
        "excluded",
        "exclude_from_kpis",
        "excluded_from_kpis",
        "excludeFromKpis",
      ].some((key) => trueFlag(valueFrom(entry, key)));
      if (isEdited || isExcluded) {
        review.is_edited = isEdited;
        review.excluded_from_kpis = true;
        review.exclusion_reason = isEdited
          ? "editada"
          : textOrEmpty(valueFrom(entry, "exclusion_reason")) || "excluida";
      }
      const auditStatus = textOrEmpty(valueFrom(entry, "audit_status"));
      if (auditStatus) {
        review.audit_status = auditStatus;
        review.excluded_from_kpis = true;
        review.exclusion_reason ||= "a revisar";
      }
      return review;
    }

    function mergeStore(current, incoming) {
      const merged = { ...current };
      for (const [key, value] of Object.entries(incoming)) {
        if (
          ["placeId", "cid"].includes(key) &&
          merged[key] &&
          value &&
          merged[key] !== value
        ) {
          throw new Error(
            "Identificadores de tienda incompatibles en la captura",
          );
        }
        if (merged[key] === undefined || merged[key] === "") {
          merged[key] = value;
        }
      }
      return merged;
    }

    function dedupeReviews(reviews) {
      const seen = new Set();
      return reviews.filter((review) => {
        if (seen.has(review.reviewId)) {
          return false;
        }
        seen.add(review.reviewId);
        return true;
      });
    }

    function normalizeCaptureAcquisition(value, sourceName) {
      if (!value || typeof value !== "object" || value.origin !== "apify") {
        throw sourceError(sourceName, "metadatos de adquisición no válidos");
      }
      const result = { origin: "apify" };
      for (const key of [
        "maxReviews",
        "duplicates",
        "invalidDates",
        "outsideWindow",
      ]) {
        const number = value[key];
        result[key] = Number.isInteger(number) && number >= 0 ? number : null;
      }
      for (const key of ["budgetUsd", "costUsd"]) {
        const number = value[key];
        result[key] = Number.isFinite(number) && number >= 0 ? number : null;
      }
      result.requestedStartAt = isoDate(value.requestedStartAt);
      result.limitReached =
        typeof value.limitReached === "boolean" ? value.limitReached : null;
      return result;
    }

    function importReviewFile(
      file,
      remaining = getCodec().IMPORT_LIMITS.reviewRows,
    ) {
      const sourceName = textOrEmpty(file?.name) || "archivo de reseñas";
      const sourceFileId = textOrEmpty(file?.id) || sourceName;
      const format = sourceName.toLowerCase().endsWith(".json")
        ? "json"
        : "jsonl";
      const entries = parseReviewText(file?.text, {
        format,
        sourceName,
        remaining,
      });
      const sourceFileLastModified = isoDate(file?.lastModified);
      const groups = new Map();

      for (const entry of entries) {
        requireReviewObject(entry, sourceName);
        const detected = detectStore(entry, sourceName);
        const review = normalizeReview(entry, detected.identityKey, sourceName);
        const scrapedAt = isoDate(valueFrom(entry, "scrapedAt"));
        const current = groups.get(detected.identityKey) || {
          reviews: [],
          coverageUnverified: false,
          captureFinishedAtValues: [],
          acquisitionValues: [],
          scrapedAtValues: [],
          store: detected.store,
        };
        current.store = mergeStore(current.store, detected.store);
        current.reviews.push(review);
        current.coverageUnverified ||= trueFlag(
          valueFrom(entry, "coverageUnverified"),
        );
        const explicitFinishedAt = valueFrom(entry, "captureFinishedAt");
        if (explicitFinishedAt !== undefined && explicitFinishedAt !== null) {
          const finishedAt = isoDate(explicitFinishedAt);
          if (!finishedAt) {
            throw sourceError(sourceName, "fecha de captura no válida");
          }
          current.captureFinishedAtValues.push(finishedAt);
        }
        const acquisition = valueFrom(entry, "captureAcquisition");
        if (acquisition != null) {
          current.acquisitionValues.push(
            JSON.stringify(
              normalizeCaptureAcquisition(acquisition, sourceName),
            ),
          );
          current.coverageUnverified = true;
        }
        if (scrapedAt) {
          current.scrapedAtValues.push(scrapedAt);
        }
        groups.set(detected.identityKey, current);
      }

      return Array.from(groups, ([storeId, group]) => {
        const sortedScrapedAt = [...group.scrapedAtValues].sort();
        const reviews = dedupeReviews(group.reviews);
        const signatures = new Map();
        let conflictingDuplicates = 0;
        for (const review of group.reviews) {
          const signature = JSON.stringify(review);
          if (signatures.has(review.reviewId)) {
            if (
              review.reviewIdSource === "local_hash" ||
              signatures.get(review.reviewId) !== signature
            ) {
              conflictingDuplicates += 1;
            }
          } else {
            signatures.set(review.reviewId, signature);
          }
        }
        const captureStartedAt = sortedScrapedAt[0] || null;
        const explicitDates = new Set(group.captureFinishedAtValues);
        if (
          explicitDates.size > 1 ||
          (explicitDates.size === 1 &&
            group.captureFinishedAtValues.length !== group.reviews.length)
        ) {
          throw sourceError(sourceName, "fechas de captura incompatibles");
        }
        const captureFinishedAt =
          group.captureFinishedAtValues[0] || sortedScrapedAt.at(-1) || null;
        const acquisitionValues = new Set(group.acquisitionValues);
        if (
          acquisitionValues.size > 1 ||
          (acquisitionValues.size === 1 &&
            group.acquisitionValues.length !== group.reviews.length)
        ) {
          throw sourceError(
            sourceName,
            "metadatos de adquisición incompatibles",
          );
        }
        return {
          capture_id: `${sourceFileId}::${storeId}`,
          capture_started_at: captureStartedAt,
          capture_finished_at: captureFinishedAt,
          input_row_count: group.reviews.length,
          parse_complete: true,
          ...(conflictingDuplicates
            ? { conflicting_duplicate_count: conflictingDuplicates }
            : {}),
          ...(group.coverageUnverified ? { coverage_unverified: true } : {}),
          ...(group.acquisitionValues.length
            ? { acquisition: JSON.parse(group.acquisitionValues[0]) }
            : {}),
          reviews,
          row_count: reviews.length,
          sort_timestamp: captureFinishedAt || sourceFileLastModified,
          source_file_id: sourceFileId,
          source_file_last_modified: sourceFileLastModified,
          source_file_name: sourceName,
          store: group.store,
          store_id: storeId,
        };
      });
    }

    function importReviewFiles(files) {
      if (!Array.isArray(files) || files.length === 0) {
        throw new Error("Selecciona al menos un archivo JSONL o JSON");
      }
      getCodec().assertReviewFileBatch(files);
      const captures = [];
      let remaining = getCodec().IMPORT_LIMITS.reviewRows;
      for (const file of files) {
        const imported = importReviewFile(file, remaining);
        for (const capture of imported) {
          remaining -= capture.input_row_count;
          captures.push(capture);
        }
      }
      return captures;
    }

    function selectLatestCapture(captures, storeId) {
      const matching = captures.filter(
        (capture) => capture.store_id === storeId,
      );
      if (matching.length === 0) {
        throw new Error(`No hay capturas para la tienda ${storeId}`);
      }
      const sorted = [...matching].sort((left, right) => {
        const leftTime = Date.parse(left.sort_timestamp || "") || 0;
        const rightTime = Date.parse(right.sort_timestamp || "") || 0;
        return rightTime - leftTime;
      });
      return {
        ignored_captures: sorted.slice(1),
        selected_capture: sorted[0],
        warning:
          sorted.length > 1
            ? "Se han detectado varias capturas de esta tienda. Para evitar mezclar históricos, se usará la captura más reciente."
            : null,
      };
    }

    return Object.freeze({
      importReviewFile,
      importReviewFiles,
      parseReviewText,
      selectLatestCapture,
    });
  },
);
