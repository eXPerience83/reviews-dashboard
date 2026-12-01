(function exposeStoreGenerator(root, factory) {
  const generator = factory(() => root.ConfigCodec);
  if (typeof module === "object" && module.exports) {
    module.exports = factory(() => require("./configCodec.js"));
  }
  if (root) {
    root.StoreGenerator = generator;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createStoreGenerator(getCodec) {
    const DEFAULT_STORE_GOAL = 200;
    const DEFAULT_SALESPERSON_GOAL = 20;

    function requireText(value, field) {
      if (typeof value !== "string" || value.trim() === "") {
        throw new Error(`${field} debe ser un texto no vacío`);
      }
      return value.trim();
    }

    function safeStoreId(value) {
      const safe = requireText(value, "store.id")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      if (safe === "") {
        throw new Error(
          "store.id no contiene caracteres válidos para el nombre de archivo",
        );
      }
      return safe;
    }

    function normalizeStore(store) {
      if (!store || typeof store !== "object" || Array.isArray(store)) {
        throw new Error("store debe ser un objeto");
      }
      const normalized = { id: requireText(store.id, "store.id") };
      for (const key of ["placeId", "cid", "title", "address"]) {
        if (store[key] !== undefined) {
          normalized[key] = requireText(store[key], `store.${key}`);
        }
      }
      if (store.url !== undefined) {
        normalized.url = requireText(store.url, "store.url");
      }
      for (const key of [
        "totalScore",
        "reviewsCount",
        "totalReviewsGoogle",
        "totalScoreGoogle",
      ]) {
        if (typeof store[key] === "number" && Number.isFinite(store[key])) {
          normalized[key] = store[key];
        }
      }
      return normalized;
    }

    function createDefaultConfig(store) {
      return {
        schema_version: 1,
        config_type: "google_reviews_store_config",
        store: normalizeStore(store),
        goals: {
          store_reviews_per_month: DEFAULT_STORE_GOAL,
          salesperson_default_reviews_per_month: DEFAULT_SALESPERSON_GOAL,
        },
        salespeople: [],
        theme_id: "blue",
      };
    }

    function normalizeSkeletonReview(review) {
      if (!review || typeof review !== "object" || Array.isArray(review)) {
        throw new Error("Cada reseña debe ser un objeto");
      }
      const normalized = {};
      for (const key of [
        "reviewId",
        "text",
        "textTranslated",
        "publishAt",
        "publishedAtDate",
        "responseFromOwnerText",
        "responseFromOwnerDate",
        "language",
        "exclusion_reason",
        "prior_exclusion_reason",
        "audit_status",
        "audit_message",
        "absence_review_capture_id",
        "absence_review_message",
        "first_seen_capture_id",
        "last_seen_capture_id",
        "first_observed_at",
        "last_observed_at",
      ]) {
        if (typeof review[key] === "string" && review[key].trim() !== "") {
          normalized[key] = review[key].trim();
        }
      }
      if (typeof review.stars === "number" && Number.isFinite(review.stars)) {
        normalized.stars = review.stars;
      }
      if (review.reviewIdSource === "local_hash") {
        normalized.reviewIdSource = "local_hash";
      }
      for (const key of [
        "is_edited",
        "excluded_from_kpis",
        "historical_only",
      ]) {
        if (review[key] === true) {
          normalized[key] = true;
        }
      }
      if (Array.isArray(review.source_capture_ids)) {
        normalized.source_capture_ids = review.source_capture_ids.filter(
          (value) => typeof value === "string" && value,
        );
      }
      return normalized;
    }

    function dedupeReviewsByReviewId(reviews) {
      const seen = new Set();
      const result = [];
      for (const review of reviews) {
        const reviewId =
          typeof review.reviewId === "string" ? review.reviewId.trim() : "";
        if (reviewId) {
          if (seen.has(reviewId)) {
            continue;
          }
          seen.add(reviewId);
        }
        result.push(review);
      }
      return result;
    }

    function sameStoreIdentity(left, right) {
      return getCodec().sameStoreIdentity(left, right);
    }

    function parseSkeletonReviewJson(text, sourceName = "archivo JSON") {
      getCodec().importTextBytes(text, "reviewFileBytes");
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (error) {
        throw new Error(`${sourceName}: JSON no válido (${error.message})`);
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error(`${sourceName}: el formato simple debe ser un objeto`);
      }
      const store = normalizeStore(parsed.store);
      const reviews = parsed.reviews ?? [];
      if (!Array.isArray(reviews)) {
        throw new Error(`${sourceName}: reviews debe ser una lista`);
      }
      getCodec().assertImportLimit("reviewRows", reviews.length);
      return { reviews: reviews.map(normalizeSkeletonReview), store };
    }

    function escapeJsonForHtml(value) {
      return JSON.stringify(value)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
    }

    function escapeHtmlText(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    // Keep only the static shell and the named runtime sources, never the live UI.
    const RUNTIME_SLOTS = [
      ["releaseMetadataSource", "release-metadata", "RELEASE_METADATA"],
      ["configCodecSource", "config-codec", "CONFIG_CODEC"],
      ["dashboardI18nSource", "dashboard-i18n", "DASHBOARD_I18N"],
      [
        "spanishNameCatalogSource",
        "spanish-name-catalog",
        "SPANISH_NAME_CATALOG",
      ],
      ["commercialCoreSource", "commercial-core", "COMMERCIAL_CORE"],
      ["dashboardConfigSource", "dashboard-config", "DASHBOARD_CONFIG"],
      [
        "dashboardAnalyticsSource",
        "dashboard-analytics",
        "DASHBOARD_ANALYTICS",
      ],
      ["dashboardAppSource", "dashboard-app", "DASHBOARD_APP"],
      ["storeGeneratorSource", "store-generator", "STORE_GENERATOR"],
      ["apifyProviderSource", "apify-provider", "APIFY_PROVIDER"],
      [
        "apifyReviewImporterSource",
        "apify-review-importer",
        "APIFY_REVIEW_IMPORTER",
      ],
    ];

    function marker(name) {
      return "__" + name + "__";
    }

    function runtimeMarker(name) {
      return "/*" + marker("FINAL_" + name + "_SOURCE") + "*/";
    }

    function encodeShell(template) {
      const bytes = new TextEncoder().encode(template);
      return btoa(
        Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""),
      );
    }

    function decodeShell(encoded) {
      return new TextDecoder("utf-8", { fatal: true }).decode(
        Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)),
      );
    }

    function runtimeSourcesFromDocument(doc) {
      function scriptText(id) {
        const node = doc.getElementById(id);
        if (node?.tagName !== "SCRIPT" || node.hasAttribute("src")) {
          throw new Error("No se puede reconstruir el dashboard: " + id);
        }
        return requireText(node.textContent, id);
      }
      const sources = {
        dashboardTemplate: decodeShell(
          JSON.parse(scriptText("dashboard-shell")),
        ),
      };
      for (const [key, id] of RUNTIME_SLOTS) {
        sources[key] = scriptText("runtime-" + id);
      }
      return Object.freeze(sources);
    }

    function replaceSlots(template, replacements) {
      const slots = replacements.map(([slot, value]) => {
        const index = template.indexOf(slot);
        if (index < 0 || template.indexOf(slot, index + slot.length) >= 0) {
          throw new Error(
            `La plantilla debe contener exactamente un marcador ${slot}`,
          );
        }
        return { index, slot, value };
      });
      slots.sort((left, right) => left.index - right.index);
      let result = "";
      let cursor = 0;
      for (const { index, slot, value } of slots) {
        if (index < cursor) {
          throw new Error("Marcadores de plantilla solapados");
        }
        result += template.slice(cursor, index) + value;
        cursor = index + slot.length;
      }
      return result + template.slice(cursor);
    }

    function assertPayloadCounts(payload) {
      const codec = getCodec();
      const reviews = Array.isArray(payload.reviews) ? payload.reviews : [];
      codec.assertImportLimit("reviewRows", reviews.length);
      codec.assertImportLimit(
        "dashboardSources",
        payload.source_files?.length || 0,
      );
      let references = 0;
      for (const review of reviews) {
        references += review?.source_capture_ids?.length || 0;
        codec.assertImportLimit("dashboardReferences", references);
      }
    }

    // Bound the serialized candidate without constructing a second giant
    // JSON string. Include conservative indentation and wrapper overhead.
    function assertPayloadLimits(payload) {
      assertPayloadCounts(payload);
      const codec = getCodec();
      let bytes = 256;
      function count(value) {
        const text = JSON.stringify(value, null, 2);
        if (text === undefined) return;
        bytes += codec.importTextBytes(text, "dashboardBytes") + 32;
        for (const character of text) {
          if (character === "\n") bytes += 8;
        }
        codec.assertImportLimit("dashboardBytes", bytes);
      }
      for (const [key, value] of Object.entries(payload)) {
        count(key);
        if (Array.isArray(value)) {
          for (const entry of value) count(entry);
        } else {
          count(value);
        }
      }
      return payload;
    }

    function buildDashboardHtml(payload, runtimeSources = {}) {
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new Error("El payload del dashboard debe ser un objeto");
      }
      assertPayloadCounts(payload);
      const store = normalizeStore(payload.store);
      const normalizedPayload = {
        store,
        config: payload.config ?? createDefaultConfig(store),
        capture: payload.capture ?? null,
        reviews: Array.isArray(payload.reviews)
          ? dedupeReviewsByReviewId(
              payload.reviews.map(normalizeSkeletonReview),
            )
          : [],
        source_files: Array.isArray(payload.source_files)
          ? payload.source_files
          : [],
        consolidation_summary: payload.consolidation_summary ?? null,
        generated_at: payload.generated_at ?? new Date().toISOString(),
        generator_stage: "store-dashboard-v1",
      };
      assertPayloadLimits(normalizedPayload);
      const template = requireText(
        runtimeSources.dashboardTemplate,
        "runtimeSources.dashboardTemplate",
      );
      const replacements = [
        [marker("DASHBOARD_TITLE"), escapeHtmlText(store.title || store.id)],
        [marker("DASHBOARD_DATA_JSON"), escapeJsonForHtml(normalizedPayload)],
        [
          marker("DASHBOARD_SHELL_BASE64"),
          JSON.stringify(encodeShell(template)),
        ],
        ...RUNTIME_SLOTS.map(([key, _id, name]) => [
          runtimeMarker(name),
          requireText(runtimeSources[key], "runtimeSources." + key),
        ]),
      ];
      return replaceSlots(template, replacements);
    }

    // Local updates are snapshots, not proof of deletion or full coverage.
    function assertUpdateIdentity(current, incoming) {
      if (!getCodec().sameStoreIdentity(current, incoming, true)) {
        throw new Error(
          "La captura pertenece a otra tienda o no se puede verificar su identidad",
        );
      }
    }

    // Absence-only audit flags are not exclusions on reappearance.
    function preserveReviewExclusion(review, old) {
      if (review.is_edited || old?.is_edited) {
        review.is_edited = true;
        review.excluded_from_kpis = true;
        review.exclusion_reason = "editada";
      } else if (
        !review.excluded_from_kpis &&
        (old?.prior_exclusion_reason ||
          (old?.excluded_from_kpis && !old.audit_status))
      ) {
        review.excluded_from_kpis = true;
        review.exclusion_reason =
          old.prior_exclusion_reason || old.exclusion_reason || "excluida";
      }
    }

    function reviewSignature(review) {
      return JSON.stringify([
        review.stars,
        review.text,
        review.textTranslated,
        review.publishedAtDate,
        review.publishAt,
        review.responseFromOwnerText,
        review.responseFromOwnerDate,
        review.language,
        Boolean(review.is_edited),
      ]);
    }

    // A source digest detects accidental changes to observations. It is
    // not a signature or authentication of an untrusted local file.
    function sourceFingerprint(capture) {
      const observations = capture.reviews
        .map((row) => {
          const review = normalizeSkeletonReview(row);
          return JSON.stringify([
            review.reviewId,
            review.reviewIdSource,
            reviewSignature(review),
            Boolean(review.excluded_from_kpis),
            review.exclusion_reason,
            review.prior_exclusion_reason,
            review.audit_status,
          ]);
        })
        .sort();
      // Keep fingerprints of previously admitted sources compatible.
      const source = JSON.stringify(
        capture.missing_review_id_count
          ? [observations, capture.missing_review_id_count]
          : observations,
      );
      let hash = 0xcbf29ce484222325n;
      for (let index = 0; index < source.length; index += 1) {
        hash = BigInt.asUintN(
          64,
          (hash ^ BigInt(source.charCodeAt(index))) * 0x100000001b3n,
        );
      }
      return "obs-v1-" + hash.toString(16).padStart(16, "0");
    }

    function updateCaptureId(capture) {
      return [
        capture.capture_id,
        capture.capture_finished_at || capture.source_file_last_modified,
      ]
        .filter(Boolean)
        .join("@");
    }

    function verifiedSourceReplay(payload, capture) {
      const id = updateCaptureId(capture);
      const source = (payload.source_files || []).find(
        (file) =>
          file.capture_id === id ||
          (file.capture_id === capture.capture_id &&
            (!file.capture_finished_at ||
              file.capture_finished_at === capture.capture_finished_at)),
      );
      if (!source) return false;
      if (!source.observation_fingerprint) {
        throw new Error(
          "Captura ya registrada sin huella verificable; no se puede confirmar su contenido. Conserva los datos actuales.",
        );
      }
      if (
        source.row_count !== capture.reviews.length ||
        source.observation_fingerprint !== sourceFingerprint(capture)
      ) {
        throw new Error(
          "Captura repetida con contenido incompatible: observaciones contradictorias",
        );
      }
      return true;
    }

    function assertReliableCrossCaptureIdentity(previous, incoming) {
      if (!previous.length || !incoming.length) return;
      const stable = new Set(
        previous
          .filter((row) => row.reviewId && row.reviewIdSource !== "local_hash")
          .map((row) => row.reviewId),
      );
      const uncertain = previous.some(
        (row) => !row.reviewId || row.reviewIdSource === "local_hash",
      );
      if (
        incoming.some(
          (row) => !row.reviewId || row.reviewIdSource === "local_hash",
        ) ||
        (uncertain && incoming.some((row) => !stable.has(row.reviewId)))
      ) {
        throw new Error(
          "Identidad de reseñas no verificable entre capturas: faltan IDs originales de Google. No se aplican cambios para evitar duplicados o fusiones incorrectas. Conserva el HTML y revisa los archivos originales.",
        );
      }
    }

    function stageReviewUpdate(payload, capture) {
      assertPayloadCounts(payload);
      assertPayloadCounts(capture);
      assertUpdateIdentity(payload.store, capture.store);
      if (capture.missing_review_id_count && !capture.reviews.length) {
        throw new Error(
          "La captura no contiene reseñas con identificador original; no se aplican cambios.",
        );
      }
      if (!capture.parse_complete || !capture.reviews.length) {
        throw new Error("La captura está vacía o incompleta");
      }
      const lastKnown =
        payload.capture?.last_known_capture_finished_at ||
        payload.capture?.capture_finished_at ||
        null;
      const oldTime = Date.parse(lastKnown || "");
      const newTime = Date.parse(capture.capture_finished_at || "");
      if (
        Number.isFinite(oldTime) &&
        Number.isFinite(newTime) &&
        newTime < oldTime
      ) {
        throw new Error("La captura es anterior a la actual");
      }
      if (capture.reviews.some((review) => review.audit_status)) {
        throw new Error(
          "La captura contiene filas de auditoría, no observaciones",
        );
      }
      if (capture.conflicting_duplicate_count) {
        throw new Error(
          "La captura contiene duplicados con datos incompatibles",
        );
      }
      if (
        !capture.reviews.some(
          (review) =>
            Number.isInteger(review.stars) &&
            review.stars >= 1 &&
            review.stars <= 5,
        )
      ) {
        throw new Error("La captura no contiene reseñas con estrellas válidas");
      }
      verifiedSourceReplay(payload, capture);
      const captureId = updateCaptureId(capture);
      const previousCaptureId = payload.capture?.capture_id;
      function previousSources(review) {
        const ids = [
          ...(review?.source_capture_ids || []),
          review?.last_seen_capture_id ||
            (review && !review.audit_status ? previousCaptureId : null),
        ];
        return [...new Set(ids.filter(Boolean))];
      }
      const previous = new Map(
        payload.reviews
          .filter((review) => review.reviewId)
          .map((review) => [review.reviewId, review]),
      );
      let added = 0;
      let changed = 0;
      let repeated = 0;
      const reviews = capture.reviews.map((incoming) => {
        const review = normalizeSkeletonReview(incoming);
        const old = previous.get(review.reviewId);
        previous.delete(review.reviewId);
        if (!old) {
          added += 1;
        } else if (reviewSignature(old) !== reviewSignature(review)) {
          changed += 1;
        } else {
          repeated += 1;
        }
        preserveReviewExclusion(review, old);
        if (old?.reviewIdSource === "local_hash") {
          review.reviewIdSource = "local_hash";
        }
        const sources = previousSources(old);
        review.source_capture_ids = [...new Set([...sources, captureId])];
        review.first_seen_capture_id =
          old?.first_seen_capture_id || sources[0] || captureId;
        review.last_seen_capture_id = captureId;
        const previousTime = observationTime(payload, old);
        if (
          old?.first_observed_at ||
          previousTime ||
          capture.capture_finished_at
        ) {
          review.first_observed_at =
            old?.first_observed_at ||
            previousTime ||
            capture.capture_finished_at;
        }
        if (Number.isFinite(newTime)) {
          review.last_observed_at = capture.capture_finished_at;
        } else if (previousTime) {
          review.last_observed_at = previousTime;
        }
        delete review.historical_only;
        delete review.absence_review_capture_id;
        delete review.absence_review_message;
        return review;
      });
      const missing = [
        ...previous.values(),
        ...payload.reviews.filter((review) => !review.reviewId),
      ];
      for (const review of missing) {
        const sources = previousSources(review);
        reviews.push({
          ...review,
          ...(sources.length
            ? {
                source_capture_ids: sources,
                first_seen_capture_id:
                  review.first_seen_capture_id || sources[0],
                last_seen_capture_id:
                  review.last_seen_capture_id || sources.at(-1),
              }
            : {}),
          audit_status: "needs_review",
          audit_message:
            "No observada en la nueva captura; cobertura no verificada.",
          excluded_from_kpis: true,
          exclusion_reason: "a revisar",
          ...(review.prior_exclusion_reason ||
          (review.excluded_from_kpis && !review.audit_status)
            ? {
                prior_exclusion_reason:
                  review.prior_exclusion_reason ||
                  review.exclusion_reason ||
                  "excluida",
              }
            : {}),
        });
      }
      const store = { ...payload.store };
      for (const key of [
        "totalScore",
        "reviewsCount",
        "totalReviewsGoogle",
        "totalScoreGoogle",
      ]) {
        delete store[key];
      }
      for (const key of ["totalScore", "reviewsCount"]) {
        if (Number.isFinite(capture.store[key])) {
          store[key] = capture.store[key];
        }
      }
      getCodec().assertImportLimit("reviewRows", reviews.length);
      const currentCount = capture.reviews.length;
      const sourceFiles = (payload.source_files || []).filter(
        (file) => file.capture_id !== captureId,
      );
      sourceFiles.push({
        capture_id: captureId,
        capture_finished_at: capture.capture_finished_at,
        name: capture.source_file_name,
        last_modified: capture.source_file_last_modified,
        row_count: currentCount,
        observation_fingerprint: sourceFingerprint(capture),
        ...(capture.missing_review_id_count
          ? { missing_review_id_count: capture.missing_review_id_count }
          : {}),
        ...(capture.acquisition ? { acquisition: capture.acquisition } : {}),
      });
      return {
        counts: { added, changed, repeated, unobserved: missing.length },
        payload: assertPayloadLimits({
          ...payload,
          store,
          reviews,
          capture: {
            capture_id: captureId,
            capture_finished_at: capture.capture_finished_at,
            last_known_capture_finished_at: Number.isFinite(newTime)
              ? capture.capture_finished_at
              : lastKnown,
            capture_started_at: capture.capture_started_at,
            sort_timestamp: capture.sort_timestamp,
            source_file_name: capture.source_file_name,
            source_file_last_modified: capture.source_file_last_modified,
            store_id: capture.store_id,
            row_count: reviews.length,
            consolidation_mode: "single",
            coverage_unverified: true,
            ...(capture.missing_review_id_count
              ? { missing_review_id_count: capture.missing_review_id_count }
              : {}),
            ...(capture.acquisition
              ? { acquisition: capture.acquisition }
              : {}),
          },
          source_files: sourceFiles,
          consolidation_summary: {
            current_review_count: currentCount,
            needs_review_count: missing.length,
            possible_disappeared_count: 0,
            review_count: reviews.length,
          },
        }),
      };
    }

    // Only comparable, fully downloaded windows can raise a provisional
    // absence alert. They never prove that Google removed a review.
    function comparableWindow(capture) {
      if (capture.missing_review_id_count) {
        return { reason: "faltan identificadores originales de Google" };
      }
      const acquisition = capture.acquisition;
      const start = Date.parse(acquisition?.requestedStartAt || "");
      const end = Date.parse(capture.capture_finished_at || "");
      if (
        acquisition?.origin !== "apify" ||
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start > end
      ) {
        return { reason: "ventana original desconocida" };
      }
      if (acquisition.limitReached !== false) {
        return { reason: "límite de reseñas alcanzado o desconocido" };
      }
      if (
        !Number.isFinite(acquisition.budgetUsd) ||
        !Number.isFinite(acquisition.costUsd) ||
        acquisition.costUsd >= acquisition.budgetUsd
      ) {
        return { reason: "coste o presupuesto insuficientemente acreditado" };
      }
      if (
        acquisition.duplicates !== 0 ||
        acquisition.invalidDates !== 0 ||
        acquisition.outsideWindow !== 0
      ) {
        return { reason: "anomalías de IDs o fechas en la extracción" };
      }
      const dates = capture.reviews.map(publicationInstant);
      if (dates.some((date) => !Number.isFinite(date))) {
        return { reason: "fechas de publicación no comparables" };
      }
      if (
        capture.reviews.some(
          (review) =>
            !review.reviewId || review.reviewIdSource === "local_hash",
        )
      ) {
        return { reason: "faltan identificadores originales de Google" };
      }
      const lower = Math.max(start, Math.min(...dates));
      const upper = Math.min(end, Math.max(...dates));
      return lower < upper
        ? { start: lower, end: upper }
        : { reason: "intervalo observado insuficiente" };
    }

    function publicationInstant(review) {
      // Date-only, malformed dates and relative labels do not establish
      // an instant within an Apify Europe/Madrid acquisition window.
      const value = review.publishedAtDate;
      if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
          value,
        )
      ) {
        return NaN;
      }
      const day = value.slice(0, 10);
      const midnight = Date.parse(day + "T00:00:00Z");
      if (
        !Number.isFinite(midnight) ||
        new Date(midnight).toISOString().slice(0, 10) !== day
      ) {
        return NaN;
      }
      return Date.parse(value);
    }

    function stageIncrementalReviewUpdate(payload, capture) {
      assertPayloadCounts(payload);
      assertPayloadCounts(capture);
      assertUpdateIdentity(payload.store, capture.store);
      if (capture.missing_review_id_count && !capture.reviews.length) {
        throw new Error(
          "La captura no contiene reseñas con identificador original; no se aplican cambios.",
        );
      }
      if (
        !capture.parse_complete ||
        !capture.reviews.length ||
        capture.conflicting_duplicate_count ||
        capture.reviews.some((row) => row.audit_status)
      ) {
        throw new Error(
          "Captura vacía, incompleta o con observaciones incompatibles",
        );
      }
      if (verifiedSourceReplay(payload, capture)) {
        // Replaying a known source must not clear later alerts or exclusions.
        return {
          payload,
          replay: true,
          counts: {
            added: 0,
            changed: 0,
            repeated: capture.reviews.length,
            unobserved: 0,
            retained: payload.reviews.length,
            flagged: 0,
          },
        };
      }
      assertReliableCrossCaptureIdentity(payload.reviews, capture.reviews);
      // An undated or equal-time observation cannot establish that a
      // conflicting version is newer. Reject atomically instead of guessing.
      const incomingTime = Date.parse(capture.capture_finished_at || "");
      const previousById = new Map(
        payload.reviews.map((review) => [review.reviewId, review]),
      );
      for (const row of capture.reviews) {
        const old = previousById.get(row.reviewId);
        if (!old) continue;
        const previousTime = Date.parse(observationTime(payload, old) || "");
        const ambiguous =
          !Number.isFinite(incomingTime) || incomingTime === previousTime;
        if (
          ambiguous &&
          (reviewSignature({ ...old, is_edited: false }) !==
            reviewSignature({
              ...normalizeSkeletonReview(row),
              is_edited: false,
            }) ||
            old.audit_status ||
            old.absence_review_capture_id)
        ) {
          throw new Error(
            "Observaciones incompatibles sin una fecha posterior fiable; utiliza una captura fechada",
          );
        }
      }
      // Reuse the strict identity/chronology/duplicate checks and
      // observation reconciliation of the snapshot updater.
      const result = stageReviewUpdate(payload, capture);
      const previous = new Map(
        payload.reviews
          .filter((review) => review.reviewId)
          .map((review) => [review.reviewId, review]),
      );
      const observed = new Set(
        capture.reviews.map((review) => review.reviewId),
      );
      const lastKnown = Date.parse(
        payload.capture?.last_known_capture_finished_at ||
          payload.capture?.capture_finished_at ||
          "",
      );
      const comparison =
        Number.isFinite(lastKnown) && incomingTime > lastKnown
          ? comparableWindow(capture)
          : { reason: "no hay una captura anterior con fecha comparable" };
      const window = comparison.reason ? null : comparison;
      const comparable = (review) => {
        const date = publicationInstant(review);
        return Boolean(
          window &&
            review.reviewId &&
            review.reviewIdSource !== "local_hash" &&
            !review.is_edited &&
            !review.audit_status &&
            date > window.start &&
            date < window.end,
        );
      };
      const evaluated = payload.reviews.filter(comparable).length;
      let retained = 0;
      let flagged = 0;
      let index = 0;
      result.payload.reviews = result.payload.reviews.map((review) => {
        if (observed.has(review.reviewId)) {
          return review;
        }
        const old = review.reviewId
          ? previous.get(review.reviewId)
          : payload.reviews.filter((row) => !row.reviewId)[index++];
        // Keep previous eligibility and existing audit states. Never
        // promote a legacy audit row merely because a later window is short.
        const kept = {
          ...old,
          ...(review.source_capture_ids
            ? {
                source_capture_ids: review.source_capture_ids,
                first_seen_capture_id: review.first_seen_capture_id,
                last_seen_capture_id: review.last_seen_capture_id,
              }
            : {}),
        };
        const oldTime = observationTime(payload, old);
        if (oldTime) {
          kept.last_observed_at = oldTime;
          kept.first_observed_at ||= oldTime;
        }
        if (comparable(kept)) {
          kept.absence_review_capture_id = result.payload.capture.capture_id;
          kept.absence_review_message =
            "A revisar: no observada dentro del intervalo comparable. Google puede haberla omitido u ocultado; no se confirma su desaparición.";
          flagged += 1;
        }
        retained += 1;
        return kept;
      });
      const rows = result.payload.reviews;
      result.counts.retained = retained;
      result.counts.flagged = flagged;
      result.payload.capture.consolidation_mode = "incremental";
      result.payload.capture.absence_evaluation = comparison.reason
        ? "No evaluadas: " + comparison.reason
        : evaluated === 0
          ? "No evaluadas: no hay reseñas previas comparables en el intervalo"
          : `${evaluated} reseñas previas comparables; ${flagged} posibles ausencias en esta actualización. Cobertura no verificada.`;
      result.payload.consolidation_summary = {
        current_review_count: rows.filter((review) => !review.audit_status)
          .length,
        needs_review_count: rows.filter(
          (review) => review.audit_status === "needs_review",
        ).length,
        possible_disappeared_count: rows.filter(
          (review) => review.audit_status === "possible_disappeared",
        ).length,
        absence_review_count: rows.filter(
          (review) => review.absence_review_capture_id,
        ).length,
        review_count: rows.length,
      };
      assertPayloadLimits(result.payload);
      return result;
    }

    function observationTime(payload, review) {
      if (!review) {
        return null;
      }
      if (Number.isFinite(Date.parse(review.last_observed_at || ""))) {
        return review.last_observed_at;
      }
      if (
        !review.audit_status &&
        !review.historical_only &&
        (!review.last_seen_capture_id ||
          review.last_seen_capture_id === payload.capture?.capture_id) &&
        Number.isFinite(Date.parse(payload.capture?.capture_finished_at || ""))
      ) {
        return payload.capture.capture_finished_at;
      }
      const source = payload.source_files?.find(
        (file) => file.capture_id === review.last_seen_capture_id,
      );
      return Number.isFinite(Date.parse(source?.capture_finished_at || ""))
        ? source.capture_finished_at
        : null;
    }

    function stageHistoricalReviewImport(payload, captures) {
      assertPayloadCounts(payload);
      const codec = getCodec();
      codec.assertImportLimit("reviewFiles", captures.length);
      let inputRows = 0;
      for (const capture of captures) {
        assertPayloadCounts(capture);
        inputRows += Math.max(
          capture.input_row_count || 0,
          capture.reviews.length,
        );
        codec.assertImportLimit("reviewRows", inputRows);
      }
      const currentId = payload.capture?.capture_id;
      const currentTime = Date.parse(
        payload.capture?.last_known_capture_finished_at ||
          payload.capture?.capture_finished_at ||
          "",
      );
      if (!currentId || !Number.isFinite(currentTime) || !captures.length) {
        throw new Error(
          "No se puede determinar la captura vigente o faltan archivos",
        );
      }
      const ordered = [...captures].sort(
        (left, right) =>
          Date.parse(right.capture_finished_at) -
            Date.parse(left.capture_finished_at) ||
          String(left.capture_id).localeCompare(String(right.capture_id)),
      );
      const validated = ordered.map((capture) => {
        const time = Date.parse(capture.capture_finished_at || "");
        if (!Number.isFinite(time) || time > currentTime) {
          throw new Error(
            "El histórico requiere fechas reales anteriores o iguales a la captura vigente",
          );
        }
        return stageReviewUpdate({ store: payload.store, reviews: [] }, capture)
          .payload;
      });
      const reviews = payload.reviews.map((row) => {
        const review = normalizeSkeletonReview(row);
        const time = observationTime(payload, row);
        if (time) {
          review.last_observed_at = time;
          review.first_observed_at ||= time;
        }
        if (!review.last_seen_capture_id && !review.audit_status) {
          review.last_seen_capture_id = currentId;
          review.first_seen_capture_id ||= currentId;
          review.source_capture_ids = [
            ...new Set([...(review.source_capture_ids || []), currentId]),
          ];
        }
        return review;
      });
      const byId = new Map(
        reviews.filter((row) => row.reviewId).map((row) => [row.reviewId, row]),
      );
      const sourceFiles = [...(payload.source_files || [])];
      const fileIds = new Set(sourceFiles.map((file) => file.capture_id));
      let added = 0;
      let updated = 0;
      let repeated = 0;
      let missingIdCount = 0;
      for (const [index, incoming] of validated.entries()) {
        const raw = ordered[index];
        const file = incoming.source_files[0];
        const time = Date.parse(file.capture_finished_at);
        if (verifiedSourceReplay({ source_files: sourceFiles }, raw)) {
          repeated += incoming.reviews.length;
          continue;
        }
        assertReliableCrossCaptureIdentity(reviews, incoming.reviews);
        for (const row of incoming.reviews) {
          const old = byId.get(row.reviewId);
          if (!old) {
            const historical = { ...row, historical_only: true };
            codec.assertImportLimit("reviewRows", reviews.length + 1);
            reviews.push(historical);
            byId.set(row.reviewId, historical);
            added += 1;
            continue;
          }
          const previousTime = Date.parse(old.last_observed_at || "");
          if (
            time === previousTime &&
            reviewSignature({ ...old, is_edited: false }) !==
              reviewSignature({ ...row, is_edited: false })
          ) {
            throw new Error(
              "Observaciones históricas contradictorias de la misma fecha",
            );
          }
          if (
            Number.isFinite(previousTime) &&
            time > previousTime &&
            !old.audit_status &&
            old.last_seen_capture_id !== currentId
          ) {
            const next = { ...row, historical_only: true };
            preserveReviewExclusion(next, old);
            // Preserve later absence evidence, even when an older observation
            // fills a gap. Only a normal new observation clears the notice.
            const absenceId = old.absence_review_capture_id;
            const absenceMessage = old.absence_review_message;
            const priorSources = old.source_capture_ids;
            const firstId = old.first_seen_capture_id;
            const firstAt = old.first_observed_at;
            for (const key of Object.keys(old)) {
              delete old[key];
            }
            Object.assign(old, next, {
              first_seen_capture_id: firstId || next.first_seen_capture_id,
              first_observed_at: firstAt || next.first_observed_at,
              source_capture_ids: priorSources || [],
              ...(absenceId
                ? {
                    absence_review_capture_id: absenceId,
                    absence_review_message: absenceMessage,
                  }
                : {}),
            });
            updated += 1;
          } else {
            // Do not promote legacy audit-only rows or overwrite a newer
            // observation with an old or chronologically ambiguous one.
            if (!old.audit_status) {
              preserveReviewExclusion(old, row);
            } else if (row.is_edited || row.excluded_from_kpis) {
              old.prior_exclusion_reason ||= row.is_edited
                ? "editada"
                : row.exclusion_reason || "excluida";
              if (row.is_edited) old.is_edited = true;
            }
            repeated += 1;
          }
          old.source_capture_ids = [
            ...new Set([...(old.source_capture_ids || []), file.capture_id]),
          ];
          const firstTime = Date.parse(old.first_observed_at || "");
          if (Number.isFinite(firstTime) && time < firstTime) {
            old.first_observed_at = file.capture_finished_at;
            old.first_seen_capture_id = file.capture_id;
          }
        }
        if (!fileIds.has(file.capture_id)) {
          fileIds.add(file.capture_id);
          codec.assertImportLimit("dashboardSources", sourceFiles.length + 1);
          sourceFiles.push(file);
          missingIdCount += file.missing_review_id_count || 0;
        }
      }
      return {
        counts: { added, updated, repeated, files: validated.length },
        missingIdCount,
        payload: assertPayloadLimits({
          ...payload,
          reviews,
          capture: {
            ...payload.capture,
            historical_imported: true,
            coverage_unverified: true,
          },
          source_files: sourceFiles,
          consolidation_summary: {
            current_review_count: reviews.filter((row) => !row.audit_status)
              .length,
            needs_review_count: reviews.filter(
              (row) => row.audit_status === "needs_review",
            ).length,
            possible_disappeared_count: reviews.filter(
              (row) => row.audit_status === "possible_disappeared",
            ).length,
            absence_review_count: reviews.filter(
              (row) => row.absence_review_capture_id,
            ).length,
            review_count: reviews.length,
          },
        }),
      };
    }

    function exportCurrentReviews(payload) {
      const store = normalizeStore(payload.store);
      return payload.reviews
        .filter(
          (review) =>
            !review.audit_status &&
            ((payload.capture?.consolidation_mode !== "incremental" &&
              !payload.capture?.historical_imported) ||
              review.last_seen_capture_id === payload.capture.capture_id),
        )
        .map((review) =>
          JSON.stringify({
            ...normalizeSkeletonReview(review),
            store,
            coverageUnverified: true,
            captureFinishedAt:
              payload.capture?.capture_finished_at || undefined,
            captureAcquisition: payload.capture?.acquisition || undefined,
          }),
        )
        .join("\n");
    }

    function backupRecord(value, label) {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error(label + ": se esperaba un objeto");
      }
      return value;
    }

    function backupFields(value, strings, numbers, booleans = []) {
      const result = {};
      for (const key of strings) {
        if (typeof value[key] === "string" || value[key] === null) {
          result[key] = value[key];
        }
      }
      for (const key of numbers) {
        if (Number.isFinite(value[key]) || value[key] === null) {
          result[key] = value[key];
        }
      }
      for (const key of booleans) {
        if (typeof value[key] === "boolean" || value[key] === null) {
          result[key] = value[key];
        }
      }
      return result;
    }

    function backupAcquisition(value) {
      if (value?.origin !== "apify") {
        throw new Error("Metadatos de adquisición no válidos en la copia");
      }
      return {
        origin: "apify",
        ...backupFields(
          value,
          ["requestedStartAt"],
          [
            "maxReviews",
            "budgetUsd",
            "costUsd",
            "duplicates",
            "invalidDates",
            "outsideWindow",
          ],
          ["limitReached"],
        ),
      };
    }

    function backupCapture(value) {
      const capture = backupRecord(value, "Captura");
      const result = backupFields(
        capture,
        [
          "capture_id",
          "capture_finished_at",
          "last_known_capture_finished_at",
          "capture_started_at",
          "sort_timestamp",
          "source_file_name",
          "source_file_last_modified",
          "store_id",
          "consolidation_mode",
          "absence_evaluation",
        ],
        [
          "capture_count",
          "row_count",
          "missing_review_id_count",
          "needs_review_count",
          "possible_disappeared_count",
        ],
        ["historical_imported", "coverage_unverified"],
      );
      requireText(result.capture_id, "capture.capture_id");
      for (const key of [
        "capture_finished_at",
        "last_known_capture_finished_at",
      ]) {
        if (result[key] != null && !Number.isFinite(Date.parse(result[key]))) {
          throw new Error("Fecha de captura no válida en la copia");
        }
      }
      if (
        !["single", "consolidated", "incremental"].includes(
          result.consolidation_mode,
        )
      ) {
        throw new Error("Modo de captura no válido en la copia");
      }
      if (capture.acquisition != null) {
        result.acquisition = backupAcquisition(capture.acquisition);
      }
      return result;
    }

    function normalizeBackupPayload(value) {
      const input = backupRecord(value, "Datos de la copia");
      const store = normalizeStore(input.store);
      // Stable identity is sufficient; do not copy arbitrary store URLs.
      delete store.url;
      const config = getCodec().parseConfig(input.config);
      if (!sameStoreIdentity(config.store, store)) {
        throw new Error("La configuración de la copia pertenece a otra tienda");
      }
      if (config.metadata) {
        config.metadata = backupFields(
          config.metadata,
          ["app_version", "exported_at", "exported_from"],
          [],
        );
      }
      const capture = backupCapture(input.capture);
      if (
        !Array.isArray(input.reviews) ||
        !input.reviews.length ||
        !Array.isArray(input.source_files)
      ) {
        throw new Error("La copia no contiene reseñas o fuentes válidas");
      }
      assertPayloadCounts(input);
      const ids = new Set();
      const reviews = input.reviews.map((row) => {
        const review = normalizeSkeletonReview(row);
        const id = requireText(review.reviewId, "reviewId");
        if (ids.has(id)) {
          throw new Error(
            "La copia contiene identificadores de reseña duplicados",
          );
        }
        ids.add(id);
        if (
          review.audit_status &&
          !["needs_review", "possible_disappeared"].includes(
            review.audit_status,
          )
        ) {
          throw new Error("Estado de auditoría no válido en la copia");
        }
        if (
          review.audit_status ||
          review.is_edited ||
          !Number.isInteger(review.stars) ||
          review.stars < 1 ||
          review.stars > 5
        ) {
          review.excluded_from_kpis = true;
          review.exclusion_reason ||= review.audit_status
            ? "a revisar"
            : review.is_edited
              ? "editada"
              : "estrellas inválidas";
        }
        if (
          review.absence_review_capture_id &&
          !review.absence_review_message
        ) {
          throw new Error("Aviso de ausencia incompleto en la copia");
        }
        return review;
      });
      const sourceFiles = input.source_files.map((row) => {
        const source = backupRecord(row, "Fuente");
        const file = backupFields(
          source,
          [
            "capture_id",
            "capture_finished_at",
            "name",
            "last_modified",
            "observation_fingerprint",
          ],
          ["row_count", "missing_review_id_count"],
        );
        if (source.acquisition != null) {
          file.acquisition = backupAcquisition(source.acquisition);
        }
        return file;
      });
      const summary = {
        current_review_count: reviews.filter((row) => !row.audit_status).length,
        needs_review_count: reviews.filter(
          (row) => row.audit_status === "needs_review",
        ).length,
        possible_disappeared_count: reviews.filter(
          (row) => row.audit_status === "possible_disappeared",
        ).length,
        absence_review_count: reviews.filter(
          (row) => row.absence_review_capture_id,
        ).length,
        review_count: reviews.length,
      };
      return assertPayloadLimits({
        store,
        config,
        capture: { ...capture, row_count: reviews.length },
        reviews,
        source_files: sourceFiles,
        consolidation_summary: summary,
      });
    }

    function exportDashboardBackup(payload) {
      const text =
        JSON.stringify(
          {
            backup_type: "google_reviews_dashboard_backup",
            schema_version: 1,
            payload: normalizeBackupPayload(payload),
          },
          null,
          2,
        ) + "\n";
      getCodec().importTextBytes(text, "backupBytes");
      return text;
    }

    function parseDashboardBackup(text) {
      getCodec().importTextBytes(text, "backupBytes");
      const backup = backupRecord(JSON.parse(text), "Copia");
      if (
        backup.backup_type !== "google_reviews_dashboard_backup" ||
        backup.schema_version !== 1
      ) {
        throw new Error("Formato o versión de copia no compatible");
      }
      return normalizeBackupPayload(backup.payload);
    }

    // Observed Google share links contain both the outer review ID and
    // its embedded token, plus the shop CID. This is not a public API.
    function decodeReviewToken(id) {
      if (typeof id !== "string" || !/^[A-Za-z0-9_-]{20,240}$/.test(id)) {
        return null;
      }
      const alphabet =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      let bits = 0;
      let value = 0;
      const bytes = [];
      for (const character of id) {
        value = (value << 6) | alphabet.indexOf(character);
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          bytes.push((value >>> bits) & 255);
        }
      }
      if (
        bits === 6 ||
        (value & ((1 << bits) - 1)) !== 0 ||
        bytes[0] !== 10 ||
        bytes[1] !== bytes.length - 4 ||
        bytes[1] >= 128 ||
        bytes.at(-2) !== 16 ||
        bytes.at(-1) !== 1
      ) {
        return null;
      }
      const token = String.fromCharCode(...bytes.slice(2, -2));
      return /^(?:CIHM|CAIQ)[A-Za-z0-9_-]{12,120}$/.test(token) ? token : null;
    }

    function googleReviewUrl(review, store) {
      const id = review?.reviewId;
      const cid = store?.cid;
      if (
        review?.reviewIdSource === "local_hash" ||
        typeof cid !== "string" ||
        !/^\d{1,20}$/.test(cid)
      ) {
        return null;
      }
      const numericCid = BigInt(cid);
      const token = decodeReviewToken(id);
      if (!token || numericCid <= 0n || numericCid > 0xffffffffffffffffn) {
        return null;
      }
      return (
        "https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1s" +
        id +
        "!2m1!1s0x0:0x" +
        numericCid.toString(16) +
        "!3m1!1s2@1:" +
        token +
        "%7C%7C"
      );
    }

    function dashboardFileName(storeId) {
      return `dashboard_tienda_${safeStoreId(storeId)}.html`;
    }

    return Object.freeze({
      assertPayloadLimits,
      buildDashboardHtml,
      exportCurrentReviews,
      exportDashboardBackup,
      parseDashboardBackup,
      createDefaultConfig,
      dashboardFileName,
      dedupeReviewsByReviewId,
      escapeJsonForHtml,
      googleReviewUrl,
      normalizeSkeletonReview,
      parseSkeletonReviewJson,
      preserveReviewExclusion,
      runtimeSourcesFromDocument,
      safeStoreId,
      sameStoreIdentity,
      sourceFingerprint,
      stageHistoricalReviewImport,
      stageIncrementalReviewUpdate,
      stageReviewUpdate,
    });
  },
);
