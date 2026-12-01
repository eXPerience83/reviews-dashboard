(function exposeStoreCaptureSelector(root, factory) {
  const selector = factory(root?.ConfigCodec, root?.StoreGenerator);
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./configCodec.js"),
      require("./storeGenerator.js"),
    );
  }
  if (root) {
    root.StoreCaptureSelector = selector;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createStoreCaptureSelector(ConfigCodec, StoreGenerator) {
    const MULTI_STORE_MESSAGE =
      "Se han detectado varias tiendas. Elige una tienda para generar su dashboard.";
    const MULTI_CAPTURE_MESSAGE =
      "Se han detectado varias capturas. Puedes consolidarlas o usar una captura completa sin mezclar tiendas.";
    const CONFIG_MISMATCH_MESSAGE =
      "La configuración cargada parece ser de otra tienda. Puedes continuar sin configuración o elegir otra tienda/archivo.";
    const NEEDS_REVIEW_MESSAGE =
      "A revisar: aparecía en una captura anterior, pero no se puede confirmar si ha desaparecido porque la captura nueva podría no ser comparable o completa.";
    const POSSIBLE_DISAPPEARED_MESSAGE =
      "Posible reseña ausente: Aparecía en una captura anterior y no aparece en la captura más reciente comparable. Revisa manualmente.";

    function sameStoreIdentity(left, right) {
      return ConfigCodec.sameStoreIdentity(left, right);
    }

    function captureSelectionError(captures) {
      if (
        captures.some(
          (capture) =>
            capture.missing_review_id_count && !capture.reviews.length,
        )
      ) {
        return "La captura no contiene reseñas con identificador original; no se aplican cambios.";
      }
      if (captures.some((capture) => capture.conflicting_duplicate_count)) {
        return "La captura contiene duplicados con datos incompatibles.";
      }
      for (const [index, capture] of captures.entries()) {
        if (
          captures
            .slice(index + 1)
            .some((other) => !sameStoreIdentity(capture.store, other.store))
        ) {
          return "Las capturas contienen identificadores de tienda incompatibles. Selecciona una captura individual.";
        }
      }
      const identities = new Map();
      for (const capture of captures) {
        for (const review of capture.reviews) {
          if (!review.reviewId) continue;
          const local = review.reviewIdSource === "local_hash";
          if (
            identities.has(review.reviewId) &&
            (local || identities.get(review.reviewId))
          ) {
            return "Identidad de reseña no verificable entre capturas: faltan IDs originales de Google. Selecciona una captura individual.";
          }
          identities.set(review.reviewId, local);
        }
      }
      return null;
    }

    function mergeStore(current, incoming) {
      const merged = { ...current };
      for (const [key, value] of Object.entries(incoming || {})) {
        if (merged[key] === undefined || merged[key] === "") {
          merged[key] = value;
        }
      }
      return merged;
    }

    function shortIdentifier(store, storeId) {
      const value = store.placeId || store.cid || store.id || storeId;
      const text = String(value);
      return text.length > 18 ? `${text.slice(0, 10)}…${text.slice(-5)}` : text;
    }

    function storeOptionLabel(option) {
      const title =
        option.store.title || option.store.id || "Tienda sin título";
      const address = option.store.address ? ` · ${option.store.address}` : "";
      const identifier = shortIdentifier(option.store, option.store_id);
      const reviewLabel =
        option.row_count === 1 ? "1 reseña" : `${option.row_count} reseñas`;
      return `${title}${address} · ${identifier} · ${reviewLabel}`;
    }

    function summarizeStoreOptions(captures) {
      const groups = new Map();
      for (const capture of captures || []) {
        const current = groups.get(capture.store_id) || {
          capture_count: 0,
          row_count: 0,
          store: {},
          store_id: capture.store_id,
        };
        current.capture_count += 1;
        current.row_count += capture.row_count;
        current.store = mergeStore(current.store, capture.store);
        groups.set(capture.store_id, current);
      }
      return Array.from(groups.values(), (option) => ({
        ...option,
        label: storeOptionLabel(option),
      }));
    }

    function selectDefaultStore(captures) {
      const options = summarizeStoreOptions(captures);
      return options.length === 1 ? options[0].store_id : null;
    }

    function timestamp(capture) {
      return Date.parse(capture?.sort_timestamp || "") || 0;
    }

    function capturesForStore(captures, storeId) {
      return [...(captures || [])]
        .filter((capture) => capture.store_id === storeId)
        .sort(
          (left, right) =>
            timestamp(right) - timestamp(left) ||
            String(right.capture_id).localeCompare(String(left.capture_id)),
        );
    }

    function selectDefaultCapture(captures, storeId) {
      return capturesForStore(captures, storeId)[0]?.capture_id || null;
    }

    function captureOptionLabel(capture) {
      const captureTimestamp =
        capture.capture_finished_at ||
        capture.sort_timestamp ||
        capture.source_file_last_modified ||
        "fecha desconocida";
      return `${capture.source_file_name} · ${capture.row_count} reseñas · ${captureTimestamp}`;
    }

    function configMatchesStore(config, store) {
      return !config || sameStoreIdentity(config.store, store);
    }

    function validDateKey(value) {
      if (typeof value !== "string") {
        return null;
      }
      const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!match) {
        return null;
      }
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      ) {
        return null;
      }
      return `${match[1]}-${match[2]}-${match[3]}`;
    }

    function dateKey(review) {
      return (
        validDateKey(review?.publishedAtDate) || validDateKey(review?.publishAt)
      );
    }

    function dateCoverage(capture) {
      const dates = (capture?.reviews || [])
        .map(dateKey)
        .filter(Boolean)
        .sort();
      return dates.length ? { end: dates.at(-1), start: dates[0] } : null;
    }

    function compareCaptures(latest, older) {
      const latestCoverage = dateCoverage(latest);
      const olderCoverage = dateCoverage(older);
      const sameStore =
        latest?.store_id === older?.store_id &&
        sameStoreIdentity(latest?.store, older?.store);
      const newer = timestamp(latest) > timestamp(older);
      const nonempty = latest?.row_count > 0 && older?.row_count > 0;
      const parsedCompletely =
        latest?.parse_complete === true && older?.parse_complete === true;
      const rowRatio = older?.row_count
        ? latest.row_count / older.row_count
        : 0;
      const sufficientCoverage = Boolean(
        latestCoverage &&
          olderCoverage &&
          latestCoverage.start <= olderCoverage.start &&
          latestCoverage.end >= olderCoverage.end,
      );
      const comparable = Boolean(
        sameStore &&
          newer &&
          nonempty &&
          parsedCompletely &&
          !latest.conflicting_duplicate_count &&
          !older.conflicting_duplicate_count &&
          !latest.coverage_unverified &&
          !older.coverage_unverified &&
          sufficientCoverage &&
          rowRatio >= 0.8,
      );
      return {
        comparable,
        latest_is_later: newer,
        nonempty,
        parsed_completely: parsedCompletely,
        row_ratio: rowRatio,
        same_store: sameStore,
        sufficient_coverage: sufficientCoverage,
      };
    }

    function isNonEmptyId(value) {
      return typeof value === "string" && value.trim() !== "";
    }

    function consolidateCaptures(captures, storeId) {
      const ordered = capturesForStore(captures, storeId);
      if (ordered.length === 0) {
        throw new Error(`No hay capturas para la tienda ${storeId}`);
      }
      const error = captureSelectionError(ordered);
      if (error) {
        throw new Error(error);
      }
      const latest = ordered[0];
      const byId = new Map();
      const reviews = [];
      for (const review of latest.reviews) {
        const current = {
          ...review,
          first_seen_capture_id: latest.capture_id,
          last_seen_capture_id: latest.capture_id,
          source_capture_ids: [latest.capture_id],
        };
        if (isNonEmptyId(review.reviewId)) {
          byId.set(review.reviewId, current);
        }
        reviews.push(current);
      }

      let possibleDisappeared = 0;
      let needsReview = 0;
      for (const older of ordered.slice(1)) {
        const comparison = compareCaptures(latest, older);
        for (const review of older.reviews) {
          if (isNonEmptyId(review.reviewId)) {
            const existing = byId.get(review.reviewId);
            if (existing) {
              if (!existing.audit_status) {
                StoreGenerator.preserveReviewExclusion(existing, review);
              }
              existing.first_seen_capture_id = older.capture_id;
              existing.source_capture_ids.push(older.capture_id);
              continue;
            }
          }
          const stableId =
            isNonEmptyId(review.reviewId) &&
            review.reviewIdSource !== "local_hash";
          const auditStatus =
            comparison.comparable && stableId
              ? "possible_disappeared"
              : "needs_review";
          possibleDisappeared += auditStatus === "possible_disappeared" ? 1 : 0;
          needsReview += auditStatus === "needs_review" ? 1 : 0;
          const auditReview = {
            ...review,
            audit_message:
              auditStatus === "possible_disappeared"
                ? POSSIBLE_DISAPPEARED_MESSAGE
                : NEEDS_REVIEW_MESSAGE,
            audit_status: auditStatus,
            excluded_from_kpis: true,
            exclusion_reason:
              auditStatus === "possible_disappeared"
                ? "posible reseña ausente"
                : "a revisar",
            ...(review.excluded_from_kpis && !review.audit_status
              ? {
                  prior_exclusion_reason: review.exclusion_reason || "excluida",
                }
              : {}),
            first_seen_capture_id: older.capture_id,
            last_seen_capture_id: older.capture_id,
            source_capture_ids: [older.capture_id],
          };
          if (isNonEmptyId(review.reviewId)) {
            byId.set(review.reviewId, auditReview);
          }
          reviews.push(auditReview);
        }
      }

      const missingIdCount = ordered.reduce(
        (total, capture) => total + (capture.missing_review_id_count || 0),
        0,
      );
      return {
        capture: {
          capture_finished_at: latest.capture_finished_at,
          capture_id: latest.capture_id,
          capture_started_at: latest.capture_started_at,
          capture_count: ordered.length,
          consolidation_mode: "consolidated",
          ...(latest.coverage_unverified || missingIdCount
            ? { coverage_unverified: true }
            : {}),
          ...(missingIdCount
            ? { missing_review_id_count: missingIdCount }
            : {}),
          ...(latest.acquisition ? { acquisition: latest.acquisition } : {}),
          needs_review_count: needsReview,
          possible_disappeared_count: possibleDisappeared,
          row_count: reviews.length,
          sort_timestamp: latest.sort_timestamp,
          source_file_last_modified: latest.source_file_last_modified,
          source_file_name: latest.source_file_name,
          store_id: latest.store_id,
        },
        reviews,
        source_files: ordered.map((capture) => ({
          capture_id: capture.capture_id,
          last_modified: capture.source_file_last_modified,
          name: capture.source_file_name,
          row_count: capture.row_count,
          capture_finished_at: capture.capture_finished_at,
          observation_fingerprint: StoreGenerator.sourceFingerprint(capture),
          ...(capture.missing_review_id_count
            ? { missing_review_id_count: capture.missing_review_id_count }
            : {}),
          ...(capture.acquisition ? { acquisition: capture.acquisition } : {}),
        })),
        summary: {
          capture_count: ordered.length,
          current_review_count: latest.row_count,
          needs_review_count: needsReview,
          possible_disappeared_count: possibleDisappeared,
          review_count: reviews.length,
        },
        store: latest.store,
      };
    }

    function normalizeMode(mode, captureCount) {
      if (captureCount < 2) {
        return "single";
      }
      return ["consolidate", "latest", "single"].includes(mode)
        ? mode
        : "consolidate";
    }

    function createSelectionModel(
      captures,
      selectedStoreId = null,
      selectedCaptureId = null,
      config = null,
      selectedMode = null,
    ) {
      const storeOptions = summarizeStoreOptions(captures);
      const validStoreSelection = storeOptions.some(
        (option) => option.store_id === selectedStoreId,
      );
      const storeId = validStoreSelection
        ? selectedStoreId
        : selectDefaultStore(captures);
      const captureOptions = storeId ? capturesForStore(captures, storeId) : [];
      const mode = normalizeMode(selectedMode, captureOptions.length);
      const validCaptureSelection = captureOptions.some(
        (capture) => capture.capture_id === selectedCaptureId,
      );
      const captureId =
        mode !== "single" || !validCaptureSelection
          ? selectDefaultCapture(captures, storeId)
          : selectedCaptureId;
      const selectedCapture =
        captureOptions.find((capture) => capture.capture_id === captureId) ||
        null;
      const configMatches = configMatchesStore(config, selectedCapture?.store);
      const selectionError = selectedCapture
        ? captureSelectionError(
            mode === "consolidate" ? captureOptions : [selectedCapture],
          )
        : null;
      let blockingMessage = null;
      if (storeOptions.length > 1 && !storeId) {
        blockingMessage = MULTI_STORE_MESSAGE;
      } else if (selectionError) {
        blockingMessage = selectionError;
      } else if (config && selectedCapture && !configMatches) {
        blockingMessage = CONFIG_MISMATCH_MESSAGE;
      }
      return {
        blocking_message: blockingMessage,
        can_generate: Boolean(
          selectedCapture && configMatches && !selectionError,
        ),
        capture_options: captureOptions.map((capture) => ({
          ...capture,
          label: captureOptionLabel(capture),
        })),
        config_matches: configMatches,
        mode,
        multiple_captures: captureOptions.length > 1,
        multiple_stores: storeOptions.length > 1,
        notice: captureOptions.length > 1 ? MULTI_CAPTURE_MESSAGE : null,
        selected_capture: selectedCapture,
        selected_capture_id: captureId,
        selected_store_id: storeId,
        store_options: storeOptions,
      };
    }

    function capturePayload(capture, config) {
      return {
        capture: {
          capture_finished_at: capture.capture_finished_at,
          capture_id: capture.capture_id,
          capture_started_at: capture.capture_started_at,
          consolidation_mode: "single",
          ...(capture.coverage_unverified ? { coverage_unverified: true } : {}),
          ...(capture.missing_review_id_count
            ? { missing_review_id_count: capture.missing_review_id_count }
            : {}),
          ...(capture.acquisition ? { acquisition: capture.acquisition } : {}),
          row_count: capture.row_count,
          sort_timestamp: capture.sort_timestamp,
          source_file_last_modified: capture.source_file_last_modified,
          source_file_name: capture.source_file_name,
          store_id: capture.store_id,
        },
        config,
        reviews: capture.reviews,
        source_files: [
          {
            capture_id: capture.capture_id,
            last_modified: capture.source_file_last_modified,
            name: capture.source_file_name,
            row_count: capture.row_count,
            capture_finished_at: capture.capture_finished_at,
            observation_fingerprint: StoreGenerator.sourceFingerprint(capture),
            ...(capture.missing_review_id_count
              ? { missing_review_id_count: capture.missing_review_id_count }
              : {}),
            ...(capture.acquisition
              ? { acquisition: capture.acquisition }
              : {}),
          },
        ],
        store: capture.store,
      };
    }

    function selectedPayloadForCapture(
      captures,
      selectedStoreId,
      selectedCaptureId,
      config = null,
      selectedMode = null,
    ) {
      const model = createSelectionModel(
        captures,
        selectedStoreId,
        selectedCaptureId,
        config,
        selectedMode,
      );
      if (!model.can_generate || !model.selected_capture) {
        throw new Error(
          model.blocking_message ||
            "Selecciona una tienda y una captura válidas.",
        );
      }
      if (model.mode !== "consolidate") {
        return capturePayload(model.selected_capture, config);
      }
      const consolidated = consolidateCaptures(
        captures,
        model.selected_store_id,
      );
      return {
        capture: consolidated.capture,
        config,
        consolidation_summary: consolidated.summary,
        reviews: consolidated.reviews,
        source_files: consolidated.source_files,
        store: consolidated.store,
      };
    }

    return Object.freeze({
      CONFIG_MISMATCH_MESSAGE,
      MULTI_CAPTURE_MESSAGE,
      MULTI_STORE_MESSAGE,
      NEEDS_REVIEW_MESSAGE,
      POSSIBLE_DISAPPEARED_MESSAGE,
      captureOptionLabel,
      compareCaptures,
      configMatchesStore,
      consolidateCaptures,
      createSelectionModel,
      selectDefaultCapture,
      selectDefaultStore,
      selectedPayloadForCapture,
      storeOptionLabel,
      summarizeStoreOptions,
    });
  },
);
